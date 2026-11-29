import type { ReactNode } from "react";

import type {
    BaseImageMosaicProps,
    BaseMosaicProps,
    BaseMosaicWalkProps,
    MosaicItemState,
} from "@thewaver/ss-components";

export type MosaicWalkProps = BaseMosaicWalkProps;

export type MosaicProps<T> = BaseMosaicProps<T> & {
    /** Draws one item, and is told how it was placed. */
    renderItem: (item: T, state: MosaicItemState) => ReactNode;
};

export type ElementMosaicProps<T> = MosaicProps<T>;

export type ImageMosaicProps = BaseImageMosaicProps &
    MosaicWalkProps & {
        /** Draws one tile. The picture is handed in rather than built, so the consumer decides what surrounds it. */
        renderItem?: (renderImage: () => ReactNode, state: MosaicItemState) => ReactNode;
    };
