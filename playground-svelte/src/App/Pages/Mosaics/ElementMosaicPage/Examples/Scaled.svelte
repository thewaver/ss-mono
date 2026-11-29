<script lang="ts">
    import { ElementMosaic } from "@thewaver/ss-components-svelte";

    import PageMosaicTile from "../../../../StyledComponents/MosaicContent/PageMosaicTile.svelte";
    import type { ScaledExampleProps } from "../ElementMosaicPageSvelte.types";

    type Props = ScaledExampleProps;

    let props: Props = $props();
</script>

<ElementMosaic
    items={props.items}
    gap={props.gap}
    sizeAnchor={props.sizeAnchor}
    transitionDurationMs={props.transitionDurationMs}
    sizing={"scaled"}
    computeAspectRatio={(tile) => ({ width: tile.width, height: tile.height })}
>
    {#snippet renderItem(item, state)}
        <PageMosaicTile {state}>
            {item.name}
        </PageMosaicTile>
    {/snippet}
</ElementMosaic>
