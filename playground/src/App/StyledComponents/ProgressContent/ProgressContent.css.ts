import { keyframes, style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const PROGRESS_LENGTH = 160;

export const isIndeterminate = style({});
export const hasError = style([themeStyleStates.hasError]);
export const isVertical = style([themeStyleStates.isVertical]);

const sweep = keyframes({
    "0%": { transform: "translateX(-100%)" },
    "100%": { transform: "translateX(300%)" },
});

const sweepFromRight = keyframes({
    "0%": { transform: "translateX(100%)" },
    "100%": { transform: "translateX(-300%)" },
});

const sweepUp = keyframes({
    "0%": { transform: "translateY(100%)" },
    "100%": { transform: "translateY(-300%)" },
});

export const progressTrack = style([
    themeStyleEntries.progressTrack,
    {
        position: "relative",
        transition: `border-color ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isIndeterminate}`]: {
                overflow: "hidden",
            },
            [`&:not(.${isVertical})`]: {
                width: "100%",
                height: themeStyleVars.size.progress.track.thickness,
            },
            [`&.${isVertical}`]: {
                width: themeStyleVars.size.progress.track.thickness,
                height: PROGRESS_LENGTH,
            },
        },
    },
]);

export const progressFill = style([
    themeStyleEntries.progressFill,
    {
        position: "absolute",
        top: 0,
        bottom: 0,
        insetInlineStart: 0,
        transition: `width ${themeVars.animation.move}`,

        selectors: {
            [`${progressTrack}.${isIndeterminate} &`]: {
                width: "33%",
                animation: `${sweep} 1.2s linear infinite`,
                transition: "none",
            },
            [`${progressTrack}.${isIndeterminate} &:dir(rtl):not(.${isVertical})`]: {
                animationName: sweepFromRight,
            },
            [`&.${isVertical}`]: {
                top: "auto",
                left: 0,
                right: 0,
                transition: `height ${themeVars.animation.move}`,
            },
            [`${progressTrack}.${isIndeterminate} &.${isVertical}`]: {
                width: "auto",
                height: "33%",
                animationName: sweepUp,
            },
        },
    },
]);

export const progressBar = style({
    position: "relative",
});

export const progressTipAnchor = style({
    position: "absolute",
    top: 0,
    bottom: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 0,
    pointerEvents: "none",
    transition: `inset-inline-start ${themeVars.animation.move}`,

    selectors: {
        [`&.${isVertical}`]: {
            top: "auto",
            left: 0,
            right: 0,
            width: "auto",
            height: 0,
            transition: `bottom ${themeVars.animation.move}`,
        },
    },
});

export const progressTip = style([
    themeStyleEntries.progressTip,
    {
        flexShrink: 0,
        height: themeStyleVars.size.progress.tip.thickness,
        aspectRatio: "1",

        selectors: {
            [`&.${isVertical}`]: {
                width: themeStyleVars.size.progress.tip.thickness,
                height: "auto",
            },
        },
    },
]);

export const progressReadout = style({
    fontSize: themeVars.fontSize.xSmall,
    fontVariantNumeric: "tabular-nums",
    opacity: 0.75,
});

export const progressRow = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.half,
    width: "100%",
    minWidth: 200,

    selectors: {
        [`&.${isVertical}`]: {
            flexDirection: "row",
            alignItems: "flex-end",
            width: "auto",
            minWidth: 0,
        },
    },
});
