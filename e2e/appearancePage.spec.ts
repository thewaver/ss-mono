import { type Page, expect, test } from "@playwright/test";

import { tabKey } from "./helpers";

/**
 * The Appearance page draws one row per theme style, each a radio whose samples are painted in that row's theme style whatever the page
 * around it wears, and picking a row applies its theme style to the whole Playground. The samples are a picture, not
 * controls. A row is found by the id the page gives it from its theme style's registry key, and what a theme style paints is never
 * written down: rows are compared with each other, and the page with the row it was switched to. Nor is the theme style the
 * Playground starts on: each test reads which row the page wears and picks the others from there.
 */
const THEME_STYLES = '[data-view="appearance"]';
const SAMPLES = `${THEME_STYLES} [aria-hidden="true"]`;
const ROW_ID_PREFIX = "theme-style-row-";

/** The theme style rows' radio group, apart from the Theme rows' group above it. */
const themeStyleGroup = (page: Page) =>
    page.locator(THEME_STYLES).getByRole("radiogroup", { name: "Theme style", exact: true });

const row = (themeStyle: string) => `#${ROW_ID_PREFIX}${themeStyle}`;

/** The radio that picks a row: the row is what the radio paints, so the two share a parent. */
const rowRadio = (page: Page, themeStyle: string) =>
    page.locator(row(themeStyle)).locator("xpath=..").getByRole("radio");

/** What the first button among a row's samples look like: whatever a theme style may change about a button. */
const samplePaint = (page: Page, themeStyle: string) =>
    page
        .locator(`${row(themeStyle)} button > *`)
        .first()
        .evaluate((painter) => {
            const style = getComputedStyle(painter);

            return [
                style.fontFamily,
                style.backgroundColor,
                style.backgroundImage,
                style.boxShadow,
                style.color,
                style.borderColor,
            ].join("|");
        });

/** The classes of the element inside a row that carries the row's theme style, two levels in, past the boundary. */
const rowThemeStyleClasses = (page: Page, themeStyle: string) =>
    page.locator(`${row(themeStyle)} > * > *`).evaluate((element) => [...element.classList]);

/** Whether the document root carries every one of those classes, which is what applying a theme style to the page does. */
const pageWears = (page: Page, classes: string[]) =>
    page.evaluate((tokens) => tokens.every((token) => document.documentElement.classList.contains(token)), classes);

/** Every row's theme style, in page order, split into the ones the page wears and the rest. */
const splitRows = async (page: Page) => {
    const themeStyles = await page
        .locator(`${THEME_STYLES} [id^="${ROW_ID_PREFIX}"]`)
        .evaluateAll((rows, prefix) => rows.map((element) => element.id.slice(prefix.length)), ROW_ID_PREFIX);

    const worn: string[] = [];
    const others: string[] = [];

    for (const themeStyle of themeStyles) {
        ((await pageWears(page, await rowThemeStyleClasses(page, themeStyle))) ? worn : others).push(themeStyle);
    }

    return { worn, others };
};

test.beforeEach(async ({ page }) => {
    await page.goto("/appearance");
    await expect(page.locator(THEME_STYLES).getByRole("radio").first()).toBeVisible();
});

test("a row's samples wear its own theme style, and keep it when the page changes theme style", async ({ page }) => {
    const { worn, others } = await splitRows(page);

    expect(worn, "the page wears exactly one row's theme style").toHaveLength(1);
    const [start] = worn;
    const startClasses = await rowThemeStyleClasses(page, start);
    const startPaint = await samplePaint(page, start);

    let watched: string | undefined;

    for (const themeStyle of others) {
        if ((await samplePaint(page, themeStyle)) !== startPaint) {
            watched = themeStyle;
            break;
        }
    }

    expect(watched, "some other row is drawn unlike the page's own").toBeDefined();

    const watchedPaint = await samplePaint(page, watched!);
    const picked = others.find((themeStyle) => themeStyle !== watched);

    expect(picked, "and a third row is left to pick").toBeDefined();

    await rowRadio(page, picked!).click();

    await expect
        .poll(() => pageWears(page, startClasses), "the page has left the theme style it started on")
        .toBe(false);
    expect(await samplePaint(page, watched!), "and the watched row is drawn as it was").toBe(watchedPaint);
});

test("clicking a row applies its theme style to the page and checks its radio", async ({ page }) => {
    const {
        others: [themeStyle],
    } = await splitRows(page);
    const radio = rowRadio(page, themeStyle);
    const classes = await rowThemeStyleClasses(page, themeStyle);

    await expect(radio).not.toBeChecked();

    await radio.click();

    await expect(radio, "the row is picked").toBeChecked();
    await expect(themeStyleGroup(page).getByRole("radio", { checked: true }), "and only that row").toHaveCount(1);
    await expect.poll(() => pageWears(page, classes), "the page wears the row's theme style").toBe(true);
});

test("nothing among the samples takes focus, by keyboard or from script", async ({ page }) => {
    const focusables = page.locator(`${SAMPLES} :is(button, input, textarea, [tabindex])`);

    expect(await focusables.count(), "the samples hold controls that would otherwise be focusable").toBeGreaterThan(0);

    await themeStyleGroup(page).getByRole("radio", { checked: true }).focus();
    await page.keyboard.press(tabKey(page));

    expect(
        await page.evaluate((selector) => document.activeElement?.closest(selector) !== null, SAMPLES),
        "Tab leaves the group without stopping inside a row",
    ).toBe(false);

    const tookFocus = await focusables.evaluateAll((elements) =>
        elements.some((element) => {
            (element as HTMLElement).focus();

            return document.activeElement === element;
        }),
    );

    expect(tookFocus, "no sample accepts focus when asked for it").toBe(false);
});
