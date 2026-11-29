import type { MosaicOrientation, MosaicResizing, MosaicSizeAnchor } from "@thewaver/ss-components";
import type { Point2d } from "@thewaver/ss-utils";

export type BaseMosaicSharedValues = {
    itemCount: number;
    gap: number;
    sizeAnchor: MosaicSizeAnchor;
    transitionDurationMs: number;
};

export type BaseMosaicSharedProps = BaseMosaicSharedValues;

export type BaseMosaicOriginValues = {
    origin: Point2d;
};

export type BaseMosaicOriginProps = BaseMosaicOriginValues;

export type BaseMosaicOrientationValues = {
    orientation?: MosaicOrientation;
};

export type BaseMosaicOrientationProps = BaseMosaicOrientationValues;

export type BaseMosaicResizingValues = {
    resizing: MosaicResizing;
};

export type BaseMosaicResizingProps = BaseMosaicResizingValues;
