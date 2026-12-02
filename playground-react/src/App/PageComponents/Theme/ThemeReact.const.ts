import { useMemo, useSyncExternalStore } from "react";

import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-react";
import type { PlaygroundTheme } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { getRootClass, subscribeToRootClass } from "@thewaver/ss-playground/App/Theme.utils";

let appliedTheme: PlaygroundTheme = NavSettingsUtils.loadTheme();

const listeners = new Set<() => void>();

const applyTheme = (theme: PlaygroundTheme) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_PALETTES));
    document.documentElement.classList.add(PLAYGROUND_PALETTES[theme]);
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
};

export const getAppliedTheme = () => appliedTheme;

export const useAppliedTheme = () => useSyncExternalStore(subscribe, getAppliedTheme);

export const useThemeClass = () => useSyncExternalStore(subscribeToRootClass, getRootClass);

export const useThemed = <T>(compute: () => T) => {
    const themeClass = useThemeClass();

    return useMemo(compute, [themeClass]);
};

export const revealTheme = (theme: PlaygroundTheme, opts: ShapeRevealOpts) => {
    appliedTheme = theme;
    NavSettingsUtils.save("theme", theme);
    listeners.forEach((listener) => listener());

    return ShapeRevealUtils.reveal(() => applyTheme(theme), opts);
};
