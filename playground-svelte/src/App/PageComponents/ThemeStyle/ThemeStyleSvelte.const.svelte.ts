import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-svelte";
import type { PlaygroundThemeStyle } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

let appliedThemeStyle = $state<PlaygroundThemeStyle>(NavSettingsUtils.loadThemeStyle());

const applyThemeStyle = (themeStyle: PlaygroundThemeStyle) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_THEME_STYLES));
    document.documentElement.classList.add(PLAYGROUND_THEME_STYLES[themeStyle]);
};

export const getAppliedThemeStyle = () => appliedThemeStyle;

export const revealThemeStyle = (themeStyle: PlaygroundThemeStyle, opts: ShapeRevealOpts) => {
    appliedThemeStyle = themeStyle;
    NavSettingsUtils.save("themeStyle", themeStyle);

    return ShapeRevealUtils.reveal(() => applyThemeStyle(themeStyle), opts);
};
