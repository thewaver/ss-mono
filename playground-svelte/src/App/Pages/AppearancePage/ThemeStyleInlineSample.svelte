<script lang="ts">
    import {
        THEME_STYLE_SAMPLE_INLINE_FLAGS,
        THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS,
    } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

    import PageInlineEditContent from "../../StyledComponents/InlineEditContent/InlineEditContent.svelte";
    import type { ThemeStyleStateProps } from "./AppearancePage.types";

    let props: ThemeStyleStateProps = $props();
</script>

<PageInlineEditContent flags={props.isHovered ? THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS : THEME_STYLE_SAMPLE_INLINE_FLAGS}>
    {props.state}
</PageInlineEditContent>
