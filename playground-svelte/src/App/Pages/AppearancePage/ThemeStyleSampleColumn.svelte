<script lang="ts">
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

    import PageLayer from "../../PageComponents/Layer/Layer.svelte";
    import { getNextLayerClass } from "../../StyledComponents/Layer/Layer.context";
    import type { ThemeStyleSampleColumnProps } from "./AppearancePage.types";

    let props: ThemeStyleSampleColumnProps = $props();

    const getNextLayerClassName = getNextLayerClass();
</script>

<div class={[styles.themeStyleColumn, getNextLayerClassName(), props.isWide && styles.themeStyleWideColumn]}>
    <PageLayer>
        <div class={styles.themeStyleColumnName}>{props.name}</div>

        {@render props.children?.()}
    </PageLayer>
</div>
