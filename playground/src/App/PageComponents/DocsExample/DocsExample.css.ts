import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";
import { exampleContainer, exampleDemo } from "../Examples/Examples.css";

export const docsExampleStack = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
    minWidth: 0,
});

export const docsExample = style([exampleContainer]);

export const docsExampleCode = style([themeStyleEntries.pageContainer]);

export const docsExampleSection = style({
    display: "flex",
    alignItems: "stretch",
    gap: themeVars.spacing.double,
    minWidth: 0,
});

export const docsExampleDemo = style([exampleDemo, { flex: "60 1 0", alignItems: "center" }]);

export const docsExampleDivider = style([
    themeStyleEntries.divider,
    {
        flexShrink: 0,
        borderLeftWidth: 1,
        borderLeftStyle: "solid",
    },
]);

export const docsExampleKnobs = style({
    flex: "40 1 0",
    minWidth: 0,
});
