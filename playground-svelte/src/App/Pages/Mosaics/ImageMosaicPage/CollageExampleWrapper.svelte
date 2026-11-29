<script lang="ts">

    import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
    import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
    import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

    import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.svelte";
    import PageSelectField from "../../../PageComponents/Field/PageSelectField.svelte";
    import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PageProp from "../../../PageComponents/Prop/Prop.svelte";
    import type { MosaicSharedProps } from "../MosaicsSvelte.types";
    import CollageExample from "./Examples/Collage.svelte";

    let props: MosaicSharedProps = $props();

    let shapeKey = $state<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);

    const sources = $derived(MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount));

    const toFixedSideResize = () => (props.sizeAnchor === "width" ? "horizontal" : "vertical");
</script>

<PageMeasureBox
    width={shapeKey === "container" || props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
    height={shapeKey === "container" || props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
    resize={shapeKey === "container" ? "both" : toFixedSideResize()}
>
    <CollageExample
        {sources}
        gap={props.gap}
        sizeAnchor={props.sizeAnchor}
        transitionDurationMs={props.transitionDurationMs}
        {shapeKey}
    />
</PageMeasureBox>

<PageExampleKnobs>
    <PageProp itemKey={"shapeKey"} {...ImageMosaicKnobs.SHAPE_KEY_TEXT}>
        <PageSelectField
            value={shapeKey}
            values={MosaicImages.SAMPLE_TARGET_KEYS}
            width={FIELD_WIDTH}
            ariaLabel={"Target shape"}
            onChange={(value) => {
                shapeKey = value;
            }}
        />
    </PageProp>
</PageExampleKnobs>
