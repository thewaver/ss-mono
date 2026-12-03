import { useSyncExternalStore } from "react";

import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-react";
import type { PlaygroundThemeStyle } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

let appliedThemeStyle: PlaygroundThemeStyle = NavSettingsUtils.loadThemeStyle();

const listeners = new Set<() => void>();

const applyThemeStyle = (themeStyle: PlaygroundThemeStyle) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_THEME_STYLES));
    document.documentElement.classList.add(PLAYGROUND_THEME_STYLES[themeStyle]);
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
};

export const getAppliedThemeStyle = () => appliedThemeStyle;

export const useAppliedThemeStyle = () => useSyncExternalStore(subscribe, getAppliedThemeStyle);

export const revealThemeStyle = (themeStyle: PlaygroundThemeStyle, opts: ShapeRevealOpts) => {
    appliedThemeStyle = themeStyle;
    NavSettingsUtils.save("themeStyle", themeStyle);
    listeners.forEach((listener) => listener());

    return ShapeRevealUtils.reveal(() => applyThemeStyle(themeStyle), opts);
};
