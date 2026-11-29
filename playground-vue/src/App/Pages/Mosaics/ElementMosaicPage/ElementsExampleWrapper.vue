<script setup lang="ts">
import { computed, shallowRef } from "vue";

import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import { MOSAIC_EXTENT, TILES } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.vue";
import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.vue";
import PageMosaicOriginKnobs from "../MosaicOriginKnobs.vue";
import type { MosaicSharedProps } from "../MosaicsVue.types";
import ElementsExample from "./Examples/Elements.vue";

const props = defineProps<MosaicSharedProps>();

const origin = shallowRef(MosaicKnobs.STARTING_ORIGIN);

const items = computed(() => TILES.slice(0, props.itemCount));
</script>

<template>
    <PageMeasureBox
        :width="sizeAnchor === 'width' ? MOSAIC_EXTENT : undefined"
        :height="sizeAnchor === 'height' ? MOSAIC_EXTENT : undefined"
    >
        <ElementsExample
            :items="items"
            :gap="gap"
            :size-anchor="sizeAnchor"
            :transition-duration-ms="transitionDurationMs"
            :origin="origin"
        />
    </PageMeasureBox>

    <PageExampleKnobs>
        <PageMosaicOriginKnobs
            :origin="origin"
            :axes="['x', 'y']"
            :texts="MosaicKnobs.FIXED_ORIGIN_TEXT"
            @change="(next) => (origin = next)"
        />
    </PageExampleKnobs>
</template>
