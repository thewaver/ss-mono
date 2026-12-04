import { style, styleVariants } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION, PAINT_TRANSITION } from "../../Transition.css";

export const RANGE_LENGTH = 240;

export const RANGE_THUMB_LENGTH = themeStyleVars.size.range.thumb.width;
const THUMB_BREADTH = themeStyleVars.size.range.thumb.height;

export const isFocused = style({});
export const isDisabled = style({});
export const hasError = style([themeStyleStates.hasError]);
export const isStart = style([themeStyleStates.isStart]);
export const isEnd = style([themeStyleStates.isEnd]);

export const rangeContent = style({
    display: "grid",
    transition: PAINTER_TRANSITION,

    selectors: {
        [`&.${isDisabled}`]: {
            filter: themeVars.disabled.filter,
            opacity: themeVars.disabled.opacity,
        },
    },
});

export const rangeContentVariants = styleVariants({
    horizontal: {
        alignItems: "center",
        justifyItems: "start",
        minHeight: RANGE_THUMB_LENGTH,
    },
    vertical: {
        alignItems: "end",
        justifyItems: "center",
        width: "fit-content",
        minWidth: RANGE_THUMB_LENGTH,
    },
});

const rangePart = {
    position: "relative",
    gridArea: "1 / 1",
} as const;

export const rangeTrack = style([themeStyleEntries.rangeTrack, rangePart]);

export const rangeTrackVariants = styleVariants({
    horizontal: {
        justifySelf: "stretch",
        height: themeStyleVars.size.range.track.thickness,
    },
    vertical: [
        themeStyleStates.isVertical,
        {
            alignSelf: "stretch",
            width: themeStyleVars.size.range.track.thickness,
        },
    ],
});

export const rangeFill = style([themeStyleEntries.rangeFill, rangePart, { boxSizing: "content-box" }]);

export const rangeFillVariants = styleVariants({
    horizontal: {
        height: themeStyleVars.size.range.fill.thickness,
    },
    vertical: [
        themeStyleStates.isVertical,
        {
            width: themeStyleVars.size.range.fill.thickness,
        },
    ],
});

export const rangeThumb = style([
    themeStyleEntries.rangeThumb,
    rangePart,
    {
        width: RANGE_THUMB_LENGTH,
        height: THUMB_BREADTH,
        transition: `${PAINT_TRANSITION}, scale ${themeVars.animation.move}`,

        selectors: {
            [`&.${isFocused}`]: {
                scale: "1.2",
            },
        },
    },
]);

export const rangeThumbVariants = styleVariants({
    horizontal: {},
    vertical: [
        themeStyleStates.isVertical,
        {
            width: THUMB_BREADTH,
            height: RANGE_THUMB_LENGTH,
        },
    ],
});
