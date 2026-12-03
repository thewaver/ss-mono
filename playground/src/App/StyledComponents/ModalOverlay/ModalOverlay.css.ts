import { styleVariants } from "@vanilla-extract/css";

import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const blurredOverlayVariants = styleVariants({
    on: [themeStyleEntries.overlay],
    off: { backdropFilter: "none" },
});

export const opaqueOverlayVariants = styleVariants({
    on: { backgroundColor: "black", opacity: 1 },
    off: { backgroundColor: "black", opacity: 0 },
});
