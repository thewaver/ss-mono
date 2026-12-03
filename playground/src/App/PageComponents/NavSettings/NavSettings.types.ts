import type { PLAYGROUND_THEME_STYLES } from "../../ThemeStyles/ThemeStyle.const";

import type { PLAYGROUND_PALETTES } from "../../Theme.css";

export type PlaygroundTheme = keyof typeof PLAYGROUND_PALETTES;

export type PlaygroundThemeStyle = keyof typeof PLAYGROUND_THEME_STYLES;

export type ViewportAnchor = "none" | "auto" | 1080 | 1440;

export type NavSettingKey = "theme" | "themeStyle" | "viewportAnchor" | "showsDescriptionOnly";

export type NavSettingsOption<T> = {
    value: T;
    label: string;
};
