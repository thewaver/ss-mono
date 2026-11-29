<script setup lang="ts">
import { computed, shallowRef } from "vue";

import { MOSAIC_DEFAULTS, MOSAIC_ORIENTATIONS, type MosaicOrientation } from "@thewaver/ss-components-vue";
import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.vue";
import PageCheckField from "../../../PageComponents/Field/PageCheckField.vue";
import PageSelectField from "../../../PageComponents/Field/PageSelectField.vue";
import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.vue";
import PageProp from "../../../PageComponents/Prop/Prop.vue";
import PageMosaicOriginKnobs from "../MosaicOriginKnobs.vue";
import type { MosaicSharedProps } from "../MosaicsVue.types";
import RaggedExample from "./Examples/Ragged.vue";

const props = defineProps<MosaicSharedProps>();

const shapeKey = shallowRef<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
const orientation = shallowRef<MosaicOrientation>();
const isReordered = shallowRef(MOSAIC_DEFAULTS.isReordered);
const origin = shallowRef(MosaicKnobs.STARTING_ORIGIN);

const sources = computed(() => MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount));

const toFixedSideResize = () => (props.sizeAnchor === "width" ? "horizontal" : "vertical");

const toShownOrientation = (orientation: MosaicOrientation | undefined) =>
    orientation ?? (props.sizeAnchor === "width" ? "horizontal" : "vertical");
</script>

<template>
    <PageMeasureBox
        :width="shapeKey === 'container' || sizeAnchor === 'width' ? MOSAIC_EXTENT : undefined"
        :height="shapeKey === 'container' || sizeAnchor === 'height' ? MOSAIC_EXTENT : undefined"
        :resize="shapeKey === 'container' ? 'both' : toFixedSideResize()"
    >
        <RaggedExample
            :sources="sources"
            :gap="gap"
            :size-anchor="sizeAnchor"
            :transition-duration-ms="transitionDurationMs"
            :shape-key="shapeKey"
            :orientation="orientation"
            :is-reordered="isReordered"
            :origin="origin"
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

        <PageProp item-key="orientation" v-bind="ImageMosaicKnobs.ORIENTATION_TEXT">
            <PageSelectField
                :value="toShownOrientation(orientation)"
                :values="MOSAIC_ORIENTATIONS"
                :width="FIELD_WIDTH"
                ariaLabel="Orientation"
                @change="(value: MosaicOrientation) => (orientation = value)"
            />
        </PageProp>

        <PageProp item-key="isReordered" v-bind="ImageMosaicKnobs.IS_REORDERED_TEXT">
            <PageCheckField
                :value="isReordered"
                ariaLabel="Reordered"
                @change="(value: boolean) => (isReordered = value)"
            />
        </PageProp>

        <PageMosaicOriginKnobs
            :origin="origin"
            :axes="[toShownOrientation(orientation) === 'horizontal' ? 'x' : 'y']"
            :texts="MosaicKnobs.RAGGED_ORIGIN_TEXT"
            @change="(next) => (origin = next)"
        />
    </PageExampleKnobs>
</template>
