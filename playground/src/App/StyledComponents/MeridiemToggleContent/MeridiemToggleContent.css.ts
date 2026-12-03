import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { FIELD_DECORATION_SIZE } from "../TextFieldContent/TextFieldContent.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);

export const meridiemToggle = style([
    themeStyleEntries.decoration,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minWidth: FIELD_DECORATION_SIZE,
        height: FIELD_DECORATION_SIZE,
        fontSize: themeVars.fontSize.xSmall,
        fontWeight: 600,
        letterSpacing: 0.5,
        transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
    },
]);
