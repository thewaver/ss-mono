import type { Color } from "@thewaver/ss-utils";

import type { ColorFamily, ThemeColorFamily } from "./Theme.types";

const toHslCss = (hsl: Color.HSL) => `hsl(${hsl.h} ${hsl.s}% ${hsl.l}%)`;

export const toCssFamily = (family: ColorFamily): ThemeColorFamily => ({
    dark: toHslCss(family.dark),
    main: toHslCss(family.main),
    light: toHslCss(family.light),
    contrast: toHslCss(family.contrast),
});

const rootClassListeners = new Set<() => void>();

let rootClassObserver: MutationObserver | undefined;

export const getRootClass = () => document.documentElement.className;

export const subscribeToRootClass = (listener: () => void) => {
    rootClassListeners.add(listener);

    if (!rootClassObserver) {
        rootClassObserver = new MutationObserver(() => rootClassListeners.forEach((notify) => notify()));
        rootClassObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    }

    return () => {
        rootClassListeners.delete(listener);
    };
};
