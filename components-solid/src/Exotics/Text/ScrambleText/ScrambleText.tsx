import { For, Index, Show, createEffect, createMemo, createSignal, on, onCleanup, onMount, untrack } from "solid-js";
import type { ParentProps } from "solid-js";

import {
    LetterDriverStyles,
    LetterDriverUtils,
    type LetterState,
    SCRAMBLE_TEXT_DEFAULTS,
    ScrambleTextUtils,
    ScrambleTextStyles as styles,
} from "@thewaver/ss-components";
import { ScrambleTextConst } from "@thewaver/ss-components/internal";
import { StringUtils } from "@thewaver/ss-utils";

import { LetterDriverContextProvider } from "../../../Abstracts/LetterDriver/LetterDriver.context";
import type { LetterDriverContextType } from "../../../Abstracts/LetterDriver/LetterDriverSolid.context.types";
import { access } from "../../../Utils/propUtils";
import { accessStore } from "../../../Utils/storeUtils";
import type { ScrambleTextProps } from "./ScrambleTextSolid.types";

export const ScrambleText = (props: ParentProps<ScrambleTextProps>) => {
    const [getWordRef, setWordRef] = createSignal<HTMLElement>();

    const registry = LetterDriverUtils.createRegistry();

    const getIsDriven = accessStore(registry, (state) => state.entries.length > 0);

    const getDrivenCharacters = accessStore(registry, (state) => state.characters);

    const getCharacters = createMemo(
        () => (getIsDriven() ? getDrivenCharacters() : StringUtils.splitSeparableLetters(access(props.text) ?? "")),
        undefined,
        { equals: (a, b) => a.join("") === b.join("") },
    );

    const getSegments = createMemo(() => ScrambleTextUtils.getSegments(getCharacters()));

    const getDirections = createMemo(() =>
        LetterDriverUtils.computeDirections(getCharacters(), LetterDriverUtils.getBaseDirection(getWordRef())),
    );

    const getGlyphSets = createMemo(() =>
        ScrambleTextUtils.computeGlyphSets(
            getCharacters(),
            props.computeGlyphs ?? SCRAMBLE_TEXT_DEFAULTS.computeGlyphs,
        ),
    );

    const getSettleDurationMs = createMemo(
        () => access(props.settleDurationMs) ?? SCRAMBLE_TEXT_DEFAULTS.settleDurationMs,
    );

    const getSettleDelayMs = createMemo(() => access(props.settleDelayMs) ?? ScrambleTextConst.NO_DELAY);

    const getChurnDurationMs = createMemo(() => access(props.churnDurationMs));

    const getScrambleIntervalMs = createMemo(
        () => access(props.scrambleIntervalMs) ?? SCRAMBLE_TEXT_DEFAULTS.scrambleIntervalMs,
    );

    const getSettleTimes = createMemo(() => {
        const characters = getCharacters();

        return ScrambleTextUtils.getSettleTimes(
            ScrambleTextUtils.resolveWeights(characters.length, props.computeCharacterWeights?.(characters.length)),
            getSettleDelayMs(),
            getSettleDurationMs(),
        );
    });

    const getStartTimes = createMemo(() => ScrambleTextUtils.getStartTimes(getSettleTimes(), getChurnDurationMs()));

    const scrambler = ScrambleTextUtils.createScrambler({
        getCharacters,
        getGlyphSets,
        getSettleTimes,
        getStartTimes,
        getSettleDelayMs,
        getSettleDurationMs,
        getScrambleIntervalMs,
        onAnimationEnd: () => props.onAnimationEnd?.(),
    });

    onCleanup(scrambler.stop);

    const getElapsedMs = accessStore(scrambler, (state) => state.elapsedMs);

    const getNoise = accessStore(scrambler, (state) => state.noise);

    const getIsScrambling = accessStore(scrambler, (state) => state.isScrambling);

    const getKept = accessStore(scrambler, (state) => state.kept);

    const getTiming = () => ({ elapsedMs: getElapsedMs(), isScrambling: getIsScrambling(), kept: getKept() });

    const getIsSettled = (index: number) => ScrambleTextUtils.getIsSettled(getTiming(), getSettleTimes()[index], index);

    const getIsPending = (index: number) => ScrambleTextUtils.getIsPending(getTiming(), getStartTimes()[index]);

    const controller = createMemo(() => ({
        restartAnimation: () => scrambler.start(),
    }));

    createEffect(
        on(getCharacters, (characters, previous) =>
            scrambler.start(
                previous && access(props.changedOnly) ? scrambler.getKeptAfterChange(previous, characters) : undefined,
            ),
        ),
    );

    onMount(() => {
        props.onMount?.(controller());
    });

    const getLetterState = (index: number): LetterState => {
        const isPending = getIsPending(index);

        return {
            isHidden: isPending,
            glyph: getIsSettled(index) || isPending ? undefined : getNoise()[index],
        };
    };

    const renderCharacters = (indices: number[]) => (
        <For each={indices}>
            {(index) => (
                <span class={styles.scrambleTextCharacter}>
                    <span classList={{ [styles.scrambleTextSettling]: !getIsSettled(index) }}>
                        {getCharacters()[index]}
                    </span>

                    {!getIsSettled(index) && !getIsPending(index) && (
                        <span class={styles.scrambleTextNoise} aria-hidden="true">
                            {getNoise()[index]}
                        </span>
                    )}
                </span>
            )}
        </For>
    );

    const driver: LetterDriverContextType = {
        registry,
        getLetterState,
        getIsAnimating: getIsScrambling,
        getIsHidden: () => false,
    };

    return (
        <LetterDriverContextProvider value={driver}>
            {props.children}

            <Show when={!getIsDriven()}>
                <Index each={getSegments()}>
                    {(getSegment) => (
                        <Show when={!getSegment().isWhitespace} fallback={<>{getSegment().characters.join("")}</>}>
                            <span
                                class={styles.scrambleTextWord}
                                ref={(element) => {
                                    if (!untrack(getWordRef)?.isConnected) setWordRef(element);
                                }}
                            >
                                <For
                                    each={LetterDriverUtils.groupRuns(
                                        getDirections(),
                                        getSegment().startIndex,
                                        getSegment().startIndex + getSegment().characters.length,
                                    )}
                                >
                                    {(run) => (
                                        <span class={LetterDriverStyles.letterDriverRun[run.direction]}>
                                            <For each={run.groups}>
                                                {(group) =>
                                                    group.isNumber ? (
                                                        <span class={LetterDriverStyles.letterDriverNumber}>
                                                            {renderCharacters(group.indices)}
                                                        </span>
                                                    ) : (
                                                        renderCharacters(group.indices)
                                                    )
                                                }
                                            </For>
                                        </span>
                                    )}
                                </For>
                            </span>
                        </Show>
                    )}
                </Index>
            </Show>
        </LetterDriverContextProvider>
    );
};
