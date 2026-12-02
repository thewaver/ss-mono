import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-svelte";
import type { PlaygroundTheme } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { getRootClass, subscribeToRootClass } from "@thewaver/ss-playground/App/Theme.utils";

let appliedTheme = $state<PlaygroundTheme>(NavSettingsUtils.loadTheme());

let themeClass = $state(getRootClass());

let isWatchingThemeClass = false;

const applyTheme = (theme: PlaygroundTheme) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_PALETTES));
    document.documentElement.classList.add(PLAYGROUND_PALETTES[theme]);
};

export const getAppliedTheme = () => appliedTheme;

export const revealTheme = (theme: PlaygroundTheme, opts: ShapeRevealOpts) => {
    appliedTheme = theme;
    NavSettingsUtils.save("theme", theme);

    return ShapeRevealUtils.reveal(() => applyTheme(theme), opts);
};

export const getThemeClass = () => {
    if (!isWatchingThemeClass) {
        isWatchingThemeClass = true;
        subscribeToRootClass(() => {
            themeClass = getRootClass();
        });
    }

    return themeClass;
};

export const trackTheme = <T>(compute: () => T) => {
    getThemeClass();

    return compute();
};
