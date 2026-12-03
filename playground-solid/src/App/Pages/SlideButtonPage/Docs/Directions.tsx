import { createSignal } from "solid-js";

import { SlideButton, access } from "@thewaver/ss-components-solid";
import { HOLD_ENTER_SPACE_SEND_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageSlideButtonContent } from "../../../StyledComponents/SlideButtonContent/SlideButtonContent";
import type { SlideButtonDirectionsDocsExampleProps } from "../SlideButtonPageSolid.types";

type Props = SlideButtonDirectionsDocsExampleProps;

export const DirectionsDocsExample = (props: Props) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const [getSends, setSends] = createSignal(0);

    return (
        <div dir={access(props.direction)}>
            <SlideButton
                ariaDescription={HOLD_ENTER_SPACE_SEND_DESCRIPTION}
                orientation={props.orientation}
                thumbSize={() => getThemeStyleSizes().slideButton.thumb.width}
                renderContent={(getRenderProps) => (
                    <PageSlideButtonContent renderProps={getRenderProps}>
                        {`Slide or hold (${getSends()})`}
                    </PageSlideButtonContent>
                )}
                onActivate={() => {
                    setSends((sends) => sends + 1);
                }}
            />
        </div>
    );
};
