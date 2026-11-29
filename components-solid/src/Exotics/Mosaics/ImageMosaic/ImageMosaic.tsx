import { createEffect, createMemo, onCleanup, splitProps } from "solid-js";

import { ImageMosaicUtils, ImageMosaicStyles as styles } from "@thewaver/ss-components";

import { Mosaic } from "../../../Primitives/Mosaic/Mosaic";
import type { ImageMosaicProps } from "../../../Primitives/Mosaic/MosaicSolid.types";
import { access } from "../../../Utils/propUtils";
import { accessStore } from "../../../Utils/storeUtils";

export const ImageMosaic = (props: ImageMosaicProps) => {
    const [, otherProps] = splitProps(props, ["sources", "renderItem"]);

    const loader = ImageMosaicUtils.createSizeLoader();

    const getSizeBySrc = accessStore(loader.store);

    createEffect(() => loader.request(access(props.sources)));

    onCleanup(() => loader.stop());

    const getSrcs = createMemo(() => access(props.sources).map((source) => source.src));

    return (
        <Mosaic
            {...otherProps}
            items={getSrcs}
            sizing={"scaled"}
            computeAspectRatio={(src) => ImageMosaicUtils.findSize(getSizeBySrc(), src)}
            renderItem={(_, getState) => {
                const renderImage = () => (
                    <img
                        class={styles.imageMosaicImage}
                        src={access(props.sources)[getState().index]?.src}
                        alt={access(props.sources)[getState().index]?.alt}
                        decoding="async"
                    />
                );

                return props.renderItem ? props.renderItem(renderImage, getState) : renderImage();
            }}
        />
    );
};
