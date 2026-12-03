import { createVar, style } from "@vanilla-extract/css";

import { HUE_THUMB_SIZE } from "./ColorAreaContent.const";

import { FOCUS_RING_WIDTH, themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates, themeStyleVars } from "../../ThemeStyles/ThemeStyle.css";
import { SWATCH_RING_COLOR } from "../ColorInputContent/ColorInputContent.css";
import { FIELD_PADDING } from "../TextFieldContent/TextFieldContent.css";

const CHECKER_BASE_COLOR = "#cccccc";

const SWATCH_RING = `inset 0 0 0 1px ${SWATCH_RING_COLOR}`;

export const hueVar = createVar();
export const thumbXVar = createVar();
export const thumbYVar = createVar();
export const swatchVar = createVar();

const THUMB_SIZE = 16;

export const isDragging = style({});
export const isHovered = style([themeStyleStates.isHovered]);
export const isFocused = style({});
export const isDisabled = style([themeStyleStates.isDisabled]);

export const colorAreaSquare = style({
    position: "relative",
    borderRadius: themeVars.borderRadius.half,
    backgroundImage: [
        "linear-gradient(to top, #000, transparent)",
        `linear-gradient(to right, #fff, hsl(${hueVar} 100% 50%))`,
    ].join(","),
    boxShadow: SWATCH_RING,
    cursor: "crosshair",

    selectors: {
        [`&.${isDisabled}`]: {
            filter: "grayscale(1) brightness(60%)",
            cursor: "not-allowed",
        },
    },
});

export const colorAreaThumb = style({
    position: "absolute",
    top: thumbYVar,
    left: thumbXVar,

    width: THUMB_SIZE,
    height: THUMB_SIZE,
    marginTop: -THUMB_SIZE * 0.5,
    marginLeft: -THUMB_SIZE * 0.5,
    borderRadius: "50%",
    border: "2px solid white",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.5)",
    pointerEvents: "none",

    selectors: {
        [`${colorAreaSquare}.${isDragging} &`]: {
            transform: "scale(1.2)",
        },
        [`${colorAreaSquare}.${isFocused} &`]: {
            outline: `${FOCUS_RING_WIDTH}px solid ${themeVars.color.outline}`,
            outlineOffset: 2,
        },
    },
});

const HUE_TRACK_HEIGHT = 12;

export const hueSlider = style({
    position: "relative",
    display: "flex",
    alignItems: "center",
    width: "100%",
    height: HUE_THUMB_SIZE,
});

export const hueTrack = style({
    width: "100%",
    height: HUE_TRACK_HEIGHT,
    borderRadius: HUE_TRACK_HEIGHT * 0.5,
    boxShadow: SWATCH_RING,
    backgroundImage: `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
        .map((hue) => `hsl(${hue} 100% 50%)`)
        .join(",")})`,
});

export const hueThumb = style({
    position: "absolute",
    top: 0,

    width: HUE_THUMB_SIZE,
    height: HUE_THUMB_SIZE,
    borderRadius: "50%",
    border: "2px solid white",
    backgroundColor: swatchVar,
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.5)",
    pointerEvents: "none",

    selectors: {
        [`&.${isFocused}`]: {
            outline: `${FOCUS_RING_WIDTH}px solid ${themeVars.color.outline}`,
            outlineOffset: 2,
        },
    },
});

export const colorSwatch = style({
    width: 24,
    height: 24,
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: swatchVar,
    backgroundClip: "padding-box",
    boxShadow: SWATCH_RING,
});

export const colorPickerPopup = style([
    themeStyleEntries.dropdown,
    {
        display: "flex",
        flexDirection: "column",
        gap: themeVars.spacing.full,
        width: 360,
        padding: themeVars.spacing.double,
    },
]);

const CHECKER_SIZE = 8;

const checkerboard = {
    backgroundColor: CHECKER_BASE_COLOR,
    backgroundImage: [
        `linear-gradient(45deg, rgba(255, 255, 255, 0.25) 25%, transparent 25%)`,
        `linear-gradient(-45deg, rgba(255, 255, 255, 0.25) 25%, transparent 25%)`,
        `linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.25) 75%)`,
        `linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.25) 75%)`,
    ].join(","),
    backgroundSize: `${CHECKER_SIZE}px ${CHECKER_SIZE}px`,
    backgroundPosition: `0 0, 0 ${CHECKER_SIZE * 0.5}px, ${CHECKER_SIZE * 0.5}px -${CHECKER_SIZE * 0.5}px, -${CHECKER_SIZE * 0.5}px 0`,
} as const;

export const colorSwatchChecker = style({
    ...checkerboard,
    borderRadius: themeVars.borderRadius.half,
});

export const colorChannels = style({
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: themeVars.spacing.half,
});

export const colorChannel = style({
    display: "flex",
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
});

export const colorChannelLabel = style({
    fontSize: themeVars.fontSize.xSmall,
    textTransform: "uppercase",
    opacity: 0.5,
});

export const colorPickerRow = style({
    display: "flex",
    alignItems: "center",
    gap: themeVars.spacing.full,
    fontSize: themeVars.fontSize.xSmall,
    fontVariantNumeric: "tabular-nums",
});

export const colorFieldTrigger = style([
    themeStyleEntries.input,
    {
        display: "flex",
        alignItems: "center",
        gap: themeVars.spacing.full,
        width: 180,
        height: themeStyleVars.size.input.height,
        paddingInline: FIELD_PADDING,
        fontVariantNumeric: "tabular-nums",
        transition: `filter ${themeVars.animation.fast}, border-color ${themeVars.animation.fast}`,
    },
]);

export const colorPreviewChecker = style({
    ...checkerboard,
    width: "100%",
    height: 28,
    borderRadius: themeVars.borderRadius.half,
});

export const colorPreview = style({
    width: "100%",
    height: "100%",
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: swatchVar,
    boxShadow: SWATCH_RING,
});
