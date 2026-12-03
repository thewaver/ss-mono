import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { FIELD_DECORATION_SIZE } from "../TextFieldContent/TextFieldContent.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);

export const textFieldButtonContent = style([
    themeStyleEntries.decoration,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: FIELD_DECORATION_SIZE,
        paddingInline: themeVars.spacing.full,
        fontSize: themeVars.fontSize.xSmall,
        textTransform: "uppercase",
        transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
    },
]);
