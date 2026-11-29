import { ImageMosaic } from "@thewaver/ss-components-react";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";

import type { CollageExampleProps } from "../ImageMosaicPageReact.types";

type Props = CollageExampleProps;

export const CollageExample = (props: Props) => {
    return (
        <ImageMosaic
            sources={props.sources}
            gap={props.gap}
            sizeAnchor={props.sizeAnchor}
            transitionDurationMs={props.transitionDurationMs}
            targetAspectRatio={MosaicImages.SAMPLE_TARGETS[props.shapeKey]}
            contour={"collage"}
        />
    );
};
