import { style, styleVariants } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style([themeStyleStates.isActive]);
export const isDisabled = style([themeStyleStates.isDisabled]);

const GLYPH_SIZE = 8;

export const scrollerButtonGlyph = style({
    display: "block",
    flexShrink: 0,
    width: GLYPH_SIZE,
    height: GLYPH_SIZE,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
});

export const scrollerButtonGlyphVariants = {
    x: styleVariants({
        previous: {
            selectors: {
                "&:dir(rtl)": { transform: "rotate(180deg)" },
            },
        },
        next: {
            transform: "rotate(180deg)",

            selectors: {
                "&:dir(rtl)": { transform: "none" },
            },
        },
    }),
    y: styleVariants({
        previous: { transform: "rotate(90deg)" },
        next: { transform: "rotate(270deg)" },
    }),
};

export const scrollerButton = style([
    themeStyleEntries.buttonSimple,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: themeStyleVars.size.buttonSimple.height,
        height: themeStyleVars.size.buttonSimple.height,
        transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
    },
]);
