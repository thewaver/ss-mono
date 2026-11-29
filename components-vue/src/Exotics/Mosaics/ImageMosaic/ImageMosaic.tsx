import { type SlotsType, computed, defineComponent, onScopeDispose } from "vue";

import { ImageMosaicStyles, ImageMosaicUtils } from "@thewaver/ss-components";

import { Mosaic } from "../../../Primitives/Mosaic/Mosaic";
import type { ImageMosaicProps, ImageMosaicSlots, MosaicSlots } from "../../../Primitives/Mosaic/Mosaic.types";
import { watchAfterRender } from "../../../Utils/effectUtils";
import { callSlot, declareProps } from "../../../Utils/propUtils";
import { useStore } from "../../../Utils/storeUtils";
import type { SlotsContext } from "../../../Utils/typeUtils";

export const ImageMosaic = defineComponent(
    (props: ImageMosaicProps, { slots }: SlotsContext<ImageMosaicSlots>) => {
        const loader = ImageMosaicUtils.createSizeLoader();

        const sizeBySrc = useStore(loader.store);

        onScopeDispose(loader.stop);

        watchAfterRender([() => props.sources], ([sources]) => loader.request(sources));

        const srcs = computed(() => props.sources.map((source) => source.src));

        const computeAspectRatio = (src: string) => ImageMosaicUtils.findSize(sizeBySrc.value, src);

        return () => {
            const { sources, ...forwarded } = props;

            return (
                <Mosaic {...forwarded} items={srcs.value} sizing={"scaled"} computeAspectRatio={computeAspectRatio}>
                    {
                        {
                            renderItem: ({ state }) => {
                                const renderImage = () => (
                                    <img
                                        class={ImageMosaicStyles.imageMosaicImage}
                                        src={sources[state.index]?.src}
                                        alt={sources[state.index]?.alt}
                                        decoding="async"
                                    />
                                );

                                return slots.renderItem
                                    ? callSlot(slots.renderItem, { renderImage, state })
                                    : renderImage();
                            },
                        } satisfies MosaicSlots<string>
                    }
                </Mosaic>
            );
        };
    },
    {
        name: "ImageMosaic",
        slots: Object as SlotsType<ImageMosaicSlots>,
        props: declareProps<ImageMosaicProps>({
            ariaLabel: null,
            onActivate: null,
            sizeAnchor: null,
            gap: null,
            transitionDurationMs: null,
            sources: null,
            targetAspectRatio: null,
            resizing: null,
            contour: null,
            origin: null,
            orientation: null,
            isReordered: Boolean,
        }),
    },
);
