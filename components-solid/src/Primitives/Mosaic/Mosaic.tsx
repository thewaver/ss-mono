import {
    type Accessor,
    For,
    createComputed,
    createEffect,
    createMemo,
    createSignal,
    on,
    onCleanup,
    untrack,
} from "solid-js";

import { MOSAIC_DEFAULTS, MosaicUtils, NavigatorUtils, MosaicStyles as styles } from "@thewaver/ss-components";
import { MosaicConst } from "@thewaver/ss-components/internal";
import { ObjectUtils, type Rect, type Size2d } from "@thewaver/ss-utils";

import { ElementObserverSolidUtils } from "../../Abstracts/ElementObserver/ElementObserverSolid.utils";
import { MediaQueryMonitorSolidUtils } from "../../Abstracts/MediaQueryMonitor/MediaQueryMonitorSolid.utils";
import { access } from "../../Utils/propUtils";
import type { MosaicProps } from "./MosaicSolid.types";

export const Mosaic = <T,>(props: MosaicProps<T>) => {
    const getSizeAnchor = createMemo(() => access(props.sizeAnchor) ?? MOSAIC_DEFAULTS.sizeAnchor);

    const getGap = createMemo(() => access(props.gap) ?? MOSAIC_DEFAULTS.gap);

    const getTransitionDurationMs = createMemo(
        () => access(props.transitionDurationMs) ?? MOSAIC_DEFAULTS.transitionDurationMs,
    );

    const getIsScaled = createMemo(() => (access(props.sizing) ?? MOSAIC_DEFAULTS.sizing) === "scaled");

    const getPrefersReducedMotion = MediaQueryMonitorSolidUtils.createReducedMotion(
        () => getTransitionDurationMs() <= MosaicConst.NO_TRANSITION_MS,
    );

    const getGlideDurationMs = () =>
        getPrefersReducedMotion() ? MosaicConst.NO_TRANSITION_MS : getTransitionDurationMs();

    const getIsWalked = () => props.onActivate !== undefined;

    const [getRootRef, setRootRef] = createSignal<HTMLElement>();
    const [getFocusedSlot, setFocusedSlot] = createSignal<object>();
    const [getMeasuredElements, setMeasuredElements] = createSignal(new Map<HTMLElement, Accessor<number>>());

    const buttonRefs = new Map<object, HTMLElement>();

    const assignSlots = MosaicUtils.createSlotKeeper();

    let refocusTarget: HTMLElement | undefined;

    const getRootSize = ElementObserverSolidUtils.createBorderBoxSizeObserver(getRootRef);

    const getMeasuredRefs = createMemo(() => {
        const refs: Array<HTMLElement | undefined> = [];

        for (const [element, getIndex] of getMeasuredElements()) refs[getIndex()] = element;

        return refs;
    });

    const getMeasuredSizes = ElementObserverSolidUtils.createBorderBoxSizeListObserver(getMeasuredRefs);

    const getSizes = createMemo(() => {
        const items = access(props.items);
        const measured = getMeasuredSizes();

        if (!getIsScaled()) return items.map((_, index) => measured[index] ?? MosaicConst.EMPTY_SIZE);

        return items.map((item) => props.computeAspectRatio?.(item) ?? MosaicConst.EMPTY_SIZE);
    });

    const getPackerSettings = createMemo(() => ({
        sizing: access(props.sizing),
        contour: access(props.contour),
        origin: access(props.origin),
        targetAspectRatio: access(props.targetAspectRatio),
        sizeAnchor: getSizeAnchor(),
        orientation: access(props.orientation),
        isReordered: access(props.isReordered),
    }));

    const getIsFitted = createMemo(
        () => getIsScaled() && (access(props.resizing) ?? MOSAIC_DEFAULTS.resizing) === "scale",
    );

    const getIsAimedAtRoom = createMemo(() => getIsScaled() && access(props.targetAspectRatio) === "container");

    const getIsFillingRoom = () => getIsFitted() || getIsAimedAtRoom();

    const getArrangedRoom = createMemo<Size2d | undefined>((previous) => {
        getSizes();
        getPackerSettings();
        getGap();

        const isFrozen = getIsFitted() && previous !== undefined && previous.width > 0;

        return isFrozen ? untrack(getRootSize) : getRootSize();
    });

    const getArrangedExtent = () => {
        const room = getArrangedRoom();

        if (room === undefined) return 0;

        return getSizeAnchor() === "width" ? room.width : room.height;
    };

    const getPacker = createMemo(() => {
        const settings = getPackerSettings();
        const room = getArrangedRoom();

        return MosaicUtils.selectPacker({
            ...settings,
            targetAspectRatio: settings.targetAspectRatio === "container" ? room : settings.targetAspectRatio,
        });
    });

    const getLayout = createMemo(() =>
        MosaicUtils.computeLayout({
            sizes: getSizes(),
            anchoredExtent: getArrangedExtent(),
            sizeAnchor: getSizeAnchor(),
            gap: getGap(),
            computePlacements: getPacker(),
        }),
    );

    const getFit = createMemo(() =>
        getIsFillingRoom()
            ? MosaicUtils.computeFit(getLayout(), getSizeAnchor(), getRootSize())
            : MosaicUtils.IDENTITY_FIT,
    );

    createEffect(
        on(
            () => getIsFillingRoom() && getRootSize().width > 0 && getRootSize().height <= 0,
            (isRoomFlat) => {
                if (isRoomFlat) MosaicUtils.warnIfNoRoomHeight("Mosaic", untrack(getRootSize));
            },
        ),
    );

    const getRepack = createMemo<{ room: Size2d | undefined; scale: number; isRepack: boolean } | undefined>(
        (previous) => {
            getLayout();

            const room = getArrangedRoom();
            const scale = getFit().scale;
            const isSameRoom = previous?.room?.width === room?.width && previous?.room?.height === room?.height;

            return { room, scale, isRepack: isSameRoom && previous?.scale === scale };
        },
    );

    const getRectByIndex = createMemo(
        () =>
            new Map(
                getLayout().placements.map((placement) => [placement.index, MosaicUtils.fitRect(placement, getFit())]),
            ),
    );

    const getSlots = createMemo(() => assignSlots(access(props.items)));

    const getIndexBySlot = createMemo(() => new Map(getSlots().map((slot, index) => [slot, index])));

    const getOrder = createMemo<number[], undefined>(
        () => MosaicUtils.computeOrder(getLayout().placements, getSizes().length),
        undefined,
        { equals: ObjectUtils.isSameArray },
    );

    const getSlotOrder = createMemo<object[], undefined>(
        () => getOrder().flatMap((index) => getSlots()[index] ?? []),
        undefined,
        { equals: ObjectUtils.isSameArray },
    );

    const getRovingIndex = createMemo(() => {
        const focused = getFocusedSlot();
        const index = focused === undefined ? undefined : getIndexBySlot().get(focused);

        if (index !== undefined && getRectByIndex().has(index)) return index;

        return getLayout().placements[0]?.index;
    });

    createComputed(
        on(getSlotOrder, () => {
            const active = document.activeElement;

            refocusTarget = active instanceof HTMLElement && getRootRef()?.contains(active) ? active : undefined;
        }),
    );

    createEffect(
        on(
            getSlotOrder,
            () => {
                const target = refocusTarget;

                refocusTarget = undefined;

                if (target?.isConnected && document.activeElement !== target) target.focus({ preventScroll: true });
            },
            { defer: true },
        ),
    );

    const addMeasuredElement = (element: HTMLElement, getIndex: Accessor<number>) => {
        setMeasuredElements((elements) => new Map(elements).set(element, getIndex));

        onCleanup(() => {
            setMeasuredElements((elements) => {
                const next = new Map(elements);

                next.delete(element);

                return next;
            });
        });
    };

    const focusIndex = (index: number) => {
        const slot = getSlots()[index];

        if (slot === undefined) return;

        setFocusedSlot(slot);
        buttonRefs.get(slot)?.focus();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
        if (!getIsWalked()) return;

        const from = getRovingIndex();

        if (from === undefined) return;

        if (NavigatorUtils.getIsActivationKey(e.key)) {
            e.preventDefault();
            props.onActivate?.(from);

            return;
        }

        const step = MosaicUtils.getStepForKey(e.key);

        if (step === undefined) return;

        const next = MosaicUtils.computeStepIndex(step, from, getLayout().placements);

        if (next === undefined) return;

        e.preventDefault();
        focusIndex(next);
    };

    return (
        <div
            ref={setRootRef}
            class={styles.mosaicRoot}
            style={MosaicUtils.computeRootSize(getSizeAnchor(), getLayout().freeExtent, getIsFillingRoom())}
            role={getIsWalked() ? "list" : undefined}
            aria-label={getIsWalked() ? access(props.ariaLabel) : undefined}
            onKeyDown={(e) => handleKeyDown(e)}
        >
            <For each={getSlotOrder()}>
                {(slot, getReadingIndex) => {
                    const getIndex = createMemo(() => getIndexBySlot().get(slot) ?? MosaicConst.NOT_PLACED);
                    const getIsPlaced = createMemo(() => getRectByIndex().has(getIndex()));
                    const getRect = createMemo(() => getRectByIndex().get(getIndex()) ?? MosaicConst.EMPTY_RECT);

                    const [getIsFocusVisible, setIsFocusVisible] = createSignal(false);

                    let tileRef: HTMLElement | undefined;
                    let glide: Animation | undefined;
                    let shownRect: Rect | undefined;

                    const glideTo = (element: HTMLElement, from: Rect, to: Rect) => {
                        glide = MosaicUtils.glideTile({
                            element,
                            glide,
                            from,
                            to,
                            isSized: getIsScaled(),
                            durationMs: getGlideDurationMs(),
                            isRepack: getRepack()?.isRepack ?? false,
                        });
                    };

                    createEffect(() => {
                        const rect = getRect();
                        const isPlaced = getIsPlaced();

                        untrack(() => {
                            const from = shownRect;

                            shownRect = isPlaced ? rect : undefined;

                            if (!tileRef) return;

                            if (from === undefined || !isPlaced) {
                                glide?.cancel();
                                glide = undefined;

                                return;
                            }

                            glideTo(tileRef, from, rect);
                        });
                    });

                    onCleanup(() => {
                        glide?.cancel();
                        buttonRefs.delete(slot);
                    });

                    const getContent = createMemo(() => {
                        const content = props.renderItem(
                            () => access(props.items)[getIndex()],
                            () => ({
                                index: getIndex(),
                                readingIndex: getReadingIndex(),
                                itemCount: getSizes().length,
                                rect: getRect(),
                                isFocusVisible: getIsFocusVisible(),
                            }),
                        );

                        return getIsScaled() ? (
                            content
                        ) : (
                            <div
                                ref={(element) => addMeasuredElement(element, getIndex)}
                                class={styles.mosaicMeasuredItem}
                            >
                                {content}
                            </div>
                        );
                    });

                    return (
                        <div
                            ref={(element) => {
                                tileRef = element;
                            }}
                            class={styles.mosaicItem}
                            classList={{ [styles.mosaicSizedItem]: getIsScaled() }}
                            style={MosaicUtils.computeTileStyle(getRect(), getIsPlaced(), getIsScaled())}
                            role={getIsWalked() ? "listitem" : undefined}
                        >
                            {getIsWalked() ? (
                                <div
                                    ref={(element) => {
                                        buttonRefs.set(slot, element);
                                    }}
                                    class={styles.mosaicTileButton}
                                    role="button"
                                    tabindex={getIndex() === getRovingIndex() ? 0 : -1}
                                    onFocus={(e) => {
                                        setFocusedSlot(slot);
                                        setIsFocusVisible(e.currentTarget.matches(":focus-visible"));
                                    }}
                                    onKeyDown={(e) => setIsFocusVisible(e.currentTarget.matches(":focus-visible"))}
                                    onBlur={() => setIsFocusVisible(false)}
                                    onClick={() => {
                                        setFocusedSlot(slot);
                                        props.onActivate?.(getIndex());
                                    }}
                                >
                                    {getContent()}
                                </div>
                            ) : (
                                getContent()
                            )}
                        </div>
                    );
                }}
            </For>
        </div>
    );
};
