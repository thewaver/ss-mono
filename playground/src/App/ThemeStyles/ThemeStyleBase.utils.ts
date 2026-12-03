import type { DeepPartial } from "@thewaver/ss-utils";
import { ObjectUtils } from "@thewaver/ss-utils";
import type { StyleRule } from "@vanilla-extract/css";

import type { ThemeStyleBaseRules, ThemeStyleOwnRules, ThemeStyleRules, ThemeStyleSizes } from "./ThemeStyle.types";
import { ThemeStyleUtils } from "./ThemeStyle.utils";

import { themeVars } from "../Theme.css";
import { themeStyleSelectors } from "./ThemeStyle.css";
import { themeStyleBaseLevel } from "./ThemeStyleBase.css";

export namespace ThemeStyleBaseUtils {
    export const DEFAULT_SIZES = {
        button: { height: 40 },
        buttonSimple: { minWidth: 24, height: 24 },
        calendar: {
            cell: { width: 48, height: 48 },
            wideCell: { width: 96 },
        },
        checkbox: {
            box: { width: 24, height: 24 },
        },
        clock: {
            option: { width: 48, height: 32 },
        },
        colorInput: {
            swatch: { width: 24, height: 24 },
        },
        input: { height: 40 },
        progress: {
            tip: { thickness: "100%" },
            track: { thickness: 8 },
        },
        radio: {
            box: { width: 24, height: 24 },
            dot: { width: 16, height: 16 },
        },
        range: {
            fill: { thickness: 24 },
            thumb: { width: 24, height: 24 },
            track: { thickness: 24 },
        },
        scroller: {
            bar: { thickness: 24 },
            line: { thickness: 8 },
        },
        segmentedInput: {
            cell: { width: 32 },
        },
        selectGroup: {
            markBox: { width: 16, height: 16 },
        },
        slideButton: {
            fill: { thickness: 40 },
            thumb: { width: 40, height: 40 },
            track: { thickness: 40 },
        },
        splitPane: {
            grip: { thickness: 2, length: 24 },
        },
        step: {
            marker: { width: 24, height: 24 },
        },
        table: {
            iconSlot: { width: 24, height: 24 },
            resizer: { width: 8 },
        },
        tag: { height: 24 },
        toggle: {
            thumb: { width: 24, height: 24 },
            track: { width: 64, height: 32 },
        },
    } satisfies ThemeStyleSizes;

    export const INTERACTIBLE_STATES: NonNullable<StyleRule["selectors"]> = {
        [themeStyleSelectors.isHovered]: {
            filter: themeVars.hover.filter,
        },
        [themeStyleSelectors.isActive]: {
            filter: themeVars.active.filter,
        },
        [themeStyleSelectors.isDisabled]: {
            filter: themeVars.disabled.filter,
            opacity: themeVars.disabled.opacity,
        },
    } as const;

    export const LEVEL = themeStyleBaseLevel;

    export const compute = (): ThemeStyleBaseRules => ({
        accordionPanel: {
            selectors: {
                ...ThemeStyleUtils.joinedCorners(),
            },
        },
        breadcrumb: {
            color: themeVars.color.primary.main,
            selectors: {
                [themeStyleSelectors.isCurrent]: {
                    color: LEVEL.contrast,
                },
            },
        },
        breadcrumbSeparator: {
            color: `color-mix(in srgb, ${LEVEL.contrast} 50%, transparent)`,
        },
        button: {
            fontWeight: "bold",
        },
        buttonSimple: {
            fontSize: themeVars.fontSize.xSmall,
            fontWeight: "bold",
        },
        checkboxMark: {
            fontWeight: "bold",
        },
        divider: {
            borderColor: `color-mix(in srgb, ${LEVEL.contrast} 10%, transparent)`,
        },
        dropZone: {
            border: `2px dashed color-mix(in srgb, ${LEVEL.contrast} 25%, transparent)`,
            selectors: ObjectUtils.deepMerge(INTERACTIBLE_STATES, {
                [themeStyleSelectors.isCarrying]: {
                    borderColor: `color-mix(in srgb, ${LEVEL.contrast} 50%, transparent)`,
                },
                [themeStyleSelectors.isReceiving]: {
                    borderColor: themeVars.color.primary.main,
                },
                [ThemeStyleUtils.anyOf(themeStyleSelectors.hasErrorWithin, themeStyleSelectors.hasError)]: {
                    borderColor: themeVars.color.error.main,
                },
            }),
        },
        grip: {
            color: `color-mix(in srgb, ${LEVEL.contrast} 50%, transparent)`,
        },
        input: {
            selectors: {
                [themeStyleSelectors.isInlineAtRest]: {
                    borderColor: "transparent",
                    background: "transparent",
                    boxShadow: "none",
                },
                [themeStyleSelectors.fieldText]: {
                    color: LEVEL.contrast,
                    caretColor: themeVars.color.primary.main,
                    fontSize: themeVars.fontSize.medium,
                },
            },
        },
        itemGroup: {
            borderColor: `color-mix(in srgb, ${LEVEL.contrast} 25%, transparent)`,
            backgroundColor: `color-mix(in srgb, ${LEVEL.contrast} 10%, transparent)`,
        },
        itemGroupLabel: {
            color: `color-mix(in srgb, ${LEVEL.contrast} 50%, transparent)`,
        },
        itemStatic: {
            selectors: ObjectUtils.deepMerge(INTERACTIBLE_STATES, {}),
        },
        overlay: {
            backdropFilter: "blur(20px) grayscale(75%)",
        },
        placeholder: {
            color: "color-mix(in srgb, currentColor 50%, transparent)",
        },
        progressTip: {},
        scrollerThumb: {
            selectors: {
                [themeStyleSelectors.line]: {
                    backgroundColor: themeVars.color.primary.main,
                },
                [themeStyleSelectors.lineActive]: {
                    filter: themeVars.active.filter,
                },
            },
        },
        scrollerTrack: {
            selectors: {
                [themeStyleSelectors.line]: {
                    backgroundColor: `color-mix(in srgb, ${LEVEL.contrast} 25%, transparent)`,
                },
            },
        },
        slideButtonTrack: {
            fontWeight: "bold",
        },
        splitPaneGrip: {
            borderRadius: themeVars.borderRadius.half,
            color: `color-mix(in srgb, ${LEVEL.contrast} 50%, transparent)`,
        },
        splitPaneGutter: {
            selectors: {
                [themeStyleSelectors.isActive]: {
                    backgroundColor: themeVars.color.primary.main,
                },
            },
        },
        tableCell: {
            borderColor: `color-mix(in srgb, ${LEVEL.contrast} 10%, transparent)`,
            selectors: {
                [themeStyleSelectors.isHovered]: {
                    backgroundColor: `color-mix(in srgb, ${LEVEL.contrast} 10%, transparent)`,
                },
                [themeStyleSelectors.isSelected]: {
                    backgroundColor: `color-mix(in srgb, ${themeVars.color.primary.main} 25%, transparent)`,
                    color: themeVars.color.primary.light,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isSelected, themeStyleSelectors.isHovered)]: {
                    backgroundColor: `color-mix(in srgb, ${themeVars.color.primary.main} 35%, transparent)`,
                },
                [themeStyleSelectors.isPinned]: {
                    backgroundColor: LEVEL.main,
                    borderInlineColor: `color-mix(in srgb, ${LEVEL.contrast} 25%, transparent)`,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPinned, themeStyleSelectors.isHovered)]: {
                    backgroundColor: LEVEL.main,
                    backgroundImage: `linear-gradient(color-mix(in srgb, ${LEVEL.contrast} 10%, transparent), color-mix(in srgb, ${LEVEL.contrast} 10%, transparent))`,
                },
                [ThemeStyleUtils.allOf(themeStyleSelectors.isPinned, themeStyleSelectors.isSelected)]: {
                    backgroundColor: LEVEL.main,
                    backgroundImage: `linear-gradient(color-mix(in srgb, ${themeVars.color.primary.main} 25%, transparent), color-mix(in srgb, ${themeVars.color.primary.main} 25%, transparent))`,
                },
                [ThemeStyleUtils.allOf(
                    themeStyleSelectors.isPinned,
                    themeStyleSelectors.isSelected,
                    themeStyleSelectors.isHovered,
                )]: {
                    backgroundColor: LEVEL.main,
                    backgroundImage: `linear-gradient(color-mix(in srgb, ${themeVars.color.primary.main} 35%, transparent), color-mix(in srgb, ${themeVars.color.primary.main} 35%, transparent))`,
                },
            },
        },
        tableDetail: {
            borderColor: `color-mix(in srgb, ${LEVEL.contrast} 10%, transparent)`,
            backgroundColor: `color-mix(in srgb, ${LEVEL.contrast} 5%, transparent)`,
            selectors: {
                [themeStyleSelectors.isSelected]: {
                    backgroundColor: `color-mix(in srgb, ${themeVars.color.primary.main} 25%, transparent)`,
                },
            },
        },
        tableHeader: {
            backgroundColor: LEVEL.main,
            borderColor: `color-mix(in srgb, ${LEVEL.contrast} 25%, transparent)`,
            color: LEVEL.contrast,
            selectors: {
                [ThemeStyleUtils.allOf(themeStyleSelectors.isSortable, themeStyleSelectors.isHovered)]: {
                    backgroundImage: `linear-gradient(color-mix(in srgb, ${LEVEL.contrast} 10%, transparent), color-mix(in srgb, ${LEVEL.contrast} 10%, transparent))`,
                },
                [themeStyleSelectors.isSorted]: {
                    color: themeVars.color.primary.main,
                },
            },
        },
        tabsItemBase: {
            fontSize: themeVars.fontSize.small,
            fontWeight: "bold",
            selectors: {
                [themeStyleSelectors.isVertical]: {
                    paddingBlock: themeVars.spacing.full,
                    paddingInline: themeVars.spacing.double,
                },
            },
        },
        tag: {
            fontSize: themeVars.fontSize.xSmall,
            fontWeight: "bold",
        },
    });

    export const mergeSizes = (sizes: DeepPartial<ThemeStyleSizes> = {}): ThemeStyleSizes =>
        ObjectUtils.deepMerge<ThemeStyleSizes>(DEFAULT_SIZES, sizes);

    export const mergeRules = (rules: ThemeStyleOwnRules): ThemeStyleRules =>
        ObjectUtils.deepMerge<ThemeStyleRules>(compute() as ThemeStyleRules, rules as DeepPartial<ThemeStyleRules>);
}
