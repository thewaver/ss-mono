import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const FRAME_MAX_WIDTH = 384;
const PICTURE_ASPECT = 1;

export const isDragging = style([themeStyleStates.isActive]);
export const isDisabled = style({});

const gutterBase = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    transition: `background-color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isDisabled}`]: {
            opacity: themeVars.disabled.opacity,
        },
    },
} as const;

export const rowGutter = style([themeStyleEntries.splitPaneGutter, { ...gutterBase, width: "100%", height: "100%" }]);

export const columnGutter = style([
    themeStyleEntries.splitPaneGutter,
    { ...gutterBase, width: "100%", height: "100%" },
]);

export const gutterGrip = style([
    themeStyleEntries.splitPaneGrip,
    {
        backgroundColor: "currentColor",
    },
]);

export const rowGrip = style([
    gutterGrip,
    {
        width: themeStyleVars.size.splitPane.grip.thickness,
        height: themeStyleVars.size.splitPane.grip.length,
    },
]);

export const columnGrip = style([
    gutterGrip,
    themeStyleStates.isVertical,
    {
        width: themeStyleVars.size.splitPane.grip.length,
        height: themeStyleVars.size.splitPane.grip.thickness,
    },
]);

export const splitPaneBox = style([
    themeStyleEntries.panel,
    {
        width: "100%",
        height: "100%",
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,
        overflow: "auto",
    },
]);

export const splitPaneFrame = style([
    themeStyleEntries.splitPaneFrame,
    {
        width: "100%",
        maxWidth: FRAME_MAX_WIDTH,
        height: 240,
        padding: themeVars.spacing.half,
    },
]);

export const compareFrame = style([
    splitPaneFrame,
    { containerType: "inline-size", height: "auto", aspectRatio: `${PICTURE_ASPECT}` },
]);

export const compareBox = style({
    position: "relative",
    width: "100%",
    height: "100%",
    borderRadius: themeVars.borderRadius.half,
    overflow: "hidden",
});

const compareImageBase = {
    position: "absolute",
    top: 0,
    width: "100cqw",
    height: "100%",
    objectFit: "cover",
} as const;

export const compareStartImage = style({ ...compareImageBase, left: 0 });

export const compareEndImage = style({ ...compareImageBase, right: 0 });
