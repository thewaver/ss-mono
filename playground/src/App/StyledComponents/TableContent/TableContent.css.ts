import { style, styleVariants } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const ICON_SLOT_WIDTH = themeStyleVars.size.table.iconSlot.width;
const ICON_SLOT_HEIGHT = themeStyleVars.size.table.iconSlot.height;
const RESIZER_WIDTH = themeStyleVars.size.table.resizer.width;

export const isSortable = style([themeStyleStates.isSortable]);
export const isResizable = style({});
export const isSorted = style([themeStyleStates.isSorted]);
export const isHovered = style([themeStyleStates.isHovered]);
export const isSelected = style([themeStyleStates.isSelected]);
export const isResizing = style({});
export const isDisabled = style({});
export const isPinnedStart = style([themeStyleStates.isPinned]);
export const isPinnedEnd = style([themeStyleStates.isPinned]);
export const isExpanded = style({});

export const alignVariants = styleVariants({
    start: { justifyContent: "flex-start", textAlign: "left" },
    end: { justifyContent: "flex-end", textAlign: "right" },
});

export const tableHeaderContent = style([
    themeStyleEntries.tableHeader,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.half,
        height: "100%",
        padding: themeVars.spacing.half,
        fontSize: themeVars.fontSize.small,
        fontWeight: 700,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        borderBottomWidth: 2,
        borderBottomStyle: "solid",
        transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isSortable}`]: {
                cursor: "pointer",
            },
            [`&.${isResizable}`]: {
                paddingInlineEnd: RESIZER_WIDTH,
            },
            [`&.${isPinnedStart}`]: {
                borderInlineEndWidth: 1,
                borderInlineEndStyle: "solid",
            },
            [`&.${isPinnedEnd}`]: {
                borderInlineStartWidth: 1,
                borderInlineStartStyle: "solid",
            },
            [`&.${isDisabled}`]: {
                filter: themeVars.disabled.filter,
                opacity: themeVars.disabled.opacity,
            },
        },
    },
]);

export const tableText = style({
    minWidth: 0,
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
});

const headerControl = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: ICON_SLOT_WIDTH,
    height: ICON_SLOT_HEIGHT,
} as const;

export const tableHeaderText = style([
    tableText,
    {
        flex: 1,
    },
]);

export const tableSortMarker = style({
    ...headerControl,
    fontSize: themeVars.fontSize.xSmall,
    opacity: 0.5,

    selectors: {
        [`${tableHeaderContent}.${isSorted} &`]: {
            opacity: 1,
        },
    },
});

export const tableCellContent = style([
    themeStyleEntries.tableCell,
    {
        display: "flex",
        alignItems: "center",
        height: "100%",
        padding: themeVars.spacing.half,
        fontSize: themeVars.fontSize.small,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        borderBottomWidth: 1,
        borderBottomStyle: "solid",
        transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isExpanded}`]: {
                borderBottomColor: "transparent",
            },
            [`&.${isPinnedStart}`]: {
                borderInlineEndWidth: 1,
                borderInlineEndStyle: "solid",
            },
            [`&.${isPinnedEnd}`]: {
                borderInlineStartWidth: 1,
                borderInlineStartStyle: "solid",
            },
            [`&.${isDisabled}`]: {
                filter: themeVars.disabled.filter,
                opacity: themeVars.disabled.opacity,
            },
        },
    },
]);

export const tableCellLeading = style({
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    width: ICON_SLOT_WIDTH,
    height: ICON_SLOT_HEIGHT,
    marginInlineEnd: themeVars.spacing.half,
});

export const tableRowExpander = style({
    ...headerControl,
    display: "inline-flex",
    verticalAlign: "middle",
    fontSize: themeVars.fontSize.xSmall,
    opacity: 0.6,

    selectors: {
        "&:hover": {
            opacity: 1,
        },
    },
});

export const tableDetailContent = style([
    themeStyleEntries.tableDetail,
    {
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,
        lineHeight: 1.5,
        borderBottomWidth: 1,
        borderBottomStyle: "solid",

        selectors: {
            [`&.${isDisabled}`]: {
                filter: themeVars.disabled.filter,
                opacity: themeVars.disabled.opacity,
            },
        },
    },
]);

export const tableResizerHandle = style([
    themeStyleEntries.grip,
    {
        width: "100%",
        height: "100%",
        borderRight: "2px solid currentColor",
        transition: `border-color ${themeVars.animation.fast}`,

        selectors: {
            [`&:hover, &.${isResizing}`]: {
                borderRightColor: themeVars.color.primary.main,
            },
        },
    },
]);

export const tableMarker = style({
    width: 2,
    height: "100%",
    backgroundColor: themeVars.color.primary.main,
});

export const tableReorderGrip = style({
    ...headerControl,
    opacity: 0.4,
    cursor: "grab",
    selectors: {
        "&:hover": {
            opacity: 1,
        },
    },
});
