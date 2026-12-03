import { createSignal } from "solid-js";

import { TagInput } from "@thewaver/ss-components-solid";
import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
import {
    DISABLED_BUT_REACHABLE_TOPICS_LABEL,
    STARTING_TAGS,
} from "@thewaver/ss-playground/App/Pages/TagInputPage/TagInputPage.const";
import {
    FIELD_GAP,
    FIELD_PADDING,
} from "@thewaver/ss-playground/App/StyledComponents/TextFieldContent/TextFieldContent.css";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import {
    PageTagContent,
    PageTagInputContent,
    PageTagInputPlaceholder,
} from "../../../StyledComponents/TagInputContent/TagInputContent";
import { PageTooltipContent } from "../../../StyledComponents/TooltipContent/TooltipContent";
import type { TagInputTooltipDocsExampleProps } from "../TagInputPageSolid.types";

type Props = TagInputTooltipDocsExampleProps;

export const TooltipDocsExample = (props: Props) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const valueSignal = createSignal(STARTING_TAGS);

    return (
        <TagInput
            value={valueSignal}
            ariaLabel={DISABLED_BUT_REACHABLE_TOPICS_LABEL}
            gap={FIELD_GAP}
            padding={FIELD_PADDING}
            minHeight={() => getThemeStyleSizes().input.height}
            isDisabled={props.isDisabled}
            isReachableWhenDisabled={props.isReachableWhenDisabled}
            computeTagAriaLabel={computeTagAriaLabel}
            renderContent={(getFlags) => <PageTagInputContent flags={getFlags} />}
            renderPlaceholder={() => <PageTagInputPlaceholder>Type and press Enter</PageTagInputPlaceholder>}
            renderTag={(getTag, getFlags) => <PageTagContent flags={getFlags}>{getTag()}</PageTagContent>}
            tooltipDefs={() => ({
                placement: () => ({ x: "center", y: "top_out" }),
                offset: () => ({ x: 0, y: 10 }),
                renderContent: (
                    getVisibilityTarget,
                    getTransitionDurationMs,
                    _getPlacement,
                    _getFlags,
                    getArrowAim,
                ) => (
                    <PageTooltipContent
                        visibilityTarget={getVisibilityTarget}
                        transitionDurationMs={getTransitionDurationMs}
                        arrowAim={getArrowAim}
                    >
                        Focusable so this tooltip can be read, but no tag may be added or removed.
                    </PageTooltipContent>
                ),
            })}
        />
    );
};
