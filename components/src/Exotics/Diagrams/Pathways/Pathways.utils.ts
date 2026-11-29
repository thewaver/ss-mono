import type { Index2d, Point2d } from "@thewaver/ss-utils";

import type { PanZoomView } from "../../../Abstracts/PanZoom/PanZoom.types";
import { PATHWAYS_CONNECTOR_STATUSES } from "./Pathways.const";
import type {
    PathwaysConnectorDefs,
    PathwaysConnectorStatus,
    PathwaysFirstRowSide,
    PathwaysGeometry,
    PathwaysGeometryOpts,
    PathwaysLink,
    PathwaysNode,
    PathwaysOrientation,
    PathwaysStep,
} from "./Pathways.types";

/** Zero, as a count or an index. */
const NOTHING = 0;
/** One row, one step or one item. */
const SINGLE = 1;
/** Halfway, for the middle of a node's edge. */
const HALF = 0.5;

/**
 * Lays out a board of nodes in rows, joined by paths that can split and merge, and moves a cursor around it.
 *
 * Every node arrives with its own row and column, so nothing here decides where a node goes: rows and columns are
 * turned into pixels, and the rest is reading the links.
 */
export namespace PathwaysUtils {
    /**
     * Orders nodes by row, then by column. This is drawing order and also keyboard order.
     *
     * @returns Negative when `first` comes first, positive when `second` does, `0` for two nodes in one cell.
     */
    export const compareByCell = <T>(first: PathwaysNode<T>, second: PathwaysNode<T>) =>
        first.cell.row - second.cell.row || first.cell.col - second.cell.col;

    /**
     * The nodes a node leads to directly.
     *
     * The usual way to decide which nodes can be picked next on a game map: disable every node this list does not
     * hold. A skill tree, where a node opens once everything leading into it is taken, needs its own rule instead.
     *
     * @param links The board's links.
     * @param id The node to start from.
     * @returns The ids of the nodes one link away, in the order the links were given, each once.
     */
    export const getNextIds = (links: PathwaysLink[], id: string) => [
        ...new Set(links.filter((link) => link.fromId === id).map((link) => link.toId)),
    ];

    /**
     * The nodes that lead into a node directly.
     *
     * What an unlocking rule reads where paths merge: a node that needs every path into it open checks that all of
     * these are taken, and one that needs any path checks that one of them is. A node nothing leads into gets an empty
     * list, so "all of them" holds for it and "any of them" does not; a rule that opens such a node says so itself.
     *
     * @param links The board's links.
     * @param id The node to look back from.
     * @returns The ids of the nodes one link back, in the order the links were given, each once.
     */
    export const getPreviousIds = (links: PathwaysLink[], id: string) => [
        ...new Set(links.filter((link) => link.toId === id).map((link) => link.fromId)),
    ];

    /**
     * How far along the journey one line is.
     *
     * @param from The node the line leaves.
     * @param to The node the line arrives at.
     * @param focusedId The node that holds focus, or `undefined` for none.
     * @returns `taken` between two selected nodes; `available` from a selected node to one neither selected nor
     * disabled, or from the focused node to any other; `other` for the rest, a line from a node to itself included.
     */
    export const computeLinkStatus = <T>(
        from: PathwaysNode<T>,
        to: PathwaysNode<T>,
        focusedId: string | undefined,
    ): PathwaysConnectorStatus => {
        if (from.id === to.id) return "other";
        if (from.isSelected && to.isSelected) return "taken";
        if (from.isSelected && !to.isDisabled) return "available";
        if (from.id === focusedId) return "available";

        return "other";
    };

    /**
     * Which nodes an `available` line arrives at: one step on from a selected node or from the focused one.
     *
     * @param nodes The board's nodes.
     * @param links The board's links. One naming a node that is not on the board is ignored.
     * @param focusedId The node that holds focus, or `undefined` for none.
     * @returns Their ids, as {@link computeLinkStatus} decides each line.
     */
    export const computeAvailableNodeIds = <T>(
        nodes: PathwaysNode<T>[],
        links: PathwaysLink[],
        focusedId: string | undefined,
    ) => {
        const byId = new Map(nodes.map((node) => [node.id, node]));

        return new Set(
            links
                .filter((link) => {
                    const from = byId.get(link.fromId);
                    const to = byId.get(link.toId);

                    return !!from && !!to && computeLinkStatus(from, to, focusedId) === "available";
                })
                .map((link) => link.toId),
        );
    };

    /**
     * Turns rows and columns into lengths on the board.
     *
     * @param nodes The board's nodes. The board holds as many rows and columns as the furthest of them reaches.
     * @param opts The node size, the two gaps, which way the board runs and which end the first row sits at.
     * @returns Everything {@link computeInset} and {@link computeConnectors} need, and the board's own size. An empty
     * board is no size at all.
     */
    export const computeGeometry = <T>(nodes: PathwaysNode<T>[], opts: PathwaysGeometryOpts): PathwaysGeometry => {
        const isHorizontal = opts.orientation === "horizontal";
        const rowExtent = isHorizontal ? opts.nodeSize.width : opts.nodeSize.height;
        const colExtent = isHorizontal ? opts.nodeSize.height : opts.nodeSize.width;
        const rowPitch = rowExtent + opts.rowGap;
        const colPitch = colExtent + opts.colGap;
        const rowCount = nodes.length ? Math.max(...nodes.map((node) => node.cell.row)) + SINGLE : NOTHING;
        const colCount = nodes.length ? Math.max(...nodes.map((node) => node.cell.col)) + SINGLE : NOTHING;
        const rowSpan = Math.max(NOTHING, rowCount * rowPitch - opts.rowGap);
        const colSpan = Math.max(NOTHING, colCount * colPitch - opts.colGap);

        return {
            ...opts,
            isHorizontal,
            rowExtent,
            colExtent,
            rowPitch,
            colPitch,
            rowSpan,
            boardSize: isHorizontal ? { width: rowSpan, height: colSpan } : { width: colSpan, height: rowSpan },
        };
    };

    /**
     * Where a row begins along the board.
     *
     * @param geometry What {@link computeGeometry} answered.
     * @param row The row, counting from the first.
     * @returns The distance from the board's leading edge, counted from the far end when the first row sits there.
     */
    export const getRowStart = (geometry: PathwaysGeometry, row: number) => {
        const fromStart = row * geometry.rowPitch;

        return geometry.firstRowSide === "start" ? fromStart : geometry.rowSpan - fromStart - geometry.rowExtent;
    };

    /**
     * Where a node's box sits on the board.
     *
     * @param geometry What {@link computeGeometry} answered.
     * @param cell The node's row and column.
     * @returns Its top left corner, in pixels from the board's.
     */
    export const computeInset = (geometry: PathwaysGeometry, cell: Index2d) => {
        const along = getRowStart(geometry, cell.row);
        const across = cell.col * geometry.colPitch;

        return geometry.isHorizontal ? { left: along, top: across } : { left: across, top: along };
    };

    /**
     * Every line between two linked nodes.
     *
     * @param nodes The board's nodes.
     * @param links The board's links. One naming a node that is not on the board is left out.
     * @param geometry What {@link computeGeometry} answered for those nodes.
     * @param boardId Unique to this board in the document, so the connector ids it prefixes are too.
     * @param focusedId The node that holds focus, or `undefined` for none.
     * @returns One connector per link, running from the middle of the first node's edge facing the row it heads for
     * to the middle of the second's edge facing back, so no line passes under its own two boxes. A link inside one row
     * runs as though it headed for the next. Each carries its status from {@link computeLinkStatus}, and they come
     * `other` first, then `available`, then `taken`, so a renderer that paints them in order draws each kind over the
     * ones before it.
     */
    export const computeConnectors = <T>(
        nodes: PathwaysNode<T>[],
        links: PathwaysLink[],
        geometry: PathwaysGeometry,
        boardId: string,
        focusedId: string | undefined,
    ): PathwaysConnectorDefs[] => {
        const byId = new Map(nodes.map((node) => [node.id, node]));
        const isFirstAtStart = geometry.firstRowSide === "start";

        const toPoint = (along: number, across: number): Point2d =>
            geometry.isHorizontal ? { x: along, y: across } : { x: across, y: along };

        const getAnchor = (cell: Index2d, isFacingLaterRows: boolean) => {
            const rowStart = getRowStart(geometry, cell.row);
            const edge = rowStart + (isFacingLaterRows === isFirstAtStart ? geometry.rowExtent : NOTHING);

            return toPoint(edge, cell.col * geometry.colPitch + geometry.colExtent * HALF);
        };

        const connectors = links.flatMap((link, index) => {
            const from = byId.get(link.fromId);
            const to = byId.get(link.toId);

            if (!from || !to) return [];

            const isForward = to.cell.row >= from.cell.row;

            return [
                {
                    id: `${boardId}-${index}`,
                    fromId: link.fromId,
                    toId: link.toId,
                    orientation: geometry.orientation,
                    from: getAnchor(from.cell, isForward),
                    to: getAnchor(to.cell, !isForward),
                    status: computeLinkStatus(from, to, focusedId),
                },
            ];
        });

        return PATHWAYS_CONNECTOR_STATUSES.flatMap((status) =>
            connectors.filter((connector) => connector.status === status),
        );
    };

    /**
     * Which step a key takes on a board.
     *
     * @param key The key pressed, as `KeyboardEvent.key` names it.
     * @param orientation Which way the board runs.
     * @param firstRowSide Which end the first row sits at.
     * @returns For {@link computeStepId}: the arrow along the board pointing at the first row goes back a row and the
     * other on a row, the two across the board move within a row, and Home and End go to the row's ends. `undefined`
     * for any other key.
     */
    export const getKeyStep = (
        key: string,
        orientation: PathwaysOrientation,
        firstRowSide: PathwaysFirstRowSide,
    ): PathwaysStep | undefined => {
        const isHorizontal = orientation === "horizontal";
        const alongRows = isHorizontal ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
        const towardFirst = firstRowSide === "start" ? alongRows[NOTHING] : alongRows[SINGLE];

        if (key === towardFirst) return "previous_row";
        if (alongRows.includes(key)) return "next_row";
        if (key === "Home") return "first";
        if (key === "End") return "last";

        const acrossRow = isHorizontal ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];

        if (key === acrossRow[NOTHING]) return "previous";
        if (key === acrossRow[SINGLE]) return "next";

        return undefined;
    };

    /**
     * Which node a keyboard step moves to.
     *
     * Steps follow the picture, not the links: a step to another row lands on the node there nearest by column,
     * whether a link joins the two or not, so the keys go where the eye expects.
     *
     * @param step `"previous_row"`, `"next_row"`, `"previous"`, `"next"`, `"first"` or `"last"`. The last four move
     * within the current row.
     * @param fromId Where the cursor is now.
     * @param stops The nodes the walk may land on. A caller that skips disabled nodes passes only the enabled ones,
     * and a step to another row goes past a row with none of them to the nearest row that has one, so no part of the
     * board is out of the keyboard's reach.
     * @returns The node to move to, or `undefined` when there is none that way: the first and last rows have nothing
     * beyond them, and a row's ends do not wrap. Of two nodes equally near by column, the one nearer the start edge
     * wins.
     */
    export const computeStepId = <T>(step: PathwaysStep, fromId: string, stops: PathwaysNode<T>[]) => {
        const from = stops.find((node) => node.id === fromId);

        if (!from) return undefined;

        if (step === "previous_row" || step === "next_row") {
            const isNext = step === "next_row";
            const beyond = stops.filter((node) =>
                isNext ? node.cell.row > from.cell.row : node.cell.row < from.cell.row,
            );

            if (!beyond.length) return undefined;

            const rows = beyond.map((node) => node.cell.row);
            const nearestRow = isNext ? Math.min(...rows) : Math.max(...rows);

            return beyond
                .filter((node) => node.cell.row === nearestRow)
                .sort(
                    (first, second) =>
                        Math.abs(first.cell.col - from.cell.col) - Math.abs(second.cell.col - from.cell.col) ||
                        first.cell.col - second.cell.col,
                )[NOTHING].id;
        }

        const row = stops.filter((node) => node.cell.row === from.cell.row).sort(compareByCell);
        const at = row.findIndex((node) => node.id === fromId);

        if (step === "first") return row[NOTHING]?.id;
        if (step === "last") return row[row.length - SINGLE]?.id;

        return row[step === "next" ? at + SINGLE : at - SINGLE]?.id;
    };

    /**
     * The nodes a keyboard step from the focused node is resolved against.
     *
     * A node disabled while it holds focus — a game map disables the room just picked — is no longer a stop, yet the
     * reader is still on it, so it is added back for the step alone and the walk carries on from where they are rather
     * than from the tab stop.
     *
     * @param stops The nodes that can be picked, in keyboard order.
     * @param from The node that holds focus.
     * @returns `stops` itself when `from` can be picked, and `stops` with `from` in its place otherwise.
     */
    export const getStepStops = <T>(stops: PathwaysNode<T>[], from: PathwaysNode<T>) =>
        from.isDisabled ? [...stops, from].sort(compareByCell) : stops;

    /**
     * Which node holds the board's one tab stop.
     *
     * @param stops The nodes that can be picked, in keyboard order.
     * @param lastFocusedId The node that last held focus, or `undefined` for none yet.
     * @returns That node while it can still be picked, and the first one that can otherwise. `undefined` when none
     * can.
     */
    export const resolveRovingId = <T>(stops: PathwaysNode<T>[], lastFocusedId: string | undefined) =>
        lastFocusedId !== undefined && stops.some((node) => node.id === lastFocusedId)
            ? lastFocusedId
            : stops[NOTHING]?.id;

    /**
     * The view that shows the whole board.
     *
     * @param geometry What {@link computeGeometry} answered.
     * @returns The board, corner to corner, in pixels, to hand to the board's `view`.
     */
    export const computeWholeView = (geometry: PathwaysGeometry): PanZoomView => ({
        x: { start: NOTHING, end: geometry.boardSize.width },
        y: { start: NOTHING, end: geometry.boardSize.height },
    });
}
