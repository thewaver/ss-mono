import { type Page, expect, test } from "@playwright/test";

import { example, prop } from "./helpers";

const COMPLEX = example("complex");
const MEASURE_COPY = `${COMPLEX} [inert]`;

/**
 * The output is checked against the measuring copy beside it rather than against a sentence written down here.
 * The measuring copy is the source exactly as this framework rendered it, so the comparison asks only whether the
 * split lost or repeated anything. A written-down sentence also asked how each framework turns the example's
 * markup into text, and they differ: Vue keeps a space where a line break meets a block element and the JSX
 * frameworks drop it, and Prettier puts that line break back on every commit, so the Vue page could never match.
 *
 * Each side is read as its words in order, with every line break counted as a space. The two copies break their
 * lines differently: the source by its own block elements (the `div` around "one" starts a line of its own), the
 * output by a `<br>` wherever the text wrapped or the source had a `\n`. Raw text sees neither, so it would
 * report "appearsone" on one side and "appears one" on the other for the same picture. The measuring copy is
 * hidden, so `innerText`, which would do this reading for us, returns nothing for it.
 */
const readText = (selector: string) => (selector: string) => {
    const measured = document.querySelector(selector);
    const read = (root: Element | null | undefined) => {
        const parts: string[] = [];
        const walk = (node: Node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                parts.push(node.textContent ?? "");

                return;
            }

            if (!(node instanceof Element)) return;

            const isBreak = node.tagName === "BR" || !getComputedStyle(node).display.startsWith("inline");

            if (isBreak) parts.push(" ");

            node.childNodes.forEach(walk);

            if (isBreak) parts.push(" ");
        };

        if (root) root.childNodes.forEach(walk);

        return parts.join("").replace(/\s+/g, " ").trim();
    };

    return { source: read(measured), output: read(measured?.nextElementSibling) };
};

test.beforeEach(async ({ page }) => {
    await page.goto("/typewriter");
    await expect(page.locator(MEASURE_COPY)).toBeAttached();
});

/**
 * The component renders the source twice: once to measure, once as the per-character output it animates.
 * The measuring copy is the accessibility hazard — left readable, a screen reader would announce the
 * whole text and then every character of it again.
 */
test("the measuring copy is hidden from assistive technology and from the tab order", async ({ page }) => {
    await expect(page.locator(MEASURE_COPY), "the measuring copy is hidden from a screen reader").toHaveAttribute(
        "aria-hidden",
        "true",
    );
    await expect(
        page.locator(MEASURE_COPY),
        "and inert, so nothing inside it can be tabbed to or clicked",
    ).toHaveAttribute("inert", "");
    await expect(page.locator(`${MEASURE_COPY} a`), "even though it contains a real link").toHaveCount(1);
});

test("the typed output carries the source text exactly", async ({ page }) => {
    const { source, output } = await page.evaluate(readText(MEASURE_COPY), MEASURE_COPY);

    expect(source.length, "the measuring copy holds text, so the comparison is not of two blanks").toBeGreaterThan(0);
    expect(output, "a splitter that drops or repeats a character is invisible on the page and obvious here").toBe(
        source,
    );
});

test("the output is split per character rather than left as one run", async ({ page }) => {
    const spans = await page.locator(`${COMPLEX} [inert] + div span`).count();

    expect(spans, "each animated element needs its own box to be staggered").toBeGreaterThan(5);
});

/**
 * A run draws a box per character while it plays and drops back to plain runs of text once it has ended, so
 * whether those boxes are there is whether a run is playing. The button under the example starts one again
 * from the first character.
 */
test("the button under the example types the text again from the start", async ({ page }) => {
    const isPlaying = () =>
        page.locator(`${COMPLEX} [inert] + div`).evaluate((output) => !!output.querySelector(":scope > span > span"));

    await expect.poll(isPlaying, { message: "the first run plays out and ends", timeout: 30_000 }).toBe(false);

    await page.locator("#typeItAgain").click();

    await expect.poll(isPlaying, { message: "pressing the button starts a run again" }).toBe(true);
});

/**
 * The Fade out button plays the letters away in the order they arrived, from the whole text showing. A letter
 * that has not begun its fade yet is read for whether it shows at all, opacity included, so a fade-out that
 * picked up from a half-typed text — its later letters still transparent — is caught on any frame.
 */
const fadeFrame = (page: Page) =>
    page.evaluate(
        (copySelector) =>
            new Promise<{ characters: number; waitingShown: boolean[] }>((resolve) =>
                requestAnimationFrame(() => {
                    const output = document.querySelector(copySelector)!.nextElementSibling;
                    const characters = output
                        ? [...output.querySelectorAll("*")].filter((element) => element.getAnimations().length > 0)
                        : [];
                    const waiting = characters.filter((character) => {
                        const animation = character.getAnimations()[0];

                        return Number(animation.currentTime ?? -1) < Number(animation.effect!.getTiming().delay ?? 0);
                    });

                    resolve({
                        characters: characters.length,
                        waitingShown: waiting.map((character) =>
                            character.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
                        ),
                    });
                }),
            ),
        MEASURE_COPY,
    );

/** The text a reader can see or hear: `innerText` leaves out whatever `visibility: hidden` has taken away. */
const readableText = (page: Page) =>
    page.locator(`${COMPLEX} [inert] + div`).evaluate((output) => (output as HTMLElement).innerText.trim());

const FADED_WATCH_MS = 1_000;

test("Fade out starts from the whole text showing, and the letters yet to fade are all still there", async ({
    page,
}) => {
    await page.locator("#fadeItOut").click();

    await expect
        .poll(
            async () => {
                const { waitingShown } = await fadeFrame(page);

                return waitingShown.length > 0 && !waitingShown.includes(false);
            },
            {
                message: "a frame of the fade-out is caught with letters still to go, and every one of them shows",
                timeout: 30_000,
                intervals: [50],
            },
        )
        .toBe(true);
});

/**
 * A finished fade-out holds its last frame, where every letter is `visibility: hidden` — which also takes it out of
 * what a screen reader reads. A run that came to rest instead would draw the text plainly and show it again.
 */
test("after Fade out the text stays gone, for a screen reader too, until Fade in brings it back", async ({ page }) => {
    await page.locator("#fadeItOut").click();

    await expect
        .poll(() => readableText(page), { message: "the fade-out ends with nothing left to read", timeout: 30_000 })
        .toBe("");

    await page.waitForTimeout(FADED_WATCH_MS);

    expect(await readableText(page), "and it stays that way rather than coming to rest showing").toBe("");
    expect((await fadeFrame(page)).characters, "because the letters are held at their last frame").toBeGreaterThan(0);

    await page.locator("#typeItAgain").click();

    await expect
        .poll(
            async () =>
                (await readableText(page)) !== "" &&
                (await page
                    .locator(`${COMPLEX} [inert] + div`)
                    .evaluate((output) => !output.querySelector(":scope > span > span"))),
            { message: "Fade in plays the text back and leaves it at rest, readable", timeout: 30_000 },
        )
        .toBe(true);
});

test("structure survives the split but presentation is flattened onto the spans", async ({ page }) => {
    const output = page.locator(`${COMPLEX} [inert] + div`);

    await expect(output.locator("a[href]"), "a link stays a link, so the text is still usable").toHaveCount(1);
    await expect(output.locator("img"), "and an image stays an image").toHaveCount(1);
    await expect(
        output.locator("b"),
        "while bold is not re-emitted as a tag — it arrives as weight on the spans instead",
    ).toHaveCount(0);

    const inheritedWeight = await page.evaluate(() => getComputedStyle(document.body).fontWeight);

    const weights = await output
        .locator("span")
        .evaluateAll((spans) => [...new Set(spans.map((span) => getComputedStyle(span).fontWeight))].sort());

    expect(weights, "the plain run carries the weight the page hands it, whatever the theme sets that to").toContain(
        inheritedWeight,
    );
    expect(
        weights.some((weight) => Number(weight) > Number(inheritedWeight)),
        "and the bold run survives flattening as a heavier weight than its surroundings",
    ).toBe(true);
});

test("re-laying out the container leaves the text intact", async ({ page }) => {
    const width = page.locator(`${prop("textContainerWidth")} input`);

    await width.fill("320");
    await width.blur();

    await expect
        .poll(
            async () => {
                const { source, output } = await page.evaluate(readText(MEASURE_COPY), MEASURE_COPY);

                return output === source && source.length > 0;
            },
            { message: "a re-measure re-splits the text, and must not lose any of it on the way" },
        )
        .toBe(true);
});

/**
 * The phrases example owns a loop of its own: a run's end either holds the phrase and switches the component to
 * erasing, or — once an erase has ended — moves to the next phrase and types it. So the loop is read the way a
 * visitor sees it, from the phrase in the measuring copy, whether a run is playing (the output is split into a
 * box per character only while one is), and whether the text at rest is showing: an erased text rests hidden.
 *
 * The caret is the one `aria-hidden` element inside the output, which is how the example marks it.
 */
const PHRASES = example("phrases");
const PHRASES_COPY = `${PHRASES} [inert]`;
const PAUSE = "#pausePhrases";
const LOOP_TIMEOUT_MS = 15_000;
const PAUSED_WATCH_MS = 3_000;
const CARET_SAMPLES = 6;

type PhraseState = { phrase: string; isPlaying: boolean; isShowing: boolean };

const phraseState = (page: Page): Promise<PhraseState> =>
    page.evaluate((copySelector) => {
        const copy = document.querySelector(copySelector)!;
        const output = copy.nextElementSibling;
        const texts = output ? [...output.children].filter((child) => (child.textContent ?? "").trim() !== "") : [];

        return {
            phrase: (copy.textContent ?? "").trim(),
            isPlaying: !!output?.querySelector(":scope > span > span"),
            isShowing: texts.some((text) => text.checkVisibility({ visibilityProperty: true })),
        };
    }, PHRASES_COPY);

/**
 * One frame's reading of a run in progress, taken inside an animation frame so that the frame's progress has been
 * written and every character is held at it: which characters have begun arriving, which way
 * the run is playing, where the caret sits among the characters, and the caret's box beside the box of the
 * character it follows.
 */
const runFrame = (page: Page) =>
    page.evaluate(
        (copySelector) =>
            new Promise<{
                direction: string;
                delays: number[];
                started: boolean[];
                caretCount: number;
                caretAfter: number;
                caret: { top: number; bottom: number; left: number } | null;
                before: { top: number; bottom: number; right: number } | null;
            } | null>((resolve) =>
                requestAnimationFrame(() => {
                    const output = document.querySelector(copySelector)!.nextElementSibling;
                    const characters = output
                        ? [...output.querySelectorAll("span")].filter(
                              (element) =>
                                  element.childElementCount === 0 &&
                                  element.getAnimations().length > 0 &&
                                  !element.closest("[aria-hidden]"),
                          )
                        : [];
                    const animations = characters.map((character) => character.getAnimations()[0]);

                    if (!output || characters.length === 0 || animations.some((animation) => !animation)) {
                        return resolve(null);
                    }

                    const carets = [...output.querySelectorAll("[aria-hidden]")];
                    const caret = carets[0];
                    const caretAfter = caret ? characters.indexOf(caret.previousElementSibling as HTMLSpanElement) : -1;
                    const caretRect = caret?.getBoundingClientRect();
                    const beforeRect = caretAfter >= 0 ? characters[caretAfter].getBoundingClientRect() : undefined;
                    const delayOf = (animation: Animation) => Number(animation.effect!.getTiming().delay ?? 0);

                    resolve({
                        direction: String(animations[0].effect!.getComputedTiming().direction),
                        delays: animations.map(delayOf),
                        started: animations.map(
                            (animation) => Number(animation.currentTime ?? -1) >= delayOf(animation),
                        ),
                        caretCount: carets.length,
                        caretAfter,
                        caret: caretRect
                            ? { top: caretRect.top, bottom: caretRect.bottom, left: caretRect.left }
                            : null,
                        before: beforeRect
                            ? { top: beforeRect.top, bottom: beforeRect.bottom, right: beforeRect.right }
                            : null,
                    });
                }),
            ),
        PHRASES_COPY,
    );

const typingFrame = async (page: Page, direction = "normal") => {
    let frame: Awaited<ReturnType<typeof runFrame>> = null;

    await expect
        .poll(
            async () => {
                frame = await runFrame(page);

                return frame?.direction === direction;
            },
            { message: `a run playing ${direction} is caught`, timeout: LOOP_TIMEOUT_MS, intervals: [50] },
        )
        .toBe(true);

    return frame!;
};

const pickArrivalOrder = async (page: Page, key: string) => {
    await page.locator(`${prop("arrivalOrder")} [role="combobox"]`).click();
    await page.getByRole("option", { name: key, exact: true }).click();
};

const isIncreasing = (values: number[]) => values.every((value, index) => index === 0 || value > values[index - 1]);

const isDecreasing = (values: number[]) => values.every((value, index) => index === 0 || value < values[index - 1]);

test("the phrase erases and the next one types in, with nobody pressing anything", async ({ page }) => {
    const first = (await phraseState(page)).phrase;

    await typingFrame(page, "reverse");

    expect((await phraseState(page)).phrase, "the phrase on screen is the one being erased").toBe(first);

    await expect
        .poll(async () => (await phraseState(page)).phrase, {
            message: "once the erase ends the loop moves on to another phrase",
            timeout: LOOP_TIMEOUT_MS,
        })
        .not.toBe(first);

    await expect
        .poll(async () => (await phraseState(page)).isShowing, {
            message: "and types it in, where it rests showing",
            timeout: LOOP_TIMEOUT_MS,
        })
        .toBe(true);
});

/**
 * WCAG 2.2.2 Pause, Stop, Hide: the loop starts on its own and runs on past five seconds, so it needs a way to
 * stop it. A pause lets the run already playing finish and then holds whatever is on screen, so the check is
 * that once the text is at rest it stays exactly as it is for longer than the loop would ever wait, and that
 * resuming sets it going again.
 *
 * The pause is pressed while a phrase is being erased, because that is the one place the loop ever rests on an
 * erased text — unpaused, the next phrase starts typing the moment an erase ends. An erased text rests hidden.
 * If the press lands only after that erase has finished, the next phrase is already typing and the rest is that
 * phrase showing, so which of the two to expect is read off the phrase.
 */
test("Pause holds the loop where it is, an erased phrase rests hidden, and resuming sets it going again", async ({
    page,
}) => {
    await typingFrame(page, "reverse");

    const erasing = (await phraseState(page)).phrase;

    await page.locator(PAUSE).click();

    await expect
        .poll(async () => (await phraseState(page)).isPlaying, {
            message: "the run that was playing is allowed to finish",
            timeout: LOOP_TIMEOUT_MS,
        })
        .toBe(false);

    const held = await phraseState(page);

    expect(
        held.isShowing,
        held.phrase === erasing ? "the erased phrase rests hidden" : "the phrase typed in rests showing",
    ).toBe(held.phrase !== erasing);

    await page.waitForTimeout(PAUSED_WATCH_MS);

    expect(await phraseState(page), "nothing types, erases or changes phrase while paused").toEqual(held);

    await page.locator(PAUSE).click();

    await expect
        .poll(() => phraseState(page), { message: "resuming picks the loop up again", timeout: LOOP_TIMEOUT_MS })
        .not.toEqual(held);
});

/**
 * The caret is placed from the same progress the characters are held at, so at any frame of a typing run it sits
 * right after the last character to have begun arriving: everything before it has started and nothing after it has.
 * It is placed inline, after that character, so it shares that character's line and sits to its right —
 * wherever the text has wrapped to.
 */
test("while typing, the caret sits right after the most recent arrival, on that character's line", async ({ page }) => {
    const samples: NonNullable<Awaited<ReturnType<typeof runFrame>>>[] = [];

    while (samples.length < CARET_SAMPLES) {
        const frame = await typingFrame(page);

        if (frame.caretAfter >= 0) samples.push(frame);
    }

    for (const frame of samples) {
        expect(frame.caretCount, "there is exactly one caret while a run plays").toBe(1);
        expect(
            frame.started.slice(0, frame.caretAfter + 1),
            "every character up to the caret has begun arriving",
        ).not.toContain(false);
        expect(frame.started.slice(frame.caretAfter + 1), "and none after it has").not.toContain(true);

        const middle = (frame.caret!.top + frame.caret!.bottom) * 0.5;

        expect(middle, "the caret is on the line of the character it follows").toBeGreaterThanOrEqual(
            frame.before!.top,
        );
        expect(middle, "the caret is on the line of the character it follows").toBeLessThanOrEqual(
            frame.before!.bottom,
        );
        expect(frame.caret!.left, "and just to its right").toBeGreaterThanOrEqual(frame.before!.right - 1);
    }
});

/**
 * Once a phrase has typed in, the caret rests after the whole text — so it is on the line the text ends on,
 * to the right of the last character.
 */
test("at rest after typing, the caret sits after the last character, on its line", async ({ page }) => {
    const readRest = () =>
        page.evaluate((copySelector) => {
            const output = document.querySelector(copySelector)!.nextElementSibling;
            const caret = output?.querySelector("[aria-hidden]");
            const text = output
                ? [...output.children].filter((child) => (child.textContent ?? "").trim() !== "").at(-1)
                : undefined;

            if (!caret || !text || output!.querySelector(":scope > span > span")) return null;
            if (!text.checkVisibility({ visibilityProperty: true })) return null;

            const caretRect = caret.getBoundingClientRect();
            const range = document.createRange();

            range.selectNodeContents(text);

            const lastLine = [...range.getClientRects()].at(-1)!;

            return {
                caretMiddle: (caretRect.top + caretRect.bottom) * 0.5,
                caretLeft: caretRect.left,
                lineTop: lastLine.top,
                lineBottom: lastLine.bottom,
                lineRight: lastLine.right,
            };
        }, PHRASES_COPY);

    let rest: Awaited<ReturnType<typeof readRest>> = null;

    await expect
        .poll(
            async () => {
                rest = await readRest();

                return rest !== null;
            },
            { message: "a typed phrase is caught at rest", timeout: LOOP_TIMEOUT_MS, intervals: [50] },
        )
        .toBe(true);

    expect(rest!.caretMiddle, "the caret is on the line the text ends on").toBeGreaterThanOrEqual(rest!.lineTop);
    expect(rest!.caretMiddle, "the caret is on the line the text ends on").toBeLessThanOrEqual(rest!.lineBottom);
    expect(rest!.caretLeft, "and after its last character").toBeGreaterThanOrEqual(rest!.lineRight - 1);
});

/**
 * `computeCharacterWeights` decides the order the characters arrive in, and the page's "Arrival order" knob
 * hands it one of the sample orders. The order is read as each character's start delay, compared with its
 * neighbors' — left to right means every character starts after the one before it, right to left means every
 * one starts before it — and erasing plays the same order backwards.
 */
test("the arrival order decides which characters arrive first, and erasing runs it backwards", async ({ page }) => {
    const leftToRight = await typingFrame(page);

    expect(leftToRight.delays.length, "the phrase has characters to order").toBeGreaterThan(1);
    expect(isIncreasing(leftToRight.delays), "by default each character starts after the one before it").toBe(true);

    await pickArrivalOrder(page, "right_to_left");

    const rightToLeft = await typingFrame(page);

    expect(isDecreasing(rightToLeft.delays), "right to left, each character starts before the one before it").toBe(
        true,
    );

    const erasing = await typingFrame(page, "reverse");

    expect(isIncreasing(erasing.delays), "and erasing takes them away in the opposite order").toBe(true);
});

/**
 * The karaoke example shares one progress between its line and a slider, with playback off until Sing is pressed.
 * Every character is a CSS animation of its own, held at the moment the progress names, so what each one is doing
 * is read off its animation's own timing — `0` not yet begun, `1` finished, anything between partway through —
 * and never off what it looks like.
 */
const KARAOKE = example("karaoke");
const KARAOKE_SCRUBBER = "#karaokeScrubber";
const KARAOKE_PLAY = "#karaokePlay";
const HALFWAY_STEPS = 50;

const letterProgresses = (page: Page) =>
    page.evaluate((copySelector) => {
        const output = document.querySelector(copySelector)!.nextElementSibling;
        const letters = output
            ? [...output.querySelectorAll("span")].filter(
                  (element) =>
                      element.childElementCount === 0 &&
                      element.getAnimations().length > 0 &&
                      !element.closest("[aria-hidden]"),
              )
            : [];

        return letters.map((letter) => Number(letter.getAnimations()[0]?.effect?.getComputedTiming().progress ?? -1));
    }, `${KARAOKE} [inert]`);

test("a progress written from outside holds every letter at that moment, one of them partway through", async ({
    page,
}) => {
    await page.locator(KARAOKE_SCRUBBER).focus();
    await page.keyboard.press("Home");

    for (let step = 0; step < HALFWAY_STEPS; step++) await page.keyboard.press("ArrowRight");

    await expect
        .poll(
            async () => {
                const progresses = await letterProgresses(page);

                return (
                    progresses.length > 1 &&
                    progresses[0] === 1 &&
                    progresses.at(-1) === 0 &&
                    progresses.some((progress) => progress > 0 && progress < 1)
                );
            },
            { message: "halfway, the first letter is done, the last not begun, and one is caught in its own sweep" },
        )
        .toBe(true);
});

test("playing writes the progress as it goes, so the slider sharing it moves on its own", async ({ page }) => {
    const scrubber = page.locator(KARAOKE_SCRUBBER);

    await scrubber.focus();
    await page.keyboard.press("Home");

    const before = Number(await scrubber.inputValue());

    await page.locator(KARAOKE_PLAY).click();

    await expect
        .poll(async () => Number(await scrubber.inputValue()), { message: "the shared progress climbs while it plays" })
        .toBeGreaterThan(before);
});

/**
 * The slider fills its row, and its native input lies over the whole of it, taking presses everywhere. The drawing has
 * to span the same width, or a press near the right end moves the value there while the thumb is drawn somewhere in
 * the left part. So each press is checked against the thumb it leaves drawn: the point pressed is inside it. The thumb
 * is the painter's, found by where it sits, as `range.spec.ts` finds it.
 */
const PRESS_SHARES = [0.25, 0.75];

test("a slider filling its row is drawn across all of it, so the thumb lands where it is pressed", async ({ page }) => {
    const scrubber = page.locator(KARAOKE_SCRUBBER);

    await scrubber.scrollIntoViewIfNeeded();

    const box = (await scrubber.boundingBox())!;
    const thumb = page.locator(`${KARAOKE} div:has(> ${KARAOKE_SCRUBBER}) > div:first-child > div:nth-child(3)`);

    for (const share of PRESS_SHARES) {
        const x = box.x + box.width * share;

        await page.mouse.click(x, box.y + box.height * 0.5);

        await expect
            .poll(
                async () => {
                    const drawn = (await thumb.boundingBox())!;

                    return x >= drawn.x && x <= drawn.x + drawn.width;
                },
                { message: `pressed ${share * 100}% of the way along, the thumb is drawn under the pointer` },
            )
            .toBe(true);
    }
});

/**
 * The flying-outward example scrolls up and down, and its letters fly off sideways as they go. Flown letters reach
 * past the box's sides, and the box must not offer that as something to scroll to: a sideways scroll once worked, and
 * a horizontal scrollbar appeared under the text. Scrollbars are hidden in a headless browser, so the spec tries the
 * sideways scroll itself, the way a trackpad would.
 */
const OUTWARD_BOX = "#outwardScrollBox";
const WHEEL_PX = 2_000;
const SIDEWAYS_WATCH_MS = 500;

test("the flying-outward box never scrolls sideways, however far its letters fly", async ({ page }) => {
    const box = page.locator(OUTWARD_BOX);

    await box.scrollIntoViewIfNeeded();
    await box.hover();
    await page.mouse.wheel(0, WHEEL_PX);

    await expect
        .poll(() => box.evaluate((element) => element.scrollTop + element.clientHeight >= element.scrollHeight - 1), {
            message: "the box scrolls to its end, past which every letter has flown",
        })
        .toBe(true);

    await page.mouse.wheel(WHEEL_PX, 0);
    await page.waitForTimeout(SIDEWAYS_WATCH_MS);

    expect(await box.evaluate((element) => element.scrollLeft), "and a sideways scroll moves it nowhere").toBe(0);
});

/**
 * While the text types, every letter sits in a box of its own, and a box tells the browser nothing about which way
 * its letter reads: left alone, a row of them is laid out in the page's direction, so an Arabic phrase on an English
 * page types backwards and jumps round when the run ends. The run must place its letters where the same text puts
 * them at rest.
 *
 * The rest side is built from the run's own letters: each line's letters, in reading order, laid out again as plain
 * inline text in a hidden line beside the output — plain inline elements leave the browser's ordering untouched — so
 * the comparison reads only the order, never a position written down here. Bidirectional text is ordered line by
 * line, which is why each line is rebuilt on its own. Positions are layout offsets, which a letter's keyframes do
 * not move. A letter is an element animating with no element inside it, which holds however deep the direction
 * wrappers nest it.
 */
const CUSTOM_INPUT = example("customInput");
const MIXED_TEXT = "Hi (مرحبا) 3.5% بالعالم 2026 ok";

const readRunAndRestOrder = ({ selector, text }: { selector: string; text: string }) => {
    const output = document.querySelector(`${selector} [inert]`)?.nextElementSibling;
    const letters = Array.from(output?.querySelectorAll<HTMLElement>("span") ?? []).filter(
        (element) => element.childElementCount === 0 && element.getAnimations().length > 0,
    );

    if (!output || letters.map((letter) => letter.textContent).join("") !== text) return undefined;

    const lines = new Map<number, HTMLElement[]>();

    for (const letter of letters) lines.set(letter.offsetTop, [...(lines.get(letter.offsetTop) ?? []), letter]);

    const byPosition = (elements: HTMLElement[]) =>
        elements
            .map((element, index) => ({ index, left: element.offsetLeft, isBlank: !element.textContent?.trim() }))
            .filter(({ isBlank }) => !isBlank)
            .sort((a, b) => a.left - b.left)
            .map(({ index }) => index);

    return Array.from(lines.values()).map((line) => {
        const rest = document.createElement("div");

        rest.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;white-space:pre;";
        rest.append(
            ...line.map((letter) => {
                const span = document.createElement("span");

                span.textContent = letter.textContent;

                return span;
            }),
        );
        output.append(rest);

        const order = { run: byPosition(line), rest: byPosition(Array.from(rest.children) as HTMLElement[]) };

        rest.remove();

        return order;
    });
};

for (const direction of ["ltr", "rtl"] as const) {
    test(`a mixed-direction text types with its letters where they sit at rest, on a ${direction} page`, async ({
        page,
    }) => {
        await page.locator(CUSTOM_INPUT).evaluate((element, dir) => element.setAttribute("dir", dir), direction);
        await page.getByRole("textbox", { name: "Custom text", exact: true }).fill(MIXED_TEXT);

        let lines: Awaited<ReturnType<typeof readRunAndRestOrder>>;

        await expect
            .poll(
                async () => {
                    lines = await page.evaluate(readRunAndRestOrder, { selector: CUSTOM_INPUT, text: MIXED_TEXT });

                    return lines !== undefined;
                },
                { message: "the run of the new text was caught while it typed", intervals: [10] },
            )
            .toBe(true);

        for (const line of lines ?? []) {
            expect(line.run, "each line's letters sit in the order the same text takes at rest").toEqual(line.rest);
        }
    });
}
