import { useState } from "react";

import { TagInput } from "@thewaver/ss-components-react";
import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
import { CROWDED_TAGS, NARROW_WIDTH } from "@thewaver/ss-playground/App/Pages/TagInputPage/TagInputPage.const";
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

export const CrowdedDocsExample = () => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(CROWDED_TAGS);

    return (
        <div style={{ width: `${NARROW_WIDTH}px` }}>
            <TagInput
                value={valueState}
                ariaLabel={"Crowded topics"}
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
