import { For, type Signal } from "solid-js";

import { MosaicKnobs } from "@thewaver/ss-playground/App/Knobs/Mosaics.const";
import { FIELD_WIDTH } from "@thewaver/ss-playground/App/Pages/Mosaics/Mosaics.const";
import type { Point2d } from "@thewaver/ss-utils";

import { PageNumberField } from "../../PageComponents/Field/Field";
import { PageProp } from "../../PageComponents/Prop/Prop";

type Props = {
    origin: Signal<Point2d>;
    axes: readonly (keyof Point2d)[];
    texts: typeof MosaicKnobs.FIXED_ORIGIN_TEXT;
};

export const PageMosaicOriginKnobs = (props: Props) => {
    return (
        <For each={props.axes}>
            {(axis) => (
                <PageProp key={MosaicKnobs.ORIGIN_KEYS[axis]} {...props.texts[axis]}>
                    <PageNumberField
                        value={() => props.origin[0]()[axis]}
                        min={MosaicKnobs.MIN_ORIGIN_SHARE}
                        max={MosaicKnobs.MAX_ORIGIN_SHARE}
                        step={MosaicKnobs.ORIGIN_SHARE_STEP}
                        width={FIELD_WIDTH}
                        ariaLabel={props.texts[axis].label}
                        onInput={(share) => props.origin[1]((origin) => ({ ...origin, [axis]: share }))}
                    />
                </PageProp>
            )}
        </For>
    );
};
