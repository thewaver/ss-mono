<script lang="ts">
    import { SlideButton } from "@thewaver/ss-components-svelte";

    import { getThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageSlideButtonContent from "../../../StyledComponents/SlideButtonContent/SlideButtonContent.svelte";
    import type { SlideButtonDirectionsDocsExampleProps } from "../SlideButtonPageSvelte.types";
    import { HOLD_ENTER_SPACE_SEND_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";

    type Props = SlideButtonDirectionsDocsExampleProps;

    let props: Props = $props();

    const themeStyleSizes = $derived.by(getThemeStyleSizes());

    let sends = $state(0);
</script>

<div dir={props.direction}>
    <SlideButton
        ariaDescription={HOLD_ENTER_SPACE_SEND_DESCRIPTION}
        orientation={props.orientation}
        thumbSize={themeStyleSizes.slideButton.thumb.width}
        onActivate={() => {
            sends += 1;
        }}
    >
        {#snippet renderContent(renderProps)}
            <PageSlideButtonContent {renderProps}>{`Slide or hold (${sends})`}</PageSlideButtonContent>
        {/snippet}
    </SlideButton>
</div>
