<script lang="ts">
    import { ParticleSpawner } from "@thewaver/ss-components-svelte";
    import {
        computeParticleAnimation,
        createParticleSrc,
    } from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

    import { trackTheme } from "../../../PageComponents/Theme/ThemeSvelte.const.svelte";
    import type { ParticleSpawnerExampleProps } from "../ParticleSpawnerPage.types";

    const SPAWNER_POSITIONS = [
        { left: "50%", top: "15%" },
        { left: "80%", top: "30%" },
        { left: "80%", top: "70%" },
        { left: "50%", top: "85%" },
        { left: "20%", top: "70%" },
        { left: "20%", top: "30%" },
    ];

    let { playback = $bindable(), progress = $bindable(0), ...props }: ParticleSpawnerExampleProps = $props();

    const followers = SPAWNER_POSITIONS.map((_, index) => (index === 0 ? undefined : props.takeProgress?.()));

    const getProgressAt = (index: number) => followers[index]?.value ?? progress;

    const setProgressAt = (index: number, value: number) => {
        const follower = followers[index];

        if (follower) {
            follower.value = value;
        } else {
            progress = value;
        }
    };

    const particleSrc = $derived(trackTheme(createParticleSrc));

    let targetRef = $state<HTMLElement>();
</script>

<div class={styles.demoArea}>
    <div
        bind:this={targetRef}
        class={[styles.targetMarker, props.areTargetsHidden && styles.isHiddenMarker]}
        style:left={"50%"}
        style:top={"50%"}
    ></div>

    {#each SPAWNER_POSITIONS as position, index (index)}
        <div class={styles.spawnerRoot} style:left={position.left} style:top={position.top}>
            <div class={styles.spawnerMarker}></div>

            <ParticleSpawner
                {...props}
                bind:playback
                bind:progress={() => getProgressAt(index), (value) => setProgressAt(index, value)}
                targets={[targetRef ?? undefined]}
                src={particleSrc}
                {computeParticleAnimation}
            />
        </div>
    {/each}
</div>
