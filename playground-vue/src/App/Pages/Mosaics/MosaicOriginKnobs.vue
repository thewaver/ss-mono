<script setup lang="ts">
import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import { FIELD_WIDTH } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";
import type { Point2d } from "@thewaver/ss-utils";

import PageNumberField from "../../PageComponents/Field/PageNumberField.vue";
import PageProp from "../../PageComponents/Prop/Prop.vue";

const props = defineProps<{
    origin: Point2d;
    axes: readonly (keyof Point2d)[];
    texts: typeof MosaicKnobs.FIXED_ORIGIN_TEXT;
}>();

const emit = defineEmits<{ change: [origin: Point2d] }>();
</script>

<template>
    <PageProp v-for="axis in axes" :key="axis" :item-key="MosaicKnobs.ORIGIN_KEYS[axis]" v-bind="texts[axis]">
        <PageNumberField
            :value="origin[axis]"
            :min="MosaicKnobs.MIN_ORIGIN_SHARE"
            :max="MosaicKnobs.MAX_ORIGIN_SHARE"
            :step="MosaicKnobs.ORIGIN_SHARE_STEP"
            :width="FIELD_WIDTH"
            :ariaLabel="texts[axis].label"
            @input="(share: number) => emit('change', { ...props.origin, [axis]: share })"
        />
    </PageProp>
</template>
