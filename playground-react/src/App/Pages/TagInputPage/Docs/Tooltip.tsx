import { useState } from "react";

import { TagInput } from "@thewaver/ss-components-react";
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
import type { TagInputTooltipDocsExampleProps } from "../TagInputPageReact.types";

type Props = TagInputTooltipDocsExampleProps;

export const TooltipDocsExample = (props: Props) => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(STARTING_TAGS);

    return (
        <TagInput
            value={valueState}
            ariaLabel={DISABLED_BUT_REACHABLE_TOPICS_LABEL}
            gap={FIELD_GAP}
            padding={FIELD_PADDING}
            minHeight={themeStyleSizes.input.height}
            isDisabled={props.isDisabled}
            isReachableWhenDisabled={props.isReachableWhenDisabled}
            computeTagAriaLabel={computeTagAriaLabel}
            renderContent={(flags) => <PageTagInputContent flags={flags} />}
            renderPlaceholder={() => <PageTagInputPlaceholder>Type and press Enter</PageTagInputPlaceholder>}
            renderTag={(tag, flags) => <PageTagContent flags={flags}>{tag}</PageTagContent>}
            tooltipDefs={{
                placement: { x: "center", y: "top_out" },
                offset: { x: 0, y: 10 },
                renderContent: (visibilityTarget, transitionDurationMs, _placement, _flags, arrowAim) => (
                    <PageTooltipContent visibilityTarget={visibilityTarget} transitionDurationMs={transitionDurationMs}>
                        Focusable so this tooltip can be read, but no tag may be added or removed.
                    </PageTooltipContent>
                ),
            }}
        />
    );
};
