import { useState } from "react";

import { Range } from "@thewaver/ss-components-react";
import { DISABLED_BUT_REACHABLE_RANGE_LABEL } from "@thewaver/ss-playground/App/Pages/RangePage/RangePage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageRangeContent } from "../../../StyledComponents/RangeContent/RangeContent";
import { PageTooltipContent } from "../../../StyledComponents/TooltipContent/TooltipContent";
import type { RangeTooltipDocsExampleProps } from "../RangePageReact.types";

type Props = RangeTooltipDocsExampleProps;

export const TooltipDocsExample = (props: Props) => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(75);

    return (
        <Range
            value={valueState}
            id={"tooltipVolume"}
            ariaLabel={DISABLED_BUT_REACHABLE_RANGE_LABEL}
            isDisabled={props.isDisabled}
            isReachableWhenDisabled={props.isReachableWhenDisabled}
            thumbSize={themeStyleSizes.range.thumb.width}
            renderContent={(renderProps) => <PageRangeContent renderProps={renderProps} />}
            tooltipDefs={{
                placement: { x: "center", y: "top_out" },
                offset: { x: 0, y: 10 },
                renderContent: (visibilityTarget, transitionDurationMs, _placement, _flags, arrowAim) => (
                    <PageTooltipContent visibilityTarget={visibilityTarget} transitionDurationMs={transitionDurationMs}>
                        Focusable so this tooltip can be read, but arrow keys and dragging must leave the value where it
                        is.
                    </PageTooltipContent>
                ),
            }}
        />
    );
};
