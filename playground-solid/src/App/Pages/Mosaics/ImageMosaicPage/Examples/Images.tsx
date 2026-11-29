import { splitProps } from "solid-js";

import { ImageMosaic, access } from "@thewaver/ss-components-solid";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";

import { PageMosaicLink } from "../../../../StyledComponents/MosaicContent/MosaicContent";
import type { ImagesExampleProps } from "../ImageMosaicPageSolid.types";

type Props = ImagesExampleProps;

const MOSAIC_ROUTE = "/image-mosaic";

export const ImagesExample = (props: Props) => {
    const [, otherProps] = splitProps(props, ["shapeKey", "isDecorated"]);

    return (
        <ImageMosaic
            {...otherProps}
            targetAspectRatio={() => MosaicImages.SAMPLE_TARGETS[access(props.shapeKey)]}
            renderItem={(renderImage, getState) =>
                access(props.isDecorated) ? (
                    <PageMosaicLink
                        href={MOSAIC_ROUTE}
                        caption={() => `${getState().readingIndex + 1} of ${getState().itemCount}`}
                    >
                        {renderImage()}
                    </PageMosaicLink>
                ) : (
                    renderImage()
                )
            }
        />
    );
};
