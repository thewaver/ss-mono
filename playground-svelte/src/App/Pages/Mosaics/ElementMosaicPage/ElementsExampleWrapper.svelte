<script lang="ts">
    import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
    import { MOSAIC_EXTENT, TILES } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

    import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.svelte";
    import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PageMosaicOriginKnobs from "../MosaicOriginKnobs.svelte";
    import type { MosaicSharedProps } from "../MosaicsSvelte.types";
    import ElementsExample from "./Examples/Elements.svelte";

    let props: MosaicSharedProps = $props();

    let origin = $state.raw(MosaicKnobs.STARTING_ORIGIN);

    const items = $derived(TILES.slice(0, props.itemCount));
</script>

<PageMeasureBox
    width={props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
    height={props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
>
    <ElementsExample
        {items}
        gap={props.gap}
        sizeAnchor={props.sizeAnchor}
        transitionDurationMs={props.transitionDurationMs}
        {origin}
    />
</PageMeasureBox>

<PageExampleKnobs>
    <PageMosaicOriginKnobs
        {origin}
        axes={["x", "y"]}
        texts={MosaicKnobs.FIXED_ORIGIN_TEXT}
        onChange={(next) => {
            origin = next;
        }}
    />
</PageExampleKnobs>
