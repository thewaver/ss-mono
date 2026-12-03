<script lang="ts">
    import { SlideButton } from "@thewaver/ss-components-svelte";
    import { THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

    import { getThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageSlideButtonContent from "../../StyledComponents/SlideButtonContent/SlideButtonContent.svelte";
    import type { ThemeStyleStateProps } from "./AppearancePage.types";

    let props: ThemeStyleStateProps = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());
</script>

<SlideButton
    ariaDescription={THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION}
    thumbSize={themeStyleSizes.slideButton.thumb.width}
    isDisabled={props.isDisabled}
    hasError={props.hasError}
>
    {#snippet renderContent(renderProps)}
        <PageSlideButtonContent {renderProps}>{props.state}</PageSlideButtonContent>
    {/snippet}
</SlideButton>
