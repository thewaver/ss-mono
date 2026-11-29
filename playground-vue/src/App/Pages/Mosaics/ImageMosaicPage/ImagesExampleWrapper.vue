<script setup lang="ts">
import { computed, shallowRef } from "vue";

import {
    MOSAIC_DEFAULTS,
    MOSAIC_ORIENTATIONS,
    MOSAIC_RESIZINGS,
    type MosaicOrientation,
    type MosaicResizing,
} from "@thewaver/ss-components-vue";
import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.vue";
import PageCheckField from "../../../PageComponents/Field/PageCheckField.vue";
import PageSelectField from "../../../PageComponents/Field/PageSelectField.vue";
import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.vue";
import PageProp from "../../../PageComponents/Prop/Prop.vue";
import type { MosaicSharedProps } from "../MosaicsVue.types";
import ImagesExample from "./Examples/Images.vue";

const props = defineProps<MosaicSharedProps>();

const shapeKey = shallowRef<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
const orientation = shallowRef<MosaicOrientation>();
const isDecorated = shallowRef(ImageMosaicKnobs.STARTING_IS_DECORATED);
const resizing = shallowRef<MosaicResizing>(MOSAIC_DEFAULTS.resizing);

const isFillingRoom = computed(() => resizing.value === "scale" || shapeKey.value === "container");

const sources = computed(() => MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount));

const toFixedSideResize = () => (props.sizeAnchor === "width" ? "horizontal" : "vertical");

const toShownOrientation = (orientation: MosaicOrientation | undefined) =>
    orientation ?? (props.sizeAnchor === "width" ? "horizontal" : "vertical");
</script>

<template>
    <PageMeasureBox
        :width="isFillingRoom || sizeAnchor === 'width' ? MOSAIC_EXTENT : undefined"
        :height="isFillingRoom || sizeAnchor === 'height' ? MOSAIC_EXTENT : undefined"
        :resize="isFillingRoom ? 'both' : toFixedSideResize()"
    >
        <ImagesExample
            :sources="sources"
            :gap="gap"
            :size-anchor="sizeAnchor"
            :transition-duration-ms="transitionDurationMs"
            :shape-key="shapeKey"
            :orientation="orientation"
            :resizing="resizing"
            :is-decorated="isDecorated"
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

        <PageProp item-key="isDecorated" v-bind="ImageMosaicKnobs.IS_DECORATED_TEXT">
            <PageCheckField
                :value="isDecorated"
                ariaLabel="Wrapped"
                @change="(value: boolean) => (isDecorated = value)"
            />
        </PageProp>

        <PageProp item-key="resizing" v-bind="ImageMosaicKnobs.RESIZING_TEXT">
            <PageSelectField
                :value="resizing"
                :values="MOSAIC_RESIZINGS"
                :width="FIELD_WIDTH"
                ariaLabel="Resizing"
                @change="(value: MosaicResizing) => (resizing = value)"
            />
        </PageProp>
    </PageExampleKnobs>
</template>
