import { useState } from "react";

import { SlideButton } from "@thewaver/ss-components-react";
import { HOLD_ENTER_SPACE_SEND_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageSlideButtonContent } from "../../../StyledComponents/SlideButtonContent/SlideButtonContent";
import type { SlideButtonDirectionsDocsExampleProps } from "../SlideButtonPageReact.types";

type Props = SlideButtonDirectionsDocsExampleProps;

export const DirectionsDocsExample = (props: Props) => {
    const themeStyleSizes = useThemeStyleSizes();

    const [sends, setSends] = useState(0);

    return (
        <div dir={props.direction}>
            <SlideButton
                ariaDescription={HOLD_ENTER_SPACE_SEND_DESCRIPTION}
                orientation={props.orientation}
                thumbSize={themeStyleSizes.slideButton.thumb.width}
                renderContent={(renderProps) => (
                    <PageSlideButtonContent renderProps={renderProps}>
                        {`Slide or hold (${sends})`}
                    </PageSlideButtonContent>
                )}
                onActivate={() => {
                    setSends((prev) => prev + 1);
                }}
            />
        </div>
    );
};
