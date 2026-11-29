<script lang="ts" generics="T">
    import { untrack } from "svelte";
    import { on } from "svelte/events";

    import {
        NavigatorUtils,
        PATHWAYS_DEFAULTS,
        PanZoomUtils,
        type PathwaysNode,
        PathwaysUtils,
        PathwaysStyles as styles,
    } from "@thewaver/ss-components";

    import { ElementObserverSvelteUtils } from "../../../Abstracts/ElementObserver/ElementObserverSvelte.utils.svelte.js";
    import { PanZoomSvelteUtils } from "../../../Abstracts/PanZoom/PanZoomSvelte.utils.svelte.js";
    import type { PathwaysProps } from "./Pathways.types.js";

    const NOTHING = 0;

    let { view = $bindable(), ...props }: PathwaysProps<T> = $props();

    const boardId = $props.id();
    const nodeRefs = new Map<string, HTMLElement>();

    let lastFocusedId = $state<string>();
    let hasFocus = $state(false);
    let windowRef = $state<HTMLElement>();

    const getWindowSize = ElementObserverSvelteUtils.createBorderBoxSizeObserver(() => windowRef);

    const orientation = $derived(props.orientation ?? PATHWAYS_DEFAULTS.orientation);
    const firstRowSide = $derived(props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide);

    const geometry = $derived(
        PathwaysUtils.computeGeometry(props.nodes, {
            nodeSize: props.nodeSize,
            rowGap: props.rowGap ?? PATHWAYS_DEFAULTS.rowGap,
            colGap: props.colGap ?? PATHWAYS_DEFAULTS.colGap,
            orientation,
            firstRowSide,
        }),
    );

    const boardSize = $derived(geometry.boardSize);

    const isPannable = $derived(props.isPannable ?? PATHWAYS_DEFAULTS.isPannable);
    const isZoomable = $derived(props.isZoomable ?? PATHWAYS_DEFAULTS.isZoomable);

    const panZoom = PanZoomSvelteUtils.create({
        getSource: () =>
            view === undefined
                ? undefined
                : [
                      () => view!,
                      (next) => {
                          view = next;
                      },
                  ],
        getWindowRef: () => windowRef,
        getSize: getWindowSize,
        getRange: () => PathwaysUtils.computeWholeView(geometry),
        getMinWidth: () => getWindowSize().width / (props.maxScale ?? PATHWAYS_DEFAULTS.maxScale),
        getDurationMs: () => props.transitionDurationMs ?? PATHWAYS_DEFAULTS.transitionDurationMs,
        getIsPannable: () => isPannable,
        getIsZoomable: () => isZoomable,
    });

    $effect(() => {
        untrack(() => props.onMount?.(panZoom.controller));
    });

    const boardTransform = $derived.by(() => {
        if (!panZoom.getIsActive()) return undefined;

        const shownView = panZoom.getShownView();
        const scale = PanZoomUtils.computeScale(shownView, getWindowSize().width);

        return `scale(${scale}) translate(${-shownView.x.start}px, ${-shownView.y.start}px)`;
    });

    const focusedId = $derived(hasFocus ? lastFocusedId : undefined);

    const availableNodeIds = $derived(PathwaysUtils.computeAvailableNodeIds(props.nodes, props.links, focusedId));

    const connectors = $derived(PathwaysUtils.computeConnectors(props.nodes, props.links, geometry, boardId, focusedId));

    const nodeById = $derived(new Map(props.nodes.map((node) => [node.id, node])));

    const sortedNodes = $derived([...props.nodes].sort(PathwaysUtils.compareByCell));

    const stops = $derived(sortedNodes.filter((node) => !node.isDisabled));
    const rovingId = $derived(PathwaysUtils.resolveRovingId(stops, lastFocusedId));

    const findNodeId = (eventTarget: EventTarget | null) =>
        [...nodeRefs.entries()].find(([, element]) => element === eventTarget)?.[0];

    const getIsNode = (eventTarget: EventTarget | null) => findNodeId(eventTarget) !== undefined;

    const revealNode = (node: PathwaysNode<T>) => {
        if (!panZoom.getIsActive()) return;

        const inset = PathwaysUtils.computeInset(geometry, node.cell);

        panZoom.controller.showArea({
            x: { start: inset.left, end: inset.left + props.nodeSize.width },
            y: { start: inset.top, end: inset.top + props.nodeSize.height },
        });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        const from = nodeById.get(findNodeId(e.target) ?? "");

        if (from === undefined || NavigatorUtils.getHasCommandModifier(e)) return;

        if (NavigatorUtils.getIsActivationKey(e.key)) {
            e.preventDefault();

            if (!from.isDisabled) props.onActivate?.(from);

            return;
        }

        const step = PathwaysUtils.getKeyStep(e.key, orientation, firstRowSide);

        if (step === undefined) return;

        const next = PathwaysUtils.computeStepId(step, from.id, PathwaysUtils.getStepStops(stops, from));

        if (next === undefined) return;

        e.preventDefault();
        lastFocusedId = next;
        nodeRefs.get(next)?.focus({ preventScroll: panZoom.getIsActive() });
    };

    const attachNode = (id: string) => (element: HTMLElement) => {
        nodeRefs.set(id, element);

        return () => {
            if (nodeRefs.get(id) === element) nodeRefs.delete(id);
        };
    };
</script>

{#snippet board()}
    <div
        class={styles.pathwaysRoot}
        style:width={`${boardSize.width}px`}
        style:height={`${boardSize.height}px`}
        style:transform={boardTransform}
        onkeydown={handleKeyDown}
    >
        <svg
            class={styles.pathwaysConnectors}
            viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
            aria-hidden="true"
        >
            {#each connectors as defs (defs.id)}
                {@render props.renderConnector?.(defs)}
            {/each}
        </svg>

        <ul class={styles.pathwaysList} aria-label={props.ariaLabel}>
            {#each sortedNodes as node (node.id)}
                {@const isNodeDisabled = node.isDisabled ?? false}
                {@const inset = PathwaysUtils.computeInset(geometry, node.cell)}
                <li
                    class={styles.pathwaysItem}
                    style:left={`${inset.left}px`}
                    style:top={`${inset.top}px`}
                    style:width={`${props.nodeSize.width}px`}
                    style:height={`${props.nodeSize.height}px`}
                >
                    <div
                        {@attach attachNode(node.id)}
                        {@attach (element) =>
                            on(element, "click", () => {
                                if (isNodeDisabled) return;

                                lastFocusedId = node.id;
                                props.onActivate?.(node);
                            })}
                        class={styles.pathwaysNode}
                        role="button"
                        tabindex={node.id === rovingId ? 0 : -1}
                        aria-disabled={isNodeDisabled || undefined}
                        onfocus={() => {
                            lastFocusedId = node.id;
                            hasFocus = true;
                            revealNode(node);
                        }}
                        onmousedown={(e) => {
                            if (isNodeDisabled) e.preventDefault();
                        }}
                        onblur={(e) => {
                            if (getIsNode(e.relatedTarget)) return;

                            hasFocus = false;
                        }}
                    >
                        {@render props.renderNode(node, {
                            isFocused: focusedId === node.id,
                            isAvailable: availableNodeIds.has(node.id),
                        })}
                    </div>
                </li>
            {/each}
        </ul>
    </div>
{/snippet}

{#if panZoom.getIsActive()}
    <div
        bind:this={windowRef}
        {@attach (element) => on(element, "pointerdown", (e) => panZoom.gestures.press(e))}
        {@attach (element) => on(element, "pointermove", (e) => panZoom.gestures.move(e, e.currentTarget))}
        {@attach (element) => on(element, "pointerup", (e) => panZoom.gestures.release(e, e.currentTarget))}
        {@attach (element) => on(element, "pointercancel", (e) => panZoom.gestures.release(e, e.currentTarget))}
        {@attach (element) => on(element, "wheel", (e) => panZoom.gestures.wheel(e), { passive: false })}
        class={styles.pathwaysWindow}
        style:touch-action={isPannable || isZoomable ? "none" : undefined}
        style:user-select={isPannable ? "none" : undefined}
        onscroll={(e) => {
            e.currentTarget.scrollLeft = NOTHING;
            e.currentTarget.scrollTop = NOTHING;
        }}
    >
        {@render board()}
    </div>
{:else}
    {@render board()}
{/if}
