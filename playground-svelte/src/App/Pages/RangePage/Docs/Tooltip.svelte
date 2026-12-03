<script lang="ts">
    import type { ShapeArrowAim } from "@thewaver/ss-utils";
    import { Range } from "@thewaver/ss-components-svelte";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageRangeContent from "../../../StyledComponents/RangeContent/RangeContent.svelte";
    import PageTooltipContent from "../../../StyledComponents/TooltipContent/TooltipContent.svelte";
    import type { RangeTooltipDocsExampleProps } from "../RangePageSvelte.types";
    import { DISABLED_BUT_REACHABLE_RANGE_LABEL } from "@thewaver/ss-playground/App/Pages/RangePage/RangePage.const";

    type Props = RangeTooltipDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state(75);
</script>

<Range
    bind:value
    id={"tooltipVolume"}
    ariaLabel={DISABLED_BUT_REACHABLE_RANGE_LABEL}
    isDisabled={props.isDisabled}
    isReachableWhenDisabled={props.isReachableWhenDisabled}
    thumbSize={themeStyleSizes.range.thumb.width}
    tooltipDefs={{
        placement: { x: "center", y: "top_out" },
        offset: { x: 0, y: 10 },
        renderContent: tooltip,
    }}
>
    {#snippet renderContent(renderProps)}
        <PageRangeContent {renderProps} />
    {/snippet}
</Range>

{#snippet tooltip(visibilityTarget: 0 | 1, transitionDurationMs: number, _placement: unknown, _flags: unknown, arrowAim: ShapeArrowAim | undefined)}
    <PageTooltipContent {visibilityTarget} {transitionDurationMs} {arrowAim}>
        Focusable so this tooltip can be read, but arrow keys and dragging must leave the value where it is.
    </PageTooltipContent>
{/snippet}
