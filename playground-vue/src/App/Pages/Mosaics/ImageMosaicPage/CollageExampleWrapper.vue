<script setup lang="ts">
import { computed, shallowRef } from "vue";

import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.vue";
import PageSelectField from "../../../PageComponents/Field/PageSelectField.vue";
import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.vue";
import PageProp from "../../../PageComponents/Prop/Prop.vue";
import type { MosaicSharedProps } from "../MosaicsVue.types";
import CollageExample from "./Examples/Collage.vue";

const props = defineProps<MosaicSharedProps>();

const shapeKey = shallowRef<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);

const sources = computed(() => MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount));

const toFixedSideResize = () => (props.sizeAnchor === "width" ? "horizontal" : "vertical");
</script>

<template>
    <PageMeasureBox
        :width="shapeKey === 'container' || sizeAnchor === 'width' ? MOSAIC_EXTENT : undefined"
        :height="shapeKey === 'container' || sizeAnchor === 'height' ? MOSAIC_EXTENT : undefined"
        :resize="shapeKey === 'container' ? 'both' : toFixedSideResize()"
    >
        <CollageExample
            :sources="sources"
            :gap="gap"
            :size-anchor="sizeAnchor"
            :transition-duration-ms="transitionDurationMs"
            :shape-key="shapeKey"
        />
    </PageMeasureBox>

    <PageExampleKnobs>
        <PageProp item-key="shapeKey" v-bind="ImageMosaicKnobs.SHAPE_KEY_TEXT">
            <PageSelectField
                :value="shapeKey"
                :values="MosaicImages.SAMPLE_TARGET_KEYS"
                :width="FIELD_WIDTH"
                ariaLabel="Target shape"
                @change="(value: MosaicImages.SampleTargetKey) => (shapeKey = value)"
            />
        </PageProp>
    </PageExampleKnobs>
</template>
