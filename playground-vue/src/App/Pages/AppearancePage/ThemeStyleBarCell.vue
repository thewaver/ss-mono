<script setup lang="ts">
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

import type { ThemeStyleStateProps } from "./AppearancePage.types";

defineProps<ThemeStyleStateProps>();
</script>

<template>
    <div :class="styles.themeStyleBarCell">
        <div :class="styles.themeStyleBarCaption">{{ state }}</div>

        <slot />
    </div>
</template>
