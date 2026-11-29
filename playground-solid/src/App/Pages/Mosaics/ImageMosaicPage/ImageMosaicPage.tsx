import { type Accessor, type Signal, createMemo, createSignal } from "solid-js";

import {
    MOSAIC_DEFAULTS,
    MOSAIC_ORIENTATIONS,
    MOSAIC_RESIZINGS,
    type MosaicOrientation,
    type MosaicResizing,
    type MosaicSizeAnchor,
    access,
} from "@thewaver/ss-components-solid";
import { ImageMosaicKnobs } from "@thewaver/ss-playground/App/Knobs/ImageMosaics.const";
import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import {
    EXAMPLES_ROOT,
    EXAMPLE_NAMES,
} from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/ImageMosaicPage.const";
import { MosaicImages } from "@thewaver/ss-playground/App/Pages/Mosaics/ImageMosaicPage/MosaicImages.const";
import { FIELD_WIDTH, MOSAIC_EXTENT } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import { PageExampleKnobs } from "../../../PageComponents/ExampleKnobs/ExampleKnobs";
import { PageExamples } from "../../../PageComponents/Examples/Examples";
import { PageCheckField, PageSelectField } from "../../../PageComponents/Field/Field";
import { PageMeasureBox } from "../../../PageComponents/MeasureBox/MeasureBox";
import { PageProp } from "../../../PageComponents/Prop/Prop";
import { PageMosaicOriginKnobs } from "../MosaicOriginKnobs";
import { createMosaicsControls } from "../Mosaics.utils";
import { PageMosaicsPanel } from "../MosaicsPanel";
import type { MosaicSharedProps } from "../MosaicsSolid.types";
import { CollageExample } from "./Examples/Collage";
import { ImagesExample } from "./Examples/Images";
import { RaggedExample } from "./Examples/Ragged";

const ShapeKeyKnob = (props: { shapeKey: Signal<MosaicImages.SampleTargetKey> }) => (
    <PageProp key={"shapeKey"} {...ImageMosaicKnobs.SHAPE_KEY_TEXT}>
        <PageSelectField
            value={props.shapeKey[0]}
            values={MosaicImages.SAMPLE_TARGET_KEYS}
            width={FIELD_WIDTH}
            ariaLabel={"Target shape"}
            onChange={(key) => props.shapeKey[1](() => key)}
        />
    </PageProp>
);

const toFixedSideResize = (sizeAnchor: MosaicSizeAnchor) => (sizeAnchor === "width" ? "horizontal" : "vertical");

const toShownOrientation = (orientation: MosaicOrientation | undefined, sizeAnchor: MosaicSizeAnchor) =>
    orientation ?? (sizeAnchor === "width" ? "horizontal" : "vertical");

const OrientationKnob = (props: {
    orientation: Signal<MosaicOrientation | undefined>;
    sizeAnchor: Accessor<MosaicSizeAnchor>;
}) => (
    <PageProp key={"orientation"} {...ImageMosaicKnobs.ORIENTATION_TEXT}>
        <PageSelectField
            value={() => toShownOrientation(props.orientation[0](), props.sizeAnchor())}
            values={MOSAIC_ORIENTATIONS}
            width={FIELD_WIDTH}
            ariaLabel={"Orientation"}
            onChange={(orientation) => props.orientation[1](() => orientation)}
        />
    </PageProp>
);

const ImagesExampleWrapper = (props: MosaicSharedProps) => {
    const shapeKeySignal = createSignal<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
    const orientationSignal = createSignal<MosaicOrientation>();
    const [getIsDecorated, setIsDecorated] = createSignal(ImageMosaicKnobs.STARTING_IS_DECORATED);
    const [getResizing, setResizing] = createSignal<MosaicResizing>(MOSAIC_DEFAULTS.resizing);

    const getIsFillingRoom = () => getResizing() === "scale" || shapeKeySignal[0]() === "container";

    const getSources = createMemo(() => MosaicImages.SAMPLE_SOURCES.slice(0, access(props.itemCount)));

    return (
        <>
            <PageMeasureBox
                width={getIsFillingRoom() || access(props.sizeAnchor) === "width" ? () => MOSAIC_EXTENT : undefined}
                height={getIsFillingRoom() || access(props.sizeAnchor) === "height" ? () => MOSAIC_EXTENT : undefined}
                resize={getIsFillingRoom() ? "both" : toFixedSideResize(access(props.sizeAnchor))}
            >
                <ImagesExample
                    sources={getSources}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    shapeKey={shapeKeySignal[0]}
                    orientation={orientationSignal[0]}
                    resizing={getResizing}
                    isDecorated={getIsDecorated}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <ShapeKeyKnob shapeKey={shapeKeySignal} />

                <OrientationKnob orientation={orientationSignal} sizeAnchor={() => access(props.sizeAnchor)} />

                <PageProp key={"isDecorated"} {...ImageMosaicKnobs.IS_DECORATED_TEXT}>
                    <PageCheckField value={getIsDecorated} ariaLabel={"Wrapped"} onChange={setIsDecorated} />
                </PageProp>

                <PageProp key={"resizing"} {...ImageMosaicKnobs.RESIZING_TEXT}>
                    <PageSelectField
                        value={getResizing}
                        values={MOSAIC_RESIZINGS}
                        width={FIELD_WIDTH}
                        ariaLabel={"Resizing"}
                        onChange={(resizing) => setResizing(() => resizing)}
                    />
                </PageProp>
            </PageExampleKnobs>
        </>
    );
};

const RaggedExampleWrapper = (props: MosaicSharedProps) => {
    const shapeKeySignal = createSignal<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
    const orientationSignal = createSignal<MosaicOrientation>();
    const [getIsReordered, setIsReordered] = createSignal(MOSAIC_DEFAULTS.isReordered);
    const originSignal = createSignal(MosaicKnobs.STARTING_ORIGIN);

    const getSources = createMemo(() => MosaicImages.SAMPLE_SOURCES.slice(0, access(props.itemCount)));

    return (
        <>
            <PageMeasureBox
                width={
                    shapeKeySignal[0]() === "container" || access(props.sizeAnchor) === "width"
                        ? () => MOSAIC_EXTENT
                        : undefined
                }
                height={
                    shapeKeySignal[0]() === "container" || access(props.sizeAnchor) === "height"
                        ? () => MOSAIC_EXTENT
                        : undefined
                }
                resize={shapeKeySignal[0]() === "container" ? "both" : toFixedSideResize(access(props.sizeAnchor))}
            >
                <RaggedExample
                    sources={getSources}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    shapeKey={shapeKeySignal[0]}
                    orientation={orientationSignal[0]}
                    isReordered={getIsReordered}
                    origin={originSignal[0]}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <ShapeKeyKnob shapeKey={shapeKeySignal} />

                <OrientationKnob orientation={orientationSignal} sizeAnchor={() => access(props.sizeAnchor)} />

                <PageProp key={"isReordered"} {...ImageMosaicKnobs.IS_REORDERED_TEXT}>
                    <PageCheckField value={getIsReordered} ariaLabel={"Reordered"} onChange={setIsReordered} />
                </PageProp>

                <PageMosaicOriginKnobs
                    origin={originSignal}
                    axes={[
                        toShownOrientation(orientationSignal[0](), access(props.sizeAnchor)) === "horizontal"
                            ? "x"
                            : "y",
                    ]}
                    texts={MosaicKnobs.RAGGED_ORIGIN_TEXT}
                />
            </PageExampleKnobs>
        </>
    );
};

const CollageExampleWrapper = (props: MosaicSharedProps) => {
    const shapeKeySignal = createSignal<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);

    const getSources = createMemo(() => MosaicImages.SAMPLE_SOURCES.slice(0, access(props.itemCount)));

    return (
        <>
            <PageMeasureBox
                width={
                    shapeKeySignal[0]() === "container" || access(props.sizeAnchor) === "width"
                        ? () => MOSAIC_EXTENT
                        : undefined
                }
                height={
                    shapeKeySignal[0]() === "container" || access(props.sizeAnchor) === "height"
                        ? () => MOSAIC_EXTENT
                        : undefined
                }
                resize={shapeKeySignal[0]() === "container" ? "both" : toFixedSideResize(access(props.sizeAnchor))}
            >
                <CollageExample
                    sources={getSources}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    shapeKey={shapeKeySignal[0]}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <ShapeKeyKnob shapeKey={shapeKeySignal} />
            </PageExampleKnobs>
        </>
    );
};

export const ImageMosaicPage = () => {
    const controls = createMosaicsControls();

    const getExamples = createMemo(() => [
        {
            key: "images",
            name: EXAMPLE_NAMES.images,
            readout: () =>
                "each row or column is scaled to fill the mosaic exactly, so the only size asked for is the shape the finished mosaic should come out closest to; drag the box's corner to resize it, and with Resizing on scale the finished arrangement is scaled instead of packed again",
            component: () => <ImagesExampleWrapper {...controls.getSharedProps()} />,
            path: `${EXAMPLES_ROOT}/Images.tsx`,
        },
        {
            key: "ragged",
            name: EXAMPLE_NAMES.ragged,
            readout: () =>
                "every row or column has one thickness and is as long as its pictures make it, so the inside has no holes and the far edge is uneven; the origin knob decides where each line sits, and reordering lets a picture move ahead into a short line",
            component: () => <RaggedExampleWrapper {...controls.getSharedProps()} />,
            path: `${EXAMPLES_ROOT}/Ragged.tsx`,
        },
        {
            key: "collage",
            name: EXAMPLE_NAMES.collage,
            readout: () =>
                "every picture keeps its shape but gets its own size, so together they fill the rectangle with no holes and no rows; two pictures of one shape can come out very different sizes",
            component: () => <CollageExampleWrapper {...controls.getSharedProps()} />,
            path: `${EXAMPLES_ROOT}/Collage.tsx`,
        },
    ]);

    return (
        <>
            <PageMosaicsPanel controls={controls} />

            <PageExamples items={getExamples} layout={"flow"} />
        </>
    );
};
