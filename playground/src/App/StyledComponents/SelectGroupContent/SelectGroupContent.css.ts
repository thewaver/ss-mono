import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { PAINTER_TRANSITION } from "../../Transition.css";
import { TICK_FONT_SIZE } from "../CheckboxContent/CheckboxContent.css";

export const isChecked = style([themeStyleStates.isChecked]);
export const isMixed = style([themeStyleStates.isMixed]);

export const selectGroupContent = style([
    themeStyleEntries.itemGroupLabel,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.half,
        padding: `${themeVars.spacing.full} ${themeVars.spacing.full} ${themeVars.spacing.half}`,
        fontSize: themeVars.fontSize.xSmall,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
    },
]);

export const selectGroupMark = style({
    display: "flex",
    flexShrink: 0,
});

export const selectGroupMarkBox = style([
    themeStyleEntries.checkboxBox,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        containerType: "size",
        width: themeStyleVars.size.selectGroup.markBox.width,
        height: themeStyleVars.size.selectGroup.markBox.height,
        transition: PAINTER_TRANSITION,
    },
]);

export const selectGroupMarkTick = style([
    themeStyleEntries.checkboxMark,
    {
        fontSize: TICK_FONT_SIZE,
        transform: "scale(0)",
        transition: PAINTER_TRANSITION,

        selectors: {
            [`${selectGroupMark}.${isChecked} &, ${selectGroupMark}.${isMixed} &`]: {
                transform: "scale(1)",
            },
        },
    },
]);

export const selectGroupBox = style([
    themeStyleEntries.itemGroup,
    {
        margin: themeVars.spacing.half,
        paddingBottom: themeVars.spacing.half,
        borderRadius: themeVars.borderRadius.full,
    },
]);
