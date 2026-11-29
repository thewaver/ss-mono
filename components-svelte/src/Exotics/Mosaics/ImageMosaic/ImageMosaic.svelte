<script lang="ts">
    import { untrack } from "svelte";

    import { ImageMosaicUtils, type MosaicItemState, ImageMosaicStyles as styles } from "@thewaver/ss-components";

    import Mosaic from "../../../Primitives/Mosaic/Mosaic.svelte";
    import type { ImageMosaicProps } from "../../../Primitives/Mosaic/Mosaic.types.js";
    import { readStore } from "../../../Utils/storeUtils.js";

    let { sources, renderItem: renderAroundImage, ...forwarded }: ImageMosaicProps = $props();

    const loader = ImageMosaicUtils.createSizeLoader();

    const getSizeBySrc = readStore(loader.store);

    $effect(() => loader.stop);

    $effect(() => {
        const wanted = sources;

        untrack(() => loader.request(wanted));
    });

    const srcs = $derived(sources.map((source) => source.src));

    const computeAspectRatio = (src: string) => ImageMosaicUtils.findSize(getSizeBySrc(), src);
</script>

<Mosaic {...forwarded} items={srcs} sizing={"scaled"} {computeAspectRatio}>
    {#snippet renderItem(_: string, state: MosaicItemState)}
        {#snippet renderImage()}
            <img
                class={styles.imageMosaicImage}
                src={sources[state.index]?.src}
                alt={sources[state.index]?.alt}
                decoding="async"
            />
        {/snippet}

        {#if renderAroundImage}
            {@render renderAroundImage(renderImage, state)}
        {:else}
            {@render renderImage()}
        {/if}
    {/snippet}
</Mosaic>
