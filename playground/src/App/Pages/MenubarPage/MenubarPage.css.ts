import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const bar = style([
    themeStyleEntries.dropZone,
    {
        display: "flex",
        alignItems: "center",
        maxWidth: "100%",
        padding: themeVars.spacing.half,
    },
]);

export const wideBar = style({
    width: "100%",
});
