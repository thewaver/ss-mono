import type {
    PlaygroundTheme,
    PlaygroundThemeStyle,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";

export type ThemeStyleRowProps = {
    themeStyle: PlaygroundThemeStyle;
    label: string;
};

export type ThemeRowProps = {
    theme: PlaygroundTheme;
    label: string;
};

export type ThemeStyleSamplesProps = {
    themeStyle: PlaygroundThemeStyle;
};

export type ThemeStyleSampleColumnProps = {
    name: string;
    isWide?: boolean;
};

export type ThemeStyleStateGridProps = {
    isFitted?: boolean;
};

export type ThemeStyleHoveredOptionProps = {
    isGliding?: boolean;
};

export type ThemeStyleStateProps = {
    state: string;
    isHovered?: boolean;
    isReceiving?: boolean;
    isPressed?: boolean;
    isChecked?: boolean;
    isMixed?: boolean;
    isReadOnly?: boolean;
    isDisabled?: boolean;
    hasError?: boolean;
};
