import type { GlobalStyleRule } from "@vanilla-extract/css";

import type { ColorFamily } from "../Theme.types";

import type { themeStyleVars } from "./ThemeStyle.css";

export type ThemeStyleEntry =
    | "accordionHeader"
    | "accordionPanel"
    | "accordionWrapper"
    | "breadcrumb"
    | "breadcrumbSeparator"
    | "button"
    | "buttonSimple"
    | "checkboxBox"
    | "checkboxMark"
    | "decoration"
    | "divider"
    | "drawer"
    | "dropdown"
    | "dropZone"
    | "grip"
    | "input"
    | "itemBase"
    | "itemGroup"
    | "itemGroupLabel"
    | "itemHoverFloater"
    | "itemSelectionFloater"
    | "itemStatic"
    | "overlay"
    | "body"
    | "pageContainer"
    | "panel"
    | "placeholder"
    | "progressFill"
    | "progressTip"
    | "progressTrack"
    | "radioBox"
    | "radioDot"
    | "rangeFill"
    | "rangeThumb"
    | "rangeTrack"
    | "scrollerThumb"
    | "scrollerTrack"
    | "slideButtonFill"
    | "slideButtonThumb"
    | "slideButtonTrack"
    | "splitPaneFrame"
    | "splitPaneGrip"
    | "splitPaneGutter"
    | "surface"
    | "tableCell"
    | "tableDetail"
    | "tableHeader"
    | "tabsItemBase"
    | "tabsItemHoverFloater"
    | "tabsItemSelectionFloater"
    | "tabsTrack"
    | "tag"
    | "toggleThumb"
    | "toggleTrack"
    | "tooltip";

export type ThemeStyleState =
    | "isHovered"
    | "isActive"
    | "isSelected"
    | "isExpanded"
    | "isPressed"
    | "isChecked"
    | "isCarrying"
    | "isReceiving"
    | "isMixed"
    | "isVertical"
    | "isStart"
    | "isEnd"
    | "isJoinedBlockStart"
    | "isJoinedBlockEnd"
    | "isJoinedInlineStart"
    | "isJoinedInlineEnd"
    | "isReadOnly"
    | "isDisabled"
    | "hasError"
    | "hasHoverFloater"
    | "hasSelectionFloater"
    | "isCurrent"
    | "isSortable"
    | "isSorted"
    | "isPinned"
    | "isCarried"
    | "isInline";

export type ThemeStyleRule = GlobalStyleRule & {
    selectors?: Record<string, GlobalStyleRule>;
};

export type ThemeStyleRules = Record<ThemeStyleEntry, ThemeStyleRule>;

export type ThemeStyleBaseEntry = Extract<
    ThemeStyleEntry,
    | "accordionPanel"
    | "breadcrumb"
    | "breadcrumbSeparator"
    | "button"
    | "buttonSimple"
    | "checkboxMark"
    | "divider"
    | "dropZone"
    | "grip"
    | "itemGroup"
    | "itemGroupLabel"
    | "overlay"
    | "placeholder"
    | "progressTip"
    | "scrollerThumb"
    | "scrollerTrack"
    | "slideButtonTrack"
    | "splitPaneGrip"
    | "splitPaneGutter"
    | "tableCell"
    | "tableDetail"
    | "tableHeader"
    | "tag"
>;

export type ThemeStyleBasePartEntry = "input" | "itemStatic" | "tabsItemBase";

export type ThemeStyleBaseRules = Record<ThemeStyleBaseEntry | ThemeStyleBasePartEntry, ThemeStyleRule>;

export type ThemeStyleOwnRules = Omit<ThemeStyleRules, ThemeStyleBaseEntry> &
    Partial<Pick<ThemeStyleRules, ThemeStyleBaseEntry>>;

export type ThemeStyleColorFamily = {
    [k in keyof ColorFamily]: string;
};

export type ThemeStyleLevelValues = { l0: string; l1?: string; l2?: string };

export type ThemeStyleLevelFamilies = Record<"level0" | "level1" | "level2", ThemeStyleColorFamily>;

type ThemeStyleSizeVars = typeof themeStyleVars.size;

type ThemeStyleSizeValues<T> = { [K in keyof T]: T[K] extends string ? string | number : ThemeStyleSizeValues<T[K]> };

type ThemeStyleNumericSizes = {
    input: { height: number };
    range: { thumb: { width: number } };
    slideButton: { thumb: { width: number } };
};

export type ThemeStyleSizes = ThemeStyleSizeValues<ThemeStyleSizeVars> & ThemeStyleNumericSizes;
