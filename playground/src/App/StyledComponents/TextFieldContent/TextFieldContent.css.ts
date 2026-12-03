import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const FIELD_WIDTH = 240;
export const FIELD_BORDER = 2;

export const FIELD_PADDING = 10 + FIELD_BORDER;
export const FIELD_STEPPER_PADDING = {
    paddingBlockStart: FIELD_PADDING,
    paddingInlineEnd: 4,
    paddingBlockEnd: FIELD_PADDING,
    paddingInlineStart: FIELD_PADDING,
};
export const FIELD_GAP = 8;
export const FIELD_DECORATION_SIZE = themeStyleVars.size.buttonSimple.height;
export const FIELD_FONT_SIZE = themeVars.fontSize.medium;

export const isEmpty = style({});
export const isStretched = style({});
export const isTopAligned = style({});
export const isHovered = style([themeStyleStates.isHovered]);
export const isReadOnly = style([themeStyleStates.isReadOnly]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const fieldSurface = style([
    themeStyleEntries.input,
    {
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, border-color ${themeVars.animation.fast}`,
    },
]);

export const textFieldContent = style([
    fieldSurface,
    {
        width: FIELD_WIDTH,
        height: themeStyleVars.size.input.height,

        selectors: {
            [`&.${isStretched}`]: {
                height: "auto",
            },
        },
    },
]);

export const textFieldPlaceholder = style([
    themeStyleEntries.placeholder,
    {
        display: "flex",
        alignItems: "center",
        height: "100%",
        fontSize: FIELD_FONT_SIZE,
        opacity: 0,
        transition: `opacity ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isTopAligned}`]: {
                alignItems: "flex-start",
            },
            [`&.${isEmpty}`]: {
                opacity: 1,
            },
        },
    },
]);
