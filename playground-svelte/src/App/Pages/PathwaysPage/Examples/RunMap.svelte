<script lang="ts">
    import { untrack } from "svelte";

    import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils } from "@thewaver/ss-components-svelte";
    import type { PanZoomController, PanZoomView } from "@thewaver/ss-components-svelte";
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

    import PageMeasureBox from "../../../PageComponents/MeasureBox/MeasureBox.svelte";
    import PagePanZoomControls from "../../../PageComponents/PanZoomControls/PanZoomControls.svelte";
    import PageControlButtonContent from "../../../StyledComponents/ControlButtonContent/ControlButtonContent.svelte";
    import PagePathwaysNode from "../PagePathwaysNode.svelte";
    import type { PathwaysExampleProps } from "../PathwaysPage.types";

    type Props = PathwaysExampleProps;

    let props: Props = $props();

    let pickedIds = $state.raw<string[]>([]);

    const currentId = $derived(pickedIds.at(-1));
    let controller = $state.raw<PanZoomController>();

    const nodes = $derived.by(() => {
        const nextIds = currentId === undefined ? [] : PathwaysUtils.getNextIds(RUN_MAP_LINKS, currentId);

        return RUN_MAP_NODES.map((node) => ({
            ...node,
            isDisabled: currentId === undefined ? node.cell.row !== RUN_MAP_FIRST_ROW : !nextIds.includes(node.id),
            isSelected: pickedIds.includes(node.id),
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

    let view = $state.raw<PanZoomView>(untrack(computeFirstRowView));
</script>

<div class={styles.stage}>
    <PageMeasureBox>
        <div
            class={styles.frame}
            style:width={`${RUN_MAP_FRAME_SIZE.width}px`}
            style:height={`${RUN_MAP_FRAME_SIZE.height}px`}
        >
            <Pathways
                {nodes}
                links={RUN_MAP_LINKS}
                nodeSize={RUN_MAP_NODE_SIZE}
                bind:view
                rowGap={props.rowGap}
                colGap={props.colGap}
                orientation={props.orientation}
                firstRowSide={props.firstRowSide}
                ariaLabel={RUN_MAP_LABEL}
                onActivate={(node) => {
                    pickedIds = [...pickedIds, node.id];
                    props.onTake(node.value);
                }}
                onMount={(next) => {
                    controller = next;
                }}
            >
                {#snippet renderConnector(defs)}
                    {@render props.renderConnector(defs)}
                {/snippet}

                {#snippet renderNode(node, state)}
                    <PagePathwaysNode {node} {state} />

                    <span class={styles.hiddenText}>{computeRunMapRouteText(node.id)}</span>
                {/snippet}
            </Pathways>
        </div>
    </PageMeasureBox>

    <div class={styles.controls}>
        <PagePanZoomControls idPrefix={"runMap"} {controller} />

        <Button
            id={"runMapRestart"}
            ariaLabel={"Start over"}
            isDisabled={currentId === undefined}
            onClick={() => {
                pickedIds = [];
                view = computeFirstRowView();
            }}
        >
            {#snippet renderContent(flags)}
                <PageControlButtonContent {flags} glyph={CONTROL_GLYPHS.replay} />
            {/snippet}
        </Button>
    </div>
</div>
