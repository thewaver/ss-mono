import type { Point2d, Rect, Size2d } from "@thewaver/ss-utils";

import { MOSAIC_DEFAULTS } from "./Mosaic.const";
import type {
    MosaicContour,
    MosaicFit,
    MosaicLayout,
    MosaicOrientation,
    MosaicPackDefs,
    MosaicPlacement,
    MosaicSizeAnchor,
    MosaicSizing,
    MosaicStep,
} from "./Mosaic.types";

/** A candidate position for an item. */
type MosaicSpot = {
    x: number;
    y: number;
};

/** Which step each arrow and edge key takes in a walked mosaic. */
const STEP_BY_KEY: Record<string, MosaicStep> = {
    ArrowLeft: "previous",
    ArrowRight: "next",
    ArrowUp: "up",
    ArrowDown: "down",
    Home: "first",
    End: "last",
};

/** The computed `transform` of an element with none. */
const IDENTITY_TRANSFORM = "none";

/** The easing a re-pack glide runs on. */
const GLIDE_EASING = "ease";

/** One keyframe of a glide: an offset from the final position, and the size to draw at where the tile is sized. */
const toGlideFrame = (offsetX: number, offsetY: number, size: Rect | undefined) => ({
    transform: `translate(${offsetX}px, ${offsetY}px)`,
    ...(size ? { width: `${size.width}px`, height: `${size.height}px` } : {}),
});

/** Where a tile is on screen mid-glide, read off its computed transform and size, relative to the box it left. */
const readShownRect = (element: HTMLElement, from: Rect): Rect => {
    const style = getComputedStyle(element);
    const offset = style.transform === IDENTITY_TRANSFORM ? undefined : new DOMMatrixReadOnly(style.transform);

    return {
        x: from.x + (offset?.e ?? 0),
        y: from.y + (offset?.f ?? 0),
        width: parseFloat(style.width),
        height: parseFloat(style.height),
    };
};

/** Slack when deciding whether two items really do overlap. Placements arrive from division, so edges meant to line up can be fractions of a pixel apart. */
const CUT_TOLERANCE_PX = 0.5;

/** A box being packed, grown by the gap on its far edges so that two neighbors touch rather than leave room. */
type MosaicCellBox = Rect & {
    index: number;
};

/** How far apart two edges may be and still count as touching. */
const TOUCH_TOLERANCE_PX = 0.001;

/** How many halvings the search for a ragged row's thickness takes, which is far finer than a pixel. */
const RAGGED_SEARCH_STEPS = 40;

/** The development warning for a mosaic that scales to fit a room with no height. */
const NO_ROOM_HEIGHT_WARNING =
    'it fills its room both ways, for resizing "scale" or targetAspectRatio "container", but the room has no height, so it is drawn at nothing or aims at nothing. Give its parent a height.';

/** Holds a share to the range from nothing to the whole. */
const clampShare = (share: number) => Math.min(1, Math.max(0, share));

/** Holds a value between two bounds, the lower winning where they cross. */
const clampBetween = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Whether two stretches along one axis share more than a touch. */
const getIsSpanOverlapping = (aStart: number, aSize: number, bStart: number, bSize: number) =>
    aStart + TOUCH_TOLERANCE_PX < bStart + bSize && bStart + TOUCH_TOLERANCE_PX < aStart + aSize;

/** Whether two boxes overlap by more than a touch. */
const getIsOverlapping = (a: Rect, b: Rect) =>
    getIsSpanOverlapping(a.x, a.width, b.x, b.width) && getIsSpanOverlapping(a.y, a.height, b.y, b.height);

/**
 * How long the free side has to be to hold what reaches a given distance before and after the origin line, once
 * that line sits at its share of the way along. A share of nothing allows nothing before the line, and a share of
 * the whole nothing after it.
 */
const getExtentCost = (before: number, after: number, share: number) =>
    Math.max(
        share > 0 ? before / share : before > TOUCH_TOLERANCE_PX ? Infinity : 0,
        share < 1 ? after / (1 - share) : after > TOUCH_TOLERANCE_PX ? Infinity : 0,
    );

/**
 * Every place a box could go against one already placed: touching each of its four sides, lined up with either end
 * of that side or slid along it as near the preferred place as it reaches.
 */
const getCandidateSpots = (cell: Size2d, boxes: MosaicCellBox[], preferred: MosaicSpot): MosaicSpot[] =>
    boxes.flatMap((box) => {
        const xs = [
            box.x,
            box.x + box.width - cell.width,
            clampBetween(preferred.x, box.x - cell.width, box.x + box.width),
        ];
        const ys = [
            box.y,
            box.y + box.height - cell.height,
            clampBetween(preferred.y, box.y - cell.height, box.y + box.height),
        ];

        return [
            ...xs.flatMap((x) => [
                { x, y: box.y + box.height },
                { x, y: box.y - cell.height },
            ]),
            ...ys.flatMap((y) => [
                { x: box.x + box.width, y },
                { x: box.x - cell.width, y },
            ]),
        ];
    });

/**
 * How far a box can slide along one axis toward a target before it meets another box, stopping at the target if
 * nothing is in the way.
 */
const slideAlong = (box: Rect, target: number, isAcross: boolean, boxes: Rect[]) => {
    const start = isAcross ? box.x : box.y;
    const size = isAcross ? box.width : box.height;

    const blockers = boxes
        .filter((other) =>
            isAcross
                ? getIsSpanOverlapping(box.y, box.height, other.y, other.height)
                : getIsSpanOverlapping(box.x, box.width, other.x, other.width),
        )
        .map((other) =>
            isAcross ? { start: other.x, end: other.x + other.width } : { start: other.y, end: other.y + other.height },
        );

    if (target < start) {
        return blockers.reduce(
            (reach, other) => (other.end <= start + TOUCH_TOLERANCE_PX ? Math.max(reach, other.end) : reach),
            target,
        );
    }

    return blockers.reduce(
        (reach, other) =>
            other.start >= start + size - TOUCH_TOLERANCE_PX ? Math.min(reach, other.start - size) : reach,
        target,
    );
};

/**
 * Moves a chosen box toward its preferred place, along the free axis and then across, until neither move gets it
 * any nearer. Each move only brings it closer, so the packing never grows from it, and what it closes is the room a
 * candidate leaves by lining up with a neighbor rather than resting against one.
 */
const settleBox = (box: MosaicCellBox, preferred: MosaicSpot, boxes: MosaicCellBox[]) => {
    let settled = box;

    for (let pass = 0; pass <= boxes.length; pass++) {
        const y = slideAlong(settled, preferred.y, false, boxes);
        const x = slideAlong({ ...settled, y }, preferred.x, true, boxes);

        if (x === settled.x && y === settled.y) break;

        settled = { ...settled, x, y };
    }

    return settled;
};

/** What the packer around an origin knows about the boxes placed so far, which a cost may read. */
type MosaicPackState = {
    before: number;
    after: number;
};

/**
 * Places boxes one at a time around an origin, tallest first, each into the candidate place that costs least and,
 * among equal costs, lies nearest the origin, then slides it toward the origin until it rests against its neighbors.
 * The cost is the caller's.
 */
const packAroundOrigin = (
    { sizes, anchoredExtent, gap }: MosaicPackDefs,
    origin: Point2d,
    getCost: (box: Rect, state: MosaicPackState, shareY: number) => number,
): MosaicPlacement[] => {
    const limit = anchoredExtent + gap;
    const shareX = clampShare(origin.x);
    const shareY = clampShare(origin.y);

    const cells = sizes
        .map((size, index) => ({ index, width: size.width + gap, height: size.height + gap }))
        .filter((cell) => cell.width > gap && cell.height > gap)
        .sort((a, b) => b.height - a.height || b.width - a.width || a.index - b.index);

    const boxes: MosaicCellBox[] = [];
    const state = { before: 0, after: 0 };

    for (const cell of cells) {
        const maxX = Math.max(0, limit - cell.width);
        const preferred = {
            x: clampBetween(shareX * anchoredExtent - (cell.width - gap) * 0.5, 0, maxX),
            y: -shareY * cell.height,
        };

        let best: MosaicCellBox | undefined;
        let bestCost = Infinity;
        let bestDistance = Infinity;

        for (const spot of boxes.length ? getCandidateSpots(cell, boxes, preferred) : [preferred]) {
            const box = { ...cell, x: clampBetween(spot.x, 0, maxX), y: spot.y };
            const cost = getCost(box, state, shareY);

            if (cost === Infinity || cost > bestCost + TOUCH_TOLERANCE_PX) continue;

            const distance = (box.x - preferred.x) ** 2 + (box.y - preferred.y) ** 2;

            if (cost > bestCost - TOUCH_TOLERANCE_PX && distance >= bestDistance) continue;
            if (boxes.some((other) => getIsOverlapping(box, other))) continue;

            best = box;
            bestCost = cost;
            bestDistance = distance;
        }

        const fallback = { ...cell, x: preferred.x, y: shareY < 1 ? state.after : -state.before - cell.height };
        const placed = settleBox(best ?? fallback, preferred, boxes);

        boxes.push(placed);
        state.before = Math.max(state.before, -placed.y);
        state.after = Math.max(state.after, placed.y + placed.height);
    }

    return boxes.map((box) => ({
        index: box.index,
        x: box.x,
        y: box.y + state.before,
        width: box.width - gap,
        height: box.height - gap,
    }));
};

/** A run of items sharing a row, from one index up to but not including another. */
type MosaicRow = {
    from: number;
    to: number;
};

/** An item reduced to its aspect ratio, which is all the scaled packing needs. */
type MosaicCell = {
    index: number;
    ratio: number;
};

/** An unstretched row or column: which cells it holds, by their place in the list of cells, and how long it came out. */
type MosaicRaggedLine = {
    members: number[];
    length: number;
};

/**
 * Breaks items into lines that may not run past a limit. Kept in order, a line closes as soon as the next item would
 * not fit; reordered, each item goes into the first line with room for it, and a new line opens only when none has.
 */
const flowIntoLines = (lengths: number[], limit: number, gap: number, isReordered: boolean) => {
    const lines: MosaicRaggedLine[] = [];

    lengths.forEach((length, at) => {
        const fits = (line: MosaicRaggedLine) => line.length + gap + length <= limit + TOUCH_TOLERANCE_PX;
        const last = lines[lines.length - 1];
        const line = isReordered ? lines.find(fits) : last && fits(last) ? last : undefined;

        if (line) {
            line.members.push(at);
            line.length += gap + length;
        } else {
            lines.push({ members: [at], length });
        }
    });

    return lines;
};

/** How far a set of lines of one thickness reaches across them, gaps included. */
const getLinesExtent = (lineCount: number, thickness: number, gap: number) =>
    lineCount * thickness + (lineCount - 1) * gap;

/** The free extent a mosaic of a given proportion has when its fixed side is a given length. */
const getTargetExtent = (anchoredExtent: number, targetAspectRatio: Size2d) =>
    targetAspectRatio.width > 0
        ? (anchoredExtent * targetAspectRatio.height) / targetAspectRatio.width
        : anchoredExtent;

/** Turns items into cells carrying their aspect ratio, leaving out any with no height. */
const toCells = (sizes: Size2d[]): MosaicCell[] =>
    sizes
        .map((size, index) => ({ index, ratio: size.height > 0 ? size.width / size.height : 0 }))
        .filter((cell) => cell.ratio > 0);

/**
 * How tall a row of items becomes when stretched to fill the width.
 *
 * Items in a row keep their aspect ratios and share the width, so their common height falls out of
 * the ratios: the wider the items, the shorter the row. Reports `Infinity` for a row that cannot fit
 * its own gaps, which is what excludes it from the search.
 */
const getRowExtent = (ratioSums: number[], row: MosaicRow, anchoredExtent: number, gap: number) => {
    const span = anchoredExtent - (row.to - row.from - 1) * gap;
    const ratioSum = ratioSums[row.to] - ratioSums[row.from];

    return span > 0 && ratioSum > 0 ? span / ratioSum : Infinity;
};

/** How tall a whole set of rows comes to, gaps included. */
const getTotalExtent = (rows: MosaicRow[], ratioSums: number[], anchoredExtent: number, gap: number) =>
    rows.reduce((extent, row) => extent + getRowExtent(ratioSums, row, anchoredExtent, gap), 0) +
    (rows.length - 1) * gap;

/**
 * Splits the items into a given number of rows, as evenly as possible.
 *
 * The items keep their order, so the only choice is where to cut — and a greedy pass cuts badly,
 * leaving one row much taller than the rest. This costs every possible set of cuts and keeps the
 * cheapest, charging the square of each row's departure from the target height so one bad row
 * outweighs several slightly wrong ones. Solved by building up from one row at a time, so the work
 * grows with the item count rather than exploding.
 *
 * Gives `undefined` when the items cannot be divided into that many rows at all.
 */
const partitionIntoRows = (
    ratioSums: number[],
    rowCount: number,
    anchoredExtent: number,
    gap: number,
    targetRowExtent: number,
) => {
    const cellCount = ratioSums.length - 1;
    const cost = Array.from({ length: rowCount + 1 }, () => new Array<number>(cellCount + 1).fill(Infinity));
    const cut = Array.from({ length: rowCount + 1 }, () => new Array<number>(cellCount + 1).fill(0));

    cost[0][0] = 0;

    for (let row = 1; row <= rowCount; row++) {
        for (let end = row; end <= cellCount; end++) {
            for (let start = end - 1; start >= row - 1; start--) {
                const extent = getRowExtent(ratioSums, { from: start, to: end }, anchoredExtent, gap);

                if (extent === Infinity) break;

                const error = (extent - targetRowExtent) ** 2;

                if (extent < targetRowExtent && error > cost[row][end]) break;
                if (cost[row - 1][start] === Infinity) continue;

                const total = cost[row - 1][start] + error;

                if (total > cost[row][end]) continue;

                cost[row][end] = total;
                cut[row][end] = start;
            }
        }
    }

    if (cost[rowCount][cellCount] === Infinity) return undefined;

    const rows: MosaicRow[] = [];
    let end = cellCount;

    for (let row = rowCount; row > 0; row--) {
        const from = cut[row][end];

        rows.unshift({ from, to: end });
        end = from;
    }

    return rows;
};

/** Where a placement begins along the axis currently being cut. */
const getBandStart = (placement: MosaicPlacement, isBanded: boolean) => (isBanded ? placement.y : placement.x);

/** Where a placement ends along the axis currently being cut. */
const getBandEnd = (placement: MosaicPlacement, isBanded: boolean) =>
    isBanded ? placement.y + placement.height : placement.x + placement.width;

/**
 * Splits placements into groups that can be separated by a straight cut across one axis.
 *
 * A group ends where the next placement starts beyond everything so far — anything overlapping stays
 * in the same group, since no line could pass between them.
 */
const splitIntoBands = (placements: MosaicPlacement[], isBanded: boolean) => {
    const sorted = [...placements].sort(
        (a, b) => getBandStart(a, isBanded) - getBandStart(b, isBanded) || a.index - b.index,
    );

    const bands: MosaicPlacement[][] = [];
    let frontier = -Infinity;

    for (const placement of sorted) {
        if (!bands.length || getBandStart(placement, isBanded) + CUT_TOLERANCE_PX >= frontier) {
            bands.push([]);
            frontier = -Infinity;
        }

        bands[bands.length - 1].push(placement);
        frontier = Math.max(frontier, getBandEnd(placement, isBanded));
    }

    return bands;
};

/** Orders placements by their top-left corners, as a last resort. */
const compareByReadingCorner = (a: MosaicPlacement, b: MosaicPlacement) => a.y - b.y || a.x - b.x || a.index - b.index;

/**
 * Orders placements by cutting the layout apart, alternating axes.
 *
 * A mosaic has no rows and columns to read along, so reading order is found by splitting it
 * horizontally, splitting each piece vertically, and so on down until every piece holds one item.
 * That gives the order a person's eye follows even for a layout of mixed sizes, where sorting by
 * position alone would jump about.
 *
 * Where a piece cannot be cut on either axis — the items genuinely overlap both ways — it falls back
 * to top-left corner order, which is at least stable.
 */
const cutIntoReadingOrder = (
    placements: MosaicPlacement[],
    isBanded: boolean,
    hasTriedBothAxes: boolean,
): MosaicPlacement[] => {
    if (placements.length < 2) return placements;

    const bands = splitIntoBands(placements, isBanded);

    if (bands.length > 1) return bands.flatMap((band) => cutIntoReadingOrder(band, !isBanded, false));

    if (hasTriedBothAxes) return [...placements].sort(compareByReadingCorner);

    return cutIntoReadingOrder(placements, !isBanded, true);
};

/** How far two placements share the horizontal axis. Zero or less when they sit side by side. */
const getSideOverlap = (a: MosaicPlacement, b: MosaicPlacement) =>
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);

/** Whether one placement sits wholly below another, allowing for edges a fraction of a pixel apart. */
const getIsBelow = (upper: MosaicPlacement, lower: MosaicPlacement) =>
    lower.y + CUT_TOLERANCE_PX >= upper.y + upper.height;

/**
 * Whether some of a candidate can be seen from the starting tile, looking straight up or down.
 *
 * Only the stretch the two share across is looked through, and every other candidate lying between them
 * blocks what it covers of that stretch. A candidate blocked across the whole of it is behind something
 * nearer, so a step would skip over a tile to reach it.
 */
const getIsInSight = (
    from: MosaicPlacement,
    candidate: MosaicPlacement,
    candidates: MosaicPlacement[],
    isDown: boolean,
) => {
    const start = Math.max(from.x, candidate.x);
    const end = Math.min(from.x + from.width, candidate.x + candidate.width);

    const blocks = candidates
        .filter(
            (other) => other !== candidate && (isDown ? getIsBelow(other, candidate) : getIsBelow(candidate, other)),
        )
        .map((other) => ({ start: Math.max(start, other.x), end: Math.min(end, other.x + other.width) }))
        .filter((block) => block.end > block.start)
        .sort((a, b) => a.start - b.start);

    let reached = start;

    for (const block of blocks) {
        if (block.start > reached + CUT_TOLERANCE_PX) return true;

        reached = Math.max(reached, block.end);
    }

    return reached + CUT_TOLERANCE_PX < end;
};

/**
 * The tile a vertical step lands on: the one in sight below or above that shares the most width with the
 * starting tile, and the earliest in reading order where two share the same amount.
 */
const findVerticalStep = (from: MosaicPlacement, placements: MosaicPlacement[], isDown: boolean) => {
    const candidates = placements.filter(
        (placement) =>
            placement !== from &&
            getSideOverlap(from, placement) > CUT_TOLERANCE_PX &&
            (isDown ? getIsBelow(from, placement) : getIsBelow(placement, from)),
    );

    let best: MosaicPlacement | undefined;
    let bestOverlap = 0;

    for (const candidate of candidates) {
        if (!getIsInSight(from, candidate, candidates, isDown)) continue;

        const overlap = getSideOverlap(from, candidate);

        if (overlap > bestOverlap + CUT_TOLERANCE_PX) {
            best = candidate;
            bestOverlap = overlap;
        }
    }

    return best;
};

/**
 * A group in a collage, and how wide it comes out for a given height: `slope` times the height plus `offset`. Every
 * group's width follows its height along a straight line, gaps included, which is what lets a whole collage be sized
 * by working up the groups once and placed by working down them once.
 */
type MosaicCollageNode = {
    slope: number;
    offset: number;
} & ({ kind: "leaf" } | { kind: "side_by_side" | "stacked"; first: MosaicCollageNode; second: MosaicCollageNode });

/** Two groups side by side, sharing one height. */
const joinSideBySide = (first: MosaicCollageNode, second: MosaicCollageNode, gap: number): MosaicCollageNode => ({
    kind: "side_by_side",
    first,
    second,
    slope: first.slope + second.slope,
    offset: first.offset + second.offset + gap,
});

/** Two groups one above the other, sharing one width. */
const joinStacked = (first: MosaicCollageNode, second: MosaicCollageNode, gap: number): MosaicCollageNode => {
    const slope = 1 / (1 / first.slope + 1 / second.slope);

    return {
        kind: "stacked",
        first,
        second,
        slope,
        offset: (first.offset / first.slope + second.offset / second.slope - gap) * slope,
    };
};

/** How tall a group comes out at a given width. */
const getCollageHeight = (node: MosaicCollageNode, width: number) => (width - node.offset) / node.slope;

/**
 * Builds a collage over a run of cells for a room of a given size: the run is halved, the halves are built for their
 * share of the room, and they are joined side by side or one above the other, whichever comes out nearer the room's
 * shape.
 */
const buildCollage = (cells: MosaicCell[], width: number, height: number, gap: number): MosaicCollageNode => {
    if (cells.length === 1) return { kind: "leaf", slope: cells[0].ratio, offset: 0 };

    const half = Math.floor(cells.length * 0.5);
    const share = half / cells.length;
    const firstCells = cells.slice(0, half);
    const secondCells = cells.slice(half);

    const sideBySide = joinSideBySide(
        buildCollage(firstCells, width * share, height, gap),
        buildCollage(secondCells, width * (1 - share), height, gap),
        gap,
    );
    const stacked = joinStacked(
        buildCollage(firstCells, width, height * share, gap),
        buildCollage(secondCells, width, height * (1 - share), gap),
        gap,
    );

    const missBy = (node: MosaicCollageNode) => Math.abs(Math.log(Math.max(getCollageHeight(node, width), 1) / height));

    return missBy(sideBySide) <= missBy(stacked) ? sideBySide : stacked;
};

/** Writes a collage's placements into a box, handing each group its exact share of the room. */
const placeCollage = (
    node: MosaicCollageNode,
    box: Rect,
    cells: MosaicCell[],
    from: number,
    gap: number,
    placements: MosaicPlacement[],
): number => {
    if (node.kind === "leaf") {
        placements.push({ index: cells[from].index, ...box });

        return from + 1;
    }

    if (node.kind === "side_by_side") {
        const firstWidth = node.first.slope * box.height + node.first.offset;
        const next = placeCollage(node.first, { ...box, width: firstWidth }, cells, from, gap, placements);

        return placeCollage(
            node.second,
            { ...box, x: box.x + firstWidth + gap, width: box.width - firstWidth - gap },
            cells,
            next,
            gap,
            placements,
        );
    }

    const firstHeight = getCollageHeight(node.first, box.width);
    const next = placeCollage(node.first, { ...box, height: firstHeight }, cells, from, gap, placements);

    return placeCollage(
        node.second,
        { ...box, y: box.y + firstHeight + gap, height: box.height - firstHeight - gap },
        cells,
        next,
        gap,
        placements,
    );
};

/**
 * Packs items of differing sizes into a mosaic, and works out what order to read them in.
 *
 * Three packings, for three different intentions. The fixed one keeps every item at its own size and
 * fits them together like bricks around an origin, leaving gaps where nothing fits. The stretched one
 * keeps every item's aspect ratio but stretches rows to the full width, so there are no gaps at all —
 * the price being that items change size. The ragged one keeps the aspect ratios and gives every row
 * one thickness without stretching it, so the inside has no gaps and the edge is uneven.
 *
 * All three work along one axis and are given the other as fixed, which is what lets a mosaic run either
 * down or across: the caller transposes on the way in and back on the way out.
 */
export namespace MosaicUtils {
    /** Swaps a size's two axes. */
    export const transposeSize = (size: Size2d): Size2d => ({ width: size.height, height: size.width });

    /** Swaps a placement's two axes, so a packing done one way round can be used the other. */
    export const transposePlacement = (placement: MosaicPlacement): MosaicPlacement => ({
        index: placement.index,
        x: placement.y,
        y: placement.x,
        width: placement.height,
        height: placement.width,
    });

    /**
     * How far the packing reached along the free axis.
     *
     * This is the mosaic's own height, once the width has been filled.
     *
     * @param placements The packed placements.
     */
    export const getFreeExtent = (placements: MosaicPlacement[]) =>
        placements.reduce((extent, placement) => Math.max(extent, placement.y + placement.height), 0);

    /**
     * Fits items together at their own sizes, growing outward from an origin.
     *
     * Items are placed tallest first, each into the free place nearest the origin that makes the mosaic grow the
     * least along the free side, then slid toward the origin until it rests against its neighbors. That fills the
     * rows nearest the origin first and drops short items into the room beside tall ones, so the holes that remain
     * are pushed out to the edges.
     *
     * Items wider than the mosaic keep their width and are reserved against the full width, so an oversized item
     * takes a row of its own rather than being dropped.
     *
     * @param defs.sizes The items' sizes.
     * @param defs.anchoredExtent The width to fill.
     * @param defs.gap The space between items.
     * @param origin The point to grow from, as a share of the width and of the finished height: across the width it
     * is a point, down the height it is how much of the mosaic ends up above that point. Held to 0 to 1. Left out,
     * the top left.
     * @returns One placement per item, in the order they were placed rather than the order they were given — each
     * carries its own `index`, so the caller can match them up. Items with no width or height are left out.
     */
    export const packFixed = (defs: MosaicPackDefs, origin: Point2d = MOSAIC_DEFAULTS.origin): MosaicPlacement[] =>
        packAroundOrigin(defs, origin, (box, state, shareY) =>
            getExtentCost(Math.max(state.before, -box.y), Math.max(state.after, box.y + box.height), shareY),
        );

    /**
     * Fills rows edge to edge, scaling items to make them fit.
     *
     * Items keep their aspect ratios and keep their order; what is chosen is where to break the rows.
     * Every row count is tried, the cuts within each are placed as evenly as possible, and the one whose
     * total height comes closest to the target is kept. The search stops as soon as a row count
     * overshoots the target, since adding rows only makes it taller.
     *
     * @param defs.sizes The items' sizes. Only their aspect ratios are used.
     * @param defs.anchoredExtent The width to fill.
     * @param defs.gap The space between items.
     * @param targetAspectRatio The proportion the whole mosaic should aim for. Without a width it falls
     * back to a square.
     * @returns One placement per item, in reading order. Items with no height are left out, and an empty
     * list comes back when nothing can be placed.
     */
    export const packStretchedRows = (
        { sizes, anchoredExtent, gap }: MosaicPackDefs,
        targetAspectRatio: Size2d,
    ): MosaicPlacement[] => {
        const cells: MosaicCell[] = sizes
            .map((size, index) => ({ index, ratio: size.height > 0 ? size.width / size.height : 0 }))
            .filter((cell) => cell.ratio > 0);

        if (!cells.length) return [];

        const ratioSums = [0];

        for (const cell of cells) ratioSums.push(ratioSums[ratioSums.length - 1] + cell.ratio);

        const targetExtent =
            targetAspectRatio.width > 0
                ? (anchoredExtent * targetAspectRatio.height) / targetAspectRatio.width
                : anchoredExtent;

        let best: MosaicRow[] | undefined;
        let bestDistance = Infinity;

        for (let rowCount = 1; rowCount <= cells.length; rowCount++) {
            const targetRowExtent = Math.max(0, (targetExtent - (rowCount - 1) * gap) / rowCount);
            const rows = partitionIntoRows(ratioSums, rowCount, anchoredExtent, gap, targetRowExtent);

            if (!rows) continue;

            const extent = getTotalExtent(rows, ratioSums, anchoredExtent, gap);
            const distance = Math.abs(extent - targetExtent);

            if (distance < bestDistance) {
                best = rows;
                bestDistance = distance;
            }

            if (extent >= targetExtent) break;
        }

        if (!best) return [];

        const placements: MosaicPlacement[] = [];
        let y = 0;

        for (const row of best) {
            const extent = getRowExtent(ratioSums, row, anchoredExtent, gap);
            let x = 0;

            for (let at = row.from; at < row.to; at++) {
                const width = cells[at].ratio * extent;

                placements.push({ index: cells[at].index, x, y, width, height: extent });
                x += width + gap;
            }

            y += extent + gap;
        }

        return placements;
    };

    /**
     * Lays items in rows of one thickness, scaling them to it but never stretching a row to fill the width.
     *
     * Items keep their aspect ratios, and a row closes once the next item would not fit across, so the inside has no
     * holes and the edge along the width is uneven. The thickness is searched for so the whole mosaic comes out as
     * near the target shape as it can, and is never so thick that one item alone would be wider than the mosaic.
     *
     * @param defs.sizes The items' sizes. Only their aspect ratios are used.
     * @param defs.anchoredExtent The width to lay rows across.
     * @param defs.gap The space between items.
     * @param targetAspectRatio The proportion the whole mosaic should aim for. Without a width it falls back to a
     * square.
     * @param origin Where each row sits in the room it leaves: only `x` is read, `0` flush with the start and `1` with
     * the end. Held to 0 to 1. Left out, the start.
     * @param isReordered Whether an item may go into an earlier row that still has room for it, rather than only the
     * row being filled. Left out, items keep their order.
     * @returns One placement per item, row by row. Items with no height are left out, and an empty list comes back
     * when nothing can be placed.
     */
    export const packRaggedRows = (
        { sizes, anchoredExtent, gap }: MosaicPackDefs,
        targetAspectRatio: Size2d,
        origin: Point2d = MOSAIC_DEFAULTS.origin,
        isReordered = false,
    ): MosaicPlacement[] => {
        const cells = toCells(sizes);

        if (!cells.length) return [];

        const targetExtent = getTargetExtent(anchoredExtent, targetAspectRatio);

        const flowAt = (thickness: number) =>
            flowIntoLines(
                cells.map((cell) => cell.ratio * thickness),
                anchoredExtent,
                gap,
                isReordered,
            );

        const extentAt = (thickness: number) => getLinesExtent(flowAt(thickness).length, thickness, gap);

        const widest = cells.reduce((ratio, cell) => Math.max(ratio, cell.ratio), 0);
        let thinner = 0;
        let thicker = anchoredExtent / widest;

        if (extentAt(thicker) > targetExtent) {
            for (let step = 0; step < RAGGED_SEARCH_STEPS; step++) {
                const middle = (thinner + thicker) * 0.5;

                if (extentAt(middle) < targetExtent) thinner = middle;
                else thicker = middle;
            }
        } else {
            thinner = thicker;
        }

        const rowExtent =
            thinner > 0 && Math.abs(extentAt(thinner) - targetExtent) <= Math.abs(extentAt(thicker) - targetExtent)
                ? thinner
                : thicker;

        if (rowExtent <= 0) return [];

        const share = clampShare(origin.x);
        const placements: MosaicPlacement[] = [];
        let y = 0;

        for (const row of flowAt(rowExtent)) {
            let x = Math.max(0, anchoredExtent - row.length) * share;

            for (const at of row.members) {
                const width = cells[at].ratio * rowExtent;

                placements.push({ index: cells[at].index, x, y, width, height: rowExtent });
                x += width + gap;
            }

            y += rowExtent + gap;
        }

        return placements;
    };

    /**
     * Lays items in columns of one width, side by side across the fixed side, each as long as its items make it.
     *
     * The columns are cut at the length the target shape gives the mosaic, so the far edge is uneven and the inside
     * has no holes. The column width is searched for as the widest whose columns still fit across, so the mosaic
     * never runs past its fixed side.
     *
     * @param defs.sizes The items' sizes. Only their aspect ratios are used.
     * @param defs.anchoredExtent The width the columns sit across.
     * @param defs.gap The space between items.
     * @param targetAspectRatio The proportion the whole mosaic should aim for. Without a width it falls back to a
     * square.
     * @param origin Where each column sits in the room it leaves: only `y` is read, `0` flush with the start and `1`
     * with the end. Held to 0 to 1. Left out, the start.
     * @param isReordered Whether an item may go into an earlier column that still has room for it, rather than only
     * the column being filled. Left out, items keep their order.
     * @returns One placement per item, column by column. Items with no height are left out, and an empty list comes
     * back when nothing can be placed.
     */
    export const packRaggedColumns = (
        { sizes, anchoredExtent, gap }: MosaicPackDefs,
        targetAspectRatio: Size2d,
        origin: Point2d = MOSAIC_DEFAULTS.origin,
        isReordered = false,
    ): MosaicPlacement[] => {
        const cells = toCells(sizes);

        if (!cells.length || anchoredExtent <= 0) return [];

        const columnLength = getTargetExtent(anchoredExtent, targetAspectRatio);

        const flowAt = (thickness: number) =>
            flowIntoLines(
                cells.map((cell) => thickness / cell.ratio),
                columnLength,
                gap,
                isReordered,
            );

        const widthAt = (thickness: number) => getLinesExtent(flowAt(thickness).length, thickness, gap);

        let fitting = 0;
        let overflowing = anchoredExtent;

        if (widthAt(overflowing) <= anchoredExtent) {
            fitting = overflowing;
        } else {
            for (let step = 0; step < RAGGED_SEARCH_STEPS; step++) {
                const middle = (fitting + overflowing) * 0.5;

                if (widthAt(middle) <= anchoredExtent) fitting = middle;
                else overflowing = middle;
            }
        }

        if (fitting <= 0) return [];

        const columns = flowAt(fitting);
        const longest = columns.reduce((length, column) => Math.max(length, column.length), 0);
        const share = clampShare(origin.y);
        const placements: MosaicPlacement[] = [];
        let x = 0;

        for (const column of columns) {
            let y = (longest - column.length) * share;

            for (const at of column.members) {
                const height = fitting / cells[at].ratio;

                placements.push({ index: cells[at].index, x, y, width: fitting, height });
                y += height + gap;
            }

            x += fitting + gap;
        }

        return placements;
    };

    /**
     * Fills columns edge to edge, scaling items to make them fit: every column the same length, and the columns
     * together exactly as wide as the fixed side.
     *
     * Items keep their aspect ratios and their order; what is chosen is where to break the columns. Every column count
     * is tried, the cuts within each are placed as evenly as possible, and the one whose length comes closest to the
     * target is kept. With the cuts known, the length that makes the columns fill the width exactly follows directly.
     *
     * @param defs.sizes The items' sizes. Only their aspect ratios are used.
     * @param defs.anchoredExtent The width the columns fill.
     * @param defs.gap The space between items.
     * @param targetAspectRatio The proportion the whole mosaic should aim for. Without a width it falls back to a
     * square.
     * @returns One placement per item, column by column. Items with no height are left out, and an empty list comes
     * back when nothing can be placed.
     */
    export const packStretchedColumns = (
        { sizes, anchoredExtent, gap }: MosaicPackDefs,
        targetAspectRatio: Size2d,
    ): MosaicPlacement[] => {
        const cells = toCells(sizes);

        if (!cells.length || anchoredExtent <= 0) return [];

        const targetLength = getTargetExtent(anchoredExtent, targetAspectRatio);
        const inverseSums = [0];

        for (const cell of cells) inverseSums.push(inverseSums[inverseSums.length - 1] + 1 / cell.ratio);

        const getLengthFor = (columns: MosaicRow[]) => {
            const inverseOfSums = columns.reduce(
                (sum, column) => sum + 1 / (inverseSums[column.to] - inverseSums[column.from]),
                0,
            );
            const gapShare = columns.reduce(
                (sum, column) =>
                    sum + (column.to - column.from - 1) / (inverseSums[column.to] - inverseSums[column.from]),
                0,
            );

            return (anchoredExtent - (columns.length - 1) * gap + gap * gapShare) / inverseOfSums;
        };

        let best: { columns: MosaicRow[]; length: number } | undefined;
        let bestDistance = Infinity;

        for (let columnCount = 1; columnCount <= cells.length; columnCount++) {
            const targetWidth = Math.max(0, (anchoredExtent - (columnCount - 1) * gap) / columnCount);
            const columns = partitionIntoRows(inverseSums, columnCount, targetLength, gap, targetWidth);

            if (!columns) continue;

            const length = getLengthFor(columns);
            const distance = Math.abs(length - targetLength);

            if (distance < bestDistance) {
                best = { columns, length };
                bestDistance = distance;
            }

            if (length <= targetLength) break;
        }

        if (!best) return [];

        const placements: MosaicPlacement[] = [];
        let x = 0;

        for (const column of best.columns) {
            const sum = inverseSums[column.to] - inverseSums[column.from];
            const width = (best.length - (column.to - column.from - 1) * gap) / sum;
            let y = 0;

            for (let at = column.from; at < column.to; at++) {
                const height = width / cells[at].ratio;

                placements.push({ index: cells[at].index, x, y, width, height });
                y += height + gap;
            }

            x += width + gap;
        }

        return placements;
    };

    /**
     * Fills a rectangle with no holes, giving every item its own size.
     *
     * Items keep their aspect ratios and their order. The run of items is halved again and again, and each pair of
     * halves is laid side by side or one above the other, whichever brings the whole nearer the target shape; every
     * group's width then follows from its height in a straight line, so the sizes come out exact in one pass down the
     * groups. Two items of the same shape can end up very different sizes.
     *
     * @param defs.sizes The items' sizes. Only their aspect ratios are used.
     * @param defs.anchoredExtent The width to fill.
     * @param defs.gap The space between items.
     * @param targetAspectRatio The proportion the whole mosaic should aim for. Without a width it falls back to a
     * square.
     * @returns One placement per item. Items with no height are left out, and an empty list comes back when nothing
     * can be placed.
     */
    export const packCollage = (
        { sizes, anchoredExtent, gap }: MosaicPackDefs,
        targetAspectRatio: Size2d,
    ): MosaicPlacement[] => {
        const cells = toCells(sizes);

        if (!cells.length || anchoredExtent <= 0) return [];

        const root = buildCollage(cells, anchoredExtent, getTargetExtent(anchoredExtent, targetAspectRatio), gap);
        const height = getCollageHeight(root, anchoredExtent);

        if (height <= 0) return [];

        const placements: MosaicPlacement[] = [];

        placeCollage(root, { x: 0, y: 0, width: anchoredExtent, height }, cells, 0, gap, placements);

        return placements;
    };

    /**
     * How a finished arrangement is scaled and moved to fit inside a room both ways, centered, as `contain` fits an
     * image.
     *
     * @param layout The arrangement, packed for the size it was made at.
     * @param sizeAnchor Which side was fixed when it was packed.
     * @param room The room to fit it in.
     * @returns The scale and the offset to apply to every box; a scale of `1` and no offset when there is nothing to fit.
     */
    export const computeFit = (layout: MosaicLayout, sizeAnchor: MosaicSizeAnchor, room: Size2d): MosaicFit => {
        const width = sizeAnchor === "width" ? layout.anchoredExtent : layout.freeExtent;
        const height = sizeAnchor === "width" ? layout.freeExtent : layout.anchoredExtent;

        if (width <= 0 || height <= 0 || room.width <= 0 || room.height <= 0) return IDENTITY_FIT;

        const scale = Math.min(room.width / width, room.height / height);

        return { scale, x: (room.width - width * scale) * 0.5, y: (room.height - height * scale) * 0.5 };
    };

    /** A fit that changes nothing. */
    export const IDENTITY_FIT: MosaicFit = { scale: 1, x: 0, y: 0 };

    /**
     * A box as it is drawn once its arrangement has been fitted to the room.
     *
     * @param rect The box as packed.
     * @param fit The fit, from {@link MosaicUtils.computeFit}.
     * @returns The box scaled and moved.
     */
    export const fitRect = (rect: Rect, fit: MosaicFit): Rect => ({
        x: fit.x + rect.x * fit.scale,
        y: fit.y + rect.y * fit.scale,
        width: rect.width * fit.scale,
        height: rect.height * fit.scale,
    });

    /**
     * Warns in development when a mosaic that fills its room both ways has a room with no height, which would draw it at
     * nothing or aim it at nothing; the parent has to give it a height. Nothing is blocked or filled in.
     *
     * @param component The component's name, for the message.
     * @param room The room the mosaic was given.
     */
    export const warnIfNoRoomHeight = (component: string, room: Size2d) => {
        if (process.env.NODE_ENV !== "production" && room.width > 0 && room.height <= 0)
            console.warn(`${component}: ${NO_ROOM_HEIGHT_WARNING}`);
    };

    /**
     * Picks the packing for a mosaic's settings, readied for the packer's axes.
     *
     * The packers work with the fixed side across, so with the height fixed the origin and the target shape, which
     * the consumer gives in their own axes, are swapped on the way in; {@link MosaicUtils.computeLayout} swaps the
     * placements back.
     *
     * @param params Whether tiles keep their size or only their shape, the contour of a scaled mosaic, the origin, which
     * way its lines run and whether they may take items out of order,
     * the target shape, and which side is fixed. Anything left out takes its default.
     * @returns The packing function to hand {@link MosaicUtils.computeLayout}.
     */
    export const selectPacker = (params: {
        sizing?: MosaicSizing;
        contour?: MosaicContour;
        origin?: Point2d;
        targetAspectRatio?: Size2d;
        sizeAnchor?: MosaicSizeAnchor;
        orientation?: MosaicOrientation;
        isReordered?: boolean;
    }): ((defs: MosaicPackDefs) => MosaicPlacement[]) => {
        const isTransposed = (params.sizeAnchor ?? MOSAIC_DEFAULTS.sizeAnchor) === "height";
        const isAcross = params.orientation === undefined || (params.orientation === "horizontal") === !isTransposed;
        const isReordered = params.isReordered ?? MOSAIC_DEFAULTS.isReordered;
        const givenOrigin = params.origin ?? MOSAIC_DEFAULTS.origin;
        const origin = isTransposed ? { x: givenOrigin.y, y: givenOrigin.x } : givenOrigin;
        const givenTarget = params.targetAspectRatio ?? MOSAIC_DEFAULTS.targetAspectRatio;
        const targetAspectRatio = isTransposed ? transposeSize(givenTarget) : givenTarget;

        if ((params.sizing ?? MOSAIC_DEFAULTS.sizing) === "fixed") return (defs) => packFixed(defs, origin);

        const contour = params.contour ?? MOSAIC_DEFAULTS.contour;

        if (contour === "collage") return (defs) => packCollage(defs, targetAspectRatio);

        if (contour === "ragged") {
            return isAcross
                ? (defs) => packRaggedRows(defs, targetAspectRatio, origin, isReordered)
                : (defs) => packRaggedColumns(defs, targetAspectRatio, origin, isReordered);
        }

        return isAcross
            ? (defs) => packStretchedRows(defs, targetAspectRatio)
            : (defs) => packStretchedColumns(defs, targetAspectRatio);
    };

    /**
     * Orders placements the way a person's eye would follow them.
     *
     * This is what the keyboard and a screen reader walk, so it has to match what is seen rather than the
     * order the items were given in.
     *
     * @param placements The packed placements.
     * @returns The same placements, reordered.
     */
    export const sortIntoReadingOrder = (placements: MosaicPlacement[]) => cutIntoReadingOrder(placements, true, false);

    /**
     * Which tile a keyboard step moves to.
     *
     * Left and right follow the reading order, since that is the order a mosaic has; up and down follow
     * the geometry instead, because the tile after this one in reading order may be anywhere. A vertical
     * step goes to the tile directly below or above — one not hidden behind a nearer tile across the whole
     * width the two share — that shares the most width with this one, and the earlier in reading order on
     * a tie. None of the steps wraps.
     *
     * @param step `"previous"`, `"next"`, `"up"`, `"down"`, `"first"` or `"last"`.
     * @param fromIndex The item the cursor is on, counting in the order the items were given.
     * @param placements The packed placements, in reading order, as
     * {@link MosaicUtils.sortIntoReadingOrder} gives them. Only these can be landed on.
     * @returns The item to move to, in the order the items were given, or `undefined` when there is none
     * that way or the starting item was not placed.
     */
    export const computeStepIndex = (step: MosaicStep, fromIndex: number, placements: MosaicPlacement[]) => {
        const at = placements.findIndex((placement) => placement.index === fromIndex);

        if (at < 0) return undefined;

        if (step === "first") return placements[0]?.index;
        if (step === "last") return placements[placements.length - 1]?.index;
        if (step === "previous") return placements[at - 1]?.index;
        if (step === "next") return placements[at + 1]?.index;

        return findVerticalStep(placements[at], placements, step === "down")?.index;
    };

    /** The layout of a mosaic with nothing to pack, or no room yet to pack it in. */
    export const EMPTY_LAYOUT: MosaicLayout = { placements: [], freeExtent: 0, anchoredExtent: 0 };

    /**
     * Packs a mosaic along whichever side is anchored, and puts the result in reading order.
     *
     * Anchoring the height packs the transposed sizes and transposes the placements back, so one packer serves
     * both sides. The free extent is measured before the transpose back, so it is always the side that was
     * worked out rather than given.
     *
     * @param params The items' sizes, the room across the anchored side, which side that is, the gap, and the
     * preset's packing function.
     * @returns The placements in reading order, how far they reached along the free side, and the anchored extent
     * they were packed against — or {@link MosaicUtils.EMPTY_LAYOUT} when there is no room or nothing to pack.
     */
    export const computeLayout = (params: {
        sizes: Size2d[];
        anchoredExtent: number;
        sizeAnchor: MosaicSizeAnchor;
        gap: number;
        computePlacements: (defs: MosaicPackDefs) => MosaicPlacement[];
    }): MosaicLayout => {
        const { sizes, anchoredExtent, sizeAnchor, gap } = params;

        if (anchoredExtent <= 0 || !sizes.length) return EMPTY_LAYOUT;

        const isTransposed = sizeAnchor === "height";

        const packed = sortIntoReadingOrder(
            params.computePlacements({
                sizes: isTransposed ? sizes.map(transposeSize) : sizes,
                anchoredExtent,
                gap,
            }),
        );

        return {
            placements: isTransposed ? packed.map(transposePlacement) : packed,
            freeExtent: getFreeExtent(packed),
            anchoredExtent,
        };
    };

    /**
     * The order a mosaic's tiles go into the document: every placed item in reading order, then every item that
     * has not been placed yet, in the order given.
     *
     * An unplaced item is still rendered, hidden, so that it can be measured and earn a place on the next pass.
     *
     * @param placements The placements, in reading order.
     * @param itemCount How many items there are.
     * @returns Item indices, in the order they were given, arranged in document order.
     */
    export const computeOrder = (placements: MosaicPlacement[], itemCount: number) => {
        const placed = placements.map((placement) => placement.index);
        const isPlaced = new Set(placed);

        const unplaced = Array.from({ length: itemCount }, (_, index) => index).filter((index) => !isPlaced.has(index));

        return [...placed, ...unplaced];
    };

    /**
     * Makes the keeper that gives each tile a stable identity from one pass to the next.
     *
     * Each key keeps the slot object it had last time, matched by key and by which occurrence of that key it is,
     * so two equal keys still get two slots and a removal hands no tile its neighbor's slot. A framework keys its
     * tile elements by these slots, so a reorder moves elements rather than rebuilding them.
     *
     * @returns A function taking this pass's keys, in the order the items were given, and answering one slot per
     * key.
     */
    export const createSlotKeeper = () => {
        let slotsByKey = new Map<unknown, object[]>();

        return (keys: unknown[]) => {
            const previous = slotsByKey;
            const next = new Map<unknown, object[]>();

            const slots = keys.map((key) => {
                const taken = next.get(key) ?? [];
                const slot = previous.get(key)?.[taken.length] ?? {};

                next.set(key, [...taken, slot]);

                return slot;
            });

            slotsByKey = next;

            return slots;
        };
    };

    /**
     * The step a key takes in a walked mosaic.
     *
     * @param key The `key` of the keyboard event.
     * @returns The step, or `undefined` for a key the walk leaves alone.
     */
    export const getStepForKey = (key: string): MosaicStep | undefined =>
        Object.hasOwn(STEP_BY_KEY, key) ? STEP_BY_KEY[key] : undefined;

    /**
     * Glides a tile from the box it was in to the box it is now in, through the Web Animations API.
     *
     * The tile is already written at its new box, so the glide runs an offset from the old one down to nothing, plus
     * the size where the preset sizes tiles. An interrupted glide restarts from where the tile is on screen rather
     * than snapping back to its last target. Only a re-pack glides — a pass that kept the anchored extent — and a
     * zero duration, which is what reduced motion asks for, jumps.
     *
     * @param params The tile's element, the glide running on it if any, the box it was in and the box it is in now,
     * whether the preset sizes tiles, how long to take, and whether this pass is a re-pack.
     * @returns The glide now running, or `undefined` when the tile jumped or had nowhere to go. Any glide passed in
     * is canceled either way.
     */
    export const glideTile = (params: {
        element: HTMLElement;
        glide: Animation | undefined;
        from: Rect;
        to: Rect;
        isSized: boolean;
        durationMs: number;
        isRepack: boolean;
    }): Animation | undefined => {
        const { element, glide, from, to, isSized, durationMs } = params;
        const shown = glide?.playState === "running" ? readShownRect(element, from) : from;

        glide?.cancel();

        if (durationMs <= 0 || !params.isRepack) return undefined;

        const isStill =
            shown.x === to.x &&
            shown.y === to.y &&
            (!isSized || (shown.width === to.width && shown.height === to.height));

        if (isStill) return undefined;

        return element.animate(
            [
                toGlideFrame(shown.x - to.x, shown.y - to.y, isSized ? shown : undefined),
                toGlideFrame(0, 0, isSized ? to : undefined),
            ],
            { duration: durationMs, easing: GLIDE_EASING },
        );
    };

    /**
     * The size a mosaic's root is drawn at: the anchored side fills its parent, the free side is what the packing
     * reached.
     *
     * @param sizeAnchor Which side is given.
     * @param freeExtent How far the packing reached along the other.
     * @param isFillingRoom Whether the mosaic fills its room both ways — scaled to fit it, or aiming at its shape — in
     * which case the root fills its parent both ways.
     * @returns The root's CSS width and height.
     */
    export const computeRootSize = (sizeAnchor: MosaicSizeAnchor, freeExtent: number, isFillingRoom = false) => ({
        width: isFillingRoom || sizeAnchor === "width" ? "100%" : `${freeExtent}px`,
        height: isFillingRoom || sizeAnchor === "height" ? "100%" : `${freeExtent}px`,
    });

    /**
     * Where a tile is drawn, and whether it is shown.
     *
     * A tile is positioned at its box; its size is written only where the preset sizes tiles, since otherwise the
     * tile's own size is what was measured. An unplaced tile is hidden rather than left out, so it can still be
     * measured.
     *
     * @param rect The tile's box.
     * @param isPlaced Whether the tile has earned a box yet.
     * @param isSized Whether the preset sizes tiles.
     * @returns The tile's CSS `left`, `top`, `width`, `height` and `visibility`, with the unset ones `undefined`.
     */
    export const computeTileStyle = (rect: Rect, isPlaced: boolean, isSized: boolean) => ({
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: isSized ? `${rect.width}px` : undefined,
        height: isSized ? `${rect.height}px` : undefined,
        visibility: isPlaced ? undefined : ("hidden" as const),
    });
}
