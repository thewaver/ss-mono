<script lang="ts">
    import { TagInput } from "@thewaver/ss-components-svelte";
    import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
    import { CROWDED_TAGS, NARROW_WIDTH } from "@thewaver/ss-playground/App/Pages/TagInputPage/TagInputPage.const";
    import {
        FIELD_GAP,
        FIELD_PADDING,
    } from "@thewaver/ss-playground/App/StyledComponents/TextFieldContent/TextFieldContent.css";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageTagContent from "../../../StyledComponents/TagInputContent/PageTagContent.svelte";
    import PageTagInputContent from "../../../StyledComponents/TagInputContent/PageTagInputContent.svelte";
    import PageTagInputPlaceholder from "../../../StyledComponents/TagInputContent/PageTagInputPlaceholder.svelte";

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let value = $state.raw(CROWDED_TAGS);
</script>

<div style:width={`${NARROW_WIDTH}px`}>
    <TagInput
        bind:value
        ariaLabel={"Crowded topics"}
        gap={FIELD_GAP}
        padding={FIELD_PADDING}
        minHeight={themeStyleSizes.input.height}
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
</div>
