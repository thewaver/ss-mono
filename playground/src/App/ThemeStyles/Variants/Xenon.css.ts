import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors } from "../ThemeStyle.css";

export const xenon = style({});

const darkGlow = (color: string, alphaPercent: number) => [
    [
        `inset 0 0 1px 1px color-mix(in srgb, ${color} ${alphaPercent * 1}%, transparent)`,
        `inset 0 0 8px 2px color-mix(in srgb, ${color} ${alphaPercent * 0.9}%, transparent)`,
        `inset 0 0 32px 4px color-mix(in srgb, ${color} ${alphaPercent * 0.75}%, transparent)`,
        `inset 0 0 64px 8px color-mix(in srgb, ${color} ${alphaPercent * 0.5}%, transparent)`,
        `0 0 1px 1px color-mix(in srgb, ${color} ${alphaPercent * 1}%, transparent)`,
        `0 0 8px 2px color-mix(in srgb, ${color} ${alphaPercent * 0.9}%, transparent)`,
        `0 0 32px 4px color-mix(in srgb, ${color} ${alphaPercent * 0.75}%, transparent)`,
        `0 0 64px 8px color-mix(in srgb, ${color} ${alphaPercent * 0.5}%, transparent)`,
    ].join(", "),
    [
        `inset 0 0 1px 1px hsl(from ${color} h s 10 / ${alphaPercent * 1}%)`,
        `inset 0 0 8px 2px hsl(from ${color} h s 10 / ${alphaPercent * 0.9}%)`,
        `inset 0 0 32px 4px hsl(from ${color} h s 10 / ${alphaPercent * 0.75}%)`,
        `inset 0 0 64px 8px hsl(from ${color} h s 10 / ${alphaPercent * 0.5}%)`,
        `0 0 1px 1px hsl(from ${color} h s 10 / ${alphaPercent * 1}%)`,
        `0 0 8px 2px hsl(from ${color} h s 10 / ${alphaPercent * 0.9}%)`,
        `0 0 32px 4px hsl(from ${color} h s 10 / ${alphaPercent * 0.75}%)`,
        `0 0 64px 8px hsl(from ${color} h s 10 / ${alphaPercent * 0.5}%)`,
    ].join(", "),
];

const lightGlow = (color: string, alphaPercent: number) => [
    [
        `inset 0 0 1px 1px color-mix(in srgb, ${color} ${alphaPercent * 1}%, transparent)`,
        `inset 0 0 8px 2px color-mix(in srgb, ${color} ${alphaPercent * 0.5}%, transparent)`,
        `inset 0 0 32px 4px color-mix(in srgb, ${color} ${alphaPercent * 0.25}%, transparent)`,
        `inset 0 0 64px 8px color-mix(in srgb, ${color} ${alphaPercent * 0.1}%, transparent)`,
        `0 0 1px 1px color-mix(in srgb, ${color} ${alphaPercent * 1}%, transparent)`,
        `0 0 8px 2px color-mix(in srgb, ${color} ${alphaPercent * 0.5}%, transparent)`,
        `0 0 32px 4px color-mix(in srgb, ${color} ${alphaPercent * 0.25}%, transparent)`,
        `0 0 64px 8px color-mix(in srgb, ${color} ${alphaPercent * 0.1}%, transparent)`,
    ].join(", "),
    [
        `inset 0 0 1px 1px hsl(from ${color} h 100 min(l * 1.5, 100) / ${alphaPercent * 1}%)`,
        `inset 0 0 8px 2px hsl(from ${color} h 100 min(l * 1, 100) / ${alphaPercent * 0.5}%)`,
        `inset 0 0 32px 4px hsl(from ${color} h 100 min(l * 1, 100) / ${alphaPercent * 0.25}%)`,
        `inset 0 0 64px 8px hsl(from ${color} h 100 min(l * 1, 100) / ${alphaPercent * 0.1}%)`,
        `0 0 1px 1px hsl(from ${color} h 100 min(l * 1.5, 100) / ${alphaPercent * 1}%)`,
        `0 0 8px 2px hsl(from ${color} h 100 min(l * 1, 100) / ${alphaPercent * 0.5}%)`,
        `0 0 32px 4px hsl(from ${color} h 100 min(l * 1, 100) / ${alphaPercent * 0.25}%)`,
        `0 0 64px 8px hsl(from ${color} h 100 min(l * 1, 100) / ${alphaPercent * 0.1}%)`,
    ].join(", "),
];

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {},
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        boxShadow: lightGlow(themeVars.color.error.main, 100),
        color: themeVars.color.error.main,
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

const SWITCH_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(INPUT_STATES, {
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
        boxShadow: lightGlow(themeVars.color.primary.main, 100),
        color: themeVars.color.primary.main,
    },
});

const INPUT_SHELL: StyleRule = {
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 50%, transparent)`,
    boxShadow: lightGlow(ThemeStyleBaseUtils.LEVEL.contrast, 25),
    color: ThemeStyleBaseUtils.LEVEL.contrast,
} as const;

const SWITCH_SHELL: StyleRule = {
    ...INPUT_SHELL,
} as const;

const ITEM: StyleRule = {} as const;

const ITEM_FLOATER_HOVER: StyleRule = {
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    boxShadow: lightGlow(ThemeStyleBaseUtils.LEVEL.contrast, 10),
};

const ITEM_FLOATER_SELECTED: StyleRule = {
    color: themeVars.color.primary.main,
};

const TAB_FLOATER_HOVER: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_SELECTED: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
    boxShadow: lightGlow(themeVars.color.primary.main, 100),
};

const panel = (color: ThemeStyleColorFamily): StyleRule => ({
    backgroundColor: `color-mix(in srgb, ${color.main} 50%, transparent)`,
    boxShadow: darkGlow(color.main, 50),
    color: color.contrast,
});

const surface = (color: ThemeStyleColorFamily): StyleRule => ({
    backgroundColor: `color-mix(in srgb, ${color.dark} 50%, transparent)`,
    backdropFilter: "blur(20px)",
    boxShadow: darkGlow(color.dark, 50),
    color: color.contrast,
});

export const xenonSizes = ThemeStyleBaseUtils.mergeSizes();

ThemeStyleUtils.define(
    xenon,
    xenonSizes,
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
            paddingInline: themeVars.spacing.double,
            boxShadow: lightGlow(themeVars.color.primary.main, 100),
            color: themeVars.color.primary.main,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    backgroundColor: `color-mix(in srgb, ${themeVars.color.primary.main} 25%, transparent)`,
                },
                [themeStyleSelectors.hasError]: {
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                    color: themeVars.color.error.main,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPressed, themeStyleSelectors.hasError)]: {
                    backgroundColor: `color-mix(in srgb, ${themeVars.color.error.main} 25%, transparent)`,
                },
            }),
        },
        buttonSimple: {
            boxShadow: lightGlow(ThemeStyleBaseUtils.LEVEL.contrast, 100),
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    color: themeVars.color.primary.main,
                },
                [themeStyleSelectors.hasError]: {
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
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
            ...INPUT_SHELL,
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
                    fontWeight: "bold",
                },
            },
        },
        body: {
            backgroundColor: themeVars.color.layers.level0.light,
            backgroundImage: `linear-gradient(135deg, hsl(from ${themeVars.color.primary.light} h 100 l / 10%), transparent, hsl(from ${themeVars.color.primary.light} h 100 l / 10%))`,
            color: themeVars.color.layers.level0.contrast,
            fontFamily: "monospace",
        },
        pageContainer: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        panel: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        progressFill: {
            backgroundColor: themeVars.color.primary.main,
            boxShadow: lightGlow(themeVars.color.primary.main, 100),
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    backgroundColor: themeVars.color.error.main,
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                },
            },
        },
        progressTrack: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 50%, transparent)`,
            boxShadow: darkGlow(ThemeStyleBaseUtils.LEVEL.main, 50),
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
            backgroundColor: themeVars.color.primary.main,
            boxShadow: lightGlow(themeVars.color.primary.main, 100),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.main,
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                },
            },
        },
        rangeThumb: {
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: lightGlow(themeVars.color.primary.main, 100),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.contrast,
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                },
            },
        },
        rangeTrack: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 50%, transparent)`,
            boxShadow: darkGlow(ThemeStyleBaseUtils.LEVEL.main, 50),
        },
        slideButtonFill: {
            backgroundColor: themeVars.color.primary.main,
            boxShadow: lightGlow(themeVars.color.primary.main, 100),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.main,
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                },
            },
        },
        slideButtonThumb: {
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: lightGlow(themeVars.color.primary.main, 100),
            color: themeVars.color.primary.main,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.contrast,
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                    color: themeVars.color.error.main,
                },
            },
        },
        slideButtonTrack: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 50%, transparent)`,
            boxShadow: darkGlow(ThemeStyleBaseUtils.LEVEL.main, 50),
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
            boxShadow: lightGlow(ThemeStyleBaseUtils.LEVEL.contrast, 25),
        },
        tag: {
            paddingInline: themeVars.spacing.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        toggleThumb: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 75%, transparent)`,
            boxShadow: lightGlow(ThemeStyleBaseUtils.LEVEL.contrast, 25),
            selectors: {
                [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
                    backgroundColor: themeVars.color.primary.main,
                    boxShadow: lightGlow(themeVars.color.primary.main, 100),
                },
                [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
                    backgroundColor: themeVars.color.error.main,
                    boxShadow: lightGlow(themeVars.color.error.main, 100),
                },
            },
        },
        toggleTrack: {
            ...SWITCH_SHELL,
            selectors: {
                ...SWITCH_STATES,
            },
        },
        tooltip: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 50%, transparent)`,
            boxShadow: darkGlow(ThemeStyleBaseUtils.LEVEL.main, 50),
            backdropFilter: "blur(20px)",
            color: ThemeStyleBaseUtils.LEVEL.contrast,
        },
    }),
);
