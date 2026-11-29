<script lang="ts">
    import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
    import { MOSAIC_EXTENT, TILES } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

    import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.svelte";
    import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PageMosaicOriginKnobs from "../MosaicOriginKnobs.svelte";
    import type { WalkedExampleWrapperProps } from "./ElementMosaicPageSvelte.types";
    import WalkedExample from "./Examples/Walked.svelte";

    let props: WalkedExampleWrapperProps = $props();

    let origin = $state.raw(MosaicKnobs.STARTING_ORIGIN);

    const items = $derived(TILES.slice(0, props.itemCount));
</script>

<PageMeasureBox
    width={props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
    height={props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
>
    <WalkedExample
        {items}
        gap={props.gap}
        sizeAnchor={props.sizeAnchor}
        transitionDurationMs={props.transitionDurationMs}
        {origin}
        pickedNames={props.pickedNames}
        onActivate={(index) => props.onActivate(index)}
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
