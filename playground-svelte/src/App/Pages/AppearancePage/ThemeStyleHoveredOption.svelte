<script lang="ts">
    import {
        THEME_STYLE_SAMPLE_HOVERED_FLAGS,
        THEME_STYLE_SAMPLE_HOVERED_OPTION,
    } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

    import PageGlideFloater from "../../StyledComponents/GlideFloater/PageGlideFloater.svelte";
    import PageSelectOptionContent from "../../StyledComponents/SelectOptionContent/SelectOptionContent.svelte";
    import type { ThemeStyleListboxSampleProps } from "./AppearancePage.types";

    let props: ThemeStyleListboxSampleProps = $props();
</script>

<div class={styles.themeStyleHoveredOption}>
    {#if props.isGliding}
        <div class={styles.themeStyleHoveredFloater}>
            <PageGlideFloater kind={"highlight"} visibilityTarget={1} transitionDurationMs={0} />
        </div>
    {/if}

    <PageSelectOptionContent
        hasHoverFloater={props.isGliding}
        hasSelectionFloater={props.isGliding}
        flags={THEME_STYLE_SAMPLE_HOVERED_FLAGS}>{THEME_STYLE_SAMPLE_HOVERED_OPTION}</PageSelectOptionContent
    >
</div>
