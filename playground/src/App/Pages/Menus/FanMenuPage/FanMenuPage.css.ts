import { style } from "@vanilla-extract/css";

import { themeVars } from "../../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../../ThemeStyles/ThemeStyle.css";

export const itemHighlighted = style([themeStyleStates.isHovered]);

export const item = style([
    themeStyleEntries.dropdown,
    themeStyleEntries.itemBase,
    themeStyleStates.hasHoverFloater,
    {
        display: "flex",
        position: "relative",
        isolation: "isolate",
        alignItems: "center",
        justifyContent: "center",
        gap: themeVars.spacing.half,
        width: "100%",
        height: "100%",
        padding: `0 ${themeVars.spacing.full}`,
        fontSize: themeVars.fontSize.small,
        textAlign: "center",
        transition: `background-color ${themeVars.animation.fast} ease-out, color ${themeVars.animation.fast} ease-out, transform ${themeVars.animation.move} ease-out`,

        selectors: {
            [`&.${themeStyleStates.isHovered}`]: {
                backgroundColor: "transparent",
                backgroundImage: "none",
            },
        },
    },
]);

export const itemFloater = style([
    themeStyleEntries.itemHoverFloater,
    {
        width: "100%",
        height: "100%",
        opacity: 0,
        transitionProperty: "opacity",
    },
]);

export const itemFloaterVisible = style({
    opacity: 1,
});

export const itemDisabled = style([themeStyleStates.isDisabled]);

export const shortcut = style({
    border: "1px solid color-mix(in srgb, currentColor 25%, transparent)",
    flex: "none",
    padding: `0 ${themeVars.spacing.half}`,
    borderRadius: themeVars.borderRadius.half,
    fontFamily: "monospace",
    fontSize: themeVars.fontSize.xSmall,
    opacity: 0.75,
});

export const stage = style({
    display: "grid",
    placeItems: "center",
    minHeight: 340,
});

export const layer = style({
    opacity: 0,
    transform: "scale(0.9)",
    transformOrigin: "center center",
});

export const layerVisible = style({
    opacity: 1,
    transform: "scale(1)",
});
