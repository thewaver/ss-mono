<script setup lang="ts">
import { shallowRef } from "vue";

import { Listbox } from "@thewaver/ss-components-vue";
import {
    THEME_STYLE_SAMPLE_OPTIONS,
    THEME_STYLE_SAMPLE_SELECTED_OPTION,
} from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

import PageGlideFloater from "../../StyledComponents/GlideFloater/PageGlideFloater.vue";
import PageListboxSurface from "../../StyledComponents/ListboxSurface/ListboxSurface.vue";
import PageSelectOptionContent from "../../StyledComponents/SelectOptionContent/SelectOptionContent.vue";
import type { ThemeStyleListboxSampleProps } from "./AppearancePage.types";
import ThemeStyleHoveredOption from "./ThemeStyleHoveredOption.vue";

defineProps<ThemeStyleListboxSampleProps>();

const value = shallowRef<string | undefined>(THEME_STYLE_SAMPLE_SELECTED_OPTION);
</script>

<template>
    <PageListboxSurface>
        <Listbox
            v-model:value="value"
            :options="THEME_STYLE_SAMPLE_OPTIONS"
            :ariaLabel="isGliding ? 'Listbox' : 'Listbox without floater'"
        >
            <template #renderOption="{ option, flags }">
                <PageSelectOptionContent
                    :has-hover-floater="isGliding"
                    :has-selection-floater="isGliding"
                    :flags="flags"
                    >{{ option.value }}</PageSelectOptionContent
                >
            </template>

            <template v-if="isGliding" #renderSelectionFloater="floater">
                <PageGlideFloater kind="selection" v-bind="floater" />
            </template>

            <template v-if="isGliding" #renderHighlightFloater="floater">
                <PageGlideFloater kind="highlight" v-bind="floater" />
            </template>
        </Listbox>

        <ThemeStyleHoveredOption :is-gliding="isGliding" />
    </PageListboxSurface>
</template>
