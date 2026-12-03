<script lang="ts">
    import { Range } from "@thewaver/ss-components-svelte";
    import * as exampleStyles from "@thewaver/ss-playground/App/PageComponents/Examples/Examples.css";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageRangeContent from "../../../StyledComponents/RangeContent/RangeContent.svelte";
    import type { RangeBasicDocsExampleProps } from "../RangePageSvelte.types";

    type Props = RangeBasicDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state(40);
</script>

<Range
    bind:value
    id={"volume"}
    ariaLabel={"Volume"}
    orientation={props.orientation}
    hasError={props.hasError}
    isDisabled={props.isDisabled}
    thumbSize={themeStyleSizes.range.thumb.width}
>
    {#snippet renderContent(renderProps)}
        <PageRangeContent {renderProps} />
    {/snippet}
</Range>

<div class={exampleStyles.exampleReadout} data-readout>{`Value: ${value}`}</div>
