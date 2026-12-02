import type { Color } from "@thewaver/ss-utils";

import { toCssFamily } from "./Theme.utils";

export const BORDER_RADIUS_HALF = 5;
export const BORDER_RADIUS_FULL = 10;

export type ColorFamily = { dark: Color.HSL; main: Color.HSL; light: Color.HSL; contrast: Color.HSL };

const SHARED_PALETTE = {
    scheme: "dark",
    info: {
        dark: "hsl(210, 100%, 50%)",
        main: "hsl(210, 100%, 60%)",
        light: "hsl(210, 100%, 70%)",
        contrast: "hsl(210, 100%, 0%)",
    },
    success: {
        dark: "hsl(90, 100%, 40%)",
        main: "hsl(90, 100%, 50%)",
        light: "hsl(90, 100%, 60%)",
        contrast: "hsl(90, 100%, 0%)",
    },
    alert: {
        dark: "hsl(45, 100%, 40%)",
        main: "hsl(45, 100%, 50%)",
        light: "hsl(45, 100%, 60%)",
        contrast: "hsl(45, 100%, 0%)",
    },
    error: {
        dark: "hsl(15, 100%, 50%)",
        main: "hsl(15, 100%, 60%)",
        light: "hsl(15, 100%, 70%)",
        contrast: "hsl(15, 100%, 0%)",
    },
    outline: {
        main: "rgb(255, 0, 255)",
    },
};

export const SHARED_THEME_VALUES = {
    spacing: {
        quarter: "2px",
        half: "4px",
        full: "8px",
        double: "16px",
        quad: "32px",
    },
    fontSize: {
        xSmall: "0.75rem",
        small: "0.875rem",
        medium: "1rem",
        large: "1.5rem",
        xLarge: "2rem",
    },
    borderRadius: {
        half: `${BORDER_RADIUS_HALF}px`,
        full: `${BORDER_RADIUS_FULL}px`,
    },
    hover: {
        filter: "brightness(125%)",
    },
    active: {
        filter: "brightness(75%)",
    },
    disabled: {
        opacity: "0.5",
        filter: "saturate(0.5)",
    },
    animation: {
        duration: "100ms",
    },
} as const;

export const DEFAULT_PALETTE = {
    color: {
        ...SHARED_PALETTE,
        primary: {
            dark: { h: 0, s: 0, l: 70 },
            main: { h: 0, s: 0, l: 80 },
            light: { h: 0, s: 0, l: 90 },
            contrast: { h: 0, s: 0, l: 0 },
        },
        layers: {
            level0: {
                dark: "rgb(0, 0, 0)",
                main: "rgb(12, 12, 12)",
                light: "rgb(24, 24, 24)",
                contrast: "rgb(255, 255, 255)",
            },
            level1: {
                dark: "rgb(36, 36, 36)",
                main: "rgb(48, 48, 48)",
                light: "rgb(60, 60, 60)",
                contrast: "rgb(255, 255, 255)",
            },
            level2: {
                dark: "rgb(72, 72, 72)",
                main: "rgb(84, 84, 84)",
                light: "rgb(96, 96, 96)",
                contrast: "rgb(255, 255, 255)",
            },
        },
    },
} as const;

const CONTRAST_PALETTE = {
    color: {
        ...SHARED_PALETTE,
        primary: {
            dark: { h: 120, s: 100, l: 40 },
            main: { h: 120, s: 100, l: 50 },
            light: { h: 120, s: 100, l: 60 },
            contrast: { h: 90, s: 100, l: 0 },
        },
        layers: {
            level0: {
                dark: "hsl(210, 100%, 10%)",
                main: "hsl(210, 100%, 20%)",
                light: "hsl(210, 100%, 30%)",
                contrast: "hsl(210, 100%, 90%)",
            },
            level1: {
                dark: "hsl(30, 100%, 10%)",
                main: "hsl(30, 100%, 20%)",
                light: "hsl(30, 100%, 30%)",
                contrast: "hsl(30, 100%, 90%)",
            },
            level2: {
                dark: "hsl(300, 100%, 10%)",
                main: "hsl(300, 100%, 20%)",
                light: "hsl(300, 100%, 30%)",
                contrast: "hsl(300, 100%, 90%)",
            },
        },
    },
} as const;

const PRIMARY_GOLD: ColorFamily = {
    dark: { h: 45, s: 100, l: 40 },
    main: { h: 45, s: 100, l: 50 },
    light: { h: 45, s: 100, l: 60 },
    contrast: { h: 45, s: 100, l: 0 },
};

const PRIMARY_LIME: ColorFamily = {
    dark: { h: 75, s: 100, l: 40 },
    main: { h: 75, s: 100, l: 50 },
    light: { h: 75, s: 100, l: 60 },
    contrast: { h: 75, s: 100, l: 0 },
};

const PRIMARY_CYAN: ColorFamily = {
    dark: { h: 180, s: 100, l: 40 },
    main: { h: 180, s: 100, l: 50 },
    light: { h: 180, s: 100, l: 60 },
    contrast: { h: 180, s: 100, l: 0 },
};

const PRIMARY_PINK: ColorFamily = {
    dark: { h: 330, s: 100, l: 70 },
    main: { h: 330, s: 100, l: 75 },
    light: { h: 330, s: 100, l: 80 },
    contrast: { h: 330, s: 100, l: 0 },
};

const SURFACE_CHESTNUT: ColorFamily = {
    dark: { h: 30, s: 20, l: 15 },
    main: { h: 30, s: 20, l: 20 },
    light: { h: 30, s: 20, l: 25 },
    contrast: { h: 30, s: 100, l: 95 },
};

const SURFACE_OLIVE: ColorFamily = {
    dark: { h: 90, s: 20, l: 15 },
    main: { h: 90, s: 20, l: 20 },
    light: { h: 90, s: 20, l: 25 },
    contrast: { h: 90, s: 100, l: 95 },
};

const SURFACE_SLATE: ColorFamily = {
    dark: { h: 210, s: 20, l: 15 },
    main: { h: 210, s: 20, l: 20 },
    light: { h: 210, s: 20, l: 25 },
    contrast: { h: 210, s: 100, l: 95 },
};

const SURFACE_PLUM: ColorFamily = {
    dark: { h: 300, s: 20, l: 15 },
    main: { h: 300, s: 20, l: 20 },
    light: { h: 300, s: 20, l: 25 },
    contrast: { h: 300, s: 100, l: 95 },
};

export const PRIMARIES = {
    gold: PRIMARY_GOLD,
    lime: PRIMARY_LIME,
    cyan: PRIMARY_CYAN,
    pink: PRIMARY_PINK,
};

const SURFACES = {
    chestnut: SURFACE_CHESTNUT,
    olive: SURFACE_OLIVE,
    slate: SURFACE_SLATE,
    plum: SURFACE_PLUM,
};

type SurfaceName = keyof typeof SURFACES;

type PrimaryName = keyof typeof PRIMARIES;

const SURFACE_PRIMARY_SUPPORT = {
    chestnut: ["gold"],
    olive: ["lime"],
    slate: ["cyan"],
    plum: ["pink"],
} as const satisfies Record<SurfaceName, readonly PrimaryName[]>;

export type MixedPaletteName = {
    [S2 in SurfaceName]: `${Exclude<SurfaceName, S2>}_${S2}_${(typeof SURFACE_PRIMARY_SUPPORT)[S2][number]}`;
}[SurfaceName];

const toMixedPalette = (S1: ColorFamily, S2: ColorFamily, primary: ColorFamily) => ({
    color: {
        ...SHARED_PALETTE,
        primary,
        layers: {
            level0: toCssFamily({
                dark: { ...S1.dark, s: S1.dark.s - 5, l: S2.dark.l - 5 },
                main: { ...S1.main, s: S1.main.s - 5, l: S2.main.l - 5 },
                light: { ...S1.light, s: S1.light.s - 5, l: S2.light.l - 5 },
                contrast: S1.contrast,
            }),
            level1: toCssFamily(S2),
            level2: toCssFamily({
                dark: { ...S2.dark, s: S1.dark.s + 0, l: S2.dark.l + 5 },
                main: { ...S2.main, s: S1.main.s + 0, l: S2.main.l + 5 },
                light: { ...S2.light, s: S1.light.s + 0, l: S2.light.l + 5 },
                contrast: S2.contrast,
            }),
        },
    },
});

const MIXED_PALETTES = Object.fromEntries(
    Object.entries(SURFACES).flatMap(([name1, S1]) =>
        Object.entries(SURFACES)
            //.filter(([name2]) => name1 !== name2)
            .flatMap(([name2, S2]) =>
                Object.entries(PRIMARIES)
                    .filter(([primaryName]) =>
                        (SURFACE_PRIMARY_SUPPORT[name2 as SurfaceName] as readonly PrimaryName[]).includes(
                            primaryName as PrimaryName,
                        ),
                    )
                    .map(([primaryName, primary]) => [
                        `${name1}_${name2}_${primaryName}`,
                        toMixedPalette(S1, S2, primary),
                    ]),
            ),
    ),
) as Record<MixedPaletteName, ReturnType<typeof toMixedPalette>>;

export const ALL_PALETTES = {
    default: DEFAULT_PALETTE,
    contrast: CONTRAST_PALETTE,
    ...MIXED_PALETTES,
};
