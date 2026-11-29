import type { VNodeChild } from "vue";

import type {
    PathwaysConnectorDefs,
    PathwaysFirstRowSide,
    PathwaysNode,
    PathwaysNodeState,
    PathwaysOrientation,
} from "@thewaver/ss-components-vue";

export type PathwaysExampleProps = {
    rowGap: number;
    colGap: number;
    orientation: PathwaysOrientation;
    firstRowSide: PathwaysFirstRowSide;
    onTake: (taken: string) => void;
    renderConnector: (defs: PathwaysConnectorDefs) => VNodeChild;
};

export type PagePathwaysNodeProps = {
    node: PathwaysNode<string>;
    state: PathwaysNodeState;
};
