import { style } from "@vanilla-extract/css";

import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";
import { FIELD_FONT_SIZE } from "../TextFieldContent/TextFieldContent.css";

export const isDisabled = style([themeStyleStates.isDisabled]);

export const textFieldAdornment = style([
    themeStyleEntries.decoration,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: FIELD_FONT_SIZE,
        transition: PAINTER_TRANSITION,
    },
]);
