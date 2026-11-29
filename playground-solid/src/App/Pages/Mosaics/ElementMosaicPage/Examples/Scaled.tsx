import { ElementMosaic } from "@thewaver/ss-components-solid";

import { PageMosaicTile } from "../../../../StyledComponents/MosaicContent/MosaicContent";
import type { ScaledExampleProps } from "../ElementMosaicPageSolid.types";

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
            renderItem={(getItem, getState) => <PageMosaicTile state={getState}>{getItem().name}</PageMosaicTile>}
        />
    );
};
