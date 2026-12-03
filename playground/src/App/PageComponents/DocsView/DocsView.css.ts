import { style } from "@vanilla-extract/css";

import { LAYOUT } from "../../Layout.const";

import { layoutVars } from "../../Layout.css";
import { themeVars } from "../../Theme.css";
import { themeStyleEntries } from "../../ThemeStyles/ThemeStyle.css";

export const docsLayout = style({
    display: "flex",
    alignItems: "flex-start",
    gap: layoutVars.tableOfContentsGap,
    containerType: "inline-size",
});

export const docsTableOfContents = style({
    "position": "sticky",
    "top": 0,
    "flexShrink": 0,
    "width": layoutVars.tableOfContentsWidth,
    "fontSize": themeVars.fontSize.small,

    "@container": {
        [`(max-width: ${LAYOUT.tableOfContentsMinLayoutWidth}px)`]: {
            display: "none",
        },
    },
});

export const docsView = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.quad,
    flex: 1,
    minWidth: 0,
    maxWidth: layoutVars.contentWidth,
});

export const docsLead = style({
    maxWidth: layoutVars.readingWidth,
    margin: 0,
    fontSize: themeVars.fontSize.medium,
    fontWeight: "normal",
});

export const docsGroup = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.double,
});

export const docsGroupTitle = style({
    margin: 0,
    scrollMarginTop: themeVars.spacing.quad,
    fontSize: themeVars.fontSize.large,
    fontWeight: "normal",
});

export const docsSection = style({
    display: "flex",
    flexDirection: "column",
    gap: themeVars.spacing.full,
});

export const docsTableTitle = style({
    margin: 0,
    scrollMarginTop: themeVars.spacing.quad,
    fontFamily: "monospace",
    fontSize: themeVars.fontSize.small,
    fontWeight: "bold",
});

export const docsDescription = style({
    maxWidth: layoutVars.readingWidth,
    margin: 0,
    fontSize: themeVars.fontSize.small,
});

export const docsEmpty = style({
    opacity: 0.75,
});

export const docsTableScroller = style([
    themeStyleEntries.pageContainer,
    {
        overflowX: "auto",
    },
]);

export const docsTable = style({
    borderCollapse: "collapse",
    width: "100%",
    fontSize: themeVars.fontSize.small,
    textAlign: "left",
});

export const docsHeadCell = style([
    themeStyleEntries.divider,
    {
        padding: themeVars.spacing.full,
        whiteSpace: "nowrap",
        fontWeight: "bold",
        borderBottomWidth: 1,
        borderBottomStyle: "solid",
    },
]);

export const docsCell = style([
    themeStyleEntries.divider,
    {
        padding: themeVars.spacing.full,
        verticalAlign: "top",

        selectors: {
            [`tr:not(:last-child) > &`]: {
                borderBottomWidth: 1,
                borderBottomStyle: "solid",
            },
        },
    },
]);

export const docsNameCell = style([docsCell, { whiteSpace: "nowrap", fontFamily: "monospace" }]);

export const docsTypeCell = style([docsCell, { fontFamily: "monospace" }]);

export const docsOptional = style({
    opacity: 0.75,
});

export const docsPropName = style({
    gap: themeVars.spacing.half,
    padding: "0.125rem 0.25rem",
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: `color-mix(in srgb, currentColor 25%, transparent)`,
    fontFamily: "monospace",
    whiteSpace: "nowrap",
});

export const docsPending = style({
    opacity: 0.5,
    fontStyle: "italic",
});
