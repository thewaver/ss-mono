import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const isChecked = style([themeStyleStates.isChecked]);
export const isHovered = style({});
export const isDisabled = style({});
export const hasError = style([themeStyleStates.hasError]);

export const radioContent = style({
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.full,
    borderRadius: themeVars.borderRadius.half,
    transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isHovered}`]: {
            filter: themeVars.hover.filter,
        },
        [`&.${isDisabled}`]: {
            filter: themeVars.disabled.filter,
            opacity: themeVars.disabled.opacity,
        },
    },
});

export const radioMarker = style([
    themeStyleEntries.radioBox,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexShrink: 0,
        width: themeStyleVars.size.radio.box.width,
        height: themeStyleVars.size.radio.box.height,
        transition: `border-color ${themeVars.animation.fast}`,
    },
]);

export const radioDot = style([
    themeStyleEntries.radioDot,
    {
        width: themeStyleVars.size.radio.dot.width,
        height: themeStyleVars.size.radio.dot.height,
        transform: "scale(0)",
        transition: `transform ${themeVars.animation.move}`,

        selectors: {
            [`${radioContent}.${isChecked} &`]: {
                transform: "scale(1)",
            },
        },
    },
]);
