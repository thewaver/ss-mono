import type { ParentProps } from "solid-js";

import { access } from "@thewaver/ss-components-solid";
import * as styles from "@thewaver/ss-playground/App/StyledComponents/MosaicContent/MosaicContent.css";

import { useLayerClass } from "../Layer/Layer.context";
import type { PageMosaicLinkProps, PageMosaicTileProps } from "./MosaicContentSolid.types";

const toPixels = (length: number | undefined) => (length === undefined ? undefined : `${length}px`);

export const PageMosaicTile = (props: ParentProps<PageMosaicTileProps>) => {
    const getLayerClass = useLayerClass();

    return (
        <div
            class={[
                styles.mosaicTile,
                styles.mosaicTileFamily[
                    styles.PAGE_MOSAIC_FAMILIES[access(props.state).index % styles.PAGE_MOSAIC_FAMILIES.length]
                ],
                getLayerClass(),
            ].join(" ")}
            style={{ width: toPixels(access(props.width)), height: toPixels(access(props.height)) }}
        >
            <div class={styles.mosaicTileName}>{props.children}</div>

            <div class={styles.mosaicTileReading}>
                {`reads ${access(props.state).readingIndex + 1} of ${access(props.state).itemCount}`}
            </div>
        </div>
    );
};

export const PageMosaicLink = (props: ParentProps<PageMosaicLinkProps>) => {
    const getLayerClass = useLayerClass();

    return (
        <a class={[styles.mosaicLink, getLayerClass()].join(" ")} href={access(props.href)}>
            {props.children}

            <span class={styles.mosaicCaption}>{access(props.caption)}</span>
        </a>
    );
};
