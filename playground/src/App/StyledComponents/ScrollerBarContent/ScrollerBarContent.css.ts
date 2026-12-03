import { style, styleVariants } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const SCROLLER_BAR_THICKNESS = themeStyleVars.size.scroller.bar.thickness;
const SCROLLER_BAR_LINE = themeStyleVars.size.scroller.line.thickness;

export const isHidden = style({});
export const isDragging = style([themeStyleStates.isActive]);

export const scrollerBar = style({
    display: "flex",
    flexGrow: 1,
    justifyContent: "center",
    transition: `opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isHidden}`]: {
            opacity: 0,
        },
    },
});

export const scrollerBarVariants = styleVariants({
    x: {
        flexDirection: "row",
        height: SCROLLER_BAR_THICKNESS,
    },
    y: {
        flexDirection: "column",
        width: SCROLLER_BAR_THICKNESS,
    },
});

export const scrollerBarTrack = style([
    themeStyleEntries.scrollerTrack,
    {
        position: "relative",
        flexGrow: 1,

        selectors: {
            "&::before": {
                content: '""',
                position: "absolute",
                borderRadius: SCROLLER_BAR_LINE,
            },
        },
    },
]);

export const scrollerBarTrackVariants = styleVariants({
    x: {
        selectors: {
            "&::before": {
                left: 0,
                right: 0,
                top: "50%",
                height: SCROLLER_BAR_LINE,
                transform: "translateY(-50%)",
            },
        },
    },
    y: {
        selectors: {
            "&::before": {
                top: 0,
                bottom: 0,
                left: "50%",
                width: SCROLLER_BAR_LINE,
                transform: "translateX(-50%)",
            },
        },
    },
});

export const scrollerBarThumb = style([
    themeStyleEntries.scrollerThumb,
    {
        position: "absolute",

        selectors: {
            "&::before": {
                content: '""',
                position: "absolute",
                borderRadius: SCROLLER_BAR_LINE,
            },
        },
    },
]);

export const scrollerBarThumbVariants = styleVariants({
    x: {
        top: 0,
        bottom: 0,

        selectors: {
            "&::before": {
                left: 0,
                right: 0,
                top: "50%",
                height: SCROLLER_BAR_LINE,
                transform: "translateY(-50%)",
            },
        },
    },
    y: {
        left: 0,
        right: 0,

        selectors: {
            "&::before": {
                top: 0,
                bottom: 0,
                left: "50%",
                width: SCROLLER_BAR_LINE,
                transform: "translateX(-50%)",
            },
        },
    },
});
