import type { Rect, Size2d } from "@thewaver/ss-utils";

export namespace MosaicConst {
    export const EMPTY_RECT: Rect = { x: 0, y: 0, width: 0, height: 0 };
    export const EMPTY_SIZE: Size2d = { width: 0, height: 0 };
    export const NOT_PLACED = -1;
    export const NO_TRANSITION_MS = 0;
}
