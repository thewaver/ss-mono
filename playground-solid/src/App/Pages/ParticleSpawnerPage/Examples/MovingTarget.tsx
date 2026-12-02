import { createMemo, createSignal } from "solid-js";

import { ParticleSpawner, access } from "@thewaver/ss-components-solid";
import {
    computeParticleAnimation,
    createParticleSrc,
} from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/ParticleSpawnerPage/ParticleSpawnerPage.css";

import { trackTheme } from "../../../PageComponents/Theme/ThemeSolid.const";
import type { ParticleSpawnerExampleProps } from "../ParticleSpawnerPage.types";

export const MovingTargetExample = (props: ParticleSpawnerExampleProps) => {
    const getParticleSrc = createMemo(() => trackTheme(createParticleSrc));

    const [getTargetRef, setTargetRef] = createSignal<HTMLElement>();

    return (
        <div class={styles.demoArea}>
            <div
                ref={setTargetRef}
                class={styles.movingTargetMarker}
                classList={{ [styles.isHiddenMarker]: access(props.areTargetsHidden) }}
            />

            <div class={styles.spawnerRoot} style={{ left: "50%", top: "50%" }}>
                <div class={styles.spawnerMarker} />

                <ParticleSpawner
                    {...props}
                    targets={() => [getTargetRef()]}
                    src={getParticleSrc}
                    computeParticleAnimation={computeParticleAnimation}
                />
            </div>
        </div>
    );
};
