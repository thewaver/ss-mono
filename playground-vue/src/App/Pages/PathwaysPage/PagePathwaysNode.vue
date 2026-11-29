<script setup lang="ts">
import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";

import type { PagePathwaysNodeProps } from "./PathwaysPage.types";

defineProps<PagePathwaysNodeProps>();
</script>

<template>
    <div
        :class="[
            styles.node,
            (node.isSelected ?? false) && styles.nodeRoot,
            state.isAvailable && styles.nodeOnRoute,
            (node.isDisabled ?? false) && styles.nodeDisabled,
        ]"
    >
        {{ node.value }}
    </div>
</template>
