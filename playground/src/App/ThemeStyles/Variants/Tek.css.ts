import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors } from "../ThemeStyle.css";

export const tek = style({});

const SHADOW_SMALL = "0 2px 0 0 rgba(0, 0, 0, 0.75)";
const SHADOW_MEDIUM = `${SHADOW_SMALL}, 0 4px 8px 0 rgba(0, 0, 0, 0.5)`;
// const SHADOW_LARGE = `${SHADOW_MEDIUM}, 0 16px 64px 0 rgba(0, 0, 0, 0.25)`;

const insetGlow = (color: string, alphaPercent: number) =>
    [
        `inset 0 0 1px 1px color-mix(in srgb, ${color} ${alphaPercent * 0.9}%, transparent)`,
        `inset 0 0 4px 2px color-mix(in srgb, ${color} ${alphaPercent * 0.75}%, transparent)`,
        `inset 0 0 8px 4px color-mix(in srgb, ${color} ${alphaPercent * 0.5}%, transparent)`,
    ].join(", ");

const outsetGlow = (color: string, alphaPercent: number) =>
    [
        `0 0 16px 0 color-mix(in srgb, ${color} ${alphaPercent * 0.5}%, transparent)`,
        `0 0 32px 0 color-mix(in srgb, ${color} ${alphaPercent * 0.25}%, transparent)`,
    ].join(", ");

type DirTo = "top" | "right" | "bottom" | "left";

const sideGradient = (color: string, dirTo: DirTo, alphaPercent: number = 50) =>
    [
        `linear-gradient(to ${dirTo}, color-mix(in srgb, ${color} 10%, transparent), rgb(from ${color} r g b / 0%) ${alphaPercent * 0.25}%)`,
        `linear-gradient(to ${dirTo}, color-mix(in srgb, ${color} 10%, transparent), rgb(from ${color} r g b / 0%) ${alphaPercent * 0.5}%)`,
        `linear-gradient(to ${dirTo}, color-mix(in srgb, ${color} 10%, transparent), rgb(from ${color} r g b / 0%) ${alphaPercent}%)`,
    ].join(", ");

const sideInsetShadow = (color: string, dirTo: DirTo) =>
    `inset ${dirTo === "left" ? -2 : dirTo === "right" ? 2 : 0}px ${dirTo === "bottom" ? 2 : dirTo === "top" ? -2 : 0}px 0 0 ${color}`;

const litBoard = (color: string, dirsTo: Set<DirTo>, alphaPercent: number = 50): StyleRule => ({
    // borderTopRightRadius: dirsTo.has("bottom") || dirsTo.has("left") ? 0 : themeVars.borderRadius.full,
    // borderBottomRightRadius: dirsTo.has("top") || dirsTo.has("left") ? 0 : themeVars.borderRadius.full,
    // borderBottomLeftRadius: dirsTo.has("top") || dirsTo.has("right") ? 0 : themeVars.borderRadius.full,
    // borderTopLeftRadius: dirsTo.has("bottom") || dirsTo.has("right") ? 0 : themeVars.borderRadius.full,
    backgroundColor: `color-mix(in srgb, ${color} ${alphaPercent * 0.25}%, transparent)`,
    backgroundImage: Array.from(dirsTo, (dirTo) => sideGradient(color, dirTo)).join(", "),
    boxShadow: [
        ...Array.from(dirsTo, (dirTo) => sideInsetShadow(color, dirTo)),
        dirsTo.size === 4 ? outsetGlow(color, alphaPercent) : null,
        SHADOW_SMALL,
    ]
        .filter(Boolean)
        .join(", "),
    color: color,
});

const unlitBoard = (color: string, alphaPercent: number): StyleRule => ({
    backgroundColor: `color-mix(in srgb, ${color} ${alphaPercent}%, transparent)`,
    boxShadow: [insetGlow(color, alphaPercent * 0.5), outsetGlow(color, alphaPercent), SHADOW_SMALL].join(", "),
    color: color,
});

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        ...litBoard(ThemeStyleBaseUtils.LEVEL.contrast, new Set(["top"])),
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {},
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        ...litBoard(themeVars.color.error.main, new Set(["top"])),
    },
});

const ITEM_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isHovered]: {
        filter: "none",
    },
    [themeStyleSelectors.isSelected]: {
        color: themeVars.color.primary.main,
        fontWeight: "bold",
    },
    [themeStyleSelectors.isDisabled]: {
        backgroundColor: "transparent",
        boxShadow: "none",
    },
});

const SWITCH_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
        ...unlitBoard(themeVars.color.primary.main, 25),
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        ...unlitBoard(themeVars.color.error.main, 25),
    },
});

const INPUT_SHELL: StyleRule = {
    ...litBoard(ThemeStyleBaseUtils.LEVEL.contrast, new Set(["top"])),
} as const;

const SWITCH_SHELL: StyleRule = {
    ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 25),
} as const;

const ITEM: StyleRule = {} as const;

const ITEM_FLOATER_HOVER: StyleRule = {
    ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 25),
};

const ITEM_FLOATER_SELECTED: StyleRule = {
    // ...unlitBoard(themeVars.color.primary.main, 25),
    color: themeVars.color.primary.main,
};

const TAB_FLOATER_HOVER: StyleRule = {
    ...litBoard(ThemeStyleBaseUtils.LEVEL.contrast, new Set(["top", "right", "bottom", "left"])),
    borderTopLeftRadius: themeVars.borderRadius.full,
    borderBottomRightRadius: themeVars.borderRadius.full,
};

const TAB_FLOATER_SELECTED: StyleRule = {
    ...litBoard(themeVars.color.primary.main, new Set(["top", "right", "bottom", "left"])),
    borderTopLeftRadius: themeVars.borderRadius.full,
    borderBottomRightRadius: themeVars.borderRadius.full,
};

const panel = (color: ThemeStyleColorFamily): StyleRule => ({
    ...litBoard(color.dark, new Set(["top", "right", "bottom", "left"]), 100),
    borderRadius: themeVars.borderRadius.full,
    color: color.contrast,
});

const surface = (color: ThemeStyleColorFamily): StyleRule => {
    const base = litBoard(color.dark, new Set(["top", "right", "bottom", "left"]), 100);

    return {
        ...base,
        borderRadius: themeVars.borderRadius.full,
        boxShadow: [base.boxShadow, SHADOW_MEDIUM].join(", "),
        backdropFilter: "blur(20px)",
        color: color.contrast,
    };
};

export const tekSizes = ThemeStyleBaseUtils.mergeSizes();

ThemeStyleUtils.define(
    tek,
    tekSizes,
    ThemeStyleBaseUtils.mergeRules({
        accordionHeader: {
            selectors: ObjectUtils.deepMerge(ThemeStyleUtils.joinedCorners(), ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isExpanded]: {
                    color: themeVars.color.primary.main,
                    fontWeight: "bold",
                },
            }),
        },
        accordionWrapper: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        button: {
            ...litBoard(themeVars.color.primary.main, new Set(["top", "right", "bottom", "left"])),
            borderBottomLeftRadius: themeVars.borderRadius.full,
            borderTopRightRadius: themeVars.borderRadius.full,
            paddingInline: themeVars.spacing.double,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    borderRadius: themeVars.borderRadius.full,
                },
                [themeStyleSelectors.hasError]: {
                    ...litBoard(themeVars.color.error.main, new Set(["top", "right", "bottom", "left"])),
                    borderBottomLeftRadius: themeVars.borderRadius.full,
                    borderTopRightRadius: themeVars.borderRadius.full,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPressed, themeStyleSelectors.hasError)]: {
                    borderRadius: themeVars.borderRadius.full,
                },
            }),
        },
        buttonSimple: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 25),
            borderTopLeftRadius: themeVars.borderRadius.half,
            borderBottomRightRadius: themeVars.borderRadius.half,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    color: themeVars.color.primary.main,
                },
                [themeStyleSelectors.hasError]: {
                    boxShadow: [
                        `inset 0 0 0 2px ${themeVars.color.error.main}`,
                        insetGlow(themeVars.color.error.main, 25 * 0.5),
                        outsetGlow(themeVars.color.error.main, 25),
                        SHADOW_SMALL,
                    ].join(", "),
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPressed, themeStyleSelectors.hasError)]: {
                    color: themeVars.color.primary.main,
                },
            }),
        },
        checkboxBox: {
            ...SWITCH_SHELL,
            selectors: {
                ...SWITCH_STATES,
            },
        },
        checkboxMark: {
            color: themeVars.color.primary.main,
            [themeStyleSelectors.hasErrorWithin]: {
                color: themeVars.color.error.main,
            },
        },
        decoration: {
            backgroundColor: "transparent",
            opacity: 0.75,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        drawer: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        dropdown: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 10),
            backdropFilter: "blur(20px)",
        },
        input: {
            ...INPUT_SHELL,
            selectors: ObjectUtils.deepMerge(INPUT_STATES, {
                [themeStyleSelectors.fieldTextDisabled]: {
                    color: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} calc(${themeVars.disabled.opacity} * 100%), transparent)`,
                },
            }),
        },
        itemBase: {
            ...ITEM,
            selectors: ObjectUtils.deepMerge(ITEM_STATES, {
                [themeStyleSelectors.isHoveredWithoutFloater]: {
                    ...ITEM_FLOATER_HOVER,
                },
                [themeStyleSelectors.isSelectedWithoutFloater]: {
                    ...ITEM_FLOATER_SELECTED,
                },
            }),
        },
        itemHoverFloater: {
            ...ITEM_FLOATER_HOVER,
        },
        itemSelectionFloater: {
            ...ITEM_FLOATER_SELECTED,
        },
        itemStatic: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
            selectors: {
                [themeStyleSelectors.isCarried]: {
                    ...panel(themeVars.color.primary),
                    color: themeVars.color.primary.main,
                    fontWeight: "bold",
                },
            },
        },
        body: {
            backgroundColor: themeVars.color.layers.level0.light,
            backgroundImage: `linear-gradient(135deg, hsl(from ${themeVars.color.primary.light} h 100 l / 10%), transparent, hsl(from ${themeVars.color.primary.light} h 100 l / 10%))`,
            color: themeVars.color.layers.level0.contrast,
        },
        pageContainer: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        panel: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        progressFill: {
            ...unlitBoard(themeVars.color.primary.main, 100),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    ...unlitBoard(themeVars.color.error.main, 100),
                },
            },
        },
        progressTrack: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 10),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
        },
        radioBox: {
            ...SWITCH_SHELL,
            borderRadius: "50%",
            selectors: {
                ...SWITCH_STATES,
            },
        },
        radioDot: {
            borderRadius: "50%",
            backgroundColor: themeVars.color.primary.main,
            [themeStyleSelectors.hasErrorWithin]: {
                backgroundColor: themeVars.color.error.main,
            },
        },
        rangeFill: {
            ...unlitBoard(themeVars.color.primary.main, 100),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...unlitBoard(themeVars.color.error.main, 100),
                },
            },
        },
        rangeThumb: {
            ...unlitBoard(themeVars.color.primary.main, 100),
            border: `2px solid ${themeVars.color.primary.main}`,
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
            backgroundColor: themeVars.color.primary.contrast,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...unlitBoard(themeVars.color.error.main, 100),
                    border: `2px solid ${themeVars.color.error.main}`,
                    backgroundColor: themeVars.color.error.contrast,
                },
            },
        },
        rangeTrack: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 10),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
        },
        slideButtonFill: {
            ...unlitBoard(themeVars.color.primary.contrast, 100),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...unlitBoard(themeVars.color.error.contrast, 100),
                },
            },
        },
        slideButtonThumb: {
            ...unlitBoard(themeVars.color.primary.main, 100),
            border: `2px solid ${themeVars.color.primary.main}`,
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
            backgroundColor: themeVars.color.primary.contrast,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...unlitBoard(themeVars.color.error.main, 100),
                    border: `2px solid ${themeVars.color.error.main}`,
                    backgroundColor: themeVars.color.error.contrast,
                },
            },
        },
        slideButtonTrack: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 10),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
        },
        splitPaneFrame: {
            border: `2px dashed color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
        },
        surface: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        tabsItemBase: {
            paddingBlock: themeVars.spacing.full,
            paddingInline: themeVars.spacing.double,
            selectors: ObjectUtils.deepMerge(ITEM_STATES, {
                [themeStyleSelectors.isHoveredWithoutFloater]: {
                    ...TAB_FLOATER_HOVER,
                },
                [themeStyleSelectors.isSelectedWithoutFloater]: {
                    ...TAB_FLOATER_SELECTED,
                },
            }),
        },
        tabsItemHoverFloater: {
            ...TAB_FLOATER_HOVER,
        },
        tabsItemSelectionFloater: {
            ...TAB_FLOATER_SELECTED,
        },
        tabsTrack: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 10),
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
        },
        tag: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 25),
            borderTopLeftRadius: themeVars.borderRadius.half,
            borderBottomRightRadius: themeVars.borderRadius.half,
            paddingInline: themeVars.spacing.full,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        toggleThumb: {
            ...unlitBoard(ThemeStyleBaseUtils.LEVEL.contrast, 100),
            borderTopLeftRadius: themeVars.borderRadius.half,
            borderBottomRightRadius: themeVars.borderRadius.half,
            selectors: {
                [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
                    ...unlitBoard(themeVars.color.primary.main, 100),
                },
                [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
                    ...unlitBoard(themeVars.color.error.main, 100),
                },
            },
        },
        toggleTrack: {
            ...SWITCH_SHELL,
            borderTopLeftRadius: themeVars.borderRadius.full,
            borderBottomRightRadius: themeVars.borderRadius.full,
            selectors: {
                ...SWITCH_STATES,
            },
        },
        tooltip: {
            ...litBoard(ThemeStyleBaseUtils.LEVEL.dark, new Set(["top", "right", "bottom", "left"]), 100),
            borderRadius: themeVars.borderRadius.full,
            backdropFilter: "blur(20px)",
            backgroundOrigin: "border-box",
            color: ThemeStyleBaseUtils.LEVEL.contrast,
        },
    }),
);
