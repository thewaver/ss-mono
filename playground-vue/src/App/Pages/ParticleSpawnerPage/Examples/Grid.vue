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

const SPAWNER_TOPS = ["20%", "50%", "80%"];
const TARGET_TOPS = ["20%", "50%", "80%"];

type Props = ParticleSpawnerExampleProps;

const props = defineProps<Props>();

const playback = useModel(props, "playback");
const progress = useModel(props, "progress");

const followerProgresses = SPAWNER_TOPS.map((_, index) => (index === 0 ? undefined : props.takeProgress?.()));

const setProgressAt = (index: number, value: number) => {
    const follower = followerProgresses[index];

    if (follower) {
        follower.value = value;
    } else {
        progress.value = value;
    }
};

const targetRefs = shallowRef<(HTMLElement | undefined)[]>(TARGET_TOPS.map(() => undefined));

const targetRefSetters = TARGET_TOPS.map((_, index) => (target: Element | ComponentPublicInstance | null) => {
    const element = toElement(target);

    if (targetRefs.value[index] === element) return;

    targetRefs.value = targetRefs.value.map((ref, refIndex) => (refIndex === index ? element : ref));
});

const particleSrc = useThemed(createParticleSrc);
</script>

<template>
    <div :class="styles.demoArea">
        <div
            v-for="(top, index) in TARGET_TOPS"
            :key="index"
            :ref="targetRefSetters[index]"
            :class="[styles.targetMarker, areTargetsHidden && styles.isHiddenMarker]"
            :style="{ left: '90%', top }"
        />

        <div
            v-for="(top, index) in SPAWNER_TOPS"
            :key="index"
            :class="styles.spawnerRoot"
            :style="{ left: '10%', top }"
        >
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
                :targets="targetRefs"
                :src="particleSrc"
                :compute-particle-animation="computeParticleAnimation"
                :renderer="renderer"
            />
        </div>
    </div>
</template>
