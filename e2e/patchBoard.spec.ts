import { type Page, expect, test } from "@playwright/test";

import {
    demo,
    expectAnnounced,
    prop,
    readAnnouncements,
    readout,
    recordAnnouncements,
    waitUntilStill,
} from "./helpers";

const board = (key: string, label: string) => `${demo(key)} [role="group"][aria-label="${label}"]`;

const node = (key: string, label: string, boardLabel: string) =>
    `${board(key, boardLabel)} [role="button"][aria-label="${label}"]`;

/**
 * A socket's accessible name carries the node it belongs to, which side it is and whether it is connected
 * — and the last of those is the thing several of these tests are about to change. So a socket is found by
 * the beginning of that name rather than by all of it.
 */
const socket = (key: string, label: string, boardLabel: string) =>
    `${board(key, boardLabel)} [role="button"][aria-label^="${label},"]`;

const CHAIN = "chain";
const CHAIN_LABEL = "Signal chain";
const MIXER = "mixer";
const MIXER_LABEL = "Mixing desk";

/**
 * Where a cable actually ends — or starts, with `isStart` — in the same space as the socket it should be ending
 * on. The cable is drawn by the Playground as an SVG path, so its far end is `getPointAtLength` at the full
 * length and its near end at zero, put through the element's own screen matrix — which is what turns user units
 * into the client space a bounding box is reported in, whatever the `Viewport` around it is scaling by.
 */
const cableEnds = (page: Page, key: string, boardLabel: string, isStart = false) =>
    page.evaluate(
        ({ selector, isStart }) => {
            const paths = [...document.querySelectorAll<SVGPathElement>(`${selector} svg path`)];

            return paths.map((path) => {
                const point = path.getPointAtLength(isStart ? 0 : path.getTotalLength());
                const matrix = path.getScreenCTM();

                if (!matrix) throw new Error("the cable is not on screen");

                return {
                    x: point.x * matrix.a + point.y * matrix.c + matrix.e,
                    y: point.x * matrix.b + point.y * matrix.d + matrix.f,
                };
            });
        },
        { selector: board(key, boardLabel), isStart },
    );

const centerOf = (page: Page, selector: string) =>
    page.evaluate((value) => {
        const box = document.querySelector(value)?.getBoundingClientRect();

        if (!box) throw new Error("no such socket");

        return { x: box.left + box.width * 0.5, y: box.top + box.height * 0.5 };
    }, selector);

const cableCount = async (page: Page, key: string) => {
    const found = /(\d+) cables/.exec(await readout(page, key));

    return found ? Number(found[1]) : -1;
};

test.beforeEach(async ({ page }) => {
    await recordAnnouncements(page);
    await page.goto("/patch-board");
    await expect(page.locator("[data-example]").first()).toBeVisible();
});

/**
 * The reason this is a component rather than a tree with a drag prop: the cable is fixed to the socket
 * and the socket travels with the box. The gate is walked four steps down with the keyboard and the end
 * of the one cable on the board has to still be sitting on the gate's input, which has moved with it.
 */
test("a cable stays on its socket while the node it hangs off is moved", async ({ page }) => {
    const target = socket(CHAIN, "Gate in", CHAIN_LABEL);

    const before = await centerOf(page, target);
    const [endBefore] = await cableEnds(page, CHAIN, CHAIN_LABEL);

    expect(
        Math.hypot(endBefore.x - before.x, endBefore.y - before.y),
        "the cable starts out on the socket",
    ).toBeLessThan(2);

    await page.locator(node(CHAIN, "Gate", CHAIN_LABEL)).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    const after = await centerOf(page, target);
    const [endAfter] = await cableEnds(page, CHAIN, CHAIN_LABEL);

    expect(after.y, "the gate has actually moved down the board").toBeGreaterThan(before.y);
    expect(
        Math.hypot(endAfter.x - after.x, endAfter.y - after.y),
        "and the cable is still on the socket it was on",
    ).toBeLessThan(2);
});

/**
 * The keyboard route for wiring, which is the half a mouse-only patch bay never has. Enter on a socket
 * takes a cable out of it, the arrows step through the sockets it could go to, and Enter drops it in. The
 * step order is the sockets of the board in turn — the gate's three, then the lamp's one — so the fourth
 * step from the clock's output is the lamp's input.
 */
test("a cable can be taken from one socket and dropped in another without a pointer", async ({ page }) => {
    expect(await cableCount(page, CHAIN), "one cable to start with").toBe(1);

    await page.locator(socket(CHAIN, "Clock tick", CHAIN_LABEL)).focus();
    await page.keyboard.press("Enter");

    await expectAnnounced(page, "Clock tick", { message: "picking it up says where it came from" });

    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");

    expect(await cableCount(page, CHAIN), "and the board has a second cable").toBe(2);
    expect(await readout(page, CHAIN), "which runs from the clock to the lamp").toContain(
        "connected clock tick to lamp sig",
    );
});

/**
 * The refusal, which is the other half of what the sockets are for. The gate's second input is disabled,
 * so a cable aimed at it is announced as refused and dropping it there leaves the board as it was rather
 * than making a connection nobody allowed.
 */
test("a socket that cannot take the cable says so, and refuses the drop", async ({ page }) => {
    await page.locator(socket(CHAIN, "Clock tick", CHAIN_LABEL)).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");

    await expectAnnounced(page, "cannot connect", { message: "the aim is announced as one that cannot be made" });

    await page.keyboard.press("Enter");

    expect(await cableCount(page, CHAIN), "and no cable was added").toBe(1);
});

/**
 * An input holds one cable and no more, which is what makes a patch bay different from a list of edges.
 * The desk's first channel is already fed by the drums, so the bass is refused there — and the same bass,
 * offered to the next channel along, is taken. The rule is about the state of the socket rather than about
 * which socket it is.
 */
test("an input that already has a cable will not take a second", async ({ page }) => {
    await page.locator(socket(MIXER, "Bass out", MIXER_LABEL)).click();
    await page.locator(socket(MIXER, "Mixer channel one", MIXER_LABEL)).click();

    expect(await cableCount(page, MIXER), "the channel the drums are in stays as it was").toBe(2);

    await page.locator(socket(MIXER, "Bass out", MIXER_LABEL)).click();
    await page.locator(socket(MIXER, "Mixer channel two", MIXER_LABEL)).click();

    expect(await cableCount(page, MIXER), "and the free channel beside it takes the same cable").toBe(3);
});

/**
 * Unplugging, which has to be reachable or a wrong connection is permanent. Pressing an input that is
 * already carrying a cable takes it off rather than starting a second one.
 */
test("pressing a connected input unplugs it", async ({ page }) => {
    await page.locator(socket(CHAIN, "Gate in", CHAIN_LABEL)).focus();
    await page.keyboard.press("Enter");

    await expectAnnounced(page, "unplugged", { message: "the removal is announced" });

    expect(await cableCount(page, CHAIN), "and the cable is gone").toBe(0);
});

/**
 * The pointer route without a drag, which is what 2.5.7 Dragging Movements asks for: "all functionality
 * that uses a dragging movement for operation can be achieved by a single pointer without dragging". A
 * click picks the cable up and a second click puts it down, so a person who cannot hold a button down
 * while moving can still wire the board.
 */
test("a cable can be wired with two clicks and no drag at all", async ({ page }) => {
    await page.locator(socket(CHAIN, "Clock tick", CHAIN_LABEL)).click();
    await page.locator(socket(CHAIN, "Lamp signal", CHAIN_LABEL)).click();

    expect(await cableCount(page, CHAIN), "the second click made the connection").toBe(2);
});

/**
 * The consumer's own rule, on top of the component's. The mixing desk's board refuses any cable into the
 * amplifier that is not coming from the desk, so a source aimed straight at the amp is declined even
 * though the sockets themselves are a perfectly good pair.
 */
test("the consumer's refusal is enforced beside the component's own", async ({ page }) => {
    await page.locator(socket(MIXER, "Bass out", MIXER_LABEL)).click();
    await page.locator(socket(MIXER, "Amp in", MIXER_LABEL)).click();

    expect(await cableCount(page, MIXER), "the amp took nothing from the bass").toBe(2);

    await page.locator(socket(MIXER, "Bass out", MIXER_LABEL)).click();
    await page.locator(socket(MIXER, "Mixer channel two", MIXER_LABEL)).click();

    expect(await cableCount(page, MIXER), "while the desk takes it happily").toBe(3);
});

/**
 * The drag itself, which is the gesture the whole thing looks like it is for. It is worth a test of its own
 * beside the tap route because the two take different paths through the component: a drag starts only once
 * the pointer has traveled far enough to mean it, and a socket is far too small to hold the pointer for
 * that distance — so the board rather than the socket is what follows the pointer once a drag begins.
 */
test("a cable is drawn by dragging from one socket to another", async ({ page }) => {
    const from = await page.locator(socket(CHAIN, "Clock tick", CHAIN_LABEL)).boundingBox();
    const to = await page.locator(socket(CHAIN, "Lamp signal", CHAIN_LABEL)).boundingBox();

    if (!from || !to) throw new Error("the board has no such socket");

    await page.mouse.move(from.x + from.width * 0.5, from.y + from.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width * 0.5, to.y + to.height * 0.5, { steps: 12 });
    await page.mouse.up();

    expect(await cableCount(page, CHAIN), "the drag left a cable behind it").toBe(2);
});

/**
 * And the same gesture on a box, which is the other thing a pointer can do here: the box follows the pointer
 * and the cable hanging off it follows the box.
 */
test("a box is moved by dragging it, and its cable comes along", async ({ page }) => {
    const target = socket(CHAIN, "Gate in", CHAIN_LABEL);
    const box = await page.locator(node(CHAIN, "Gate", CHAIN_LABEL)).boundingBox();

    if (!box) throw new Error("the board has no such node");

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5 + 60, box.y + box.height * 0.5 - 40, { steps: 12 });
    await page.mouse.up();

    const moved = await page.locator(node(CHAIN, "Gate", CHAIN_LABEL)).boundingBox();
    const after = await centerOf(page, target);
    const [end] = await cableEnds(page, CHAIN, CHAIN_LABEL);

    expect(moved?.x ?? 0, "the box went where the pointer took it").toBeGreaterThan(box.x);
    expect(Math.hypot(end.x - after.x, end.y - after.y), "and the cable is still on the socket it was on").toBeLessThan(
        2,
    );
});

/**
 * Two boards sharing a group. A box dragged off the first and over the second is drawn on the second where it would
 * land, as an inert copy nobody can reach, while its place on the first stands empty; letting go moves it across,
 * and the readout counts it on its new board. Aimed at the left of the second board, clear of the speaker already
 * there.
 */
const SHARED = "shared";
const FIRST_LABEL = "Instruments";
const SECOND_LABEL = "Outputs";

test("a box dragged from one board to another is previewed on the second, and lands there", async ({ page }) => {
    await page.locator(demo(SHARED)).scrollIntoViewIfNeeded();

    expect(await readout(page, SHARED), "two boxes on the first board, one on the second").toContain(
        "2 on the first board, 1 on the second",
    );

    const box = await page.locator(node(SHARED, "Synth", FIRST_LABEL)).boundingBox();
    const target = await page.locator(board(SHARED, SECOND_LABEL)).boundingBox();

    if (!box || !target) throw new Error("the example has no such board or node");

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(target.x + target.width * 0.25, target.y + target.height * 0.5, { steps: 20 });

    await expect(
        page.locator(`${board(SHARED, SECOND_LABEL)} [inert][aria-hidden="true"]`),
        "the second board draws where the box would land",
    ).toHaveCount(1);
    await expect(
        page.locator(node(SHARED, "Synth", FIRST_LABEL)).locator('xpath=ancestor::*[@role="group"][1]'),
        "and the first no longer shows it in its old place, though it keeps it, and its focus, until the drop",
    ).toHaveCSS("opacity", "0");

    await page.mouse.up();

    await expect(page.locator(node(SHARED, "Synth", SECOND_LABEL)), "the box is now on the second board").toHaveCount(
        1,
    );
    await expect(page.locator(node(SHARED, "Synth", FIRST_LABEL)), "and gone from the first").toHaveCount(0);
    await expect(
        page.locator(`${board(SHARED, SECOND_LABEL)} [inert][aria-hidden="true"]`),
        "with the preview cleared",
    ).toHaveCount(0);
    expect(await readout(page, SHARED)).toContain("1 on the first board, 2 on the second");
});

/**
 * Snapping, in the effects rack. The rack's board snaps every spot a node is aimed at to a grid, and the
 * page draws that grid as dots behind the board. Where the grid lies is read back from the page rather than
 * written here: the dots are one background tile apart, measured against the board's own width, and a node
 * is on the grid when its corner is a whole number of those tiles from the board's corner — to within a
 * twentieth of a tile, which absorbs the rounding of a scaled client rect and nothing more.
 */
const RACK = "rack";
const RACK_LABEL = "Effects rack";
const GRID_SLACK = 0.05;

const rackPlacement = (page: Page, label: string) =>
    page.evaluate(
        (args) => {
            const root = document.querySelector(args.boardSelector) as HTMLElement | null;
            const slot = document.querySelector(args.nodeSelector)?.closest('[role="group"]');

            if (!root || !slot || !root.parentElement) throw new Error("the rack has no such node");

            const board = root.getBoundingClientRect();
            const box = slot.getBoundingClientRect();
            const cell = parseFloat(getComputedStyle(root.parentElement).backgroundSize) / root.offsetWidth;
            const x = (box.left - board.left) / board.width;
            const y = (box.top - board.top) / board.width;

            return { x, y, cell, columns: x / cell, rows: y / cell };
        },
        { boardSelector: board(RACK, RACK_LABEL), nodeSelector: node(RACK, label, RACK_LABEL) },
    );

const isOnGrid = (count: number) => Math.abs(count - Math.round(count)) < GRID_SLACK;

/**
 * The drag is by an amount that is deliberately not a whole number of grid steps. The node is asked where it
 * is while the button is still down, because the snap is applied to every aim and not only to the drop, and
 * again once it is let go.
 */
test("a node dragged in the rack lands on the grid, and is shown on it during the drag", async ({ page }) => {
    await page.locator(demo(RACK)).scrollIntoViewIfNeeded();

    const before = await rackPlacement(page, "Reverb");
    const box = await page.locator(node(RACK, "Reverb", RACK_LABEL)).boundingBox();

    if (!box) throw new Error("the rack has no such node");

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5 + 37, box.y + box.height * 0.5 + 23, { steps: 12 });

    const during = await rackPlacement(page, "Reverb");

    await page.mouse.up();

    const after = await rackPlacement(page, "Reverb");

    expect(during.x, "the node is following the pointer before it is let go").toBeGreaterThan(before.x);
    expect(isOnGrid(during.columns) && isOnGrid(during.rows), "and is on the grid while still being dragged").toBe(
        true,
    );
    expect(after.x, "the node went where the pointer took it").toBeGreaterThan(before.x);
    expect(after.y, "down as well as across").toBeGreaterThan(before.y);
    expect(isOnGrid(after.columns), "and came to rest on a grid column").toBe(true);
    expect(isOnGrid(after.rows), "and on a grid row").toBe(true);
});

/**
 * The keyboard step on this board is smaller than a grid step, so a step that was simply snapped would snap
 * straight back to where it began and the key would do nothing. Instead an arrow goes to the next grid spot
 * along, which is exactly one grid step, and nothing moves on the other axis.
 */
test("an arrow key takes a node in the rack to the next grid spot", async ({ page }) => {
    const before = await rackPlacement(page, "Reverb");

    await page.locator(node(RACK, "Reverb", RACK_LABEL)).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");

    const across = await rackPlacement(page, "Reverb");

    expect(across.columns - before.columns, "one grid step across").toBeCloseTo(1, 1);
    expect(across.rows, "and no step up or down").toBeCloseTo(before.rows, 1);

    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    const down = await rackPlacement(page, "Reverb");

    expect(down.rows - across.rows, "one grid step down").toBeCloseTo(1, 1);
    expect(down.columns, "and no step across").toBeCloseTo(across.columns, 1);
});

/**
 * The rack refuses a cable that would close a loop. Its chain already runs input, filter, delay, reverb, so a
 * cable from the reverb back into the delay's feedback would feed the reverb its own signal, and the board
 * declines it. The same feedback socket takes a cable from the input, which closes nothing — so the refusal
 * is about the loop, not about the socket.
 */
test("a cable that would close a loop is refused, and the same socket takes one that would not", async ({ page }) => {
    expect(await cableCount(page, RACK), "three cables in the chain to start with").toBe(3);

    await page.locator(socket(RACK, "Reverb out", RACK_LABEL)).click();
    await page.locator(socket(RACK, "Delay feedback", RACK_LABEL)).click();

    expect(await cableCount(page, RACK), "the reverb was not let back into the delay").toBe(3);

    await page.locator(socket(RACK, "Input out", RACK_LABEL)).click();
    await page.locator(socket(RACK, "Delay feedback", RACK_LABEL)).click();

    expect(await cableCount(page, RACK), "while the input, which is upstream of nothing, is taken").toBe(4);
});

/**
 * From the keyboard the refusal is heard before it is tried: once a cable from the reverb is aimed at the
 * delay's feedback socket, the aim is announced as one that cannot connect. The sockets are stepped through
 * in turn until the feedback socket is the one aimed at — each step waits for its own announcement before the
 * next, so the walk never runs ahead of what has been heard. One lap of the board's controls bounds the walk.
 */
test("a cable aimed at a socket that would close a loop is announced as refused", async ({ page }) => {
    const lap = await page.locator(`${board(RACK, RACK_LABEL)} [role="button"]`).count();

    await page.locator(socket(RACK, "Reverb out", RACK_LABEL)).focus();
    await page.keyboard.press("Enter");

    let heard = await readAnnouncements(page);

    for (let step = 0; step < lap && !heard.at(-1)?.includes("Delay feedback"); step++) {
        const count = heard.length;

        await page.keyboard.press("ArrowRight");
        await expect
            .poll(async () => (await readAnnouncements(page)).length, { message: "each step is announced" })
            .toBeGreaterThan(count);

        heard = await readAnnouncements(page);
    }

    expect(heard.at(-1), "the feedback socket is reached by stepping, and the aim there is refused").toContain(
        "Delay feedback, cannot connect",
    );

    await page.keyboard.press("Enter");

    expect(await cableCount(page, RACK), "so dropping it there adds no cable").toBe(3);
});

/**
 * Zoom and pan. The board takes a view — the part of itself the window shows — and draws inside a window it scales and
 * moves itself, laid out at its own width with `boardWidth`. It converts the pointer against its own measured box,
 * which already includes the transform, so after zooming in a node dragged by some distance moves by that same distance
 * on screen, and its cable still meets its socket. Where the window has moved to is read as where the board's box sits
 * against the window's, never as a scale or an offset.
 */
const PAN = "pan";
const PAN_LABEL = "Recording chain";

const panState = (page: Page, label: string) =>
    page.evaluate(
        (args) => {
            const root = document.querySelector(args.boardSelector);
            const window = root?.parentElement;
            const slot = document.querySelector(args.nodeSelector)?.closest('[role="group"]');

            if (!root || !window || !slot) throw new Error("the panned board has no window");

            const view = window.getBoundingClientRect();
            const board = root.getBoundingClientRect();
            const box = slot.getBoundingClientRect();

            return {
                boardLeft: board.left - view.left,
                boardWidth: board.width,
                isInView:
                    box.left >= view.left - 1 &&
                    box.right <= view.right + 1 &&
                    box.top >= view.top - 1 &&
                    box.bottom <= view.bottom + 1,
            };
        },
        { boardSelector: board(PAN, PAN_LABEL), nodeSelector: node(PAN, label, PAN_LABEL) },
    );

/**
 * Zooms in with the wheel over a node, which keeps that node under the pointer and so inside the window: the window
 * opens on the left end of a long chain, and most of the board is outside it.
 */
const zoomInOn = async (page: Page, label: string) => {
    const root = page.locator(board(PAN, PAN_LABEL));

    await page.locator(demo(PAN)).scrollIntoViewIfNeeded();

    const before = await root.boundingBox();
    const box = (await page.locator(node(PAN, label, PAN_LABEL)).boundingBox())!;

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.wheel(0, -200);
    await waitUntilStill(root);

    const after = await root.boundingBox();

    expect(after?.width ?? 0, "the board is drawn larger after zooming in").toBeGreaterThan(before?.width ?? 0);
};

test("after zooming in, a dragged node lands under the pointer and its cable stays on its socket", async ({ page }) => {
    await zoomInOn(page, "Mic");

    const target = socket(PAN, "Mic out", PAN_LABEL);
    const box = await page.locator(node(PAN, "Mic", PAN_LABEL)).boundingBox();

    if (!box) throw new Error("the board has no such node");

    const dx = 40;
    const dy = 10;

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5 + dx, box.y + box.height * 0.5 + dy, { steps: 12 });
    await page.mouse.up();

    const moved = await page.locator(node(PAN, "Mic", PAN_LABEL)).boundingBox();
    const after = await centerOf(page, target);
    const ends = await cableEnds(page, PAN, PAN_LABEL, true);

    expect(Math.abs((moved?.x ?? 0) - box.x - dx), "the node moved across as far as the pointer did").toBeLessThan(2);
    expect(Math.abs((moved?.y ?? 0) - box.y - dy), "and down as far as the pointer did").toBeLessThan(2);
    expect(
        Math.min(...ends.map((end) => Math.hypot(end.x - after.x, end.y - after.y))),
        "and the cable is still on the socket it was on",
    ).toBeLessThan(2);
});

/**
 * Wiring goes through the same conversion, so a cable dragged from one socket to another on a zoomed board connects
 * them, and its far end is drawn on the socket it was dropped in. Zoomed out until the whole board shows, so both ends
 * are in the window at once.
 */
test("zoomed out, a cable dragged between sockets connects them and meets the socket", async ({ page }) => {
    const root = page.locator(board(PAN, PAN_LABEL));

    await page.locator(demo(PAN)).scrollIntoViewIfNeeded();

    for (let press = 0; press < 6; press++) await page.locator("#patchBoardZoomOut").click();

    await waitUntilStill(root);

    const before = await cableCount(page, PAN);
    const from = await centerOf(page, socket(PAN, "Compressor out", PAN_LABEL));
    const to = await centerOf(page, socket(PAN, "Recorder in", PAN_LABEL));

    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();

    expect(await cableCount(page, PAN), "the drag left one more cable").toBe(before + 1);

    const ends = await cableEnds(page, PAN, PAN_LABEL);

    expect(
        Math.min(...ends.map((end) => Math.hypot(end.x - to.x, end.y - to.y))),
        "and one cable ends on the recorder's socket",
    ).toBeLessThan(2);
});

/**
 * A drag that starts on empty board moves the window; one that starts on a node carries the node and leaves the window
 * where it was.
 */
test("a drag on empty board pans the window, and a drag on a node carries the node instead", async ({ page }) => {
    await page.locator(demo(PAN)).scrollIntoViewIfNeeded();

    const window = (await page.locator(board(PAN, PAN_LABEL)).evaluate((root) => {
        const box = root.parentElement!.getBoundingClientRect();

        return { x: box.x, y: box.y, width: box.width, height: box.height };
    }))!;
    const start = await panState(page, "Mic");

    await page.mouse.move(window.x + window.width * 0.5, window.y + window.height - 4);
    await page.mouse.down();
    await page.mouse.move(window.x + window.width * 0.5 - 120, window.y + window.height - 4, { steps: 12 });
    await page.mouse.up();

    const panned = await panState(page, "Mic");

    expect(panned.boardLeft, "the board moved left under the window").toBeLessThan(start.boardLeft - 50);

    const box = (await page.locator(node(PAN, "EQ", PAN_LABEL)).boundingBox())!;

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5 + 30, box.y + box.height * 0.5 + 10, { steps: 8 });
    await page.mouse.up();

    expect((await panState(page, "Mic")).boardLeft, "the window stayed where it was").toBeCloseTo(panned.boardLeft, 0);
    expect((await readout(page, PAN)).includes("moved eq"), "and the node was moved").toBe(true);
});

test("the wheel over the board zooms it", async ({ page }) => {
    await page.locator(demo(PAN)).scrollIntoViewIfNeeded();

    const start = await panState(page, "Mic");
    const box = (await page.locator(board(PAN, PAN_LABEL)).boundingBox())!;

    await page.mouse.move(box.x + 40, box.y + 40);
    await page.mouse.wheel(0, 400);
    await waitUntilStill(page.locator(board(PAN, PAN_LABEL)));

    await expect
        .poll(async () => (await panState(page, "Mic")).boardWidth, { message: "the board is drawn smaller" })
        .toBeLessThan(start.boardWidth);
});

/**
 * Carrying a node with the keyboard does not move focus, so nothing would bring the window along on its own; the
 * board keeps the carried node in view instead. The mic starts at the window's left edge and is carried right until
 * it is well past where the window ended — and the window has followed it.
 */
test("a node carried with the keyboard past the edge of the window brings the window with it", async ({ page }) => {
    await page.locator(demo(PAN)).scrollIntoViewIfNeeded();

    const before = await panState(page, "Mic");

    expect(before.isInView, "the mic starts in view").toBe(true);

    await page.locator(node(PAN, "Mic", PAN_LABEL)).focus();
    await page.keyboard.press("Enter");

    for (let press = 0; press < 15; press++) await page.keyboard.press("Shift+ArrowRight");

    await waitUntilStill(page.locator(node(PAN, "Mic", PAN_LABEL)));

    const carried = await panState(page, "Mic");

    expect(carried.boardLeft, "the window has moved to follow").toBeLessThan(before.boardLeft);
    expect(carried.isInView, "and the carried mic is still inside it").toBe(true);

    await page.keyboard.press("Enter");
    await waitUntilStill(page.locator(node(PAN, "Mic", PAN_LABEL)));

    expect((await panState(page, "Mic")).isInView, "where it stays once it is dropped").toBe(true);
});

/**
 * The beams are the page's paint over the cables the board hands it, one per plugged cable on every example, and the
 * page's "Beams moving" box is the stop WCAG 2.2.2 asks of anything moving for more than five seconds. Whether a beam
 * is moving is read off the play state of the animations running on it, which is the example's own state rather than
 * its paint, and holds however the beam happens to be animated.
 */
const BEAMS = "chain";
const BEAM = `${demo(BEAMS)} [data-beam]`;

const readBeamStates = (page: Page) =>
    page
        .locator(BEAM)
        .evaluateAll((beams) => beams.map((beam) => beam.getAnimations().map((animation) => animation.playState)));

test("every plugged cable carries a beam, and turning the beams off stops them all", async ({ page }) => {
    const cableCount = Number((await readout(page, BEAMS)).match(/^(\d+) cables/)![1]);

    await expect(page.locator(BEAM)).toHaveCount(cableCount);
    await expect
        .poll(async () =>
            (await readBeamStates(page)).every(
                (states) => states.length > 0 && states.every((state) => state === "running"),
            ),
        )
        .toBe(true);

    await page.locator(`${prop("isBeamPlaying")} input`).uncheck();

    await expect
        .poll(
            async () =>
                (await readBeamStates(page)).every(
                    (states) => states.length > 0 && states.every((state) => state === "paused"),
                ),
            {
                message: "every beam is stopped",
            },
        )
        .toBe(true);
});
