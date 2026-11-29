<script setup lang="ts">
import { computed, shallowRef } from "vue";

import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils } from "@thewaver/ss-components-vue";
import type { PathwaysNode } from "@thewaver/ss-components-vue";
import {
    SKILL_NEEDS_BADGES,
    SKILL_NEEDS_NAMES,
    SKILL_WEB_LABEL,
    SKILL_WEB_LINKS,
    SKILL_WEB_NEEDS,
    SKILL_WEB_NODES,
    SKILL_WEB_NODE_SIZE,
    computeNeedsEdge,
} from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";
import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

import PageControlButtonContent from "../../../StyledComponents/ControlButtonContent/ControlButtonContent.vue";
import PagePathwaysNode from "../PagePathwaysNode.vue";
import type { PathwaysExampleProps } from "../PathwaysPage.types";

type Props = PathwaysExampleProps;

const props = defineProps<Props>();

const takenIds = shallowRef<string[]>([]);

const getIsOpen = (node: PathwaysNode<string>) => {
    const previousIds = PathwaysUtils.getPreviousIds(SKILL_WEB_LINKS, node.id);
    const getIsTaken = (id: string) => takenIds.value.includes(id);

    if (previousIds.length === 0) return true;

    return SKILL_WEB_NEEDS[node.id] === "any" ? previousIds.some(getIsTaken) : previousIds.every(getIsTaken);
};

const nodes = computed(() =>
    SKILL_WEB_NODES.map((node) => ({
        ...node,
        isDisabled: takenIds.value.includes(node.id) || !getIsOpen(node),
        isSelected: takenIds.value.includes(node.id),
    })),
);

const needsEdge = computed(() =>
    computeNeedsEdge(
        props.orientation ?? PATHWAYS_DEFAULTS.orientation,
        props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide,
    ),
);

const restart = () => {
    takenIds.value = [];
};

const take = (node: PathwaysNode<string>) => {
    takenIds.value = [...takenIds.value, node.id];
    props.onTake(node.value);
};
</script>

<template>
    <div :class="styles.stage">
        <div :class="styles.board">
            <Pathways
                :nodes="nodes"
                :links="SKILL_WEB_LINKS"
                :node-size="SKILL_WEB_NODE_SIZE"
                :row-gap="rowGap"
                :col-gap="colGap"
                :orientation="orientation"
                :first-row-side="firstRowSide"
                :ariaLabel="SKILL_WEB_LABEL"
                @activate="take"
            >
                <template #renderConnector="defs">
                    <component :is="() => renderConnector(defs)" />
                </template>

                <template #renderNode="{ node, state }">
                    <PagePathwaysNode :node="node" :state="state" />

                    <template v-if="SKILL_WEB_NEEDS[node.id] !== undefined">
                        <span :class="[styles.needsBadge, styles.needsBadgeEdge[needsEdge]]" aria-hidden="true">
                            {{ SKILL_NEEDS_BADGES[SKILL_WEB_NEEDS[node.id]] }}
                        </span>

                        <span :class="styles.hiddenText">{{ SKILL_NEEDS_NAMES[SKILL_WEB_NEEDS[node.id]] }}</span>
                    </template>
                </template>
            </Pathways>
        </div>

        <div :class="styles.controls">
            <Button id="skillWebRestart" ariaLabel="Start over" :is-disabled="takenIds.length === 0" @click="restart">
                <template #renderContent="flags">
                    <PageControlButtonContent :flags="flags" :glyph="CONTROL_GLYPHS.replay" />
                </template>
            </Button>
        </div>
    </div>
</template>
