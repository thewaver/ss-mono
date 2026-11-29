import type { Snippet } from "svelte";
import type { Attachment } from "svelte/attachments";

import type {
    BaseImageMosaicProps,
    BaseMosaicProps,
    BaseMosaicWalkProps,
    MosaicItemState,
} from "@thewaver/ss-components";
import type { Rect } from "@thewaver/ss-utils";

export type MosaicWalkProps = BaseMosaicWalkProps;

export type MosaicProps<T> = BaseMosaicProps<T> & {
    /** Draws one item, and is told how it was placed. */
    renderItem: Snippet<[item: T, state: MosaicItemState]>;
};

export type ElementMosaicProps<T> = MosaicProps<T>;

export type ImageMosaicProps = BaseImageMosaicProps &
    MosaicWalkProps & {
        /** Draws one tile. The picture is handed in rather than built, so the consumer decides what surrounds it. */
        renderItem?: Snippet<[renderImage: Snippet, state: MosaicItemState]>;
    };

export type MosaicTileProps = {
    /** Whether the tile is given the packed size, rather than keeping its own. */
    isSized: boolean;
    /** Draws the tile's content, and is told which item it is and how it was placed. */
    renderTile: Snippet<[index: number, state: MosaicItemState]>;
    /** Which item the tile shows, counting in the order the items were given. */
    index: number;
    /** Where the tile falls in reading order. */
    readingIndex: number;
    /** How many items there are. */
    itemCount: number;
    /** The box the tile was packed into, or `undefined` while it is not placed. */
    rect: Rect | undefined;
    /** Whether the mosaic is walked by the arrow keys, which makes the tile a button. */
    isWalked: boolean;
    /** Whether the tile is the mosaic's one tab stop. */
    isTabStop: boolean;
    /** Whether the latest layout came from the tiles changing rather than from the room changing. */
    isRepack: boolean;
    /** How long a glide to a new box takes. */
    glideDurationMs: number;
    /** Hands the tile's button to the mosaic, so the arrow keys can focus it. */
    attachButton: Attachment<HTMLElement>;
    /** Runs when the tile takes focus or is pressed. */
    onFocusSlot: () => void;
    /** Runs when the tile is activated. */
    onActivate: (index: number) => void;
};
