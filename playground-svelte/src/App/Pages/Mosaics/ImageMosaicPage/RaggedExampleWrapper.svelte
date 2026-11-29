<script lang="ts">
    import { MOSAIC_DEFAULTS, MOSAIC_ORIENTATIONS, type MosaicOrientation } from "@thewaver/ss-components-svelte";
    import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
    import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
    import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
    import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

    import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.svelte";
    import PageSelectField from "../../../PageComponents/Field/PageSelectField.svelte";
    import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PageProp from "../../../PageComponents/Prop/Prop.svelte";
    import type { MosaicSharedProps } from "../MosaicsSvelte.types";
    import PageCheckField from "../../../PageComponents/Field/PageCheckField.svelte";
    import PageMosaicOriginKnobs from "../MosaicOriginKnobs.svelte";
    import RaggedExample from "./Examples/Ragged.svelte";

    let props: MosaicSharedProps = $props();

    let shapeKey = $state<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
    let orientation = $state<MosaicOrientation>();
    let isReordered = $state(MOSAIC_DEFAULTS.isReordered);
    let origin = $state.raw(MosaicKnobs.STARTING_ORIGIN);

    const sources = $derived(MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount));

    const toFixedSideResize = () => (props.sizeAnchor === "width" ? "horizontal" : "vertical");

    const toShownOrientation = (value: MosaicOrientation | undefined) =>
        value ?? (props.sizeAnchor === "width" ? "horizontal" : "vertical");
</script>

<PageMeasureBox
    width={shapeKey === "container" || props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
    height={shapeKey === "container" || props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
    resize={shapeKey === "container" ? "both" : toFixedSideResize()}
>
    <RaggedExample
        {sources}
        gap={props.gap}
        sizeAnchor={props.sizeAnchor}
        transitionDurationMs={props.transitionDurationMs}
        {shapeKey}
        {orientation}
        {isReordered}
        {origin}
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

    <PageProp itemKey={"orientation"} {...ImageMosaicKnobs.ORIENTATION_TEXT}>
        <PageSelectField
            value={toShownOrientation(orientation)}
            values={MOSAIC_ORIENTATIONS}
            width={FIELD_WIDTH}
            ariaLabel={"Orientation"}
            onChange={(value) => {
                orientation = value;
            }}
        />
    </PageProp>

    <PageProp itemKey={"isReordered"} {...ImageMosaicKnobs.IS_REORDERED_TEXT}>
        <PageCheckField
            value={isReordered}
            ariaLabel={"Reordered"}
            onChange={(value) => {
                isReordered = value;
            }}
        />
    </PageProp>

    <PageMosaicOriginKnobs
        {origin}
        axes={[toShownOrientation(orientation) === "horizontal" ? "x" : "y"]}
        texts={MosaicKnobs.RAGGED_ORIGIN_TEXT}
        onChange={(next) => {
            origin = next;
        }}
    />
</PageExampleKnobs>
