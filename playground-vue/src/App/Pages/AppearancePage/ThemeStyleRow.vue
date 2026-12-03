<script setup lang="ts">
import { Radio } from "@thewaver/ss-components-vue";
import { computeThemeStyleRowId } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import PageRadioContent from "../../StyledComponents/RadioContent/RadioContent.vue";
import type { ThemeStyleRowProps } from "./AppearancePage.types";
import ThemeStyleSamples from "./ThemeStyleSamples.vue";

defineProps<ThemeStyleRowProps>();
</script>

<template>
    <Radio :value="themeStyle" :ariaLabel="label" sizing="fill">
        <template #renderContent="flags">
            <div :id="computeThemeStyleRowId(themeStyle)" :class="styles.themeStyleRow">
                <div :class="styles.themeStyleSampleBoundary">
                    <div :class="PLAYGROUND_THEME_STYLES[themeStyle]">
                        <div :class="styles.themeStyleSamples">
                            <PageRadioContent :flags="flags">{{ label }}</PageRadioContent>

                            <div :class="styles.themeStyleColumns" inert aria-hidden="true">
                                <ThemeStyleSamples :themeStyle="themeStyle" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </Radio>
</template>
