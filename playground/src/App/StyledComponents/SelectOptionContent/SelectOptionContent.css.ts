import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isSelected = style([themeStyleStates.isSelected]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasHoverFloater = style([themeStyleStates.hasHoverFloater]);
export const hasSelectionFloater = style([themeStyleStates.hasSelectionFloater]);

const selectOptionBase = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: themeVars.spacing.full,
    padding: themeVars.spacing.full,
    whiteSpace: "nowrap",
    transition: `background-color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
});

export const selectOptionContent = style([themeStyleEntries.itemBase, selectOptionBase]);

export const selectOptionText = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.half,
});

export const selectOptionDescription = style({
    maxWidth: "36ch",
    whiteSpace: "normal",
    fontSize: themeVars.fontSize.small,
    opacity: 0.75,
});

export const selectOptionShortcut = style({
    marginLeft: "auto",
    opacity: 0.5,
    fontSize: themeVars.fontSize.xSmall,
});

export const selectOptionMark = style({
    opacity: 0,

    selectors: {
        [`${selectOptionBase}.${isSelected} &`]: {
            opacity: 1,
        },
    },
});
