import { expect, test } from "@playwright/test";

import { example, prop, revealProp, waitUntilStill } from "./helpers";

/**
 * The image preset chooses the sizes rather than being given them, so what a browser has to confirm is
 * different from what `elementMosaic.spec.ts` confirms about the other one.
 *
 * A row is scaled so that it fills the fixed side exactly, which is the property that makes the arrangement
 * look deliberate rather than ragged — every row ends flush, gaps included, on both edges.
 *
 * Each image keeps its own shape while that happens. The comparison is against `naturalWidth` and
 * `naturalHeight` read off the element itself rather than against anything the page wrote, because those
 * are the numbers the component works from and they are the only honest reference for "undistorted".
 *
 * The row count is not asked for. It falls out of the target shape, and the assertion that says so is a
 * comparison rather than a fixed number: asking for a square has to land nearer a square than asking for a
 * landscape does, whatever either one actually measures.
 *
 * Both presets share one Playground page, so this addresses its demo by the example key `images`. Wrapping
 * each image in something of the consumer's own is a knob on that example rather than a second demo, which
 * is why the last test turns it on before it looks.
 */
const MOSAIC = example("images");

const item = (scope: string) => `${scope} div[style*="left"]`;

const numberField = (key: string) => `${prop(key)} input`;
const selectField = (key: string) => `${prop(key)} [role="combobox"]`;

type Tile = { left: number; top: number; width: number; height: number; ratio: number };

const tiles = (page: import("@playwright/test").Page, scope: string): Promise<Tile[]> =>
    page.evaluate(
        (selector) =>
            [...document.querySelectorAll(selector)].map((element) => {
                const box = element as HTMLElement;
                const image = box.querySelector("img") as HTMLImageElement;

                return {
                    left: box.offsetLeft,
                    top: box.offsetTop,
                    width: box.offsetWidth,
                    height: box.offsetHeight,
                    ratio: image.naturalWidth / image.naturalHeight,
                };
            }),
        item(scope),
    );

const rootSize = (page: import("@playwright/test").Page, scope: string) =>
    page.evaluate((selector) => {
        const root = (document.querySelector(selector) as HTMLElement).parentElement as HTMLElement;

        return { width: root.offsetWidth, height: root.offsetHeight };
    }, item(scope));

const rowsOf = (placed: Tile[]) => {
    const byTop = new Map<number, Tile[]>();

    for (const tile of placed) byTop.set(tile.top, [...(byTop.get(tile.top) ?? []), tile]);

    return [...byTop.values()];
};

/**
 * Several demos have a knob of the same key, so a pick from a demo's own knobs closes them again afterwards: left open,
 * the next pick would find that row already showing and change the wrong demo. The shared panel stays open.
 */
const pick = async (page: import("@playwright/test").Page, key: string, name: string, exampleKey?: string) => {
    await revealProp(page, key, exampleKey);
    await page.locator(selectField(key)).click();
    await page.locator(`[role="listbox"]`).getByRole("option", { name, exact: true }).click();

    if (exampleKey === undefined) return;

    await page.keyboard.press("Escape");
    await page.locator(prop(key)).first().waitFor({ state: "hidden" });
};

/**
 * The box a demo sits in, resized the way its corner handle would leave it: the handle writes the box's own width and
 * height, so the spec writes the same two.
 */
const resizeBox = (page: import("@playwright/test").Page, scope: string, size: { width: number; height: number }) =>
    page.locator(`${scope} [data-measure-box]`).evaluate((box, next) => {
        (box as HTMLElement).style.width = `${next.width}px`;
        (box as HTMLElement).style.height = `${next.height}px`;
    }, size);

const isInside = (placed: Tile[], root: { width: number; height: number }) =>
    placed.every(
        (tile) =>
            tile.left >= -1 &&
            tile.top >= -1 &&
            tile.left + tile.width <= root.width + 1 &&
            tile.top + tile.height <= root.height + 1,
    );

/**
 * The Playground starts every image demo aimed at its container. The cases written before that option existed are
 * about a stated target shape, so they ask for a square first.
 */
test.beforeEach(async ({ page }) => {
    await page.goto("/image-mosaic");
    await expect(page.locator(`${MOSAIC} img`).first()).toBeVisible();
    await pick(page, "shapeKey", "square", "images");
});

test("every row ends flush with both edges, gaps counted", async ({ page }) => {
    await revealProp(page, "gap");
    const gap = Number(await page.locator(numberField("gap")).inputValue());
    const root = await rootSize(page, MOSAIC);

    const spans = rowsOf(await tiles(page, MOSAIC)).map(
        (row) => row.reduce((span, tile) => span + tile.width, 0) + (row.length - 1) * gap,
    );

    for (const span of spans) expect(Math.abs(span - root.width)).toBeLessThanOrEqual(1);
});

test("an image is resized but never reshaped", async ({ page }) => {
    const distorted = (await tiles(page, MOSAIC)).filter(
        (tile) => Math.abs(tile.width / tile.height - tile.ratio) > 0.02,
    );

    expect(distorted, "the row scale is one number per row, so a wrong one shows up as a squashed image").toEqual([]);
});

test("asking for a square lands nearer a square than asking for a landscape does", async ({ page }) => {
    const square = await rootSize(page, MOSAIC);

    await pick(page, "shapeKey", "landscape", "images");

    await expect
        .poll(async () => {
            const landscape = await rootSize(page, MOSAIC);

            return landscape.height;
        })
        .toBeLessThan(square.height);
});

test("a taller target shape asks for more rows than a wider one", async ({ page }) => {
    await pick(page, "shapeKey", "landscape", "images");

    const wide = rowsOf(await tiles(page, MOSAIC)).length;

    await pick(page, "shapeKey", "portrait", "images");

    await expect.poll(async () => rowsOf(await tiles(page, MOSAIC)).length).toBeGreaterThan(wide);
});

test("anchoring the height fills columns instead of rows", async ({ page }) => {
    const upright = await rootSize(page, MOSAIC);

    await pick(page, "sizeAnchor", "height");

    await expect
        .poll(async () => (await rootSize(page, MOSAIC)).width, {
            message: "the width is now the free side, so the parent no longer sets it",
        })
        .not.toBe(upright.width);

    await revealProp(page, "gap");
    const gap = Number(await page.locator(numberField("gap")).inputValue());

    /**
     * The width changing is what sets the tiles rearranging, so a single reading taken the moment it changes can
     * catch them mid-way — which is how this case once failed now and then with a column 50 off. It reads until
     * the columns settle.
     */
    await expect
        .poll(
            async () => {
                const root = await rootSize(page, MOSAIC);
                const columns = new Map<number, Tile[]>();

                for (const tile of await tiles(page, MOSAIC)) {
                    columns.set(tile.left, [...(columns.get(tile.left) ?? []), tile]);
                }

                return [...columns.values()].every(
                    (column) =>
                        Math.abs(
                            column.reduce((total, tile) => total + tile.height, 0) +
                                (column.length - 1) * gap -
                                root.height,
                        ) <= 1,
                );
            },
            { message: "every column spans the anchored height, gaps included" },
        )
        .toBe(true);
});

test("whatever the consumer wraps the image in fills the cell, without being told a size", async ({ page }) => {
    await revealProp(page, "isDecorated");
    await page.locator(`${prop("isDecorated")} input`).check();
    await expect(page.locator(`${MOSAIC} a`).first()).toBeVisible();

    const mismatched = await page.evaluate((selector) => {
        const cells = [...document.querySelectorAll(selector)] as HTMLElement[];

        return cells
            .map((cell) => {
                const wrapper = cell.querySelector("a") as HTMLElement;

                return {
                    cell: `${cell.offsetWidth}x${cell.offsetHeight}`,
                    wrapper: `${wrapper.offsetWidth}x${wrapper.offsetHeight}`,
                };
            })
            .filter((pair) => pair.cell !== pair.wrapper);
    }, item(MOSAIC));

    expect(mismatched, "an inline anchor has to be stretched by the cell, not by anything the page wrote").toEqual([]);
});

test.describe("aimed at the container", () => {
    test.beforeEach(async ({ page }) => {
        await pick(page, "shapeKey", "container", "images");
    });

    test("the mosaic stays inside its box both ways, however the box is shaped", async ({ page }) => {
        for (const size of [
            { width: 420, height: 240 },
            { width: 260, height: 480 },
        ]) {
            await resizeBox(page, MOSAIC, size);

            await expect
                .poll(async () => isInside(await tiles(page, MOSAIC), await rootSize(page, MOSAIC)), {
                    message: `every picture inside a ${size.width} by ${size.height} box`,
                })
                .toBe(true);
        }
    });

    test("a taller box asks for more rows than a wider one", async ({ page }) => {
        await resizeBox(page, MOSAIC, { width: 480, height: 220 });
        await waitUntilStill(page.locator(MOSAIC));
        const wide = rowsOf(await tiles(page, MOSAIC)).length;

        await resizeBox(page, MOSAIC, { width: 240, height: 480 });

        await expect.poll(async () => rowsOf(await tiles(page, MOSAIC)).length).toBeGreaterThan(wide);
    });
});

test("with resizing on scale, a smaller box scales the arrangement instead of packing it again", async ({ page }) => {
    await pick(page, "resizing", "scale", "images");
    await resizeBox(page, MOSAIC, { width: 400, height: 400 });
    await waitUntilStill(page.locator(MOSAIC));

    const before = await tiles(page, MOSAIC);

    await resizeBox(page, MOSAIC, { width: 200, height: 400 });

    await expect
        .poll(
            async () => {
                const after = await tiles(page, MOSAIC);

                return after.every((tile, index) => Math.abs(tile.width / before[index].width - 0.5) < 0.02);
            },
            { message: "every picture is the same fraction of its old width, which a fresh packing would not give" },
        )
        .toBe(true);

    expect(rowsOf(await tiles(page, MOSAIC)).length, "the same rows, only smaller").toBe(rowsOf(before).length);
    expect(isInside(await tiles(page, MOSAIC), await rootSize(page, MOSAIC))).toBe(true);
});

test("with columns, every column spans the same height, gaps counted", async ({ page }) => {
    await pick(page, "orientation", "vertical", "images");
    await revealProp(page, "gap");
    const gap = Number(await page.locator(numberField("gap")).inputValue());

    await expect
        .poll(async () => {
            const columns = new Map<number, Tile[]>();

            for (const tile of await tiles(page, MOSAIC)) {
                columns.set(tile.left, [...(columns.get(tile.left) ?? []), tile]);
            }

            const heights = [...columns.values()].map(
                (column) => column.reduce((total, tile) => total + tile.height, 0) + (column.length - 1) * gap,
            );

            return columns.size > 1 && Math.max(...heights) - Math.min(...heights) <= 1;
        })
        .toBe(true);
});

test.describe("lines left as they fall", () => {
    const RAGGED = example("ragged");

    test.beforeEach(async ({ page }) => {
        await pick(page, "shapeKey", "square", "ragged");
    });

    test("every row has one height, and no picture is reshaped", async ({ page }) => {
        await expect
            .poll(async () => {
                const placed = await tiles(page, RAGGED);

                return (
                    placed.every((tile) => Math.abs(tile.height - placed[0].height) <= 1) &&
                    placed.every((tile) => Math.abs(tile.width / tile.height - tile.ratio) <= 0.02)
                );
            })
            .toBe(true);
    });

    test("letting pictures move ahead never needs more rows than keeping their order", async ({ page }) => {
        await waitUntilStill(page.locator(RAGGED));
        const kept = rowsOf(await tiles(page, RAGGED)).length;

        await revealProp(page, "isReordered", "ragged");
        await page.locator(`${prop("isReordered")} input`).check();
        await waitUntilStill(page.locator(RAGGED));

        expect(rowsOf(await tiles(page, RAGGED)).length).toBeLessThanOrEqual(kept);
    });
});

test("the collage covers its whole rectangle, with only the gaps left over", async ({ page }) => {
    const COLLAGE = example("collage");

    await pick(page, "shapeKey", "square", "collage");
    await revealProp(page, "gap");
    await page.locator(numberField("gap")).fill("0");
    await page.locator(numberField("gap")).blur();

    await expect
        .poll(
            async () => {
                const placed = await tiles(page, COLLAGE);
                const root = await rootSize(page, COLLAGE);
                const covered = placed.reduce((area, tile) => area + tile.width * tile.height, 0);

                return Math.abs(covered / (root.width * root.height) - 1);
            },
            { message: "no holes, with the gap at nothing" },
        )
        .toBeLessThan(0.02);

    const placed = await tiles(page, COLLAGE);

    expect(placed.every((tile) => Math.abs(tile.width / tile.height - tile.ratio) <= 0.02)).toBe(true);
});
