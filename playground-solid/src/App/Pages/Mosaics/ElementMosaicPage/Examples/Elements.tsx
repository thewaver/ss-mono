import { ElementMosaic } from "@thewaver/ss-components-solid";

import { PageMosaicTile } from "../../../../StyledComponents/MosaicContent/MosaicContent";
import type { ElementsExampleProps } from "../ElementMosaicPageSolid.types";

type Props = ElementsExampleProps;

export const ElementsExample = (props: Props) => {
    return (
        <ElementMosaic
            items={props.items}
            gap={props.gap}
            sizeAnchor={props.sizeAnchor}
            transitionDurationMs={props.transitionDurationMs}
            origin={props.origin}
            renderItem={(getItem, getState) => (
                <PageMosaicTile state={getState} width={() => getItem().width} height={() => getItem().height}>
                    {getItem().name}
                </PageMosaicTile>
            )}
        />
    );
};
