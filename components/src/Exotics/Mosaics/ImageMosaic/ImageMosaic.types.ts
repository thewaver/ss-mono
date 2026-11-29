import type {
    MosaicContourProps,
    MosaicImageSource,
    MosaicResizing,
    MosaicState,
    MosaicTargetAspectRatio,
} from "../../../Primitives/Mosaic/Mosaic.types";

export type BaseImageMosaicValues = MosaicState & {
    /**
     * The pictures to pack. A tile is known by its picture's address, so taking one out moves the others
     * rather than handing each the next one's picture.
     */
    sources: MosaicImageSource[];
    /**
     * The shape the whole mosaic aims to come out as, as a width and a height. `"container"` aims at the shape of the
     * room it is given; the mosaic then fills its parent both ways, so the parent needs a height of its own. Left out,
     * a square.
     */
    targetAspectRatio?: MosaicTargetAspectRatio;
    /**
     * What happens when the room changes size. `"rearrange"`, the default, packs the pictures again for the new room.
     * `"scale"` keeps the arrangement and scales it, gap included, to fit inside the room both ways, centered; it packs
     * again only when something other than the room changes. With `"scale"` the mosaic fills its parent both ways, so
     * the parent needs a height of its own.
     */
    resizing?: MosaicResizing;
};

export type BaseImageMosaicProps = BaseImageMosaicValues & MosaicContourProps;
