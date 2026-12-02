import { createSignal } from "solid-js";

import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-solid";
import type { PlaygroundTheme } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { getRootClass, subscribeToRootClass } from "@thewaver/ss-playground/App/Theme.utils";

const [getAppliedTheme, setAppliedTheme] = createSignal<PlaygroundTheme>(NavSettingsUtils.loadTheme());

const applyTheme = (theme: PlaygroundTheme) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_PALETTES));
    document.documentElement.classList.add(PLAYGROUND_PALETTES[theme]);
};

const [getRootClassName, setRootClassName] = createSignal(getRootClass());

let isWatchingThemeClass = false;

export { getAppliedTheme };

export const getThemeClass = () => {
    if (!isWatchingThemeClass) {
        isWatchingThemeClass = true;
        subscribeToRootClass(() => setRootClassName(getRootClass()));
    }

    return getRootClassName();
};

export const trackTheme = <T>(compute: () => T) => {
    getThemeClass();

    return compute();
};

export const revealTheme = (theme: PlaygroundTheme, opts: ShapeRevealOpts) => {
    setAppliedTheme(theme);
    NavSettingsUtils.save("theme", theme);

    return ShapeRevealUtils.reveal(() => applyTheme(theme), opts);
};
