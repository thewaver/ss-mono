import type { PathwaysConnectorStatus } from "@thewaver/ss-components";
import { style, styleVariants } from "@vanilla-extract/css";

import { themeVars } from "../../Theme.css";
import {
    CONNECTOR_FROM_COLOR,
    CONNECTOR_TO_COLOR,
    ROUTE_FROM_COLOR,
    ROUTE_TO_COLOR,
} from "../BracketPage/BracketPage.css";

export const CONNECTOR_COLORS: Record<PathwaysConnectorStatus, { fromColor: string; toColor: string }> = {
    other: { fromColor: CONNECTOR_FROM_COLOR, toColor: CONNECTOR_TO_COLOR },
    available: {
        fromColor: `color-mix(in srgb, ${CONNECTOR_FROM_COLOR}, ${ROUTE_FROM_COLOR})`,
        toColor: `color-mix(in srgb, ${CONNECTOR_TO_COLOR}, ${ROUTE_TO_COLOR})`,
    },
    taken: { fromColor: ROUTE_FROM_COLOR, toColor: ROUTE_TO_COLOR },
};

export {
    board,
    familyControls as controls,
    familyFrame as frame,
    familyStage as stage,
    node,
    nodeDisabled,
    nodeOnRoute,
    nodeRoot,
} from "../BracketPage/BracketPage.css";

export { numberInputStepperName as hiddenText } from "../../StyledComponents/NumberInputStepperContent/NumberInputStepperContent.css";

export const needsBadge = style({
    position: "absolute",
    padding: `0 ${themeVars.spacing.half}`,
    border: `2px solid ${themeVars.color.primary.main}`,
    borderRadius: themeVars.borderRadius.half,
    backgroundColor: themeVars.color.primary.contrast,
    color: themeVars.color.primary.main,
    fontSize: themeVars.fontSize.xSmall,
    fontWeight: "bold",
    pointerEvents: "none",
});

export const needsBadgeEdge = styleVariants({
    top: { top: 0, left: "50%", transform: "translate(-50%, -50%)" },
    bottom: { bottom: 0, left: "50%", transform: "translate(-50%, 50%)" },
    left: { left: 0, top: "50%", transform: "translate(-50%, -50%)" },
    right: { right: 0, top: "50%", transform: "translate(50%, -50%)" },
});
