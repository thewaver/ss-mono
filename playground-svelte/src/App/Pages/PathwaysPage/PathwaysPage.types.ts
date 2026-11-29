import type { Snippet } from "svelte";

import type { PathwaysConnectorDefs, PathwaysFirstRowSide, PathwaysOrientation } from "@thewaver/ss-components-svelte";

export type PathwaysExampleProps = {
    rowGap: number;
    colGap: number;
    orientation: PathwaysOrientation;
    firstRowSide: PathwaysFirstRowSide;
    onTake: (taken: string) => void;
    renderConnector: Snippet<[defs: PathwaysConnectorDefs]>;
};
