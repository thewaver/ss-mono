import { style } from "@vanilla-extract/css";

import { BODY_FONT_SIZE, themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import {
    FIELD_BORDER,
    FIELD_DECORATION_SIZE,
    FIELD_GAP,
    FIELD_PADDING,
    FIELD_WIDTH,
} from "../TextFieldContent/TextFieldContent.css";

const CHEVRON_WIDTH_EM = 0.5;
const CHEVRON_HEIGHT_EM = 0.5;

export const SELECT_CHEVRON_WIDTH = CHEVRON_WIDTH_EM * BODY_FONT_SIZE;

export const chevronBorders = {
    borderLeft: `${CHEVRON_WIDTH_EM * 0.5}em solid transparent`,
    borderRight: `${CHEVRON_WIDTH_EM * 0.5}em solid transparent`,
    borderTop: `${CHEVRON_HEIGHT_EM}em solid currentColor`,
};

export const isEmpty = style({});
export const isValueEmpty = style([themeStyleEntries.placeholder]);
export const isFiltering = style({});
export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style({});
export const isOpen = style({});
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const selectContent = style([
    themeStyleEntries.input,
    {
        display: "flex",
        alignItems: "center",
        gap: FIELD_GAP,
        boxSizing: "border-box",
        width: FIELD_WIDTH,
        height: themeStyleVars.size.input.height,
        padding: FIELD_PADDING - FIELD_BORDER,
        textAlign: "start",
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, border-color ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isOpen}`]: {
                filter: themeVars.hover.filter,
            },
            [`&.${isActive}`]: {
                filter: themeVars.active.filter,
            },
        },
    },
]);

export const selectValue = style({
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    transition: `opacity ${themeVars.animation.fast}`,

    selectors: {
        [`${selectContent}.${isFiltering} &`]: {
            opacity: 0,
        },
    },
});

export const selectClearSpace = style({
    flexShrink: 0,
    width: FIELD_DECORATION_SIZE,
});

export const selectChevron = style({
    flexShrink: 0,
    width: 0,
    height: 0,
    ...chevronBorders,
    transition: `transform ${themeVars.animation.move}`,

    selectors: {
        [`${selectContent}.${isOpen} &`]: {
            transform: "rotate(180deg)",
        },
    },
});
