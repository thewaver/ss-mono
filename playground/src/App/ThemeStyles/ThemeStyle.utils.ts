import type { GlobalStyleRule } from "@vanilla-extract/css";
import { createVar, globalStyle } from "@vanilla-extract/css";

import type { LayerLevel } from "../PageComponents/Layer/Layer.context.types";
import type {
    ThemeStyleColorFamily,
    ThemeStyleEntry,
    ThemeStyleLevelFamilies,
    ThemeStyleLevelValues,
    ThemeStyleRule,
    ThemeStyleRules,
    ThemeStyleSizes,
} from "./ThemeStyle.types";

import { layerLevelVariants } from "../StyledComponents/Layer/Layer.css";
import { BODY_FONT_FAMILY } from "../Theme.css";
import {
    themeStyleBoundary,
    themeStyleEntries,
    themeStyleLayer,
    themeStyleSelectors,
    themeStyleVars,
} from "./ThemeStyle.css";

const ROOT_RESET = { fontFamily: BODY_FONT_FAMILY };

const LEVELS: LayerLevel[] = [0, 1, 2];

const SIZING_PROPS = [
    "width",
    "height",
    "minWidth",
    "minHeight",
    "maxWidth",
    "maxHeight",
    "inlineSize",
    "blockSize",
    "minInlineSize",
    "minBlockSize",
    "maxInlineSize",
    "maxBlockSize",
    "aspectRatio",
] as const;

const levelVarRegistry: [string, ThemeStyleLevelValues][] = [];

const pickLevel = (values: ThemeStyleLevelValues, level: LayerLevel) =>
    [values.l0, values.l1 ?? values.l0, values.l2 ?? values.l1 ?? values.l0][level];

const computeLevelVars = (levelVars: [string, ThemeStyleLevelValues][], level: LayerLevel) =>
    Object.fromEntries(levelVars.map(([levelVar, values]) => [levelVar, pickLevel(values, level)]));

const splitSelectorList = (selector: string) => {
    const parts: string[] = [];
    let depth = 0;
    let start = 0;

    [...selector].forEach((char, index) => {
        if (char === "(") {
            depth += 1;
        } else if (char === ")") {
            depth -= 1;
        } else if (char === "," && depth === 0) {
            parts.push(selector.slice(start, index));
            start = index + 1;
        }
    });

    parts.push(selector.slice(start));

    return parts.map((part) => part.trim());
};

const JOINED_CORNERS = [
    [themeStyleSelectors.isJoinedBlockStart, ["borderStartStartRadius", "borderStartEndRadius"]],
    [themeStyleSelectors.isJoinedBlockEnd, ["borderEndStartRadius", "borderEndEndRadius"]],
    [themeStyleSelectors.isJoinedInlineStart, ["borderStartStartRadius", "borderEndStartRadius"]],
    [themeStyleSelectors.isJoinedInlineEnd, ["borderStartEndRadius", "borderEndEndRadius"]],
] as const;

const scopeSelector = (target: string, selector: string) =>
    splitSelectorList(selector)
        .map((part) => `:scope ${part.replaceAll("&", target)}`)
        .join(", ");

const computeScopeBounds = (root: string) => `(.${root}) to (.${themeStyleBoundary})`;

type SizeTree = { [key: string]: string | SizeTree };

type SizeValueTree = { [key: string]: string | number | SizeValueTree };

const flattenSizeVars = (vars: SizeTree, sizes: SizeValueTree): [string, string][] =>
    Object.entries(vars).flatMap(([key, sizeVar]): [string, string][] => {
        const size = sizes[key];

        if (typeof sizeVar !== "string") return flattenSizeVars(sizeVar, size as SizeValueTree);

        return [[sizeVar, typeof size === "number" ? `${size}px` : (size as string)]];
    });

const computeSizeVars = (sizes: ThemeStyleSizes) =>
    Object.fromEntries(flattenSizeVars(themeStyleVars.size, sizes as SizeValueTree));

const computeSizeHint = (entry: ThemeStyleEntry) => {
    const sizeVars: SizeTree = themeStyleVars.size;

    if (entry in sizeVars) return `themeStyleVars.size.${entry}`;

    const group = Object.keys(sizeVars).find((key) => entry.startsWith(key));

    if (group === undefined) return "themeStyleVars.size";

    const part = entry.charAt(group.length).toLowerCase() + entry.slice(group.length + 1);
    const groupVars = sizeVars[group];

    return typeof groupVars !== "string" && part in groupVars
        ? `themeStyleVars.size.${group}.${part}`
        : `themeStyleVars.size.${group}`;
};

const dropSizing = (entry: ThemeStyleEntry, rule: GlobalStyleRule): GlobalStyleRule => {
    const kept = { ...rule } as Record<string, unknown>;

    SIZING_PROPS.filter((prop) => prop in kept).forEach((prop) => {
        console.warn(
            `Theme style entry "${entry}" sets ${prop}, which is dropped: set sizes through ${computeSizeHint(entry)}.`,
        );
        delete kept[prop];
    });

    return kept as GlobalStyleRule;
};

const dropRuleSizing = (entry: ThemeStyleEntry, rule: ThemeStyleRule): ThemeStyleRule => {
    const { selectors, ...base } = rule;

    return {
        ...dropSizing(entry, base),
        selectors:
            selectors &&
            Object.fromEntries(
                Object.entries(selectors).map(([selector, nested]) => [selector, dropSizing(entry, nested)]),
            ),
    };
};

const defineRule = (root: string, target: string, rule: ThemeStyleRule) => {
    const { selectors, ...base } = rule;
    const bounds = computeScopeBounds(root);

    globalStyle(scopeSelector(target, "&"), { "@layer": { [themeStyleLayer]: { "@scope": { [bounds]: base } } } });

    Object.entries(selectors ?? {}).forEach(([selector, nested]) => {
        globalStyle(scopeSelector(target, selector), {
            "@layer": { [themeStyleLayer]: { "@scope": { [bounds]: nested } } },
        });
    });
};

export namespace ThemeStyleUtils {
    export const PILL_RADIUS = "9999px";

    export const anyOf = (...selectors: string[]) => selectors.join(", ");

    export const allOf = (...selectors: string[]) => `&${selectors.map((selector) => `:is(${selector})`).join("")}`;

    export const joinedCorners = (radius: string | number = 0): NonNullable<ThemeStyleRule["selectors"]> =>
        Object.fromEntries(
            JOINED_CORNERS.map(([selector, corners]) => [
                selector,
                Object.fromEntries(corners.map((corner) => [corner, radius])),
            ]),
        );

    export const roundedFillEnds = (): ThemeStyleRule => {
        const thickness = themeStyleVars.size.range.fill.thickness;
        const radius = `calc(${thickness} * 0.5)`;
        const pullBack = `calc(${thickness} * -0.5)`;

        return {
            paddingInline: radius,
            marginInlineStart: pullBack,
            selectors: {
                [themeStyleSelectors.isStart]: {
                    paddingInlineStart: 0,
                    marginInlineStart: 0,
                },
                [themeStyleSelectors.isVertical]: {
                    paddingInline: 0,
                    marginInlineStart: 0,
                    paddingBlock: radius,
                    marginBottom: pullBack,
                },
                [allOf(themeStyleSelectors.isVertical, themeStyleSelectors.isStart)]: {
                    paddingBottom: 0,
                    marginBottom: 0,
                },
            },
        };
    };

    export const byLevel = (values: ThemeStyleLevelValues) => {
        const levelVar = createVar();

        levelVarRegistry.push([levelVar, values]);

        return levelVar;
    };

    export const computeLevelFamily = (families: ThemeStyleLevelFamilies): ThemeStyleColorFamily => {
        const computeShade = (shade: keyof ThemeStyleColorFamily) =>
            byLevel({ l0: families.level0[shade], l1: families.level1[shade], l2: families.level2[shade] });

        return {
            dark: computeShade("dark"),
            main: computeShade("main"),
            light: computeShade("light"),
            contrast: computeShade("contrast"),
        };
    };

    export const define = (root: string, sizes: ThemeStyleSizes, rules: ThemeStyleRules) => {
        const levelVars = levelVarRegistry;

        globalStyle(`.${root}`, {
            "@layer": {
                [themeStyleLayer]: {
                    ...ROOT_RESET,
                    vars: { ...computeLevelVars(levelVars, 0), ...computeSizeVars(sizes) },
                },
            },
        });

        LEVELS.forEach((level) => {
            defineRule(root, `.${layerLevelVariants[level]}`, { vars: computeLevelVars(levelVars, level) });
        });

        (Object.keys(rules) as ThemeStyleEntry[]).forEach((entry) => {
            defineRule(root, `.${themeStyleEntries[entry]}`, dropRuleSizing(entry, rules[entry]));
        });
    };
}
