import { type MaybeRefOrGetter, toValue } from "vue";

import { type DismisserLayerDefs, DismisserUtils } from "@thewaver/ss-components";

import { watchAfterRender } from "../../Utils/effectUtils";

/** The Vue side of `DismisserUtils`: a layer registered for as long as it is open. */
export namespace DismisserVueUtils {
    /**
     * Registers a layer to be dismissed for as long as it is open.
     *
     * `DismisserUtils.addLayer` following `isOpen`: added when the layer opens, removed when it closes or unmounts.
     * The layer takes its place on the stack when it opens, so layers opened later sit above it.
     *
     * Must run inside a component's `setup`.
     *
     * @param isOpen Whether the layer is currently open. Nothing is listened for while it is closed.
     * @param defs The layer's own elements, and what to do when it is dismissed. Read when a press, a focus move or
     * Escape arrives, so they should read the component's current state rather than a copy of it. `isPassive` marks a
     * layer that takes no input of its own, which `DismisserUtils.getTopLayer` skips, and `group` names a set of
     * layers of which only the topmost should act; both are read once.
     * @returns The layer as it is registered, the same object for the component's whole life: the one to hand
     * `ShortcutUtils.addBinding` for a shortcut that answers only while this layer is on top, since a binding finds its
     * layer by identity.
     */
    export const useLayer = (isOpen: MaybeRefOrGetter<boolean>, defs: DismisserLayerDefs) => {
        const layer: DismisserLayerDefs = {
            getRoots: () => defs.getRoots(),
            onDismiss: (reason) => defs.onDismiss(reason),
            isPassive: defs.isPassive,
            group: defs.group,
        };

        watchAfterRender([() => toValue(isOpen)], ([isShown]) => {
            if (!isShown) return;

            return DismisserUtils.addLayer(layer);
        });

        return layer;
    };
}
