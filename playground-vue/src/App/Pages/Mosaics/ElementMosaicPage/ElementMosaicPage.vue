<script setup lang="ts">
import { shallowRef } from "vue";

import {
    EXAMPLES_ROOT,
    EXAMPLE_NAMES,
} from "@thewaver/ss-playground/App/Pages/Mosaics/ElementMosaicPage/ElementMosaicPage.const";
import { TILES } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import type { ExampleDefs } from "../../../PageComponents/Examples/Examples.types";
import PageExamples from "../../../PageComponents/Examples/PageExamples.vue";
import { useMosaicsControls } from "../Mosaics.utils";
import PageMosaicsPanel from "../MosaicsPanel.vue";
import ElementsExampleWrapper from "./ElementsExampleWrapper.vue";
import ScaledExampleWrapper from "./ScaledExampleWrapper.vue";
import WalkedExampleWrapper from "./WalkedExampleWrapper.vue";

const controls = useMosaicsControls();

const pickedNames = shallowRef<string[]>([]);

const togglePicked = (index: number) => {
    const name = TILES[index]?.name;

    if (name === undefined) return;

    pickedNames.value = pickedNames.value.includes(name)
        ? pickedNames.value.filter((picked) => picked !== name)
        : [...pickedNames.value, name];
};

const sharedProps = controls.sharedProps;

const examples: ExampleDefs[] = [
    {
        key: "elements",
        name: EXAMPLE_NAMES.elements,
        readout: () =>
            "every tile is handed its own width and height, and the arrangement only decides where each one goes",
        path: `${EXAMPLES_ROOT}/Elements.vue`,
    },
    {
        key: "walked",
        name: EXAMPLE_NAMES.walked,
        readout: () =>
            `${pickedNames.value.length ? `grown: ${pickedNames.value.join(", ")}` : "nothing grown"} — Tab in, then Left and Right follow the reading order, Up and Down go to the tile below or above, and Enter, Space or a press grows or shrinks a tile so the rest re-pack around it`,
        path: `${EXAMPLES_ROOT}/Walked.vue`,
    },
    {
        key: "scaled",
        name: EXAMPLE_NAMES.scaled,
        readout: () =>
            "the same tiles, keeping only their shapes: each row is scaled to fill the fixed side, so there are no holes and the tiles end up whatever size that costs",
        path: `${EXAMPLES_ROOT}/Scaled.vue`,
    },
];
</script>

<template>
    <PageMosaicsPanel :controls="controls" />

    <PageExamples :items="examples" layout="flow">
        <template #elements>
            <ElementsExampleWrapper v-bind="sharedProps" />
        </template>

        <template #walked>
            <WalkedExampleWrapper v-bind="sharedProps" :picked-names="pickedNames" @activate="togglePicked" />
        </template>

        <template #scaled>
            <ScaledExampleWrapper v-bind="sharedProps" />
        </template>
    </PageExamples>
</template>
