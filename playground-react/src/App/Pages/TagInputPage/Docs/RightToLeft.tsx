import { useState } from "react";

import { TagInput } from "@thewaver/ss-components-react";
import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
import {
    STARTING_TAGS,
    TOPICS_RIGHT_LEFT_BOX_LABEL,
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

export const RightToLeftDocsExample = () => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(STARTING_TAGS);

    return (
        <div dir={"rtl"}>
            <TagInput
                value={valueState}
                ariaLabel={TOPICS_RIGHT_LEFT_BOX_LABEL}
                gap={FIELD_GAP}
                padding={FIELD_PADDING}
                minHeight={themeStyleSizes.input.height}
                computeTagAriaLabel={computeTagAriaLabel}
                renderContent={(flags) => <PageTagInputContent flags={flags} />}
                renderPlaceholder={() => <PageTagInputPlaceholder>Type and press Enter</PageTagInputPlaceholder>}
                renderTag={(tag, flags) => <PageTagContent flags={flags}>{tag}</PageTagContent>}
            />
        </div>
    );
};
