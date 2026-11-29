<script setup lang="ts">
import {
    EXAMPLES_ROOT,
    EXAMPLE_NAMES,
} from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/ImageMosaicPage.const";

import type { ExampleDefs } from "../../../PageComponents/Examples/Examples.types";
import PageExamples from "../../../PageComponents/Examples/PageExamples.vue";
import { useMosaicsControls } from "../Mosaics.utils";
import PageMosaicsPanel from "../MosaicsPanel.vue";
import CollageExampleWrapper from "./CollageExampleWrapper.vue";
import ImagesExampleWrapper from "./ImagesExampleWrapper.vue";
import RaggedExampleWrapper from "./RaggedExampleWrapper.vue";

const controls = useMosaicsControls();

const sharedProps = controls.sharedProps;

const examples: ExampleDefs[] = [
    {
        key: "images",
        name: EXAMPLE_NAMES.images,
        readout: () =>
            "each row or column is scaled to fill the mosaic exactly, so the only size asked for is the shape the finished mosaic should come out closest to; drag the box's corner to resize it, and with Resizing on scale the finished arrangement is scaled instead of packed again",
        path: `${EXAMPLES_ROOT}/Images.vue`,
    },
    {
        key: "ragged",
        name: EXAMPLE_NAMES.ragged,
        readout: () =>
            "every row or column has one thickness and is as long as its pictures make it, so the inside has no holes and the far edge is uneven; the origin knob decides where each line sits, and reordering lets a picture move ahead into a short line",
        path: `${EXAMPLES_ROOT}/Ragged.vue`,
    },
    {
        key: "collage",
        name: EXAMPLE_NAMES.collage,
        readout: () =>
            "every picture keeps its shape but gets its own size, so together they fill the rectangle with no holes and no rows; two pictures of one shape can come out very different sizes",
        path: `${EXAMPLES_ROOT}/Collage.vue`,
    },
];
</script>

<template>
    <PageMosaicsPanel :controls="controls" />

    <PageExamples :items="examples" layout="flow">
        <template #images>
            <ImagesExampleWrapper v-bind="sharedProps" />
        </template>

        <template #ragged>
            <RaggedExampleWrapper v-bind="sharedProps" />
        </template>

        <template #collage>
            <CollageExampleWrapper v-bind="sharedProps" />
        </template>
    </PageExamples>
</template>
