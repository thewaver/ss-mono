<script lang="ts">
    import { Listbox } from "@thewaver/ss-components-svelte";
    import {
        THEME_STYLE_SAMPLE_OPTIONS,
        THEME_STYLE_SAMPLE_SELECTED_OPTION,
    } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

    import {
        renderPageHighlightFloater,
        renderPageSelectionFloater,
    } from "../../StyledComponents/GlideFloater/GlideFloater.const.svelte";
    import PageListboxSurface from "../../StyledComponents/ListboxSurface/ListboxSurface.svelte";
    import PageSelectOptionContent from "../../StyledComponents/SelectOptionContent/SelectOptionContent.svelte";
    import ThemeStyleHoveredOption from "./ThemeStyleHoveredOption.svelte";
    import type { ThemeStyleListboxSampleProps } from "./AppearancePage.types";

    let props: ThemeStyleListboxSampleProps = $props();

    let value = $state<string | undefined>(THEME_STYLE_SAMPLE_SELECTED_OPTION);
</script>

<PageListboxSurface>
    <Listbox
        renderSelectionFloater={props.isGliding ? renderPageSelectionFloater : undefined}
        renderHighlightFloater={props.isGliding ? renderPageHighlightFloater : undefined}
        bind:value
        options={THEME_STYLE_SAMPLE_OPTIONS}
        ariaLabel={props.isGliding ? "Listbox" : "Listbox without floater"}
    >
        {#snippet renderOption(option, flags)}
            <PageSelectOptionContent
                hasHoverFloater={props.isGliding}
                hasSelectionFloater={props.isGliding}
                {flags}>{option.value}</PageSelectOptionContent
            >
        {/snippet}
    </Listbox>

    <ThemeStyleHoveredOption isGliding={props.isGliding} />
</PageListboxSurface>
