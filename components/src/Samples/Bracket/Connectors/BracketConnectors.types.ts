import type { BracketConnectorDefs } from "../../../Exotics/Diagrams/Bracket/Bracket.types";

export type BracketConnectorLine = Pick<BracketConnectorDefs, "id" | "orientation" | "from" | "to">;

export type BracketConnectorPathFn = (defs: BracketConnectorLine, radius: number) => string;

export type BracketConnectorPaintDefs = {
    defs: BracketConnectorLine;
    radius: number;
    width: number;
    fromColor: string;
    toColor: string;
};
