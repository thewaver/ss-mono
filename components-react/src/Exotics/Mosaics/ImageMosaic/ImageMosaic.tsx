import { useCallback, useEffect, useMemo, useState } from "react";

import { ImageMosaicStyles, ImageMosaicUtils } from "@thewaver/ss-components";

import { Mosaic } from "../../../Primitives/Mosaic/Mosaic";
import type { ImageMosaicProps } from "../../../Primitives/Mosaic/Mosaic.types";
import { useStore } from "../../../Utils/storeUtils";

export const ImageMosaic = (props: ImageMosaicProps) => {
    const { sources, renderItem, ...otherProps } = props;

    const [loader] = useState(ImageMosaicUtils.createSizeLoader);

    const sizeBySrc = useStore(loader.store);

    useEffect(() => loader.stop, [loader]);

    useEffect(() => loader.request(sources), [loader, sources]);

    const srcs = useMemo(() => sources.map((source) => source.src), [sources]);

    const computeAspectRatio = useCallback((src: string) => ImageMosaicUtils.findSize(sizeBySrc, src), [sizeBySrc]);

    return (
        <Mosaic
            {...otherProps}
            items={srcs}
            sizing={"scaled"}
            computeAspectRatio={computeAspectRatio}
            renderItem={(_, state) => {
                const renderImage = () => (
                    <img
                        className={ImageMosaicStyles.imageMosaicImage}
                        src={sources[state.index]?.src}
                        alt={sources[state.index]?.alt}
                        decoding="async"
                    />
                );

                return renderItem ? renderItem(renderImage, state) : renderImage();
            }}
        />
    );
};
