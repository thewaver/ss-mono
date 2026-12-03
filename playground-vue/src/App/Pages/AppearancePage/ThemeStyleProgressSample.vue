<script setup lang="ts">
import { Progress } from "@thewaver/ss-components-vue";
import { THEME_STYLE_SAMPLE_PROGRESS } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

import PageProgressContent from "../../StyledComponents/ProgressContent/ProgressContent.vue";
import type { ThemeStyleStateProps } from "./AppearancePage.types";
import ThemeStyleBarCell from "./ThemeStyleBarCell.vue";

withDefaults(defineProps<ThemeStyleStateProps>(), { hasError: undefined });
</script>

<template>
    <ThemeStyleBarCell :state="state">
        <Progress :value="THEME_STYLE_SAMPLE_PROGRESS" :has-error="hasError" :ariaLabel="state">
            <template #renderContent="progressState">
                <PageProgressContent :state="progressState" />
            </template>
        </Progress>
    </ThemeStyleBarCell>
</template>
