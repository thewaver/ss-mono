<script lang="ts">
    import { ImageMosaic } from "@thewaver/ss-components-svelte";
    import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";

    import type { RaggedExampleProps } from "../ImageMosaicPageSvelte.types";

    type Props = RaggedExampleProps;

    let props: Props = $props();
</script>

<ImageMosaic
    sources={props.sources}
    gap={props.gap}
    sizeAnchor={props.sizeAnchor}
    transitionDurationMs={props.transitionDurationMs}
    targetAspectRatio={MosaicImages.SAMPLE_TARGETS[props.shapeKey]}
    contour={"ragged"}
    orientation={props.orientation}
    isReordered={props.isReordered}
    origin={props.origin}
/>
