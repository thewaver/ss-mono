<script setup lang="ts">
import { SlideButton } from "@thewaver/ss-components-vue";
import { THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

import { useThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageSlideButtonContent from "../../StyledComponents/SlideButtonContent/SlideButtonContent.vue";
import type { ThemeStyleStateProps } from "./AppearancePage.types";

withDefaults(defineProps<ThemeStyleStateProps>(), { isDisabled: undefined, hasError: undefined });

const themeStyleSizes = useThemeStyleSizes();
</script>

<template>
    <SlideButton
        :ariaDescription="THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION"
        :thumb-size="themeStyleSizes.slideButton.thumb.width"
        :is-disabled="isDisabled"
        :has-error="hasError"
    >
        <template #renderContent="renderProps">
            <PageSlideButtonContent :render-props="renderProps">{{ state }}</PageSlideButtonContent>
        </template>
    </SlideButton>
</template>
