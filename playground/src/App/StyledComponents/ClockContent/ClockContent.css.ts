import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const OPTION_WIDTH = themeStyleVars.size.clock.option.width;
const OPTION_HEIGHT = themeStyleVars.size.clock.option.height;
const COLUMN_HEIGHT = `calc(${OPTION_HEIGHT} * 5)`;

export const isSelected = style([themeStyleStates.isSelected]);
export const isNow = style({});
export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);

const clockOptionBase = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: OPTION_WIDTH,
    height: OPTION_HEIGHT,
    fontSize: themeVars.fontSize.small,
    fontVariantNumeric: "tabular-nums",
    transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isNow}`]: {
            textDecoration: "underline",
            textUnderlineOffset: themeVars.spacing.half,
        },
    },
});

export const clockOption = style([themeStyleEntries.itemBase, clockOptionBase]);

export const clockUnit = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: OPTION_WIDTH,
    height: OPTION_HEIGHT,
    fontSize: themeVars.fontSize.xSmall,
    textTransform: "uppercase",
    opacity: 0.5,
});

export const clockColumn = style({
    display: "flex",
    flexDirection: "column",
    height: COLUMN_HEIGHT,
    overflowY: "auto",
    scrollbarWidth: "none",
});

export const clockFrame = style([
    themeStyleEntries.dropdown,
    {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "fit-content",
        padding: themeVars.spacing.full,
    },
]);
