<script setup lang="ts">
import { shallowRef } from "vue";

import { TagInput } from "@thewaver/ss-components-vue";
import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
import { THEME_STYLE_SAMPLE_TAGS } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
import {
    FIELD_GAP,
    FIELD_PADDING,
} from "@thewaver/ss-playground/App/StyledComponents/TextFieldContent/TextFieldContent.css";

import { useThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageTagContent from "../../StyledComponents/TagInputContent/PageTagContent.vue";
import PageTagInputContent from "../../StyledComponents/TagInputContent/PageTagInputContent.vue";
import PageTagInputPlaceholder from "../../StyledComponents/TagInputContent/PageTagInputPlaceholder.vue";
import type { ThemeStyleStateProps } from "./AppearancePage.types";

withDefaults(defineProps<ThemeStyleStateProps>(), { isDisabled: undefined, hasError: undefined });

const themeStyleSizes = useThemeStyleSizes();

const value = shallowRef(THEME_STYLE_SAMPLE_TAGS);
</script>

<template>
    <TagInput
        v-model:value="value"
        :ariaLabel="state"
        :gap="FIELD_GAP"
        :padding="FIELD_PADDING"
        :min-height="themeStyleSizes.input.height"
        :is-disabled="isDisabled"
        :has-error="hasError"
        :compute-tag-aria-label="computeTagAriaLabel"
    >
        <template #renderContent="flags">
            <PageTagInputContent :flags="flags" />
        </template>

        <template #renderPlaceholder>
            <PageTagInputPlaceholder>{{ state }}</PageTagInputPlaceholder>
        </template>

        <template #renderTag="{ tag, flags }">
            <PageTagContent :flags="flags">{{ tag }}</PageTagContent>
        </template>
    </TagInput>
</template>
