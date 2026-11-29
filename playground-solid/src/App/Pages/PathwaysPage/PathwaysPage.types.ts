import type { Accessor, JSX } from "solid-js";

import type {
    AccessorProps,
    PathwaysConnectorDefs,
    PathwaysFirstRowSide,
    PathwaysOrientation,
} from "@thewaver/ss-components-solid";

export type PathwaysExampleProps = AccessorProps<{
    rowGap: number;
    colGap: number;
    orientation: PathwaysOrientation;
    firstRowSide: PathwaysFirstRowSide;
    onTake: (taken: string) => void;
}> & {
    renderConnector: (getDefs: Accessor<PathwaysConnectorDefs>) => JSX.Element;
};
