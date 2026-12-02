import { createMemo, splitProps } from "solid-js";

import {
    CellAnimationKeyframes,
    CellAnimationOrigins,
    ParticleField,
    type ParticleFieldProps,
    SliceAnimationKeyframeUtils,
    SliceAnimationWeights,
    access,
} from "@thewaver/ss-components-solid";
import { ParticlePictureUtils } from "@thewaver/ss-playground/App/PageComponents/ParticlePicture/ParticlePicture.utils";
import { computeParticlePos } from "@thewaver/ss-playground/App/Pages/ParticleFieldPage/ParticleFieldPage.const";
import { themeVars } from "@thewaver/ss-playground/App/Theme.css";

import { trackTheme } from "../../../PageComponents/Theme/ThemeSolid.const";
import type { ParticleFieldExampleProps } from "../ParticleFieldPage.types";

export const DefaultExample = (
    props: ParticleFieldExampleProps &
        Pick<ParticleFieldProps, "computeShapePoints" | "shapeJoinRadii" | "progress" | "renderer">,
) => {
    const [, otherProps] = splitProps(props, ["originType", "weightType", "animationType", "holdShare", "isScattered"]);

    const getSrc = createMemo(() =>
        trackTheme(() =>
            ParticlePictureUtils.createDotSrc(themeVars.color.success.light, themeVars.color.success.dark),
        ),
    );

    const getAnimation = createMemo(() =>
        SliceAnimationKeyframeUtils.createEnvelope(
            CellAnimationKeyframes.SAMPLE_ANIMATIONS[access(props.animationType)],
            access(props.holdShare),
        ),
    );

    return (
        <ParticleField
            {...otherProps}
            src={getSrc}
            origin={() => CellAnimationOrigins.computeOrigin(access(props.originType), access(otherProps.cellCount))}
            computeCellWeights={(count) =>
                SliceAnimationWeights.computeSliceWeights(
                    access(props.weightType),
                    count,
                    CellAnimationOrigins.computeOrigin(access(props.originType), count),
                )
            }
            computeParticlePos={(defs) => computeParticlePos(defs.rect, access(props.isScattered))}
            computeParticleAnimation={getAnimation()}
        />
    );
};
