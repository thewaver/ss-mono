import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const frame = style([
    themeStyleEntries.panel,
    {
        height: 160,
        borderRadius: themeVars.borderRadius.full,
    },
]);

export const frameBody = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    fontSize: themeVars.fontSize.small,
    opacity: 0.6,
});

export const controlRow = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: themeVars.spacing.double,
});

export const panel = style([
    themeStyleEntries.panel,
    {
        height: 180,
        borderRadius: themeVars.borderRadius.full,
    },
]);

export const panelBody = style({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: themeVars.spacing.full,
    height: "100%",
    padding: themeVars.spacing.double,
    boxSizing: "border-box",
});

export const stage = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
});

export const followStage = style({
    position: "relative",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: themeVars.spacing.double,
    padding: themeVars.spacing.double,
});

export const followSlot = style({
    display: "flex",
});

export const followBox = style({
    position: "absolute",
    pointerEvents: "none",
    transitionProperty: "left, top, width, height",
});
