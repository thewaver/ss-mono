<script lang="ts">
    import { Radio } from "@thewaver/ss-components-svelte";
    import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";
    import { computeThemeStyleRowId } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

    import PageRadioContent from "../../StyledComponents/RadioContent/RadioContent.svelte";
    import ThemeStyleSamples from "./ThemeStyleSamples.svelte";
    import type { ThemeStyleRowProps } from "./AppearancePage.types";

    let props: ThemeStyleRowProps = $props();
</script>

<Radio value={props.themeStyle} ariaLabel={props.label} sizing={"fill"}>
    {#snippet renderContent(flags)}
        <div id={computeThemeStyleRowId(props.themeStyle)} class={styles.themeStyleRow}>
            <div class={styles.themeStyleSampleBoundary}>
                <div class={PLAYGROUND_THEME_STYLES[props.themeStyle]}>
                    <div class={styles.themeStyleSamples}>
                        <PageRadioContent {flags}>{props.label}</PageRadioContent>

                        <div class={styles.themeStyleColumns} inert aria-hidden="true">
                            <ThemeStyleSamples themeStyle={props.themeStyle} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    {/snippet}
</Radio>
