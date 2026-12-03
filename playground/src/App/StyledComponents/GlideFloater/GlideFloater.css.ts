import { style } from "@vanilla-extract/css";

import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const isVisible = style({});

const glideFloaterBase = style({
    width: "100%",
    height: "100%",
    opacity: 0,
    transitionProperty: "opacity",

    selectors: {
        [`&.${isVisible}`]: {
            opacity: 1,
        },
    },
});

export const selectionGlideFloater = style([themeStyleEntries.itemSelectionFloater, glideFloaterBase]);

export const highlightGlideFloater = style([themeStyleEntries.itemHoverFloater, glideFloaterBase]);
