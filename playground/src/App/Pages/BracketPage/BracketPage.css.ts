import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

const panel = (from: string, to: string) => `linear-gradient(135deg, ${from}, ${to})`;

export const CONNECTOR_FROM_COLOR = themeVars.color.primary.dark;
export const CONNECTOR_TO_COLOR = themeVars.color.primary.light;
export const ROUTE_FROM_COLOR = themeVars.color.secondary.dark;
export const ROUTE_TO_COLOR = themeVars.color.secondary.light;

export const board = style({
    color: themeVars.color.primary.dark,
});

export const node = style([
    themeStyleEntries.itemStatic,
    {
        display: "grid",
        placeItems: "center",
        width: "100%",
        height: "100%",
        padding: `0 ${themeVars.spacing.half}`,
        border: `2px solid ${themeVars.color.primary.main}`,
        borderRadius: themeVars.borderRadius.half,
        fontSize: themeVars.fontSize.xSmall,
        textAlign: "center",
        cursor: "pointer",
    },
]);

export const nodeOnRoute = style({
    boxShadow: `0 0 0 2px ${themeVars.color.secondary.main}`,
});

export const layerHeader = style({
    backgroundColor: themeVars.color.primary.contrast,
    color: themeVars.color.primary.main,
    position: "relative",
    zIndex: 1,
    display: "grid",
    placeItems: "center",
    width: "100%",
    height: "100%",
    borderRadius: themeVars.borderRadius.half,
    fontSize: themeVars.fontSize.xSmall,
    textAlign: "center",
});

export const nodeRoot = style({
    backgroundImage: panel(themeVars.color.secondary.dark, themeVars.color.secondary.light),
    color: themeVars.color.secondary.contrast,
});

export const nodeDisabled = style({
    opacity: themeVars.disabled.opacity,
    filter: themeVars.disabled.filter,
    cursor: "not-allowed",
});

export const familyStage = style({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: themeVars.spacing.full,
    width: "100%",
});

export const familyControls = style({
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: themeVars.spacing.half,
});

export const familyFrame = style({
    position: "relative",
    overflow: "hidden",
});

export const layerHeaderCurrent = style({
    backgroundColor: themeVars.color.primary.main,
    color: themeVars.color.primary.contrast,
    fontWeight: "bold",
});
