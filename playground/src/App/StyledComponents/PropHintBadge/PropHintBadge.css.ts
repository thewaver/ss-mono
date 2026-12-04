import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

export const isHovered = style({});
export const isActive = style({});

const BADGE_SIZE = 16;

export const propHintBadge = style({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: "50%",
    fontSize: themeVars.fontSize.xSmall,
    fontWeight: "bold",
    cursor: "help",
    transition: PAINTER_TRANSITION,

    selectors: {
        [`&.${isHovered}`]: {
            filter: themeVars.hover.filter,
        },
        [`&.${isActive}`]: {
            filter: themeVars.active.filter,
        },
    },
});
