import {
    Index,
    Show,
    batch,
    createEffect,
    createMemo,
    createSignal,
    createUniqueId,
    onCleanup,
    onMount,
} from "solid-js";

import {
    LiveAnnouncerUtils,
    PATCH_BOARD_DEFAULTS,
    PanZoomUtils,
    type PatchBoardCarry,
    type PatchBoardHandle,
    type PatchBoardNode,
    type PatchBoardPlace,
    PatchBoardUtils,
    PlacementUtils,
    PatchBoardStyles as styles,
} from "@thewaver/ss-components";
import { PatchBoardConst } from "@thewaver/ss-components/internal";

import { CarrierSolidUtils } from "../../../Abstracts/Carrier/CarrierSolid.utils";
import { ElementObserverSolidUtils } from "../../../Abstracts/ElementObserver/ElementObserverSolid.utils";
import { PanZoomSolidUtils } from "../../../Abstracts/PanZoom/PanZoomSolid.utils";
import { LabelSolidUtils } from "../../../Essentials/Input/Label/LabelSolid.utils";
import { InteractionWrapper } from "../../../Primitives/InteractionWrapper/InteractionWrapper";
import { access, accessSignal } from "../../../Utils/propUtils";
import type { PatchBoardProps } from "./PatchBoardSolid.types";

export const PatchBoard = <T,>(props: PatchBoardProps<T>) => {
    onMount(() => LiveAnnouncerUtils.reserve("polite"));

    const nodesSignal = accessSignal(() => props.nodes);
    const linksSignal = accessSignal(() => props.links);

    const boardId = createUniqueId();
    const nodeHintId = createUniqueId();
    const socketHintId = createUniqueId();

    const [getRootRef, setRootRef] = createSignal<HTMLElement>();
    const [getWindowRef, setWindowRef] = createSignal<HTMLElement>();
    const [getFocusedStop, setFocusedStop] = createSignal<string>();

    const stopRefs = new Map<string, HTMLElement>();

    const getAriaLabel = LabelSolidUtils.resolveAriaLabel(() => access(props.ariaLabel));

    const getNodes = createMemo(() => nodesSignal[0]());

    const getLinks = createMemo(() => linksSignal[0]());

    const getHeightRatio = createMemo(() => access(props.heightRatio));

    const getGroupId = createMemo(() => access(props.groupId));

    const getIsDisabled = createMemo(() => access(props.isDisabled) ?? false);

    const getIsLocked = createMemo(() => access(props.isLocked) ?? false);

    const getOrientation = createMemo(() => access(props.orientation) ?? PATCH_BOARD_DEFAULTS.orientation);

    const getSocketSize = createMemo(() => access(props.socketSize) ?? PATCH_BOARD_DEFAULTS.socketSize);

    const getSocketReach = createMemo(() => access(props.socketReach) ?? PATCH_BOARD_DEFAULTS.socketReach);

    const getStepSize = createMemo(() => access(props.stepSize) ?? PATCH_BOARD_DEFAULTS.stepSize);

    const getIsPannable = createMemo(() => access(props.isPannable) ?? PATCH_BOARD_DEFAULTS.isPannable);

    const getIsZoomable = createMemo(() => access(props.isZoomable) ?? PATCH_BOARD_DEFAULTS.isZoomable);

    const getWindowSize = ElementObserverSolidUtils.createBorderBoxSizeObserver(getWindowRef);

    const panZoom = PanZoomSolidUtils.create({
        getSource: () => props.view,
        getWindowRef,
        getSize: getWindowSize,
        getRange: () => PanZoomUtils.toFullView(PatchBoardConst.FULL_WIDTH, getHeightRatio()),
        getMinWidth: () => PatchBoardConst.FULL_WIDTH / (access(props.maxScale) ?? PATCH_BOARD_DEFAULTS.maxScale),
        getDurationMs: () => access(props.transitionDurationMs) ?? PATCH_BOARD_DEFAULTS.transitionDurationMs,
        getIsPannable,
        getIsZoomable,
    });

    onMount(() => {
        props.onMount?.(panZoom.controller);
    });

    const getLayoutWidth = createMemo(() => access(props.boardWidth) ?? getWindowSize().width);

    const getBoardTransform = createMemo(() => {
        if (!panZoom.getIsActive()) return undefined;

        const view = panZoom.getShownView();
        const width = getLayoutWidth();
        const scale = PanZoomUtils.computeScale(view, getWindowSize().width) / width;

        return `scale(${scale}) translate(${-view.x.start * width}px, ${-view.y.start * width}px)`;
    });

    const revealStop = (stopKey: string) => {
        const root = getRootRef();
        const element = stopRefs.get(stopKey);

        if (!panZoom.getIsActive() || !root || !element) return;

        const board = root.getBoundingClientRect();
        const stop = element.getBoundingClientRect();

        if (board.width === PatchBoardConst.NOTHING) return;

        panZoom.controller.showArea({
            x: { start: (stop.left - board.left) / board.width, end: (stop.right - board.left) / board.width },
            y: { start: (stop.top - board.top) / board.width, end: (stop.bottom - board.top) / board.width },
        });
    };

    const getIsOnStop = (target: EventTarget | null) =>
        [...stopRefs.values()].some((element) => target instanceof Node && element.contains(target));

    const getNodeKey = (node: PatchBoardNode<T>) => props.computeNodeKey(node.value);

    const getNodeLabel = (node: PatchBoardNode<T>) => props.computeNodeLabel(node.value);

    const focusStop = (stopKey: string | undefined) => {
        if (stopKey === undefined) return;

        setFocusedStop(stopKey);
        stopRefs.get(stopKey)?.focus({ preventScroll: panZoom.getIsActive() });
    };

    const board: PatchBoardHandle<T> = PatchBoardUtils.createBoard<T>({
        getZone: () => board.zone,
        getGroupId,
        getLabel: () => access(props.ariaLabel),
        getRootRef,
        getIsDisabled,
        getIsLocked,
        getAnnouncements: () => access(props.announcements),
        getHeightRatio,
        getSocketReach,
        getStepSize,
        getSnapSpot: () => props.computeSnapSpot,
        getCanLink: () => props.computeCanLink,
        getNodes,
        getLinks,
        getPlacements: () => getPlacements(),
        getPlacedSocketByEndKey: () => getPlacedSocketByEndKey(),
        computeNodeKey: (node) => props.computeNodeKey(node),
        computeNodeLabel: (node) => props.computeNodeLabel(node),
        updateNodes: (update) => nodesSignal[1]((nodes) => update(nodes)),
        updateLinks: (update) => linksSignal[1]((links) => update(links)),
        focusStop,
        onLink: (link) => props.onLink?.(link),
        onUnlink: (link) => props.onUnlink?.(link),
        onMove: (nodeKey, spot) => props.onMove?.(nodeKey, spot),
        batch,
    });

    CarrierSolidUtils.registerZone(board.zone);

    const getCarry = () =>
        CarrierSolidUtils.getSourceZone() === board.zone ? CarrierSolidUtils.getCarry() : undefined;

    const getCarriedNodeKey = createMemo(() => {
        const carry = getCarry();

        return carry && (carry.value as PatchBoardCarry<T>).kind === "node" ? carry.key : undefined;
    });

    const getPlugSource = createMemo(() => {
        const carry = getCarry();
        const value = carry && (carry.value as PatchBoardCarry<T>);

        return value?.kind === "plug" ? value.from : undefined;
    });

    const getAimedPlace = createMemo(() => {
        const place = CarrierSolidUtils.getTargetPlace();

        if (!getCarry() || place === undefined || CarrierSolidUtils.getTargetZone() !== board.zone) return undefined;

        return place as PatchBoardPlace;
    });

    const getIsCarriedAway = createMemo(() => {
        const targetZone = CarrierSolidUtils.getTargetZone();

        return getCarriedNodeKey() !== undefined && targetZone !== undefined && targetZone !== board.zone;
    });

    const getIncomingNode = createMemo(() => {
        const carry = CarrierSolidUtils.getCarry();

        if (!carry || CarrierSolidUtils.getSourceZone() === board.zone) return undefined;
        if (CarrierSolidUtils.getTargetZone() !== board.zone) return undefined;

        const value = carry.value as PatchBoardCarry<T>;

        return value.kind === "node" ? value.node : undefined;
    });

    const getIncomingSpot = createMemo(() => {
        const place = CarrierSolidUtils.getTargetPlace() as PatchBoardPlace | undefined;

        return getIncomingNode() && place?.kind === "spot" ? place : undefined;
    });

    const getPlacements = createMemo(() =>
        PatchBoardUtils.getPlacements(getNodes(), props.computeNodeKey, getCarriedNodeKey(), getAimedPlace()),
    );

    const getPlacedSocketByEndKey = createMemo(() =>
        PatchBoardUtils.getPlacedSocketByEndKey(PatchBoardUtils.getPlacedSockets(getPlacements(), getOrientation())),
    );

    const getPlacementByKey = createMemo(() => new Map(getPlacements().map((placement) => [placement.key, placement])));

    const getStopKeys = createMemo(() => PatchBoardUtils.getStopKeys(getPlacements()));

    const getRovingStop = createMemo(() => {
        const keys = getStopKeys();
        const focused = getFocusedStop();

        return focused !== undefined && keys.includes(focused) ? focused : keys[PatchBoardConst.NOTHING];
    });

    const getCableDefs = createMemo(() => {
        const source = getPlugSource();
        const place = getAimedPlace();

        const awayKey = getIsCarriedAway() ? getCarriedNodeKey() : undefined;

        return PatchBoardUtils.getCableDefs(
            awayKey === undefined
                ? getLinks()
                : getLinks().filter((link) => link.from.nodeKey !== awayKey && link.to.nodeKey !== awayKey),
            getPlacedSocketByEndKey(),
            getOrientation(),
            source && place
                ? {
                      key: `${boardId}-pending`,
                      from: source,
                      place,
                      isAllowed: CarrierSolidUtils.getIsTargetAllowed(),
                  }
                : undefined,
        );
    });

    const setStopRef = (stopKey: string, element: HTMLElement) => {
        stopRefs.set(stopKey, element);

        onCleanup(() => {
            if (stopRefs.get(stopKey) === element) stopRefs.delete(stopKey);
        });
    };

    createEffect(() => {
        if (!getCarry()) return;

        onCleanup(board.observeTapAim());
    });

    createEffect(() => {
        const root = getRootRef();

        if (!root) return;

        onCleanup(board.observeClicks(root));
    });

    createEffect(() => {
        const place = getAimedPlace();

        if (!place || place.kind === "free" || CarrierSolidUtils.getCarryMode() !== "key") return;

        const stopKey = place.kind === "spot" ? getCarriedNodeKey() : PatchBoardUtils.getEndKey(place);

        if (stopKey === undefined) return;

        if (panZoom.getIsActive()) {
            revealStop(stopKey);

            return;
        }

        stopRefs.get(stopKey)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });

    createEffect(() => {
        if (!getIsDisabled() || !getCarry()) return;

        CarrierSolidUtils.end("cancel");
    });

    onCleanup(() => {
        board.cancel();
    });

    const renderBoard = () => (
        <div
            id={boardId}
            ref={setRootRef}
            class={styles.patchBoardRoot}
            style={{
                width:
                    panZoom.getIsActive() && access(props.boardWidth) !== undefined
                        ? `${getLayoutWidth()}px`
                        : undefined,
                transform: getBoardTransform(),
            }}
            role="group"
            aria-label={getAriaLabel()}
            aria-disabled={getIsDisabled() || undefined}
            onClick={(e) => board.handleRootClick(e)}
        >
            <div
                class={styles.patchBoardSpacer}
                style={{ height: PlacementUtils.toContainerWidth(getHeightRatio()) }}
                aria-hidden="true"
            />
            <div id={nodeHintId} class={styles.patchBoardHint}>
                {access(props.announcements).nodeRestingKeyHint}
            </div>
            <div id={socketHintId} class={styles.patchBoardHint}>
                {access(props.announcements).socketRestingKeyHint}
            </div>
            <svg
                class={styles.patchBoardCables}
                viewBox={`0 0 ${PatchBoardConst.FULL_WIDTH} ${getHeightRatio()}`}
                aria-hidden="true"
            >
                <Index each={getCableDefs()}>{(getDefs) => <>{props.renderCable(getDefs)}</>}</Index>
            </svg>

            <Index each={getNodes()}>
                {(getNode) => {
                    const getKey = createMemo(() => getNodeKey(getNode()));

                    const getPlacement = createMemo(() => getPlacementByKey().get(getKey()));

                    return (
                        <div
                            class={styles.patchBoardSlot}
                            role="group"
                            style={{
                                "left": PlacementUtils.toContainerWidth(getPlacement()?.spot.x ?? getNode().spot.x),
                                "top": PlacementUtils.toContainerWidth(getPlacement()?.spot.y ?? getNode().spot.y),
                                "width": PlacementUtils.toContainerWidth(getNode().sizeShare.width),
                                "height": PlacementUtils.toContainerWidth(getNode().sizeShare.height),
                                "opacity": getIsCarriedAway() && getCarriedNodeKey() === getKey() ? "0" : undefined,
                                "pointer-events":
                                    getIsCarriedAway() && getCarriedNodeKey() === getKey() ? "none" : undefined,
                            }}
                        >
                            <div class={styles.patchBoardNodeHolder}>
                                <InteractionWrapper
                                    sizing={"fill"}
                                    isDisabled={() => getNode().isDisabled ?? false}
                                    isFocusableWhenDisabled={() => !getIsDisabled()}
                                    isTabbable={() => getRovingStop() === getKey()}
                                    extraFlags={() => ({ isCarried: getCarriedNodeKey() === getKey() })}
                                    renderControl={(setElementRef, getFlags) => (
                                        <div
                                            ref={(element) => {
                                                setStopRef(getKey(), element);
                                                setElementRef(element);
                                            }}
                                            class={styles.patchBoardNode}
                                            role="button"
                                            aria-label={getNodeLabel(getNode())}
                                            aria-disabled={(getNode().isDisabled ?? false) || undefined}
                                            aria-describedby={nodeHintId}
                                            onPointerDown={(e) =>
                                                board.handleNodePointerDown(getNode(), e, e.currentTarget)
                                            }
                                            onClick={(e) => board.handleNodeClick(getNode(), e, e.currentTarget)}
                                            onKeyDown={(e) =>
                                                board.handleStopKeyDown(getKey(), getNode(), undefined, e)
                                            }
                                            onFocus={() => {
                                                setFocusedStop(getKey());
                                                revealStop(getKey());
                                            }}
                                        >
                                            {props.renderNode(getNode, getFlags)}
                                        </div>
                                    )}
                                />
                            </div>

                            <Index each={getNode().sockets}>
                                {(getSocket) => {
                                    const getEnd = createMemo(() => ({
                                        nodeKey: getKey(),
                                        socketId: getSocket().id,
                                    }));

                                    const getStopKey = createMemo(() => PatchBoardUtils.getEndKey(getEnd()));

                                    const getPlaced = createMemo(() => getPlacedSocketByEndKey().get(getStopKey()));

                                    const getOffset = createMemo(() => ({
                                        x:
                                            (getPlaced()?.point.x ?? PatchBoardConst.NOTHING) -
                                            (getPlacement()?.spot.x ?? PatchBoardConst.NOTHING),
                                        y:
                                            (getPlaced()?.point.y ?? PatchBoardConst.NOTHING) -
                                            (getPlacement()?.spot.y ?? PatchBoardConst.NOTHING),
                                    }));

                                    const getSocketFlags = createMemo(() =>
                                        PatchBoardUtils.getSocketFlags(getEnd(), getSocket().kind, {
                                            placed: getPlaced(),
                                            links: getLinks(),
                                            aimedPlace: getAimedPlace(),
                                            plugSource: getPlugSource(),
                                            getIsEndAllowed: board.getIsEndAllowed,
                                        }),
                                    );

                                    return (
                                        <div
                                            class={styles.patchBoardSocketHolder}
                                            style={{
                                                left: PlacementUtils.toContainerWidth(getOffset().x),
                                                top: PlacementUtils.toContainerWidth(getOffset().y),
                                                width: PlacementUtils.toContainerWidth(getSocketSize()),
                                                height: PlacementUtils.toContainerWidth(getSocketSize()),
                                            }}
                                        >
                                            <InteractionWrapper
                                                sizing={"fill"}
                                                isDisabled={() =>
                                                    (getNode().isDisabled ?? false) || (getSocket().isDisabled ?? false)
                                                }
                                                isFocusableWhenDisabled={() => !getIsDisabled()}
                                                isTabbable={() => getRovingStop() === getStopKey()}
                                                extraFlags={getSocketFlags}
                                                renderControl={(setElementRef, getFlags) => (
                                                    <div
                                                        ref={(element) => {
                                                            setStopRef(getStopKey(), element);
                                                            setElementRef(element);
                                                        }}
                                                        class={styles.patchBoardSocket}
                                                        role="button"
                                                        aria-label={access(props.announcements).computeSocketLabel(
                                                            board.getEndLabel(getEnd()),
                                                            getSocket().kind,
                                                            getSocketFlags().isTaken,
                                                        )}
                                                        aria-disabled={
                                                            getPlaced()?.isDisabled || getIsLocked() || undefined
                                                        }
                                                        aria-describedby={socketHintId}
                                                        onPointerDown={(e) =>
                                                            board.handleSocketPointerDown(getPlaced(), e)
                                                        }
                                                        onClick={(e) => board.handleSocketClick(getPlaced(), e)}
                                                        onKeyDown={(e) =>
                                                            board.handleStopKeyDown(
                                                                getStopKey(),
                                                                getNode(),
                                                                getPlaced(),
                                                                e,
                                                            )
                                                        }
                                                        onFocus={() => {
                                                            setFocusedStop(getStopKey());
                                                            revealStop(getStopKey());
                                                        }}
                                                    >
                                                        {props.renderSocket?.(getSocket, getFlags)}
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    );
                                }}
                            </Index>
                        </div>
                    );
                }}
            </Index>

            <Show when={getIncomingNode()}>
                {(getNode) => (
                    <Show when={getIncomingSpot()}>
                        {(getSpot) => (
                            <div
                                class={styles.patchBoardSlot}
                                aria-hidden="true"
                                inert
                                style={{
                                    left: PlacementUtils.toContainerWidth(getSpot().x),
                                    top: PlacementUtils.toContainerWidth(getSpot().y),
                                    width: PlacementUtils.toContainerWidth(getNode().sizeShare.width),
                                    height: PlacementUtils.toContainerWidth(getNode().sizeShare.height),
                                }}
                            >
                                <div class={styles.patchBoardNodeHolder}>
                                    <div class={styles.patchBoardNode}>
                                        {props.renderNode(getNode, () => ({ isCarried: true }))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </Show>
                )}
            </Show>
        </div>
    );

    return (
        <Show when={panZoom.getIsActive()} fallback={renderBoard()}>
            <div
                ref={setWindowRef}
                class={styles.patchBoardWindow}
                style={{
                    "aspect-ratio": `${PatchBoardConst.FULL_WIDTH} / ${getHeightRatio()}`,
                    "touch-action": getIsPannable() || getIsZoomable() ? "none" : undefined,
                    "user-select": getIsPannable() ? "none" : undefined,
                }}
                onPointerDown={(e) => {
                    if (getIsOnStop(e.target)) return;

                    panZoom.gestures.press(e);
                }}
                onPointerMove={(e) => panZoom.gestures.move(e, e.currentTarget)}
                onPointerUp={(e) => panZoom.gestures.release(e, e.currentTarget)}
                onPointerCancel={(e) => panZoom.gestures.release(e, e.currentTarget)}
                onWheel={(e) => panZoom.gestures.wheel(e)}
                onScroll={(e) => {
                    e.currentTarget.scrollLeft = PatchBoardConst.NOTHING;
                    e.currentTarget.scrollTop = PatchBoardConst.NOTHING;
                }}
            >
                {renderBoard()}
            </div>
        </Show>
    );
};
