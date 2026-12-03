import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isCurrent = style([themeStyleStates.isPressed]);
export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style([themeStyleStates.isActive]);
export const isDisabled = style([themeStyleStates.isDisabled]);

const cellBase = style({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minWidth: 32,
    height: 32,
    paddingInline: themeVars.spacing.half,
    transition: `color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}, background-color ${themeVars.animation.fast}`,
});

const cellText = style({
    borderRadius: themeVars.borderRadius.half,
    fontSize: themeVars.fontSize.small,
});

export const paginatorPage = style([themeStyleEntries.buttonSimple, cellBase]);

export const paginatorStep = style([themeStyleEntries.buttonSimple, cellBase]);

export const paginatorGap = style([
    cellBase,
    cellText,
    {
        opacity: 0.5,
    },
]);

export const paginatorCount = style([
    cellBase,
    cellText,
    {
        whiteSpace: "nowrap",
    },
]);

export const paginatorWedge = style({
    position: "relative",
    containerType: "inline-size",
    width: "100%",
    height: "100%",
    cursor: "pointer",

    selectors: {
        [`&.${isDisabled}`]: {
            cursor: "not-allowed",
        },
    },
});

export const paginatorWedgeCanvas = style({
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    overflow: "visible",
    pointerEvents: "none",
});

export const paginatorWedgeShape = style({
    fill: `color-mix(in srgb, currentColor 10%, transparent)`,
    stroke: "currentColor",
    strokeWidth: 1,
    strokeOpacity: 0.25,
    vectorEffect: "non-scaling-stroke",
    pointerEvents: "all",
    transition: `fill ${themeVars.animation.fast}, stroke-opacity ${themeVars.animation.fast}`,

    selectors: {
        [`.${isHovered} &`]: {
            fill: `color-mix(in srgb, ${themeVars.color.primary.main} 30%, transparent)`,
        },
        [`.${isActive} &`]: {
            filter: themeVars.active.filter,
        },
        [`.${isCurrent} &`]: {
            strokeOpacity: 0.6,
        },
        [`.${isDisabled} &`]: {
            opacity: themeVars.disabled.opacity,
            filter: themeVars.disabled.filter,
        },
    },
});

export const paginatorWedgeFill = style({
    opacity: 0,
    pointerEvents: "none",
    transition: `opacity ${themeVars.animation.fast}`,

    selectors: {
        [`.${isCurrent} &`]: {
            opacity: 1,
        },
        [`.${isDisabled} &`]: {
            opacity: 0,
        },
    },
});

export const paginatorWedgeGradientFrom = style({
    stopColor: themeVars.color.primary.dark,
});

export const paginatorWedgeGradientTo = style({
    stopColor: themeVars.color.primary.light,
});

export const paginatorWedgeLabel = style({
    display: "flex",
    position: "absolute",
    inset: 0,
    justifyContent: "center",
    alignItems: "center",
    fontSize: themeVars.fontSize.small,
    textAlign: "center",
    pointerEvents: "none",
    transition: `color ${themeVars.animation.fast}`,

    selectors: {
        [`.${isCurrent} &`]: {
            color: themeVars.color.primary.contrast,
        },
        [`.${isDisabled} &`]: {
            opacity: themeVars.disabled.opacity,
        },
    },
});

export const paginatorDemo = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
    width: "100%",
    minWidth: 0,
});

export const paginatorPanel = style([
    themeStyleEntries.panel,
    {
        display: "flex",
        flexDirection: "column",
        gap: themeVars.spacing.half,
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,
    },
]);

export const paginatorPanelSummary = style({
    fontFamily: "monospace",
    fontSize: themeVars.fontSize.xSmall,
    opacity: 0.75,
});

export const paginatorPanelRow = style([
    themeStyleEntries.divider,
    {
        display: "flex",
        justifyContent: "space-between",
        gap: themeVars.spacing.full,
        paddingBlock: themeVars.spacing.half,
        borderBlockEndWidth: 1,
        borderBlockEndStyle: "solid",

        selectors: {
            "&:last-child": {
                borderBlockEnd: "none",
            },
        },
    },
]);

export const paginatorPanelIndex = style({
    color: themeVars.color.primary.main,
    fontFamily: "monospace",
});
