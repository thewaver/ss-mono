import { createVar, globalStyle, layer, style } from "@vanilla-extract/css";

import type { ThemeStyleEntry, ThemeStyleState } from "./ThemeStyle.types";

import { FOCUS_RING_WIDTH, themeVars } from "../Theme.css";

export const themeStyleLayer = layer("themeStyle");

export const themeStyleVars = {
    barAngle: createVar(),
    startValue: createVar(),
    endValue: createVar(),
    size: {
        button: { height: createVar() },
        buttonSimple: { minWidth: createVar(), height: createVar() },
        calendar: {
            cell: { width: createVar(), height: createVar() },
            wideCell: { width: createVar() },
        },
        checkbox: {
            box: { width: createVar(), height: createVar() },
        },
        clock: {
            option: { width: createVar(), height: createVar() },
        },
        colorInput: {
            swatch: { width: createVar(), height: createVar() },
        },
        input: { height: createVar() },
        progress: {
            tip: { thickness: createVar() },
            track: { thickness: createVar() },
        },
        radio: {
            box: { width: createVar(), height: createVar() },
            dot: { width: createVar(), height: createVar() },
        },
        range: {
            fill: { thickness: createVar() },
            thumb: { width: createVar(), height: createVar() },
            track: { thickness: createVar() },
        },
        scroller: {
            bar: { thickness: createVar() },
            line: { thickness: createVar() },
        },
        segmentedInput: {
            cell: { width: createVar() },
        },
        selectGroup: {
            markBox: { width: createVar(), height: createVar() },
        },
        slideButton: {
            fill: { thickness: createVar() },
            thumb: { width: createVar(), height: createVar() },
            track: { thickness: createVar() },
        },
        splitPane: {
            grip: { thickness: createVar(), length: createVar() },
        },
        step: {
            marker: { width: createVar(), height: createVar() },
        },
        table: {
            iconSlot: { width: createVar(), height: createVar() },
            resizer: { width: createVar() },
        },
        tag: { height: createVar() },
        toggle: {
            thumb: { width: createVar(), height: createVar() },
            track: { width: createVar(), height: createVar() },
        },
    },
};

globalStyle(":root", {
    vars: { [themeStyleVars.barAngle]: "90deg" },
});

globalStyle(":focus-visible", {
    outline: `${FOCUS_RING_WIDTH}px solid ${themeVars.color.outline}`,
});

export const themeStyleBoundary = style({});

export const themeStyleEntries: Record<ThemeStyleEntry, string> = {
    accordionHeader: style({}),
    accordionPanel: style({}),
    accordionWrapper: style({}),
    breadcrumb: style({}),
    breadcrumbSeparator: style({}),
    button: style({}),
    buttonSimple: style({}),
    checkboxBox: style({}),
    checkboxMark: style({}),
    decoration: style({}),
    divider: style({}),
    drawer: style({}),
    dropdown: style({}),
    dropZone: style({}),
    grip: style({}),
    input: style({}),
    itemBase: style({}),
    itemGroup: style({}),
    itemGroupLabel: style({}),
    itemHoverFloater: style({}),
    itemSelectionFloater: style({}),
    itemStatic: style({}),
    overlay: style({}),
    body: style({}),
    pageContainer: style({}),
    panel: style({}),
    placeholder: style({}),
    progressFill: style({}),
    progressTip: style({}),
    progressTrack: style({}),
    radioBox: style({}),
    radioDot: style({}),
    rangeFill: style({}),
    rangeThumb: style({}),
    rangeTrack: style({}),
    scrollerThumb: style({}),
    scrollerTrack: style({}),
    slideButtonFill: style({}),
    slideButtonThumb: style({}),
    slideButtonTrack: style({}),
    splitPaneFrame: style({}),
    splitPaneGrip: style({}),
    splitPaneGutter: style({}),
    surface: style({}),
    tableCell: style({}),
    tableDetail: style({}),
    tableHeader: style({}),
    tabsItemBase: style({}),
    tabsItemHoverFloater: style({}),
    tabsItemSelectionFloater: style({}),
    tabsTrack: style({}),
    tag: style({}),
    toggleThumb: style({}),
    toggleTrack: style({}),
    tooltip: style({}),
};

export const themeStyleStates: Record<ThemeStyleState, string> = {
    isHovered: style({}),
    isActive: style({}),
    isSelected: style({}),
    isExpanded: style({}),
    isPressed: style({}),
    isChecked: style({}),
    isCarrying: style({}),
    isReceiving: style({}),
    isMixed: style({}),
    isVertical: style({ vars: { [themeStyleVars.barAngle]: "0deg" } }),
    isStart: style({}),
    isEnd: style({}),
    isJoinedBlockStart: style({}),
    isJoinedBlockEnd: style({}),
    isJoinedInlineStart: style({}),
    isJoinedInlineEnd: style({}),
    isReadOnly: style({}),
    isDisabled: style({}),
    hasError: style({}),
    hasHoverFloater: style({}),
    hasSelectionFloater: style({}),
    isCurrent: style({}),
    isSortable: style({}),
    isSorted: style({}),
    isPinned: style({}),
    isCarried: style({}),
    isInline: style({}),
};

export const themeStyleSelectors = {
    isActive: `&.${themeStyleStates.isActive}`,
    isHovered: `&.${themeStyleStates.isHovered}`,
    isHoveredWithFloater: `&.${themeStyleStates.isHovered}.${themeStyleStates.hasHoverFloater}`,
    isHoveredWithoutFloater: `&.${themeStyleStates.isHovered}:not(&.${themeStyleStates.hasHoverFloater})`,
    isSelected: `&.${themeStyleStates.isSelected}`,
    isSelectedWithFloater: `&.${themeStyleStates.isSelected}.${themeStyleStates.hasSelectionFloater}`,
    isSelectedWithoutFloater: `&.${themeStyleStates.isSelected}:not(&.${themeStyleStates.hasSelectionFloater})`,
    isExpanded: `&.${themeStyleStates.isExpanded}`,
    isPressed: `&.${themeStyleStates.isPressed}`,
    isChecked: `&.${themeStyleStates.isChecked}`,
    isCarrying: `&.${themeStyleStates.isCarrying}`,
    isReceiving: `&.${themeStyleStates.isReceiving}`,
    isMixed: `&.${themeStyleStates.isMixed}`,
    isReadOnly: `&.${themeStyleStates.isReadOnly}`,
    isDisabled: `&.${themeStyleStates.isDisabled}`,
    hasError: `&.${themeStyleStates.hasError}`,
    hasHoverFloater: `&.${themeStyleStates.hasHoverFloater}`,
    hasSelectionFloater: `&.${themeStyleStates.hasSelectionFloater}`,
    isCurrent: `&.${themeStyleStates.isCurrent}`,
    isSortable: `&.${themeStyleStates.isSortable}`,
    isSorted: `&.${themeStyleStates.isSorted}`,
    isPinned: `&.${themeStyleStates.isPinned}`,
    isCarried: `&.${themeStyleStates.isCarried}`,
    isInline: `&.${themeStyleStates.isInline}`,
    isInlineAtRest: `&.${themeStyleStates.isInline}:not(&.${themeStyleStates.isHovered})`,
    isCheckedWithin: `.${themeStyleStates.isChecked} &`,
    isMixedWithin: `.${themeStyleStates.isMixed} &`,
    hasErrorWithin: `.${themeStyleStates.hasError} &`,
    isVertical: `&.${themeStyleStates.isVertical}`,
    isStart: `&.${themeStyleStates.isStart}`,
    isEnd: `&.${themeStyleStates.isEnd}`,
    isJoinedBlockStart: `&.${themeStyleStates.isJoinedBlockStart}`,
    isJoinedBlockEnd: `&.${themeStyleStates.isJoinedBlockEnd}`,
    isJoinedInlineStart: `&.${themeStyleStates.isJoinedInlineStart}`,
    isJoinedInlineEnd: `&.${themeStyleStates.isJoinedInlineEnd}`,
    fieldText: ":has(> &)",
    fieldTextDisabled: `:has(> &.${themeStyleStates.isDisabled})`,
    fieldTextError: `:has(> &.${themeStyleStates.hasError})`,
    line: "&::before",
    lineActive: `&.${themeStyleStates.isActive}::before`,
} as const;
