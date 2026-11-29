import { style } from "@vanilla-extract/css";

export const pathwaysWindow = style({
    position: "relative",
    width: "100%",
    height: "100%",
    overflow: "hidden",
});

export const pathwaysRoot = style({
    position: "relative",
    transformOrigin: "0 0",
});

export const pathwaysConnectors = style({
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    overflow: "visible",
});

export const pathwaysList = style({
    listStyle: "none",
    margin: 0,
    padding: 0,
});

export const pathwaysItem = style({
    position: "absolute",
});

export const pathwaysNode = style({
    width: "100%",
    height: "100%",
    selectors: {
        "&:focus:not(:focus-visible)": {
            outline: "0 none",
        },
    },
});
