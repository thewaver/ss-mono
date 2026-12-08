import {
    CSSUtils,
    DOMUtils,
    type ElementSegment,
    JSXTextParserUtils,
    type Rect,
    StoreUtils,
    StringUtils,
    type TextDirection,
} from "@thewaver/ss-utils";

import type {
    LetterAnimation,
    LetterDirection,
    LetterRegistry,
    LetterRegistryEntry,
    LetterRegistryState,
    LetterRun,
    LetterSegment,
} from "./LetterDriver.types";

const EMPTY_OFFSET = 0;
const SINGLE_ELEMENT = 1;
const PREVIOUS = -1;
const NEXT = 1;

const DIGITS = /^\p{Nd}+$/u;
const LINE_FEED = "\n";
const NO_DIRECTION: LetterDirection = { direction: "ltr", isNumberPart: false };
const COMMON_SEPARATOR = /^[.,:/]$/;
const SIGN_SEPARATOR = /^[+\-]$/;
const NUMBER_TERMINATOR = /^[#%°‰‱\p{Sc}]$/u;
const ARABIC_LETTER =
    /[\u061C\p{Script_Extensions=Arabic}\p{Script_Extensions=Syriac}\p{Script_Extensions=Thaana}\p{Script_Extensions=Hanifi_Rohingya}]/u;

/** Whether some text holds a letter of a script whose numbers stand apart from the signs beside them. */
const getIsArabicLetter = (text: string) => {
    for (const character of text) {
        if (ARABIC_LETTER.test(character) && (/\p{L}/u.test(character) || character === "\u061C")) return true;
    }

    return false;
};

/**
 * Which letters are part of a number: digits; a decimal point, comma, colon or slash between digits; and, unless the
 * last letter before is of an Arabic-like script, a plus or minus between digits and a percent, degree or currency
 * sign against them.
 */
const findNumberParts = (characters: readonly string[]) => {
    const isDigits = characters.map((character) => DIGITS.test(character));
    const isAfterArabic: boolean[] = [];

    let isArabic = false;

    characters.forEach((character, index) => {
        if (character === LINE_FEED) isArabic = false;
        else if (StringUtils.getStrongDirection(character)) isArabic = getIsArabicLetter(character);

        isAfterArabic[index] = isArabic;
    });

    const reachesDigits = (index: number, step: number) => {
        for (let at = index + step; at >= 0 && at < characters.length; at += step) {
            if (isDigits[at]) return true;
            if (!NUMBER_TERMINATOR.test(characters[at] ?? "")) return false;
        }

        return false;
    };

    return characters.map((character, index) => {
        if (isDigits[index]) return true;

        const isBetweenDigits = !!isDigits[index + PREVIOUS] && !!isDigits[index + NEXT];

        if (COMMON_SEPARATOR.test(character)) return isBetweenDigits;
        if (isAfterArabic[index]) return false;
        if (SIGN_SEPARATOR.test(character)) return isBetweenDigits;

        return NUMBER_TERMINATOR.test(character) && (reachesDigits(index, PREVIOUS) || reachesDigits(index, NEXT));
    });
};

const BRACKET_PAIRS: Record<string, string> = {
    "(": ")",
    "[": "]",
    "{": "}",
    "\u2329": "\u232A",
    "\u27E8": "\u27E9",
    "\u3008": "\u3009",
    "\uFF08": "\uFF09",
    "\uFF3B": "\uFF3D",
    "\uFF5B": "\uFF5D",
};

/** Which end of a keyframes rule a letter is measured at. */
type FrameEdge = "first" | "last";

/** Properties beyond the text-measuring ones that change how wide a letter is drawn. */
const EXTRA_WIDTH_KEYS = new Set([
    "font-variation-settings",
    "font-stretch",
    "font-width",
    "font",
    "padding-left",
    "padding-right",
    "padding-inline-start",
    "padding-inline-end",
    "margin-left",
    "margin-right",
    "margin-inline-start",
    "margin-inline-end",
]);

/** The width-changing declarations of each keyframes rule's first or last frame, by edge and name, once found. */
const edgeFrameCache = new Map<string, Record<string, string>>();

/** Whether a declaration can change how wide a letter is drawn. */
const getIsWidthKey = (key: string) => CSSUtils.isCssKeyUsedToMeasureText(key) || EXTRA_WIDTH_KEYS.has(key);

/** Whether a `@media` or `@supports` block's condition holds now; any other grouping rule always applies. */
const getIsGroupApplied = (rule: CSSGroupingRule) => {
    if (rule instanceof CSSMediaRule) return window.matchMedia(rule.conditionText).matches;
    if (rule instanceof CSSSupportsRule) return CSS.supports(rule.conditionText);

    return true;
};

/** The last keyframes rule of a name among some rules, looking inside `@media`, `@layer` and `@supports` blocks that apply. */
const findLastKeyframesIn = (rules: CSSRuleList, name: string): CSSKeyframesRule | undefined => {
    let found: CSSKeyframesRule | undefined;

    for (const rule of Array.from(rules)) {
        if (rule instanceof CSSKeyframesRule && rule.name === name) {
            found = rule;
        } else if (rule instanceof CSSGroupingRule && getIsGroupApplied(rule)) {
            found = findLastKeyframesIn(rule.cssRules, name) ?? found;
        }
    }

    return found;
};

/**
 * Finds a keyframes rule by name among the page's style sheets, as CSS picks it: the last of that name, including
 * one inside a `@media`, `@layer` or `@supports` block that applies. Sheets whose rules cannot be read are skipped.
 */
const findKeyframes = (name: string): CSSKeyframesRule | undefined => {
    let found: CSSKeyframesRule | undefined;

    for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRuleList;

        try {
            rules = sheet.cssRules;
        } catch {
            continue;
        }

        found = findLastKeyframesIn(rules, name) ?? found;
    }

    return found;
};

/** The offset of a keyframe's selector, as a share of the run, taking the furthest when it names several. */
const toKeyframeOffset = (keyText: string) =>
    Math.max(
        ...keyText.split(",").map((key) => {
            const trimmed = key.trim();

            if (trimmed === "from") return 0;
            if (trimmed === "to") return 1;

            return parseFloat(trimmed) / 100;
        }),
    );

/**
 * What a keyframes rule's first or last frame sets that changes a letter's width, empty when nothing does or the rule
 * is missing.
 */
const getEdgeFrameWidthStyle = (name: string, edge: FrameEdge): Record<string, string> => {
    const cacheKey = `${edge}:${name}`;
    const cached = edgeFrameCache.get(cacheKey);

    if (cached) return cached;

    const rule = findKeyframes(name);

    if (!rule) return {};

    let picked: CSSKeyframeRule | undefined;

    for (const frame of Array.from(rule.cssRules) as CSSKeyframeRule[]) {
        const offset = toKeyframeOffset(frame.keyText);

        if (!picked) picked = frame;
        else if (edge === "last" && offset >= toKeyframeOffset(picked.keyText)) picked = frame;
        else if (edge === "first" && offset < toKeyframeOffset(picked.keyText)) picked = frame;
    }

    const style: Record<string, string> = {};

    if (picked) {
        for (const key of Array.from(picked.style)) {
            if (getIsWidthKey(key)) style[key] = picked.style.getPropertyValue(key);
        }
    }

    edgeFrameCache.set(cacheKey, style);

    return style;
};

/**
 * Measures words with every letter drawn at its animation's first or last frame, by laying them out in a hidden box
 * inside `host` and reading their widths back.
 */
const measureAtEdgeFrame = (
    host: HTMLElement,
    texts: readonly string[],
    metrics: Record<string, string>,
    startIndex: number,
    getName: (character: string, index: number) => string,
    edge: FrameEdge,
) => {
    const box = document.createElement("div");

    box.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;white-space:pre;pointer-events:none;";

    let index = startIndex;

    const words = texts.map((text) => {
        const word = document.createElement("span");

        word.style.display = "inline-block";

        for (const character of StringUtils.splitSeparableLetters(text)) {
            const letter = document.createElement("span");

            for (const [key, value] of Object.entries(metrics)) letter.style.setProperty(key, value);

            letter.style.display = "inline-block";
            letter.style.whiteSpace = "pre";
            letter.style.animation = `${getName(character, index)} 1ms linear ${edge === "last" ? "-1ms" : "0ms"} 1 normal both paused`;
            letter.textContent = character;
            word.appendChild(letter);
            index++;
        }

        box.appendChild(word);

        return word;
    });

    host.appendChild(box);

    const widths = words.map((word) => word.getBoundingClientRect().width / DOMUtils.getScreenScale(box));

    box.remove();

    return widths;
};

/** Orders two renderers by where their roots sit on the page, earlier first. */
const compareByPagePosition = (a: LetterRegistryEntry, b: LetterRegistryEntry) =>
    a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

/**
 * The link between a component that decides what each letter does over time, such as `Typewriter` or
 * `ScrambleText`, and one that draws the letters, such as `PaintedText`.
 *
 * The wrapper owns the timing and the drawer owns the layout, so neither measures the other's work: the drawer
 * reports its letters, the wrapper reads them all as one text and answers, letter by letter, what each should be
 * doing. Several drawers inside one wrapper share one run, in the order they appear on the page.
 */
export namespace LetterDriverUtils {
    /** What a line break stands as among a text's letters, wherever a letter is asked for its character. */
    export const LINE_BREAK_CHARACTER = LINE_FEED;

    /** What an image or any other whole element stands as among a text's letters. */
    export const WHOLE_ELEMENT_CHARACTER = "\uFFFC";

    /**
     * Numbers every segment by where its first character sits among all of them.
     *
     * A run of text counts one per letter, as `StringUtils.splitSeparableLetters` splits it, so a word of a joined or
     * right-to-left script counts as one; an image or a line break counts as one.
     *
     * @param segments The segments, in reading order.
     * @returns The segments with their start index, and how many characters there are in all.
     */
    export const indexSegments = (segments: readonly ElementSegment[]) => {
        let count = 0;

        const indexed = segments.map((segment): LetterSegment => {
            const result = { ...segment, startIndex: count };

            if (segment.type === "text") count += StringUtils.splitSeparableLetters(segment.text).length;
            else if (!JSXTextParserUtils.getIsWrapBreak(segment)) count += SINGLE_ELEMENT;

            return result;
        });

        return { segments: indexed, count };
    };

    /**
     * The width a text's lines may take inside an element, in whole pixels, rounded down.
     *
     * `clientWidth` rounds to the nearest pixel, so where a scrollbar or a scaled display leaves room such as 349.6
     * pixels it answers 350, and lines laid out to it are wider than the room they are in — by less than a pixel,
     * which no measurement in whole pixels shows, and which the browser still answers with a horizontal scrollbar.
     * This reads the exact width the element lays its content out in, padding included as `clientWidth` includes it,
     * and rounds it down.
     *
     * @param element The element the lines are laid out in. One with no box of its own, such as an inline element,
     * falls back to its `clientWidth`. An element that scrolls itself is read with its own scrollbar included, so pass
     * one that does not scroll, such as a wrapper inside the scrolling box.
     * @returns The width, never more than the room an element that does not scroll has.
     */
    export const measureLineWidth = (element: HTMLElement) => {
        const style = getComputedStyle(element);
        const width = Number.parseFloat(style.width);

        if (!Number.isFinite(width)) return element.clientWidth;

        const borders = Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.borderRightWidth);
        const paddings = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight);

        return Math.floor(style.boxSizing === "border-box" ? width - borders : width + paddings);
    };

    /**
     * Every character that hangs at the end of a wrapped line, by its place among all of them.
     *
     * These are the white space `JSXTextParserUtils.getInlinedSegments` splits off and draws taking no room, so a
     * caller placing something after one of them can place it after the character before instead — see
     * `JSXTextParserUtils.getIsHanging`.
     *
     * @param segments The segments, from {@link indexSegments}.
     * @returns The places of the hanging characters.
     */
    export const getHangingIndices = (segments: readonly LetterSegment[]) =>
        new Set(
            segments.flatMap((segment) =>
                JSXTextParserUtils.getIsHanging(segment) && segment.type === "text"
                    ? Array.from(segment.text, (_, offset) => segment.startIndex + offset)
                    : [],
            ),
        );

    /**
     * Whether a segment takes a place among the animated characters.
     *
     * @param segment A segment from {@link indexSegments}.
     * @returns `false` only for a break the wrapping inserted, which is drawn but neither counted nor animated.
     */
    export const getIsAnimated = (segment: ElementSegment) => !JSXTextParserUtils.getIsWrapBreak(segment);

    /**
     * Every animated character as the text it stands for, in reading order.
     *
     * A letter of text is itself, as `StringUtils.splitSeparableLetters` splits it, so a word of a joined or
     * right-to-left script is one entry; an image or other whole element is {@link WHOLE_ELEMENT_CHARACTER} and a break
     * the text holds is {@link LINE_BREAK_CHARACTER}, which are what a drawer reports for the
     * same slots, so an animation chosen by character picks the same letters either way.
     *
     * @param segments The segments, from {@link indexSegments}.
     * @returns One entry per animated character.
     */
    export const getCharacters = (segments: readonly ElementSegment[]) =>
        segments.flatMap((segment) => {
            if (segment.type === "text") return StringUtils.splitSeparableLetters(segment.text);
            if (segment.type === "atomic") return [WHOLE_ELEMENT_CHARACTER];

            return getIsAnimated(segment) ? [LINE_BREAK_CHARACTER] : [];
        });

    /**
     * The direction text reads in an element, as its styles decide it.
     *
     * Browser only.
     *
     * @param element The element the letters are drawn in.
     * @returns `"rtl"` when the element reads right to left, `"ltr"` otherwise and when there is no element.
     */
    export const getBaseDirection = (element: Element | undefined): TextDirection =>
        element && getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";

    /**
     * Which way each letter is placed, as the browser would place it in one piece of text.
     *
     * A letter in a box of its own says nothing to the browser about direction, so a row of such boxes is laid out
     * in the direction of the element holding them — an Arabic word comes out backwards on an English page, and an
     * English one on an Arabic page. This works out, for each letter, the direction the browser gives it in plain
     * text, by the rules of the Unicode Bidirectional Algorithm that decide where letters go:
     *
     * - a letter takes its script's direction, and an invisible direction mark counts as a letter;
     * - a number takes the direction of the last letter before it, or the element's when there is none — its digits,
     *   a decimal point or comma between them, and a sign standing against them, which the browser keeps apart from
     *   the number after an Arabic-like letter;
     * - a pair of brackets takes one direction for both: the element's when the letters and numbers inside them
     *   include one reading that way, otherwise the other direction when the text inside and the text before the
     *   opening bracket both read that way, otherwise the element's;
     * - anything else — a space, a full stop — takes the direction shared by the nearest letters, numbers or
     *   brackets on either side, and the element's when they differ.
     *
     * The start and end of the text, and a line break the text holds, count as the element's direction.
     *
     * @param characters Every letter, as {@link getCharacters} gives them.
     * @param baseDirection The direction of the element the letters are drawn in, from {@link getBaseDirection}.
     * @returns One entry per letter: its direction, and whether it is part of a number.
     */
    export const computeDirections = (
        characters: readonly string[],
        baseDirection: TextDirection,
    ): LetterDirection[] => {
        const resolved = characters.map((character) => StringUtils.getStrongDirection(character));
        const numberParts = findNumberParts(characters);

        let previous: TextDirection = baseDirection;

        characters.forEach((character, index) => {
            const strong = resolved[index];

            if (character === LINE_BREAK_CHARACTER) previous = baseDirection;
            else if (strong) previous = strong;
            else if (numberParts[index]) resolved[index] = previous;
        });

        const findNearest = (index: number, step: number) => {
            for (let at = index + step; at >= 0 && at < characters.length; at += step) {
                if (characters[at] === LINE_BREAK_CHARACTER) return baseDirection;

                const direction = resolved[at];

                if (direction) return direction;
            }

            return baseDirection;
        };

        const opposite: TextDirection = baseDirection === "rtl" ? "ltr" : "rtl";
        const openers: { index: number; closer: string }[] = [];

        characters.forEach((character, index) => {
            const closer = Object.hasOwn(BRACKET_PAIRS, character) ? BRACKET_PAIRS[character] : undefined;

            if (character === LINE_BREAK_CHARACTER) openers.length = 0;
            if (closer !== undefined) {
                openers.push({ index, closer });

                return;
            }

            const pairedAt = openers.findLastIndex((opener) => opener.closer === character);
            const opener = openers[pairedAt];

            if (!opener) return;

            openers.length = pairedAt;

            const inside = new Set(resolved.slice(opener.index + NEXT, index));

            if (!inside.has(baseDirection) && !inside.has(opposite)) return;

            const pairDirection =
                !inside.has(baseDirection) && findNearest(opener.index, PREVIOUS) === opposite
                    ? opposite
                    : baseDirection;

            resolved[opener.index] = pairDirection;
            resolved[index] = pairDirection;
        });

        return characters.map((_, index) => {
            const isNumberPart = !!numberParts[index];
            const direction = resolved[index];

            if (direction) return { direction, isNumberPart };

            const before = findNearest(index, PREVIOUS);

            return { direction: before === findNearest(index, NEXT) ? before : baseDirection, isNumberPart };
        });
    };

    /**
     * Groups a stretch of letters into runs placed one way, for a renderer that puts every letter in a box of its
     * own.
     *
     * Each run is drawn in an inline element carrying `LetterDriverStyles.letterDriverRun[direction]`, and each
     * number group in an inline element carrying `LetterDriverStyles.letterDriverNumber`. Those place the boxes as the browser
     * places the same letters in plain text, without changing the text a reader, a copy or a screen reader gets.
     *
     * @param directions Every letter's direction, from {@link computeDirections}.
     * @param start The first letter of the stretch.
     * @param end The letter after the last of the stretch.
     * @returns The runs, in reading order, together covering every letter of the stretch once.
     */
    export const groupRuns = (directions: readonly LetterDirection[], start: number, end: number) => {
        const runs: LetterRun[] = [];

        for (let index = start; index < end; index++) {
            const { direction, isNumberPart: isNumber } = directions[index] ?? NO_DIRECTION;
            const last = runs.at(-1);
            const run = last && last.direction === direction ? last : { direction, groups: [] };

            if (run !== last) runs.push(run);

            const group = run.groups.at(-1);

            if (isNumber && group?.isNumber) group.indices.push(index);
            else run.groups.push({ isNumber, indices: [index] });
        }

        return runs;
    };

    /**
     * The CSS that holds one letter's keyframes at the moment the run has reached.
     *
     * The letter's animation is paused, and its delay is its own start less the run's time, read from
     * `LetterDriverStyles.letterDriverTimeVar` on an ancestor — so the browser draws, for every letter at once, the
     * frame that moment calls for. A letter whose turn has not come shows its first frame and one that has finished
     * shows its last, since the animation fills both ways; a moment can fall partway through a letter's own
     * keyframes. Moving the run is one write of the variable, with nothing per letter and nothing per frame here.
     *
     * @param animation What the letter plays and when it starts.
     * @param timeVar `LetterDriverStyles.letterDriverTimeVar`, which the driver sets on its root.
     * @returns Dashed CSS properties, for the element drawing the letter.
     */
    export const computeAnimationStyle = (animation: LetterAnimation, timeVar: string): Record<string, string> => ({
        "animation-name": animation.name,
        "animation-duration": `${animation.durationMs}ms`,
        "animation-delay": `calc(${animation.delayMs}ms - ${timeVar})`,
        "animation-direction": animation.direction,
        "animation-fill-mode": "both",
        "animation-play-state": "paused",
    });

    /**
     * The value to give `LetterDriverStyles.letterDriverTimeVar` on the driver's root.
     *
     * @param timeMs How far the run has gone, in milliseconds.
     */
    export const getTimeValue = (timeMs: number) => `${timeMs}ms`;

    /**
     * Wraps a driver's text so that no line is too long for the box with every letter at the wider end of its
     * keyframes.
     *
     * A letter whose keyframes make it wider — a heavier weight, a looser spacing, padding beside it — pushes the rest
     * of its line along as it grows, and a line wrapped for the letters at their narrowest would then run out of the
     * box. So each word is measured with its letters at their first frame and again at their last, and the wider of
     * the two is what the line is fitted to; the spare room sits at the end of each line while the letters are
     * narrower. Either end may be the wide one — a letter that starts spread and closes up as well as one that swells
     * — and the contract this rests on is that the widest frame is one of the two ends; a keyframe widest partway
     * through can still push past the box. When neither end changes a letter's width, the text is wrapped exactly as
     * `JSXTextParserUtils.getInlinedSegments` wraps it.
     *
     * Browser only: the keyframes are read from the page's style sheets, and the words are laid out in a hidden box.
     *
     * @param segments The pieces to lay out, from `JSXTextParserUtils.getSegmentTokens`.
     * @param width The line width to wrap at, in pixels.
     * @param host An element in the page, positioned, that a hidden measuring box can be put in for a moment. It
     * should not be the element whose content is being watched for changes.
     * @param computeAnimationName Names each letter's keyframes from its character, its place among every letter
     * from `0`, and how many there are.
     * @returns The pieces with breaks inserted, as `getInlinedSegments` returns them.
     */
    export const wrapAtWidestFrame = (
        segments: readonly ElementSegment[],
        width: number,
        host: HTMLElement,
        computeAnimationName: (character: string, index: number, count: number) => string,
    ) => {
        const { count } = indexSegments(segments);
        const names = new Set<string>();
        let index = 0;

        for (const segment of segments) {
            if (segment.type === "text") {
                for (const character of StringUtils.splitSeparableLetters(segment.text))
                    names.add(computeAnimationName(character, index++, count));
            } else if (!JSXTextParserUtils.getIsWrapBreak(segment)) {
                index++;
            }
        }

        const isWidening = Array.from(names).some(
            (name) =>
                Object.keys(getEdgeFrameWidthStyle(name, "first")).length > 0 ||
                Object.keys(getEdgeFrameWidthStyle(name, "last")).length > 0,
        );

        if (!isWidening) return JSXTextParserUtils.getInlinedSegments(segments, width);

        const getName = (character: string, at: number) => computeAnimationName(character, at, count);

        return JSXTextParserUtils.getInlinedSegments(segments, width, {
            measureTextWidths: (texts, metrics, startIndex) => {
                const style = metrics as Record<string, string>;
                const atFirst = measureAtEdgeFrame(host, texts, style, startIndex, getName, "first");
                const atLast = measureAtEdgeFrame(host, texts, style, startIndex, getName, "last");

                return atLast.map((widthAtLast, at) => Math.max(widthAtLast, atFirst[at] ?? widthAtLast));
            },
        });
    };

    /**
     * Warns in development that the elements `JSXTextParserUtils.findUnsupportedElements` finds will not survive being copied.
     *
     * Silent in a production build, and when there is nothing to report.
     *
     * @param el The element the pieces are taken from.
     * @param owner The component copying it, which the warning opens with.
     * @param copyName What the copy is called in the warning, such as `"typed text"`.
     */
    export const warnIfUnsupported = (el: Element | undefined, owner: string, copyName: string) => {
        if (process.env.NODE_ENV === "production") return;

        const unsupported = JSXTextParserUtils.findUnsupportedElements(el);

        if (!unsupported.length) return;

        console.warn(
            `${owner}: ${unsupported.map((element) => `<${element.localName}>`).join(", ")} cannot be copied faithfully into the ${copyName}, which loses a canvas's drawing, media playback, a frame's page and a form control's value.`,
        );
    };

    /**
     * Reads the text an element holds, wraps it with {@link wrapAtWidestFrame} and numbers it with
     * {@link indexSegments}, which is everything a driver does to its text once it has decided to measure.
     *
     * The measuring box goes in the element's parent, or in the element itself when it has none.
     *
     * Browser only, for the same reasons as {@link wrapAtWidestFrame}.
     *
     * @param container The element holding the consumer's text, already rendered.
     * @param width The line width to wrap at, in pixels, as {@link measureLineWidth} gives it.
     * @param computeAnimationName Names each letter's keyframes, as {@link wrapAtWidestFrame} takes it.
     * @returns The wrapped segments with their start index, and how many characters there are in all.
     */
    export const layoutLetters = (
        container: HTMLElement,
        width: number,
        computeAnimationName: (character: string, index: number, count: number) => string,
    ) =>
        indexSegments(
            wrapAtWidestFrame(
                JSXTextParserUtils.getSegmentTokens(container),
                width,
                container.parentElement ?? container,
                computeAnimationName,
            ),
        );

    /**
     * Builds the registry a wrapper keeps its drawers in.
     *
     * Drawers are kept sorted by page position whenever one joins or changes, so the letters run in reading order
     * however they mounted. A drawer that reports the same letters again changes nothing, and the run of every
     * drawer's letters keeps its identity while the letters stay the same, so reporting where letters sit is not
     * read as the text changing.
     *
     * @returns The registry, readable as a store of every drawer and their letters run together.
     */
    export const createRegistry = (): LetterRegistry => {
        const store = StoreUtils.create<LetterRegistryState>(
            { entries: [], characters: [] },
            { isEqual: StoreUtils.getIsShallowEqual },
        );

        const write = (entries: LetterRegistryEntry[]) => {
            const sorted = [...entries].sort(compareByPagePosition);
            const characters = sorted.flatMap((entry) => entry.characters);
            const previous = store.get().characters;
            const isSame =
                previous.length === characters.length &&
                previous.every((character, index) => character === characters[index]);

            store.set({ entries: sorted, characters: isSame ? previous : characters });
        };

        const register = (element: Element) => {
            write([...store.get().entries, { element, characters: [], boxes: [] }]);

            return {
                setCharacters: (characters: string[]) => {
                    const entries = store.get().entries;
                    const current = entries.find((entry) => entry.element === element);

                    if (!current || current.characters.join("") === characters.join("")) return;

                    write(entries.map((entry) => (entry.element === element ? { ...entry, characters } : entry)));
                },
                setBoxes: (boxes: Rect[]) => {
                    const entries = store.get().entries;

                    if (!entries.some((entry) => entry.element === element)) return;

                    write(entries.map((entry) => (entry.element === element ? { ...entry, boxes } : entry)));
                },
                unregister: () => write(store.get().entries.filter((entry) => entry.element !== element)),
            };
        };

        const getOffset = (element: Element) => {
            let offset = EMPTY_OFFSET;

            for (const entry of store.get().entries) {
                if (entry.element === element) return offset;

                offset += entry.characters.length;
            }

            return EMPTY_OFFSET;
        };

        return { get: store.get, subscribe: store.subscribe, register, getOffset };
    };
}
