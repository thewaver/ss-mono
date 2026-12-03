<script lang="ts">
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";

    import type { ThemeStyleBarCellProps } from "./AppearancePage.types";

    let props: ThemeStyleBarCellProps = $props();
</script>

<div class={styles.themeStyleBarCell}>
    <div class={styles.themeStyleBarCaption}>{props.state}</div>

    {@render props.children?.()}
</div>
