import { createSignal } from "solid-js";

import { Range } from "@thewaver/ss-components-solid";
import { DISABLED_BUT_REACHABLE_RANGE_LABEL } from "@thewaver/ss-playground/App/Pages/RangePage/RangePage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageRangeContent } from "../../../StyledComponents/RangeContent/RangeContent";
import { PageTooltipContent } from "../../../StyledComponents/TooltipContent/TooltipContent";
import type { RangeTooltipDocsExampleProps } from "../RangePageSolid.types";

type Props = RangeTooltipDocsExampleProps;

export const TooltipDocsExample = (props: Props) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const valueSignal = createSignal(75);

    return (
        <Range
            value={valueSignal}
            id={"tooltipVolume"}
            ariaLabel={DISABLED_BUT_REACHABLE_RANGE_LABEL}
            isDisabled={props.isDisabled}
            isReachableWhenDisabled={props.isReachableWhenDisabled}
            thumbSize={() => getThemeStyleSizes().range.thumb.width}
            renderContent={(getRenderProps) => <PageRangeContent renderProps={getRenderProps} />}
            tooltipDefs={() => ({
                placement: () => ({ x: "center", y: "top_out" }),
                offset: () => ({ x: 0, y: 10 }),
                renderContent: (
                    getVisibilityTarget,
                    getTransitionDurationMs,
                    _getPlacement,
                    _getFlags,
                    getArrowAim,
                ) => (
                    <PageTooltipContent
                        visibilityTarget={getVisibilityTarget}
                        transitionDurationMs={getTransitionDurationMs}
                        arrowAim={getArrowAim}
                    >
                        Focusable so this tooltip can be read, but arrow keys and dragging must leave the value where it
                        is.
                    </PageTooltipContent>
                ),
            })}
        />
    );
};
