import type { Accessor } from "solid-js";

import type { BracketConnectors, PathwaysNode, PathwaysNodeState } from "@thewaver/ss-components-solid";
import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";

export const CONNECTOR_KEYS: BracketConnectors.SampleKey[] = ["flat", "rounded", "curved"];

export const renderPathwaysNode = (getNode: Accessor<PathwaysNode<string>>, getState: Accessor<PathwaysNodeState>) => (
    <div
        class={styles.node}
        classList={{
            [styles.nodeRoot]: getNode().isSelected ?? false,
            [styles.nodeOnRoute]: getState().isAvailable,
            [styles.nodeDisabled]: getNode().isDisabled ?? false,
        }}
    >
        {getNode().value}
    </div>
);
