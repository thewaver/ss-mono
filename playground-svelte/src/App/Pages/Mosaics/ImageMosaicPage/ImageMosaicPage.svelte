<script lang="ts">
    import type { ExampleDefs } from "../../../PageComponents/Examples/Examples.types";
    import PageExamples from "../../../PageComponents/Examples/PageExamples.svelte";
    import { createMosaicsControls } from "../Mosaics.utils.svelte";
    import PageMosaicsPanel from "../MosaicsPanel.svelte";
    import CollageExampleWrapper from "./CollageExampleWrapper.svelte";
    import ImagesExampleWrapper from "./ImagesExampleWrapper.svelte";
    import RaggedExampleWrapper from "./RaggedExampleWrapper.svelte";
    import {
    EXAMPLE_NAMES,
    EXAMPLES_ROOT,
} from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/ImageMosaicPage.const";

    const controls = createMosaicsControls();

    const examples: ExampleDefs[] = [
        {
            key: "images",
            name: EXAMPLE_NAMES.images,
            readout: () =>
                "each row or column is scaled to fill the mosaic exactly, so the only size asked for is the shape the finished mosaic should come out closest to; drag the box's corner to resize it, and with Resizing on scale the finished arrangement is scaled instead of packed again",
            component: imagesExample,
            path: `${EXAMPLES_ROOT}/Images.svelte`,
        },
        {
            key: "ragged",
            name: EXAMPLE_NAMES.ragged,
            readout: () =>
                "every row or column has one thickness and is as long as its pictures make it, so the inside has no holes and the far edge is uneven; the origin knob decides where each line sits, and reordering lets a picture move ahead into a short line",
            component: raggedExample,
            path: `${EXAMPLES_ROOT}/Ragged.svelte`,
        },
        {
            key: "collage",
            name: EXAMPLE_NAMES.collage,
            readout: () =>
                "every picture keeps its shape but gets its own size, so together they fill the rectangle with no holes and no rows; two pictures of one shape can come out very different sizes",
            component: collageExample,
            path: `${EXAMPLES_ROOT}/Collage.svelte`,
        },
    ];
</script>

{#snippet imagesExample()}
    <ImagesExampleWrapper {...controls.getSharedProps()} />
{/snippet}

{#snippet raggedExample()}
    <RaggedExampleWrapper {...controls.getSharedProps()} />
{/snippet}

{#snippet collageExample()}
    <CollageExampleWrapper {...controls.getSharedProps()} />
{/snippet}

<PageMosaicsPanel {controls} />

<PageExamples items={examples} layout={"flow"} />
