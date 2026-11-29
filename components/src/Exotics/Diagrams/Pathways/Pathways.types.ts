import type { Index2d, Point2d, Size2d } from "@thewaver/ss-utils";

export type PathwaysNode<T> = {
    /** Names the node for the links that join it to others. Unique among the board's nodes. */
    id: string;
    /** What the node stands for, handed back to `renderNode` and `onActivate`. */
    value: T;
    /**
     * Where the node sits: `row` counts the steps along the board from the first row, and `col` its place across
     * that row from the start edge. Two nodes in one cell are drawn over each other, and a column nobody uses stays
     * empty.
     */
    cell: Index2d;
    /**
     * Whether the node can be picked. A disabled node is skipped by the keyboard, ignores presses and takes focus
     * from a press no more, though one that holds focus when it is disabled keeps it.
     */
    isDisabled?: boolean;
    /**
     * Whether the node has been chosen, which the consumer decides. A line between two selected nodes is `taken`, and
     * one from a selected node to a node that can still be picked is `available`, whatever holds focus.
     */
    isSelected?: boolean;
};

export type PathwaysLink = {
    /** The node the path leaves. */
    fromId: string;
    /** The node the path arrives at. A link naming a node that is not on the board is left out. */
    toId: string;
};

export type PathwaysOrientation = "horizontal" | "vertical";

export type PathwaysFirstRowSide = "start" | "end";

export type PathwaysConnectorStatus = "taken" | "available" | "other";

export type PathwaysStep = "previous_row" | "next_row" | "previous" | "next" | "first" | "last";

export type PathwaysGeometryOpts = {
    nodeSize: Size2d;
    rowGap: number;
    colGap: number;
    orientation: PathwaysOrientation;
    firstRowSide: PathwaysFirstRowSide;
};

export type PathwaysGeometry = PathwaysGeometryOpts & {
    isHorizontal: boolean;
    rowExtent: number;
    colExtent: number;
    rowPitch: number;
    colPitch: number;
    rowSpan: number;
    boardSize: Size2d;
};

export type PathwaysConnectorDefs = {
    /** Unique in the document, so a painter can key a gradient or a marker on it without clashing with another board. */
    id: string;
    /** The node this line leaves. */
    fromId: string;
    /** The node this line arrives at. */
    toId: string;
    /** Which way the board runs, so a painter knows which axis the bend belongs on. */
    orientation: PathwaysOrientation;
    /** Where the line leaves its first node: the middle of the edge facing the row it heads for. */
    from: Point2d;
    /** Where the line meets its second node: the middle of the edge facing the row it came from. */
    to: Point2d;
    /**
     * How far along the journey the line is, so a painter can draw three kinds apart. `taken` joins two selected
     * nodes. `available` leaves a selected node for one that is neither selected nor disabled, or leaves the node
     * that holds focus for any node, so the steps on from a node being considered show too. `other` is every
     * remaining line. Lines come in that order reversed — `other`, then `available`, then `taken` — so each kind is
     * drawn over the ones before it.
     */
    status: PathwaysConnectorStatus;
};

export type PathwaysNodeState = {
    /** Whether this node holds focus. */
    isFocused: boolean;
    /** Whether an `available` line arrives at this node: it is one step on from a selected node or the focused one. */
    isAvailable: boolean;
};

export type BasePathwaysValues<T> = {
    /** How large one node is. */
    nodeSize: Size2d;
    /** The space between one row and the next. */
    rowGap?: number;
    /** The space between two neighboring columns. */
    colGap?: number;
    /** Whether the rows follow each other across the page or down it. */
    orientation?: PathwaysOrientation;
    /** Which end of the board the first row sits at, and so which way the rows read. */
    firstRowSide?: PathwaysFirstRowSide;
    /** Names the board for assistive technology. */
    ariaLabel: string;
    /**
     * How long the window takes to glide to a view the consumer or the controller asks for. A drag, the wheel and a
     * pinch move it at once. `0` jumps, which is the reduced-motion route. Ignored without a view.
     */
    transitionDurationMs?: number;
    /** Whether a drag over the window moves the view. Ignored without a view, since there is no window to move. */
    isPannable?: boolean;
    /** Whether the wheel and a pinch change how much of the board the window shows. Ignored without a view. */
    isZoomable?: boolean;
    /**
     * The closest the window may zoom in, as window pixels per board pixel. `1` stops at the board's own size, and a
     * view asking for a smaller area is widened to it.
     */
    maxScale?: number;
    /** Every node on the board, each placed by its own cell. The board is as large as the furthest row and column. */
    nodes: PathwaysNode<T>[];
    /**
     * The paths between nodes. A node may lead to several and be led into from several, so paths split and merge.
     * `PathwaysUtils.getNextIds` lists where a node leads, which is what deciding which nodes can be picked next
     * usually needs.
     */
    links: PathwaysLink[];
};

export type BasePathwaysCbs<T> = {
    /** Runs when a node is activated, by a press or by Enter or Space, handed the node as it was given. */
    onActivate?: (node: PathwaysNode<T>) => void;
};

export type BasePathwaysProps<T> = BasePathwaysValues<T> & BasePathwaysCbs<T>;
