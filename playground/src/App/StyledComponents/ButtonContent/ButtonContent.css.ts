import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style([themeStyleStates.isActive]);
export const isPressed = style([themeStyleStates.isPressed]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const buttonContent = style([
    themeStyleEntries.button,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: themeStyleVars.size.button.height,
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, box-shadow ${themeVars.animation.fast}`,
    },
]);
