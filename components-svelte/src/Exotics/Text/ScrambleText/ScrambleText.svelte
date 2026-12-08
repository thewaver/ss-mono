<script lang="ts">
    import { StringUtils, type TextDirection } from "@thewaver/ss-utils";
    import { untrack } from "svelte";

    import {
        LetterDriverStyles,
        LetterDriverUtils,
        type LetterState,
        SCRAMBLE_TEXT_DEFAULTS,
        ScrambleTextUtils,
        ScrambleTextStyles as styles,
    } from "@thewaver/ss-components";
    import { ScrambleTextConst } from "@thewaver/ss-components/internal";

    import { setLetterDriverContext } from "../../../Abstracts/LetterDriver/LetterDriver.context.js";
    import { readStore } from "../../../Utils/storeUtils.js";
    import type { ScrambleTextController, ScrambleTextProps } from "./ScrambleText.types.js";

    let props: ScrambleTextProps = $props();

    const registry = LetterDriverUtils.createRegistry();
    const getRegistryState = readStore(registry);
    const isDriven = $derived(getRegistryState().entries.length > 0);

    const characters = $derived(isDriven ? getRegistryState().characters : StringUtils.splitSeparableLetters(props.text ?? ""));
    const segments = $derived(ScrambleTextUtils.getSegments(characters));

    const computeGlyphs = $derived(props.computeGlyphs ?? SCRAMBLE_TEXT_DEFAULTS.computeGlyphs);
    const glyphSets = $derived(ScrambleTextUtils.computeGlyphSets(characters, computeGlyphs));

    let wordElement = $state<HTMLElement>();
    let baseDirection = $state<TextDirection>("ltr");

    $effect(() => {
        const element = wordElement;

        void characters;

        baseDirection = LetterDriverUtils.getBaseDirection(element);
    });

    const directions = $derived(LetterDriverUtils.computeDirections(characters, baseDirection));

    const attachWord = (element: HTMLElement) => {
        if (!untrack(() => wordElement)?.isConnected) wordElement = element;
    };

    const settleDurationMs = $derived(props.settleDurationMs ?? SCRAMBLE_TEXT_DEFAULTS.settleDurationMs);
    const settleDelayMs = $derived(props.settleDelayMs ?? ScrambleTextConst.NO_DELAY);
    const scrambleIntervalMs = $derived(props.scrambleIntervalMs ?? SCRAMBLE_TEXT_DEFAULTS.scrambleIntervalMs);

    const settleTimes = $derived(
        ScrambleTextUtils.getSettleTimes(
            ScrambleTextUtils.resolveWeights(characters.length, props.computeCharacterWeights?.(characters.length)),
            settleDelayMs,
            settleDurationMs,
        ),
    );
    const startTimes = $derived(ScrambleTextUtils.getStartTimes(settleTimes, props.churnDurationMs));

    const scrambler = ScrambleTextUtils.createScrambler({
        getCharacters: () => characters,
        getGlyphSets: () => glyphSets,
        getSettleTimes: () => settleTimes,
        getStartTimes: () => startTimes,
        getSettleDelayMs: () => settleDelayMs,
        getSettleDurationMs: () => settleDurationMs,
        getScrambleIntervalMs: () => scrambleIntervalMs,
        onAnimationEnd: () => props.onAnimationEnd?.(),
    });

    $effect(() => () => scrambler.stop());

    const getElapsedMs = readStore(scrambler, (value) => value.elapsedMs);
    const getNoise = readStore(scrambler, (value) => value.noise);
    const getIsScrambling = readStore(scrambler, (value) => value.isScrambling);
    const getKept = readStore(scrambler, (value) => value.kept);

    const timing = $derived({ elapsedMs: getElapsedMs(), isScrambling: getIsScrambling(), kept: getKept() });

    let previousCharacters: string[] | undefined;

    $effect(() => {
        const next = characters;

        untrack(() => {
            const previous = previousCharacters;

            previousCharacters = next;

            scrambler.start(
                previous && previous !== next && props.changedOnly
                    ? scrambler.getKeptAfterChange(previous, next)
                    : undefined,
            );
        });
    });

    const controller: ScrambleTextController = {
        restartAnimation: () => scrambler.start(),
    };

    $effect(() => {
        untrack(() => props.onMount?.(controller));
    });

    const getLetterState = (index: number): LetterState => {
        const isPending = ScrambleTextUtils.getIsPending(timing, startTimes[index]);
        const isSettled = ScrambleTextUtils.getIsSettled(timing, settleTimes[index], index);

        return { isHidden: isPending, glyph: isSettled || isPending ? undefined : getNoise()[index] };
    };

    setLetterDriverContext({
        registry,
        getLetterState,
        getIsAnimating: () => getIsScrambling(),
        getIsHidden: () => false,
    });
</script>

{@render props.children?.()}

{#snippet scrambledCharacters(indices: number[])}
    {#each indices as index (index)}
        {@const isSettled = ScrambleTextUtils.getIsSettled(timing, settleTimes[index], index)}
        {@const isPending = ScrambleTextUtils.getIsPending(timing, startTimes[index])}
        <span class={styles.scrambleTextCharacter}>
            <span class={isSettled ? undefined : styles.scrambleTextSettling}>{characters[index]}</span
            >{#if !isSettled && !isPending}
                <span class={styles.scrambleTextNoise} aria-hidden="true">{getNoise()[index]}</span>
            {/if}
        </span>
    {/each}
{/snippet}

{#if !isDriven}
{#each segments as segment, segmentIndex (segmentIndex)}
    {#if segment.isWhitespace}
        {segment.characters.join("")}
    {:else}
        <span {@attach attachWord} class={styles.scrambleTextWord}>
            {#each LetterDriverUtils.groupRuns(directions, segment.startIndex, segment.startIndex + segment.characters.length) as run, runIndex (runIndex)}
                <span class={LetterDriverStyles.letterDriverRun[run.direction]}>
                    {#each run.groups as group (group.indices[0])}
                        {#if group.isNumber}
                            <span class={LetterDriverStyles.letterDriverNumber}
                                >{@render scrambledCharacters(group.indices)}</span
                            >
                        {:else}
                            {@render scrambledCharacters(group.indices)}
                        {/if}
                    {/each}
                </span>
            {/each}
        </span>
    {/if}
{/each}
{/if}
