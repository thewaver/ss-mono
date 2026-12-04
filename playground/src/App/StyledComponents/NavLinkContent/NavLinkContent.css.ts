import { globalStyle, style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isSelected = style([themeStyleStates.isSelected]);
export const hasHoverFloater = style([themeStyleStates.hasHoverFloater]);
export const hasSelectionFloater = style([themeStyleStates.hasSelectionFloater]);

export const navLinkGroup = style({
    position: "relative",
    isolation: "isolate",
});

export const navLink = style({
    display: "block",
});

globalStyle(`a.${navLink}, a.${navLink}:visited`, {
    color: "inherit",
});

const navLinkBase = style({
    padding: themeVars.spacing.half,
    fontSize: themeVars.fontSize.medium,
    fontWeight: "bold",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
    transition: PAINTER_TRANSITION,
});

export const navLinkContent = style([themeStyleEntries.itemBase, navLinkBase]);
