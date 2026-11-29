import { ElementMosaic } from "@thewaver/ss-components-react";

import { PageMosaicTile } from "../../../../StyledComponents/MosaicContent/MosaicContent";
import type { ScaledExampleProps } from "../ElementMosaicPageReact.types";

type Props = ScaledExampleProps;

export const ScaledExample = (props: Props) => {
    return (
        <ElementMosaic
            items={props.items}
            gap={props.gap}
            sizeAnchor={props.sizeAnchor}
            transitionDurationMs={props.transitionDurationMs}
            sizing={"scaled"}
            computeAspectRatio={(tile) => ({ width: tile.width, height: tile.height })}
            renderItem={(item, state) => <PageMosaicTile state={state}>{item.name}</PageMosaicTile>}
        />
    );
};
