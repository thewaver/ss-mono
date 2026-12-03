import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isSelected = style([themeStyleStates.isSelected]);
export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);
export const hasHoverFloater = style([themeStyleStates.hasHoverFloater]);
export const hasSelectionFloater = style([themeStyleStates.hasSelectionFloater]);
export const isVisible = style({});

const tabBase = style({
    whiteSpace: "nowrap",
    transition: `color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
});

export const rowTab = style([
    themeStyleEntries.tabsItemBase,
    tabBase,
    {
        marginBlockEnd: 0,
    },
]);

export const columnTab = style([
    themeStyleEntries.tabsItemBase,
    themeStyleStates.isVertical,
    tabBase,
    {
        textAlign: "start",
    },
]);

export const rowTabGutter = style([themeStyleEntries.tabsTrack]);

export const columnTabGutter = style([themeStyleEntries.tabsTrack, themeStyleStates.isVertical]);

export const rowTabFloater = style([
    themeStyleEntries.tabsItemSelectionFloater,
    {
        transform: "scaleX(0)",
        transition: "transform",

        selectors: {
            [`&.${isVisible}`]: {
                transform: "scaleX(1)",
            },
        },
    },
]);

export const columnTabFloater = style([
    themeStyleEntries.tabsItemSelectionFloater,
    themeStyleStates.isVertical,
    {
        width: "100%",
        height: "100%",
        opacity: 0,
        transition: "opacity",

        selectors: {
            [`&.${isVisible}`]: {
                opacity: 1,
            },
        },
    },
]);

const tabHighlightFloaterBase = style({
    width: "100%",
    height: "100%",
    opacity: 0,
    transitionProperty: "opacity",

    selectors: {
        [`&.${isVisible}`]: {
            opacity: 1,
        },
    },
});

export const rowTabHighlightFloater = style([themeStyleEntries.tabsItemHoverFloater, tabHighlightFloaterBase]);

export const columnTabHighlightFloater = style([
    themeStyleEntries.tabsItemHoverFloater,
    themeStyleStates.isVertical,
    tabHighlightFloaterBase,
]);

export const tabPanel = style([
    themeStyleEntries.panel,
    {
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,
    },
]);

const HEX_CLIP = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

export const hexTab = style([
    themeStyleEntries.tabsItemBase,
    tabBase,
    {
        display: "grid",
        placeItems: "center",
        width: "100%",
        height: "100%",
        fontSize: themeVars.fontSize.xSmall,
        fontWeight: "bold",
        transition: `color ${themeVars.animation.fast}, background-color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isHovered}`]: {
                color: themeVars.color.primary.main,
            },
            [`&.${isSelected}`]: {
                color: themeVars.color.primary.contrast,
                backgroundColor: "transparent",
            },
            [`&.${isDisabled}`]: {
                opacity: themeVars.disabled.opacity,
                filter: themeVars.disabled.filter,
            },
        },
    },
]);

export const hexTabHighlightFloater = style([
    themeStyleEntries.itemHoverFloater,
    {
        width: "100%",
        height: "100%",
        clipPath: HEX_CLIP,
        opacity: 0,
        transitionProperty: "opacity",

        selectors: {
            [`&.${isVisible}`]: {
                opacity: 1,
            },
        },
    },
]);

export const hexTabFloater = style({
    width: "100%",
    height: "100%",
    clipPath: HEX_CLIP,
    backgroundColor: themeVars.color.primary.light,
    backgroundImage: `linear-gradient(215deg, ${themeVars.color.primary.light}, ${themeVars.color.primary.dark})`,
    opacity: 0,
    transitionProperty: "opacity",

    selectors: {
        [`&.${isVisible}`]: {
            opacity: 1,
        },
    },
});
