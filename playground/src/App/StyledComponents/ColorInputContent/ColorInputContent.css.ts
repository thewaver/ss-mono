import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const SWATCH_RING_COLOR = "#888888";

export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const colorInputContent = style([
    themeStyleEntries.input,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.full,
        padding: themeVars.spacing.full,
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, border-color ${themeVars.animation.fast}`,
    },
]);

export const colorInputSwatch = style({
    width: themeStyleVars.size.colorInput.swatch.width,
    height: themeStyleVars.size.colorInput.swatch.height,
    borderRadius: themeVars.borderRadius.half,
    boxShadow: `inset 0 0 0 1px ${SWATCH_RING_COLOR}`,
});

export const colorInputValue = style({
    fontSize: themeVars.fontSize.small,
    fontVariantNumeric: "tabular-nums",
    textTransform: "uppercase",
});
