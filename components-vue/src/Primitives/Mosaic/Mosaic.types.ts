import type { VNodeChild } from "vue";

import type {
    BaseImageMosaicProps,
    BaseMosaicProps,
    BaseMosaicWalkProps,
    MosaicItemState,
} from "@thewaver/ss-components";

export type MosaicWalkProps = BaseMosaicWalkProps;

export type MosaicProps<T> = BaseMosaicProps<T>;

export type MosaicSlots<T> = {
    /** Draws one item, and is told how it was placed. */
    renderItem: (props: { item: T; state: MosaicItemState }) => VNodeChild;
};

export type ElementMosaicProps<T> = MosaicProps<T>;

export type ElementMosaicSlots<T> = MosaicSlots<T>;

export type ImageMosaicProps = BaseImageMosaicProps & MosaicWalkProps;

export type ImageMosaicSlots = {
    /**
     * Draws one tile. The picture is handed in rather than built, so the consumer decides what surrounds it. Left
     * out, the tile is the picture alone.
     */
    renderItem: (props: { renderImage: () => VNodeChild; state: MosaicItemState }) => VNodeChild;
};
