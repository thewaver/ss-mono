import { mount } from "svelte";

import { NavSettingsUtils } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import App from "./App/App.svelte";

document.documentElement.classList.add(PLAYGROUND_PALETTES[NavSettingsUtils.loadTheme()]);
document.documentElement.classList.add(PLAYGROUND_THEME_STYLES[NavSettingsUtils.loadThemeStyle()]);

queueMicrotask(() => mount(App, { target: document.getElementById("root")! }));
