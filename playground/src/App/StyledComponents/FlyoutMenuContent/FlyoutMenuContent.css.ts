import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

export const isCurrent = style({});
export const isOpen = style({});

export const flyoutMenuLink = style({
    display: "block",
    padding: `${themeVars.spacing.half} ${themeVars.spacing.full}`,
    borderRadius: themeVars.borderRadius.half,
    whiteSpace: "nowrap",

    selectors: {
        [`&.${isCurrent}`]: {
            color: themeVars.color.primary.main,
            fontWeight: "bold",
        },
    },
});

const MIN_TARGET_SIZE = "max(24px, 1.5em)";

export const flyoutMenuToggle = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: MIN_TARGET_SIZE,
    minHeight: MIN_TARGET_SIZE,
    padding: `${themeVars.spacing.half} ${themeVars.spacing.half}`,
    borderRadius: themeVars.borderRadius.half,
    cursor: "pointer",
});

export const flyoutMenuOverflowToggle = style([
    flyoutMenuToggle,
    {
        gap: themeVars.spacing.half,
        padding: `${themeVars.spacing.half} ${themeVars.spacing.full}`,
    },
]);

export const flyoutMenuChevron = style({
    color: themeVars.color.primary.main,
    fontSize: themeVars.fontSize.xSmall,
    transition: PAINTER_TRANSITION,

    selectors: {
        [`.${isOpen} &`]: {
            transform: "rotate(180deg)",
        },
    },
});

export const flyoutMenuPanelBody = style({
    overflow: "hidden",
});
