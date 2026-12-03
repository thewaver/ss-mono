<script lang="ts">
    import { Button, SlideButton } from "@thewaver/ss-components-svelte";
    import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageControlRow from "../../../PageComponents/ControlRow/PageControlRow.svelte";
    import PageControlButtonContent from "../../../StyledComponents/ControlButtonContent/ControlButtonContent.svelte";
    import PageSlideButtonContent from "../../../StyledComponents/SlideButtonContent/SlideButtonContent.svelte";
    import { HOLD_ENTER_SPACE_ARM_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let isArmed = $state(false);
</script>

<PageControlRow>
    <SlideButton
        ariaDescription={HOLD_ENTER_SPACE_ARM_DESCRIPTION}
        isPressed={isArmed}
        thumbSize={themeStyleSizes.slideButton.thumb.width}
        onActivate={() => {
            isArmed = true;
        }}
    >
        {#snippet renderContent(renderProps)}
            <PageSlideButtonContent {renderProps}>Slide or hold</PageSlideButtonContent>
        {/snippet}
    </SlideButton>

    <Button
        isDisabled={!isArmed}
        ariaLabel={"Reset"}
        onClick={() => {
            isArmed = false;
        }}
    >
        {#snippet renderContent(flags)}
            <PageControlButtonContent {flags} glyph={CONTROL_GLYPHS.replay} />
        {/snippet}
    </Button>
</PageControlRow>
