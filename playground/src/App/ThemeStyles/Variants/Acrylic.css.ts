import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors } from "../ThemeStyle.css";

export const acrylic = style({});

const SHADOW_SMALL = "0 2px 0 0 rgba(0, 0, 0, 0.75)";
const SHADOW_MEDIUM = `${SHADOW_SMALL}, 0 4px 8px 0 rgba(0, 0, 0, 0.5)`;
// const SHADOW_LARGE = `${SHADOW_MEDIUM}, 0 16px 64px 0 rgba(0, 0, 0, 0.25)`;

const sheenFromColorSet = (color: ThemeStyleColorFamily, alphaPercent: number): StyleRule => ({
    backgroundImage: [
        `radial-gradient(100% 50% at top, hsl(from ${color.light} h 100 90 / ${alphaPercent}%), transparent)`,
        `radial-gradient(100% 50% at bottom, hsl(from ${color.dark} h 100 90 / ${alphaPercent * 0.5}%), transparent)`,
        `linear-gradient(to bottom, hsl(from ${color.light} h 100 l), hsl(from ${color.dark} h 100 l))`,
    ].join(", "),
});

const sheenFromColorString = (color: string, alphaPercent: number): StyleRule => ({
    backgroundImage: [
        `radial-gradient(100% 50% at top, hsl(from ${color} h s 90 / ${alphaPercent}%), transparent)`,
        `radial-gradient(100% 50% at bottom, hsl(from ${color} h s 90 / ${alphaPercent * 0.5}%), transparent)`,
        `linear-gradient(to bottom, hsl(from ${color} h s max(l - 5, 0) / ${alphaPercent}%), hsl(from ${color} h s min(l + 5, 100) / ${alphaPercent}%))`,
    ].join(", "),
});

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 25%, transparent), color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 10%, transparent))`,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {},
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

const SWITCH_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(INPUT_STATES, {
    [ThemeStyleUtils.anyOf(themeStyleSelectors.isCheckedWithin, themeStyleSelectors.isMixedWithin)]: {
        ...sheenFromColorSet(themeVars.color.primary, 100),
        border: "none",
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        ...sheenFromColorSet(themeVars.color.error, 100),
        border: "none",
        color: themeVars.color.error.contrast,
    },
});

const INPUT_SHELL: StyleRule = {
    border: `2px solid color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
    backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 50%, transparent), color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.light} 25%, transparent))`,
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
    ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.main, 25),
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
    backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${color.dark} 50%, transparent), color-mix(in srgb, ${color.light} 25%, transparent))`,
    borderRadius: themeVars.borderRadius.half,
    boxShadow: SHADOW_SMALL,
    color: color.contrast,
});

const surface = (color: ThemeStyleColorFamily): StyleRule => ({
    ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.main, 25),
    backdropFilter: "blur(20px)",
    borderRadius: themeVars.borderRadius.half,
    boxShadow: SHADOW_MEDIUM,
    color: color.contrast,
});

export const acrylicSizes = ThemeStyleBaseUtils.mergeSizes();

ThemeStyleUtils.define(
    acrylic,
    acrylicSizes,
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
            ...sheenFromColorSet(themeVars.color.primary, 100),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            paddingInline: themeVars.spacing.double,
            boxShadow: SHADOW_SMALL,
            color: themeVars.color.primary.contrast,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    boxShadow: `inset 0 2px 2px rgb(0 0 0 / 100%), inset 0 2px 4px rgb(0 0 0 / 75%), inset 0 2px 8px rgb(0 0 0 / 50%)`,
                },
                [themeStyleSelectors.hasError]: {
                    ...sheenFromColorSet(themeVars.color.error, 100),
                    color: themeVars.color.error.contrast,
                },
            }),
        },
        buttonSimple: {
            ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.main, 25),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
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
            color: themeVars.color.primary.contrast,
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
            boxShadow: SHADOW_MEDIUM,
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
        },
        pageContainer: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        panel: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        progressFill: {
            ...sheenFromColorSet(themeVars.color.primary, 100),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    ...sheenFromColorSet(themeVars.color.error, 100),
                },
            },
        },
        progressTrack: {
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.main} 50%, transparent)`,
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
            backgroundColor: themeVars.color.primary.contrast,
        },
        rangeFill: ObjectUtils.deepMerge(ThemeStyleUtils.roundedFillEnds(), {
            ...sheenFromColorSet(themeVars.color.primary, 100),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...sheenFromColorSet(themeVars.color.error, 100),
                },
            },
        }),
        rangeThumb: {
            ...sheenFromColorString(themeVars.color.primary.contrast, 100),
            borderRadius: "50%",
            border: `2px solid ${themeVars.color.primary.main}`,
            boxShadow: SHADOW_SMALL,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...sheenFromColorString(themeVars.color.error.contrast, 100),
                    borderColor: themeVars.color.error.main,
                },
            },
        },
        rangeTrack: {
            ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.main, 25),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            boxShadow: SHADOW_SMALL,
        },
        slideButtonFill: {
            ...sheenFromColorSet(themeVars.color.primary, 100),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...sheenFromColorSet(themeVars.color.error, 100),
                },
            },
        },
        slideButtonThumb: {
            ...sheenFromColorString(themeVars.color.primary.contrast, 100),
            borderRadius: "50%",
            border: `2px solid ${themeVars.color.primary.main}`,
            boxShadow: SHADOW_SMALL,
            color: themeVars.color.primary.main,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...sheenFromColorString(themeVars.color.error.contrast, 100),
                    borderColor: themeVars.color.error.main,
                    color: themeVars.color.error.main,
                },
            },
        },
        slideButtonTrack: {
            ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.main, 25),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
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
            ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.main, 25),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            boxShadow: SHADOW_SMALL,
            paddingInline: themeVars.spacing.full,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        toggleThumb: {
            ...sheenFromColorString(ThemeStyleBaseUtils.LEVEL.contrast, 100),
            borderRadius: "50%",
            selectors: {
                ...SWITCH_STATES,
            },
        },
        toggleTrack: {
            ...SWITCH_SHELL,
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
        },
        tooltip: {
            backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 50%, transparent), color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.light} 25%, transparent))`,
            boxShadow: SHADOW_MEDIUM,
            backdropFilter: "blur(20px)",
            backgroundOrigin: "border-box",
            color: ThemeStyleBaseUtils.LEVEL.contrast,
        },
    }),
);
