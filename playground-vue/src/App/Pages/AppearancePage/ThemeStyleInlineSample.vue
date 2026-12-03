<script setup lang="ts">
import {
    THEME_STYLE_SAMPLE_INLINE_FLAGS,
    THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS,
} from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

import PageInlineEditContent from "../../StyledComponents/InlineEditContent/InlineEditContent.vue";
import type { ThemeStyleStateProps } from "./AppearancePage.types";

defineProps<ThemeStyleStateProps>();
</script>

<template>
    <PageInlineEditContent
        :flags="isHovered ? THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS : THEME_STYLE_SAMPLE_INLINE_FLAGS"
    >
        {{ state }}
    </PageInlineEditContent>
</template>
