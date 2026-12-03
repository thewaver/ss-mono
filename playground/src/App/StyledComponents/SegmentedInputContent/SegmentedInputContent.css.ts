import { style } from "@vanilla-extract/css";

import { FOCUS_RING_WIDTH, themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { FIELD_FONT_SIZE, fieldSurface } from "../TextFieldContent/TextFieldContent.css";

export const hasCaret = style({});
export const isSelected = style([themeStyleEntries.itemBase, themeStyleStates.isSelected]);

export const segmentedInputCell = style([
    fieldSurface,
    {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: themeStyleVars.size.segmentedInput.cell.width,
        height: themeStyleVars.size.input.height,
        fontSize: FIELD_FONT_SIZE,
        fontVariantNumeric: "tabular-nums",

        selectors: {
            [`&.${hasCaret}`]: {
                outline: `${FOCUS_RING_WIDTH}px solid ${themeVars.color.outline}`,
            },
        },
    },
]);
