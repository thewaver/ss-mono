<script setup lang="ts">
import { MediaQueryMonitorVueUtils, RadioGroup, SHAPE_REVEAL_DEFAULTS } from "@thewaver/ss-components-vue";
import {
    NO_MOTION_DURATION_MS,
    THEME_OPTIONS,
    THEME_STYLE_OPTIONS,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.const";
import type {
    PlaygroundTheme,
    PlaygroundThemeStyle,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import {
    THEME_DESCRIPTION,
    THEME_STYLE_DESCRIPTION,
    THEME_STYLE_ROW_GAP,
    computeThemeRowId,
    computeThemeStyleRowId,
} from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

import { appliedTheme, revealTheme } from "../../PageComponents/Theme/ThemeVue.const";
import { appliedThemeStyle, revealThemeStyle } from "../../PageComponents/ThemeStyle/ThemeStyleVue.const";
import ThemeRow from "./ThemeRow.vue";
import ThemeStyleRow from "./ThemeStyleRow.vue";

const prefersReducedMotion = MediaQueryMonitorVueUtils.useReducedMotion();

const pickTheme = (nextTheme: PlaygroundTheme) => {
    void revealTheme(nextTheme, {
        origin: document.getElementById(computeThemeRowId(nextTheme)) ?? SHAPE_REVEAL_DEFAULTS.origin,
        durationMs: prefersReducedMotion.value ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
    });
};

const pickThemeStyle = (nextThemeStyle: PlaygroundThemeStyle) => {
    void revealThemeStyle(nextThemeStyle, {
        origin: document.getElementById(computeThemeStyleRowId(nextThemeStyle)) ?? SHAPE_REVEAL_DEFAULTS.origin,
        durationMs: prefersReducedMotion.value ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
    });
};
</script>

<template>
    <div :class="styles.appearancePage" data-view="appearance">
        <h1 :class="styles.appearanceTitle">Appearance</h1>

        <section :class="styles.appearanceSection">
            <h2 :class="styles.appearanceHeading">Theme</h2>

            <p :class="styles.appearanceDescription">{{ THEME_DESCRIPTION }}</p>

            <RadioGroup
                :value="appliedTheme"
                ariaLabel="Theme"
                orientation="vertical"
                :gap="THEME_STYLE_ROW_GAP"
                @update:value="pickTheme"
            >
                <ThemeRow
                    v-for="option in THEME_OPTIONS"
                    :key="option.value"
                    :theme="option.value"
                    :label="option.label"
                />
            </RadioGroup>
        </section>

        <section :class="styles.appearanceSection">
            <h2 :class="styles.appearanceHeading">Theme style</h2>

            <p :class="styles.appearanceDescription">{{ THEME_STYLE_DESCRIPTION }}</p>

            <RadioGroup
                :value="appliedThemeStyle"
                ariaLabel="Theme style"
                orientation="vertical"
                :gap="THEME_STYLE_ROW_GAP"
                @update:value="pickThemeStyle"
            >
                <ThemeStyleRow
                    v-for="option in THEME_STYLE_OPTIONS"
                    :key="option.value"
                    :themeStyle="option.value"
                    :label="option.label"
                />
            </RadioGroup>
        </section>
    </div>
</template>
