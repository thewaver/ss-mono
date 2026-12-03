<script lang="ts">
    import { Range } from "@thewaver/ss-components-svelte";
    import { CIRCLING_MAX_DEGREES, CIRCLING_MIN_DEGREES, CIRCLING_STEP_DEGREES, STARTING_CIRCLING_DEGREES, WHERE_ARROW_SITS_ROUND_LABEL } from "@thewaver/ss-playground/App/Pages/TooltipPage/TooltipPage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/TooltipPage/TooltipPage.css";
    import { computeCirclingAim } from "@thewaver/ss-playground/App/Pages/TooltipPage/TooltipPage.utils";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageRangeContent from "../../../StyledComponents/RangeContent/RangeContent.svelte";
    import ArrowBedTooltip from "../ArrowBedTooltip.svelte";
    import type { ArrowBedDocsExampleProps } from "../TooltipPageSvelte.types";

    type Props = ArrowBedDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let degrees = $state(STARTING_CIRCLING_DEGREES);
</script>

<div class={styles.circlingStage}>
    <ArrowBedTooltip
        arrow={props.arrow}
        arrowWidth={props.arrowWidth}
        arrowLength={props.arrowLength}
        shape={props.shape}
        computeAim={(size) => computeCirclingAim(degrees, size)}
        label={`${degrees}°`}
    />

    <div class={styles.circlingSlider}>
        <Range
            id={"circlingDegrees"}
            bind:value={degrees}
            min={CIRCLING_MIN_DEGREES}
            max={CIRCLING_MAX_DEGREES}
            step={CIRCLING_STEP_DEGREES}
            sizing={"fill"}
            thumbSize={themeStyleSizes.range.thumb.width}
            ariaLabel={WHERE_ARROW_SITS_ROUND_LABEL}
        >
            {#snippet renderContent(renderProps)}
                <PageRangeContent {renderProps} />
            {/snippet}
        </Range>
    </div>
</div>
