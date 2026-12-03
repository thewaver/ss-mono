import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors } from "../ThemeStyle.css";

export const cartoon = style({});

const SHADOW_SMALL = "4px 4px 0 0 rgba(0, 0, 0, 0.5)";
const SHADOW_MEDIUM = "8px 8px 0 0 rgba(0, 0, 0, 0.5)";
// const SHADOW_LARGE = "16px 16px 0 0 rgba(0, 0, 0, 0.5)";

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {},
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        borderColor: themeVars.color.error.main,
        color: themeVars.color.error.main,
    },
});

const ITEM_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isHovered]: {
        filter: "none",
    },
    [themeStyleSelectors.isSelected]: {
        color: themeVars.color.primary.contrast,
        fontWeight: "bold",
    },
    [themeStyleSelectors.isDisabled]: {
        backgroundColor: "transparent",
        boxShadow: "none",
    },
});

const SWITCH_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(INPUT_STATES, {
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
        borderColor: themeVars.color.primary.main,
        backgroundColor: themeVars.color.primary.main,
        color: themeVars.color.primary.contrast,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        backgroundColor: themeVars.color.error.main,
        color: themeVars.color.error.contrast,
    },
});

const INPUT_SHELL: StyleRule = {
    border: `2px solid color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
    backgroundColor: ThemeStyleBaseUtils.LEVEL.dark,
    boxShadow: SHADOW_SMALL,
    color: ThemeStyleBaseUtils.LEVEL.contrast,
} as const;

const SWITCH_SHELL: StyleRule = {
    ...INPUT_SHELL,
} as const;

const ITEM: StyleRule = {
    border: "2px solid transparent",
} as const;

const ITEM_FLOATER_HOVER: StyleRule = {
    border: `2px solid black`,
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    boxShadow: SHADOW_SMALL,
};

const ITEM_FLOATER_SELECTED: StyleRule = {
    border: `2px solid black`,
    backgroundColor: themeVars.color.primary.main,
    boxShadow: SHADOW_SMALL,
    color: themeVars.color.primary.contrast,
};

const TAB_FLOATER_HOVER: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_SELECTED: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
};

const panel = (color: ThemeStyleColorFamily): StyleRule => ({
    border: "2px solid black",
    backgroundColor: color.dark,
    boxShadow: SHADOW_SMALL,
    color: color.contrast,
});

const surface = (color: ThemeStyleColorFamily): StyleRule => ({
    border: "2px solid black",
    backgroundColor: color.main,
    boxShadow: SHADOW_MEDIUM,
    color: color.contrast,
});

export const cartoonSizes = ThemeStyleBaseUtils.mergeSizes();

ThemeStyleUtils.define(
    cartoon,
    cartoonSizes,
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
            border: "2px solid black",
            backgroundColor: themeVars.color.primary.main,
            boxShadow: SHADOW_SMALL,
            color: themeVars.color.primary.contrast,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    boxShadow: `inset 4px 4px 0 rgb(0 0 0 / 50%)`,
                },
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.main,
                    color: themeVars.color.error.contrast,
                },
            }),
        },
        buttonSimple: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: SHADOW_SMALL,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    boxShadow: `inset 2px 2px 0 rgb(0 0 0 / 50%)`,
                },
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.main,
                    color: themeVars.color.error.contrast,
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
            color: themeVars.color.primary.contrast,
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
            backgroundColor: themeVars.color.layers.level0.main,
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
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    backgroundColor: themeVars.color.error.main,
                },
            },
        },
        progressTrack: {
            border: `2px solid black`,
            backgroundColor: ThemeStyleBaseUtils.LEVEL.dark,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    borderColor: themeVars.color.error.main,
                },
            },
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
            backgroundColor: themeVars.color.primary.contrast,
        },
        rangeFill: {
            backgroundColor: themeVars.color.primary.main,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.main,
                },
            },
        },
        rangeThumb: {
            border: `2px solid ${themeVars.color.primary.main}`,
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    borderColor: themeVars.color.error.main,
                    backgroundColor: themeVars.color.error.contrast,
                },
            },
        },
        rangeTrack: {
            border: `2px solid black`,
            backgroundColor: ThemeStyleBaseUtils.LEVEL.dark,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    borderColor: themeVars.color.error.main,
                },
            },
        },
        slideButtonFill: {
            backgroundColor: themeVars.color.primary.main,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    backgroundColor: themeVars.color.error.main,
                },
            },
        },
        slideButtonThumb: {
            border: `2px solid ${themeVars.color.primary.main}`,
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: SHADOW_SMALL,
            color: themeVars.color.primary.main,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    borderColor: themeVars.color.error.main,
                    backgroundColor: themeVars.color.error.contrast,
                    color: themeVars.color.error.main,
                },
            },
        },
        slideButtonTrack: {
            border: `2px solid black`,
            backgroundColor: ThemeStyleBaseUtils.LEVEL.dark,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    borderColor: themeVars.color.error.main,
                },
            },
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
            border: `2px solid black`,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
            boxShadow: SHADOW_SMALL,
        },
        tag: {
            paddingInline: themeVars.spacing.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: SHADOW_SMALL,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        toggleThumb: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 75%, transparent)`,
            selectors: {
                [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
                    backgroundColor: themeVars.color.primary.contrast,
                },
                [themeStyleSelectors.hasErrorWithin]: {
                    backgroundColor: themeVars.color.error.contrast,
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
            border: `2px solid black`,
            backgroundColor: ThemeStyleBaseUtils.LEVEL.dark,
            boxShadow: SHADOW_MEDIUM,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
        },
    }),
);
