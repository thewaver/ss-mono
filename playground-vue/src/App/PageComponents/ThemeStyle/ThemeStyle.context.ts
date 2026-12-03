import { type InjectionKey, computed, inject, provide } from "vue";

import { PLAYGROUND_THEME_STYLE_SIZES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import type { ThemeStyleContextType } from "./ThemeStyle.contextVue.types";
import { appliedThemeStyle } from "./ThemeStyleVue.const";

const THEME_STYLE_CONTEXT_KEY: InjectionKey<ThemeStyleContextType> = Symbol("ThemeStyleContext");

export const provideThemeStyleContext = (value: ThemeStyleContextType) => provide(THEME_STYLE_CONTEXT_KEY, value);

export const useThemeStyleSizes = () => {
    const context = inject(THEME_STYLE_CONTEXT_KEY, undefined);

    return computed(() => PLAYGROUND_THEME_STYLE_SIZES[context?.themeStyle ?? appliedThemeStyle.value]);
};
