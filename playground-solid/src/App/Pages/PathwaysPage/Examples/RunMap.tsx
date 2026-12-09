import { createMemo, createSignal, untrack } from "solid-js";

import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils, access } from "@thewaver/ss-components-solid";
import type { PanZoomController, PanZoomView } from "@thewaver/ss-components-solid";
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

import { PageMeasureBox } from "../../../PageComponents/MeasureBox/MeasureBox";
import { PagePanZoomControls } from "../../../PageComponents/PanZoomControls/PanZoomControls";
import { PageControlButtonContent } from "../../../StyledComponents/ControlButtonContent/ControlButtonContent";
import type { PathwaysExampleProps } from "../PathwaysPage.types";
import { renderPathwaysNode } from "../PathwaysPageSolid.const";

type Props = PathwaysExampleProps;

export const RunMapExample = (props: Props) => {
    const [getPickedIds, setPickedIds] = createSignal<string[]>([]);
    const [getController, setController] = createSignal<PanZoomController>();

    const getCurrentId = () => getPickedIds().at(-1);

    const getNodes = createMemo(() => {
        const currentId = getCurrentId();
        const nextIds = currentId === undefined ? [] : PathwaysUtils.getNextIds(RUN_MAP_LINKS, currentId);

        return RUN_MAP_NODES.map((node) => ({
            ...node,
            isDisabled: currentId === undefined ? node.cell.row !== RUN_MAP_FIRST_ROW : !nextIds.includes(node.id),
            isSelected: getPickedIds().includes(node.id),
        }));
    });

    const getGeometry = () =>
        PathwaysUtils.computeGeometry(RUN_MAP_NODES, {
            nodeSize: RUN_MAP_NODE_SIZE,
            rowGap: access(props.rowGap) ?? PATHWAYS_DEFAULTS.rowGap,
            colGap: access(props.colGap) ?? PATHWAYS_DEFAULTS.colGap,
            orientation: access(props.orientation) ?? PATHWAYS_DEFAULTS.orientation,
            firstRowSide: access(props.firstRowSide) ?? PATHWAYS_DEFAULTS.firstRowSide,
        });

    const computeFirstRowView = (): PanZoomView => {
        const geometry = getGeometry();
        const start = PathwaysUtils.getRowStart(geometry, RUN_MAP_FIRST_ROW);
        const along = { start, end: start + geometry.rowExtent };
        const whole = PathwaysUtils.computeWholeView(geometry);

        return geometry.isHorizontal ? { x: along, y: whole.y } : { x: whole.x, y: along };
    };

    const viewSignal = createSignal<PanZoomView>(untrack(computeFirstRowView));

    return (
        <div class={styles.stage}>
            <PageMeasureBox>
                <div
                    class={styles.frame}
                    style={{ width: `${RUN_MAP_FRAME_SIZE.width}px`, height: `${RUN_MAP_FRAME_SIZE.height}px` }}
                >
                    <Pathways
                        nodes={getNodes}
                        links={RUN_MAP_LINKS}
                        nodeSize={RUN_MAP_NODE_SIZE}
                        view={viewSignal}
                        rowGap={props.rowGap}
                        colGap={props.colGap}
                        orientation={props.orientation}
                        firstRowSide={props.firstRowSide}
                        ariaLabel={RUN_MAP_LABEL}
                        onActivate={(node) => {
                            setPickedIds((picked) => [...picked, node.id]);
                            props.onTake(node.value);
                        }}
                        onMount={setController}
                        renderConnector={props.renderConnector}
                        renderNode={(getNode, getState) => (
                            <>
                                {renderPathwaysNode(getNode, getState)}

                                <span class={styles.hiddenText}>{computeRunMapRouteText(getNode().id)}</span>
                            </>
                        )}
                    />
                </div>
            </PageMeasureBox>

            <div class={styles.controls}>
                <PagePanZoomControls idPrefix={"runMap"} controller={getController} />

                <Button
                    id={"runMapRestart"}
                    ariaLabel={"Start over"}
                    isDisabled={() => getCurrentId() === undefined}
                    renderContent={(getFlags) => (
                        <PageControlButtonContent flags={getFlags} glyph={CONTROL_GLYPHS.replay} />
                    )}
                    onClick={() => {
                        setPickedIds([]);
                        viewSignal[1](computeFirstRowView());
                    }}
                />
            </div>
        </div>
    );
};
