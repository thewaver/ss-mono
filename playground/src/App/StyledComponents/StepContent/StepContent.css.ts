import { style, styleVariants } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const isCurrent = style({});
export const isHovered = style({});
export const isDisabled = style({});

export const rowStep = style({
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.full,
    padding: themeVars.spacing.half,
    borderRadius: themeVars.borderRadius.half,
    fontSize: themeVars.fontSize.small,
    whiteSpace: "nowrap",
    transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isCurrent}`]: {
            fontWeight: "bold",
        },
        [`&.${isHovered}`]: {
            filter: themeVars.hover.filter,
        },
        [`&.${isDisabled}`]: {
            opacity: themeVars.disabled.opacity,
        },
    },
});

export const columnStep = style([rowStep, { width: "100%" }]);

const MARKER_WIDTH = themeStyleVars.size.step.marker.width;
const MARKER_HEIGHT = themeStyleVars.size.step.marker.height;

const markerBase = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
    width: MARKER_WIDTH,
    height: MARKER_HEIGHT,
    borderRadius: "50%",
    fontSize: themeVars.fontSize.xSmall,
    transition: `background-color ${themeVars.animation.fast}, box-shadow ${themeVars.animation.fast}`,
} as const;

export const marker = styleVariants({
    done: [
        {
            ...markerBase,
            backgroundColor: themeVars.color.success.light,
            backgroundImage: `radial-gradient(circle at 70% 30%, ${themeVars.color.success.light}, ${themeVars.color.success.dark})`,
            color: themeVars.color.success.contrast,
        },
    ],
    current: [
        {
            ...markerBase,
            backgroundColor: themeVars.color.primary.light,
            backgroundImage: `radial-gradient(circle at 70% 30%, ${themeVars.color.primary.light}, ${themeVars.color.primary.dark})`,
            color: themeVars.color.primary.contrast,
            boxShadow: `0 0 0 3px color-mix(in srgb, ${themeVars.color.primary.main} 35%, transparent)`,
        },
    ],
    failed: [
        {
            ...markerBase,
            backgroundColor: themeVars.color.error.light,
            backgroundImage: `radial-gradient(circle at 70% 30%, ${themeVars.color.error.light}, ${themeVars.color.error.dark})`,
            color: themeVars.color.error.contrast,
        },
    ],
    skipped: [
        {
            ...markerBase,
            backgroundColor: themeVars.color.alert.light,
            backgroundImage: `radial-gradient(circle at 70% 30%, ${themeVars.color.alert.light}, ${themeVars.color.alert.dark})`,
            color: themeVars.color.alert.contrast,
        },
    ],
    ahead: [
        themeStyleEntries.itemStatic,
        {
            ...markerBase,
        },
    ],
});

export const rowConnector = style([
    themeStyleEntries.divider,
    {
        width: 32,
        height: 2,
        borderBlockStartWidth: 2,
        borderBlockStartStyle: "solid",
    },
]);

export const columnConnector = style([
    themeStyleEntries.divider,
    {
        width: 2,
        height: 20,
        marginInlineStart: `calc(${themeVars.spacing.double} - 1px)`,
        borderInlineStartWidth: 2,
        borderInlineStartStyle: "solid",
    },
]);

export const columnRailConnector = style([columnConnector, { height: "auto", alignSelf: "stretch" }]);

export const stepBody = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.half,
    marginInlineStart: `calc(${themeVars.spacing.half} + ${MARKER_WIDTH} + ${themeVars.spacing.full})`,
    marginBlockEnd: themeVars.spacing.half,
    fontSize: themeVars.fontSize.small,
    opacity: 0.75,
});

export const arcCell = style([
    themeStyleEntries.itemStatic,
    {
        display: "grid",
        placeItems: "center start",
        width: "100%",
        height: "100%",
        borderRadius: 100,
    },
]);

export const arcConnector = style({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100cqw",
    height: "100cqw",
    overflow: "visible",
    pointerEvents: "none",
});

export const arcConnectorPath = style({
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeOpacity: 0.35,
    strokeLinecap: "round",
    vectorEffect: "non-scaling-stroke",
});
