import { useState } from "react";

import { TagInput } from "@thewaver/ss-components-react";
import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
import { STARTING_TAGS } from "@thewaver/ss-playground/App/Pages/TagInputPage/TagInputPage.const";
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
import type { TagInputBasicDocsExampleProps } from "../TagInputPageReact.types";

type Props = TagInputBasicDocsExampleProps;

export const BasicDocsExample = (props: Props) => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(STARTING_TAGS);

    return (
        <TagInput
            value={valueState}
            ariaLabel={"Topics"}
            gap={FIELD_GAP}
            padding={FIELD_PADDING}
            minHeight={themeStyleSizes.input.height}
            hasError={props.hasError}
            isDisabled={props.isDisabled}
            computeTagAriaLabel={computeTagAriaLabel}
            renderContent={(flags) => <PageTagInputContent flags={flags} />}
            renderPlaceholder={() => <PageTagInputPlaceholder>Type and press Enter</PageTagInputPlaceholder>}
            renderTag={(tag, flags) => <PageTagContent flags={flags}>{tag}</PageTagContent>}
        />
    );
};
