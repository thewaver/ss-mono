import { describe, expect, it } from "vitest";

import { StringUtils } from "@thewaver/ss-utils";

import { LetterDriverUtils } from "./LetterDriver.utils";

describe("indexSegments", () => {
    it("counts a run of text by character and an image or a break as one", () => {
        const { segments, count } = LetterDriverUtils.indexSegments([
            { type: "text", text: "ab", metrics: {}, nonMetrics: {}, meta: { common: { dataset: {}, title: "" } } },
            { type: "linebreak" },
            { type: "text", text: "😀c", metrics: {}, nonMetrics: {}, meta: { common: { dataset: {}, title: "" } } },
        ]);

        expect(segments.map((segment) => segment.startIndex)).toEqual([0, 2, 3]);
        expect(count).toBe(5);
    });
});

describe("getCharacters", () => {
    it("spells text as itself, and an image and a break as the letters a drawer reports for them", () => {
        const { segments } = LetterDriverUtils.indexSegments([
            { type: "text", text: "ab", metrics: {}, nonMetrics: {}, meta: { common: { dataset: {}, title: "" } } },
            { type: "linebreak" },
            { type: "atomic", element: {} as HTMLElement, width: 10, height: 10 },
        ]);

        expect(LetterDriverUtils.getCharacters(segments)).toEqual(["a", "b", "\n", "\uFFFC"]);
    });
});

describe("computeDirections", () => {
    const directionsOf = (text: string, baseDirection: "ltr" | "rtl" = "ltr") => {
        const characters = StringUtils.splitSeparableLetters(text);
        const directions = LetterDriverUtils.computeDirections(characters, baseDirection);

        return characters.map((character, index) => `${character}:${directions[index]?.direction}`);
    };

    it("gives a letter its script's direction, and a space the direction shared by the words either side", () => {
        expect(directionsOf("ab مرحبا بالعالم")).toEqual([
            "a:ltr",
            "b:ltr",
            " :ltr",
            "مرحبا:rtl",
            " :rtl",
            "بالعالم:rtl",
        ]);
    });

    it("gives a number the direction of the last letter before it, or the element's with none before it", () => {
        expect(directionsOf("مرحبا 3.5")).toEqual(["مرحبا:rtl", " :rtl", "3:rtl", ".:rtl", "5:rtl"]);
        expect(directionsOf("7 a", "rtl")).toEqual(["7:rtl", " :rtl", "a:ltr"]);
    });

    it("counts a sign against a number as part of it", () => {
        expect(directionsOf("ok 3.5% مرحبا", "rtl").slice(3, 7)).toEqual(["3:ltr", ".:ltr", "5:ltr", "%:ltr"]);
        expect(directionsOf("ok $5", "rtl").slice(3)).toEqual(["$:ltr", "5:ltr"]);
    });

    it("keeps a sign apart from a number after an Arabic letter, as the browser does", () => {
        const characters = StringUtils.splitSeparableLetters("مرحبا $5");
        const entries = LetterDriverUtils.computeDirections(characters, "ltr");

        expect(entries.map((entry) => entry.isNumberPart)).toEqual([false, false, false, true]);
        expect(
            LetterDriverUtils.computeDirections(StringUtils.splitSeparableLetters("שלום $5"), "ltr").map(
                (entry) => entry.isNumberPart,
            ),
        ).toEqual([false, false, true, true]);
    });

    it("gives a pair of brackets one direction, from what they hold and what comes before them", () => {
        expect(directionsOf("مرحبا 1 (نعم) ok").filter((entry) => /^[()]/.test(entry))).toEqual(["(:rtl", "):rtl"]);
        expect(directionsOf("ok (نعم) ok").filter((entry) => /^[()]/.test(entry))).toEqual(["(:ltr", "):ltr"]);
        expect(directionsOf("ok (نعم) ok", "rtl").filter((entry) => /^[()]/.test(entry))).toEqual(["(:rtl", "):rtl"]);
    });

    it("leaves what sits between two directions, and the text's ends, to the element's direction", () => {
        expect(directionsOf("a, مرحبا!", "rtl")).toEqual(["a:ltr", ",:rtl", " :rtl", "مرحبا:rtl", "!:rtl"]);
        expect(directionsOf("a, مرحبا!", "ltr")).toEqual(["a:ltr", ",:ltr", " :ltr", "مرحبا:rtl", "!:ltr"]);
    });

    it("starts afresh after a line break the text holds", () => {
        expect(
            LetterDriverUtils.computeDirections(["مرحبا", "\n", "1"], "ltr").map((entry) => entry.direction),
        ).toEqual(["rtl", "ltr", "ltr"]);
    });
});

describe("groupRuns", () => {
    it("covers every letter of the stretch once, and keeps a number's digits in one group", () => {
        const characters = StringUtils.splitSeparableLetters("Hi مرحبا 2026!");
        const directions = LetterDriverUtils.computeDirections(characters, "ltr");
        const runs = LetterDriverUtils.groupRuns(directions, 1, characters.length);

        expect(runs.flatMap((run) => run.groups.flatMap((group) => group.indices))).toEqual(
            characters.map((_, index) => index).slice(1),
        );
        expect(runs.map((run) => run.direction)).toEqual(["ltr", "rtl", "ltr"]);
        expect(runs[1]?.groups.find((group) => group.isNumber)?.indices.map((index) => characters[index])).toEqual([
            "2",
            "0",
            "2",
            "6",
        ]);
    });
});
