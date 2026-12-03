<script setup lang="ts">
import {
    THEME_STYLE_SAMPLE_HOVERED_FLAGS,
    THEME_STYLE_SAMPLE_HOVERED_OPTION,
} from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

import PageGlideFloater from "../../StyledComponents/GlideFloater/PageGlideFloater.vue";
import PageSelectOptionContent from "../../StyledComponents/SelectOptionContent/SelectOptionContent.vue";
import type { ThemeStyleListboxSampleProps } from "./AppearancePage.types";

defineProps<ThemeStyleListboxSampleProps>();
</script>

<template>
    <div :class="styles.themeStyleHoveredOption">
        <div v-if="isGliding" :class="styles.themeStyleHoveredFloater">
            <PageGlideFloater kind="highlight" :visibility-target="1" :transition-duration-ms="0" />
        </div>

        <PageSelectOptionContent
            :has-hover-floater="isGliding"
            :has-selection-floater="isGliding"
            :flags="THEME_STYLE_SAMPLE_HOVERED_FLAGS"
            >{{ THEME_STYLE_SAMPLE_HOVERED_OPTION }}</PageSelectOptionContent
        >
    </div>
</template>
