import { createMemo, createSignal } from "solid-js";

import { access } from "@thewaver/ss-components-solid";
import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import {
    EXAMPLES_ROOT,
    EXAMPLE_NAMES,
} from "@thewaver/ss-playground/App/Pages/Mosaics/ElementMosaicPage/ElementMosaicPage.const";
import { MOSAIC_EXTENT, TILES } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import { PageExampleKnobs } from "../../../PageComponents/ExampleKnobs/ExampleKnobs";
import { PageExamples } from "../../../PageComponents/Examples/Examples";
import { PageMeasureBox } from "../../../PageComponents/MeasureBox/MeasureBox";
import { PageMosaicOriginKnobs } from "../MosaicOriginKnobs";
import { createMosaicsControls } from "../Mosaics.utils";
import { PageMosaicsPanel } from "../MosaicsPanel";
import type { MosaicSharedProps } from "../MosaicsSolid.types";
import type { WalkedExampleWrapperProps } from "./ElementMosaicPageSolid.types";
import { ElementsExample } from "./Examples/Elements";
import { ScaledExample } from "./Examples/Scaled";
import { WalkedExample } from "./Examples/Walked";

const ElementsExampleWrapper = (props: MosaicSharedProps) => {
    const originSignal = createSignal(MosaicKnobs.STARTING_ORIGIN);

    const getItems = createMemo(() => TILES.slice(0, access(props.itemCount)));

    return (
        <>
            <PageMeasureBox
                width={access(props.sizeAnchor) === "width" ? () => MOSAIC_EXTENT : undefined}
                height={access(props.sizeAnchor) === "height" ? () => MOSAIC_EXTENT : undefined}
            >
                <ElementsExample
                    items={getItems}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    origin={originSignal[0]}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <PageMosaicOriginKnobs origin={originSignal} axes={["x", "y"]} texts={MosaicKnobs.FIXED_ORIGIN_TEXT} />
            </PageExampleKnobs>
        </>
    );
};

const ScaledExampleWrapper = (props: MosaicSharedProps) => {
    const getItems = createMemo(() => TILES.slice(0, access(props.itemCount)));

    return (
        <PageMeasureBox
            width={access(props.sizeAnchor) === "width" ? () => MOSAIC_EXTENT : undefined}
            height={access(props.sizeAnchor) === "height" ? () => MOSAIC_EXTENT : undefined}
        >
            <ScaledExample
                items={getItems}
                gap={props.gap}
                sizeAnchor={props.sizeAnchor}
                transitionDurationMs={props.transitionDurationMs}
            />
        </PageMeasureBox>
    );
};

const WalkedExampleWrapper = (props: WalkedExampleWrapperProps) => {
    const originSignal = createSignal(MosaicKnobs.STARTING_ORIGIN);

    const getItems = createMemo(() => TILES.slice(0, access(props.itemCount)));

    return (
        <>
            <PageMeasureBox
                width={access(props.sizeAnchor) === "width" ? () => MOSAIC_EXTENT : undefined}
                height={access(props.sizeAnchor) === "height" ? () => MOSAIC_EXTENT : undefined}
            >
                <WalkedExample
                    items={getItems}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    origin={originSignal[0]}
                    pickedNames={props.pickedNames}
                    onActivate={(index) => props.onActivate(index)}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <PageMosaicOriginKnobs origin={originSignal} axes={["x", "y"]} texts={MosaicKnobs.FIXED_ORIGIN_TEXT} />
            </PageExampleKnobs>
        </>
    );
};

export const ElementMosaicPage = () => {
    const controls = createMosaicsControls();

    const [getPickedNames, setPickedNames] = createSignal<string[]>([]);

    const togglePicked = (index: number) => {
        const name = TILES[index]?.name;

        if (name === undefined) return;

        setPickedNames((names) =>
            names.includes(name) ? names.filter((picked) => picked !== name) : [...names, name],
        );
    };

    const getExamples = createMemo(() => [
        {
            key: "elements",
            name: EXAMPLE_NAMES.elements,
            readout: () =>
                "every tile is handed its own width and height, and the arrangement only decides where each one goes",
            component: () => <ElementsExampleWrapper {...controls.getSharedProps()} />,
            path: `${EXAMPLES_ROOT}/Elements.tsx`,
        },
        {
            key: "walked",
            name: EXAMPLE_NAMES.walked,
            readout: () =>
                `${getPickedNames().length ? `grown: ${getPickedNames().join(", ")}` : "nothing grown"} — Tab in, then Left and Right follow the reading order, Up and Down go to the tile below or above, and Enter, Space or a press grows or shrinks a tile so the rest re-pack around it`,
            component: () => (
                <WalkedExampleWrapper
                    {...controls.getSharedProps()}
                    pickedNames={getPickedNames}
                    onActivate={togglePicked}
                />
            ),
            path: `${EXAMPLES_ROOT}/Walked.tsx`,
        },
        {
            key: "scaled",
            name: EXAMPLE_NAMES.scaled,
            readout: () =>
                "the same tiles, keeping only their shapes: each row is scaled to fill the fixed side, so there are no holes and the tiles end up whatever size that costs",
            component: () => <ScaledExampleWrapper {...controls.getSharedProps()} />,
            path: `${EXAMPLES_ROOT}/Scaled.tsx`,
        },
    ]);

    return (
        <>
            <PageMosaicsPanel controls={controls} />

            <PageExamples items={getExamples} layout={"flow"} />
        </>
    );
};
