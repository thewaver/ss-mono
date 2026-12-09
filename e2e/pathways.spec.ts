import { type Locator, type Page, expect, test } from "@playwright/test";

import { prop, readout, tabKey } from "./helpers";

/**
 * The page has two boards, and both are fixtures: the Run map is a game map whose rooms can be picked only from the
 * one the player stands in, and the Skill web is a skill tree whose skills open by a rule of the page's own. The
 * component places nodes by the row and column it is given, so the checks are relationships between placed nodes
 * rather than pixel positions, which are the page's node sizes and gaps.
 *
 * A node carries no id in the markup, so one is found by the cell it sits in. The cell is read back from where the
 * node is drawn — the nth distinct position along the rows, the nth across them — never from a number the page
 * wrote, and the Skill web's skills, whose names are unique, are also found by name.
 */
const RUN_MAP = '[data-example][data-testid="runMap"]';
const SKILLS = '[data-example][data-testid="skillWeb"]';
const RUN_NODE = `${RUN_MAP} li [role="button"]`;
const SKILL_NODE = `${SKILLS} li [role="button"]`;
const RUN_RESTART = "#runMapRestart";
const SKILLS_RESTART = "#skillWebRestart";
const CONNECTOR_SAMPLES = ["flat", "rounded", "curved"];

const SETTLE_MS = 300;

type Layout = { orientation: "vertical" | "horizontal"; firstRowSide: "end" | "start" };

const DEFAULT_LAYOUT: Layout = { orientation: "vertical", firstRowSide: "end" };

const LAYOUTS: Layout[] = [
    DEFAULT_LAYOUT,
    { orientation: "vertical", firstRowSide: "start" },
    { orientation: "horizontal", firstRowSide: "end" },
    { orientation: "horizontal", firstRowSide: "start" },
];

/**
 * A knob changes what the page draws in the next frame or two, and what a test then reads is the page as drawn, so
 * the helpers below return once two readings of it, a poll apart, are the same: the markup, and where every node and
 * drawing is on screen, since a glide moves things without touching the markup.
 */
const untilStill = async (page: Page) => {
    let previous: string | undefined;

    await expect
        .poll(
            async () => {
                const current = await page.evaluate(
                    () =>
                        document.body.innerHTML +
                        [...document.querySelectorAll("li, svg")]
                            .map((element) => {
                                const box = element.getBoundingClientRect();

                                return `${box.left},${box.top},${box.width},${box.height}`;
                            })
                            .join(";"),
                );
                const isStill = current === previous;

                previous = current;

                return isStill;
            },
            { message: "the boards have stopped changing" },
        )
        .toBe(true);
};

const pick = async (page: Page, key: string, option: string) => {
    await page.locator(`${prop(key)} [role="combobox"]`).click();
    await page.locator('[role="listbox"] [role="option"]', { hasText: option }).first().click();
    await untilStill(page);
};

const applyLayout = async (page: Page, layout: Layout) => {
    await pick(page, "orientation", layout.orientation);
    await pick(page, "firstRowSide", layout.firstRowSide);
};

type Cell = {
    index: number;
    text: string;
    row: number;
    col: number;
    left: number;
    top: number;
    width: number;
    height: number;
    isDisabled: boolean;
    tabindex: string | null;
    className: string;
};

/**
 * Every node of a board in the order the page lists them, which is row by row. `row` counts from the first row
 * whichever end of the board it sits at, and `col` from the first column, so a cell means the same in every layout.
 * `text` is the node's face alone: a badge or hidden rule inside the same node is not part of it.
 */
const readCells = (page: Page, scope: string, layout = DEFAULT_LAYOUT): Promise<Cell[]> =>
    page.evaluate(
        ({ scope: root, layout: shape }) => {
            const isHorizontal = shape.orientation === "horizontal";
            const isFirstAtStart = shape.firstRowSide === "start";
            const boxes = [...document.querySelectorAll(`${root} li`)].map((element, index) => {
                const item = element as HTMLElement;
                const node = item.querySelector('[role="button"]')!;
                const face = node.querySelector(":scope > div")!;

                return {
                    index,
                    text: (face.textContent ?? "").trim(),
                    left: Number.parseFloat(item.style.left),
                    top: Number.parseFloat(item.style.top),
                    width: Number.parseFloat(item.style.width),
                    height: Number.parseFloat(item.style.height),
                    isDisabled: node.getAttribute("aria-disabled") === "true",
                    tabindex: node.getAttribute("tabindex"),
                    className: face.className,
                };
            });
            const unique = (values: number[]) => [...new Set(values)].sort((first, second) => first - second);
            const alongs = unique(boxes.map((box) => (isHorizontal ? box.left : box.top)));
            const acrosses = unique(boxes.map((box) => (isHorizontal ? box.top : box.left)));

            return boxes.map((box) => {
                const rank = alongs.indexOf(isHorizontal ? box.left : box.top);

                return {
                    ...box,
                    row: isFirstAtStart ? rank : alongs.length - 1 - rank,
                    col: acrosses.indexOf(isHorizontal ? box.top : box.left),
                };
            });
        },
        { scope, layout },
    );

const nodeAt = async (page: Page, scope: string, row: number, col: number, layout = DEFAULT_LAYOUT) => {
    const cells = await readCells(page, scope, layout);
    const cell = cells.find((candidate) => candidate.row === row && candidate.col === col);

    expect(cell, `there is a node at row ${row}, column ${col}`).toBeDefined();

    return page.locator(`${scope} li [role="button"]`).nth(cell!.index);
};

const focusedIndex = (page: Page, scope: string) =>
    page.evaluate((root) => {
        const active = document.activeElement;

        return [...document.querySelectorAll(`${root} li`)].findIndex((item) => item.contains(active));
    }, scope);

const focusedCell = async (page: Page, scope: string, layout = DEFAULT_LAYOUT) => {
    const index = await focusedIndex(page, scope);

    return index < 0 ? undefined : (await readCells(page, scope, layout))[index];
};

const focusedAt = async (page: Page, scope: string) => {
    const cell = await focusedCell(page, scope);

    return cell && { row: cell.row, col: cell.col };
};

const skill = (page: Page, name: string) => page.locator(SKILL_NODE, { hasText: new RegExp(`^${name}`) });

/**
 * Picks a node the way a keyboard does: focus it, press Enter. A node can be out of a window's view, where a pointer
 * could not reach it until the window had moved, and the walk to it is not what a test setting up a board is about.
 * It returns once the node reads as disabled, which both boards do in the same update that opens or closes
 * whatever the pick leads to, so what a test reads next is already settled.
 */
const takeCell = async (page: Page, scope: string, row: number, col: number) => {
    const node = await nodeAt(page, scope, row, col);

    await node.focus();
    await page.keyboard.press("Enter");
    await expect(node, "the pick registered").toHaveAttribute("aria-disabled", "true");
};

const takeSkill = async (page: Page, name: string) => {
    await skill(page, name).focus();
    await page.keyboard.press("Enter");
    await expect(skill(page, name), "the pick registered").toHaveAttribute("aria-disabled", "true");
};

const takeSkills = async (page: Page, names: string[]) => {
    for (const name of names) await takeSkill(page, name);
};

const enterBoard = async (page: Page, scope: string) => {
    await page.locator(`${scope} button`).first().focus();
    await page.keyboard.press(tabKey(page));
};

/**
 * Takes focus off the board for good: onto a node that can hold it, then out by pressing the readout. A pick can leave
 * the document's focus on nothing rather than on a node, and a board that never saw focus arrive has none to see leave.
 */
const leaveBoard = async (page: Page, scope: string, node: Locator) => {
    await node.focus();
    await page.locator(`${scope} [data-readout]`).click();
};

test.beforeEach(async ({ page }) => {
    await page.goto("/pathways");
    await expect(page.locator(RUN_NODE).first()).toBeVisible();
    await expect(page.locator(SKILL_NODE).first()).toBeVisible();
});

test("the board is one tab stop, and the first room that can be picked holds it", async ({ page }) => {
    const cells = await readCells(page, RUN_MAP);
    const stops = cells.filter((cell) => cell.tabindex === "0");

    expect(stops.length, "one node takes Tab, however many there are").toBe(1);
    expect(stops[0].index, "the first one that can be picked").toBe(cells.find((cell) => !cell.isDisabled)!.index);

    await enterBoard(page, RUN_MAP);

    expect(await focusedIndex(page, RUN_MAP), "Tab lands on the stop").toBe(stops[0].index);

    await page.keyboard.press(tabKey(page));

    expect(await focusedIndex(page, RUN_MAP), "and the next Tab leaves the board rather than walking its nodes").toBe(
        -1,
    );
});

test("left and right walk along a row, Home and End go to its ends, and none of them wraps", async ({ page }) => {
    await enterBoard(page, RUN_MAP);

    const first = await focusedAt(page, RUN_MAP);

    expect(first, "Tab lands on the row's first node").toEqual({ row: 0, col: 0 });

    const steps: Array<[string, number]> = [
        ["ArrowRight", 2],
        ["ArrowRight", 4],
        ["ArrowRight", 4],
        ["ArrowLeft", 2],
        ["End", 4],
        ["Home", 0],
        ["ArrowLeft", 0],
    ];

    for (const [key, col] of steps) {
        await page.keyboard.press(key);

        expect(await focusedAt(page, RUN_MAP), `${key} stays in the row and ends at column ${col}`).toEqual({
            row: 0,
            col,
        });
    }
});

/**
 * With every first-row room enabled and the walk from the last of them, a step to the next row lands on the room
 * there nearest by column. The room before it in the row is the first of the two that can be picked, so a walk
 * that took the first one, or the tab stop, would land on it instead.
 */
test("up and down go to the node nearest by column in the next row", async ({ page }) => {
    const last = await nodeAt(page, RUN_MAP, 0, 4);

    await last.click();
    await page.keyboard.press("ArrowUp");

    expect(await focusedAt(page, RUN_MAP), "the room straight ahead of it, not the first one in the row").toEqual({
        row: 1,
        col: 4,
    });
});

/**
 * With Spark and Frost taken, Fire in the second row and Ice in the third are the two skills that can be picked.
 * Fire is not on a link to Ice, so a walk that followed the links would have nowhere to go from Fire, and a walk by
 * the picture goes to the next row's only skill that can be picked.
 */
test("a step to another row lands there whether or not a link joins the two", async ({ page }) => {
    await takeSkills(page, ["Spark", "Frost"]);
    await skill(page, "Fire").focus();
    await page.keyboard.press("ArrowUp");

    expect((await focusedCell(page, SKILLS))?.text, "on to the next row, on a skill Fire has no link to").toBe("Ice");
});

/**
 * With Spark, Fire and Ember taken, the skills that can be picked are Frost in the second row and Storm in the
 * fourth, and the third row between them has nothing that can be.
 */
test("a step goes past a row with no node that can be picked, and stops at the last row", async ({ page }) => {
    await takeSkills(page, ["Spark", "Fire", "Ember"]);
    await skill(page, "Frost").focus();
    await page.keyboard.press("ArrowUp");

    const landed = await focusedCell(page, SKILLS);
    const skipped = (await readCells(page, SKILLS)).filter((cell) => cell.row === landed!.row - 1);

    expect(landed?.text, "ahead, past a row with nothing to pick").toBe("Storm");
    expect(
        skipped.every((cell) => cell.isDisabled),
        "the row it went past has nothing that can be picked",
    ).toBe(true);

    await page.keyboard.press("ArrowUp");

    expect((await focusedCell(page, SKILLS))?.text, "past the last row there is nothing, and it does not wrap").toBe(
        "Storm",
    );

    await page.keyboard.press("ArrowDown");

    expect((await focusedCell(page, SKILLS))?.text, "and back goes past it again").toBe("Frost");
});

/**
 * The keys follow the picture: the arrow that goes on a row is the one pointing at where the next row is drawn, so
 * it is read here off the page. Spark and Storm share a column, so the way between them is the way the rows run. From
 * Frost, in the second row, with Spark and Fire taken, it lands on Ember in the third.
 */
test("the arrow that goes on a row is the one pointing at it, in every layout", async ({ page }) => {
    for (const layout of LAYOUTS) {
        await page.goto("/pathways");
        await expect(page.locator(SKILL_NODE).first()).toBeVisible();
        await applyLayout(page, layout);

        const cells = await readCells(page, SKILLS, layout);
        const spark = cells.find((cell) => cell.text === "Spark")!;
        const storm = cells.find((cell) => cell.text === "Storm")!;
        const isHorizontal = layout.orientation === "horizontal";
        const isAfter = (isHorizontal ? storm.left - spark.left : storm.top - spark.top) > 0;
        const key = isHorizontal ? (isAfter ? "ArrowRight" : "ArrowLeft") : isAfter ? "ArrowDown" : "ArrowUp";

        await takeSkills(page, ["Spark", "Fire"]);
        await skill(page, "Frost").focus();
        await page.keyboard.press(key);

        expect(
            (await focusedCell(page, SKILLS, layout))?.row,
            `${key} goes on a row when the board is ${layout.orientation} with its first row at the ${layout.firstRowSide}`,
        ).toBe(2);
    }
});

test("a node that cannot be picked is not a tab stop, and only the rooms after the last one picked can be", async ({
    page,
}) => {
    const expectStopsMatchEnabled = (cells: Cell[]) => {
        for (const cell of cells) {
            const message = `row ${cell.row}, column ${cell.col}`;

            if (cell.isDisabled) expect(cell.tabindex, `${message}: disabled, so not a tab stop`).not.toBe("0");
            else expect(cell.tabindex, `${message}: enabled, so focusable`).not.toBeNull();
        }
    };

    const start = await readCells(page, RUN_MAP);

    expectStopsMatchEnabled(start);
    expect(
        start.filter((cell) => !cell.isDisabled).every((cell) => cell.row === 0),
        "at the start only the first row can be picked",
    ).toBe(true);
    expect(
        start.filter((cell) => cell.row === 0).every((cell) => !cell.isDisabled),
        "and all of it",
    ).toBe(true);

    await takeCell(page, RUN_MAP, 0, 0);

    const after = await readCells(page, RUN_MAP);

    expectStopsMatchEnabled(after);
    expect(
        after.filter((cell) => !cell.isDisabled).map((cell) => [cell.row, cell.col]),
        "after a pick, only the rooms that room leads to",
    ).toEqual([
        [1, 0],
        [1, 1],
    ]);
});

test("activating a room reports it in the readout, by click and by key", async ({ page }) => {
    const initial = await readout(page, "runMap");
    const first = await nodeAt(page, RUN_MAP, 0, 0);
    const firstText = ((await first.locator(":scope > div").textContent()) ?? "").trim();

    await first.click();

    const afterClick = await readout(page, "runMap");

    expect(afterClick, "a click changes the readout").not.toBe(initial);
    expect(afterClick, "and it names the room picked").toContain(firstText);

    const next = await nodeAt(page, RUN_MAP, 1, 0);
    const nextText = ((await next.locator(":scope > div").textContent()) ?? "").trim();

    await next.focus();
    await page.keyboard.press("Enter");

    const afterKey = await readout(page, "runMap");

    expect(afterKey, "Enter on a room reports it too").not.toBe(afterClick);
    expect(afterKey, "naming that room").toContain(nextText);
});

/**
 * The room picked is disabled in the same update that moves the page on, and focus does not leave it. Enter there
 * must do nothing, and an arrow must walk on from the room the reader is on: the tab stop has moved to the first
 * room that can be picked, and a step from that one has nowhere to go, so a walk from the stop would not move.
 */
test("the room just picked is disabled while it keeps focus, and Enter there does nothing", async ({ page }) => {
    const room = await nodeAt(page, RUN_MAP, 0, 4);

    await room.click();

    await expect(room, "the room turns disabled").toHaveAttribute("aria-disabled", "true");
    expect(await focusedAt(page, RUN_MAP), "and still holds focus").toEqual({ row: 0, col: 4 });

    const picked = await readout(page, "runMap");

    await page.keyboard.press("Enter");
    await page.waitForTimeout(SETTLE_MS);

    expect(await readout(page, "runMap"), "Enter on it picks nothing").toBe(picked);
    expect(await focusedAt(page, RUN_MAP), "and leaves focus where it was").toEqual({ row: 0, col: 4 });

    await page.keyboard.press("ArrowUp");

    expect(
        (await focusedAt(page, RUN_MAP))?.row,
        "an arrow walks on from that room, to the next row, rather than from the tab stop",
    ).toBe(1);
});

const classesOf = (className: string) => className.split(/\s+/).filter(Boolean);

const changedCells = (before: Cell[], after: Cell[]) =>
    after.filter((cell, index) => cell.className !== before[index].className);

/**
 * Available is read as a relationship: the faces whose classes changed are exactly the ones expected, and they gained
 * a class in common that no face outside the available set carries — the set being those plus the ones already
 * available before. Which class that is, and what it draws, is the page's.
 */
const expectAvailable = (before: Cell[], after: Cell[], expected: number[], alreadyLit: number[], what: string) => {
    const changed = changedCells(before, after);

    expect(
        changed.map((cell) => cell.index).sort((first, second) => first - second),
        what,
    ).toEqual([...expected].sort((first, second) => first - second));

    const gained = changed.map((cell) => {
        const had = classesOf(before[cell.index].className);

        return classesOf(cell.className).filter((name) => !had.includes(name));
    });
    const shared = gained.reduce((common, names) => common.filter((name) => names.includes(name)));
    const litSet = [...expected, ...alreadyLit];

    expect(shared.length, "every newly available node gained the same mark").toBeGreaterThan(0);
    expect(
        alreadyLit.every((index) => classesOf(after[index].className).includes(shared[0])),
        "and the nodes already available carry it too",
    ).toBe(true);
    expect(
        after
            .filter((cell) => !litSet.includes(cell.index))
            .some((cell) => classesOf(cell.className).includes(shared[0])),
        "and no node outside the available set carries it",
    ).toBe(false);
};

const indexesAt = (cells: Cell[], at: Array<[number, number]>) =>
    at.map(([row, col]) => cells.find((cell) => cell.row === row && cell.col === col)!.index);

const indexesNamed = (cells: Cell[], names: string[]) =>
    names.map((name) => cells.find((cell) => cell.text === name)!.index);

/**
 * A node is available when an available line arrives at it: one from a picked node to a node that can still be
 * picked, or one leaving the focused node. With the first room and the second from it picked and the board left,
 * the rooms that can be picked next are available at rest, and the room passed over in the second row is not, since
 * it is locked; focusing one of the next rooms, the third row's first, adds the room one step on from it though that
 * one is locked too, and nothing further along.
 */
test("focusing a room makes the room one step on from it available, on top of those the rooms picked lead to", async ({
    page,
}) => {
    await takeCell(page, RUN_MAP, 0, 0);
    await takeCell(page, RUN_MAP, 1, 1);
    await leaveBoard(page, RUN_MAP, await nodeAt(page, RUN_MAP, 2, 0));

    const resting = await readCells(page, RUN_MAP);

    await (await nodeAt(page, RUN_MAP, 2, 0)).focus();

    expectAvailable(
        resting,
        await readCells(page, RUN_MAP),
        indexesAt(resting, [[3, 1]]),
        indexesAt(resting, [
            [2, 0],
            [2, 2],
        ]),
        "only the room one step on from the focused one joins, nothing beyond it",
    );
});

test("focusing a skill makes the skill one step on from it available, on top of those the skills taken lead to", async ({
    page,
}) => {
    await takeSkills(page, ["Spark", "Fire", "Frost"]);
    await leaveBoard(page, SKILLS, skill(page, "Steam"));

    const resting = await readCells(page, SKILLS);

    await skill(page, "Steam").focus();

    expectAvailable(
        resting,
        await readCells(page, SKILLS),
        indexesNamed(resting, ["Storm"]),
        indexesNamed(resting, ["Ember", "Steam", "Ice"]),
        "Storm, one step on from Steam, joins though it is still locked",
    );
});

/**
 * Each connector is matched to the two nodes it joins by where its gradient starts and ends, which is the line's own
 * two end points in the drawing's units. What is read back is the paint a connector was given — its width and its two
 * stop colors — as one opaque signature, so the check is that the connectors of one status share one and differ from
 * the other statuses', and never what any one is.
 */
const readConnectors = (page: Page, scope: string) =>
    page.evaluate((root) => {
        const board = document.querySelector(`${root} ul`)!.parentElement!;
        const boxes = [...board.querySelectorAll("li")].map((element) => {
            const item = element as HTMLElement;

            return {
                left: Number.parseFloat(item.style.left),
                top: Number.parseFloat(item.style.top),
                width: Number.parseFloat(item.style.width),
                height: Number.parseFloat(item.style.height),
            };
        });
        const slack = 1;
        const find = (x: number, y: number) =>
            boxes.findIndex(
                (box) =>
                    x >= box.left - slack &&
                    x <= box.left + box.width + slack &&
                    y >= box.top - slack &&
                    y <= box.top + box.height + slack,
            );

        return [...board.querySelectorAll(":scope > svg > g")].map((group) => {
            const gradient = group.querySelector("linearGradient")!;
            const read = (name: string) => Number(gradient.getAttribute(name));

            return {
                fromIndex: find(read("x1"), read("y1")),
                toIndex: find(read("x2"), read("y2")),
                paint: [
                    group.querySelector("path")?.getAttribute("stroke-width"),
                    ...[...gradient.querySelectorAll("stop")].map((stop) => stop.getAttribute("style")),
                ].join("|"),
            };
        });
    }, scope);

type Connector = Awaited<ReturnType<typeof readConnectors>>[number];

type ConnectorStatus = "taken" | "available" | "other";

const STATUS_ORDER: ConnectorStatus[] = ["other", "available", "taken"];

/**
 * The status a connector should have: taken between two picks, available from a pick to a node that can still be
 * picked or from the focused node to any, and other for the rest. Every pick is disabled on both pages, so a node
 * that can still be picked is one not disabled.
 */
const statusOf = (cells: Cell[], pickedIndexes: number[], focusedIndex?: number) => (connector: Connector) => {
    const isPicked = (index: number) => pickedIndexes.includes(index);

    if (isPicked(connector.fromIndex) && isPicked(connector.toIndex)) return "taken";
    if (isPicked(connector.fromIndex) && !cells[connector.toIndex].isDisabled) return "available";
    if (connector.fromIndex === focusedIndex) return "available";

    return "other";
};

/**
 * Each status has connectors, the connectors of one status share one look, and the three looks differ.
 */
const expectStatusLooks = (connectors: Connector[], getStatus: (connector: Connector) => ConnectorStatus) => {
    expect(
        connectors.every((connector) => connector.fromIndex >= 0 && connector.toIndex >= 0),
        "every connector was matched to the two nodes it joins",
    ).toBe(true);

    const looks = STATUS_ORDER.map((status) => {
        const paints = new Set(connectors.filter((connector) => getStatus(connector) === status).map((c) => c.paint));

        expect(paints.size, `the ${status} connectors share one look`).toBe(1);

        return [...paints][0];
    });

    expect(new Set(looks).size, "and the three looks differ").toBe(STATUS_ORDER.length);
};

const paintsOf = (connectors: Connector[]) => connectors.map((connector) => connector.paint).join();

test("lines between rooms picked are taken, lines on to rooms that can be picked available, and focus adds its own", async ({
    page,
}) => {
    await takeCell(page, RUN_MAP, 0, 0);
    await takeCell(page, RUN_MAP, 1, 1);
    await leaveBoard(page, RUN_MAP, await nodeAt(page, RUN_MAP, 2, 0));

    const resting = await readConnectors(page, RUN_MAP);
    const cells = await readCells(page, RUN_MAP);
    const picked = indexesAt(cells, [
        [0, 0],
        [1, 1],
    ]);

    expectStatusLooks(resting, statusOf(cells, picked));

    await (await nodeAt(page, RUN_MAP, 2, 0)).focus();

    await expect
        .poll(async () => paintsOf(await readConnectors(page, RUN_MAP)), { message: "focus has changed some" })
        .not.toBe(paintsOf(resting));

    expectStatusLooks(await readConnectors(page, RUN_MAP), statusOf(cells, picked, indexesAt(cells, [[2, 0]])[0]));
});

test("lines between skills taken are taken, lines on to skills that can open available, and focus adds its own", async ({
    page,
}) => {
    await takeSkills(page, ["Spark", "Fire", "Frost"]);
    await leaveBoard(page, SKILLS, skill(page, "Steam"));

    const resting = await readConnectors(page, SKILLS);
    const cells = await readCells(page, SKILLS);
    const picked = indexesNamed(cells, ["Spark", "Fire", "Frost"]);

    expectStatusLooks(resting, statusOf(cells, picked));

    await skill(page, "Steam").focus();

    await expect
        .poll(async () => paintsOf(await readConnectors(page, SKILLS)), { message: "focus has changed some" })
        .not.toBe(paintsOf(resting));

    expectStatusLooks(await readConnectors(page, SKILLS), statusOf(cells, picked, indexesNamed(cells, ["Steam"])[0]));
});

/**
 * A line drawn under another where the two share a stretch looks like the one on top there. With Fire and Ember
 * taken, Fire's line up to Ember is taken while Fire's into a still-locked Steam is not, so the drawing must run
 * other lines first, then available ones, then taken ones.
 */
test("lines are drawn other first, then available, then taken, so a shared stretch shows the furthest along", async ({
    page,
}) => {
    await takeSkills(page, ["Spark", "Fire", "Ember"]);
    await leaveBoard(page, SKILLS, skill(page, "Steam"));

    const connectors = await readConnectors(page, SKILLS);
    const cells = await readCells(page, SKILLS);
    const ranks = connectors.map((connector) =>
        STATUS_ORDER.indexOf(statusOf(cells, indexesNamed(cells, ["Spark", "Fire", "Ember"]))(connector)),
    );

    expect(new Set(ranks).size, "all three statuses are on the board").toBe(STATUS_ORDER.length);
    expect(ranks, "and they come in that order").toEqual([...ranks].sort((first, second) => first - second));
});

test("switching the first row's side puts it at the other end of the board", async ({ page }) => {
    for (const scope of [RUN_MAP, SKILLS]) {
        const read = async () => {
            const cells = await readCells(page, scope);

            return { first: cells[0], last: cells[cells.length - 1] };
        };

        const before = await read();

        expect(before.first.top, `by default the first row of ${scope} is at the bottom`).toBeGreaterThan(
            before.last.top,
        );
    }

    await pick(page, "firstRowSide", "start");

    for (const scope of [RUN_MAP, SKILLS]) {
        const cells = await readCells(page, scope, { orientation: "vertical", firstRowSide: "start" });

        expect(cells[0].top, `and with it at the start it is at the top of ${scope}`).toBeLessThan(
            cells[cells.length - 1].top,
        );
    }
});

test("turning the board horizontal swaps its axes, and the first row's side follows", async ({ page }) => {
    const vertical = await readCells(page, SKILLS);
    const named = (cells: Cell[], name: string) => cells.find((cell) => cell.text === name)!;

    expect(named(vertical, "Fire").top, "upright, one row shares a height").toBeCloseTo(
        named(vertical, "Frost").top,
        1,
    );
    expect(named(vertical, "Fire").left, "and its nodes differ across the board").toBeLessThan(
        named(vertical, "Frost").left,
    );

    await pick(page, "orientation", "horizontal");

    const across = await readCells(page, SKILLS, { orientation: "horizontal", firstRowSide: "end" });

    expect(named(across, "Fire").left, "turned, one row shares a position along the page").toBeCloseTo(
        named(across, "Frost").left,
        1,
    );
    expect(named(across, "Fire").top, "the node that was first across is still first").toBeLessThan(
        named(across, "Frost").top,
    );
    expect(named(across, "Spark").left, "the rows run along the page, the first at the end").toBeGreaterThan(
        named(across, "Storm").left,
    );

    await pick(page, "firstRowSide", "start");

    const flipped = await readCells(page, SKILLS, { orientation: "horizontal", firstRowSide: "start" });

    expect(named(flipped, "Spark").left, "and putting it at the start turns the rows round").toBeLessThan(
        named(flipped, "Storm").left,
    );
});

/**
 * The reason the connectors stop at the edges rather than running from center to center: a node's box hides whatever
 * is under it only while it is fully opaque, so a line crossing a half-faded node shows through it. Each path is
 * read for its first and last points, which are the ends the page's sample was handed, and every point it names, the
 * ones a curve leans on too. They are in layout space — a node's box off the inline style the component wrote, a
 * path's points in the drawing's own units — since the Playground draws everything scaled to the window.
 *
 * The first point is on the edge of its node facing the row the line heads for, and the last on the facing edge of
 * the other, so which edge is read off where the other node is rather than off the layout.
 */
const readConnectorFaults = (page: Page, scope: string, layout: Layout) =>
    page.evaluate(
        ({ root, shape }) => {
            const isHorizontal = shape.orientation === "horizontal";
            const board = document.querySelector(`${root} ul`)!.parentElement!;
            const boxes = [...board.querySelectorAll("li")].map((element) => {
                const item = element as HTMLElement;
                const left = Number.parseFloat(item.style.left);
                const top = Number.parseFloat(item.style.top);
                const width = Number.parseFloat(item.style.width);
                const height = Number.parseFloat(item.style.height);

                return { left, top, right: left + width, bottom: top + height };
            });
            const inset = 1;
            const slack = 0.5;
            const containing = (x: number, y: number) =>
                boxes.find(
                    (box) =>
                        x >= box.left - slack &&
                        x <= box.right + slack &&
                        y >= box.top - slack &&
                        y <= box.bottom + slack,
                );
            const range = (box: (typeof boxes)[number]) =>
                isHorizontal ? { min: box.left, max: box.right } : { min: box.top, max: box.bottom };

            const faults: string[] = [];
            const paths = [...board.querySelectorAll(":scope > svg path")];

            for (const path of paths) {
                const numbers = (path.getAttribute("d") ?? "").match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g)!.map(Number);
                const points: Array<[number, number]> = [];

                for (let at = 0; at + 1 < numbers.length; at += 2) points.push([numbers[at], numbers[at + 1]]);

                const [startX, startY] = points[0];
                const [endX, endY] = points[points.length - 1];
                const from = containing(startX, startY);
                const to = containing(endX, endY);

                if (!from || !to || from === to) {
                    faults.push("a line does not run from one node to another");

                    continue;
                }

                const fromRange = range(from);
                const toRange = range(to);
                const isAhead = (toRange.min + toRange.max) * 0.5 > (fromRange.min + fromRange.max) * 0.5;
                const startAlong = isHorizontal ? startX : startY;
                const endAlong = isHorizontal ? endX : endY;

                if (Math.abs(startAlong - (isAhead ? fromRange.max : fromRange.min)) > slack) {
                    faults.push(`a line leaves the edge of its first node that faces away from the row it heads for`);
                }

                if (Math.abs(endAlong - (isAhead ? toRange.min : toRange.max)) > slack) {
                    faults.push(`a line arrives at the edge of its second node that faces away from the first`);
                }

                for (const [x, y] of points) {
                    for (const box of boxes) {
                        if (
                            x > box.left + inset &&
                            x < box.right - inset &&
                            y > box.top + inset &&
                            y < box.bottom - inset
                        ) {
                            faults.push(`a line passes under a node at ${Math.round(x)},${Math.round(y)}`);
                        }
                    }
                }
            }

            return { faults: [...new Set(faults)], count: paths.length };
        },
        { root: scope, shape: layout },
    );

test("no connector passes under its own two nodes, and each meets the edges that face each other", async ({ page }) => {
    for (const layout of [DEFAULT_LAYOUT, LAYOUTS[3]]) {
        await applyLayout(page, layout);

        for (const sample of CONNECTOR_SAMPLES) {
            await pick(page, "connector", sample);

            for (const scope of [RUN_MAP, SKILLS]) {
                const { faults, count } = await readConnectorFaults(page, scope, layout);

                expect(count, `${scope} draws its connectors`).toBeGreaterThan(0);
                expect(
                    faults,
                    `${scope} drawn as ${sample}, ${layout.orientation} with the first row at the ${layout.firstRowSide}`,
                ).toEqual([]);
            }
        }
    }
});

test("Steam opens only once both Fire and Frost are taken, whichever comes first", async ({ page }) => {
    const steam = skill(page, "Steam");

    await expect(steam, "closed at the start").toHaveAttribute("aria-disabled", "true");

    for (const order of [
        ["Fire", "Frost"],
        ["Frost", "Fire"],
    ]) {
        await takeSkill(page, "Spark");
        await expect(steam, "still closed with Spark taken").toHaveAttribute("aria-disabled", "true");

        await takeSkill(page, order[0]);
        await expect(steam, `${order[0]} alone is not enough`).toHaveAttribute("aria-disabled", "true");

        await takeSkill(page, order[1]);
        await expect(steam, `${order[0]} and ${order[1]} together open it`).not.toHaveAttribute(
            "aria-disabled",
            "true",
        );

        await page.locator(SKILLS_RESTART).click();
        await expect(skill(page, "Spark"), "starting over").not.toHaveAttribute("aria-disabled", "true");
    }
});

test("Storm opens once any one of Ember, Steam or Ice is taken", async ({ page }) => {
    const storm = skill(page, "Storm");

    await expect(storm, "closed at the start").toHaveAttribute("aria-disabled", "true");

    const routes: Array<{ before: string[]; last: string }> = [
        { before: ["Spark", "Fire"], last: "Ember" },
        { before: ["Spark", "Frost"], last: "Ice" },
        { before: ["Spark", "Fire", "Frost"], last: "Steam" },
    ];

    for (const route of routes) {
        await takeSkills(page, route.before);
        await expect(storm, `closed with ${route.before.join(", ")} taken`).toHaveAttribute("aria-disabled", "true");

        await takeSkill(page, route.last);
        await expect(storm, `${route.last} alone opens it`).not.toHaveAttribute("aria-disabled", "true");

        await page.locator(SKILLS_RESTART).click();
        await expect(skill(page, "Spark"), "starting over").not.toHaveAttribute("aria-disabled", "true");
    }
});

test("starting the skill web over closes everything but the first skill", async ({ page }) => {
    await takeSkill(page, "Spark");

    await expect(skill(page, "Fire"), "and opens what follows it").not.toHaveAttribute("aria-disabled", "true");

    await page.locator(SKILLS_RESTART).click();

    await expect(skill(page, "Spark"), "starting over opens the first skill again").not.toHaveAttribute(
        "aria-disabled",
        "true",
    );
    await expect(skill(page, "Fire"), "and closes the one that followed").toHaveAttribute("aria-disabled", "true");
});

/**
 * The badge marks the rule on the edge the lines arrive at, which is the edge facing the first row, since that is
 * where every line into a merging skill comes from. Spark shares a column with both merging skills, so the way from
 * either to Spark is the way to the first row, and the badge's middle is expected on that edge's middle.
 */
test("the badge sits centered on the edge where the lines arrive, in every layout", async ({ page }) => {
    for (const layout of LAYOUTS) {
        await page.goto("/pathways");
        await expect(page.locator(SKILL_NODE).first()).toBeVisible();
        await applyLayout(page, layout);

        const isHorizontal = layout.orientation === "horizontal";
        const spark = (await skill(page, "Spark").boundingBox())!;

        for (const name of ["Steam", "Storm"]) {
            const node = (await skill(page, name).boundingBox())!;
            const badge = (await skill(page, name).locator('span[aria-hidden="true"]').boundingBox())!;
            const direction = Math.sign(isHorizontal ? spark.x - node.x : spark.y - node.y);
            const message = `${name}, ${layout.orientation} with the first row at the ${layout.firstRowSide}`;
            const tolerance = 1.5;

            const badgeAlong = isHorizontal ? badge.x + badge.width * 0.5 : badge.y + badge.height * 0.5;
            const nodeAlong = isHorizontal ? node.x + node.width * 0.5 : node.y + node.height * 0.5;
            const half = isHorizontal ? node.width * 0.5 : node.height * 0.5;
            const badgeAcross = isHorizontal ? badge.y + badge.height * 0.5 : badge.x + badge.width * 0.5;
            const nodeAcross = isHorizontal ? node.y + node.height * 0.5 : node.x + node.width * 0.5;

            expect(
                Math.abs(badgeAlong - (nodeAlong + direction * half)),
                `${message}: on the edge facing the first row`,
            ).toBeLessThan(tolerance);
            expect(Math.abs(badgeAcross - nodeAcross), `${message}: centered along that edge`).toBeLessThan(tolerance);
        }
    }
});

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("the rule on a merging skill is read as part of its name, and a skill with no rule has no badge", async ({
    page,
}) => {
    const rules: string[] = [];

    for (const name of ["Steam", "Storm"]) {
        const node = skill(page, name);
        const hidden = node.locator('span:not([aria-hidden="true"])');
        const badge = node.locator('span[aria-hidden="true"]');

        await expect(hidden, `${name} holds its rule as text for a screen reader`).toHaveCount(1);
        await expect(badge, `and the badge beside it is kept out of the name`).toHaveCount(1);

        const rule = ((await hidden.textContent()) ?? "").trim();

        expect(rule, `${name}'s rule is words`).not.toBe("");
        await expect(node, `${name}'s name carries its rule`).toHaveAccessibleName(new RegExp(escapeRegExp(rule)));
        await expect(node, `and still starts with the skill itself`).toHaveAccessibleName(new RegExp(`^${name}`));

        rules.push(rule);
    }

    expect(rules[0], "the two rules say different things").not.toBe(rules[1]);
    await expect(
        skill(page, "Fire").locator('span[aria-hidden="true"]'),
        "a skill with no rule carries no badge",
    ).toHaveCount(0);
});

const numbersIn = (transform: string) => (transform.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g) ?? []).map(Number);

const STILL_FRAMES = 5;

/** The window's transform and every node's box, on screen, with the window's own box to measure them against. */
const readView = (page: Page) =>
    page.locator(`${RUN_MAP} ul`).evaluate((list) => {
        const board = list.parentElement!;
        const frame = board.parentElement!.getBoundingClientRect();
        const plain = (box: DOMRect) => ({ left: box.left, top: box.top, right: box.right, bottom: box.bottom });

        return {
            transform: getComputedStyle(board).transform,
            frame: plain(frame),
            boxes: [...list.querySelectorAll("li")].map((item) => plain(item.getBoundingClientRect())),
        };
    });

type View = Awaited<ReturnType<typeof readView>>;

const isFramed = (view: View, index: number) => {
    const box = view.boxes[index];
    const tolerance = 0.5;

    return (
        box.left >= view.frame.left - tolerance &&
        box.right <= view.frame.right + tolerance &&
        box.top >= view.frame.top - tolerance &&
        box.bottom <= view.frame.bottom + tolerance
    );
};

/**
 * The board's transform once it has stopped moving: a glide that has drawn the right nodes into view can still be
 * easing its last fraction of a pixel. Still means unchanged across several frames the browser actually drew, counted
 * inside the page, since two readings some time apart can agree in the middle of a glide on a busy machine.
 */
const readRestingTransform = async (page: Page) => {
    await expect
        .poll(
            () =>
                page.locator(`${RUN_MAP} ul`).evaluate(
                    (list, frames) =>
                        new Promise<boolean>((resolve) => {
                            const board = list.parentElement!;
                            const first = getComputedStyle(board).transform;

                            let left = frames;

                            const check = () => {
                                if (getComputedStyle(board).transform !== first) return resolve(false);
                                if (--left === 0) return resolve(true);

                                requestAnimationFrame(check);
                            };

                            requestAnimationFrame(check);
                        }),
                    STILL_FRAMES,
                ),
            { message: "the board has stopped moving" },
        )
        .toBe(true);

    return (await readView(page)).transform;
};

/**
 * The window opens already showing the first row, and does not glide there: a view that began somewhere else and eased
 * to the first row would be caught in motion a moment after it first drew. So the board's transform is read as soon as
 * the window is up, the first row is checked to be inside the frame then, and a moment later it is the same transform.
 * The last room is outside the frame, so the window is showing part of the board and not all of it.
 */
test("the map opens showing the first row inside the frame, and does not slide there", async ({ page }) => {
    await expect.poll(async () => (await readView(page)).transform, { message: "the window is up" }).not.toBe("none");

    const first = await readView(page);
    const cells = await readCells(page, RUN_MAP);
    const firstRow = cells.filter((cell) => cell.row === 0);
    const lastRow = cells.filter((cell) => cell.row === Math.max(...cells.map((cell) => cell.row)));

    for (const cell of firstRow)
        expect(isFramed(first, cell.index), `first row, column ${cell.col}, is framed`).toBe(true);
    for (const cell of lastRow) expect(isFramed(first, cell.index), "the last row is not framed").toBe(false);

    await page.waitForTimeout(SETTLE_MS);

    const later = numbersIn((await readView(page)).transform);

    numbersIn(first.transform).forEach((value, index) =>
        expect(later[index], "the view did not move after it first drew").toBeCloseTo(value, 1),
    );
});

/**
 * Focusing a room the window does not show moves the window to show it. After four picks the next row's first room can
 * be picked, and the window, which framed the walk down to the room just picked, is checked to leave it out of the
 * frame first, so that a view already showing it cannot pass.
 */
test("focusing a room outside the view moves the view to show it", async ({ page }) => {
    await takeCell(page, RUN_MAP, 0, 0);
    await takeCell(page, RUN_MAP, 1, 0);
    await takeCell(page, RUN_MAP, 2, 0);
    await takeCell(page, RUN_MAP, 3, 1);
    await page.locator(`${RUN_MAP} [data-readout]`).click();

    const resting = numbersIn(await readRestingTransform(page));
    const target = (await readCells(page, RUN_MAP)).find((cell) => cell.row === 4 && cell.col === 0)!;

    expect(isFramed(await readView(page), target.index), "the room is not in the frame yet").toBe(false);

    await (await nodeAt(page, RUN_MAP, 4, 0)).focus();

    await expect
        .poll(async () => isFramed(await readView(page), target.index), { message: "the view has moved to show it" })
        .toBe(true);

    const moved = numbersIn(await readRestingTransform(page));

    expect(
        moved.some((value, index) => Math.abs(value - resting[index]) > 1),
        "by moving the board under the frame",
    ).toBe(true);
});

test("starting the run map over clears the picks and returns the view to the first row", async ({ page }) => {
    await expect.poll(async () => (await readView(page)).transform, { message: "the window is up" }).not.toBe("none");

    const initialTransform = numbersIn(await readRestingTransform(page));

    await expect(page.locator(RUN_RESTART), "nothing to start over at the start").toHaveAttribute(
        "aria-disabled",
        "true",
    );

    await takeCell(page, RUN_MAP, 0, 0);
    await takeCell(page, RUN_MAP, 1, 0);
    await takeCell(page, RUN_MAP, 2, 0);
    await takeCell(page, RUN_MAP, 3, 1);
    await takeCell(page, RUN_MAP, 4, 0);

    const moved = numbersIn(await readRestingTransform(page));

    expect(
        moved.some((value, index) => Math.abs(value - initialTransform[index]) > 1),
        "walking down the map moved the view",
    ).toBe(true);

    await page.locator(RUN_RESTART).click();

    await expect
        .poll(
            async () => {
                const now = numbersIn((await readView(page)).transform);

                return now.every((value, index) => Math.abs(value - initialTransform[index]) < 0.5);
            },
            { message: "the view is back on the first row" },
        )
        .toBe(true);

    const cells = await readCells(page, RUN_MAP);

    expect(
        cells.filter((cell) => !cell.isDisabled).every((cell) => cell.row === 0),
        "only the first row can be picked again",
    ).toBe(true);
    await expect(page.locator(RUN_RESTART), "and there is nothing to start over").toHaveAttribute(
        "aria-disabled",
        "true",
    );
});

test("a room's name says where it leads, so two rooms of one kind can be told apart", async ({ page }) => {
    const names = await Promise.all(
        [0, 2, 4].map(async (col) =>
            (await nodeAt(page, RUN_MAP, 0, col)).evaluate((element) => element.textContent ?? ""),
        ),
    );

    expect(new Set(names).size, "each opening room is named apart from the others").toBe(names.length);

    for (const name of names) expect(name, "and says where it leads").toMatch(/leads to/);
});

test("a skill's name says which skills it needs, joined the way its rule reads", async ({ page }) => {
    await expect(skill(page, "Steam"), "every skill before it").toHaveAccessibleName(/needs Fire and Frost/);
    await expect(skill(page, "Storm"), "one skill before it").toHaveAccessibleName(/needs Ember, Steam or Ice/);
});
