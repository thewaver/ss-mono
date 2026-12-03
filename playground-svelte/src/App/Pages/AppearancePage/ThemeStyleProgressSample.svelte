<script lang="ts">
    import { Progress } from "@thewaver/ss-components-svelte";
    import { THEME_STYLE_SAMPLE_PROGRESS } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";

    import PageProgressContent from "../../StyledComponents/ProgressContent/ProgressContent.svelte";
    import ThemeStyleBarCell from "./ThemeStyleBarCell.svelte";
    import type { ThemeStyleStateProps } from "./AppearancePage.types";

    let props: ThemeStyleStateProps = $props();
</script>

<ThemeStyleBarCell state={props.state}>
    <Progress value={THEME_STYLE_SAMPLE_PROGRESS} hasError={props.hasError} ariaLabel={props.state}>
        {#snippet renderContent(state)}
            <PageProgressContent {state} />
        {/snippet}
    </Progress>
</ThemeStyleBarCell>
