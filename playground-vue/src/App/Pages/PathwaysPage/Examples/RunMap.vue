<script setup lang="ts">
import { computed, shallowRef } from "vue";

import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils } from "@thewaver/ss-components-vue";
import type { PanZoomController, PanZoomView } from "@thewaver/ss-components-vue";
import {
    RUN_MAP_FIRST_ROW,
    RUN_MAP_FRAME_SIZE,
    RUN_MAP_LABEL,
    RUN_MAP_LINKS,
    RUN_MAP_NODES,
    RUN_MAP_NODE_SIZE,
    computeRunMapRouteText,
} from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";
import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.vue";
import PagePanZoomControls from "../../../PageComponents/PanZoomControls/PagePanZoomControls.vue";
import PageControlButtonContent from "../../../StyledComponents/ControlButtonContent/ControlButtonContent.vue";
import PagePathwaysNode from "../PagePathwaysNode.vue";
import type { PathwaysExampleProps } from "../PathwaysPage.types";

type Props = PathwaysExampleProps;

const props = defineProps<Props>();

const pickedIds = shallowRef<string[]>([]);

const currentId = computed(() => pickedIds.value.at(-1));
const controller = shallowRef<PanZoomController>();

const nodes = computed(() => {
    const nextIds = currentId.value === undefined ? [] : PathwaysUtils.getNextIds(RUN_MAP_LINKS, currentId.value);

    return RUN_MAP_NODES.map((node) => ({
        ...node,
        isDisabled: currentId.value === undefined ? node.cell.row !== RUN_MAP_FIRST_ROW : !nextIds.includes(node.id),
        isSelected: pickedIds.value.includes(node.id),
    }));
});

const computeFirstRowView = (): PanZoomView => {
    const geometry = PathwaysUtils.computeGeometry(RUN_MAP_NODES, {
        nodeSize: RUN_MAP_NODE_SIZE,
        rowGap: props.rowGap ?? PATHWAYS_DEFAULTS.rowGap,
        colGap: props.colGap ?? PATHWAYS_DEFAULTS.colGap,
        orientation: props.orientation ?? PATHWAYS_DEFAULTS.orientation,
        firstRowSide: props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide,
    });
    const start = PathwaysUtils.getRowStart(geometry, RUN_MAP_FIRST_ROW);
    const along = { start, end: start + geometry.rowExtent };
    const whole = PathwaysUtils.computeWholeView(geometry);

    return geometry.isHorizontal ? { x: along, y: whole.y } : { x: whole.x, y: along };
};

const view = shallowRef(computeFirstRowView());

const restart = () => {
    pickedIds.value = [];
    view.value = computeFirstRowView();
};
</script>

<template>
    <div :class="styles.stage">
        <PageMeasureBox>
            <div
                :class="styles.frame"
                :style="{ width: `${RUN_MAP_FRAME_SIZE.width}px`, height: `${RUN_MAP_FRAME_SIZE.height}px` }"
            >
                <Pathways
                    v-model:view="view"
                    :nodes="nodes"
                    :links="RUN_MAP_LINKS"
                    :node-size="RUN_MAP_NODE_SIZE"
                    :row-gap="rowGap"
                    :col-gap="colGap"
                    :orientation="orientation"
                    :first-row-side="firstRowSide"
                    :ariaLabel="RUN_MAP_LABEL"
                    @activate="
                        (node: { id: string; value: string }) => {
                            pickedIds = [...pickedIds, node.id];
                            props.onTake(node.value);
                        }
                    "
                    @mount="(next: PanZoomController) => (controller = next)"
                >
                    <template #renderConnector="defs">
                        <component :is="() => renderConnector(defs)" />
                    </template>

                    <template #renderNode="{ node, state }">
                        <PagePathwaysNode :node="node" :state="state" />

                        <span :class="styles.hiddenText">{{ computeRunMapRouteText(node.id) }}</span>
                    </template>
                </Pathways>
            </div>
        </PageMeasureBox>

        <div :class="styles.controls">
            <PagePanZoomControls id-prefix="runMap" :controller="controller" />

            <Button id="runMapRestart" ariaLabel="Start over" :is-disabled="currentId === undefined" @click="restart">
                <template #renderContent="flags">
                    <PageControlButtonContent :flags="flags" :glyph="CONTROL_GLYPHS.replay" />
                </template>
            </Button>
        </div>
    </div>
</template>
