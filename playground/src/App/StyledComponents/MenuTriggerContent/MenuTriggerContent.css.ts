import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { chevronBorders } from "../SelectContent/SelectContent.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style([themeStyleStates.isActive]);
export const isOpen = style({});
export const isDisabled = style([themeStyleStates.isDisabled]);

export const menuTriggerContent = style([
    themeStyleEntries.button,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.full,
        boxSizing: "border-box",
        height: themeStyleVars.size.button.height,
        whiteSpace: "nowrap",
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isOpen}`]: {
                filter: themeVars.hover.filter,
            },
        },
    },
]);

export const menuTriggerChevron = style({
    flexShrink: 0,
    width: 0,
    height: 0,
    ...chevronBorders,
    transition: `transform ${themeVars.animation.move}`,

    selectors: {
        [`${menuTriggerContent}.${isOpen} &`]: {
            transform: "rotate(180deg)",
        },
    },
});
