import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";

export const isHovered = style([themeStyleStates.isHovered]);
export const isDisabled = style([themeStyleStates.isDisabled]);

const STEPPER_WIDTH = 20;
const STEPPER_GAP = 2;
const STEPPER_MARGIN = 10;

export const numberInputStepper = style({
    display: "flex",
    flexDirection: "column",
    gap: STEPPER_GAP,
});

export const numberInputStepperButton = style([
    themeStyleEntries.decoration,
    {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: STEPPER_WIDTH,
        height: `calc((${themeStyleVars.size.input.height} - ${STEPPER_MARGIN + STEPPER_GAP}px) * 0.5)`,
        fontSize: themeVars.fontSize.xSmall,
        transition: `background-color ${themeVars.animation.fast}, color ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,
    },
]);

export const numberInputStepperName = style({
    position: "absolute",
    width: 1,
    height: 1,
    margin: -1,
    padding: 0,
    border: 0,
    clipPath: "inset(50%)",
    overflow: "hidden",
    whiteSpace: "nowrap",
});
