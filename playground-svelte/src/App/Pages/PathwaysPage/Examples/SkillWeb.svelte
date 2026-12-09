<script lang="ts">
    import { Button, PATHWAYS_DEFAULTS, Pathways, PathwaysUtils } from "@thewaver/ss-components-svelte";
    import type { PathwaysNode } from "@thewaver/ss-components-svelte";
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

    import PageControlButtonContent from "../../../StyledComponents/ControlButtonContent/ControlButtonContent.svelte";
    import PagePathwaysNode from "../PagePathwaysNode.svelte";
    import type { PathwaysExampleProps } from "../PathwaysPage.types";

    type Props = PathwaysExampleProps;

    let props: Props = $props();

    let takenIds = $state.raw<string[]>([]);

    const getIsOpen = (node: PathwaysNode<string>) => {
        const previousIds = PathwaysUtils.getPreviousIds(SKILL_WEB_LINKS, node.id);
        const getIsTaken = (id: string) => takenIds.includes(id);

        if (previousIds.length === 0) return true;

        return SKILL_WEB_NEEDS[node.id] === "any" ? previousIds.some(getIsTaken) : previousIds.every(getIsTaken);
    };

    const nodes = $derived(
        SKILL_WEB_NODES.map((node) => ({
            ...node,
            isDisabled: takenIds.includes(node.id) || !getIsOpen(node),
            isSelected: takenIds.includes(node.id),
        })),
    );

    const needsEdge = $derived(
        computeNeedsEdge(
            props.orientation ?? PATHWAYS_DEFAULTS.orientation,
            props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide,
        ),
    );
</script>

<div class={styles.stage}>
    <div class={styles.board}>
        <Pathways
            {nodes}
            links={SKILL_WEB_LINKS}
            nodeSize={SKILL_WEB_NODE_SIZE}
            rowGap={props.rowGap}
            colGap={props.colGap}
            orientation={props.orientation}
            firstRowSide={props.firstRowSide}
            ariaLabel={SKILL_WEB_LABEL}
            onActivate={(node) => {
                takenIds = [...takenIds, node.id];
                props.onTake(node.value);
            }}
        >
            {#snippet renderConnector(defs)}
                {@render props.renderConnector(defs)}
            {/snippet}

            {#snippet renderNode(node, state)}
                {@const needs = SKILL_WEB_NEEDS[node.id]}
                <PagePathwaysNode {node} {state} />

                {#if needs !== undefined}
                    <span class={[styles.needsBadge, styles.needsBadgeEdge[needsEdge]]} aria-hidden="true">
                        {SKILL_NEEDS_BADGES[needs]}
                    </span>
                {/if}

                <span class={styles.hiddenText}>{computeSkillNeedsText(node.id)}</span>
            {/snippet}
        </Pathways>
    </div>

    <div class={styles.controls}>
        <Button
            id={"skillWebRestart"}
            ariaLabel={"Start over"}
            isDisabled={takenIds.length === 0}
            onClick={() => {
                takenIds = [];
            }}
        >
            {#snippet renderContent(flags)}
                <PageControlButtonContent {flags} glyph={CONTROL_GLYPHS.replay} />
            {/snippet}
        </Button>
    </div>
</div>
