import { CIRCLE_PACKING_DEFAULTS } from "@thewaver/ss-components";
import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const circlePackingFrame = style([
    themeStyleEntries.panel,
    {
        width: "100%",
        height: "100%",
        borderRadius: themeVars.borderRadius.full,
        cursor: "pointer",
    },
]);

export const circlePackingStopLight = style({
    stopColor: themeVars.color.secondary.light,
});

export const circlePackingStopDark = style({
    stopColor: themeVars.color.secondary.dark,
});

export const circlePackingLeafStopLight = style({
    stopColor: themeVars.color.primary.light,
});

export const circlePackingLeafStopDark = style({
    stopColor: themeVars.color.primary.dark,
});

export const circlePackingCircle = style({
    fillOpacity: 0.9,
});

export const circlePackingBranch = style({
    fillOpacity: 0.35,
    cursor: "pointer",

    selectors: {
        "&:hover": {
            stroke: themeVars.color.primary.main,
            strokeWidth: 1.5,
        },
    },
});

export const circlePackingLabel = style({
    stroke: themeVars.color.primary.main,
    fill: "currentColor",
    strokeWidth: 3,
    paintOrder: "stroke",
    fontSize: themeVars.fontSize.xSmall,
    pointerEvents: "none",
    userSelect: "none",
    transition: `fill-opacity ${CIRCLE_PACKING_DEFAULTS.zoomDurationMs}ms, stroke-opacity ${CIRCLE_PACKING_DEFAULTS.zoomDurationMs}ms`,
});
