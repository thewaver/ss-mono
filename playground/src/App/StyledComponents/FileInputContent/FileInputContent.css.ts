import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const FIELD_WIDTH = 200;

export const isHovered = style([themeStyleStates.isHovered]);
export const isEmpty = style([themeStyleEntries.placeholder]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const fileInputContent = style([
    themeStyleEntries.input,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.full,
        boxSizing: "border-box",
        width: FIELD_WIDTH,
        height: themeStyleVars.size.input.height,
        padding: themeVars.spacing.full,
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, border-color ${themeVars.animation.fast}`,
    },
]);

export const fileInputPrompt = style({
    flexShrink: 0,
});

export const fileInputNames = style({
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",

    selectors: {
        [`&.${isEmpty}`]: {
            fontStyle: "italic",
        },
    },
});
