import type { MosaicContour, MosaicOrientation, MosaicResizing, MosaicSizeAnchor, MosaicSizing } from "./Mosaic.types";

export const MOSAIC_DEFAULTS = {
    sizeAnchor: "width" as MosaicSizeAnchor,
    gap: 0,
    transitionDurationMs: 0,
    sizing: "fixed" as MosaicSizing,
    contour: "rectangle" as MosaicContour,
    origin: { x: 0, y: 0 },
    targetAspectRatio: { width: 1, height: 1 },
    isReordered: false,
    resizing: "rearrange" as MosaicResizing,
};

export const MOSAIC_SIZE_ANCHORS: readonly MosaicSizeAnchor[] = ["width", "height"];

export const MOSAIC_SIZINGS: readonly MosaicSizing[] = ["fixed", "scaled"];

export const MOSAIC_CONTOURS: readonly MosaicContour[] = ["rectangle", "ragged", "collage"];

export const MOSAIC_ORIENTATIONS: readonly MosaicOrientation[] = ["horizontal", "vertical"];

export const MOSAIC_RESIZINGS: readonly MosaicResizing[] = ["rearrange", "scale"];
