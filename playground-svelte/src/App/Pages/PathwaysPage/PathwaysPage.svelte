<script lang="ts">
    import {
        BracketConnectors,
        Markup,
        PATHWAYS_DEFAULTS,
        PATHWAYS_FIRST_ROW_SIDES,
        PATHWAYS_ORIENTATIONS,
    } from "@thewaver/ss-components-svelte";
    import type {
        PathwaysConnectorDefs,
        PathwaysFirstRowSide,
        PathwaysOrientation,
    } from "@thewaver/ss-components-svelte";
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
    import PageExamples from "../../PageComponents/Examples/PageExamples.svelte";
    import PageNumberField from "../../PageComponents/Field/PageNumberField.svelte";
    import PageSelectField from "../../PageComponents/Field/PageSelectField.svelte";
    import PageMeasureBox from "../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PageProp from "../../PageComponents/Prop/Prop.svelte";
    import PagePropsPanel from "../../PageComponents/PropsPanel/PagePropsPanel.svelte";
    import RunMapExample from "./Examples/RunMap.svelte";
    import SkillWebExample from "./Examples/SkillWeb.svelte";
    import type { PathwaysExampleProps } from "./PathwaysPage.types";
    import { CONNECTOR_KEYS } from "./PathwaysPageSvelte.const";

    let rowGap = $state(PATHWAYS_DEFAULTS.rowGap);
    let colGap = $state(PATHWAYS_DEFAULTS.colGap);
    let orientation = $state<PathwaysOrientation>(PATHWAYS_DEFAULTS.orientation);
    let firstRowSide = $state<PathwaysFirstRowSide>(PATHWAYS_DEFAULTS.firstRowSide);
    let connector = $state<BracketConnectors.SampleKey>(CONNECTOR_KEYS[0]);
    let runTaken = $state(NOTHING_TAKEN);
    let skillTaken = $state(NOTHING_TAKEN);

    const commonProps: Omit<PathwaysExampleProps, "onTake"> = $derived({
        rowGap,
        colGap,
        orientation,
        firstRowSide,
        renderConnector,
    });

    const examples: ExampleDefs[] = [
        {
            key: "runMap",
            name: EXAMPLE_NAMES.runMap,
            readout: () =>
                `last room: ${runTaken} — paths split and merge on the way to the boss; only the rooms after the one you stand in can be picked; lines between rooms picked are drawn as taken, lines from them to rooms you can pick as available, and focusing a room shows the lines leaving it as available too, until focus leaves the map; drag, scroll or use the buttons to move along the map`,
            component: runMapExample,
            path: `${EXAMPLES_ROOT}/RunMap.svelte`,
        },
        {
            key: "skillWeb",
            name: EXAMPLE_NAMES.skillWeb,
            readout: () =>
                `last taken: ${skillTaken} — where paths merge, a skill marked & opens once every skill before it is taken and one marked or once any of them is — a rule of the page's own, read through PathwaysUtils.getPreviousIds; lines between skills taken are drawn as taken, lines from them to skills that can open as available, and focusing a skill shows the lines leaving it as available too, until focus leaves the board`,
            component: skillWebExample,
            path: `${EXAMPLES_ROOT}/SkillWeb.svelte`,
        },
    ];
</script>

{#snippet renderConnector(defs: PathwaysConnectorDefs)}
    <Markup
        markup={BracketConnectors.SAMPLE_CONNECTORS[connector]({
            defs,
            radius: CONNECTOR_RADIUS,
            width: CONNECTOR_WIDTHS[defs.status],
            ...CONNECTOR_COLORS[defs.status],
        })}
    />
{/snippet}

{#snippet runMapExample()}
    <PageMeasureBox>
        <RunMapExample
            {...commonProps}
            onTake={(taken) => {
                runTaken = taken;
            }}
        />
    </PageMeasureBox>
{/snippet}

{#snippet skillWebExample()}
    <PageMeasureBox>
        <SkillWebExample
            {...commonProps}
            onTake={(taken) => {
                skillTaken = taken;
            }}
        />
    </PageMeasureBox>
{/snippet}

<PagePropsPanel scope={"global"}>
    <PageProp itemKey={"connector"} {...PathwaysKnobs.CONNECTOR_TEXT}>
        <PageSelectField
            value={connector}
            values={CONNECTOR_KEYS}
            ariaLabel={"Connectors"}
            onChange={(next) => {
                connector = next;
            }}
        />
    </PageProp>

    <PageProp itemKey={"orientation"} {...PathwaysKnobs.ORIENTATION_TEXT}>
        <PageSelectField
            value={orientation}
            values={PATHWAYS_ORIENTATIONS}
            ariaLabel={"Orientation"}
            onChange={(next) => {
                orientation = next;
            }}
        />
    </PageProp>

    <PageProp itemKey={"firstRowSide"} {...PathwaysKnobs.FIRST_ROW_SIDE_TEXT}>
        <PageSelectField
            value={firstRowSide}
            values={PATHWAYS_FIRST_ROW_SIDES}
            ariaLabel={"First row side"}
            onChange={(side) => {
                firstRowSide = side;
            }}
        />
    </PageProp>

    <PageProp itemKey={"rowGap"} {...PathwaysKnobs.ROW_GAP_TEXT}>
        <PageNumberField
            value={rowGap}
            min={PathwaysKnobs.MIN_ROW_GAP}
            max={PathwaysKnobs.MAX_ROW_GAP}
            step={PathwaysKnobs.ROW_GAP_STEP}
            ariaLabel={"Row gap in pixels"}
            onInput={(value) => {
                rowGap = value;
            }}
        />
    </PageProp>

    <PageProp itemKey={"colGap"} {...PathwaysKnobs.COL_GAP_TEXT}>
        <PageNumberField
            value={colGap}
            min={PathwaysKnobs.MIN_COL_GAP}
            max={PathwaysKnobs.MAX_COL_GAP}
            step={PathwaysKnobs.COL_GAP_STEP}
            ariaLabel={"Column gap in pixels"}
            onInput={(value) => {
                colGap = value;
            }}
        />
    </PageProp>
</PagePropsPanel>

<PageExamples items={examples} layout={"flow"} />
