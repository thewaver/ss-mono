import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isCarried = style([themeStyleStates.isCarried]);
export const isHovered = style([themeStyleStates.isHovered]);
const disabled = style({});
export const isDisabled = style([disabled, themeStyleStates.isDisabled]);
export const isReceiving = style([themeStyleStates.isReceiving]);
export const isCarrying = style([themeStyleStates.isCarrying]);

export const sortableItemContent = style([
    themeStyleEntries.itemStatic,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.full,
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.medium,
        whiteSpace: "nowrap",
        cursor: "grab",
        transition: `opacity ${themeVars.animation.fast}, border-color ${themeVars.animation.fast}, background-color ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isCarried}`]: {
                cursor: "grabbing",
            },
            [`&.${disabled}`]: {
                cursor: "default",
            },
        },
    },
]);

export const sortableItemGrip = style({
    fontSize: themeVars.fontSize.medium,
    opacity: 0.5,
});

export const sortableItemDetail = style({
    marginInlineStart: "auto",
    paddingInlineStart: themeVars.spacing.full,
    fontSize: themeVars.fontSize.small,
    opacity: 0.75,
});

export const sortableSurface = style([
    themeStyleEntries.dropZone,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "absolute",
        inset: `calc(-1 * ${themeVars.spacing.full})`,
        zIndex: -1,
        pointerEvents: "none",
        transition: `border-color ${themeVars.animation.fast}, background-color ${themeVars.animation.fast}`,
    },
]);

export const sortableEmpty = style({
    fontSize: themeVars.fontSize.small,
    fontStyle: "italic",
    opacity: 0.5,
});

const sortableMarker = style({
    alignSelf: "stretch",
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: themeVars.color.primary.main,
});

export const sortableMarkerRow = style([sortableMarker, { width: 3 }]);

export const sortableMarkerColumn = style([sortableMarker, { height: 3 }]);

export const sortableItemCentered = style({
    maxWidth: "100%",
    marginInline: "auto",
    whiteSpace: "normal",
});

export const sortableRingMarker = style({
    width: 4,
    height: "70%",
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: themeVars.color.primary.main,
});

export const sortableRoom = style({
    padding: themeVars.spacing.full,
    minWidth: 0,
});
