<script lang="ts">
    import type { PathwaysNode, PathwaysNodeState } from "@thewaver/ss-components-svelte";
    import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";

    let props: { node: PathwaysNode<string>; state: PathwaysNodeState } = $props();
</script>

<div
    class={[
        styles.node,
        (props.node.isSelected ?? false) && styles.nodeRoot,
        props.state.isAvailable && styles.nodeOnRoute,
        (props.node.isDisabled ?? false) && styles.nodeDisabled,
    ]}
>
    {props.node.value}
</div>
