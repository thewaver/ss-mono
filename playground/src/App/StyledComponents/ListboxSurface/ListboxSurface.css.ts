import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const listboxSurface = style([
    themeStyleEntries.dropdown,
    {
        boxSizing: "border-box",
        width: 240,
        maxHeight: 240,
        overflowY: "auto",
        padding: themeVars.spacing.half,
    },
]);

export const listboxSurfaceWide = style({
    width: "auto",
    maxWidth: "100%",
});
