import { For } from "solid-js";

import { access } from "@thewaver/ss-components-solid";
import { DEFAULT_RANGE_CONTENT_LENGTH } from "@thewaver/ss-playground/App/StyledComponents/RangeContent/RangeContent.const";
import * as styles from "@thewaver/ss-playground/App/StyledComponents/RangeContent/RangeContent.css";
import { themeVars } from "@thewaver/ss-playground/App/Theme.css";
import { assignInlineVars } from "@vanilla-extract/dynamic";

import { useLayerClass } from "../Layer/Layer.context";
import type { RangeContentProps } from "./RangeContentSolid.types";

const travel = (ratio: number) => `calc(${ratio} * (100% - ${styles.RANGE_THUMB_SIZE}px))`;

const center = (ratio: number) =>
    `calc(${ratio} * (100% - ${styles.RANGE_THUMB_SIZE}px) + ${styles.RANGE_THUMB_SIZE * 0.5}px)`;

export const PageRangeContent = (props: RangeContentProps) => {
    const getLayerClass = useLayerClass();

    const getOrientation = () => access(props.renderProps).orientation;

    const getIsPair = () => access(props.renderProps).ratios.length > 1;

    const getLength = () => access(props.length) ?? DEFAULT_RANGE_CONTENT_LENGTH;

    const getFillStart = () => (getIsPair() ? center(access(props.renderProps).fill.start) : "0px");

    const getFillSpan = () => `calc(${center(access(props.renderProps).fill.end)} - ${getFillStart()})`;

    return (
        <div
            class={styles.rangeContent}
            style={{
                ...(getOrientation() === "vertical" ? { height: `${getLength()}px` } : { width: `${getLength()}px` }),
                ...assignInlineVars({
                    [themeVars.styles.startValue]: `${access(props.renderProps).fill.start}`,
                    [themeVars.styles.endValue]: `${access(props.renderProps).fill.end}`,
                }),
            }}
            classList={{
                [styles.rangeContentVariants[getOrientation()]]: true,
                [getLayerClass()]: true,
                [styles.isDisabled]: access(props.renderProps).isDisabled,
            }}
        >
            <div
                class={styles.rangeTrack}
                classList={{
                    [styles.rangeTrackVariants[getOrientation()]]: true,
                    [styles.hasError]: access(props.renderProps).hasError,
                }}
            />

            <div
                class={styles.rangeFill}
                classList={{
                    [styles.rangeFillVariants[getOrientation()]]: true,
                    [styles.hasError]: access(props.renderProps).hasError,
                    [styles.isStart]: !getIsPair(),
                }}
                style={
                    getOrientation() === "vertical"
                        ? { bottom: getFillStart(), height: getFillSpan() }
                        : { "inset-inline-start": getFillStart(), "width": getFillSpan() }
                }
            />

            <For each={access(props.renderProps).ratios}>
                {(ratio, getIndex) => (
                    <div
                        class={styles.rangeThumb}
                        classList={{
                            [styles.rangeThumbVariants[getOrientation()]]: true,
                            [styles.isFocused]: access(props.renderProps).focusVisibleThumb === getIndex(),
                            [styles.hasError]: access(props.renderProps).hasError,
                            [styles.isStart]: getIsPair() && getIndex() === 0,
                            [styles.isEnd]: getIsPair() && getIndex() === 1,
                        }}
                        style={
                            getOrientation() === "vertical"
                                ? { bottom: travel(ratio) }
                                : { "inset-inline-start": travel(ratio) }
                        }
                    />
                )}
            </For>
        </div>
    );
};
