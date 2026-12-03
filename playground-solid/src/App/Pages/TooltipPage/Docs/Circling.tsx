import { createSignal } from "solid-js";

import { Range } from "@thewaver/ss-components-solid";
import {
    CIRCLING_MAX_DEGREES,
    CIRCLING_MIN_DEGREES,
    CIRCLING_STEP_DEGREES,
    STARTING_CIRCLING_DEGREES,
    WHERE_ARROW_SITS_ROUND_LABEL,
} from "@thewaver/ss-playground/App/Pages/TooltipPage/TooltipPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/TooltipPage/TooltipPage.css";
import { computeCirclingAim } from "@thewaver/ss-playground/App/Pages/TooltipPage/TooltipPage.utils";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageRangeContent } from "../../../StyledComponents/RangeContent/RangeContent";
import { ArrowBedTooltip } from "../ArrowBedTooltip";
import type { ArrowBedDocsExampleProps } from "../TooltipPageSolid.types";

type Props = ArrowBedDocsExampleProps;

export const CirclingDocsExample = (props: Props) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const degrees = createSignal(STARTING_CIRCLING_DEGREES);

    return (
        <div class={styles.circlingStage}>
            <ArrowBedTooltip
                arrow={props.arrow}
                arrowWidth={props.arrowWidth}
                arrowLength={props.arrowLength}
                shape={props.shape}
                computeAim={(size) => computeCirclingAim(degrees[0](), size)}
                label={() => `${degrees[0]()}°`}
            />

            <div class={styles.circlingSlider}>
                <Range
                    id={"circlingDegrees"}
                    value={degrees}
                    min={CIRCLING_MIN_DEGREES}
                    max={CIRCLING_MAX_DEGREES}
                    step={CIRCLING_STEP_DEGREES}
                    sizing={"fill"}
                    thumbSize={() => getThemeStyleSizes().range.thumb.width}
                    ariaLabel={WHERE_ARROW_SITS_ROUND_LABEL}
                    renderContent={(getRenderProps) => <PageRangeContent renderProps={getRenderProps} />}
                />
            </div>
        </div>
    );
};
