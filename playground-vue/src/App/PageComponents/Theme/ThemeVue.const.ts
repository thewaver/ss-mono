import { computed, shallowRef } from "vue";

import { type ShapeRevealOpts, ShapeRevealUtils } from "@thewaver/ss-components-vue";
import type { PlaygroundTheme } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { getRootClass, subscribeToRootClass } from "@thewaver/ss-playground/App/Theme.utils";

export const appliedTheme = shallowRef<PlaygroundTheme>(NavSettingsUtils.loadTheme());

const themeClass = shallowRef(getRootClass());

let isWatchingThemeClass = false;

const applyTheme = (theme: PlaygroundTheme) => {
    document.documentElement.classList.remove(...Object.values(PLAYGROUND_PALETTES));
    document.documentElement.classList.add(PLAYGROUND_PALETTES[theme]);
};

export const revealTheme = (theme: PlaygroundTheme, opts: ShapeRevealOpts) => {
    appliedTheme.value = theme;
    NavSettingsUtils.save("theme", theme);

    return ShapeRevealUtils.reveal(() => applyTheme(theme), opts);
};

export const getThemeClass = () => {
    if (!isWatchingThemeClass) {
        isWatchingThemeClass = true;
        subscribeToRootClass(() => {
            themeClass.value = getRootClass();
        });
    }

    return themeClass.value;
};

export const useThemed = <T>(compute: () => T) =>
    computed(() => {
        getThemeClass();

        return compute();
    });
