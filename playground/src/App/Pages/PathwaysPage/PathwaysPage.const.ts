import type {
    PathwaysConnectorStatus,
    PathwaysFirstRowSide,
    PathwaysLink,
    PathwaysNode,
    PathwaysOrientation,
} from "@thewaver/ss-components";

export const EXAMPLE_NAMES = {
    runMap: "Run map",
    skillWeb: "Skill web",
};

export const EXAMPLES_ROOT = "/src/App/Pages/PathwaysPage/Examples";

export const CONNECTOR_RADIUS = 14;

export const CONNECTOR_WIDTH = 2;

export const LIT_CONNECTOR_WIDTH = 3;

export const CONNECTOR_WIDTHS: Record<PathwaysConnectorStatus, number> = {
    other: CONNECTOR_WIDTH,
    available: CONNECTOR_WIDTH,
    taken: LIT_CONNECTOR_WIDTH,
};

export const RUN_MAP_LABEL = "Run map";

export const SKILL_WEB_LABEL = "Skills and what they need";

export const RUN_MAP_NODE_SIZE = { width: 64, height: 28 };

export const SKILL_WEB_NODE_SIZE = { width: 72, height: 40 };

export const RUN_MAP_FRAME_SIZE = { width: 360, height: 280 };

export const NOTHING_TAKEN = "nothing yet";

const node = (id: string, value: string, row: number, col: number): PathwaysNode<string> => ({
    id,
    value,
    cell: { row, col },
});

const link = (fromId: string, toId: string): PathwaysLink => ({ fromId, toId });

export const RUN_MAP_NODES: PathwaysNode<string>[] = [
    node("a0", "Fight", 0, 0),
    node("a1", "Fight", 0, 2),
    node("a2", "Fight", 0, 4),
    node("b0", "Event", 1, 0),
    node("b1", "Fight", 1, 1),
    node("b2", "Shop", 1, 3),
    node("b3", "Fight", 1, 4),
    node("c0", "Fight", 2, 0),
    node("c1", "Elite", 2, 2),
    node("c2", "Event", 2, 4),
    node("d0", "Rest", 3, 1),
    node("d1", "Chest", 3, 2),
    node("d2", "Fight", 3, 3),
    node("e0", "Fight", 4, 0),
    node("e1", "Elite", 4, 2),
    node("e2", "Shop", 4, 4),
    node("f0", "Rest", 5, 1),
    node("f1", "Rest", 5, 3),
    node("boss", "Boss", 6, 2),
];

export const RUN_MAP_LINKS: PathwaysLink[] = [
    link("a0", "b0"),
    link("a0", "b1"),
    link("a1", "b1"),
    link("a1", "b2"),
    link("a2", "b2"),
    link("a2", "b3"),
    link("b0", "c0"),
    link("b1", "c0"),
    link("b1", "c1"),
    link("b2", "c1"),
    link("b2", "c2"),
    link("b3", "c2"),
    link("c0", "d0"),
    link("c1", "d0"),
    link("c1", "d1"),
    link("c1", "d2"),
    link("c2", "d2"),
    link("d0", "e0"),
    link("d0", "e1"),
    link("d1", "e1"),
    link("d2", "e1"),
    link("d2", "e2"),
    link("e0", "f0"),
    link("e1", "f0"),
    link("e1", "f1"),
    link("e2", "f1"),
    link("f0", "boss"),
    link("f1", "boss"),
];

export const RUN_MAP_FIRST_ROW = 0;

export const SKILL_WEB_NODES: PathwaysNode<string>[] = [
    node("spark", "Spark", 0, 1),
    node("fire", "Fire", 1, 0),
    node("frost", "Frost", 1, 2),
    node("ember", "Ember", 2, 0),
    node("steam", "Steam", 2, 1),
    node("ice", "Ice", 2, 2),
    node("storm", "Storm", 3, 1),
];

export type SkillNeeds = "all" | "any";

export const SKILL_WEB_NEEDS: Record<string, SkillNeeds> = {
    steam: "all",
    storm: "any",
};

export const SKILL_NEEDS_BADGES: Record<SkillNeeds, string> = {
    all: "&",
    any: "or",
};

const SKILL_NEEDS_JOINERS: Record<SkillNeeds, string> = {
    all: "and",
    any: "or",
};

const joinNames = (names: string[], joiner: string) =>
    names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} ${joiner} ${names.at(-1)}`;

const getNodeName = (nodes: PathwaysNode<string>[], id: string) => nodes.find((entry) => entry.id === id)?.value ?? id;

export const computeRunMapRouteText = (id: string) => {
    const names = RUN_MAP_LINKS.filter((entry) => entry.fromId === id).map((entry) =>
        getNodeName(RUN_MAP_NODES, entry.toId),
    );

    return names.length === 0 ? "" : `, leads to ${joinNames(names, "or")}`;
};

export type SkillNeedsEdge = "top" | "bottom" | "left" | "right";

export const computeNeedsEdge = (
    orientation: PathwaysOrientation,
    firstRowSide: PathwaysFirstRowSide,
): SkillNeedsEdge =>
    orientation === "vertical"
        ? firstRowSide === "end"
            ? "bottom"
            : "top"
        : firstRowSide === "end"
          ? "right"
          : "left";

export const SKILL_WEB_LINKS: PathwaysLink[] = [
    link("spark", "fire"),
    link("spark", "frost"),
    link("fire", "ember"),
    link("fire", "steam"),
    link("frost", "steam"),
    link("frost", "ice"),
    link("ember", "storm"),
    link("steam", "storm"),
    link("ice", "storm"),
];

export const computeSkillNeedsText = (id: string) => {
    const names = SKILL_WEB_LINKS.filter((entry) => entry.toId === id).map((entry) =>
        getNodeName(SKILL_WEB_NODES, entry.fromId),
    );

    return names.length === 0 ? "" : `, needs ${joinNames(names, SKILL_NEEDS_JOINERS[SKILL_WEB_NEEDS[id] ?? "all"])}`;
};
