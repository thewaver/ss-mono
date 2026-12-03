import { style } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import { themeStyleEntries, themeStyleStates } from "../../ThemeStyles/ThemeStyle.css";

export const isCurrent = style([themeStyleStates.isCurrent]);
export const isHovered = style({});
export const isDisabled = style({});

export const breadcrumbContent = style([
    themeStyleEntries.breadcrumb,
    {
        display: "flex",
        alignItems: "center",
        padding: themeVars.spacing.half,
        borderRadius: themeVars.borderRadius.half,
        fontSize: themeVars.fontSize.small,
        whiteSpace: "nowrap",
        transition: `color ${themeVars.animation.fast}, filter ${themeVars.animation.fast}, opacity ${themeVars.animation.fast}`,

        selectors: {
            [`&.${isCurrent}`]: {
                fontWeight: "bold",
            },
            [`&.${isHovered}`]: {
                filter: themeVars.hover.filter,
                textDecoration: "underline",
            },
            [`&.${isDisabled}`]: {
                filter: themeVars.disabled.filter,
                opacity: themeVars.disabled.opacity,
            },
        },
    },
]);

export const breadcrumbSeparator = style([
    themeStyleEntries.breadcrumbSeparator,
    {
        paddingInline: themeVars.spacing.half,
        fontSize: themeVars.fontSize.small,
    },
]);
