import { createContext, useContext } from "react";

import { PLAYGROUND_THEME_STYLE_SIZES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import type { ThemeStyleContextType } from "./ThemeStyle.contextReact.types";
import { useAppliedThemeStyle } from "./ThemeStyleReact.const";

const ThemeStyleContext = createContext<ThemeStyleContextType | undefined>(undefined);

export const ThemeStyleContextProvider = ThemeStyleContext.Provider;

export const useThemeStyleSizes = () => {
    const context = useContext(ThemeStyleContext);
    const appliedThemeStyle = useAppliedThemeStyle();

    return PLAYGROUND_THEME_STYLE_SIZES[context?.themeStyle ?? appliedThemeStyle];
};
