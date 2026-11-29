<script setup lang="ts">
import { FILLING_WIDTH, NO_PADDING } from "@thewaver/ss-playground/App/PageComponents/MeasureBox/MeasureBox.const";
import * as styles from "@thewaver/ss-playground/App/PageComponents/MeasureBox/MeasureBox.css";

import type { PageMeasureBoxProps } from "./MeasureBox.types";

const props = defineProps<PageMeasureBoxProps>();

const getWidth = () => {
    if (props.isFilling) return FILLING_WIDTH;

    return props.width === undefined ? undefined : `${props.width}px`;
};
</script>

<template>
    <div
        :class="[styles.measureBoxRoot, resize ? styles.measureBoxResizable : '']"
        data-measure-box=""
        :style="{
            width: getWidth(),
            height: height ? `${height}px` : height,
            padding: `${padding ?? NO_PADDING}px`,
            resize,
        }"
    >
        <slot />
    </div>
</template>
