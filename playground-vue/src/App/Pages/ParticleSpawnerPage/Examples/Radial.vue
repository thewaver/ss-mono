<script setup lang="ts">
import { type ComponentPublicInstance, shallowRef, useModel } from "vue";

import { ParticleSpawner, toElement } from "@thewaver/ss-components-vue";
import {
    computeParticleAnimation,
    createParticleSrc,
} from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

import { useThemed } from "../../../PageComponents/Theme/ThemeVue.const";
import type { ParticleSpawnerExampleProps } from "../ParticleSpawnerPage.types";

const TARGET_POSITIONS = [
    { left: "50%", top: "15%" },
    { left: "80%", top: "30%" },
    { left: "80%", top: "70%" },
    { left: "50%", top: "85%" },
    { left: "20%", top: "70%" },
    { left: "20%", top: "30%" },
];

type Props = ParticleSpawnerExampleProps;

const props = defineProps<Props>();

const playback = useModel(props, "playback");
const progress = useModel(props, "progress");

const targetRefs = shallowRef<(HTMLElement | undefined)[]>(TARGET_POSITIONS.map(() => undefined));

const targetRefSetters = TARGET_POSITIONS.map((_, index) => (target: Element | ComponentPublicInstance | null) => {
    const element = toElement(target);

    if (targetRefs.value[index] === element) return;

    targetRefs.value = targetRefs.value.map((ref, refIndex) => (refIndex === index ? element : ref));
});

const particleSrc = useThemed(createParticleSrc);
</script>

<template>
    <div :class="styles.demoArea">
        <div
            v-for="(position, index) in TARGET_POSITIONS"
            :key="index"
            :ref="targetRefSetters[index]"
            :class="[styles.targetMarker, areTargetsHidden && styles.isHiddenMarker]"
            :style="position"
        />

        <div :class="styles.spawnerRoot" :style="{ left: '50%', top: '50%' }">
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
                :targets="targetRefs"
                :src="particleSrc"
                :compute-particle-animation="computeParticleAnimation"
                :renderer="renderer"
            />
        </div>
    </div>
</template>
