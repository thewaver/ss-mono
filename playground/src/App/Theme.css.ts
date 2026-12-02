import { Color } from "@thewaver/ss-utils";
import { createTheme, createThemeContract, createVar, fallbackVar, globalStyle } from "@vanilla-extract/css";

import { ALL_PALETTES, type ColorFamily, DEFAULT_PALETTE, SHARED_THEME_VALUES } from "./Theme.const";
import { toCssFamily } from "./Theme.utils";

const SECONDARY_ROTATIONS = [90, 180, 270];
const RAINBOW_SATURATION = 75;
const RAINBOW_EDGE_SATURATION = 50;
const RAINBOW_EDGES_UNDER_WHITE = { dark: 40, light: 50 };
const RAINBOW_EDGES_UNDER_BLACK = { dark: 50, light: 60 };
const RAINBOW_MID_LIGHTNESS = 50;
const LIGHTNESS_MIN = 0;
const LIGHTNESS_MAX = 100;
const WHITE: Color.RGB = { r: 255, g: 255, b: 255 };
const BLACK: Color.RGB = { r: 0, g: 0, b: 0 };

const rotateFamily = (family: ColorFamily, degrees: number): ColorFamily => ({
    dark: { ...family.dark, h: family.dark.h + degrees },
    main: { ...family.main, h: family.main.h + degrees },
    light: { ...family.light, h: family.light.h + degrees },
    contrast: { ...family.contrast, h: family.contrast.h + degrees },
});

const contrastWithin = (family: ColorFamily) =>
    Color.getContrastRatio(Color.HSL.toRgb(family.main), Color.HSL.toRgb(family.contrast)) ?? 0;

const toSecondary = (primary: ColorFamily) =>
    SECONDARY_ROTATIONS.map((degrees) => rotateFamily(primary, degrees)).reduce((best, candidate) =>
        contrastWithin(candidate) > contrastWithin(best) ? candidate : best,
    );

const toRainbowFamily = (hue: number): ColorFamily => {
    const [picked] = [
        { against: WHITE, text: { h: hue, s: RAINBOW_SATURATION, l: LIGHTNESS_MAX }, edges: RAINBOW_EDGES_UNDER_WHITE },
        { against: BLACK, text: { h: hue, s: RAINBOW_SATURATION, l: LIGHTNESS_MIN }, edges: RAINBOW_EDGES_UNDER_BLACK },
    ]
        .flatMap(({ against, text, edges }) => {
            const fill = Color.getContrastingColor(hue, RAINBOW_SATURATION, against, "AAA");

            return fill ? [{ fill, text, edges }] : [];
        })
        .sort((a, b) => Math.abs(a.fill.l - RAINBOW_MID_LIGHTNESS) - Math.abs(b.fill.l - RAINBOW_MID_LIGHTNESS));

    return {
        dark: { h: hue, s: RAINBOW_EDGE_SATURATION, l: picked.edges.dark },
        main: picked.fill,
        light: { h: hue, s: RAINBOW_EDGE_SATURATION, l: picked.edges.light },
        contrast: picked.text,
    };
};

const toThemeValues = <T extends { color: { primary: ColorFamily } }>(palette: T) => ({
    ...SHARED_THEME_VALUES,
    ...palette,
    color: {
        ...palette.color,
        primary: toCssFamily(palette.color.primary),
        secondary: toCssFamily(toSecondary(palette.color.primary)),
    },
});

const valueVars = createThemeContract(toThemeValues(DEFAULT_PALETTE));

export const BODY_FONT_FAMILY = "Arial, Helvetica, sans-serif";

export const RAINBOW_HUES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5] as const;

export const RAINBOW = Object.fromEntries(RAINBOW_HUES.map((hue) => [hue, toCssFamily(toRainbowFamily(hue))]));

export const themeStyleVars = {
    barAngle: createVar(),
};

export const themeVars = {
    ...valueVars,
    styles: {
        barAngle: fallbackVar(themeStyleVars.barAngle, "90deg"),
        startValue: createVar(),
        endValue: createVar(),
    },
};

export const PLAYGROUND_PALETTES = Object.fromEntries(
    Object.entries(ALL_PALETTES).map(([name, palette]) => [name, createTheme(valueVars, toThemeValues(palette), name)]),
) as Record<keyof typeof ALL_PALETTES, string>;

globalStyle("*", {
    boxSizing: "border-box",
    scrollbarWidth: "thin",
    scrollbarColor: `${themeVars.color.primary.main} color-mix(in srgb, ${themeVars.color.layers.level0.dark} 25%, transparent)`,
});

globalStyle(":focus", {
    outline: "0 none",
});

export const FOCUS_RING_WIDTH = 2;

globalStyle("[role='presentation'] > :focus-visible:has(> :only-child)", {
    isolation: "isolate",
});

globalStyle("[role='presentation'] > :focus-visible > :only-child", {
    position: "relative",
    zIndex: -1,
});

globalStyle(":disabled, [aria-disabled='true']", {
    cursor: "not-allowed",
});

globalStyle("::-webkit-scrollbar", {
    width: 8,
    height: 8,
});

globalStyle("::-webkit-scrollbar-corner", {
    backgroundColor: themeVars.color.primary.main,
});

globalStyle("::-webkit-scrollbar-track", {
    backgroundColor: `color-mix(in srgb, ${themeVars.color.layers.level0.dark} 25%, transparent)`,
});

globalStyle("::-webkit-scrollbar-thumb", {
    backgroundColor: themeVars.color.primary.main,
});

globalStyle("::-webkit-scrollbar-track:hover, ::-webkit-scrollbar-thumb:hover", {
    filter: themeVars.hover.filter,
});

globalStyle("a, a:visited", {
    color: themeVars.color.primary.main,
    textDecoration: "none",
    outlineOffset: 2,
});

globalStyle("a:hover:not([aria-disabled='true'])", {
    filter: themeVars.hover.filter,
});

globalStyle("a:active:not([aria-disabled='true'])", {
    filter: themeVars.active.filter,
});

globalStyle("body", {
    margin: 0,
    padding: 0,
    backgroundColor: "#202020",
    fontFamily: BODY_FONT_FAMILY,
    fontSize: 16,
    lineHeight: 1.5,
    colorScheme: themeVars.color.scheme,
});

globalStyle(".shiki", {
    margin: 0,
    padding: 0,
});
