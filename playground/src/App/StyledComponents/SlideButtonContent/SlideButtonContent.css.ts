import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION, PAINT_TRANSITION } from "../../Transition.css";

export const SLIDE_BUTTON_LENGTH = 280;

const TRACK_THICKNESS = themeStyleVars.size.slideButton.track.thickness;
const FILL_THICKNESS = themeStyleVars.size.slideButton.fill.thickness;
export const SLIDE_BUTTON_THUMB_LENGTH = themeStyleVars.size.slideButton.thumb.width;
const THUMB_BREADTH = themeStyleVars.size.slideButton.thumb.height;

const centeredOn = (thickness: string) => `calc((100% - ${thickness}) * 0.5)`;

export const isVertical = style([themeStyleStates.isVertical]);
export const isRightToLeft = style({});
export const isTracking = style({});
export const isFocused = style({});
export const isDisabled = style({});
export const hasError = style([themeStyleStates.hasError]);

export const slideButtonContent = style({
    position: "relative",
    height: `max(${THUMB_BREADTH}, ${TRACK_THICKNESS}, ${FILL_THICKNESS})`,
    transition: PAINTER_TRANSITION,

    selectors: {
        [`&.${isVertical}`]: {
            width: `max(${THUMB_BREADTH}, ${TRACK_THICKNESS}, ${FILL_THICKNESS})`,
        },
        [`&.${isDisabled}`]: {
            filter: themeVars.disabled.filter,
            opacity: themeVars.disabled.opacity,
        },
    },
});

export const slideButtonTrack = style([
    themeStyleEntries.slideButtonTrack,
    {
        position: "absolute",
        left: 0,
        right: 0,
        top: centeredOn(TRACK_THICKNESS),
        height: TRACK_THICKNESS,
        display: "flex",
        alignItems: "center",
        overflow: "hidden",

        selectors: {
            [`.${isVertical} &`]: {
                flexDirection: "column",
                top: 0,
                bottom: 0,
                left: centeredOn(TRACK_THICKNESS),
                right: "auto",
                width: TRACK_THICKNESS,
                height: "auto",
            },
        },
    },
]);

export const slideButtonFill = style([
    themeStyleEntries.slideButtonFill,
    {
        position: "absolute",
        left: 0,
        top: centeredOn(FILL_THICKNESS),
        height: FILL_THICKNESS,
        transition: PAINTER_TRANSITION,

        selectors: {
            [`.${isVertical} &`]: {
                top: "auto",
                bottom: 0,
                left: centeredOn(FILL_THICKNESS),
                width: FILL_THICKNESS,
            },
            [`.${isRightToLeft} &`]: {
                left: "auto",
                right: 0,
            },
            [`&.${isTracking}`]: {
                transition: PAINT_TRANSITION,
            },
        },
    },
]);

export const slideButtonHint = style({
    position: "relative",
    flex: 1,
    textAlign: "center",
    paddingInline: SLIDE_BUTTON_THUMB_LENGTH,
    whiteSpace: "nowrap",

    selectors: {
        [`.${isVertical} &`]: {
            writingMode: "vertical-rl",
            textOrientation: "upright",
            letterSpacing: "-0.25em",
        },
    },
});

export const slideButtonThumb = style([
    themeStyleEntries.slideButtonThumb,
    {
        position: "absolute",
        left: 0,
        top: centeredOn(THUMB_BREADTH),
        width: SLIDE_BUTTON_THUMB_LENGTH,
        height: THUMB_BREADTH,
        cursor: "grab",
        transition: PAINTER_TRANSITION,

        selectors: {
            [`.${isVertical} &`]: {
                top: "auto",
                bottom: 0,
                left: centeredOn(THUMB_BREADTH),
                width: THUMB_BREADTH,
                height: SLIDE_BUTTON_THUMB_LENGTH,
            },
            [`.${isRightToLeft} &`]: {
                left: "auto",
                right: 0,
            },
            [`&.${isTracking}`]: {
                transition: `${PAINT_TRANSITION}, transform ${themeVars.animation.move}`,
                cursor: "grabbing",
            },
            [`&.${isFocused}`]: {
                transform: "scale(1.1)",
            },
        },
    },
]);

export const slideButtonArrow = style({
    display: "block",
    width: "100%",
    height: "100%",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",

    selectors: {
        [`.${isVertical} &`]: {
            transform: "rotate(-90deg)",
        },
        [`.${isRightToLeft} &`]: {
            transform: "rotate(180deg)",
        },
    },
});
