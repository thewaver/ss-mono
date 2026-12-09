import { useEffect, useMemo } from "react";

import { type DismisserLayerDefs, DismisserUtils } from "@thewaver/ss-components";

import { useLatest } from "../../Utils/refUtils";

/** The React side of `DismisserUtils`: a layer registered for as long as it is open. */
export namespace DismisserReactUtils {
    /**
     * Registers a layer to be dismissed for as long as it is open.
     *
     * `DismisserUtils.addLayer` following `isOpen`: added when the layer opens, removed when it closes or unmounts.
     * The layer takes its place on the stack when it opens, so layers opened later sit above it.
     *
     * @param isOpen Whether the layer is currently open. Nothing is listened for while it is closed.
     * @param defs The layer's own elements, and what to do when it is dismissed. Read when a press, a focus move
     * or Escape arrives, so this render's are always the ones used. `isPassive`, for a layer that takes no input of
     * its own, and `group`, for layers of which only the topmost should act, are read when the layer opens.
     * @returns The layer as it is registered, the same object for the component's whole life: the one to hand
     * `ShortcutUtils.addBinding` for a shortcut that answers only while this layer is on top, since a binding finds its
     * layer by identity.
     */
    export const useLayer = (isOpen: boolean, defs: DismisserLayerDefs) => {
        const latest = useLatest(defs);

        const layer = useMemo<DismisserLayerDefs>(
            () => ({
                getRoots: () => latest.current.getRoots(),
                onDismiss: (reason) => latest.current.onDismiss(reason),
            }),
            [latest],
        );

        useEffect(() => {
            if (!isOpen) return;

            layer.isPassive = latest.current.isPassive;
            layer.group = latest.current.group;

            return DismisserUtils.addLayer(layer);
        }, [isOpen, latest, layer]);

        return layer;
    };
}
