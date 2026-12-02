<script lang="ts">
    import {
        CellAnimationKeyframes,
        CellAnimationOrigins,
        SliceAnimationKeyframeUtils,
        SliceAnimationWeights,
        ParticleField,
        type ParticleFieldProps,
    } from "@thewaver/ss-components-svelte";
    import { ParticlePictureUtils } from "@thewaver/ss-playground/App/PageComponents/ParticlePicture/ParticlePicture.utils";
    import { computeParticlePos } from "@thewaver/ss-playground/App/Pages/ParticleFieldPage/ParticleFieldPage.const";
    import { themeVars } from "@thewaver/ss-playground/App/Theme.css";
    import type { Count2d } from "@thewaver/ss-utils";

    import { trackTheme } from "../../../PageComponents/Theme/ThemeSvelte.const.svelte";
    import type { ParticleFieldExampleProps } from "../ParticleFieldPage.types";

    let {
        originType,
        weightType,
        animationType,
        holdShare,
        isScattered,
        playback = $bindable(),
        progress = $bindable(0),
        ...otherProps
    }: ParticleFieldExampleProps &
        Pick<ParticleFieldProps, "computeShapePoints" | "shapeJoinRadii" | "progress" | "renderer"> = $props();

    const src = $derived(
        trackTheme(() => ParticlePictureUtils.createDotSrc(themeVars.color.success.light, themeVars.color.success.dark)),
    );

    const origin = $derived(CellAnimationOrigins.computeOrigin(originType, otherProps.cellCount));

    const animation = $derived(SliceAnimationKeyframeUtils.createEnvelope(CellAnimationKeyframes.SAMPLE_ANIMATIONS[animationType], holdShare));

    const computeCellWeights = $derived((count: Count2d) =>
        SliceAnimationWeights.computeSliceWeights(weightType, count, CellAnimationOrigins.computeOrigin(originType, count)),
    );
</script>

<ParticleField
    {...otherProps}
    bind:playback
    bind:progress
    {src}
    {origin}
    {computeCellWeights}
    computeParticlePos={(defs) => computeParticlePos(defs.rect, isScattered)}
    computeParticleAnimation={animation}
/>
