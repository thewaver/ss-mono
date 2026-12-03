<script setup lang="ts">
import { shallowRef } from "vue";

import { Button, SlideButton } from "@thewaver/ss-components-vue";
import { HOLD_ENTER_SPACE_ARM_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";
import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

import PageControlRow from "../../../PageComponents/ControlRow/PageControlRow.vue";
import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageControlButtonContent from "../../../StyledComponents/ControlButtonContent/ControlButtonContent.vue";
import PageSlideButtonContent from "../../../StyledComponents/SlideButtonContent/SlideButtonContent.vue";

const themeStyleSizes = useThemeStyleSizes();

const isArmed = shallowRef(false);
</script>

<template>
    <PageControlRow>
        <SlideButton
            :ariaDescription="HOLD_ENTER_SPACE_ARM_DESCRIPTION"
            :is-pressed="isArmed"
            :thumb-size="themeStyleSizes.slideButton.thumb.width"
            @activate="isArmed = true"
        >
            <template #renderContent="renderProps">
                <PageSlideButtonContent :render-props="renderProps">Slide or hold</PageSlideButtonContent>
            </template>
        </SlideButton>

        <Button :is-disabled="!isArmed" ariaLabel="Reset" @click="() => void (isArmed = false)">
            <template #renderContent="flags">
                <PageControlButtonContent :flags="flags" :glyph="CONTROL_GLYPHS.replay" />
            </template>
        </Button>
    </PageControlRow>
</template>
