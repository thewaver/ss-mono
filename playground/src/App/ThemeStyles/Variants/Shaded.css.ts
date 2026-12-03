import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors, themeStyleVars } from "../ThemeStyle.css";

export const shaded = style({});

const SHADOW_SMALL = "0 2px 0 0 rgba(0, 0, 0, 0.75)";
const SHADOW_MEDIUM = `${SHADOW_SMALL}, 0 4px 8px 0 rgba(0, 0, 0, 0.5)`;
// const SHADOW_LARGE = `${SHADOW_MEDIUM}, 0 16px 64px 0 rgba(0, 0, 0, 0.25)`;

const shade = (color: ThemeStyleColorFamily, angle: string = "315deg", isTranslucent?: boolean): StyleRule => ({
    backgroundColor: isTranslucent ? "transparent" : color.main,
    backgroundImage: `linear-gradient(${angle}, ${color.dark}, ${color.light})`,
    color: color.contrast,
});

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        borderColor: themeVars.color.error.main,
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
    },
});

const SWITCH_STATES: StyleRule["selectors"] = {
    ...INPUT_STATES,
};

const INPUT_SHELL: StyleRule = {
    border: `2px solid color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
    boxShadow: SHADOW_SMALL,
    color: ThemeStyleBaseUtils.LEVEL.contrast,
} as const;

const SWITCH_SHELL: StyleRule = {
    ...INPUT_SHELL,
} as const;

const ITEM: StyleRule = {
    borderRadius: themeVars.borderRadius.half,
} as const;

const ITEM_FLOATER_HOVER: StyleRule = {
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
};

const ITEM_FLOATER_SELECTED: StyleRule = {
    color: themeVars.color.primary.main,
};

const TAB_FLOATER_HOVER_HORIZ: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_HOVER_VERT: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_SELECTED_HORIZ: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
    border: "none",
    borderBlockEnd: `2px solid ${themeVars.color.primary.main}`,
};

const TAB_FLOATER_SELECTED_VERT: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
    border: "none",
    borderInlineStart: `2px solid ${themeVars.color.primary.main}`,
};

const panel = (color: ThemeStyleColorFamily): StyleRule => ({
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: `color-mix(in srgb, ${color.dark} 50%, transparent)`,
    boxShadow: SHADOW_SMALL,
    color: color.contrast,
});

const surface = (color: ThemeStyleColorFamily): StyleRule => ({
    ...shade(color),
    borderRadius: themeVars.borderRadius.half,
    boxShadow: SHADOW_MEDIUM,
});

export const shadedSizes = ThemeStyleBaseUtils.mergeSizes({
    range: { track: { thickness: 8 } },
});

ThemeStyleUtils.define(
    shaded,
    shadedSizes,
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
            ...shade(themeVars.color.primary),
            borderRadius: themeVars.borderRadius.half,
            paddingInline: themeVars.spacing.double,
            boxShadow: SHADOW_SMALL,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    boxShadow: `inset 0 2px 2px rgb(0 0 0 / 75%), inset 0 4px 4px rgb(0 0 0 / 50%), inset 0 8px 8px rgb(0 0 0 / 25%)`,
                },
                [themeStyleSelectors.hasError]: {
                    ...shade(themeVars.color.error),
                },
            }),
        },
        buttonSimple: {
            borderRadius: themeVars.borderRadius.half,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: SHADOW_SMALL,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    color: themeVars.color.primary.main,
                },
                [themeStyleSelectors.hasError]: {
                    boxShadow: [`inset 0 0 0 2px ${themeVars.color.error.main}`, SHADOW_SMALL].join(", "),
                },
            }),
        },
        checkboxBox: {
            ...SWITCH_SHELL,
            borderRadius: themeVars.borderRadius.half,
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
            borderRadius: themeVars.borderRadius.half,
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
                ...INPUT_STATES,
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
            ...shade(themeVars.color.layers.level0),
        },
        pageContainer: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        panel: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        progressFill: {
            ...shade(themeVars.color.primary, themeStyleVars.barAngle),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    ...shade(themeVars.color.error, themeStyleVars.barAngle),
                },
            },
        },
        progressTrack: {
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: SHADOW_SMALL,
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
        rangeFill: ObjectUtils.deepMerge(ThemeStyleUtils.roundedFillEnds(), {
            ...shade(themeVars.color.primary, themeStyleVars.barAngle),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...shade(themeVars.color.error, themeStyleVars.barAngle),
                },
            },
        }),
        rangeThumb: {
            borderRadius: "50%",
            border: `2px solid ${themeVars.color.primary.main}`,
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.isStart]: {
                    borderColor: themeVars.color.primary.dark,
                },
                [themeStyleSelectors.hasError]: {
                    borderColor: themeVars.color.error.main,
                    backgroundColor: themeVars.color.error.contrast,
                },
            },
        },
        rangeTrack: {
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: SHADOW_SMALL,
        },
        slideButtonFill: {
            ...shade(themeVars.color.primary, themeStyleVars.barAngle),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            backgroundColor: themeVars.color.primary.main,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...shade(themeVars.color.error, themeStyleVars.barAngle),
                },
            },
        },
        slideButtonThumb: {
            borderRadius: "50%",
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
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
            boxShadow: SHADOW_SMALL,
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
                    ...TAB_FLOATER_HOVER_HORIZ,
                },
                [themeStyleSelectors.isSelectedWithoutFloater]: {
                    ...TAB_FLOATER_SELECTED_HORIZ,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isVertical, themeStyleSelectors.isHoveredWithoutFloater)]: {
                    ...TAB_FLOATER_HOVER_VERT,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isVertical, themeStyleSelectors.isSelectedWithoutFloater)]: {
                    ...TAB_FLOATER_SELECTED_VERT,
                },
            }),
        },
        tabsItemHoverFloater: {
            ...TAB_FLOATER_HOVER_HORIZ,
            selectors: {
                [themeStyleSelectors.isVertical]: {
                    ...TAB_FLOATER_HOVER_VERT,
                },
            },
        },
        tabsItemSelectionFloater: {
            ...TAB_FLOATER_SELECTED_HORIZ,
            selectors: {
                [themeStyleSelectors.isVertical]: {
                    ...TAB_FLOATER_SELECTED_VERT,
                },
            },
        },
        tabsTrack: {
            borderBlockEnd: `2px solid color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
            selectors: {
                [themeStyleSelectors.isVertical]: {
                    borderBlockEnd: "none",
                    borderInlineStart: `2px solid color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
                },
            },
        },
        tag: {
            borderRadius: themeVars.borderRadius.half,
            paddingInline: themeVars.spacing.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: SHADOW_SMALL,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        toggleThumb: {
            borderRadius: "50%",
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 75%, transparent)`,
            selectors: {
                [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
                    backgroundColor: themeVars.color.primary.main,
                },
                [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
                    backgroundColor: themeVars.color.error.main,
                },
            },
        },
        toggleTrack: {
            ...SWITCH_SHELL,
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            selectors: {
                ...SWITCH_STATES,
            },
        },
        tooltip: {
            borderRadius: themeVars.borderRadius.half,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 50%, transparent)`,
            backdropFilter: "blur(20px)",
            boxShadow: SHADOW_MEDIUM,
            backgroundOrigin: "border-box",
            color: ThemeStyleBaseUtils.LEVEL.contrast,
        },
    }),
);
