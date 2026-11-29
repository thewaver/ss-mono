import { MOSAIC_SIZE_ANCHORS } from "@thewaver/ss-components-solid";
import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import { FIELD_WIDTH } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";

import { PageNumberField, PageSelectField } from "../../PageComponents/Field/Field";
import { PageProp } from "../../PageComponents/Prop/Prop";
import { PagePropsPanel } from "../../PageComponents/PropsPanel/PropsPanel";
import type { MosaicsControls } from "./MosaicsSolid.types";

type Props = {
    controls: MosaicsControls;
};

export const PageMosaicsPanel = (props: Props) => {
    const controls = props.controls;

    return (
        <PagePropsPanel scope={"global"}>
            <PageProp
                key={"itemCount"}
                label={"Items"}
                hint={
                    "How many tiles the mosaic packs. The arrangement is recomputed from scratch each time it changes."
                }
                controls={
                    "Sets the length of the slice of example items sent to MosaicProps.items or ImageMosaicProps.sources"
                }
            >
                <PageNumberField
                    value={controls.itemCount[0]}
                    min={MosaicKnobs.MIN_ITEM_COUNT}
                    max={MosaicKnobs.MAX_ITEM_COUNT}
                    step={MosaicKnobs.ITEM_COUNT_STEP}
                    width={FIELD_WIDTH}
                    ariaLabel={"Items"}
                    onInput={controls.itemCount[1]}
                />
            </PageProp>

            <PageProp
                key={"gap"}
                label={"Gap (px)"}
                hint={"The space left between tiles."}
                controls={"Sets MosaicState.gap"}
            >
                <PageNumberField
                    value={controls.gap[0]}
                    min={MosaicKnobs.MIN_GAP}
                    max={MosaicKnobs.MAX_GAP}
                    step={MosaicKnobs.GAP_STEP}
                    width={FIELD_WIDTH}
                    ariaLabel={"Gap in pixels"}
                    onInput={controls.gap[1]}
                />
            </PageProp>

            <PageProp
                key={"sizeAnchor"}
                label={"Fixed side"}
                hint={"Which side the mosaic takes as given: it fills that one and works the other out from the tiles."}
                controls={"Sets MosaicState.sizeAnchor"}
            >
                <PageSelectField
                    value={controls.sizeAnchor[0]}
                    values={MOSAIC_SIZE_ANCHORS}
                    width={FIELD_WIDTH}
                    ariaLabel={"Fixed side"}
                    onChange={(anchor) => controls.sizeAnchor[1](() => anchor)}
                />
            </PageProp>

            <PageProp
                key={"transitionDurationMs"}
                label={"Glide (ms)"}
                hint={
                    "How long a tile takes to slide to its new place when the arrangement changes. Changing this value moves nothing by itself: set it, then change Items, Gap or an origin, or press a tile in the walked example, and watch the tiles travel instead of jumping. Switching the fixed side or resizing the mosaic always jumps. At 0 tiles always jump, and so they do when the system asks for less motion (on Windows, Animation effects turned off)."
                }
                controls={"Sets MosaicState.transitionDurationMs"}
            >
                <PageNumberField
                    value={controls.transitionDurationMs[0]}
                    min={MosaicKnobs.MIN_DURATION_MS}
                    max={MosaicKnobs.MAX_DURATION_MS}
                    step={MosaicKnobs.DURATION_STEP_MS}
                    width={FIELD_WIDTH}
                    ariaLabel={"Glide duration in milliseconds"}
                    onInput={controls.transitionDurationMs[1]}
                />
            </PageProp>
        </PagePropsPanel>
    );
};
