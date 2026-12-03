import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isChecked = style([themeStyleStates.isSelected]);
export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasError = style({});
export const isVisible = style({});

export const segmentGroup = style([
    themeStyleEntries.tabsTrack,
    {
        width: "fit-content",
        padding: themeVars.spacing.half,
    },
]);

export const segmentContent = style([
    themeStyleEntries.tabsItemBase,
    themeStyleStates.hasSelectionFloater,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: 40,
        paddingInline: themeVars.spacing.double,
        transition: `color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

        selectors: {
            [`&.${hasError}`]: {
                color: themeVars.color.error.main,
            },
        },
    },
]);

export const segmentFloater = style([
    themeStyleEntries.tabsItemSelectionFloater,
    {
        opacity: 0,
        transitionProperty: "opacity",

        selectors: {
            [`&.${isVisible}`]: {
                opacity: 1,
            },
        },
    },
]);
