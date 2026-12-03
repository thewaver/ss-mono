import type { Accessor } from "solid-js";

import type { PlaygroundThemeStyle } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";

export type ThemeStyleContextType = {
    themeStyle: Accessor<PlaygroundThemeStyle>;
};
