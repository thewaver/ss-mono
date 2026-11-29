<script lang="ts">
    import {
        MOSAIC_DEFAULTS,
        MOSAIC_ORIENTATIONS,
        MOSAIC_RESIZINGS,
        type MosaicOrientation,
        type MosaicResizing,
    } from "@thewaver/ss-components-svelte";
    import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
    import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
    import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

    import PageExampleKnobs from "../../../PageComponents/ExampleKnobs/PageExampleKnobs.svelte";
    import PageSelectField from "../../../PageComponents/Field/PageSelectField.svelte";
    import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PageProp from "../../../PageComponents/Prop/Prop.svelte";
    import type { MosaicSharedProps } from "../MosaicsSvelte.types";
    import PageCheckField from "../../../PageComponents/Field/PageCheckField.svelte";
    import ImagesExample from "./Examples/Images.svelte";

    let props: MosaicSharedProps = $props();

    let shapeKey = $state<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
    let orientation = $state<MosaicOrientation>();
    let isDecorated = $state(ImageMosaicKnobs.STARTING_IS_DECORATED);
    let resizing = $state<MosaicResizing>(MOSAIC_DEFAULTS.resizing);

    const isFillingRoom = $derived(resizing === "scale" || shapeKey === "container");

    const sources = $derived(MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount));

    const toFixedSideResize = () => (props.sizeAnchor === "width" ? "horizontal" : "vertical");

    const toShownOrientation = (value: MosaicOrientation | undefined) =>
        value ?? (props.sizeAnchor === "width" ? "horizontal" : "vertical");
</script>

<PageMeasureBox
    width={isFillingRoom || props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
    height={isFillingRoom || props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
    resize={isFillingRoom ? "both" : toFixedSideResize()}
>
    <ImagesExample
        {sources}
        gap={props.gap}
        sizeAnchor={props.sizeAnchor}
        transitionDurationMs={props.transitionDurationMs}
        {shapeKey}
        {orientation}
        {resizing}
        {isDecorated}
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

    <PageProp itemKey={"isDecorated"} {...ImageMosaicKnobs.IS_DECORATED_TEXT}>
        <PageCheckField
            value={isDecorated}
            ariaLabel={"Wrapped"}
            onChange={(value) => {
                isDecorated = value;
            }}
        />
    </PageProp>

    <PageProp itemKey={"resizing"} {...ImageMosaicKnobs.RESIZING_TEXT}>
        <PageSelectField
            value={resizing}
            values={MOSAIC_RESIZINGS}
            width={FIELD_WIDTH}
            ariaLabel={"Resizing"}
            onChange={(value) => {
                resizing = value;
            }}
        />
    </PageProp>
</PageExampleKnobs>
