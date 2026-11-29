<script setup lang="ts">
import { computed, shallowRef } from "vue";

import {
    BracketConnectors,
    PATHWAYS_DEFAULTS,
    PATHWAYS_FIRST_ROW_SIDES,
    PATHWAYS_ORIENTATIONS,
} from "@thewaver/ss-components-vue";
import type { PathwaysFirstRowSide, PathwaysOrientation } from "@thewaver/ss-components-vue";
import { PathwaysKnobs } from "@thewaver/ss-playground/App/Knobs/Pathways.const";
import {
    CONNECTOR_RADIUS,
    CONNECTOR_WIDTHS,
    EXAMPLES_ROOT,
    EXAMPLE_NAMES,
    NOTHING_TAKEN,
} from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.const";
import { CONNECTOR_COLORS } from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";

import type { ExampleDefs } from "../../PageComponents/Examples/Examples.types";
import PageExamples from "../../PageComponents/Examples/PageExamples.vue";
import PageNumberField from "../../PageComponents/Field/PageNumberField.vue";
import PageSelectField from "../../PageComponents/Field/PageSelectField.vue";
import PageMeasureBox from "../../PageComponents/MeasureBox/MeasureBox.vue";
import PageProp from "../../PageComponents/Prop/Prop.vue";
import PagePropsPanel from "../../PageComponents/PropsPanel/PagePropsPanel.vue";
import RunMapExample from "./Examples/RunMap.vue";
import SkillWebExample from "./Examples/SkillWeb.vue";
import type { PathwaysExampleProps } from "./PathwaysPage.types";
import { CONNECTOR_KEYS } from "./PathwaysPageVue.const";

const rowGap = shallowRef(PATHWAYS_DEFAULTS.rowGap);
const colGap = shallowRef(PATHWAYS_DEFAULTS.colGap);
const orientation = shallowRef<PathwaysOrientation>(PATHWAYS_DEFAULTS.orientation);
const firstRowSide = shallowRef<PathwaysFirstRowSide>(PATHWAYS_DEFAULTS.firstRowSide);
const connector = shallowRef<BracketConnectors.SampleKey>(CONNECTOR_KEYS[0]);
const runTaken = shallowRef(NOTHING_TAKEN);
const skillTaken = shallowRef(NOTHING_TAKEN);

const commonProps = computed<Omit<PathwaysExampleProps, "onTake">>(() => ({
    rowGap: rowGap.value,
    colGap: colGap.value,
    orientation: orientation.value,
    firstRowSide: firstRowSide.value,
    renderConnector: (defs) =>
        BracketConnectors.SAMPLE_CONNECTORS[connector.value]({
            defs,
            radius: CONNECTOR_RADIUS,
            width: CONNECTOR_WIDTHS[defs.status],
            ...CONNECTOR_COLORS[defs.status],
        }),
}));

const examples: ExampleDefs[] = [
    {
        key: "runMap",
        name: EXAMPLE_NAMES.runMap,
        readout: () =>
            `last room: ${runTaken.value} — paths split and merge on the way to the boss; only the rooms after the one you stand in can be picked; lines between rooms picked are drawn as taken, lines from them to rooms you can pick as available, and focusing a room shows the lines leaving it as available too, until focus leaves the map; drag, scroll or use the buttons to move along the map`,
        path: `${EXAMPLES_ROOT}/RunMap.vue`,
    },
    {
        key: "skillWeb",
        name: EXAMPLE_NAMES.skillWeb,
        readout: () =>
            `last taken: ${skillTaken.value} — where paths merge, a skill marked & opens once every skill before it is taken and one marked or once any of them is — a rule of the page's own, read through PathwaysUtils.getPreviousIds; lines between skills taken are drawn as taken, lines from them to skills that can open as available, and focusing a skill shows the lines leaving it as available too, until focus leaves the board`,
        path: `${EXAMPLES_ROOT}/SkillWeb.vue`,
    },
];
</script>

<template>
    <PagePropsPanel scope="global">
        <PageProp item-key="connector" v-bind="PathwaysKnobs.CONNECTOR_TEXT">
            <PageSelectField
                :value="connector"
                :values="CONNECTOR_KEYS"
                ariaLabel="Connectors"
                @change="(next: BracketConnectors.SampleKey) => (connector = next)"
            />
        </PageProp>

        <PageProp item-key="orientation" v-bind="PathwaysKnobs.ORIENTATION_TEXT">
            <PageSelectField
                :value="orientation"
                :values="PATHWAYS_ORIENTATIONS"
                ariaLabel="Orientation"
                @change="(next: PathwaysOrientation) => (orientation = next)"
            />
        </PageProp>

        <PageProp item-key="firstRowSide" v-bind="PathwaysKnobs.FIRST_ROW_SIDE_TEXT">
            <PageSelectField
                :value="firstRowSide"
                :values="PATHWAYS_FIRST_ROW_SIDES"
                ariaLabel="First row side"
                @change="(side: PathwaysFirstRowSide) => (firstRowSide = side)"
            />
        </PageProp>

        <PageProp item-key="rowGap" v-bind="PathwaysKnobs.ROW_GAP_TEXT">
            <PageNumberField
                :value="rowGap"
                :min="PathwaysKnobs.MIN_ROW_GAP"
                :max="PathwaysKnobs.MAX_ROW_GAP"
                :step="PathwaysKnobs.ROW_GAP_STEP"
                ariaLabel="Row gap in pixels"
                @input="(value: number) => (rowGap = value)"
            />
        </PageProp>

        <PageProp item-key="colGap" v-bind="PathwaysKnobs.COL_GAP_TEXT">
            <PageNumberField
                :value="colGap"
                :min="PathwaysKnobs.MIN_COL_GAP"
                :max="PathwaysKnobs.MAX_COL_GAP"
                :step="PathwaysKnobs.COL_GAP_STEP"
                ariaLabel="Column gap in pixels"
                @input="(value: number) => (colGap = value)"
            />
        </PageProp>
    </PagePropsPanel>

    <PageExamples :items="examples" layout="flow">
        <template #runMap>
            <PageMeasureBox>
                <RunMapExample v-bind="commonProps" @take="(taken: string) => (runTaken = taken)" />
            </PageMeasureBox>
        </template>

        <template #skillWeb>
            <PageMeasureBox>
                <SkillWebExample v-bind="commonProps" @take="(taken: string) => (skillTaken = taken)" />
            </PageMeasureBox>
        </template>
    </PageExamples>
</template>
