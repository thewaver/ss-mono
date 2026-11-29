import { Fragment, type SlotsType, computed, defineComponent, shallowRef, useId } from "vue";

import {
    NavigatorUtils,
    PATHWAYS_DEFAULTS,
    PanZoomUtils,
    type PathwaysNode,
    PathwaysStyles,
    PathwaysUtils,
} from "@thewaver/ss-components";
import { PathwaysConst } from "@thewaver/ss-components/internal";

import { ElementObserverVueUtils } from "../../../Abstracts/ElementObserver/ElementObserverVue.utils";
import { PanZoomVueUtils } from "../../../Abstracts/PanZoom/PanZoomVue.utils";
import { watchAfterRender } from "../../../Utils/effectUtils";
import { callSlot, declareProps, useTwoWay } from "../../../Utils/propUtils";
import { toElement } from "../../../Utils/refUtils";
import type { SlotsContext } from "../../../Utils/typeUtils";
import type { PathwaysProps, PathwaysSlots } from "./Pathways.types";

export const Pathways = defineComponent(
    <T,>(props: PathwaysProps<T>, { slots }: SlotsContext<PathwaysSlots<T>>) => {
        const boardId = useId();
        const nodeRefs = new Map<string, HTMLElement>();

        const lastFocusedId = shallowRef<string>();
        const hasFocus = shallowRef(false);
        const windowRef = shallowRef<HTMLElement>();

        const windowSize = ElementObserverVueUtils.useBorderBoxSize(windowRef);

        const getOrientation = () => props.orientation ?? PATHWAYS_DEFAULTS.orientation;
        const getFirstRowSide = () => props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide;
        const getIsPannable = () => props.isPannable ?? PATHWAYS_DEFAULTS.isPannable;
        const getIsZoomable = () => props.isZoomable ?? PATHWAYS_DEFAULTS.isZoomable;

        const geometry = computed(() =>
            PathwaysUtils.computeGeometry(props.nodes, {
                nodeSize: props.nodeSize,
                rowGap: props.rowGap ?? PATHWAYS_DEFAULTS.rowGap,
                colGap: props.colGap ?? PATHWAYS_DEFAULTS.colGap,
                orientation: getOrientation(),
                firstRowSide: getFirstRowSide(),
            }),
        );

        const panZoom = PanZoomVueUtils.use({
            view: useTwoWay(props, "view"),
            windowRef: () => windowRef.value,
            size: windowSize,
            range: () => PathwaysUtils.computeWholeView(geometry.value),
            minWidth: () => windowSize.value.width / (props.maxScale ?? PATHWAYS_DEFAULTS.maxScale),
            durationMs: () => props.transitionDurationMs ?? PATHWAYS_DEFAULTS.transitionDurationMs,
            isPannable: getIsPannable,
            isZoomable: getIsZoomable,
        });

        watchAfterRender([], () => {
            props.onMount?.(panZoom.controller);
        });

        const focusedId = computed(() => (hasFocus.value ? lastFocusedId.value : undefined));

        const availableNodeIds = computed(() =>
            PathwaysUtils.computeAvailableNodeIds(props.nodes, props.links, focusedId.value),
        );

        const boardTransform = computed(() => {
            if (!panZoom.isActive.value) return undefined;

            const view = panZoom.shownView.value;
            const scale = PanZoomUtils.computeScale(view, windowSize.value.width);

            return `scale(${scale}) translate(${-view.x.start}px, ${-view.y.start}px)`;
        });

        const nodeById = computed(() => new Map(props.nodes.map((node) => [node.id, node])));

        const sortedNodes = computed(() => [...props.nodes].sort(PathwaysUtils.compareByCell));

        const stops = computed(() => sortedNodes.value.filter((node) => !node.isDisabled));

        const rovingId = computed(() => PathwaysUtils.resolveRovingId(stops.value, lastFocusedId.value));

        const findNodeId = (eventTarget: EventTarget | null) =>
            [...nodeRefs.entries()].find(([, element]) => element === eventTarget)?.[0];

        const getIsNode = (eventTarget: EventTarget | null) => findNodeId(eventTarget) !== undefined;

        const revealNode = (node: PathwaysNode<T>) => {
            if (!panZoom.isActive.value) return;

            const inset = PathwaysUtils.computeInset(geometry.value, node.cell);

            panZoom.controller.showArea({
                x: { start: inset.left, end: inset.left + props.nodeSize.width },
                y: { start: inset.top, end: inset.top + props.nodeSize.height },
            });
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const from = nodeById.value.get(findNodeId(e.target) ?? "");

            if (from === undefined || NavigatorUtils.getHasCommandModifier(e)) return;

            if (NavigatorUtils.getIsActivationKey(e.key)) {
                e.preventDefault();

                if (!from.isDisabled) props.onActivate?.(from);

                return;
            }

            const step = PathwaysUtils.getKeyStep(e.key, getOrientation(), getFirstRowSide());

            if (step === undefined) return;

            const next = PathwaysUtils.computeStepId(step, from.id, PathwaysUtils.getStepStops(stops.value, from));

            if (next === undefined) return;

            e.preventDefault();
            lastFocusedId.value = next;
            nodeRefs.get(next)?.focus({ preventScroll: panZoom.isActive.value });
        };

        return () => {
            const boardGeometry = geometry.value;
            const boardSize = boardGeometry.boardSize;
            const connectors = PathwaysUtils.computeConnectors(
                props.nodes,
                props.links,
                boardGeometry,
                boardId,
                focusedId.value,
            );

            const board = (
                <div
                    class={PathwaysStyles.pathwaysRoot}
                    style={{
                        width: `${boardSize.width}px`,
                        height: `${boardSize.height}px`,
                        transform: boardTransform.value,
                    }}
                    onKeydown={handleKeyDown}
                >
                    <svg
                        class={PathwaysStyles.pathwaysConnectors}
                        viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
                        aria-hidden="true"
                    >
                        {connectors.map((defs) => (
                            <Fragment key={defs.id}>{callSlot(slots.renderConnector, defs)}</Fragment>
                        ))}
                    </svg>

                    <ul class={PathwaysStyles.pathwaysList} aria-label={props.ariaLabel}>
                        {sortedNodes.value.map((node) => {
                            const isNodeDisabled = node.isDisabled ?? false;
                            const inset = PathwaysUtils.computeInset(boardGeometry, node.cell);

                            return (
                                <li
                                    key={node.id}
                                    class={PathwaysStyles.pathwaysItem}
                                    style={{
                                        left: `${inset.left}px`,
                                        top: `${inset.top}px`,
                                        width: `${props.nodeSize.width}px`,
                                        height: `${props.nodeSize.height}px`,
                                    }}
                                >
                                    <div
                                        ref={(target) => {
                                            const element = toElement(target);

                                            if (element) nodeRefs.set(node.id, element);
                                            else nodeRefs.delete(node.id);
                                        }}
                                        class={PathwaysStyles.pathwaysNode}
                                        role="button"
                                        tabindex={node.id === rovingId.value ? 0 : -1}
                                        aria-disabled={isNodeDisabled || undefined}
                                        onFocus={() => {
                                            lastFocusedId.value = node.id;
                                            hasFocus.value = true;
                                            revealNode(node);
                                        }}
                                        onMousedown={(e: MouseEvent) => {
                                            if (isNodeDisabled) e.preventDefault();
                                        }}
                                        onBlur={(e: FocusEvent) => {
                                            if (getIsNode(e.relatedTarget)) return;

                                            hasFocus.value = false;
                                        }}
                                        onClick={() => {
                                            if (isNodeDisabled) return;

                                            lastFocusedId.value = node.id;
                                            props.onActivate?.(node);
                                        }}
                                    >
                                        {callSlot(slots.renderNode, {
                                            node,
                                            state: {
                                                isFocused: focusedId.value === node.id,
                                                isAvailable: availableNodeIds.value.has(node.id),
                                            },
                                        })}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            );

            if (!panZoom.isActive.value) return board;

            return (
                <div
                    ref={windowRef}
                    class={PathwaysStyles.pathwaysWindow}
                    style={{
                        touchAction: getIsPannable() || getIsZoomable() ? "none" : undefined,
                        userSelect: getIsPannable() ? "none" : undefined,
                    }}
                    onPointerdown={(e: PointerEvent) => panZoom.gestures.press(e)}
                    onPointermove={(e: PointerEvent) => panZoom.gestures.move(e, e.currentTarget as HTMLElement)}
                    onPointerup={(e: PointerEvent) => panZoom.gestures.release(e, e.currentTarget as HTMLElement)}
                    onPointercancel={(e: PointerEvent) => panZoom.gestures.release(e, e.currentTarget as HTMLElement)}
                    onWheel={(e: WheelEvent) => panZoom.gestures.wheel(e)}
                    onScroll={(e: Event) => {
                        const element = e.currentTarget as HTMLElement;

                        element.scrollLeft = PathwaysConst.NOTHING;
                        element.scrollTop = PathwaysConst.NOTHING;
                    }}
                >
                    {board}
                </div>
            );
        };
    },
    {
        name: "Pathways",
        slots: Object as SlotsType<PathwaysSlots<any>>,
        props: declareProps<PathwaysProps<unknown>>({
            "nodeSize": null,
            "rowGap": null,
            "colGap": null,
            "orientation": null,
            "firstRowSide": null,
            "ariaLabel": null,
            "transitionDurationMs": null,
            "isPannable": Boolean,
            "isZoomable": Boolean,
            "maxScale": null,
            "nodes": null,
            "links": null,
            "onActivate": null,
            "view": null,
            "onUpdate:view": null,
            "onMount": null,
        }),
    },
);
