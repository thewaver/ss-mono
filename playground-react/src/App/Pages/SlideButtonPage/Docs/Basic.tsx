import { useState } from "react";

import { SlideButton } from "@thewaver/ss-components-react";
import { HOLD_ENTER_SPACE_SEND_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageSlideButtonContent } from "../../../StyledComponents/SlideButtonContent/SlideButtonContent";
import type { SlideButtonDocsExampleProps } from "../SlideButtonPageReact.types";

type Props = SlideButtonDocsExampleProps;

export const BasicDocsExample = (props: Props) => {
    const themeStyleSizes = useThemeStyleSizes();

    const [sends, setSends] = useState(0);

    return (
        <SlideButton
            ariaDescription={HOLD_ENTER_SPACE_SEND_DESCRIPTION}
            thumbSize={themeStyleSizes.slideButton.thumb.width}
            mode={props.mode}
            completionRatio={props.completionRatio}
            holdDurationMs={props.holdDurationMs}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            renderContent={(renderProps) => (
                <PageSlideButtonContent renderProps={renderProps}>{`Slide or hold (${sends})`}</PageSlideButtonContent>
            )}
            onActivate={() => {
                setSends((prev) => prev + 1);
            }}
        />
    );
};
