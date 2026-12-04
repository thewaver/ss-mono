import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

const ZONE_WIDTH = 320;
const ZONE_HEIGHT = 120;

export const isHovered = style([themeStyleStates.isHovered]);
export const isDragOver = style([themeStyleStates.isReceiving]);
export const isEmpty = style([themeStyleEntries.placeholder]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style([themeStyleStates.hasError]);

export const fileDropZoneContent = style([
    themeStyleEntries.dropZone,
    {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: themeVars.spacing.half,
        boxSizing: "border-box",
        width: ZONE_WIDTH,
        height: ZONE_HEIGHT,
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.medium,
        textAlign: "center",
        transition: PAINTER_TRANSITION,
    },
]);

export const fileDropZonePrompt = style({
    fontWeight: "bold",
});

export const fileDropZoneNames = style({
    maxWidth: "100%",
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    fontSize: themeVars.fontSize.small,

    selectors: {
        [`&.${isEmpty}`]: {
            fontStyle: "italic",
        },
    },
});
