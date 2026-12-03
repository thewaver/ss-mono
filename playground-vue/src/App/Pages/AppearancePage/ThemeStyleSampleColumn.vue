<script setup lang="ts">
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

import PageLayer from "../../PageComponents/Layer/Layer.vue";
import { useNextLayerClass } from "../../StyledComponents/Layer/Layer.context";
import type { ThemeStyleSampleColumnProps } from "./AppearancePage.types";

defineProps<ThemeStyleSampleColumnProps>();

const nextLayerClass = useNextLayerClass();
</script>

<template>
    <div :class="[styles.themeStyleColumn, nextLayerClass, isWide && styles.themeStyleWideColumn]">
        <PageLayer>
            <div :class="styles.themeStyleColumnName">{{ name }}</div>

            <slot />
        </PageLayer>
    </div>
</template>
