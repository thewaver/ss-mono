import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors } from "../ThemeStyle.css";

export const blocky = style({});

const OUTSET_SHADOW = "8px 8px 0 0 rgba(0, 0, 0, 0.35)";
const INSET_SHADOW_THICKNESS = 2;
const INSET_SHADOW_RAISED = [
    `inset -${INSET_SHADOW_THICKNESS}px -${INSET_SHADOW_THICKNESS}px 0 rgb(0 0 0 / 65%)`,
    `inset ${INSET_SHADOW_THICKNESS}px ${INSET_SHADOW_THICKNESS}px 0 rgb(255 255 255 / 65%)`,
].join(", ");
const INSET_SHADOW_LOWERED = [
    `inset ${INSET_SHADOW_THICKNESS}px ${INSET_SHADOW_THICKNESS}px 0 rgb(0 0 0 / 65%)`,
    `inset -${INSET_SHADOW_THICKNESS}px -${INSET_SHADOW_THICKNESS}px 0 rgb(255 255 255 / 65%)`,
].join(", ");

const blockRaised = (color: ThemeStyleColorFamily, outsetShadow?: string): StyleRule => ({
    backgroundColor: color.light,
    boxShadow: [INSET_SHADOW_RAISED, outsetShadow].filter(Boolean).join(", "),
    color: color.contrast,
});

const blockRaisedContrast = (color: ThemeStyleColorFamily, outsetShadow?: string): StyleRule => ({
    backgroundColor: color.contrast,
    boxShadow: INSET_SHADOW_RAISED,
    color: color.main,
});

const blockLowered = (color: ThemeStyleColorFamily, outsetShadow?: string): StyleRule => ({
    backgroundColor: color.dark,
    boxShadow: [INSET_SHADOW_LOWERED, outsetShadow].filter(Boolean).join(", "),
    color: color.contrast,
});

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
        boxShadow: INSET_SHADOW_LOWERED,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {},
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        ...blockLowered(themeVars.color.error),
    },
});

const ITEM_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isHovered]: {
        filter: "none",
    },
    [themeStyleSelectors.isSelected]: {
        ...blockRaised(themeVars.color.primary),
        fontWeight: "bold",
    },
    [themeStyleSelectors.isDisabled]: {
        backgroundColor: "transparent",
        boxShadow: "none",
    },
});

const SWITCH_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(INPUT_STATES, {
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
        ...blockLowered(themeVars.color.primary),
    },
});

const INPUT_SHELL: StyleRule = {
    ...blockLowered(ThemeStyleBaseUtils.LEVEL),
} as const;

const SWITCH_SHELL: StyleRule = {
    ...INPUT_SHELL,
} as const;

const ITEM: StyleRule = {} as const;

const ITEM_FLOATER_HOVER: StyleRule = {
    ...blockRaised(ThemeStyleBaseUtils.LEVEL),
};

const ITEM_FLOATER_SELECTED: StyleRule = {
    ...blockRaised(themeVars.color.primary),
};

const TAB_FLOATER_HOVER: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_SELECTED: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
};

const panel = (color: ThemeStyleColorFamily): StyleRule => ({
    ...blockRaised(color),
});

const surface = (color: ThemeStyleColorFamily): StyleRule => ({
    ...blockRaised(color, OUTSET_SHADOW),
    backgroundColor: color.main,
});

export const blockySizes = ThemeStyleBaseUtils.mergeSizes({
    toggle: {
        thumb: {
            width: "25%",
            height: "100%",
        },
    },
});

ThemeStyleUtils.define(
    blocky,
    blockySizes,
    ThemeStyleBaseUtils.mergeRules({
        accordionHeader: {
            selectors: ObjectUtils.deepMerge(ThemeStyleUtils.joinedCorners(), ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isExpanded]: {
                    ...blockRaised(themeVars.color.primary),
                    fontWeight: "bold",
                },
            }),
        },
        accordionWrapper: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        button: {
            ...blockRaised(themeVars.color.primary),
            paddingInline: themeVars.spacing.double,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    ...blockLowered(themeVars.color.primary),
                },
                [themeStyleSelectors.hasError]: {
                    ...blockRaised(themeVars.color.error),
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPressed, themeStyleSelectors.hasError)]: {
                    ...blockLowered(themeVars.color.error),
                },
            }),
        },
        buttonSimple: {
            ...blockRaised(ThemeStyleBaseUtils.LEVEL),
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    ...blockLowered(ThemeStyleBaseUtils.LEVEL),
                },
                [themeStyleSelectors.hasError]: {
                    ...blockRaised(themeVars.color.error),
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPressed, themeStyleSelectors.hasError)]: {
                    ...blockLowered(themeVars.color.error),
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
                [themeStyleSelectors.fieldTextError]: {
                    color: themeVars.color.error.contrast,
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
            ...blockRaised(themeVars.color.primary),
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    ...blockRaised(themeVars.color.error),
                },
            },
        },
        progressTrack: {
            ...blockLowered(ThemeStyleBaseUtils.LEVEL),
        },
        radioBox: {
            ...SWITCH_SHELL,
            borderRadius: "50%",
            selectors: {
                ...SWITCH_STATES,
            },
        },
        radioDot: {
            ...blockRaisedContrast(themeVars.color.primary),
            borderRadius: "50%",
        },
        rangeFill: {
            ...blockRaised(themeVars.color.primary),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...blockRaised(themeVars.color.error),
                },
            },
        },
        rangeThumb: {
            ...blockRaisedContrast(themeVars.color.primary),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...blockRaisedContrast(themeVars.color.error),
                },
            },
        },
        rangeTrack: {
            ...blockLowered(ThemeStyleBaseUtils.LEVEL),
        },
        scrollerThumb: {
            selectors: {
                [themeStyleSelectors.line]: {
                    ...blockRaised(themeVars.color.primary),
                },
            },
        },
        slideButtonFill: {
            ...blockRaised(themeVars.color.primary),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...blockRaised(themeVars.color.error),
                },
            },
        },
        slideButtonThumb: {
            ...blockRaised(themeVars.color.primary),
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...blockRaised(themeVars.color.error),
                },
            },
        },
        slideButtonTrack: {
            ...blockLowered(ThemeStyleBaseUtils.LEVEL),
        },
        splitPaneFrame: {
            ...blockLowered(ThemeStyleBaseUtils.LEVEL),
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
            ...blockLowered(ThemeStyleBaseUtils.LEVEL),
        },
        tag: {
            ...blockRaised(ThemeStyleBaseUtils.LEVEL),
            paddingInline: themeVars.spacing.full,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.hasError]: {
                    ...blockRaised(themeVars.color.error),
                },
            }),
        },
        toggleThumb: {
            ...blockRaisedContrast(ThemeStyleBaseUtils.LEVEL),
            selectors: {
                [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
                    ...blockRaisedContrast(themeVars.color.primary),
                },
                [themeStyleSelectors.hasErrorWithin]: {
                    ...blockRaisedContrast(themeVars.color.error),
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
            ...blockRaised(ThemeStyleBaseUtils.LEVEL),
        },
    }),
);
