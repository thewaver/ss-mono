<script setup lang="ts">
import { shallowRef } from "vue";

import { Range } from "@thewaver/ss-components-vue";
import { THEME_STYLE_SAMPLE_RANGE } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

import { useThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageRangeContent from "../../StyledComponents/RangeContent/RangeContent.vue";
import type { ThemeStyleStateProps } from "./AppearancePage.types";
import ThemeStyleBarCell from "./ThemeStyleBarCell.vue";

withDefaults(defineProps<ThemeStyleStateProps>(), { isDisabled: undefined, hasError: undefined });

const themeStyleSizes = useThemeStyleSizes();

const value = shallowRef(THEME_STYLE_SAMPLE_RANGE);
</script>

<template>
    <ThemeStyleBarCell :state="state">
        <Range
            v-model:value="value"
            :ariaLabel="state"
            :is-disabled="isDisabled"
            :has-error="hasError"
            :thumb-size="themeStyleSizes.range.thumb.width"
        >
            <template #renderContent="renderProps">
                <PageRangeContent :render-props="renderProps" />
            </template>
        </Range>
    </ThemeStyleBarCell>
</template>
