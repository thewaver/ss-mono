<script setup lang="ts">
import { ElementMosaic } from "@thewaver/ss-components-vue";
import type { PageMosaicTileDefs } from "@thewaver/ss-playground/App/Pages/Mosaics/MosaicTile.types";

import PageMosaicTile from "../../../../StyledComponents/MosaicContent/PageMosaicTile.vue";
import type { ScaledExampleProps } from "../ElementMosaicPageVue.types";

type Props = ScaledExampleProps;

defineProps<Props>();

const computeAspectRatio = (tile: PageMosaicTileDefs) => ({ width: tile.width, height: tile.height });
</script>

<template>
    <ElementMosaic
        :items="items"
        :gap="gap"
        :size-anchor="sizeAnchor"
        :transition-duration-ms="transitionDurationMs"
        sizing="scaled"
        :compute-aspect-ratio="computeAspectRatio"
    >
        <template #renderItem="{ item, state }">
            <PageMosaicTile :state="state">{{ item.name }}</PageMosaicTile>
        </template>
    </ElementMosaic>
</template>
