export namespace MosaicKnobs {
    export const MIN_ITEM_COUNT = 1;
    export const MAX_ITEM_COUNT = 12;
    export const ITEM_COUNT_STEP = 1;
    export const MIN_GAP = 0;
    export const MAX_GAP = 24;
    export const GAP_STEP = 2;
    export const MIN_DURATION_MS = 0;
    export const MAX_DURATION_MS = 3000;
    export const DURATION_STEP_MS = 100;
    export const MIN_ORIGIN_SHARE = 0;
    export const MAX_ORIGIN_SHARE = 1;
    export const ORIGIN_SHARE_STEP = 0.05;

    export const STARTING_ITEM_COUNT = 9;
    export const STARTING_GAP = 8;
    export const STARTING_ORIGIN = { x: 0.5, y: 0.5 };

    export const ORIGIN_KEYS = { x: "originX", y: "originY" };

    export const FIXED_ORIGIN_TEXT = {
        x: {
            label: "Origin across",
            hint: "Where the packing grows from, as a share of the width: 0 is the left edge, 0.5 the middle, 1 the right edge.",
            controls: "Sets MosaicProps.origin.x",
        },
        y: {
            label: "Origin down",
            hint: "Where the packing grows from, as a share of the height: 0 grows down from the top, 1 up from the bottom, 0.5 both ways from the middle.",
            controls: "Sets MosaicProps.origin.y",
        },
    };

    export const RAGGED_ORIGIN_TEXT = {
        x: {
            label: "Origin across",
            hint: "Where each row sits in the room it leaves: 0 flush left, 0.5 centered, 1 flush right.",
            controls: "Sets ImageMosaicProps.origin.x",
        },
        y: {
            label: "Origin down",
            hint: "Where each column sits in the room it leaves: 0 flush with the top, 0.5 centered, 1 flush with the bottom.",
            controls: "Sets ImageMosaicProps.origin.y",
        },
    };
}
