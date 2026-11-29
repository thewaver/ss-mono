import type { MosaicImages } from "../Pages/Mosaics/ImageMosaicPage/MosaicImages.const";

export namespace ImageMosaicKnobs {
    export const STARTING_SHAPE_KEY: MosaicImages.SampleTargetKey = "container";
    export const STARTING_IS_DECORATED = false;

    export const RESIZING_TEXT = {
        label: "Resizing",
        hint: "What happens when the box changes size. rearrange packs the pictures again for the new size; scale keeps the arrangement and scales it to fit inside the box both ways, which costs almost nothing. Try scale, then drag the box's corner.",
        controls: "Sets ImageMosaicProps.resizing",
    };

    export const SHAPE_KEY_TEXT = {
        label: "Target shape",
        hint: "The contour the tiles are packed into. container aims at the shape of the box instead: drag its corner and the tiles re-flow to fill it.",
        controls: "Picks the sample shape sent to ImageMosaicProps.targetAspectRatio",
    };

    export const ORIENTATION_TEXT = {
        label: "Orientation",
        hint: "Whether the pictures are laid in rows or in columns. Lines that cross the fixed side stack along it instead, and take their length from the target shape.",
        controls: "Sets ImageMosaicProps.orientation",
    };

    export const IS_REORDERED_TEXT = {
        label: "Reordered",
        hint: "Lets a picture move ahead into an earlier line that still has room for it, so short lines fill up. The pictures then no longer read in the order they were given.",
        controls: "Sets ImageMosaicProps.isReordered",
    };

    export const IS_DECORATED_TEXT = {
        label: "Wrapped",
        hint: "Puts each tile in a frame of its own, so the packing can be told apart from the pictures in it.",
        controls: "Decides whether the example ImageMosaicProps.renderItem wraps each image",
    };
}
