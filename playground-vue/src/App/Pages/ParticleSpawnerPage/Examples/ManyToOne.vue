<script setup lang="ts">
import { shallowRef, useModel } from "vue";

import { ParticleSpawner } from "@thewaver/ss-components-vue";
import {
    computeParticleAnimation,
    createParticleSrc,
} from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

import { useThemed } from "../../../PageComponents/Theme/ThemeVue.const";
import type { ParticleSpawnerExampleProps } from "../ParticleSpawnerPage.types";

const SPAWNER_POSITIONS = [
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

const followerProgresses = SPAWNER_POSITIONS.map((_, index) => (index === 0 ? undefined : props.takeProgress?.()));

const setProgressAt = (index: number, value: number) => {
    const follower = followerProgresses[index];

    if (follower) {
        follower.value = value;
    } else {
        progress.value = value;
    }
};

const targetRef = shallowRef<HTMLElement>();

const particleSrc = useThemed(createParticleSrc);
</script>

<template>
    <div :class="styles.demoArea">
        <div
            ref="targetRef"
            :class="[styles.targetMarker, areTargetsHidden && styles.isHiddenMarker]"
            :style="{ left: '50%', top: '50%' }"
        />

        <div v-for="(position, index) in SPAWNER_POSITIONS" :key="index" :class="styles.spawnerRoot" :style="position">
            <div :class="styles.spawnerMarker" />

            <ParticleSpawner
                v-model:playback="playback"
                :progress="followerProgresses[index]?.value ?? progress"
                @update:progress="(value: number) => setProgressAt(index, value)"
                :particle-count="particleCount"
                :travel-duration-ms="travelDurationMs"
                :rest-duration-ms="restDurationMs"
                :spawn-delay-ms="spawnDelayMs"
                :spawn-iteration-patterns="spawnIterationPatterns"
                :compute-particle-pos="computeParticlePos"
                :targets="[targetRef]"
                :src="particleSrc"
                :compute-particle-animation="computeParticleAnimation"
                :renderer="renderer"
            />
        </div>
    </div>
</template>
