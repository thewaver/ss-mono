import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const frame = style({
    width: "100%",
    height: 240,
});

export const autoHeightFrame = style({
    width: "100%",
});

export const column = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.half,
});

export const row = style([
    themeStyleEntries.itemStatic,
    {
        padding: themeVars.spacing.full,
    },
]);

export const strip = style({
    display: "flex",
    gap: themeVars.spacing.full,
});

export const chip = style([
    themeStyleEntries.itemStatic,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexShrink: 0,
        height: 32,
        paddingInline: themeVars.spacing.double,
        fontSize: themeVars.fontSize.small,
        whiteSpace: "nowrap",
    },
]);

export const grid = style({
    display: "grid",
    gridTemplateColumns: "repeat(8, 80px)",
    gap: themeVars.spacing.full,
});

export const tile = style([
    themeStyleEntries.itemStatic,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: 80,
    },
]);

export const card = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
    padding: themeVars.spacing.double,
    color: themeVars.color.primary.contrast,
    backgroundColor: themeVars.color.primary.main,
});

export const cardTitle = style({
    margin: 0,
});

export const cardText = style({
    margin: 0,
});

export const EDGE_FADER_DOCS_MAX_WIDTH = 480;

export const docsCardFrame = style({
    width: "100%",
    maxWidth: EDGE_FADER_DOCS_MAX_WIDTH,
});
