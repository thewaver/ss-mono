import type { ReactNode } from "react";

import type {
    BasePathwaysCbs,
    BasePathwaysValues,
    PanZoomController,
    PanZoomView,
    PathwaysConnectorDefs,
    PathwaysNode,
    PathwaysNodeState,
} from "@thewaver/ss-components";

export type PathwaysProps<T> = BasePathwaysValues<T> &
    BasePathwaysCbs<T> & {
        /** Draws one node, and is told whether it holds focus and whether it lies on a path into or out of it. */
        renderNode: (node: PathwaysNode<T>, state: PathwaysNodeState) => ReactNode;
        /** Draws the line for one link. */
        renderConnector?: (defs: PathwaysConnectorDefs) => ReactNode;
        /**
         * The part of the board the window shows, in board pixels. Given, the board is drawn inside a window that fills
         * its container, scaled and moved so the area fits it; the area is widened one way to the window's shape and
         * held inside the board, so any area can be asked for. Both sides write it: the consumer to move the window,
         * gliding over `transitionDurationMs`, and a drag, the wheel or a pinch at once. A node taking focus outside it
         * moves it just far enough to show the node. `PathwaysUtils.computeWholeView` works out the area that shows the
         * whole board. Leave it out and the board is drawn whole, at its own size, with no window.
         */
        view?: readonly [PanZoomView, (view: PanZoomView) => void];
        /**
         * Hands the consumer a controller once the board is up, for zooming and panning the window from buttons — the
         * route for anyone who cannot drag or pinch. It does nothing without a view.
         */
        onMount?: (controller: PanZoomController) => void;
    };
