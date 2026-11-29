import type { Accessor, JSX } from "solid-js";

import type {
    BaseImageMosaicValues,
    BaseMosaicValues,
    BaseMosaicWalkProps,
    MosaicContourProps,
    MosaicFixedSizingProps,
    MosaicItemState,
    MosaicScaledSizingCbs,
    MosaicScaledSizingValues,
} from "@thewaver/ss-components";

import type { AccessorProps, AccessorValues, MaybeAccessor } from "../../Utils/typeUtils";

export type MosaicWalkProps = BaseMosaicWalkProps<MaybeAccessor<string>>;

export type MosaicProps<T> = AccessorValues<BaseMosaicValues<T>> &
    (
        | AccessorProps<MosaicFixedSizingProps>
        | (AccessorProps<MosaicScaledSizingValues & MosaicContourProps> & MosaicScaledSizingCbs<T>)
    ) &
    MosaicWalkProps & {
        /** Draws one item, and is told how it was placed. */
        renderItem: (getItem: Accessor<T>, getState: Accessor<MosaicItemState>) => JSX.Element;
    };

export type ElementMosaicProps<T> = MosaicProps<T>;

export type ImageMosaicProps = MosaicWalkProps &
    AccessorValues<BaseImageMosaicValues> &
    AccessorProps<MosaicContourProps> & {
        /** Draws one tile. The picture is handed in rather than built, so the consumer decides what surrounds it. */
        renderItem?: (renderImage: () => JSX.Element, getState: Accessor<MosaicItemState>) => JSX.Element;
    };
