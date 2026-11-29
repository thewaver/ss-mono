import { describe, expect, it } from "vitest";

import type { PathwaysGeometryOpts, PathwaysLink, PathwaysNode } from "./Pathways.types";
import { PathwaysUtils } from "./Pathways.utils";

const room = (id: string, row: number, col: number, isDisabled = false): PathwaysNode<string> => ({
    id,
    value: id,
    cell: { row, col },
    isDisabled,
});

const link = (fromId: string, toId: string): PathwaysLink => ({ fromId, toId });

const START = room("start", 0, 1);
const LEFT = room("left", 1, 0);
const RIGHT = room("right", 1, 2);
const CAMP = room("camp", 2, 1);
const BOSS = room("boss", 3, 1);

const NODES = [START, LEFT, RIGHT, CAMP, BOSS];

const LINKS = [
    link("start", "left"),
    link("start", "right"),
    link("left", "camp"),
    link("right", "camp"),
    link("camp", "boss"),
];

const OPTS: PathwaysGeometryOpts = {
    nodeSize: { width: 40, height: 20 },
    rowGap: 10,
    colGap: 6,
    orientation: "vertical",
    firstRowSide: "end",
};

const sorted = (ids: Iterable<string>) => [...ids].sort();

describe("getNextIds", () => {
    it("lists where a node leads, once each, which is a game map's set of next picks", () => {
        expect(PathwaysUtils.getNextIds(LINKS, "start")).toEqual(["left", "right"]);
        expect(PathwaysUtils.getNextIds([...LINKS, link("start", "left")], "start")).toEqual(["left", "right"]);
    });

    it("is empty at the end of every path", () => {
        expect(PathwaysUtils.getNextIds(LINKS, "boss")).toEqual([]);
    });
});

describe("getPreviousIds", () => {
    it("lists every node leading into a merge, once each, which is what an unlocking rule reads", () => {
        expect(sorted(PathwaysUtils.getPreviousIds(LINKS, "camp"))).toEqual(["left", "right"]);
        expect(PathwaysUtils.getPreviousIds([...LINKS, link("left", "camp")], "camp")).toHaveLength(2);
    });

    it("is empty where every path begins", () => {
        expect(PathwaysUtils.getPreviousIds(LINKS, "start")).toEqual([]);
    });
});

const selected = (node: PathwaysNode<string>) => ({ ...node, isSelected: true });
const disabled = (node: PathwaysNode<string>) => ({ ...node, isDisabled: true });

describe("computeLinkStatus", () => {
    it("calls a line between two selected nodes taken", () => {
        expect(PathwaysUtils.computeLinkStatus(selected(START), selected(LEFT), undefined)).toBe("taken");
    });

    it("calls a line from a selected node to one that can still be picked available", () => {
        expect(PathwaysUtils.computeLinkStatus(selected(START), LEFT, undefined)).toBe("available");
    });

    it("does not call a line from a selected node into a disabled one available", () => {
        expect(PathwaysUtils.computeLinkStatus(selected(LEFT), disabled(CAMP), undefined)).toBe("other");
    });

    it("calls every line leaving the focused node available, into a disabled node too", () => {
        expect(PathwaysUtils.computeLinkStatus(LEFT, disabled(CAMP), "left")).toBe("available");
    });

    it("calls a line touching nothing selected or focused other, and so a line from a node to itself", () => {
        expect(PathwaysUtils.computeLinkStatus(LEFT, CAMP, undefined)).toBe("other");
        expect(PathwaysUtils.computeLinkStatus(selected(LEFT), selected(LEFT), "left")).toBe("other");
    });
});

describe("computeAvailableNodeIds", () => {
    it("finds the nodes an available line reaches, and nothing further", () => {
        const nodes = [selected(START), LEFT, RIGHT, CAMP, BOSS];

        expect(sorted(PathwaysUtils.computeAvailableNodeIds(nodes, LINKS, undefined))).toEqual(["left", "right"]);
        expect(sorted(PathwaysUtils.computeAvailableNodeIds(nodes, LINKS, "left"))).toEqual(["camp", "left", "right"]);
    });

    it("leaves out a node reached only by a taken line", () => {
        const nodes = [selected(START), selected(LEFT), RIGHT, CAMP, BOSS];

        expect(sorted(PathwaysUtils.computeAvailableNodeIds(nodes, LINKS, undefined))).toEqual(["camp", "right"]);
    });
});

describe("computeGeometry", () => {
    it("sizes the board to the furthest row and column, with gaps only between them", () => {
        const geometry = PathwaysUtils.computeGeometry(NODES, OPTS);
        const rows = 4;
        const cols = 3;

        expect(geometry.boardSize).toEqual({
            width: cols * OPTS.nodeSize.width + (cols - 1) * OPTS.colGap,
            height: rows * OPTS.nodeSize.height + (rows - 1) * OPTS.rowGap,
        });
    });

    it("swaps the two axes when the board runs across", () => {
        const down = PathwaysUtils.computeGeometry(NODES, OPTS).boardSize;
        const across = PathwaysUtils.computeGeometry(NODES, {
            ...OPTS,
            orientation: "horizontal",
            nodeSize: { width: OPTS.nodeSize.height, height: OPTS.nodeSize.width },
        }).boardSize;

        expect(across).toEqual({ width: down.height, height: down.width });
    });

    it("is no size at all with no nodes", () => {
        expect(PathwaysUtils.computeGeometry([], OPTS).boardSize).toEqual({ width: 0, height: 0 });
    });
});

describe("computeInset", () => {
    it("puts the first row at the far end when it is asked to sit there, and the last at the leading edge", () => {
        const geometry = PathwaysUtils.computeGeometry(NODES, OPTS);

        expect(PathwaysUtils.computeInset(geometry, BOSS.cell).top).toBe(0);
        expect(PathwaysUtils.computeInset(geometry, START.cell).top).toBe(
            geometry.boardSize.height - OPTS.nodeSize.height,
        );
    });

    it("keeps a column nobody uses as empty space", () => {
        const geometry = PathwaysUtils.computeGeometry(NODES, OPTS);
        const left = PathwaysUtils.computeInset(geometry, LEFT.cell).left;
        const right = PathwaysUtils.computeInset(geometry, RIGHT.cell).left;

        expect(right - left).toBe(geometry.colPitch * 2);
    });
});

describe("computeConnectors", () => {
    const geometry = PathwaysUtils.computeGeometry(NODES, OPTS);
    const draw = (selectedIds: string[], focusedId?: string) =>
        PathwaysUtils.computeConnectors(
            NODES.map((node) => (selectedIds.includes(node.id) ? selected(node) : node)),
            LINKS,
            geometry,
            "board",
            focusedId,
        );

    it("leaves each node from the edge facing the row it heads for, so no line runs under its own boxes", () => {
        const startToLeft = draw([]).find((connector) => connector.toId === "left")!;
        const startTop = PathwaysUtils.computeInset(geometry, START.cell).top;
        const leftTop = PathwaysUtils.computeInset(geometry, LEFT.cell).top;

        expect(startToLeft.from.y, "the first row is at the bottom, so the line leaves its top edge").toBe(startTop);
        expect(startToLeft.to.y, "and arrives at the next room's bottom edge").toBe(leftTop + OPTS.nodeSize.height);
    });

    it("gives each line the status its two ends call for", () => {
        const statuses = Object.fromEntries(
            draw(["start", "left"], "right").map((connector) => [
                `${connector.fromId}-${connector.toId}`,
                connector.status,
            ]),
        );

        expect(statuses).toEqual({
            "start-left": "taken",
            "start-right": "available",
            "left-camp": "available",
            "right-camp": "available",
            "camp-boss": "other",
        });
    });

    it("lists other lines first and taken lines last, so each kind is painted over the ones before it", () => {
        const ranks = draw(["start", "left"]).map((connector) =>
            ["other", "available", "taken"].indexOf(connector.status),
        );

        expect(ranks).toEqual([...ranks].sort());
    });

    it("leaves out a link to a node that is not on the board", () => {
        const connectors = PathwaysUtils.computeConnectors(
            NODES,
            [...LINKS, link("boss", "nowhere")],
            geometry,
            "board",
            undefined,
        );

        expect(connectors.length).toBe(LINKS.length);
    });
});

describe("getKeyStep", () => {
    it("steps back a row with the arrow pointing at the first row, and on a row with the other", () => {
        expect(PathwaysUtils.getKeyStep("ArrowDown", "vertical", "end")).toBe("previous_row");
        expect(PathwaysUtils.getKeyStep("ArrowUp", "vertical", "end")).toBe("next_row");
        expect(PathwaysUtils.getKeyStep("ArrowLeft", "horizontal", "start")).toBe("previous_row");
    });

    it("moves within a row with the arrows across it", () => {
        expect(PathwaysUtils.getKeyStep("ArrowLeft", "vertical", "end")).toBe("previous");
        expect(PathwaysUtils.getKeyStep("ArrowDown", "horizontal", "end")).toBe("next");
    });

    it("ignores every other key", () => {
        expect(PathwaysUtils.getKeyStep("a", "vertical", "end")).toBeUndefined();
    });
});

describe("computeStepId", () => {
    it("lands on the node nearest by column in the next row, linked or not", () => {
        const stops = [room("a", 0, 0), room("near", 1, 1), room("far", 1, 3)];

        expect(PathwaysUtils.computeStepId("next_row", "a", stops)).toBe("near");
    });

    it("takes the one nearer the start edge when two are equally near", () => {
        const stops = [room("a", 0, 1), room("low", 1, 0), room("high", 1, 2)];

        expect(PathwaysUtils.computeStepId("next_row", "a", stops)).toBe("low");
    });

    it("goes past a row with nothing to land on", () => {
        const stops = [room("a", 0, 0), room("beyond", 2, 0)];

        expect(PathwaysUtils.computeStepId("next_row", "a", stops)).toBe("beyond");
        expect(PathwaysUtils.computeStepId("previous_row", "beyond", stops)).toBe("a");
    });

    it("walks a row in column order and does not wrap at its ends", () => {
        const stops = [room("b", 0, 3), room("a", 0, 0), room("c", 0, 5)];

        expect(PathwaysUtils.computeStepId("next", "a", stops)).toBe("b");
        expect(PathwaysUtils.computeStepId("next", "c", stops)).toBeUndefined();
        expect(PathwaysUtils.computeStepId("first", "c", stops)).toBe("a");
        expect(PathwaysUtils.computeStepId("last", "a", stops)).toBe("c");
    });

    it("has nowhere to go beyond the last row", () => {
        expect(PathwaysUtils.computeStepId("next_row", "boss", NODES)).toBeUndefined();
    });
});

describe("resolveRovingId", () => {
    it("keeps the last focused node while it can be picked, and falls back to the first otherwise", () => {
        expect(PathwaysUtils.resolveRovingId(NODES, "camp")).toBe("camp");
        expect(PathwaysUtils.resolveRovingId([LEFT, RIGHT], "camp")).toBe("left");
        expect(PathwaysUtils.resolveRovingId([], "camp")).toBeUndefined();
    });
});

describe("getStepStops", () => {
    it("adds back a node disabled under focus, so a step starts from where the reader is", () => {
        const taken = room("taken", 1, 1, true);
        const stops = [room("a", 0, 0), room("b", 2, 1)];

        expect(PathwaysUtils.computeStepId("next_row", "taken", PathwaysUtils.getStepStops(stops, taken))).toBe("b");
    });

    it("leaves the stops as they are when the focused node can be picked", () => {
        const stops = [room("a", 0, 0), room("b", 2, 1)];

        expect(PathwaysUtils.getStepStops(stops, stops[0])).toBe(stops);
    });
});
