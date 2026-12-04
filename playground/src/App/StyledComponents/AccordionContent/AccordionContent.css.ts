import type { CollapsibleSide } from "@thewaver/ss-components";
import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";

export const isExpanded = style([themeStyleStates.isExpanded]);
export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);

const isJoinedBlockStart = style([themeStyleStates.isJoinedBlockStart]);
const isJoinedBlockEnd = style([themeStyleStates.isJoinedBlockEnd]);
const isJoinedInlineStart = style([themeStyleStates.isJoinedInlineStart]);
const isJoinedInlineEnd = style([themeStyleStates.isJoinedInlineEnd]);

export const headerJoins: Record<CollapsibleSide, string> = {
    top: isJoinedBlockStart,
    right: isJoinedInlineEnd,
    bottom: isJoinedBlockEnd,
    left: isJoinedInlineStart,
};

export const panelJoins: Record<CollapsibleSide, string> = {
    top: isJoinedBlockEnd,
    right: isJoinedInlineStart,
    bottom: isJoinedBlockStart,
    left: isJoinedInlineEnd,
};

export const accordionWrapper = style([themeStyleEntries.accordionWrapper]);

export const accordionHeader = style([
    themeStyleEntries.accordionHeader,
    {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: themeVars.spacing.full,
        width: "100%",
        padding: themeVars.spacing.full,
        transition: PAINTER_TRANSITION,

        selectors: {
            [`.${themeStyleEntries.pageContainer} &`]: {
                borderRadius: "inherit",
            },
        },
    },
]);

export const accordionMarker = style({
    fontSize: themeVars.fontSize.small,
    transition: PAINTER_TRANSITION,

    selectors: {
        [`${accordionHeader}.${isExpanded} &`]: {
            transform: "rotate(90deg)",
        },
        [`&[data-side="top"]`]: {
            transform: "rotate(-180deg)",
        },
        [`&[data-side="right"]`]: {
            transform: "rotate(-90deg)",
        },
        [`&[data-side="left"]`]: {
            transform: "rotate(90deg)",
        },
        [`${accordionHeader}.${isExpanded} &[data-side="top"]`]: {
            transform: "rotate(-90deg)",
        },
        [`${accordionHeader}.${isExpanded} &[data-side="right"]`]: {
            transform: "rotate(0deg)",
        },
        [`${accordionHeader}.${isExpanded} &[data-side="left"]`]: {
            transform: "rotate(180deg)",
        },
    },
});

export const accordionPanel = style([
    themeStyleEntries.accordionPanel,
    {
        display: "flex",
        flexDirection: "column",
        gap: themeVars.spacing.full,
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,

        selectors: {
            [`.${themeStyleEntries.pageContainer} &`]: {
                borderRadius: "inherit",
            },
        },
    },
]);
