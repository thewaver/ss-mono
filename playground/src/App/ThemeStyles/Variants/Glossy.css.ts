import { ObjectUtils } from "@thewaver/ss-utils";
import { type StyleRule, style } from "@vanilla-extract/css";

import type { ThemeStyleColorFamily } from "../ThemeStyle.types";
import { ThemeStyleUtils } from "../ThemeStyle.utils";
import { ThemeStyleBaseUtils } from "../ThemeStyleBase.utils";

import { themeVars } from "../../Theme.css";
import { themeStyleSelectors, themeStyleVars } from "../ThemeStyle.css";

export const glossy = style({});

const SHADOW_GROOVE = [
    "inset 0 2px 4px 0 rgba(0, 0, 0, 0.75)",
    "inset 0 4px 16px 0 rgba(0, 0, 0, 0.5)",
    "inset 0 8px 32px 0 rgba(0, 0, 0, 0.25)",
    "0 1px 0 0 rgba(255, 255, 255, 0.25)",
    "0 2px 0 0 rgba(255, 255, 255, 0.25)",
].join(", ");
const SHADOW_PRESSED = [
    "inset 0 2px 2px 0 rgb(0 0 0 / 75%)",
    "inset 0 4px 4px 0 rgb(0 0 0 / 50%)",
    "inset 0 8px 8px 0 rgb(0 0 0 / 25%)",
].join(", ");
const SHADOW_SMALL = "0 2px 0 0 rgba(0, 0, 0, 0.75)";
const SHADOW_MEDIUM = `${SHADOW_SMALL}, 0 4px 8px 0 rgba(0, 0, 0, 0.5)`;
// const SHADOW_LARGE = `${SHADOW_MEDIUM}, 0 16px 64px 0 rgba(0, 0, 0, 0.25)`;

const sheen = (opts?: { sheenAlphaPercent?: number; outterShadow?: string }) =>
    [
        `inset 0 1px 0 0 rgba(255, 255, 255, ${(opts?.sheenAlphaPercent ?? 25) / 100})`,
        `inset 0 2px 0 0 rgba(255, 255, 255, ${(opts?.sheenAlphaPercent ?? 25) / 100})`,
        `inset 0 -1px 0 0 rgba(0, 0, 0, ${(opts?.sheenAlphaPercent ?? 25) / 200})`,
        `inset 0 -2px 0 0 rgba(0, 0, 0, ${(opts?.sheenAlphaPercent ?? 25) / 200})`,
        opts?.outterShadow,
    ]
        .filter(Boolean)
        .join(", ");

const gloss = (
    color: ThemeStyleColorFamily,
    opts?: {
        sheenAlphaPercent?: number;
        angle?: string;
        outterShadow?: string;
    },
): StyleRule => ({
    backgroundColor: color.main,
    backgroundImage: `linear-gradient(${opts?.angle ?? "0deg"}, ${color.dark}, ${color.light})`,
    boxShadow: sheen(opts),
    color: color.contrast,
});

const INPUT_STATES: StyleRule["selectors"] = ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
    [themeStyleSelectors.isReadOnly]: {
        backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    },
    [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
        boxShadow: [`0 0 0 2px ${themeVars.color.error.main}`, SHADOW_GROOVE].join(", "),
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
    },
});

const SWITCH_STATES: StyleRule["selectors"] = {
    ...INPUT_STATES,
};

const INPUT_SHELL: StyleRule = {
    borderRadius: themeVars.borderRadius.full,
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
    boxShadow: SHADOW_GROOVE,
    color: ThemeStyleBaseUtils.LEVEL.contrast,
} as const;

const SWITCH_SHELL: StyleRule = {
    ...INPUT_SHELL,
} as const;

const ITEM: StyleRule = {
    borderRadius: themeVars.borderRadius.full,
} as const;

const ITEM_FLOATER_HOVER: StyleRule = {
    borderRadius: themeVars.borderRadius.full,
    backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 10%, transparent)`,
    boxShadow: sheen({ outterShadow: SHADOW_SMALL }),
};

const ITEM_FLOATER_SELECTED: StyleRule = {
    ...gloss(themeVars.color.primary, { outterShadow: SHADOW_SMALL }),
    borderRadius: themeVars.borderRadius.full,
};

const TAB_FLOATER_HOVER_HORIZ: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_HOVER_VERT: StyleRule = {
    ...ITEM_FLOATER_HOVER,
};

const TAB_FLOATER_SELECTED_HORIZ: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
};

const TAB_FLOATER_SELECTED_VERT: StyleRule = {
    ...ITEM_FLOATER_SELECTED,
};

const panel = (color: ThemeStyleColorFamily): StyleRule => ({
    ...gloss(color, { outterShadow: SHADOW_SMALL }),
    borderRadius: themeVars.borderRadius.full,
});

const surface = (color: ThemeStyleColorFamily): StyleRule => ({
    ...gloss(color, { outterShadow: SHADOW_MEDIUM }),
    borderRadius: themeVars.borderRadius.full,
});

export const glossySizes = ThemeStyleBaseUtils.mergeSizes();

ThemeStyleUtils.define(
    glossy,
    glossySizes,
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
            ...gloss(themeVars.color.primary, { outterShadow: SHADOW_SMALL }),
            borderRadius: themeVars.borderRadius.full,
            paddingInline: themeVars.spacing.double,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    ...gloss(themeVars.color.primary),
                    boxShadow: SHADOW_PRESSED,
                },
                [themeStyleSelectors.hasError]: {
                    ...gloss(themeVars.color.error, { outterShadow: SHADOW_SMALL }),
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPressed, themeStyleSelectors.hasError)]: {
                    ...gloss(themeVars.color.error),
                    boxShadow: SHADOW_PRESSED,
                },
            }),
        },
        buttonSimple: {
            borderRadius: themeVars.borderRadius.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: sheen({ outterShadow: SHADOW_SMALL }),
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: ObjectUtils.deepMerge(ThemeStyleBaseUtils.INTERACTIBLE_STATES, {
                [themeStyleSelectors.isPressed]: {
                    color: themeVars.color.primary.main,
                },
                [themeStyleSelectors.hasError]: {
                    boxShadow: [
                        `inset 0 0 0 2px ${themeVars.color.error.main}`,
                        sheen({ outterShadow: SHADOW_SMALL }),
                    ].join(", "),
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
            ...gloss(themeVars.color.layers.level0, { sheenAlphaPercent: 0 }),
        },
        pageContainer: {
            ...surface(ThemeStyleBaseUtils.LEVEL),
        },
        panel: {
            ...panel(ThemeStyleBaseUtils.LEVEL),
        },
        progressFill: {
            ...gloss(themeVars.color.primary, { angle: themeStyleVars.barAngle }),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            selectors: {
                [themeStyleSelectors.hasErrorWithin]: {
                    ...gloss(themeVars.color.error, { angle: themeStyleVars.barAngle }),
                },
            },
        },
        progressTrack: {
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
            boxShadow: SHADOW_GROOVE,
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
            ...gloss(themeVars.color.primary, { angle: themeStyleVars.barAngle }),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...gloss(themeVars.color.error, { angle: themeStyleVars.barAngle }),
                },
            },
        }),
        rangeThumb: {
            borderRadius: "50%",
            border: `2px solid ${themeVars.color.primary.main}`,
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: sheen({ outterShadow: SHADOW_SMALL }),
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
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
            boxShadow: SHADOW_GROOVE,
        },
        slideButtonFill: {
            ...gloss(themeVars.color.primary, { angle: themeStyleVars.barAngle }),
            borderRadius: ThemeStyleUtils.PILL_RADIUS,
            backgroundColor: themeVars.color.primary.main,
            selectors: {
                [themeStyleSelectors.hasError]: {
                    ...gloss(themeVars.color.error, { angle: themeStyleVars.barAngle }),
                },
            },
        },
        slideButtonThumb: {
            borderRadius: "50%",
            border: `2px solid ${themeVars.color.primary.main}`,
            backgroundColor: themeVars.color.primary.contrast,
            boxShadow: sheen({ outterShadow: SHADOW_SMALL }),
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
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
            boxShadow: SHADOW_GROOVE,
        },
        splitPaneFrame: {
            borderRadius: themeVars.borderRadius.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
            boxShadow: SHADOW_GROOVE,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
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
            borderRadius: themeVars.borderRadius.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.dark} 75%, transparent)`,
            boxShadow: SHADOW_GROOVE,
            color: ThemeStyleBaseUtils.LEVEL.contrast,
        },
        tag: {
            borderRadius: themeVars.borderRadius.half,
            paddingInline: themeVars.spacing.full,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 25%, transparent)`,
            boxShadow: sheen({ outterShadow: SHADOW_SMALL }),
            color: ThemeStyleBaseUtils.LEVEL.contrast,
            selectors: {
                ...ThemeStyleBaseUtils.INTERACTIBLE_STATES,
            },
        },
        toggleThumb: {
            borderRadius: themeVars.borderRadius.half,
            backgroundColor: `color-mix(in srgb, ${ThemeStyleBaseUtils.LEVEL.contrast} 75%, transparent)`,
            boxShadow: sheen(),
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
            borderRadius: themeVars.borderRadius.full,
            selectors: {
                ...SWITCH_STATES,
            },
        },
        tooltip: {
            ...gloss(ThemeStyleBaseUtils.LEVEL, { outterShadow: SHADOW_MEDIUM }),
            borderRadius: themeVars.borderRadius.full,
            backgroundOrigin: "border-box",
        },
    }),
);
