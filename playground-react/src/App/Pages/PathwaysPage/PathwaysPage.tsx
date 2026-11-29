import { useState } from "react";

import {
    BracketConnectors,
    PATHWAYS_DEFAULTS,
    PATHWAYS_FIRST_ROW_SIDES,
    PATHWAYS_ORIENTATIONS,
} from "@thewaver/ss-components-react";
import type { PathwaysFirstRowSide, PathwaysOrientation } from "@thewaver/ss-components-react";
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
import { CONNECTOR_KEYS } from "./PathwaysPageReact.const";

export const PathwaysPage = () => {
    const [rowGap, setRowGap] = useState(PATHWAYS_DEFAULTS.rowGap);
    const [colGap, setColGap] = useState(PATHWAYS_DEFAULTS.colGap);
    const [orientation, setOrientation] = useState<PathwaysOrientation>(PATHWAYS_DEFAULTS.orientation);
    const [firstRowSide, setFirstRowSide] = useState<PathwaysFirstRowSide>(PATHWAYS_DEFAULTS.firstRowSide);
    const [connector, setConnector] = useState<BracketConnectors.SampleKey>(CONNECTOR_KEYS[0]);
    const [runTaken, setRunTaken] = useState(NOTHING_TAKEN);
    const [skillTaken, setSkillTaken] = useState(NOTHING_TAKEN);

    const commonProps: Omit<PathwaysExampleProps, "onTake"> = {
        rowGap,
        colGap,
        orientation,
        firstRowSide,
        renderConnector: (defs) =>
            BracketConnectors.SAMPLE_CONNECTORS[connector]({
                defs,
                radius: CONNECTOR_RADIUS,
                width: CONNECTOR_WIDTHS[defs.status],
                ...CONNECTOR_COLORS[defs.status],
            }),
    };

    const examples = [
        {
            key: "runMap",
            name: EXAMPLE_NAMES.runMap,
            readout: () =>
                `last room: ${runTaken} — paths split and merge on the way to the boss; only the rooms after the one you stand in can be picked; lines between rooms picked are drawn as taken, lines from them to rooms you can pick as available, and focusing a room shows the lines leaving it as available too, until focus leaves the map; drag, scroll or use the buttons to move along the map`,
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
                `last taken: ${skillTaken} — where paths merge, a skill marked & opens once every skill before it is taken and one marked or once any of them is — a rule of the page's own, read through PathwaysUtils.getPreviousIds; lines between skills taken are drawn as taken, lines from them to skills that can open as available, and focusing a skill shows the lines leaving it as available too, until focus leaves the board`,
            component: () => (
                <PageMeasureBox>
                    <SkillWebExample {...commonProps} onTake={setSkillTaken} />
                </PageMeasureBox>
            ),
            path: `${EXAMPLES_ROOT}/SkillWeb.tsx`,
        },
    ];

    return (
        <>
            <PagePropsPanel scope={"global"}>
                <PageProp itemKey={"connector"} {...PathwaysKnobs.CONNECTOR_TEXT}>
                    <PageSelectField
                        value={connector}
                        values={CONNECTOR_KEYS}
                        ariaLabel={"Connectors"}
                        onChange={(next) => setConnector(next)}
                    />
                </PageProp>

                <PageProp itemKey={"orientation"} {...PathwaysKnobs.ORIENTATION_TEXT}>
                    <PageSelectField
                        value={orientation}
                        values={PATHWAYS_ORIENTATIONS}
                        ariaLabel={"Orientation"}
                        onChange={(next) => setOrientation(next)}
                    />
                </PageProp>

                <PageProp itemKey={"firstRowSide"} {...PathwaysKnobs.FIRST_ROW_SIDE_TEXT}>
                    <PageSelectField
                        value={firstRowSide}
                        values={PATHWAYS_FIRST_ROW_SIDES}
                        ariaLabel={"First row side"}
                        onChange={(side) => setFirstRowSide(side)}
                    />
                </PageProp>

                <PageProp itemKey={"rowGap"} {...PathwaysKnobs.ROW_GAP_TEXT}>
                    <PageNumberField
                        value={rowGap}
                        min={PathwaysKnobs.MIN_ROW_GAP}
                        max={PathwaysKnobs.MAX_ROW_GAP}
                        step={PathwaysKnobs.ROW_GAP_STEP}
                        ariaLabel={"Row gap in pixels"}
                        onInput={setRowGap}
                    />
                </PageProp>

                <PageProp itemKey={"colGap"} {...PathwaysKnobs.COL_GAP_TEXT}>
                    <PageNumberField
                        value={colGap}
                        min={PathwaysKnobs.MIN_COL_GAP}
                        max={PathwaysKnobs.MAX_COL_GAP}
                        step={PathwaysKnobs.COL_GAP_STEP}
                        ariaLabel={"Column gap in pixels"}
                        onInput={setColGap}
                    />
                </PageProp>
            </PagePropsPanel>

            <PageExamples items={examples} layout={"flow"} />
        </>
    );
};
