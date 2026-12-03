import { createContext } from "svelte";

import { PLAYGROUND_THEME_STYLE_SIZES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import type { ThemeStyleContextType } from "./ThemeStyle.contextSvelte.types";
import { getAppliedThemeStyle } from "./ThemeStyleSvelte.const.svelte";

const [getContext, setContext, hasContext] = createContext<ThemeStyleContextType>();

export const setThemeStyleContext = (context: ThemeStyleContextType) => setContext(context);

export const getThemeStyleSizes = () => {
    const context = hasContext() ? getContext() : undefined;

    return () => PLAYGROUND_THEME_STYLE_SIZES[context?.themeStyle ?? getAppliedThemeStyle()];
};
