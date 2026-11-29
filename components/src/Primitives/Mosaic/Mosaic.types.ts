import type { Point2d, Rect, Size2d } from "@thewaver/ss-utils";

export type MosaicSizeAnchor = "width" | "height";

export type MosaicSizing = "fixed" | "scaled";

export type MosaicContour = "rectangle" | "ragged" | "collage";

export type MosaicResizing = "rearrange" | "scale";

export type MosaicTargetAspectRatio = Size2d | "container";

export type MosaicOrientation = "horizontal" | "vertical";

export type MosaicStep = "previous" | "next" | "up" | "down" | "first" | "last";

export type MosaicPlacement = Rect & {
    /** Which item this box belongs to, counting from zero in the order the items were given. */
    index: number;
};

export type MosaicPackDefs = {
    /** Each item's measured size, in the order the items were given. An unmeasured item is zero by zero. */
    sizes: Size2d[];
    /** How much room there is across the anchored axis, which is the one the packing has to fit. */
    anchoredExtent: number;
    /** The space to leave between boxes. */
    gap: number;
};

export type MosaicItemState = {
    /** Which item this is, counting from zero in the order the items were given. */
    index: number;
    /** Where this item falls when the mosaic is read left to right and top to bottom, which is not the order it was given in. */
    readingIndex: number;
    /** How many items there are. */
    itemCount: number;
    /** The box this item was packed into. */
    rect: Rect;
    /**
     * Whether this tile holds keyboard focus and the browser would advertise it, which is when a ring belongs on
     * it. Only ever `true` in a mosaic walked by the arrow keys, since otherwise the tile is not what takes focus.
     */
    isFocusVisible: boolean;
};

export type MosaicState = {
    /** Which side the mosaic takes as given: it fills that one and works the other out from the tiles. */
    sizeAnchor?: MosaicSizeAnchor;
    /** The space between tiles. */
    gap?: number;
    /**
     * How long a tile takes to glide from where it was packed to where it is packed now, when a tile is added,
     * taken out or changes size. `0`, the default, moves it at once. The mosaic's own container resizing never
     * glides, and under reduced motion every tile jumps.
     */
    transitionDurationMs?: number;
};

export type MosaicImageSource = {
    src: string;
    alt: string;
};

export type MosaicFit = {
    /** How much every box is scaled by. */
    scale: number;
    /** How far every box is moved right after scaling. */
    x: number;
    /** How far every box is moved down after scaling. */
    y: number;
};

export type MosaicLayout = {
    placements: MosaicPlacement[];
    freeExtent: number;
    anchoredExtent: number;
};

export type BaseMosaicWalkProps<TLabel = string> =
    | {
          /**
           * Names the mosaic for assistive technology. Required with {@link BaseMosaicWalkProps.onActivate}, since a
           * set of tiles walked as one stop is announced by this name before any tile is.
           */
          ariaLabel: TLabel;
          /**
           * Runs when a tile is pressed, or activated with Enter or Space, and is told which item it was, counting
           * in the order the items were given. Giving it makes the mosaic a single tab stop: Left and Right walk
           * the reading order, Up and Down go to the tile below or above that overlaps this one the most, and
           * Home and End go to the first and last.
           */
          onActivate: (index: number) => void;
      }
    | {
          /** Only with {@link BaseMosaicWalkProps.onActivate}; a mosaic that is not walked is not a stop to name. */
          ariaLabel?: undefined;
          /** Left out, the mosaic is no tab stop of its own and whatever the tiles hold takes focus as usual. */
          onActivate?: undefined;
      };

export type MosaicContourProps =
    | {
          /**
           * The edge a mosaic of scaled tiles comes out with. `"rectangle"`, the default, stretches every row to fill
           * the fixed side, so the mosaic is a clean rectangle and the tiles take whatever size that costs.
           * `"ragged"` gives every row one thickness and leaves each as long as its tiles make it, so the inside has
           * no holes and the edge along the fixed side is uneven. `"collage"` gives every tile its own size so that
           * together they fill a rectangle with no holes and no rows.
           */
          contour?: "rectangle";
          /** Only with a ragged contour; a row that fills the fixed side has no room to be placed in. */
          origin?: undefined;
          /**
           * Which way the stretched lines run: `"horizontal"` lays rows, `"vertical"` lays columns. Left out, they run along the
           * fixed side — rows with the width fixed, columns with the height fixed. Run the other way, they stack along
           * the fixed side, and their length comes from the target shape.
           */
          orientation?: MosaicOrientation;
          /** Only with a ragged contour; a stretched line has no room for anything else. */
          isReordered?: undefined;
      }
    | {
          /** Leaves every row or column as long as its tiles make it, so its far edge is uneven. */
          contour: "ragged";
          /**
           * Where each row or column lines up in the room it leaves, as a share: `0` flush with its start, `0.5`
           * centered, `1` flush with its end. Only the share along the lines is read — `x` for rows, `y` for
           * columns — since the lines stack against each other with no room between them. Values outside 0 to 1 are
           * held to it. Left out, the start.
           */
          origin?: Point2d;
          /**
           * Which way the lines run: `"horizontal"` lays rows, `"vertical"` lays columns. Left out, they run along the
           * fixed side — rows with the width fixed, columns with the height fixed. Run the other way, they stack along
           * the fixed side, and their length comes from the target shape.
           */
          orientation?: MosaicOrientation;
          /**
           * Whether a tile may go into an earlier line that still has room for it, which fills short lines at the cost
           * of the order the items were given in; the reading order then follows the new arrangement. Left out, tiles
           * keep their order and a line closes as soon as the next one does not fit.
           */
          isReordered?: boolean;
      }
    | {
          /**
           * Gives every tile its own size, so that together they fill a rectangle with no holes: tiles are split into
           * nested groups laid side by side or one above the other, and each group's tiles are sized to share its
           * room exactly. Tiles keep their shapes, but two of the same shape may come out very different sizes.
           */
          contour: "collage";
          /** Only with a ragged contour; a collage has no room left over to place anything in. */
          origin?: undefined;
          /** Only with a rectangle or ragged contour; a collage nests both directions. */
          orientation?: undefined;
          /** Only with a ragged contour; a collage keeps the order the items were given in. */
          isReordered?: undefined;
      };

export type MosaicFixedSizingProps = {
    /**
     * Whether tiles keep their own size or only their shape. `"fixed"`, the default, measures each tile as it
     * renders and packs it at that size, leaving holes where nothing fits. `"scaled"` takes each tile's shape
     * from `computeAspectRatio` and resizes the tiles to pack them.
     */
    sizing?: "fixed";
    /**
     * The point the packing grows outward from, as a share of the mosaic's width and height: `{ x: 0, y: 0 }`
     * is the top left, `{ x: 0.5, y: 0.5 }` the center, `{ x: 1, y: 1 }` the bottom right. Each tile goes into
     * the free place nearest it, tallest first, so the large tiles gather there and holes are pushed out to
     * the edges. Along the fixed side the share is a point on it; along the other it is how much of the mosaic
     * ends up before the point rather than after it. Values outside 0 to 1 are held to it. Left out, the top
     * left.
     */
    origin?: Point2d;
    /** Only with scaled tiles. */
    computeAspectRatio?: undefined;
    /** Only with scaled tiles. */
    targetAspectRatio?: undefined;
    /** Only with scaled tiles; fixed tiles leave whatever edge their sizes make. */
    contour?: undefined;
    /** Only with scaled tiles in rows or columns. */
    orientation?: undefined;
    /** Only with scaled tiles in ragged rows or columns. */
    isReordered?: undefined;
    /** Only with scaled tiles; fixed tiles keep their own size whatever the room. */
    resizing?: undefined;
};

export type MosaicScaledSizingValues = {
    /** Resizes every tile to pack it, keeping only its shape. */
    sizing: "scaled";
    /**
     * What happens when the room changes size. `"rearrange"`, the default, packs the tiles again for the new room.
     * `"scale"` keeps the arrangement and scales it, gap included, to fit inside the room both ways, centered, so a
     * resize costs almost nothing; it packs again only when something other than the room changes. With `"scale"` the
     * mosaic fills its parent both ways, so the parent needs a height of its own.
     */
    resizing?: MosaicResizing;
    /**
     * The shape the whole mosaic aims to come out as, as a width and a height. `"container"` aims at the shape of the
     * room it is given, so a room made taller asks for more rows; the mosaic then fills its parent both ways, so the
     * parent needs a height of its own. Left out, a square.
     */
    targetAspectRatio?: MosaicTargetAspectRatio;
};

export type MosaicScaledSizingCbs<T> = {
    /**
     * The shape of one item, as a width and a height of which only the proportion is read. Answering
     * `undefined` means the shape is not known yet: the tile is rendered hidden and takes its place once it is.
     * Whatever a tile holds is stretched to the size it is given.
     */
    computeAspectRatio: (item: T) => Size2d | undefined;
};

export type MosaicSizingProps<T> =
    MosaicFixedSizingProps | (MosaicScaledSizingValues & MosaicScaledSizingCbs<T> & MosaicContourProps);

export type BaseMosaicValues<T> = MosaicState & {
    /**
     * The items to pack. Each one keeps its own tile for as long as it is in the list, so taking one out moves the
     * others rather than handing each the next one's contents.
     */
    items: T[];
};

export type BaseMosaicProps<T> = BaseMosaicValues<T> & MosaicSizingProps<T> & BaseMosaicWalkProps;
