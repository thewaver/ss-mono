import { useMemo, useState } from "react";

import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils } from "@thewaver/ss-components-react";
import type { PanZoomController, PanZoomView } from "@thewaver/ss-components-react";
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
import { renderPathwaysNode } from "../PathwaysPageReact.const";

type Props = PathwaysExampleProps;

export const RunMapExample = (props: Props) => {
    const [pickedIds, setPickedIds] = useState<string[]>([]);

    const currentId = pickedIds.at(-1);
    const [controller, setController] = useState<PanZoomController>();

    const nodes = useMemo(() => {
        const nextIds = currentId === undefined ? [] : PathwaysUtils.getNextIds(RUN_MAP_LINKS, currentId);

        return RUN_MAP_NODES.map((node) => ({
            ...node,
            isDisabled: currentId === undefined ? node.cell.row !== RUN_MAP_FIRST_ROW : !nextIds.includes(node.id),
            isSelected: pickedIds.includes(node.id),
        }));
    }, [pickedIds]);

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

    const [view, setView] = useState<PanZoomView>(computeFirstRowView);

    return (
        <div className={styles.stage}>
            <PageMeasureBox>
                <div
                    className={styles.frame}
                    style={{ width: `${RUN_MAP_FRAME_SIZE.width}px`, height: `${RUN_MAP_FRAME_SIZE.height}px` }}
                >
                    <Pathways
                        nodes={nodes}
                        links={RUN_MAP_LINKS}
                        nodeSize={RUN_MAP_NODE_SIZE}
                        view={[view, setView]}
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
                        renderNode={(node, state) => (
                            <>
                                {renderPathwaysNode(node, state)}

                                <span className={styles.hiddenText}>{computeRunMapRouteText(node.id)}</span>
                            </>
                        )}
                    />
                </div>
            </PageMeasureBox>

            <div className={styles.controls}>
                <PagePanZoomControls idPrefix={"runMap"} controller={controller} />

                <Button
                    id={"runMapRestart"}
                    ariaLabel={"Start over"}
                    isDisabled={currentId === undefined}
                    renderContent={(flags) => <PageControlButtonContent flags={flags} glyph={CONTROL_GLYPHS.replay} />}
                    onClick={() => {
                        setPickedIds([]);
                        setView(computeFirstRowView());
                    }}
                />
            </div>
        </div>
    );
};
