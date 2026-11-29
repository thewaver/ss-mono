import type { PathwaysConnectorStatus, PathwaysFirstRowSide, PathwaysOrientation } from "./Pathways.types";

export const PATHWAYS_DEFAULTS = {
    rowGap: 40,
    colGap: 12,
    orientation: "vertical" as PathwaysOrientation,
    firstRowSide: "end" as PathwaysFirstRowSide,
    transitionDurationMs: 450,
    isPannable: true,
    isZoomable: true,
    maxScale: 1,
};

export const PATHWAYS_ORIENTATIONS: readonly PathwaysOrientation[] = ["vertical", "horizontal"];

export const PATHWAYS_FIRST_ROW_SIDES: readonly PathwaysFirstRowSide[] = ["end", "start"];

export const PATHWAYS_CONNECTOR_STATUSES: readonly PathwaysConnectorStatus[] = ["other", "available", "taken"];
