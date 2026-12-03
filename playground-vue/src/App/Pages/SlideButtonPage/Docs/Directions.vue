<script setup lang="ts">
import { shallowRef } from "vue";

import { SlideButton } from "@thewaver/ss-components-vue";
import { HOLD_ENTER_SPACE_SEND_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageSlideButtonContent from "../../../StyledComponents/SlideButtonContent/SlideButtonContent.vue";
import type { SlideButtonDirectionsDocsExampleProps } from "../SlideButtonPageVue.types";

type Props = SlideButtonDirectionsDocsExampleProps;

defineProps<Props>();

const themeStyleSizes = useThemeStyleSizes();

const sends = shallowRef(0);
</script>

<template>
    <div :dir="direction">
        <SlideButton
            :ariaDescription="HOLD_ENTER_SPACE_SEND_DESCRIPTION"
            :orientation="orientation"
            :thumb-size="themeStyleSizes.slideButton.thumb.width"
            @activate="() => void sends++"
        >
            <template #renderContent="renderProps">
                <PageSlideButtonContent :render-props="renderProps">{{
                    `Slide or hold (${sends})`
                }}</PageSlideButtonContent>
            </template>
        </SlideButton>
    </div>
</template>
