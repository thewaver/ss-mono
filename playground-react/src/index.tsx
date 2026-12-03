import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import { App } from "./App/App";

document.documentElement.classList.add(PLAYGROUND_PALETTES[NavSettingsUtils.loadTheme()]);
document.documentElement.classList.add(PLAYGROUND_THEME_STYLES[NavSettingsUtils.loadThemeStyle()]);

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
