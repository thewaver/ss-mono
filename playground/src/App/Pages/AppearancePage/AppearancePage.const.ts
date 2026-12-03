import type { InteractionFlags, SelectOptionFlags, SortableItemFlags } from "@thewaver/ss-components";
import type { ShapeArrowAim, Size2d } from "@thewaver/ss-utils";

import type { PlaygroundTheme, PlaygroundThemeStyle } from "../../PageComponents/NavSettings/NavSettings.types";
import type { ThemeSwatchFamily, ThemeSwatchShade } from "./AppearancePage.types";

export const THEME_STYLE_ROW_GAP = 20;

export const THEME_SWATCH_FAMILIES: ThemeSwatchFamily[] = [
    "primary",
    "secondary",
    "info",
    "success",
    "alert",
    "error",
    "level0",
    "level1",
    "level2",
];

export const THEME_SWATCH_SHADES: ThemeSwatchShade[] = ["dark", "main", "light", "contrast"];

export const THEME_STYLE_COLUMN_MIN_WIDTH = 320;

export const THEME_STYLE_SAMPLE_TABS = [
    { value: "Selected" },
    { value: "Plain" },
    { value: "Disabled", isDisabled: true },
];

export const THEME_STYLE_SAMPLE_SELECTED_TAB = "Selected";

export const THEME_STYLE_SAMPLE_TAB_PANEL = "The panel of the selected tab.";

export const THEME_STYLE_SAMPLE_OPTIONS = [
    { value: "Selected" },
    { value: "Plain" },
    { value: "Disabled", isDisabled: true },
];

export const THEME_STYLE_SAMPLE_SELECTED_OPTION = "Selected";

export const THEME_STYLE_SAMPLE_SPLIT = [0.5, 0.5];

export const THEME_STYLE_SAMPLE_HOVERED_OPTION = "Hovered";

export const THEME_STYLE_SAMPLE_HOVERED_FLAGS: InteractionFlags<SelectOptionFlags> = {
    isHovered: true,
    isHighlighted: false,
    isSelected: false,
};

export const THEME_STYLE_SAMPLE_STATIC_ITEMS: { state: string; flags: InteractionFlags<SortableItemFlags> }[] = [
    { state: "Default", flags: { isCarried: false, isLandingBefore: false } },
    { state: "Hovered", flags: { isCarried: false, isLandingBefore: false, isHovered: true } },
    { state: "Carried", flags: { isCarried: true, isLandingBefore: false } },
    { state: "Disabled", flags: { isCarried: false, isLandingBefore: false, isDisabled: true } },
];

export const THEME_STYLE_SAMPLE_INLINE_FLAGS: InteractionFlags = {};

export const THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS: InteractionFlags = { isHovered: true };

export const THEME_STYLE_SAMPLE_DROP_PROMPT = "Drop files here";

export const THEME_STYLE_SAMPLE_TOOLTIP_TEXT = "A tooltip, pointing down.";

export const computeThemeStyleSampleTooltipAim = (size: Size2d): ShapeArrowAim => ({
    point: { x: size.width * 0.5, y: size.height },
    angle: 90,
});

export const THEME_STYLE_SAMPLE_SECTIONS = [
    { value: "Open" },
    { value: "Closed" },
    { value: "Disabled", isDisabled: true },
];

export const THEME_STYLE_SAMPLE_EXPANDED_SECTIONS = ["Open"];

export const THEME_STYLE_SAMPLE_SECTION_BODY = "The body of the open section.";

export const THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION = "Hold Enter or Space to confirm.";

export const THEME_STYLE_SAMPLE_TAGS = ["solid", "vite"];

export const THEME_STYLE_SAMPLE_PROGRESS = 0.6;

export const THEME_STYLE_SAMPLE_RANGE = 40;

export const computeThemeStyleRowId = (themeStyle: PlaygroundThemeStyle) => `theme-style-row-${themeStyle}`;

export const computeThemeRowId = (theme: PlaygroundTheme) => `theme-row-${theme}`;

export const THEME_DESCRIPTION =
    "A theme decides the playground's colors. Each row shows one theme: a column per color, a line per shade; picking a row applies it to every page.";

export const THEME_STYLE_DESCRIPTION =
    "A theme style decides how the playground is drawn: the shapes, borders, shadows and fonts of its controls, and where the theme's colors go. Each row shows the controls in one theme style; picking a row applies it to every page. Custom Essential layouts and Exotic components are mostly excluded though, due to their specialized painters.";
