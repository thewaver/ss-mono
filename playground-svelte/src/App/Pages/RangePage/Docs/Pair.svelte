<script lang="ts">
    import { Range } from "@thewaver/ss-components-svelte";
    import * as exampleStyles from "@thewaver/ss-playground/App/PageComponents/Examples/Examples.css";
    import type { Span } from "@thewaver/ss-utils";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageRangeContent from "../../../StyledComponents/RangeContent/RangeContent.svelte";
    import type { RangePairDocsExampleProps } from "../RangePageSvelte.types";

    type Props = RangePairDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let range = $state<Span>({ start: 20, end: 80 });
</script>

<Range
    bind:range
    id={"pair"}
    ariaLabel={"Price range"}
    thumbLabels={["Lowest price", "Highest price"]}
    isDisabled={props.isDisabled}
    thumbSize={themeStyleSizes.range.thumb.width}
>
    {#snippet renderContent(renderProps)}
        <PageRangeContent {renderProps} />
    {/snippet}
</Range>

<div class={exampleStyles.exampleReadout} data-readout>{`Start: ${range.start} | End: ${range.end}`}</div>
