<script lang="ts">
    import { MediaQueryMonitorSvelteUtils, RadioGroup, SHAPE_REVEAL_DEFAULTS } from "@thewaver/ss-components-svelte";
    import {
        NO_MOTION_DURATION_MS,
        THEME_STYLE_OPTIONS,
        THEME_OPTIONS,
    } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.const";
    import type {
        PlaygroundThemeStyle,
        PlaygroundTheme,
    } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
    import {
        THEME_STYLE_ROW_GAP,
        THEME_STYLE_DESCRIPTION,
        THEME_DESCRIPTION,
        computeThemeStyleRowId,
        computeThemeRowId,
    } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

    import { getAppliedThemeStyle, revealThemeStyle } from "../../PageComponents/ThemeStyle/ThemeStyleSvelte.const.svelte";
    import { getAppliedTheme, revealTheme } from "../../PageComponents/Theme/ThemeSvelte.const.svelte";
    import ThemeStyleRow from "./ThemeStyleRow.svelte";
    import ThemeRow from "./ThemeRow.svelte";

    const getPrefersReducedMotion = MediaQueryMonitorSvelteUtils.createReducedMotion();

    const pickTheme = (nextTheme: PlaygroundTheme | undefined) => {
        if (nextTheme === undefined) return;

        void revealTheme(nextTheme, {
            origin: document.getElementById(computeThemeRowId(nextTheme)) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: getPrefersReducedMotion() ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    const pickThemeStyle = (nextThemeStyle: PlaygroundThemeStyle | undefined) => {
        if (nextThemeStyle === undefined) return;

        void revealThemeStyle(nextThemeStyle, {
            origin: document.getElementById(computeThemeStyleRowId(nextThemeStyle)) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: getPrefersReducedMotion() ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };
</script>

<div class={styles.appearancePage} data-view={"appearance"}>
    <h1 class={styles.appearanceTitle}>Appearance</h1>

    <section class={styles.appearanceSection}>
        <h2 class={styles.appearanceHeading}>Theme</h2>

        <p class={styles.appearanceDescription}>{THEME_DESCRIPTION}</p>

        <RadioGroup
            bind:value={getAppliedTheme, pickTheme}
            ariaLabel={"Theme"}
            orientation={"vertical"}
            gap={THEME_STYLE_ROW_GAP}
        >
            {#each THEME_OPTIONS as option (option.value)}
                <ThemeRow theme={option.value} label={option.label} />
            {/each}
        </RadioGroup>
    </section>

    <section class={styles.appearanceSection}>
        <h2 class={styles.appearanceHeading}>Theme style</h2>

        <p class={styles.appearanceDescription}>{THEME_STYLE_DESCRIPTION}</p>

        <RadioGroup
            bind:value={getAppliedThemeStyle, pickThemeStyle}
            ariaLabel={"Theme style"}
            orientation={"vertical"}
            gap={THEME_STYLE_ROW_GAP}
        >
            {#each THEME_STYLE_OPTIONS as option (option.value)}
                <ThemeStyleRow themeStyle={option.value} label={option.label} />
            {/each}
        </RadioGroup>
    </section>
</div>
