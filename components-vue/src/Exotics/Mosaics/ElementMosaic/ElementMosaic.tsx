import { type SlotsType, defineComponent } from "vue";

import { Mosaic } from "../../../Primitives/Mosaic/Mosaic";
import type { ElementMosaicProps, ElementMosaicSlots } from "../../../Primitives/Mosaic/Mosaic.types";
import { declareProps } from "../../../Utils/propUtils";
import type { SlotsContext } from "../../../Utils/typeUtils";

export const ElementMosaic = defineComponent(
    <T,>(props: ElementMosaicProps<T>, { slots }: SlotsContext<ElementMosaicSlots<T>>) => {
        return () => {
            const forwarded = { ...props };

            return <Mosaic {...forwarded}>{{ renderItem: slots.renderItem }}</Mosaic>;
        };
    },
    {
        name: "ElementMosaic",
        slots: Object as SlotsType<ElementMosaicSlots<any>>,
        props: declareProps<ElementMosaicProps<unknown>>({
            sizeAnchor: null,
            gap: null,
            transitionDurationMs: null,
            items: null,
            sizing: null,
            origin: null,
            computeAspectRatio: null,
            targetAspectRatio: null,
            resizing: null,
            contour: null,
            orientation: null,
            isReordered: Boolean,
            ariaLabel: null,
            onActivate: null,
        }),
    },
);
