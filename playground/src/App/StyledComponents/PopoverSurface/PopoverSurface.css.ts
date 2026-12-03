import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

const SURFACE_PADDING = 5;
const SURFACE_BORDER = 2;

export const POPOVER_SURFACE_INSET = SURFACE_PADDING + SURFACE_BORDER;

export const isVisible = style({});
export const isFlipped = style({});

export const popoverSurfaceEmpty = style([
    themeStyleEntries.placeholder,
    {
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.medium,
        whiteSpace: "nowrap",
    },
]);

export const popoverSurface = style([
    themeStyleEntries.dropdown,
    {
        boxSizing: "border-box",
        width: "100%",
        maxHeight: 240,
        overflowY: "auto",
        padding: SURFACE_PADDING,
        scrollPadding: SURFACE_PADDING,
        opacity: 0,
        transform: "translateY(-4px)",

        selectors: {
            [`&.${isFlipped}`]: {
                transform: "translateY(4px)",
            },
            [`&.${isVisible}`]: {
                opacity: 1,
                transform: "translateY(0)",
            },
        },
    },
]);
