<script lang="ts" generics="T">
    import { untrack } from "svelte";
    import type { Attachment } from "svelte/attachments";
    import { SvelteMap } from "svelte/reactivity";

    import {
        MOSAIC_DEFAULTS,
        type MosaicItemState,
        MosaicUtils,
        NavigatorUtils,
        MosaicStyles as styles,
    } from "@thewaver/ss-components";
    import { MosaicConst } from "@thewaver/ss-components/internal";
    import { ObjectUtils, type Size2d } from "@thewaver/ss-utils";

    import { ElementObserverSvelteUtils } from "../../Abstracts/ElementObserver/ElementObserverSvelte.utils.svelte.js";
    import { MediaQueryMonitorSvelteUtils } from "../../Abstracts/MediaQueryMonitor/MediaQueryMonitorSvelte.utils.svelte.js";
    import { watchChange } from "../../Utils/effectUtils.svelte.js";
    import { toStyle } from "../../Utils/styleUtils.js";
    import type { MosaicProps } from "./Mosaic.types.js";
    import MosaicTile from "./MosaicTile.svelte";

    let props: MosaicProps<T> = $props();

    const sizeAnchor = $derived(props.sizeAnchor ?? MOSAIC_DEFAULTS.sizeAnchor);
    const gap = $derived(props.gap ?? MOSAIC_DEFAULTS.gap);
    const transitionDurationMs = $derived(props.transitionDurationMs ?? MOSAIC_DEFAULTS.transitionDurationMs);
    const isWalked = $derived(props.onActivate !== undefined);
    const isScaled = $derived((props.sizing ?? MOSAIC_DEFAULTS.sizing) === "scaled");
    const isFitted = $derived(isScaled && (props.resizing ?? MOSAIC_DEFAULTS.resizing) === "scale");
    const isAimedAtRoom = $derived(isScaled && props.targetAspectRatio === "container");
    const isFillingRoom = $derived(isFitted || isAimedAtRoom);

    const getPrefersReducedMotion = MediaQueryMonitorSvelteUtils.createReducedMotion(
        () => transitionDurationMs <= MosaicConst.NO_TRANSITION_MS,
    );

    const glideDurationMs = $derived(getPrefersReducedMotion() ? MosaicConst.NO_TRANSITION_MS : transitionDurationMs);

    let root = $state<HTMLDivElement>();
    let focusedSlot = $state.raw<object>();

    const buttonRefs = new Map<object, HTMLElement>();
    const measuredByIndex = new SvelteMap<number, HTMLElement>();
    const slotIds = new WeakMap<object, number>();
    const assignSlots = MosaicUtils.createSlotKeeper();

    let nextSlotId = 0;
    let refocusTarget: HTMLElement | undefined;

    const getRootSize = ElementObserverSvelteUtils.createBorderBoxSizeObserver(() => root);

    const measuredElements = $derived(
        isScaled ? [] : Array.from({ length: props.items.length }, (_, index) => measuredByIndex.get(index)),
    );

    const getMeasuredSizes = ElementObserverSvelteUtils.createBorderBoxSizeListObserver(() => measuredElements);

    const sizes = $derived(
        isScaled
            ? props.items.map((item) => props.computeAspectRatio?.(item) ?? MosaicConst.EMPTY_SIZE)
            : props.items.map((_, index) => getMeasuredSizes()[index] ?? MosaicConst.EMPTY_SIZE),
    );

    const packerSettings = $derived({
        sizing: props.sizing,
        contour: props.contour,
        origin: props.origin,
        targetAspectRatio: props.targetAspectRatio,
        sizeAnchor,
        orientation: props.orientation,
        isReordered: props.isReordered,
    });

    let lastArrangedRoom: Size2d | undefined;

    const arrangedRoom = $derived.by(() => {
        sizes;
        packerSettings;
        gap;

        const isFrozen = isFitted && lastArrangedRoom !== undefined && lastArrangedRoom.width > 0;
        const room = isFrozen ? untrack(getRootSize) : getRootSize();

        lastArrangedRoom = room;

        return room;
    });

    const packer = $derived(
        MosaicUtils.selectPacker({
            ...packerSettings,
            targetAspectRatio:
                packerSettings.targetAspectRatio === "container" ? arrangedRoom : packerSettings.targetAspectRatio,
        }),
    );

    const layout = $derived(
        MosaicUtils.computeLayout({
            sizes,
            anchoredExtent: sizeAnchor === "width" ? arrangedRoom.width : arrangedRoom.height,
            sizeAnchor,
            gap,
            computePlacements: packer,
        }),
    );

    const fit = $derived(
        isFillingRoom ? MosaicUtils.computeFit(layout, sizeAnchor, getRootSize()) : MosaicUtils.IDENTITY_FIT,
    );

    let lastRepack: { room: Size2d; scale: number } | undefined;

    const isRepack = $derived.by(() => {
        const room = arrangedRoom;
        const scale = fit.scale;
        const isSame =
            lastRepack !== undefined &&
            lastRepack.room.width === room.width &&
            lastRepack.room.height === room.height &&
            lastRepack.scale === scale;

        lastRepack = { room, scale };

        return isSame;
    });

    watchChange(
        () => isFillingRoom && getRootSize().width > 0 && getRootSize().height <= 0,
        (isRoomFlat) => {
            if (isRoomFlat) MosaicUtils.warnIfNoRoomHeight("Mosaic", untrack(getRootSize));
        },
    );

    const rectByIndex = $derived(
        new Map(layout.placements.map((placement) => [placement.index, MosaicUtils.fitRect(placement, fit)])),
    );

    const slots = $derived(assignSlots(props.items));

    const indexBySlot = $derived(new Map(slots.map((slot, index) => [slot, index])));

    let lastSlotOrder: object[] = [];

    const slotOrder = $derived.by(() => {
        const next = MosaicUtils.computeOrder(layout.placements, props.items.length).flatMap(
            (index) => slots[index] ?? [],
        );

        if (ObjectUtils.isSameArray(lastSlotOrder, next)) return lastSlotOrder;

        lastSlotOrder = next;

        return next;
    });

    const rovingIndex = $derived.by(() => {
        const index = focusedSlot === undefined ? undefined : indexBySlot.get(focusedSlot);

        if (index !== undefined && rectByIndex.has(index)) return index;

        return layout.placements[0]?.index;
    });

    $effect.pre(() => {
        slotOrder;

        untrack(() => {
            const active = document.activeElement;

            refocusTarget = active instanceof HTMLElement && root?.contains(active) ? active : undefined;
        });
    });

    watchChange(
        () => slotOrder,
        () => {
            const target = refocusTarget;

            refocusTarget = undefined;

            if (target?.isConnected && document.activeElement !== target) target.focus({ preventScroll: true });
        },
    );

    const getSlotId = (slot: object) => {
        const known = slotIds.get(slot);

        if (known !== undefined) return known;

        const id = nextSlotId++;

        slotIds.set(slot, id);

        return id;
    };

    const attachButton =
        (slot: object): Attachment<HTMLElement> =>
        (element) => {
            buttonRefs.set(slot, element);

            return () => {
                if (buttonRefs.get(slot) === element) buttonRefs.delete(slot);
            };
        };

    const attachMeasured =
        (index: number): Attachment<HTMLElement> =>
        (element) => {
            untrack(() => measuredByIndex.set(index, element));

            return () => {
                untrack(() => {
                    if (measuredByIndex.get(index) === element) measuredByIndex.delete(index);
                });
            };
        };

    const focusIndex = (index: number) => {
        const slot = slots[index];

        if (slot === undefined) return;

        focusedSlot = slot;
        buttonRefs.get(slot)?.focus();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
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
</script>

{#snippet renderTile(index: number, state: MosaicItemState)}
    {#if isScaled}
        {@render props.renderItem(props.items[index], state)}
    {:else}
        <div {@attach attachMeasured(index)} class={styles.mosaicMeasuredItem}>
            {@render props.renderItem(props.items[index], state)}
        </div>
    {/if}
{/snippet}

<div
    bind:this={root}
    class={styles.mosaicRoot}
    style={toStyle(MosaicUtils.computeRootSize(sizeAnchor, layout.freeExtent, isFillingRoom))}
    role={isWalked ? "list" : undefined}
    aria-label={isWalked ? props.ariaLabel : undefined}
    onkeydown={handleKeyDown}
>
    {#each slotOrder as slot, readingIndex (getSlotId(slot))}
        {@const index = indexBySlot.get(slot) ?? MosaicConst.NOT_PLACED}
        <MosaicTile
            {index}
            {readingIndex}
            itemCount={props.items.length}
            rect={rectByIndex.get(index)}
            isSized={isScaled}
            {isWalked}
            isTabStop={index === rovingIndex}
            {isRepack}
            {glideDurationMs}
            {renderTile}
            attachButton={attachButton(slot)}
            onFocusSlot={() => {
                focusedSlot = slot;
            }}
            onActivate={(activated) => props.onActivate?.(activated)}
        />
    {/each}
</div>
