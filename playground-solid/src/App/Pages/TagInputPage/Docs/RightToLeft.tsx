import { createSignal } from "solid-js";

import { TagInput } from "@thewaver/ss-components-solid";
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
    const getThemeStyleSizes = useThemeStyleSizes();

    const valueSignal = createSignal(STARTING_TAGS);

    return (
        <div dir={"rtl"}>
            <TagInput
                value={valueSignal}
                ariaLabel={TOPICS_RIGHT_LEFT_BOX_LABEL}
                gap={FIELD_GAP}
                padding={FIELD_PADDING}
                minHeight={() => getThemeStyleSizes().input.height}
                computeTagAriaLabel={computeTagAriaLabel}
                renderContent={(getFlags) => <PageTagInputContent flags={getFlags} />}
                renderPlaceholder={() => <PageTagInputPlaceholder>Type and press Enter</PageTagInputPlaceholder>}
                renderTag={(getTag, getFlags) => <PageTagContent flags={getFlags}>{getTag()}</PageTagContent>}
            />
        </div>
    );
};
