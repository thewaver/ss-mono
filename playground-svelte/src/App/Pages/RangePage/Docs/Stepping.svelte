<script lang="ts">
    import { Range } from "@thewaver/ss-components-svelte";
    import * as exampleStyles from "@thewaver/ss-playground/App/PageComponents/Examples/Examples.css";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageRangeContent from "../../../StyledComponents/RangeContent/RangeContent.svelte";
    import type { RangeSteppingDocsExampleProps } from "../RangePageSvelte.types";

    type Props = RangeSteppingDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state(3);
</script>

<Range
    bind:value
    id={"difficulty"}
    ariaLabel={"Difficulty"}
    min={props.min}
    max={props.max}
    step={props.step}
    thumbSize={themeStyleSizes.range.thumb.width}
>
    {#snippet renderContent(renderProps)}
        <PageRangeContent {renderProps} />
    {/snippet}
</Range>

<div class={exampleStyles.exampleReadout} data-readout>{`Value: ${value}`}</div>
