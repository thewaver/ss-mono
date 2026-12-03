import { createVar, keyframes, style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const fadeDurationVar = createVar();

const fadeIn = keyframes({
    "0%": { opacity: 0 },
    "100%": { opacity: 1 },
});

const fadeOut = keyframes({
    "0%": { opacity: 1 },
    "100%": { opacity: 0 },
});

export const isEntering = style({
    animation: `${fadeIn} ${fadeDurationVar} ease-out`,
});

export const isLeaving = style({
    animation: `${fadeOut} ${fadeDurationVar} ease-in forwards`,
});

export const stack = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
    alignItems: "flex-start",
});

export const controls = style({
    display: "flex",
    gap: themeVars.spacing.half,
    flexWrap: "wrap",
});

export const digit = style({
    display: "grid",
    placeItems: "center",
    width: "100%",
    height: "100%",
    fontFamily: "monospace",
    fontSize: themeVars.fontSize.xLarge,
});

export const slotTile = style([themeStyleEntries.input, digit]);

export const fixed = style({
    fontFamily: "monospace",
    fontSize: themeVars.fontSize.xLarge,
});

export const flapTile = style([
    themeStyleEntries.input,
    {
        "position": "relative",
        "display": "grid",
        "placeItems": "center",
        "width": "100%",
        "height": "100%",
        "fontFamily": "monospace",
        "fontSize": themeVars.fontSize.xLarge,
        "::after": {
            content: "''",
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: 2,
            transform: "translateY(-50%)",
            backgroundColor: "color-mix(in srgb, currentColor 10%, transparent)",
        },
    },
]);

export const line = style({
    display: "flex",
});

export const numbersLine = style([themeStyleEntries.input, line]);
