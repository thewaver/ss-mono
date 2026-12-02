<script setup lang="ts">
import { computed, shallowRef, useModel } from "vue";

import { ParticleModifierUtils, ParticleSpawner } from "@thewaver/ss-components-vue";
import {
    computeParticleAnimation,
    createParticleSrc,
} from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

import { useThemed } from "../../../PageComponents/Theme/ThemeVue.const";
import type { AttractionExampleProps } from "../ParticleSpawnerPage.types";

type Props = AttractionExampleProps;

const props = defineProps<Props>();

const playback = useModel(props, "playback");
const progress = useModel(props, "progress");

const targetRef = shallowRef<HTMLElement>();
const attractorRef = shallowRef<HTMLElement>();

const particleSrc = useThemed(createParticleSrc);

const modifiers = computed(() => [
    ParticleModifierUtils.createAttraction({
        modMarkerIndex: 0,
        strengthRatio: props.attractionStrengthRatio,
        reachPixels: props.attractionReachPixels,
    }),
]);
</script>

<template>
    <div :class="styles.demoArea">
        <div
            ref="targetRef"
            :class="[styles.targetMarker, areTargetsHidden && styles.isHiddenMarker]"
            :style="{ left: '85%', top: '50%' }"
        />

        <div ref="attractorRef" :class="styles.attractorMarker" />

        <div :class="styles.spawnerRoot" :style="{ left: '15%', top: '50%' }">
            <div :class="styles.spawnerMarker" />

            <ParticleSpawner
                v-model:playback="playback"
                v-model:progress="progress"
                :particle-count="particleCount"
                :travel-duration-ms="travelDurationMs"
                :rest-duration-ms="restDurationMs"
                :spawn-delay-ms="spawnDelayMs"
                :spawn-iteration-patterns="spawnIterationPatterns"
                :compute-particle-pos="computeParticlePos"
                :targets="[targetRef]"
                :mod-markers="[attractorRef]"
                :src="particleSrc"
                :particle-modifiers="modifiers"
                :compute-particle-animation="computeParticleAnimation"
                :renderer="renderer"
            />
        </div>
    </div>
</template>
