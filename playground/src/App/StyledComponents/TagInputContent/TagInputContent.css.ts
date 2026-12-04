import { style } from "@vanilla-extract/css";

import { FOCUS_RING_WIDTH, themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";
import { FIELD_FONT_SIZE, fieldSurface } from "../TextFieldContent/TextFieldContent.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isFocused = style({});
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const tagInputContent = style([
    fieldSurface,
    {
        position: "absolute",
        inset: 0,
    },
]);

export const tagContent = style([
    themeStyleEntries.tag,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.half,
        height: themeStyleVars.size.tag.height,
        whiteSpace: "nowrap",
        transition: PAINTER_TRANSITION,

        selectors: {
            [`&.${isFocused}`]: {
                outline: `${FOCUS_RING_WIDTH}px solid ${themeVars.color.outline}`,
                outlineOffset: 1,
            },
        },
    },
]);

export const tagRemove = style({
    fontSize: themeVars.fontSize.xSmall,
    opacity: 0.75,
});

export const tagInputPlaceholder = style([
    themeStyleEntries.placeholder,
    {
        fontSize: FIELD_FONT_SIZE,
        pointerEvents: "none",
    },
]);
