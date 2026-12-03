import { createContext, useContext } from "solid-js";

import { PLAYGROUND_THEME_STYLE_SIZES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import type { ThemeStyleContextType } from "./ThemeStyle.contextSolid.types";
import { getAppliedThemeStyle } from "./ThemeStyleSolid.const";

const ThemeStyleContext = createContext<ThemeStyleContextType>();

export const ThemeStyleContextProvider = ThemeStyleContext.Provider;

export const useThemeStyleSizes = () => {
    const context = useContext(ThemeStyleContext);

    return () => PLAYGROUND_THEME_STYLE_SIZES[context?.themeStyle() ?? getAppliedThemeStyle()];
};
