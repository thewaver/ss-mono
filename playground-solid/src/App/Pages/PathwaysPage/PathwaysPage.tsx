import { createMemo, createSignal } from "solid-js";

import {
    BracketConnectors,
    PATHWAYS_DEFAULTS,
    PATHWAYS_FIRST_ROW_SIDES,
    PATHWAYS_ORIENTATIONS,
} from "@thewaver/ss-components-solid";
import type { PathwaysFirstRowSide, PathwaysOrientation } from "@thewaver/ss-components-solid";
import { PathwaysKnobs } from "@thewaver/ss-playground/App/Knobs/Pathways.const";
import {
    CONNECTOR_RADIUS,
    CONNECTOR_WIDTHS,
    EXAMPLES_ROOT,
    EXAMPLE_NAMES,
    NOTHING_TAKEN,
} from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.const";
import { CONNECTOR_COLORS } from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";

import { PageExamples } from "../../PageComponents/Examples/Examples";
import { PageNumberField, PageSelectField } from "../../PageComponents/Field/Field";
import { PageMeasureBox } from "../../PageComponents/MeasureBox/MeasureBox";
import { PageProp } from "../../PageComponents/Prop/Prop";
import { PagePropsPanel } from "../../PageComponents/PropsPanel/PropsPanel";
import { RunMapExample } from "./Examples/RunMap";
import { SkillWebExample } from "./Examples/SkillWeb";
import type { PathwaysExampleProps } from "./PathwaysPage.types";
import { CONNECTOR_KEYS } from "./PathwaysPageSolid.const";

export const PathwaysPage = () => {
    const [getRowGap, setRowGap] = createSignal(PATHWAYS_DEFAULTS.rowGap);
    const [getColGap, setColGap] = createSignal(PATHWAYS_DEFAULTS.colGap);
    const [getOrientation, setOrientation] = createSignal<PathwaysOrientation>(PATHWAYS_DEFAULTS.orientation);
    const [getFirstRowSide, setFirstRowSide] = createSignal<PathwaysFirstRowSide>(PATHWAYS_DEFAULTS.firstRowSide);
    const [getConnector, setConnector] = createSignal<BracketConnectors.SampleKey>(CONNECTOR_KEYS[0]);
    const [getRunTaken, setRunTaken] = createSignal(NOTHING_TAKEN);
    const [getSkillTaken, setSkillTaken] = createSignal(NOTHING_TAKEN);

    const getExamples = createMemo(() => {
        const commonProps: Omit<PathwaysExampleProps, "onTake"> = {
            rowGap: getRowGap,
            colGap: getColGap,
            orientation: getOrientation,
            firstRowSide: getFirstRowSide,
            renderConnector: (getDefs) => (
                <>
                    {BracketConnectors.SAMPLE_CONNECTORS[getConnector()]({
                        defs: getDefs(),
                        radius: CONNECTOR_RADIUS,
                        width: CONNECTOR_WIDTHS[getDefs().status],
                        ...CONNECTOR_COLORS[getDefs().status],
                    })}
                </>
            ),
        };

        return [
            {
                key: "runMap",
                name: EXAMPLE_NAMES.runMap,
                readout: () =>
                    `last room: ${getRunTaken()} — paths split and merge on the way to the boss; only the rooms after the one you stand in can be picked; lines between rooms picked are drawn as taken, lines from them to rooms you can pick as available, and focusing a room shows the lines leaving it as available too, until focus leaves the map; drag, scroll or use the buttons to move along the map`,
                component: () => (
                    <PageMeasureBox>
                        <RunMapExample {...commonProps} onTake={setRunTaken} />
                    </PageMeasureBox>
                ),
                path: `${EXAMPLES_ROOT}/RunMap.tsx`,
            },
            {
                key: "skillWeb",
                name: EXAMPLE_NAMES.skillWeb,
                readout: () =>
                    `last taken: ${getSkillTaken()} — where paths merge, a skill marked & opens once every skill before it is taken and one marked or once any of them is — a rule of the page's own, read through PathwaysUtils.getPreviousIds; lines between skills taken are drawn as taken, lines from them to skills that can open as available, and focusing a skill shows the lines leaving it as available too, until focus leaves the board`,
                component: () => (
                    <PageMeasureBox>
                        <SkillWebExample {...commonProps} onTake={setSkillTaken} />
                    </PageMeasureBox>
                ),
                path: `${EXAMPLES_ROOT}/SkillWeb.tsx`,
            },
        ];
    });

    return (
        <>
            <PagePropsPanel scope={"global"}>
                <PageProp key={"connector"} {...PathwaysKnobs.CONNECTOR_TEXT}>
                    <PageSelectField
                        value={getConnector}
                        values={CONNECTOR_KEYS}
                        ariaLabel={"Connectors"}
                        onChange={(connector) => setConnector(() => connector)}
                    />
                </PageProp>

                <PageProp key={"orientation"} {...PathwaysKnobs.ORIENTATION_TEXT}>
                    <PageSelectField
                        value={getOrientation}
                        values={PATHWAYS_ORIENTATIONS}
                        ariaLabel={"Orientation"}
                        onChange={(orientation) => setOrientation(() => orientation)}
                    />
                </PageProp>

                <PageProp key={"firstRowSide"} {...PathwaysKnobs.FIRST_ROW_SIDE_TEXT}>
                    <PageSelectField
                        value={getFirstRowSide}
                        values={PATHWAYS_FIRST_ROW_SIDES}
                        ariaLabel={"First row side"}
                        onChange={(side) => setFirstRowSide(() => side)}
                    />
                </PageProp>

                <PageProp key={"rowGap"} {...PathwaysKnobs.ROW_GAP_TEXT}>
                    <PageNumberField
                        value={getRowGap}
                        min={PathwaysKnobs.MIN_ROW_GAP}
                        max={PathwaysKnobs.MAX_ROW_GAP}
                        step={PathwaysKnobs.ROW_GAP_STEP}
                        ariaLabel={"Row gap in pixels"}
                        onInput={setRowGap}
                    />
                </PageProp>

                <PageProp key={"colGap"} {...PathwaysKnobs.COL_GAP_TEXT}>
                    <PageNumberField
                        value={getColGap}
                        min={PathwaysKnobs.MIN_COL_GAP}
                        max={PathwaysKnobs.MAX_COL_GAP}
                        step={PathwaysKnobs.COL_GAP_STEP}
                        ariaLabel={"Column gap in pixels"}
                        onInput={setColGap}
                    />
                </PageProp>
            </PagePropsPanel>

            <PageExamples items={getExamples} layout={"flow"} />
        </>
    );
};
