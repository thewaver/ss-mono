import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import {
    LetterDriverStyles,
    LetterDriverUtils,
    type LetterState,
    SCRAMBLE_TEXT_DEFAULTS,
    ScrambleTextStyles,
    ScrambleTextUtils,
} from "@thewaver/ss-components";
import { ScrambleTextConst } from "@thewaver/ss-components/internal";
import { StringUtils, type TextDirection } from "@thewaver/ss-utils";

import { LetterDriverContextProvider } from "../../../Abstracts/LetterDriver/LetterDriver.context";
import type { LetterDriverContextType } from "../../../Abstracts/LetterDriver/LetterDriver.context.types";
import { useLatest } from "../../../Utils/refUtils";
import { useStore } from "../../../Utils/storeUtils";
import type { ScrambleTextController, ScrambleTextProps } from "./ScrambleText.types";

export const ScrambleText = (props: ScrambleTextProps) => {
    const [registry] = useState(LetterDriverUtils.createRegistry);
    const registryState = useStore(registry);
    const isDriven = registryState.entries.length > 0;

    const characters = useMemo(
        () => (isDriven ? registryState.characters : StringUtils.splitSeparableLetters(props.text ?? "")),
        [isDriven, registryState.characters, props.text],
    );
    const segments = useMemo(() => ScrambleTextUtils.getSegments(characters), [characters]);

    const computeGlyphs = props.computeGlyphs ?? SCRAMBLE_TEXT_DEFAULTS.computeGlyphs;
    const glyphSets = useMemo(
        () => ScrambleTextUtils.computeGlyphSets(characters, computeGlyphs),
        [characters, computeGlyphs],
    );

    const wordRef = useRef<HTMLSpanElement | null>(null);
    const [baseDirection, setBaseDirection] = useState<TextDirection>("ltr");

    useLayoutEffect(() => {
        setBaseDirection(LetterDriverUtils.getBaseDirection(wordRef.current ?? undefined));
    }, [characters]);

    const directions = useMemo(
        () => LetterDriverUtils.computeDirections(characters, baseDirection),
        [characters, baseDirection],
    );

    const settleDurationMs = props.settleDurationMs ?? SCRAMBLE_TEXT_DEFAULTS.settleDurationMs;
    const settleDelayMs = props.settleDelayMs ?? ScrambleTextConst.NO_DELAY;
    const scrambleIntervalMs = props.scrambleIntervalMs ?? SCRAMBLE_TEXT_DEFAULTS.scrambleIntervalMs;

    const settleTimes = ScrambleTextUtils.getSettleTimes(
        ScrambleTextUtils.resolveWeights(characters.length, props.computeCharacterWeights?.(characters.length)),
        settleDelayMs,
        settleDurationMs,
    );
    const startTimes = ScrambleTextUtils.getStartTimes(settleTimes, props.churnDurationMs);

    const latest = useLatest({
        props,
        characters,
        glyphSets,
        settleTimes,
        startTimes,
        settleDelayMs,
        settleDurationMs,
        scrambleIntervalMs,
    });

    const [scrambler] = useState(() =>
        ScrambleTextUtils.createScrambler({
            getCharacters: () => latest.current.characters,
            getGlyphSets: () => latest.current.glyphSets,
            getSettleTimes: () => latest.current.settleTimes,
            getStartTimes: () => latest.current.startTimes,
            getSettleDelayMs: () => latest.current.settleDelayMs,
            getSettleDurationMs: () => latest.current.settleDurationMs,
            getScrambleIntervalMs: () => latest.current.scrambleIntervalMs,
            onAnimationEnd: () => latest.current.props.onAnimationEnd?.(),
        }),
    );

    useEffect(() => () => scrambler.stop(), [scrambler]);

    const elapsedMs = useStore(scrambler, (state) => state.elapsedMs);
    const noise = useStore(scrambler, (state) => state.noise);
    const isScrambling = useStore(scrambler, (state) => state.isScrambling);
    const kept = useStore(scrambler, (state) => state.kept);
    const timing = { elapsedMs, isScrambling, kept };

    const previousCharactersRef = useRef<string[]>(undefined);

    useEffect(() => {
        const previous = previousCharactersRef.current;

        previousCharactersRef.current = characters;

        scrambler.start(
            previous && previous !== characters && props.changedOnly
                ? scrambler.getKeptAfterChange(previous, characters)
                : undefined,
        );
    }, [characters]);

    const [controller] = useState<ScrambleTextController>(() => ({
        restartAnimation: () => scrambler.start(),
    }));

    useEffect(() => {
        props.onMount?.(controller);
    }, [controller]);

    const getLetterState = (index: number): LetterState => {
        const isPending = ScrambleTextUtils.getIsPending(timing, startTimes[index]);
        const isSettled = ScrambleTextUtils.getIsSettled(timing, settleTimes[index], index);

        return { isHidden: isPending, glyph: isSettled || isPending ? undefined : noise[index] };
    };

    const driver: LetterDriverContextType = {
        registry,
        getLetterState,
        isAnimating: isScrambling,
        isHidden: false,
    };

    const renderCharacters = (indices: number[]) =>
        indices.map((index) => {
            const isSettled = ScrambleTextUtils.getIsSettled(timing, settleTimes[index], index);
            const isPending = ScrambleTextUtils.getIsPending(timing, startTimes[index]);

            return (
                <span key={index} className={ScrambleTextStyles.scrambleTextCharacter}>
                    <span className={isSettled ? undefined : ScrambleTextStyles.scrambleTextSettling}>
                        {characters[index]}
                    </span>

                    {!isSettled && !isPending && (
                        <span className={ScrambleTextStyles.scrambleTextNoise} aria-hidden="true">
                            {noise[index]}
                        </span>
                    )}
                </span>
            );
        });

    const firstWordIndex = segments.findIndex((segment) => !segment.isWhitespace);

    const ownText = segments.map((segment, segmentIndex) =>
        segment.isWhitespace ? (
            <Fragment key={segmentIndex}>{segment.characters.join("")}</Fragment>
        ) : (
            <span
                key={segmentIndex}
                ref={segmentIndex === firstWordIndex ? wordRef : undefined}
                className={ScrambleTextStyles.scrambleTextWord}
            >
                {LetterDriverUtils.groupRuns(
                    directions,
                    segment.startIndex,
                    segment.startIndex + segment.characters.length,
                ).map((run, runIndex) => (
                    <span key={runIndex} className={LetterDriverStyles.letterDriverRun[run.direction]}>
                        {run.groups.map((group) =>
                            group.isNumber ? (
                                <span key={group.indices[0]} className={LetterDriverStyles.letterDriverNumber}>
                                    {renderCharacters(group.indices)}
                                </span>
                            ) : (
                                <Fragment key={group.indices[0]}>{renderCharacters(group.indices)}</Fragment>
                            ),
                        )}
                    </span>
                ))}
            </span>
        ),
    );

    return (
        <LetterDriverContextProvider value={driver}>
            {props.children}
            {!isDriven && ownText}
        </LetterDriverContextProvider>
    );
};
