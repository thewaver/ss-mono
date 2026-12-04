import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

export const TICK_SIZE_RATIO = 0.75;

export const TICK_FONT_SIZE = `${TICK_SIZE_RATIO * 100}cqh`;

export const isChecked = style([themeStyleStates.isChecked]);
export const isMixed = style([themeStyleStates.isMixed]);
export const isHovered = style({});
export const isDisabled = style({});
export const hasError = style([themeStyleStates.hasError]);

export const checkboxContent = style({
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.full,
    transition: PAINTER_TRANSITION,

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

export const checkboxBox = style([
    themeStyleEntries.checkboxBox,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexShrink: 0,
        containerType: "size",
        width: themeStyleVars.size.checkbox.box.width,
        height: themeStyleVars.size.checkbox.box.height,
        transition: PAINTER_TRANSITION,
    },
]);

export const checkboxMark = style([
    themeStyleEntries.checkboxMark,
    {
        fontSize: TICK_FONT_SIZE,
        transform: "scale(0)",
        transition: PAINTER_TRANSITION,

        selectors: {
            [`${checkboxContent}.${isChecked} &, ${checkboxContent}.${isMixed} &`]: {
                transform: "scale(1)",
            },
        },
    },
]);
