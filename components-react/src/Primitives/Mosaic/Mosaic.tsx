import { type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import type { MosaicItemState } from "@thewaver/ss-components";
import { MOSAIC_DEFAULTS, MosaicStyles, MosaicUtils, NavigatorUtils } from "@thewaver/ss-components";
import { MosaicConst } from "@thewaver/ss-components/internal";
import { ObjectUtils, type Rect, Size2d } from "@thewaver/ss-utils";

import { ElementObserverReactUtils } from "../../Abstracts/ElementObserver/ElementObserverReact.utils";
import { MediaQueryMonitorReactUtils } from "../../Abstracts/MediaQueryMonitor/MediaQueryMonitorReact.utils";
import { useStableList, useStableValue } from "../../Utils/refUtils";
import type { MosaicProps } from "./Mosaic.types";

type MosaicTileProps = {
    slot: object;
    index: number;
    readingIndex: number;
    itemCount: number;
    rect: Rect | undefined;
    isSized: boolean;
    isWalked: boolean;
    isTabStop: boolean;
    isRepack: boolean;
    glideDurationMs: number;
    renderTile: (index: number, state: MosaicItemState) => ReactNode;
    setButtonRef: (slot: object, element: HTMLElement | null) => void;
    onFocusSlot: (slot: object) => void;
    onActivate: (index: number) => void;
};

const isSameSizes = (previous: Size2d[], next: Size2d[]) =>
    previous.length === next.length && previous.every((size, index) => Size2d.isSame(size, next[index]));

const MosaicTile = (props: MosaicTileProps) => {
    const tileRef = useRef<HTMLDivElement | null>(null);
    const glideRef = useRef<Animation | undefined>(undefined);
    const shownRectRef = useRef<Rect | undefined>(undefined);

    const [isFocusVisible, setIsFocusVisible] = useState(false);

    const isPlaced = props.rect !== undefined;
    const rect = props.rect ?? MosaicConst.EMPTY_RECT;

    useLayoutEffect(() => {
        const from = shownRectRef.current;
        const tile = tileRef.current;

        shownRectRef.current = isPlaced ? rect : undefined;

        if (!tile) return;

        if (from === undefined || !isPlaced) {
            glideRef.current?.cancel();
            glideRef.current = undefined;

            return;
        }

        glideRef.current = MosaicUtils.glideTile({
            element: tile,
            glide: glideRef.current,
            from,
            to: rect,
            isSized: props.isSized,
            durationMs: props.glideDurationMs,
            isRepack: props.isRepack,
        });
    }, [isPlaced, rect.x, rect.y, rect.width, rect.height]);

    useLayoutEffect(() => () => glideRef.current?.cancel(), []);

    const state: MosaicItemState = {
        index: props.index,
        readingIndex: props.readingIndex,
        itemCount: props.itemCount,
        rect,
        isFocusVisible,
    };

    const content = props.renderTile(props.index, state);

    return (
        <div
            ref={tileRef}
            className={[MosaicStyles.mosaicItem, props.isSized ? MosaicStyles.mosaicSizedItem : ""].join(" ")}
            style={MosaicUtils.computeTileStyle(rect, isPlaced, props.isSized)}
            role={props.isWalked ? "listitem" : undefined}
        >
            {props.isWalked ? (
                <div
                    ref={(element) => props.setButtonRef(props.slot, element)}
                    className={MosaicStyles.mosaicTileButton}
                    role="button"
                    tabIndex={props.isTabStop ? 0 : -1}
                    onFocus={(e) => {
                        props.onFocusSlot(props.slot);
                        setIsFocusVisible(e.currentTarget.matches(":focus-visible"));
                    }}
                    onKeyDown={(e) => setIsFocusVisible(e.currentTarget.matches(":focus-visible"))}
                    onBlur={() => setIsFocusVisible(false)}
                    onClick={() => {
                        props.onFocusSlot(props.slot);
                        props.onActivate(props.index);
                    }}
                >
                    {content}
                </div>
            ) : (
                content
            )}
        </div>
    );
};

export const Mosaic = <T,>(props: MosaicProps<T>) => {
    const sizeAnchor = props.sizeAnchor ?? MOSAIC_DEFAULTS.sizeAnchor;
    const gap = props.gap ?? MOSAIC_DEFAULTS.gap;
    const transitionDurationMs = props.transitionDurationMs ?? MOSAIC_DEFAULTS.transitionDurationMs;
    const isWalked = props.onActivate !== undefined;
    const isScaled = (props.sizing ?? MOSAIC_DEFAULTS.sizing) === "scaled";
    const isFitted = isScaled && (props.resizing ?? MOSAIC_DEFAULTS.resizing) === "scale";
    const isAimedAtRoom = isScaled && props.targetAspectRatio === "container";
    const isFillingRoom = isFitted || isAimedAtRoom;

    const prefersReducedMotion = MediaQueryMonitorReactUtils.useReducedMotion(
        transitionDurationMs <= MosaicConst.NO_TRANSITION_MS,
    );
    const glideDurationMs = prefersReducedMotion ? MosaicConst.NO_TRANSITION_MS : transitionDurationMs;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const buttonRefs = useRef(new Map<object, HTMLElement>());
    const measuredByIndex = useRef(new Map<number, HTMLElement>());
    const slotIds = useRef(new WeakMap<object, number>());
    const nextSlotId = useRef(0);
    const refocusTargetRef = useRef<HTMLElement | undefined>(undefined);
    const arrangedRef = useRef<{ key: string; room: Size2d } | undefined>(undefined);
    const lastRepackRef = useRef<{ room: Size2d; scale: number } | undefined>(undefined);

    const [assignSlots] = useState(MosaicUtils.createSlotKeeper);
    const [focusedSlot, setFocusedSlot] = useState<object>();
    const [measuredElements, setMeasuredElements] = useState<Array<HTMLElement | undefined>>([]);

    const itemCount = props.items.length;

    useLayoutEffect(() => {
        const next = isScaled
            ? []
            : Array.from({ length: itemCount }, (_, index) => measuredByIndex.current.get(index));

        setMeasuredElements((previous) => (ObjectUtils.isSameArray(previous, next) ? previous : next));
    });

    const measuredSizes = ElementObserverReactUtils.useBorderBoxSizes(measuredElements, isScaled);
    const rootSize = ElementObserverReactUtils.useBorderBoxSize(rootRef);

    const sizes = useStableValue(
        isScaled
            ? props.items.map((item) => props.computeAspectRatio?.(item) ?? MosaicConst.EMPTY_SIZE)
            : props.items.map((_, index) => measuredSizes[index] ?? MosaicConst.EMPTY_SIZE),
        isSameSizes,
    );

    const settings = {
        sizing: props.sizing,
        contour: props.contour,
        origin: props.origin,
        targetAspectRatio: props.targetAspectRatio,
        sizeAnchor,
        orientation: props.orientation,
        isReordered: props.isReordered,
    };
    const settingsKey = JSON.stringify(settings);
    const arrangementKey = `${settingsKey}|${gap}|${sizes.map((size) => `${size.width}x${size.height}`).join(",")}`;

    const arranged = arrangedRef.current;
    const arrangedRoom =
        isFitted && arranged !== undefined && arranged.key === arrangementKey && arranged.room.width > 0
            ? arranged.room
            : rootSize;

    useLayoutEffect(() => {
        arrangedRef.current = { key: arrangementKey, room: arrangedRoom };
    });

    const anchoredExtent = sizeAnchor === "width" ? arrangedRoom.width : arrangedRoom.height;

    const packer = useMemo(
        () =>
            MosaicUtils.selectPacker({
                ...settings,
                targetAspectRatio:
                    settings.targetAspectRatio === "container" ? arrangedRoom : settings.targetAspectRatio,
            }),
        [settingsKey, arrangedRoom.width, arrangedRoom.height],
    );

    const layout = useMemo(
        () => MosaicUtils.computeLayout({ sizes, anchoredExtent, sizeAnchor, gap, computePlacements: packer }),
        [sizes, anchoredExtent, sizeAnchor, gap, packer],
    );

    const fit = useMemo(
        () => (isFillingRoom ? MosaicUtils.computeFit(layout, sizeAnchor, rootSize) : MosaicUtils.IDENTITY_FIT),
        [isFillingRoom, layout, sizeAnchor, rootSize.width, rootSize.height],
    );

    const lastRepack = lastRepackRef.current;
    const isRepack =
        lastRepack !== undefined && Size2d.isSame(lastRepack.room, arrangedRoom) && lastRepack.scale === fit.scale;

    useLayoutEffect(() => {
        lastRepackRef.current = { room: arrangedRoom, scale: fit.scale };
    });

    const isRoomFlat = isFillingRoom && rootSize.width > 0 && rootSize.height <= 0;

    useEffect(() => {
        if (isRoomFlat) MosaicUtils.warnIfNoRoomHeight("Mosaic", rootSize);
    }, [isRoomFlat]);

    const rectByIndex = useMemo(
        () => new Map(layout.placements.map((placement) => [placement.index, MosaicUtils.fitRect(placement, fit)])),
        [layout, fit],
    );

    const slots = useStableList(assignSlots(props.items));
    const indexBySlot = useMemo(() => new Map(slots.map((slot, index) => [slot, index])), [slots]);

    const slotOrder = useStableList(
        MosaicUtils.computeOrder(layout.placements, itemCount).flatMap((index) => slots[index] ?? []),
    );

    const seenSlotOrderRef = useRef(slotOrder);

    if (seenSlotOrderRef.current !== slotOrder) {
        const active = document.activeElement;

        seenSlotOrderRef.current = slotOrder;
        refocusTargetRef.current =
            active instanceof HTMLElement && rootRef.current?.contains(active) ? active : undefined;
    }

    useLayoutEffect(() => {
        const target = refocusTargetRef.current;

        refocusTargetRef.current = undefined;

        if (target?.isConnected && document.activeElement !== target) target.focus({ preventScroll: true });
    }, [slotOrder]);

    const focusedIndex = focusedSlot === undefined ? undefined : indexBySlot.get(focusedSlot);
    const rovingIndex =
        focusedIndex !== undefined && rectByIndex.has(focusedIndex) ? focusedIndex : layout.placements[0]?.index;

    const getSlotId = (slot: object) => {
        const known = slotIds.current.get(slot);

        if (known !== undefined) return known;

        const id = nextSlotId.current++;

        slotIds.current.set(slot, id);

        return id;
    };

    const setButtonRef = (slot: object, element: HTMLElement | null) => {
        if (element) {
            buttonRefs.current.set(slot, element);
        } else {
            buttonRefs.current.delete(slot);
        }
    };

    const setMeasuredElement = (index: number, element: HTMLDivElement | null) => {
        if (element) {
            measuredByIndex.current.set(index, element);

            return;
        }

        measuredByIndex.current.delete(index);
    };

    const renderTile = (index: number, state: MosaicItemState) => {
        const content = props.renderItem(props.items[index], state);

        if (isScaled) return content;

        return (
            <div ref={(element) => setMeasuredElement(index, element)} className={MosaicStyles.mosaicMeasuredItem}>
                {content}
            </div>
        );
    };

    const focusIndex = (index: number) => {
        const slot = slots[index];

        if (slot === undefined) return;

        setFocusedSlot(slot);
        buttonRefs.current.get(slot)?.focus();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (!isWalked || rovingIndex === undefined) return;

        if (NavigatorUtils.getIsActivationKey(e.key)) {
            e.preventDefault();
            props.onActivate?.(rovingIndex);

            return;
        }

        const step = MosaicUtils.getStepForKey(e.key);

        if (step === undefined) return;

        const next = MosaicUtils.computeStepIndex(step, rovingIndex, layout.placements);

        if (next === undefined) return;

        e.preventDefault();
        focusIndex(next);
    };

    return (
        <div
            ref={rootRef}
            className={MosaicStyles.mosaicRoot}
            style={MosaicUtils.computeRootSize(sizeAnchor, layout.freeExtent, isFillingRoom)}
            role={isWalked ? "list" : undefined}
            aria-label={isWalked ? props.ariaLabel : undefined}
            onKeyDown={handleKeyDown}
        >
            {slotOrder.map((slot, readingIndex) => {
                const index = indexBySlot.get(slot) ?? MosaicConst.NOT_PLACED;

                return (
                    <MosaicTile
                        key={getSlotId(slot)}
                        slot={slot}
                        index={index}
                        readingIndex={readingIndex}
                        itemCount={itemCount}
                        rect={rectByIndex.get(index)}
                        isSized={isScaled}
                        isWalked={isWalked}
                        isTabStop={index === rovingIndex}
                        isRepack={isRepack}
                        glideDurationMs={glideDurationMs}
                        renderTile={renderTile}
                        setButtonRef={setButtonRef}
                        onFocusSlot={setFocusedSlot}
                        onActivate={(activated) => props.onActivate?.(activated)}
                    />
                );
            })}
        </div>
    );
};
