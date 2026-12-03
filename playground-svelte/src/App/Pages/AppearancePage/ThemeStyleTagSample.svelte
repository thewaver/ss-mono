<script lang="ts">
    import { TagInput } from "@thewaver/ss-components-svelte";
    import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
    import { THEME_STYLE_SAMPLE_TAGS } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import {
        FIELD_GAP,
        FIELD_PADDING,
    } from "@thewaver/ss-playground/App/StyledComponents/TextFieldContent/TextFieldContent.css";

    import { getThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageTagContent from "../../StyledComponents/TagInputContent/PageTagContent.svelte";
    import PageTagInputContent from "../../StyledComponents/TagInputContent/PageTagInputContent.svelte";
    import PageTagInputPlaceholder from "../../StyledComponents/TagInputContent/PageTagInputPlaceholder.svelte";
    import type { ThemeStyleStateProps } from "./AppearancePage.types";

    let props: ThemeStyleStateProps = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state.raw(THEME_STYLE_SAMPLE_TAGS);
</script>

<TagInput
    bind:value
    ariaLabel={props.state}
    gap={FIELD_GAP}
    padding={FIELD_PADDING}
    minHeight={themeStyleSizes.input.height}
    isDisabled={props.isDisabled}
    hasError={props.hasError}
    {computeTagAriaLabel}
>
    {#snippet renderContent(flags)}
        <PageTagInputContent {flags} />
    {/snippet}

    {#snippet renderPlaceholder()}
        <PageTagInputPlaceholder>{props.state}</PageTagInputPlaceholder>
    {/snippet}

    {#snippet renderTag(tag, flags)}
        <PageTagContent {flags}>{tag}</PageTagContent>
    {/snippet}
</TagInput>
