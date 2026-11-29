import type { BracketConnectors, PathwaysNode, PathwaysNodeState } from "@thewaver/ss-components-react";
import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";

export const CONNECTOR_KEYS: BracketConnectors.SampleKey[] = ["flat", "rounded", "curved"];

export const renderPathwaysNode = (node: PathwaysNode<string>, state: PathwaysNodeState) => (
    <div
        className={[
            styles.node,
            (node.isSelected ?? false) && styles.nodeRoot,
            state.isAvailable && styles.nodeOnRoute,
            (node.isDisabled ?? false) && styles.nodeDisabled,
        ]
            .filter(Boolean)
            .join(" ")}
    >
        {node.value}
    </div>
);
