<script lang="ts">
    import { TagInput } from "@thewaver/ss-components-svelte";
    import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
    import { STARTING_TAGS } from "@thewaver/ss-playground/App/Pages/TagInputPage/TagInputPage.const";
    import {
        FIELD_GAP,
        FIELD_PADDING,
    } from "@thewaver/ss-playground/App/StyledComponents/TextFieldContent/TextFieldContent.css";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageTagContent from "../../../StyledComponents/TagInputContent/PageTagContent.svelte";
    import PageTagInputContent from "../../../StyledComponents/TagInputContent/PageTagInputContent.svelte";
    import PageTagInputPlaceholder from "../../../StyledComponents/TagInputContent/PageTagInputPlaceholder.svelte";
    import type { TagInputBasicDocsExampleProps } from "../TagInputPageSvelte.types";

    type Props = TagInputBasicDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state.raw(STARTING_TAGS);
</script>

<TagInput
    bind:value
    ariaLabel={"Topics"}
    gap={FIELD_GAP}
    padding={FIELD_PADDING}
    minHeight={themeStyleSizes.input.height}
    hasError={props.hasError}
    isDisabled={props.isDisabled}
    computeTagAriaLabel={computeTagAriaLabel}
>
    {#snippet renderContent(flags)}
        <PageTagInputContent {flags} />
    {/snippet}

    {#snippet renderPlaceholder()}
        <PageTagInputPlaceholder>Type and press Enter</PageTagInputPlaceholder>
    {/snippet}

    {#snippet renderTag(tag, flags)}
        <PageTagContent {flags}>{tag}</PageTagContent>
    {/snippet}
</TagInput>
