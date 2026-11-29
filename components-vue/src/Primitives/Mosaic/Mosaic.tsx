import {
    type ComponentPublicInstance,
    type SlotsType,
    type VNodeChild,
    computed,
    defineComponent,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    shallowRef,
    watch,
} from "vue";

import type { MosaicItemState } from "@thewaver/ss-components";
import { MOSAIC_DEFAULTS, MosaicStyles, MosaicUtils, NavigatorUtils } from "@thewaver/ss-components";
import { MosaicConst } from "@thewaver/ss-components/internal";
import { ObjectUtils, type Rect, type Size2d } from "@thewaver/ss-utils";

import { ElementObserverVueUtils } from "../../Abstracts/ElementObserver/ElementObserverVue.utils";
import { MediaQueryMonitorVueUtils } from "../../Abstracts/MediaQueryMonitor/MediaQueryMonitorVue.utils";
import { watchAfterRender } from "../../Utils/effectUtils";
import { callSlot, declareProps } from "../../Utils/propUtils";
import { toElement, useStableList } from "../../Utils/refUtils";
import type { SlotsContext } from "../../Utils/typeUtils";
import type { MosaicProps, MosaicSlots } from "./Mosaic.types";

type MosaicTileSlots = {
    renderTile: (props: { index: number; state: MosaicItemState }) => VNodeChild;
};

type MosaicTileProps = {
    isSized: boolean;
    slot: object;
    index: number;
    readingIndex: number;
    itemCount: number;
    rect: Rect | undefined;
    isWalked: boolean;
    isTabStop: boolean;
    isRepack: boolean;
    glideDurationMs: number;
    setButtonRef: (slot: object, element: HTMLElement | null) => void;
    onFocusSlot: (slot: object) => void;
    onActivate: (index: number) => void;
};

const MosaicTile = defineComponent(
    (props: MosaicTileProps, { slots }: SlotsContext<MosaicTileSlots>) => {
        const tileRef = shallowRef<HTMLDivElement>();
        const isFocusVisible = shallowRef(false);

        let glide: Animation | undefined;
        let shownRect: Rect | undefined;

        watchAfterRender(
            [
                () => props.rect !== undefined,
                () => props.rect?.x,
                () => props.rect?.y,
                () => props.rect?.width,
                () => props.rect?.height,
            ],
            ([isPlaced]) => {
                const from = shownRect;
                const tile = tileRef.value;
                const rect = props.rect ?? MosaicConst.EMPTY_RECT;

                shownRect = isPlaced ? rect : undefined;

                if (!tile) return;

                if (from === undefined || !isPlaced) {
                    glide?.cancel();
                    glide = undefined;

                    return;
                }

                glide = MosaicUtils.glideTile({
                    element: tile,
                    glide,
                    from,
                    to: rect,
                    isSized: props.isSized,
                    durationMs: props.glideDurationMs,
                    isRepack: props.isRepack,
                });
            },
        );

        onBeforeUnmount(() => glide?.cancel());

        return () => {
            const isPlaced = props.rect !== undefined;
            const rect = props.rect ?? MosaicConst.EMPTY_RECT;

            const state: MosaicItemState = {
                index: props.index,
                readingIndex: props.readingIndex,
                itemCount: props.itemCount,
                rect,
                isFocusVisible: isFocusVisible.value,
            };

            const content = callSlot(slots.renderTile, { index: props.index, state });

            return (
                <div
                    ref={tileRef}
                    class={[MosaicStyles.mosaicItem, props.isSized ? MosaicStyles.mosaicSizedItem : ""]}
                    style={MosaicUtils.computeTileStyle(rect, isPlaced, props.isSized)}
                    role={props.isWalked ? "listitem" : undefined}
                >
                    {props.isWalked ? (
                        <div
                            ref={(target) => props.setButtonRef(props.slot, toElement(target) ?? null)}
                            class={MosaicStyles.mosaicTileButton}
                            role="button"
                            tabindex={props.isTabStop ? 0 : -1}
                            onFocus={(e) => {
                                props.onFocusSlot(props.slot);
                                isFocusVisible.value = (e.currentTarget as HTMLElement).matches(":focus-visible");
                            }}
                            onKeydown={(e) => {
                                isFocusVisible.value = (e.currentTarget as HTMLElement).matches(":focus-visible");
                            }}
                            onBlur={() => {
                                isFocusVisible.value = false;
                            }}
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
    },
    {
        name: "MosaicTile",
        props: declareProps<MosaicTileProps>({
            isSized: Boolean,
            slot: null,
            index: null,
            readingIndex: null,
            itemCount: null,
            rect: null,
            isWalked: Boolean,
            isTabStop: Boolean,
            isRepack: Boolean,
            glideDurationMs: null,
            setButtonRef: null,
            onFocusSlot: null,
            onActivate: null,
        }),
    },
);

export const Mosaic = defineComponent(
    <T,>(props: MosaicProps<T>, { slots }: SlotsContext<MosaicSlots<T>>) => {
        const getSizeAnchor = () => props.sizeAnchor ?? MOSAIC_DEFAULTS.sizeAnchor;
        const getGap = () => props.gap ?? MOSAIC_DEFAULTS.gap;
        const getTransitionDurationMs = () => props.transitionDurationMs ?? MOSAIC_DEFAULTS.transitionDurationMs;
        const getIsWalked = () => props.onActivate !== undefined;
        const getIsScaled = () => (props.sizing ?? MOSAIC_DEFAULTS.sizing) === "scaled";
        const getIsFitted = () => getIsScaled() && (props.resizing ?? MOSAIC_DEFAULTS.resizing) === "scale";
        const getIsAimedAtRoom = () => getIsScaled() && props.targetAspectRatio === "container";
        const getIsFillingRoom = () => getIsFitted() || getIsAimedAtRoom();

        const prefersReducedMotion = MediaQueryMonitorVueUtils.useReducedMotion(
            () => getTransitionDurationMs() <= MosaicConst.NO_TRANSITION_MS,
        );

        const rootRef = shallowRef<HTMLDivElement>();
        const buttonRefs = new Map<object, HTMLElement>();
        const measuredByIndex = new Map<number, HTMLElement>();
        const slotIds = new WeakMap<object, number>();
        const assignSlots = MosaicUtils.createSlotKeeper();
        const focusedSlot = shallowRef<object>();
        const measuredElements = shallowRef<Array<HTMLElement | undefined>>([]);

        let nextSlotId = 0;
        let refocusTarget: HTMLElement | undefined;
        let lastRepack: { room: Size2d | undefined; scale: number } | undefined;
        let latestRoom: Size2d = { width: 0, height: 0 };

        const collectMeasured = () => {
            const next = getIsScaled()
                ? []
                : Array.from({ length: props.items.length }, (_, index) => measuredByIndex.get(index));

            if (!ObjectUtils.isSameArray(measuredElements.value, next)) measuredElements.value = next;
        };

        onMounted(collectMeasured);
        onUpdated(collectMeasured);

        const measuredSizes = ElementObserverVueUtils.useBorderBoxSizes(measuredElements, getIsScaled);
        const rootSize = ElementObserverVueUtils.useBorderBoxSize(rootRef);

        watch(
            rootSize,
            (size) => {
                latestRoom = size;
            },
            { immediate: true, flush: "sync" },
        );

        const sizes = computed(() =>
            getIsScaled()
                ? props.items.map((item) => props.computeAspectRatio?.(item) ?? MosaicConst.EMPTY_SIZE)
                : props.items.map((_, index) => measuredSizes.value[index] ?? MosaicConst.EMPTY_SIZE),
        );

        const packerSettings = computed(() => ({
            sizing: props.sizing,
            contour: props.contour,
            origin: props.origin,
            targetAspectRatio: props.targetAspectRatio,
            sizeAnchor: getSizeAnchor(),
            orientation: props.orientation,
            isReordered: props.isReordered,
        }));

        const arrangedRoom = computed<Size2d | undefined>((previous) => {
            void sizes.value;
            void packerSettings.value;
            void getGap();

            const isFrozen = getIsFitted() && previous !== undefined && previous.width > 0;

            return isFrozen ? latestRoom : rootSize.value;
        });

        const packer = computed(() => {
            const settings = packerSettings.value;
            const room = arrangedRoom.value;

            return MosaicUtils.selectPacker({
                ...settings,
                targetAspectRatio: settings.targetAspectRatio === "container" ? room : settings.targetAspectRatio,
            });
        });

        const layout = computed(() => {
            const room = arrangedRoom.value;

            return MosaicUtils.computeLayout({
                sizes: sizes.value,
                anchoredExtent: room === undefined ? 0 : getSizeAnchor() === "width" ? room.width : room.height,
                sizeAnchor: getSizeAnchor(),
                gap: getGap(),
                computePlacements: packer.value,
            });
        });

        const fit = computed(() =>
            getIsFillingRoom()
                ? MosaicUtils.computeFit(layout.value, getSizeAnchor(), rootSize.value)
                : MosaicUtils.IDENTITY_FIT,
        );

        const rememberRepack = () => {
            lastRepack = { room: arrangedRoom.value, scale: fit.value.scale };
        };

        onMounted(rememberRepack);
        onUpdated(rememberRepack);

        watch(
            () => getIsFillingRoom() && rootSize.value.width > 0 && rootSize.value.height <= 0,
            (isRoomFlat) => {
                if (isRoomFlat) MosaicUtils.warnIfNoRoomHeight("Mosaic", rootSize.value);
            },
        );

        const rectByIndex = computed(
            () =>
                new Map(
                    layout.value.placements.map((placement) => [
                        placement.index,
                        MosaicUtils.fitRect(placement, fit.value),
                    ]),
                ),
        );

        const tileSlots = useStableList(() => assignSlots(props.items));

        const indexBySlot = computed(() => new Map(tileSlots.value.map((slot, index) => [slot, index])));

        const slotOrder = useStableList(() =>
            MosaicUtils.computeOrder(layout.value.placements, props.items.length).flatMap(
                (index) => tileSlots.value[index] ?? [],
            ),
        );

        watch(slotOrder, () => {
            const active = document.activeElement;

            refocusTarget = active instanceof HTMLElement && rootRef.value?.contains(active) ? active : undefined;
        });

        watch(
            slotOrder,
            () => {
                const target = refocusTarget;

                refocusTarget = undefined;

                if (target?.isConnected && document.activeElement !== target) target.focus({ preventScroll: true });
            },
            { flush: "post" },
        );

        const rovingIndex = computed(() => {
            const focusedIndex = focusedSlot.value === undefined ? undefined : indexBySlot.value.get(focusedSlot.value);

            return focusedIndex !== undefined && rectByIndex.value.has(focusedIndex)
                ? focusedIndex
                : layout.value.placements[0]?.index;
        });

        const getSlotId = (slot: object) => {
            const known = slotIds.get(slot);

            if (known !== undefined) return known;

            const id = nextSlotId++;

            slotIds.set(slot, id);

            return id;
        };

        const setButtonRef = (slot: object, element: HTMLElement | null) => {
            if (element) {
                buttonRefs.set(slot, element);
            } else {
                buttonRefs.delete(slot);
            }
        };

        const setMeasuredElement = (index: number, target: Element | ComponentPublicInstance | null) => {
            const element = toElement(target);

            if (element) {
                measuredByIndex.set(index, element);

                return;
            }

            measuredByIndex.delete(index);
        };

        const setFocusedSlot = (slot: object) => {
            focusedSlot.value = slot;
        };

        const focusIndex = (index: number) => {
            const slot = tileSlots.value[index];

            if (slot === undefined) return;

            setFocusedSlot(slot);
            buttonRefs.get(slot)?.focus();
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const current = rovingIndex.value;

            if (!getIsWalked() || current === undefined) return;

            if (NavigatorUtils.getIsActivationKey(e.key)) {
                e.preventDefault();
                props.onActivate?.(current);

                return;
            }

            const step = MosaicUtils.getStepForKey(e.key);

            if (step === undefined) return;

            const next = MosaicUtils.computeStepIndex(step, current, layout.value.placements);

            if (next === undefined) return;

            e.preventDefault();
            focusIndex(next);
        };

        const renderTile = ({ index, state }: { index: number; state: MosaicItemState }) => {
            const content = callSlot(slots.renderItem, { item: props.items[index], state });

            if (getIsScaled()) return content;

            return (
                <div ref={(target) => setMeasuredElement(index, target)} class={MosaicStyles.mosaicMeasuredItem}>
                    {content}
                </div>
            );
        };

        return () => {
            const isWalked = getIsWalked();
            const isSized = getIsScaled();
            const room = arrangedRoom.value;
            const isRepack =
                lastRepack !== undefined &&
                lastRepack.room?.width === room?.width &&
                lastRepack.room?.height === room?.height &&
                lastRepack.scale === fit.value.scale;
            const glideDurationMs = prefersReducedMotion.value
                ? MosaicConst.NO_TRANSITION_MS
                : getTransitionDurationMs();

            return (
                <div
                    ref={rootRef}
                    class={MosaicStyles.mosaicRoot}
                    style={MosaicUtils.computeRootSize(getSizeAnchor(), layout.value.freeExtent, getIsFillingRoom())}
                    role={isWalked ? "list" : undefined}
                    aria-label={isWalked ? props.ariaLabel : undefined}
                    onKeydown={handleKeyDown}
                >
                    {slotOrder.value.map((slot, readingIndex) => {
                        const index = indexBySlot.value.get(slot) ?? MosaicConst.NOT_PLACED;

                        return (
                            <MosaicTile
                                key={getSlotId(slot)}
                                slot={slot}
                                index={index}
                                readingIndex={readingIndex}
                                itemCount={props.items.length}
                                rect={rectByIndex.value.get(index)}
                                isSized={isSized}
                                isWalked={isWalked}
                                isTabStop={index === rovingIndex.value}
                                isRepack={isRepack}
                                glideDurationMs={glideDurationMs}
                                setButtonRef={setButtonRef}
                                onFocusSlot={setFocusedSlot}
                                onActivate={(activated) => props.onActivate?.(activated)}
                            >
                                {{ renderTile }}
                            </MosaicTile>
                        );
                    })}
                </div>
            );
        };
    },
    {
        name: "Mosaic",
        slots: Object as SlotsType<MosaicSlots<any>>,
        props: declareProps<MosaicProps<unknown>>({
            sizeAnchor: null,
            gap: null,
            transitionDurationMs: null,
            items: null,
            sizing: null,
            origin: null,
            computeAspectRatio: null,
            targetAspectRatio: null,
            resizing: null,
            contour: null,
            orientation: null,
            isReordered: Boolean,
            ariaLabel: null,
            onActivate: null,
        }),
    },
);
