import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style([themeStyleStates.isActive]);
export const isPressed = style([themeStyleStates.isPressed]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const controlButtonBase = style([
    themeStyleEntries.buttonSimple,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        transition: `color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, background-color ${themeVars.animation.fast}`,
    },
]);

export const controlButton = style([
    controlButtonBase,
    {
        minWidth: themeStyleVars.size.buttonSimple.minWidth,
        height: themeStyleVars.size.buttonSimple.height,
        paddingInline: themeVars.spacing.full,
        whiteSpace: "nowrap",
    },
]);

export const controlButtonGlyph = style({
    paddingInline: 0,
    aspectRatio: "1",
});
