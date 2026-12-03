import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const CELL_WIDTH = themeStyleVars.size.calendar.cell.width;
const CELL_HEIGHT = themeStyleVars.size.calendar.cell.height;

export const isSelected = style([themeStyleStates.isSelected]);
export const isToday = style({});
export const isOutsideMonth = style({});
export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const isInRange = style({});
export const isRangeStart = style({});
export const isRangeEnd = style({});
export const isWide = style({});

const calendarDayBase = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    fontSize: themeVars.fontSize.small,
    fontVariantNumeric: "tabular-nums",
    transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isWide}`]: {
            width: themeStyleVars.size.calendar.wideCell.width,
        },
        [`&.${isOutsideMonth}:not(.${isDisabled})`]: {
            opacity: 0.5,
        },
        [`&.${isToday}`]: {
            textDecoration: "underline",
            textUnderlineOffset: themeVars.spacing.half,
        },
        [`&.${isInRange}:not(.${isRangeStart})`]: {
            borderStartStartRadius: 0,
            borderEndStartRadius: 0,
        },
        [`&.${isInRange}:not(.${isRangeEnd})`]: {
            borderStartEndRadius: 0,
            borderEndEndRadius: 0,
        },
    },
});

export const calendarDay = style([themeStyleEntries.itemBase, calendarDayBase]);

export const calendarWeekday = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    fontSize: themeVars.fontSize.xSmall,
    textTransform: "uppercase",
    opacity: 0.75,
});

export const calendarTitle = style([
    themeStyleEntries.decoration,
    {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: themeStyleVars.size.input.height,
        paddingInline: themeVars.spacing.full,
        borderRadius: themeVars.borderRadius.half,
        fontSize: themeVars.fontSize.small,
        fontWeight: "bold",
        whiteSpace: "nowrap",
        transition: `color ${themeVars.animation.fast}, background-color ${themeVars.animation.fast}`,
    },
]);

export const calendarHeader = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: themeVars.spacing.half,
    width: "100%",
    paddingBottom: themeVars.spacing.half,
    fontSize: themeVars.fontSize.small,
});

export const calendarFrame = style([
    themeStyleEntries.dropdown,
    {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "fit-content",
        padding: themeVars.spacing.full,
    },
]);

export const calendarCaptionFields = style({
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.half,
});
