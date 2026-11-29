import { useMemo, useState } from "react";

import {
    MOSAIC_DEFAULTS,
    MOSAIC_ORIENTATIONS,
    MOSAIC_RESIZINGS,
    type MosaicOrientation,
    type MosaicResizing,
    type MosaicSizeAnchor,
} from "@thewaver/ss-components-react";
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
import { useMosaicsControls } from "../Mosaics.utils";
import { PageMosaicsPanel } from "../MosaicsPanel";
import type { MosaicSharedProps } from "../MosaicsReact.types";
import { CollageExample } from "./Examples/Collage";
import { ImagesExample } from "./Examples/Images";
import { RaggedExample } from "./Examples/Ragged";

const toFixedSideResize = (sizeAnchor: MosaicSizeAnchor) => (sizeAnchor === "width" ? "horizontal" : "vertical");

const toShownOrientation = (orientation: MosaicOrientation | undefined, sizeAnchor: MosaicSizeAnchor) =>
    orientation ?? (sizeAnchor === "width" ? "horizontal" : "vertical");

const ShapeKeyKnob = (props: {
    shapeKey: MosaicImages.SampleTargetKey;
    onChange: (key: MosaicImages.SampleTargetKey) => void;
}) => (
    <PageProp itemKey={"shapeKey"} {...ImageMosaicKnobs.SHAPE_KEY_TEXT}>
        <PageSelectField
            value={props.shapeKey}
            values={MosaicImages.SAMPLE_TARGET_KEYS}
            width={FIELD_WIDTH}
            ariaLabel={"Target shape"}
            onChange={props.onChange}
        />
    </PageProp>
);

const OrientationKnob = (props: {
    orientation: MosaicOrientation | undefined;
    sizeAnchor: MosaicSizeAnchor;
    onChange: (orientation: MosaicOrientation) => void;
}) => (
    <PageProp itemKey={"orientation"} {...ImageMosaicKnobs.ORIENTATION_TEXT}>
        <PageSelectField
            value={toShownOrientation(props.orientation, props.sizeAnchor)}
            values={MOSAIC_ORIENTATIONS}
            width={FIELD_WIDTH}
            ariaLabel={"Orientation"}
            onChange={props.onChange}
        />
    </PageProp>
);

const ImagesExampleWrapper = (props: MosaicSharedProps) => {
    const [shapeKey, setShapeKey] = useState<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
    const [orientation, setOrientation] = useState<MosaicOrientation>();
    const [isDecorated, setIsDecorated] = useState(ImageMosaicKnobs.STARTING_IS_DECORATED);
    const [resizing, setResizing] = useState<MosaicResizing>(MOSAIC_DEFAULTS.resizing);

    const isFillingRoom = resizing === "scale" || shapeKey === "container";

    const sources = useMemo(() => MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount), [props.itemCount]);

    return (
        <>
            <PageMeasureBox
                width={isFillingRoom || props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
                height={isFillingRoom || props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
                resize={isFillingRoom ? "both" : toFixedSideResize(props.sizeAnchor)}
            >
                <ImagesExample
                    sources={sources}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    shapeKey={shapeKey}
                    orientation={orientation}
                    resizing={resizing}
                    isDecorated={isDecorated}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <ShapeKeyKnob shapeKey={shapeKey} onChange={setShapeKey} />

                <OrientationKnob orientation={orientation} sizeAnchor={props.sizeAnchor} onChange={setOrientation} />

                <PageProp itemKey={"isDecorated"} {...ImageMosaicKnobs.IS_DECORATED_TEXT}>
                    <PageCheckField value={isDecorated} ariaLabel={"Wrapped"} onChange={setIsDecorated} />
                </PageProp>

                <PageProp itemKey={"resizing"} {...ImageMosaicKnobs.RESIZING_TEXT}>
                    <PageSelectField
                        value={resizing}
                        values={MOSAIC_RESIZINGS}
                        width={FIELD_WIDTH}
                        ariaLabel={"Resizing"}
                        onChange={setResizing}
                    />
                </PageProp>
            </PageExampleKnobs>
        </>
    );
};

const RaggedExampleWrapper = (props: MosaicSharedProps) => {
    const [shapeKey, setShapeKey] = useState<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);
    const [orientation, setOrientation] = useState<MosaicOrientation>();
    const [isReordered, setIsReordered] = useState(MOSAIC_DEFAULTS.isReordered);
    const [origin, setOrigin] = useState(MosaicKnobs.STARTING_ORIGIN);

    const isFillingRoom = shapeKey === "container";

    const sources = useMemo(() => MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount), [props.itemCount]);

    return (
        <>
            <PageMeasureBox
                width={isFillingRoom || props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
                height={isFillingRoom || props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
                resize={isFillingRoom ? "both" : toFixedSideResize(props.sizeAnchor)}
            >
                <RaggedExample
                    sources={sources}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    shapeKey={shapeKey}
                    orientation={orientation}
                    isReordered={isReordered}
                    origin={origin}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <ShapeKeyKnob shapeKey={shapeKey} onChange={setShapeKey} />

                <OrientationKnob orientation={orientation} sizeAnchor={props.sizeAnchor} onChange={setOrientation} />

                <PageProp itemKey={"isReordered"} {...ImageMosaicKnobs.IS_REORDERED_TEXT}>
                    <PageCheckField value={isReordered} ariaLabel={"Reordered"} onChange={setIsReordered} />
                </PageProp>

                <PageMosaicOriginKnobs
                    origin={origin}
                    axes={[toShownOrientation(orientation, props.sizeAnchor) === "horizontal" ? "x" : "y"]}
                    texts={MosaicKnobs.RAGGED_ORIGIN_TEXT}
                    onChange={setOrigin}
                />
            </PageExampleKnobs>
        </>
    );
};

const CollageExampleWrapper = (props: MosaicSharedProps) => {
    const [shapeKey, setShapeKey] = useState<MosaicImages.SampleTargetKey>(ImageMosaicKnobs.STARTING_SHAPE_KEY);

    const isFillingRoom = shapeKey === "container";

    const sources = useMemo(() => MosaicImages.SAMPLE_SOURCES.slice(0, props.itemCount), [props.itemCount]);

    return (
        <>
            <PageMeasureBox
                width={isFillingRoom || props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
                height={isFillingRoom || props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
                resize={isFillingRoom ? "both" : toFixedSideResize(props.sizeAnchor)}
            >
                <CollageExample
                    sources={sources}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    shapeKey={shapeKey}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <ShapeKeyKnob shapeKey={shapeKey} onChange={setShapeKey} />
            </PageExampleKnobs>
        </>
    );
};

export const ImageMosaicPage = () => {
    const controls = useMosaicsControls();

    const examples = [
        {
            key: "images",
            name: EXAMPLE_NAMES.images,
            readout: () =>
                "each row or column is scaled to fill the mosaic exactly, so the only size asked for is the shape the finished mosaic should come out closest to; drag the box's corner to resize it, and with Resizing on scale the finished arrangement is scaled instead of packed again",
            component: () => <ImagesExampleWrapper {...controls.sharedProps} />,
            path: `${EXAMPLES_ROOT}/Images.tsx`,
        },
        {
            key: "ragged",
            name: EXAMPLE_NAMES.ragged,
            readout: () =>
                "every row or column has one thickness and is as long as its pictures make it, so the inside has no holes and the far edge is uneven; the origin knob decides where each line sits, and reordering lets a picture move ahead into a short line",
            component: () => <RaggedExampleWrapper {...controls.sharedProps} />,
            path: `${EXAMPLES_ROOT}/Ragged.tsx`,
        },
        {
            key: "collage",
            name: EXAMPLE_NAMES.collage,
            readout: () =>
                "every picture keeps its shape but gets its own size, so together they fill the rectangle with no holes and no rows; two pictures of one shape can come out very different sizes",
            component: () => <CollageExampleWrapper {...controls.sharedProps} />,
            path: `${EXAMPLES_ROOT}/Collage.tsx`,
        },
    ];

    return (
        <>
            <PageMosaicsPanel controls={controls} />

            <PageExamples items={examples} layout={"flow"} />
        </>
    );
};
