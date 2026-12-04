import { style } from "@vanilla-extract/css";

import { themeVars } from "./Theme.css";

const COLOR_PROPERTIES = [
    "color",
    "background-color",
    "border-color",
    "box-shadow",
    "text-shadow",
    "opacity",
    "filter",
    "backdrop-filter",
    "fill",
    "stroke",
];

const SHAPE_PROPERTIES = ["border-radius", "border-width"];

const GEOMETRY_PROPERTIES = [
    "width",
    "height",
    "top",
    "right",
    "bottom",
    "left",
    "inset-inline-start",
    "inset-inline-end",
    "transform",
    "translate",
    "scale",
    "rotate",
];

const toTransition = (properties: string[], duration: string) =>
    properties.map((property) => `${property} ${duration}`).join(", ");

export const PAINT_TRANSITION = [
    toTransition(COLOR_PROPERTIES, themeVars.animation.fast),
    toTransition(SHAPE_PROPERTIES, themeVars.animation.move),
].join(", ");

export const PAINTER_TRANSITION = [PAINT_TRANSITION, toTransition(GEOMETRY_PROPERTIES, themeVars.animation.move)].join(
    ", ",
);

export const painterTransition = style({ transition: PAINTER_TRANSITION });
