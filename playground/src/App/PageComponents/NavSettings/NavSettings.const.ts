import { ALL_PALETTES } from "../../Theme.const";
import type { NavSettingsOption, PlaygroundTheme, PlaygroundThemeStyle, ViewportAnchor } from "./NavSettings.types";

export const DEFAULT_VIEWPORT_ANCHOR: ViewportAnchor = "auto";

export const DEFAULT_THEME: PlaygroundTheme = "slate_chestnut_gold";

export const NAV_SETTINGS_STORAGE_PREFIX = "ssPlayground.";

export const SHOWS_DESCRIPTION_ONLY_OPTIONS = [true, false];

export const THEME_FIELD_ID = "playgroundTheme";

export const THEME_STYLE_FIELD_ID = "playgroundThemeStyle";

export const VIEWPORT_ANCHOR_OPTIONS: NavSettingsOption<ViewportAnchor>[] = [
    { value: "none", label: "None" },
    { value: "auto", label: "Auto" },
    { value: 1080, label: "1080p" },
    { value: 1440, label: "1440p" },
];

export const THEME_OPTIONS: NavSettingsOption<PlaygroundTheme>[] = [
    { value: "default", label: "Default" },
    { value: "contrast", label: "Contrast" },
    ...(Object.keys(ALL_PALETTES) as PlaygroundTheme[])
        .filter((theme) => theme !== "default" && theme !== "contrast")
        .map((theme) => ({ value: theme, label: theme })),
];

export const THEME_STYLE_OPTIONS: NavSettingsOption<PlaygroundThemeStyle>[] = [
    { value: "acrylic", label: "Acrylic" },
    { value: "blocky", label: "Blocky" },
    { value: "cartoon", label: "Cartoon" },
    { value: "flat", label: "Flat" },
    { value: "glossy", label: "Glossy" },
    { value: "shaded", label: "Shaded" },
    { value: "tek", label: "Tek" },
    { value: "terminal", label: "Terminal" },
    { value: "xenon", label: "Xenon" },
];

export const NO_MOTION_DURATION_MS = 0;
