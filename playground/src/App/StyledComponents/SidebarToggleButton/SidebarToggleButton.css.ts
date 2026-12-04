import { style } from "@vanilla-extract/css";

import { layoutVars } from "../../Layout.css";
import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleLayer, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);

export const sidebarToggle = style([
    themeStyleEntries.decoration,
    {
        "display": "flex",
        "alignItems": "center",
        "justifyContent": "center",
        "pointerEvents": "all",
        "width": layoutVars.iconButtonSize,
        "height": layoutVars.iconButtonSize,
        "padding": 0,
        "@layer": { [themeStyleLayer]: { border: "none" } },
        "font": "inherit",
        "fontSize": themeVars.fontSize.large,
        "cursor": "pointer",
        "transition": PAINTER_TRANSITION,

        "selectors": {
            [`&.${isDisabled}`]: {
                cursor: "default",
            },
        },
    },
]);
