import { globalStyle, style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isActive = style({});
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasHoverFloater = style([themeStyleStates.hasHoverFloater]);
export const hasSelectionFloater = style([themeStyleStates.hasSelectionFloater]);

const menuItemBase = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: themeVars.spacing.double,
    padding: themeVars.spacing.full,
    whiteSpace: "nowrap",
    transition: `background-color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isActive}`]: {
            filter: themeVars.active.filter,
        },
    },
});

export const menuItemContent = style([themeStyleEntries.itemBase, menuItemBase]);

export const menuItemShortcut = style({
    opacity: 0.5,
    fontSize: themeVars.fontSize.xSmall,
});

export const menuItemSubmenuMark = style({
    opacity: 0.75,
    fontSize: themeVars.fontSize.medium,
});

export const menuItemMark = style({
    width: "1ch",
    color: themeVars.color.primary.main,
    fontSize: themeVars.fontSize.small,
    textAlign: "center",
});

globalStyle(`${menuItemMark} + div`, {
    flex: 1,
});

export const menuGroupBox = style([
    themeStyleEntries.itemGroup,
    {
        paddingBottom: themeVars.spacing.half,
        marginBottom: themeVars.spacing.half,
        borderBottomWidth: 1,
        borderBottomStyle: "solid",
    },
]);
