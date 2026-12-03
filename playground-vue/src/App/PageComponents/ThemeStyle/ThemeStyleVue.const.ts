import { shallowRef } from "vue";

import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-vue";
import type { PlaygroundThemeStyle } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

export const appliedThemeStyle = shallowRef<PlaygroundThemeStyle>(NavSettingsUtils.loadThemeStyle());

const applyThemeStyle = (themeStyle: PlaygroundThemeStyle) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_THEME_STYLES));
    document.documentElement.classList.add(PLAYGROUND_THEME_STYLES[themeStyle]);
};

export const revealThemeStyle = (themeStyle: PlaygroundThemeStyle, opts: ShapeRevealOpts) => {
    appliedThemeStyle.value = themeStyle;
    NavSettingsUtils.save("themeStyle", themeStyle);

    return ShapeRevealUtils.reveal(() => applyThemeStyle(themeStyle), opts);
};
