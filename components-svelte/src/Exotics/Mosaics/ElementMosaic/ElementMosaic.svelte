<script lang="ts" generics="T">
    import Mosaic from "../../../Primitives/Mosaic/Mosaic.svelte";
    import type { ElementMosaicProps } from "../../../Primitives/Mosaic/Mosaic.types.js";

    let props: ElementMosaicProps<T> = $props();
</script>

<Mosaic {...props} />
