import { useMemo, useState } from "react";

import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils } from "@thewaver/ss-components-react";
import type { PathwaysNode } from "@thewaver/ss-components-react";
import {
    SKILL_NEEDS_BADGES,
    SKILL_WEB_LABEL,
    SKILL_WEB_LINKS,
    SKILL_WEB_NEEDS,
    SKILL_WEB_NODES,
    SKILL_WEB_NODE_SIZE,
    computeNeedsEdge,
    computeSkillNeedsText,
} from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/PathwaysPage/PathwaysPage.css";
import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

import { PageControlButtonContent } from "../../../StyledComponents/ControlButtonContent/ControlButtonContent";
import type { PathwaysExampleProps } from "../PathwaysPage.types";
import { renderPathwaysNode } from "../PathwaysPageReact.const";

type Props = PathwaysExampleProps;

export const SkillWebExample = (props: Props) => {
    const [takenIds, setTakenIds] = useState<string[]>([]);

    const nodes = useMemo(() => {
        const getIsOpen = (node: PathwaysNode<string>) => {
            const previousIds = PathwaysUtils.getPreviousIds(SKILL_WEB_LINKS, node.id);
            const getIsTaken = (id: string) => takenIds.includes(id);

            if (previousIds.length === 0) return true;

            return SKILL_WEB_NEEDS[node.id] === "any" ? previousIds.some(getIsTaken) : previousIds.every(getIsTaken);
        };

        return SKILL_WEB_NODES.map((node) => ({
            ...node,
            isDisabled: takenIds.includes(node.id) || !getIsOpen(node),
            isSelected: takenIds.includes(node.id),
        }));
    }, [takenIds]);

    const needsEdge = computeNeedsEdge(
        props.orientation ?? PATHWAYS_DEFAULTS.orientation,
        props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide,
    );

    return (
        <div className={styles.stage}>
            <div className={styles.board}>
                <Pathways
                    nodes={nodes}
                    links={SKILL_WEB_LINKS}
                    nodeSize={SKILL_WEB_NODE_SIZE}
                    rowGap={props.rowGap}
                    colGap={props.colGap}
                    orientation={props.orientation}
                    firstRowSide={props.firstRowSide}
                    ariaLabel={SKILL_WEB_LABEL}
                    onActivate={(node) => {
                        setTakenIds((taken) => [...taken, node.id]);
                        props.onTake(node.value);
                    }}
                    renderConnector={props.renderConnector}
                    renderNode={(node, state) => {
                        const needs = SKILL_WEB_NEEDS[node.id];

                        return (
                            <>
                                {renderPathwaysNode(node, state)}

                                {needs !== undefined && (
                                    <>
                                        <span
                                            className={`${styles.needsBadge} ${styles.needsBadgeEdge[needsEdge]}`}
                                            aria-hidden="true"
                                        >
                                            {SKILL_NEEDS_BADGES[needs]}
                                        </span>
                                    </>
                                )}

                                <span className={styles.hiddenText}>{computeSkillNeedsText(node.id)}</span>
                            </>
                        );
                    }}
                />
            </div>

            <div className={styles.controls}>
                <Button
                    id={"skillWebRestart"}
                    ariaLabel={"Start over"}
                    isDisabled={takenIds.length === 0}
                    renderContent={(flags) => <PageControlButtonContent flags={flags} glyph={CONTROL_GLYPHS.replay} />}
                    onClick={() => {
                        setTakenIds([]);
                    }}
                />
            </div>
        </div>
    );
};
