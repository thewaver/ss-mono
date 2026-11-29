import { ImageMosaic } from "@thewaver/ss-components-react";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";

import type { RaggedExampleProps } from "../ImageMosaicPageReact.types";

type Props = RaggedExampleProps;

export const RaggedExample = (props: Props) => {
    return (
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
    );
};
