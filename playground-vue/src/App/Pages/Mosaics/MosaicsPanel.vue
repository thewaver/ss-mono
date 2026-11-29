<script setup lang="ts">
import { MOSAIC_SIZE_ANCHORS, type MosaicSizeAnchor } from "@thewaver/ss-components-vue";
import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import { FIELD_WIDTH } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import PageNumberField from "../../PageComponents/Field/PageNumberField.vue";
import PageSelectField from "../../PageComponents/Field/PageSelectField.vue";
import PageProp from "../../PageComponents/Prop/Prop.vue";
import PagePropsPanel from "../../PageComponents/PropsPanel/PagePropsPanel.vue";
import type { MosaicsPanelProps } from "./MosaicsVue.types";

const props = defineProps<MosaicsPanelProps>();

const controls = props.controls;
</script>

<template>
    <PagePropsPanel scope="global">
        <PageProp
            item-key="itemCount"
            controls="Sets the length of the slice of example items sent to MosaicProps.items or ImageMosaicProps.sources"
            label="Items"
            hint="How many tiles the mosaic packs. The arrangement is recomputed from scratch each time it changes."
        >
            <PageNumberField
                :value="controls.itemCount.value"
                :min="MosaicKnobs.MIN_ITEM_COUNT"
                :max="MosaicKnobs.MAX_ITEM_COUNT"
                :step="MosaicKnobs.ITEM_COUNT_STEP"
                :width="FIELD_WIDTH"
                ariaLabel="Items"
                @input="(value: number) => (controls.itemCount.value = value)"
            />
        </PageProp>

        <PageProp item-key="gap" controls="Sets MosaicState.gap" label="Gap (px)" hint="The space left between tiles.">
            <PageNumberField
                :value="controls.gap.value"
                :min="MosaicKnobs.MIN_GAP"
                :max="MosaicKnobs.MAX_GAP"
                :step="MosaicKnobs.GAP_STEP"
                :width="FIELD_WIDTH"
                ariaLabel="Gap in pixels"
                @input="(value: number) => (controls.gap.value = value)"
            />
        </PageProp>

        <PageProp
            item-key="sizeAnchor"
            controls="Sets MosaicState.sizeAnchor"
            label="Fixed side"
            hint="Which side the mosaic takes as given: it fills that one and works the other out from the tiles."
        >
            <PageSelectField
                :value="controls.sizeAnchor.value"
                :values="MOSAIC_SIZE_ANCHORS"
                :width="FIELD_WIDTH"
                ariaLabel="Fixed side"
                @change="(value: MosaicSizeAnchor) => (controls.sizeAnchor.value = value)"
            />
        </PageProp>

        <PageProp
            item-key="transitionDurationMs"
            controls="Sets MosaicState.transitionDurationMs"
            label="Glide (ms)"
            hint="How long a tile takes to slide to its new place when the arrangement changes. Changing this value moves nothing by itself: set it, then change Items, Gap or an origin, or press a tile in the walked example, and watch the tiles travel instead of jumping. Switching the fixed side or resizing the mosaic always jumps. At 0 tiles always jump, and so they do when the system asks for less motion (on Windows, Animation effects turned off)."
        >
            <PageNumberField
                :value="controls.transitionDurationMs.value"
                :min="MosaicKnobs.MIN_DURATION_MS"
                :max="MosaicKnobs.MAX_DURATION_MS"
                :step="MosaicKnobs.DURATION_STEP_MS"
                :width="FIELD_WIDTH"
                ariaLabel="Glide duration in milliseconds"
                @input="(value: number) => (controls.transitionDurationMs.value = value)"
            />
        </PageProp>
    </PagePropsPanel>
</template>
