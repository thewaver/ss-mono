<script lang="ts">
    import { Range } from "@thewaver/ss-components-svelte";
    import { THEME_STYLE_SAMPLE_RANGE } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

    import { getThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageRangeContent from "../../StyledComponents/RangeContent/RangeContent.svelte";
    import ThemeStyleBarCell from "./ThemeStyleBarCell.svelte";
    import type { ThemeStyleStateProps } from "./AppearancePage.types";

    let props: ThemeStyleStateProps = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state(THEME_STYLE_SAMPLE_RANGE);
</script>

<ThemeStyleBarCell state={props.state}>
    <Range
        bind:value
        ariaLabel={props.state}
        isDisabled={props.isDisabled}
        hasError={props.hasError}
        thumbSize={themeStyleSizes.range.thumb.width}
    >
        {#snippet renderContent(renderProps)}
            <PageRangeContent {renderProps} />
        {/snippet}
    </Range>
</ThemeStyleBarCell>
