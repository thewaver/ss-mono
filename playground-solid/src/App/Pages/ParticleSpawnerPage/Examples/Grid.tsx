import { For, createMemo, createSignal } from "solid-js";

import { ParticleSpawner, access } from "@thewaver/ss-components-solid";
import {
    computeParticleAnimation,
    createParticleSrc,
} from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

import { trackTheme } from "../../../PageComponents/Theme/ThemeSolid.const";
import type { ParticleSpawnerExampleProps } from "../ParticleSpawnerPage.types";

const SPAWNER_TOPS = ["20%", "50%", "80%"];
const TARGET_TOPS = ["20%", "50%", "80%"];

export const GridExample = (props: ParticleSpawnerExampleProps) => {
    const getParticleSrc = createMemo(() => trackTheme(createParticleSrc));

    const [getTargetRefs, setTargetRefs] = createSignal<(HTMLElement | undefined)[]>(TARGET_TOPS.map(() => undefined));

    const setTargetRefAt = (index: number, el: HTMLElement) =>
        setTargetRefs((refs) => refs.map((ref, refIndex) => (refIndex === index ? el : ref)));

    return (
        <div class={styles.demoArea}>
            <For each={TARGET_TOPS}>
                {(top, index) => (
                    <div
                        ref={(el) => setTargetRefAt(index(), el)}
                        class={styles.targetMarker}
                        classList={{ [styles.isHiddenMarker]: access(props.areTargetsHidden) }}
                        style={{ left: "90%", top }}
                    />
                )}
            </For>

            <For each={SPAWNER_TOPS}>
                {(top, index) => {
                    const progress = index() === 0 ? props.progress : props.takeProgress?.();

                    return (
                        <div class={styles.spawnerRoot} style={{ left: "10%", top }}>
                            <div class={styles.spawnerMarker} />

                            <ParticleSpawner
                                {...props}
                                progress={progress}
                                targets={getTargetRefs}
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
