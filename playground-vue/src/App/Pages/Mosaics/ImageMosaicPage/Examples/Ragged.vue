<script setup lang="ts">
import { ImageMosaic } from "@thewaver/ss-components-vue";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";

import type { RaggedExampleProps } from "../ImageMosaicPageVue.types";

type Props = RaggedExampleProps;

defineProps<Props>();
</script>

<template>
    <ImageMosaic
        :sources="sources"
        :gap="gap"
        :size-anchor="sizeAnchor"
        :transition-duration-ms="transitionDurationMs"
        :target-aspect-ratio="MosaicImages.SAMPLE_TARGETS[shapeKey]"
        contour="ragged"
        :orientation="orientation"
        :is-reordered="isReordered"
        :origin="origin"
    />
</template>
