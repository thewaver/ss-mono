import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { FIELD_FONT_SIZE } from "../TextFieldContent/TextFieldContent.css";

export const isDisabled = style([themeStyleStates.isDisabled]);

export const textFieldAdornment = style([
    themeStyleEntries.decoration,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: FIELD_FONT_SIZE,
        transition: `color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
    },
]);
