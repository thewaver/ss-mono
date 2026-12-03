import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

const WIDTH = themeStyleVars.size.toggle.thumb.width;
const HEIGHT = themeStyleVars.size.toggle.thumb.height;
const HALF_WIDTH = `${WIDTH} * 0.5`;
const HALF_HEIGHT = `${HEIGHT} * 0.5`;
const END_GAP = `max(0px, 50cqh - ${HALF_HEIGHT})`;

export const isChecked = style([themeStyleStates.isChecked]);
export const isMixed = style([themeStyleStates.isMixed]);
export const isHovered = style({});
export const isDisabled = style({});
export const hasError = style([themeStyleStates.hasError]);

export const toggleContent = style({
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.full,
    transition: `filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

    selectors: {
        [`&.${isHovered}`]: {
            filter: themeVars.hover.filter,
        },
        [`&.${isDisabled}`]: {
            filter: themeVars.disabled.filter,
            opacity: themeVars.disabled.opacity,
        },
    },
});

export const toggleTrack = style([
    themeStyleEntries.toggleTrack,
    {
        position: "relative",
        flexShrink: 0,
        width: themeStyleVars.size.toggle.track.width,
        height: themeStyleVars.size.toggle.track.height,
        containerType: "size",
        transition: `border-color ${themeVars.animation.fast}`,
    },
]);

export const toggleThumb = style([
    themeStyleEntries.toggleThumb,
    {
        position: "absolute",
        top: `calc(50% - ${HALF_HEIGHT})`,
        insetInlineStart: END_GAP,
        width: WIDTH,
        height: HEIGHT,
        transition: `inset-inline-start ${themeVars.animation.move}, background-color ${themeVars.animation.fast}`,

        selectors: {
            [`${toggleContent}.${isMixed} &`]: {
                insetInlineStart: `calc(50% - ${HALF_WIDTH})`,
            },
            [`${toggleContent}.${isChecked} &`]: {
                insetInlineStart: `calc(100% - ${WIDTH} - ${END_GAP})`,
            },
        },
    },
]);
