import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";
import {
    FIELD_BORDER,
    FIELD_FONT_SIZE,
    FIELD_GAP,
    FIELD_PADDING,
    FIELD_WIDTH,
} from "../TextFieldContent/TextFieldContent.css";

export const isHinted = style([themeStyleStates.isHovered]);
export const isDisabled = style({});

export const inlineEditContent = style([
    themeStyleEntries.input,
    themeStyleStates.isInline,
    {
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: FIELD_GAP,
        width: FIELD_WIDTH,
        height: themeStyleVars.size.input.height,
        paddingInline: FIELD_PADDING - FIELD_BORDER,
        fontSize: FIELD_FONT_SIZE,
        textAlign: "start",
        cursor: "text",
        transition: PAINTER_TRANSITION,

        selectors: {
            [`&.${isDisabled}`]: {
                cursor: "not-allowed",
                opacity: themeVars.disabled.opacity,
            },
        },
    },
]);

export const inlineEditText = style({
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
});

export const inlineEditGlyph = style({
    flexShrink: 0,
    opacity: 0,
    transition: PAINTER_TRANSITION,

    selectors: {
        [`.${isHinted} &`]: {
            opacity: 0.75,
        },
    },
});
