import { Fragment, type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";

import {
    NavigatorUtils,
    PATHWAYS_DEFAULTS,
    PanZoomUtils,
    type PathwaysNode,
    PathwaysUtils,
    PathwaysStyles as styles,
} from "@thewaver/ss-components";
import { PathwaysConst } from "@thewaver/ss-components/internal";

import { ElementObserverReactUtils } from "../../../Abstracts/ElementObserver/ElementObserverReact.utils";
import { PanZoomReactUtils } from "../../../Abstracts/PanZoom/PanZoomReact.utils";
import { useElement } from "../../../Utils/refUtils";
import type { PathwaysProps } from "./Pathways.types";

export const Pathways = <T,>(props: PathwaysProps<T>) => {
    const boardId = useId();
    const nodeRefs = useRef(new Map<string, HTMLElement>());
    const windowRef = useRef<HTMLDivElement | null>(null);
    const isStepping = useRef(false);

    const [lastFocusedId, setLastFocusedId] = useState<string>();
    const [hasFocus, setHasFocus] = useState(false);

    const windowSize = ElementObserverReactUtils.useBorderBoxSize(windowRef);
    const windowElement = useElement(windowRef);

    const orientation = props.orientation ?? PATHWAYS_DEFAULTS.orientation;
    const firstRowSide = props.firstRowSide ?? PATHWAYS_DEFAULTS.firstRowSide;
    const nodeWidth = props.nodeSize.width;
    const nodeHeight = props.nodeSize.height;
    const rowGap = props.rowGap ?? PATHWAYS_DEFAULTS.rowGap;
    const colGap = props.colGap ?? PATHWAYS_DEFAULTS.colGap;
    const isPannable = props.isPannable ?? PATHWAYS_DEFAULTS.isPannable;
    const isZoomable = props.isZoomable ?? PATHWAYS_DEFAULTS.isZoomable;

    const geometry = useMemo(
        () =>
            PathwaysUtils.computeGeometry(props.nodes, {
                nodeSize: { width: nodeWidth, height: nodeHeight },
                rowGap,
                colGap,
                orientation,
                firstRowSide,
            }),
        [props.nodes, nodeWidth, nodeHeight, rowGap, colGap, orientation, firstRowSide],
    );

    const boardSize = geometry.boardSize;

    const panZoom = PanZoomReactUtils.usePanZoom({
        source: props.view,
        windowRef,
        size: windowSize,
        range: PathwaysUtils.computeWholeView(geometry),
        minWidth: windowSize.width / (props.maxScale ?? PATHWAYS_DEFAULTS.maxScale),
        durationMs: props.transitionDurationMs ?? PATHWAYS_DEFAULTS.transitionDurationMs,
        isPannable,
        isZoomable,
    });

    useEffect(() => {
        props.onMount?.(panZoom.controller);
    }, [panZoom.controller]);

    const boardTransform = (() => {
        if (!panZoom.isActive) return undefined;

        const scale = PanZoomUtils.computeScale(panZoom.shownView, windowSize.width);

        return `scale(${scale}) translate(${-panZoom.shownView.x.start}px, ${-panZoom.shownView.y.start}px)`;
    })();

    const focusedId = hasFocus ? lastFocusedId : undefined;

    const availableNodeIds = useMemo(
        () => PathwaysUtils.computeAvailableNodeIds(props.nodes, props.links, focusedId),
        [props.nodes, props.links, focusedId],
    );

    const connectors = PathwaysUtils.computeConnectors(props.nodes, props.links, geometry, boardId, focusedId);

    const nodeById = useMemo(() => new Map(props.nodes.map((node) => [node.id, node])), [props.nodes]);

    const sortedNodes = useMemo(() => [...props.nodes].sort(PathwaysUtils.compareByCell), [props.nodes]);

    const stops = sortedNodes.filter((node) => !node.isDisabled);
    const rovingId = PathwaysUtils.resolveRovingId(stops, lastFocusedId);

    const findNodeId = (eventTarget: EventTarget | null) =>
        [...nodeRefs.current.entries()].find(([, element]) => element === eventTarget)?.[0];

    const getIsNode = (eventTarget: EventTarget | null) => findNodeId(eventTarget) !== undefined;

    const revealNode = (node: PathwaysNode<T>) => {
        if (!panZoom.isActive) return;

        const inset = PathwaysUtils.computeInset(geometry, node.cell);

        panZoom.controller.showArea({
            x: { start: inset.left, end: inset.left + nodeWidth },
            y: { start: inset.top, end: inset.top + nodeHeight },
        });
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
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
        isStepping.current = true;
        flushSync(() => setLastFocusedId(next));
        nodeRefs.current.get(next)?.focus({ preventScroll: panZoom.isActive });
        isStepping.current = false;
    };

    useEffect(() => {
        if (!windowElement) return;

        const handleWheel = (e: WheelEvent) => panZoom.gestures.wheel(e);

        windowElement.addEventListener("wheel", handleWheel, { passive: false });

        return () => windowElement.removeEventListener("wheel", handleWheel);
    }, [windowElement, panZoom.gestures]);

    const board = (
        <div
            className={styles.pathwaysRoot}
            style={{ width: `${boardSize.width}px`, height: `${boardSize.height}px`, transform: boardTransform }}
            onKeyDown={handleKeyDown}
        >
            <svg
                className={styles.pathwaysConnectors}
                viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
                aria-hidden="true"
            >
                {connectors.map((defs, index) => (
                    <Fragment key={index}>{props.renderConnector?.(defs)}</Fragment>
                ))}
            </svg>

            <ul className={styles.pathwaysList} aria-label={props.ariaLabel}>
                {sortedNodes.map((node) => {
                    const isNodeDisabled = node.isDisabled ?? false;
                    const inset = PathwaysUtils.computeInset(geometry, node.cell);

                    return (
                        <li
                            key={node.id}
                            className={styles.pathwaysItem}
                            style={{
                                left: `${inset.left}px`,
                                top: `${inset.top}px`,
                                width: `${nodeWidth}px`,
                                height: `${nodeHeight}px`,
                            }}
                        >
                            <div
                                ref={(element) => {
                                    if (element) nodeRefs.current.set(node.id, element);
                                    else nodeRefs.current.delete(node.id);
                                }}
                                className={styles.pathwaysNode}
                                role="button"
                                tabIndex={node.id === rovingId ? 0 : -1}
                                aria-disabled={isNodeDisabled || undefined}
                                onFocus={(e) => {
                                    if (e.target !== e.currentTarget) return;

                                    setLastFocusedId(node.id);
                                    setHasFocus(true);
                                    revealNode(node);
                                }}
                                onMouseDown={(e) => {
                                    if (isNodeDisabled) e.preventDefault();
                                }}
                                onBlur={(e) => {
                                    if (e.target !== e.currentTarget) return;
                                    if (isStepping.current || getIsNode(e.relatedTarget)) return;

                                    setHasFocus(false);
                                }}
                                onClick={() => {
                                    if (isNodeDisabled) return;

                                    setLastFocusedId(node.id);
                                    props.onActivate?.(node);
                                }}
                            >
                                {props.renderNode(node, {
                                    isFocused: focusedId === node.id,
                                    isAvailable: availableNodeIds.has(node.id),
                                })}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );

    if (!panZoom.isActive) return board;

    return (
        <div
            ref={windowRef}
            className={styles.pathwaysWindow}
            style={{
                touchAction: isPannable || isZoomable ? "none" : undefined,
                userSelect: isPannable ? "none" : undefined,
            }}
            onPointerDown={(e) => panZoom.gestures.press(e.nativeEvent)}
            onPointerMove={(e) => panZoom.gestures.move(e.nativeEvent, e.currentTarget)}
            onPointerUp={(e) => panZoom.gestures.release(e.nativeEvent, e.currentTarget)}
            onPointerCancel={(e) => panZoom.gestures.release(e.nativeEvent, e.currentTarget)}
            onScroll={(e) => {
                e.currentTarget.scrollLeft = PathwaysConst.NOTHING;
                e.currentTarget.scrollTop = PathwaysConst.NOTHING;
            }}
        >
            {board}
        </div>
    );
};
