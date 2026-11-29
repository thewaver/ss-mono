import { Show, createMemo, createSignal } from "solid-js";

import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils, access } from "@thewaver/ss-components-solid";
import type { PathwaysNode } from "@thewaver/ss-components-solid";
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

import { PageControlButtonContent } from "../../../StyledComponents/ControlButtonContent/ControlButtonContent";
import type { PathwaysExampleProps } from "../PathwaysPage.types";
import { renderPathwaysNode } from "../PathwaysPageSolid.const";

type Props = PathwaysExampleProps;

export const SkillWebExample = (props: Props) => {
    const [getTakenIds, setTakenIds] = createSignal<string[]>([]);

    const getIsOpen = (node: PathwaysNode<string>) => {
        const previousIds = PathwaysUtils.getPreviousIds(SKILL_WEB_LINKS, node.id);
        const getIsTaken = (id: string) => getTakenIds().includes(id);

        if (previousIds.length === 0) return true;

        return SKILL_WEB_NEEDS[node.id] === "any" ? previousIds.some(getIsTaken) : previousIds.every(getIsTaken);
    };

    const getNodes = createMemo(() =>
        SKILL_WEB_NODES.map((node) => ({
            ...node,
            isDisabled: getTakenIds().includes(node.id) || !getIsOpen(node),
            isSelected: getTakenIds().includes(node.id),
        })),
    );

    const getNeedsEdge = () =>
        computeNeedsEdge(
            access(props.orientation) ?? PATHWAYS_DEFAULTS.orientation,
            access(props.firstRowSide) ?? PATHWAYS_DEFAULTS.firstRowSide,
        );

    return (
        <div class={styles.stage}>
            <div class={styles.board}>
                <Pathways
                    nodes={getNodes}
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
                    renderNode={(getNode, getState) => (
                        <>
                            {renderPathwaysNode(getNode, getState)}

                            <Show when={SKILL_WEB_NEEDS[getNode().id]}>
                                {(getNeeds) => (
                                    <>
                                        <span
                                            class={`${styles.needsBadge} ${styles.needsBadgeEdge[getNeedsEdge()]}`}
                                            aria-hidden="true"
                                        >
                                            {SKILL_NEEDS_BADGES[getNeeds()]}
                                        </span>

                                        <span class={styles.hiddenText}>{SKILL_NEEDS_NAMES[getNeeds()]}</span>
                                    </>
                                )}
                            </Show>
                        </>
                    )}
                />
            </div>

            <div class={styles.controls}>
                <Button
                    id={"skillWebRestart"}
                    ariaLabel={"Start over"}
                    isDisabled={() => getTakenIds().length === 0}
                    renderContent={(getFlags) => (
                        <PageControlButtonContent flags={getFlags} glyph={CONTROL_GLYPHS.replay} />
                    )}
                    onClick={() => {
                        setTakenIds([]);
                    }}
                />
            </div>
        </div>
    );
};
