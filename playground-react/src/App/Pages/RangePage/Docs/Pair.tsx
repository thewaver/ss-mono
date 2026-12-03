import { useState } from "react";

import { Range } from "@thewaver/ss-components-react";
import * as exampleStyles from "@thewaver/ss-playground/App/PageComponents/Examples/Examples.css";
import type { Span } from "@thewaver/ss-utils";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageRangeContent } from "../../../StyledComponents/RangeContent/RangeContent";
import type { RangePairDocsExampleProps } from "../RangePageReact.types";

type Props = RangePairDocsExampleProps;

export const PairDocsExample = (props: Props) => {
    const themeStyleSizes = useThemeStyleSizes();

    const rangeState = useState<Span>({ start: 20, end: 80 });

    return (
        <>
            <Range
                range={rangeState}
                id={"pair"}
                ariaLabel={"Price range"}
                thumbLabels={["Lowest price", "Highest price"]}
                isDisabled={props.isDisabled}
                thumbSize={themeStyleSizes.range.thumb.width}
                renderContent={(renderProps) => <PageRangeContent renderProps={renderProps} />}
            />

            <div className={exampleStyles.exampleReadout} data-readout>
                {`Start: ${rangeState[0].start} | End: ${rangeState[0].end}`}
            </div>
        </>
    );
};
