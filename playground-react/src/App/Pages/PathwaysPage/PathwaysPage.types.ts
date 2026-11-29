import type { ReactNode } from "react";

import type { PathwaysConnectorDefs, PathwaysFirstRowSide, PathwaysOrientation } from "@thewaver/ss-components-react";

export type PathwaysExampleProps = {
    rowGap: number;
    colGap: number;
    orientation: PathwaysOrientation;
    firstRowSide: PathwaysFirstRowSide;
    onTake: (taken: string) => void;
    renderConnector: (defs: PathwaysConnectorDefs) => ReactNode;
};
