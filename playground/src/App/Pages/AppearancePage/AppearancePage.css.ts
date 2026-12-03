import { globalStyle, style, styleVariants } from "@vanilla-extract/css";

import { THEME_STYLE_COLUMN_MIN_WIDTH, THEME_SWATCH_FAMILIES } from "./AppearancePage.const";
import type { ThemeSwatchFamily, ThemeSwatchShade } from "./AppearancePage.types";

import { layoutVars } from "../../Layout.css";
import { exampleContainer } from "../../PageComponents/Examples/Examples.css";
import { colorInputSwatch } from "../../StyledComponents/ColorInputContent/ColorInputContent.css";
import { themeVars } from "../../Theme.css";
import { themeStyleBoundary, themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const appearancePage = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.quad,
    width: "100%",
});

export const appearanceTitle = style({
    margin: 0,
    fontSize: themeVars.fontSize.xLarge,
    fontWeight: "normal",
});

export const appearanceDescription = style({
    margin: 0,
    maxWidth: layoutVars.readingWidth,
    fontSize: themeVars.fontSize.medium,
    opacity: 0.75,
});

export const appearanceHeading = style({
    margin: 0,
    fontSize: themeVars.fontSize.large,
    fontWeight: "normal",
});

export const appearanceSection = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.double,
});

globalStyle(`${appearanceSection} > [role="radiogroup"]`, {
    width: "100%",
});

const SWATCH_FAMILY_VARS: Record<ThemeSwatchFamily, Record<ThemeSwatchShade, string>> = {
    primary: themeVars.color.primary,
    secondary: themeVars.color.secondary,
    info: themeVars.color.info,
    success: themeVars.color.success,
    alert: themeVars.color.alert,
    error: themeVars.color.error,
    level0: themeVars.color.layers.level0,
    level1: themeVars.color.layers.level1,
    level2: themeVars.color.layers.level2,
};

export const themeGrid = style({
    display: "grid",
    gridTemplateColumns: `auto repeat(${THEME_SWATCH_FAMILIES.length}, 1fr)`,
    alignItems: "center",
    gap: themeVars.spacing.half,
});

export const themeSwatches = Object.fromEntries(
    THEME_SWATCH_FAMILIES.map((family) => [
        family,
        styleVariants(SWATCH_FAMILY_VARS[family], (color) => [
            colorInputSwatch,
            { width: "auto", height: themeVars.spacing.quad, background: color },
        ]),
    ]),
) as Record<ThemeSwatchFamily, Record<ThemeSwatchShade, string>>;

export const themeStyleRow = style([themeStyleEntries.pageContainer, { overflow: "hidden" }]);

export const themeStyleSampleBoundary = style([themeStyleBoundary, { isolation: "isolate" }]);

export const themeStyleSamples = style([
    themeStyleEntries.body,
    {
        display: "flex",
        flexDirection: "column",
        gap: themeVars.spacing.full,
        padding: themeVars.spacing.double,
    },
]);

export const themeStyleColumns = style({
    display: "grid",
    gridTemplateColumns: `repeat(auto-fill, minmax(${THEME_STYLE_COLUMN_MIN_WIDTH}px, 1fr))`,
    gap: themeVars.spacing.double,
});

export const themeStyleColumn = style([exampleContainer, { alignItems: "start", gap: themeVars.spacing.full }]);

export const themeStyleWideColumn = style({ gridColumn: "span 2" });

export const themeStyleColumnName = style({
    fontSize: themeVars.fontSize.small,
    opacity: 0.75,
});

export const themeStyleStateGrid = style({
    display: "grid",
    gridTemplateColumns: "repeat(2, auto)",
    width: "100%",
    alignItems: "center",
    gap: themeVars.spacing.full,
});

export const themeStyleFittedStateGrid = style({ justifyContent: "start" });

export const themeStyleBarStack = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
    width: "100%",
});

export const themeStyleBarCell = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.half,
    width: "100%",
});

export const themeStyleBarCaption = style({
    fontSize: themeVars.fontSize.xSmall,
    opacity: 0.75,
});

export const themeStyleHoveredOption = style({
    position: "relative",
    isolation: "isolate",
});

export const themeStyleHoveredFloater = style({
    position: "absolute",
    inset: 0,
    zIndex: -1,
    display: "grid",
    pointerEvents: "none",
});

export const themeStylePanel = style([
    themeStyleEntries.panel,
    {
        padding: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,
    },
]);

export const themeStyleDropZoneSample = style([
    themeStyleEntries.dropZone,
    {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: themeVars.spacing.quarter,
        paddingBlock: themeVars.spacing.double,
        paddingInline: themeVars.spacing.full,
        fontSize: themeVars.fontSize.small,
    },
]);

export const themeStyleTooltipSample = style({
    alignSelf: "center",
    paddingBlockEnd: themeVars.spacing.double,
});

export const themeStyleWideSample = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
    width: "100%",
});
