import type { ThemeStyleSizes } from "./ThemeStyle.types";

import { acrylic, acrylicSizes } from "./Variants/Acrylic.css";
import { blocky, blockySizes } from "./Variants/Blocky.css";
import { cartoon, cartoonSizes } from "./Variants/Cartoon.css";
import { flat, flatSizes } from "./Variants/Flat.css";
import { glossy, glossySizes } from "./Variants/Glossy.css";
import { shaded, shadedSizes } from "./Variants/Shaded.css";
import { tek, tekSizes } from "./Variants/Tek.css";
import { terminal, terminalSizes } from "./Variants/Terminal.css";
import { xenon, xenonSizes } from "./Variants/Xenon.css";

export const PLAYGROUND_THEME_STYLES = {
    acrylic,
    blocky,
    cartoon,
    flat,
    glossy,
    shaded,
    terminal,
    tek,
    xenon,
};

export const DEFAULT_THEME_STYLE: keyof typeof PLAYGROUND_THEME_STYLES = "shaded";

export const PLAYGROUND_THEME_STYLE_SIZES: Record<keyof typeof PLAYGROUND_THEME_STYLES, ThemeStyleSizes> = {
    acrylic: acrylicSizes,
    blocky: blockySizes,
    cartoon: cartoonSizes,
    flat: flatSizes,
    glossy: glossySizes,
    shaded: shadedSizes,
    terminal: terminalSizes,
    tek: tekSizes,
    xenon: xenonSizes,
};
