import type { Color } from "@thewaver/ss-utils";

export type ColorFamily = { dark: Color.HSL; main: Color.HSL; light: Color.HSL; contrast: Color.HSL };

export type ThemeColorFamily = { dark: string; main: string; light: string; contrast: string };

export type ThemeValues = {
    spacing: { quarter: string; half: string; full: string; double: string; quad: string };
    fontSize: { xSmall: string; small: string; medium: string; large: string; xLarge: string };
    borderRadius: { half: string; full: string };
    hover: { filter: string };
    active: { filter: string };
    disabled: { opacity: string; filter: string };
    animation: { fast: string; move: string };
    color: {
        scheme: string;
        primary: ThemeColorFamily;
        secondary: ThemeColorFamily;
        info: ThemeColorFamily;
        success: ThemeColorFamily;
        alert: ThemeColorFamily;
        error: ThemeColorFamily;
        outline: string;
        layers: { level0: ThemeColorFamily; level1: ThemeColorFamily; level2: ThemeColorFamily };
    };
};
