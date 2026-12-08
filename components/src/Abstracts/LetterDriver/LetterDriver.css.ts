import { createVar, style, styleVariants } from "@vanilla-extract/css";

export const letterDriverTimeVar = createVar();

export const letterDriverRun = styleVariants({
    ltr: {
        direction: "ltr",
        selectors: { "&::before, &::after": { content: ['"\\200E"', '"\\200E" / ""'] } },
    },
    rtl: {
        direction: "rtl",
        selectors: { "&::before, &::after": { content: ['"\\200F"', '"\\200F" / ""'] } },
    },
});

export const letterDriverNumber = style({
    unicodeBidi: "isolate",
    direction: "ltr",
});
