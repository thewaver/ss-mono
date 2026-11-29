import { For, Index, Show, createMemo, createSignal, createUniqueId, onCleanup, onMount } from "solid-js";

import {
    NavigatorUtils,
    PATHWAYS_DEFAULTS,
    PanZoomUtils,
    type PathwaysNode,
    PathwaysUtils,
    PathwaysStyles as styles,
} from "@thewaver/ss-components";
import { PathwaysConst } from "@thewaver/ss-components/internal";

import { ElementObserverSolidUtils } from "../../../Abstracts/ElementObserver/ElementObserverSolid.utils";
import { PanZoomSolidUtils } from "../../../Abstracts/PanZoom/PanZoomSolid.utils";
import { access } from "../../../Utils/propUtils";
import type { PathwaysProps } from "./PathwaysSolid.types";

export const Pathways = <T,>(props: PathwaysProps<T>) => {
    const boardId = createUniqueId();

    const [getNodeRefs, setNodeRefs] = createSignal<Record<string, HTMLElement | undefined>>({});
    const [getLastFocusedId, setLastFocusedId] = createSignal<string>();
    const [getHasFocus, setHasFocus] = createSignal(false);
    const [getWindowRef, setWindowRef] = createSignal<HTMLElement>();

    const getWindowSize = ElementObserverSolidUtils.createBorderBoxSizeObserver(getWindowRef);

    const getNodes = createMemo(() => access(props.nodes));

    const getLinks = createMemo(() => access(props.links));

    const getNodeSize = createMemo(() => access(props.nodeSize));

    const getOrientation = createMemo(() => access(props.orientation) ?? PATHWAYS_DEFAULTS.orientation);

    const getFirstRowSide = createMemo(() => access(props.firstRowSide) ?? PATHWAYS_DEFAULTS.firstRowSide);

    const getGeometry = createMemo(() =>
        PathwaysUtils.computeGeometry(getNodes(), {
            nodeSize: getNodeSize(),
            rowGap: access(props.rowGap) ?? PATHWAYS_DEFAULTS.rowGap,
            colGap: access(props.colGap) ?? PATHWAYS_DEFAULTS.colGap,
            orientation: getOrientation(),
            firstRowSide: getFirstRowSide(),
        }),
    );

    const getBoardSize = createMemo(() => getGeometry().boardSize);

    const getIsPannable = createMemo(() => access(props.isPannable) ?? PATHWAYS_DEFAULTS.isPannable);

    const getIsZoomable = createMemo(() => access(props.isZoomable) ?? PATHWAYS_DEFAULTS.isZoomable);

    const panZoom = PanZoomSolidUtils.create({
        getSource: () => props.view,
        getWindowRef,
        getSize: getWindowSize,
        getRange: () => PathwaysUtils.computeWholeView(getGeometry()),
        getMinWidth: () => getWindowSize().width / (access(props.maxScale) ?? PATHWAYS_DEFAULTS.maxScale),
        getDurationMs: () => access(props.transitionDurationMs) ?? PATHWAYS_DEFAULTS.transitionDurationMs,
        getIsPannable,
        getIsZoomable,
    });

    onMount(() => {
        props.onMount?.(panZoom.controller);
    });

    const getBoardTransform = createMemo(() => {
        if (!panZoom.getIsActive()) return undefined;

        const view = panZoom.getShownView();
        const scale = PanZoomUtils.computeScale(view, getWindowSize().width);

        return `scale(${scale}) translate(${-view.x.start}px, ${-view.y.start}px)`;
    });

    const getFocusedId = createMemo(() => (getHasFocus() ? getLastFocusedId() : undefined));

    const getAvailableNodeIds = createMemo(() =>
        PathwaysUtils.computeAvailableNodeIds(getNodes(), getLinks(), getFocusedId()),
    );

    const getConnectors = createMemo(() =>
        PathwaysUtils.computeConnectors(getNodes(), getLinks(), getGeometry(), boardId, getFocusedId()),
    );

    const getNodeById = createMemo(() => new Map(getNodes().map((node) => [node.id, node])));

    const getNodeIds = createMemo(() => [...getNodes()].sort(PathwaysUtils.compareByCell).map((node) => node.id));

    const getStops = createMemo(() =>
        getNodes()
            .filter((node) => !node.isDisabled)
            .sort(PathwaysUtils.compareByCell),
    );

    const getRovingId = createMemo(() => PathwaysUtils.resolveRovingId(getStops(), getLastFocusedId()));

    const findNodeId = (target: EventTarget | null) =>
        Object.entries(getNodeRefs()).find(([, element]) => element !== undefined && element === target)?.[0];

    const getIsNode = (target: EventTarget | null) => findNodeId(target) !== undefined;

    const setNodeRef = (id: string, element: HTMLElement) => {
        setNodeRefs((previous) => ({ ...previous, [id]: element }));

        onCleanup(() => {
            setNodeRefs((previous) => ({ ...previous, [id]: undefined }));
        });
    };

    const revealNode = (node: PathwaysNode<T>) => {
        if (!panZoom.getIsActive()) return;

        const inset = PathwaysUtils.computeInset(getGeometry(), node.cell);

        panZoom.controller.showArea({
            x: { start: inset.left, end: inset.left + getNodeSize().width },
            y: { start: inset.top, end: inset.top + getNodeSize().height },
        });
    };

    const activate = (id: string) => {
        const node = getNodeById().get(id);

        if (node !== undefined) props.onActivate?.(node);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        const from = findNodeId(e.target);
        const fromNode = from === undefined ? undefined : getNodeById().get(from);

        if (from === undefined || fromNode === undefined || NavigatorUtils.getHasCommandModifier(e)) return;

        if (NavigatorUtils.getIsActivationKey(e.key)) {
            e.preventDefault();

            if (!fromNode.isDisabled) activate(from);

            return;
        }

        const step = PathwaysUtils.getKeyStep(e.key, getOrientation(), getFirstRowSide());

        if (step === undefined) return;

        const next = PathwaysUtils.computeStepId(step, from, PathwaysUtils.getStepStops(getStops(), fromNode));

        if (next === undefined) return;

        e.preventDefault();
        setLastFocusedId(next);
        getNodeRefs()[next]?.focus({ preventScroll: panZoom.getIsActive() });
    };

    const renderItem = (id: string) => {
        const getNode = createMemo<PathwaysNode<T>>(
            (previous) => getNodeById().get(id) ?? previous,
            getNodeById().get(id)!,
        );
        const getIsNodeDisabled = () => getNode().isDisabled ?? false;
        const getInset = () => PathwaysUtils.computeInset(getGeometry(), getNode().cell);

        return (
            <li
                class={styles.pathwaysItem}
                style={{
                    left: `${getInset().left}px`,
                    top: `${getInset().top}px`,
                    width: `${getNodeSize().width}px`,
                    height: `${getNodeSize().height}px`,
                }}
            >
                <div
                    ref={(element) => setNodeRef(id, element)}
                    class={styles.pathwaysNode}
                    role="button"
                    tabindex={id === getRovingId() ? 0 : -1}
                    aria-disabled={getIsNodeDisabled() || undefined}
                    onFocus={() => {
                        setLastFocusedId(id);
                        setHasFocus(true);
                        revealNode(getNode());
                    }}
                    onMouseDown={(e) => {
                        if (getIsNodeDisabled()) e.preventDefault();
                    }}
                    onBlur={(e) => {
                        if (getIsNode(e.relatedTarget)) return;

                        setHasFocus(false);
                    }}
                    onClick={() => {
                        if (getIsNodeDisabled()) return;

                        setLastFocusedId(id);
                        activate(id);
                    }}
                >
                    {props.renderNode(getNode, () => ({
                        isFocused: getFocusedId() === id,
                        isAvailable: getAvailableNodeIds().has(id),
                    }))}
                </div>
            </li>
        );
    };

    const renderBoard = () => (
        <div
            class={styles.pathwaysRoot}
            style={{
                width: `${getBoardSize().width}px`,
                height: `${getBoardSize().height}px`,
                transform: getBoardTransform(),
            }}
            onKeyDown={handleKeyDown}
        >
            <svg
                class={styles.pathwaysConnectors}
                viewBox={`0 0 ${getBoardSize().width} ${getBoardSize().height}`}
                aria-hidden="true"
            >
                <Index each={getConnectors()}>{(getDefs) => <>{props.renderConnector?.(getDefs)}</>}</Index>
            </svg>

            <ul class={styles.pathwaysList} aria-label={access(props.ariaLabel)}>
                <For each={getNodeIds()}>{renderItem}</For>
            </ul>
        </div>
    );

    return (
        <Show when={panZoom.getIsActive()} fallback={renderBoard()}>
            <div
                ref={setWindowRef}
                class={styles.pathwaysWindow}
                style={{
                    "touch-action": getIsPannable() || getIsZoomable() ? "none" : undefined,
                    "user-select": getIsPannable() ? "none" : undefined,
                }}
                onPointerDown={(e) => panZoom.gestures.press(e)}
                onPointerMove={(e) => panZoom.gestures.move(e, e.currentTarget)}
                onPointerUp={(e) => panZoom.gestures.release(e, e.currentTarget)}
                onPointerCancel={(e) => panZoom.gestures.release(e, e.currentTarget)}
                onWheel={(e) => panZoom.gestures.wheel(e)}
                onScroll={(e) => {
                    e.currentTarget.scrollLeft = PathwaysConst.NOTHING;
                    e.currentTarget.scrollTop = PathwaysConst.NOTHING;
                }}
            >
                {renderBoard()}
            </div>
        </Show>
    );
};
