import { useMemo, useState } from "react";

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
import { useMosaicsControls } from "../Mosaics.utils";
import { PageMosaicsPanel } from "../MosaicsPanel";
import type { MosaicSharedProps } from "../MosaicsReact.types";
import type { WalkedExampleWrapperProps } from "./ElementMosaicPageReact.types";
import { ElementsExample } from "./Examples/Elements";
import { ScaledExample } from "./Examples/Scaled";
import { WalkedExample } from "./Examples/Walked";

const ElementsExampleWrapper = (props: MosaicSharedProps) => {
    const [origin, setOrigin] = useState(MosaicKnobs.STARTING_ORIGIN);

    const items = useMemo(() => TILES.slice(0, props.itemCount), [props.itemCount]);

    return (
        <>
            <PageMeasureBox
                width={props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
                height={props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
            >
                <ElementsExample
                    items={items}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    origin={origin}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <PageMosaicOriginKnobs
                    origin={origin}
                    axes={["x", "y"]}
                    texts={MosaicKnobs.FIXED_ORIGIN_TEXT}
                    onChange={setOrigin}
                />
            </PageExampleKnobs>
        </>
    );
};

const ScaledExampleWrapper = (props: MosaicSharedProps) => {
    const items = useMemo(() => TILES.slice(0, props.itemCount), [props.itemCount]);

    return (
        <PageMeasureBox
            width={props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
            height={props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
        >
            <ScaledExample
                items={items}
                gap={props.gap}
                sizeAnchor={props.sizeAnchor}
                transitionDurationMs={props.transitionDurationMs}
            />
        </PageMeasureBox>
    );
};

const WalkedExampleWrapper = (props: WalkedExampleWrapperProps) => {
    const [origin, setOrigin] = useState(MosaicKnobs.STARTING_ORIGIN);

    const items = useMemo(() => TILES.slice(0, props.itemCount), [props.itemCount]);

    return (
        <>
            <PageMeasureBox
                width={props.sizeAnchor === "width" ? MOSAIC_EXTENT : undefined}
                height={props.sizeAnchor === "height" ? MOSAIC_EXTENT : undefined}
            >
                <WalkedExample
                    items={items}
                    gap={props.gap}
                    sizeAnchor={props.sizeAnchor}
                    transitionDurationMs={props.transitionDurationMs}
                    origin={origin}
                    pickedNames={props.pickedNames}
                    onActivate={(index) => props.onActivate(index)}
                />
            </PageMeasureBox>

            <PageExampleKnobs>
                <PageMosaicOriginKnobs
                    origin={origin}
                    axes={["x", "y"]}
                    texts={MosaicKnobs.FIXED_ORIGIN_TEXT}
                    onChange={setOrigin}
                />
            </PageExampleKnobs>
        </>
    );
};

export const ElementMosaicPage = () => {
    const controls = useMosaicsControls();

    const [pickedNames, setPickedNames] = useState<string[]>([]);

    const togglePicked = (index: number) => {
        const name = TILES[index]?.name;

        if (name === undefined) return;

        setPickedNames((names) =>
            names.includes(name) ? names.filter((picked) => picked !== name) : [...names, name],
        );
    };

    const examples = [
        {
            key: "elements",
            name: EXAMPLE_NAMES.elements,
            readout: () =>
                "every tile is handed its own width and height, and the arrangement only decides where each one goes",
            component: () => <ElementsExampleWrapper {...controls.sharedProps} />,
            path: `${EXAMPLES_ROOT}/Elements.tsx`,
        },
        {
            key: "walked",
            name: EXAMPLE_NAMES.walked,
            readout: () =>
                `${pickedNames.length ? `grown: ${pickedNames.join(", ")}` : "nothing grown"} — Tab in, then Left and Right follow the reading order, Up and Down go to the tile below or above, and Enter, Space or a press grows or shrinks a tile so the rest re-pack around it`,
            component: () => (
                <WalkedExampleWrapper {...controls.sharedProps} pickedNames={pickedNames} onActivate={togglePicked} />
            ),
            path: `${EXAMPLES_ROOT}/Walked.tsx`,
        },
        {
            key: "scaled",
            name: EXAMPLE_NAMES.scaled,
            readout: () =>
                "the same tiles, keeping only their shapes: each row is scaled to fill the fixed side, so there are no holes and the tiles end up whatever size that costs",
            component: () => <ScaledExampleWrapper {...controls.sharedProps} />,
            path: `${EXAMPLES_ROOT}/Scaled.tsx`,
        },
    ];

    return (
        <>
            <PageMosaicsPanel controls={controls} />

            <PageExamples items={examples} layout={"flow"} />
        </>
    );
};
