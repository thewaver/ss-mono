import { For, createMemo, createSignal } from "solid-js";

import { ParticleSpawner, access } from "@thewaver/ss-components-solid";
import {
    computeParticleAnimation,
    createParticleSrc,
} from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

import { trackTheme } from "../../../PageComponents/Theme/ThemeSolid.const";
import type { ParticleSpawnerExampleProps } from "../ParticleSpawnerPage.types";

const SPAWNER_POSITIONS = [
    { left: "50%", top: "15%" },
    { left: "80%", top: "30%" },
    { left: "80%", top: "70%" },
    { left: "50%", top: "85%" },
    { left: "20%", top: "70%" },
    { left: "20%", top: "30%" },
];

export const ManyToOneExample = (props: ParticleSpawnerExampleProps) => {
    const getParticleSrc = createMemo(() => trackTheme(createParticleSrc));

    const [getTargetRef, setTargetRef] = createSignal<HTMLElement>();

    return (
        <div class={styles.demoArea}>
            <div
                ref={setTargetRef}
                class={styles.targetMarker}
                classList={{ [styles.isHiddenMarker]: access(props.areTargetsHidden) }}
                style={{ left: "50%", top: "50%" }}
            />

            <For each={SPAWNER_POSITIONS}>
                {(position, index) => {
                    const progress = index() === 0 ? props.progress : props.takeProgress?.();

                    return (
                        <div class={styles.spawnerRoot} style={position}>
                            <div class={styles.spawnerMarker} />

                            <ParticleSpawner
                                {...props}
                                progress={progress}
                                targets={() => [getTargetRef()]}
                                src={getParticleSrc}
                                computeParticleAnimation={computeParticleAnimation}
                            />
                        </div>
                    );
                }}
            </For>
        </div>
    );
};
