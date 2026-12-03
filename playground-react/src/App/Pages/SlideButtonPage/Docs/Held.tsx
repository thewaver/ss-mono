import { useState } from "react";

import { Button, SlideButton } from "@thewaver/ss-components-react";
import { HOLD_ENTER_SPACE_ARM_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";
import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

import { PageControlRow } from "../../../PageComponents/ControlRow/ControlRow";
import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageControlButtonContent } from "../../../StyledComponents/ControlButtonContent/ControlButtonContent";
import { PageSlideButtonContent } from "../../../StyledComponents/SlideButtonContent/SlideButtonContent";

export const HeldDocsExample = () => {
    const themeStyleSizes = useThemeStyleSizes();

    const [isArmed, setIsArmed] = useState(false);

    return (
        <PageControlRow>
            <SlideButton
                ariaDescription={HOLD_ENTER_SPACE_ARM_DESCRIPTION}
                isPressed={isArmed}
                thumbSize={themeStyleSizes.slideButton.thumb.width}
                renderContent={(renderProps) => (
                    <PageSlideButtonContent renderProps={renderProps}>Slide or hold</PageSlideButtonContent>
                )}
                onActivate={() => {
                    setIsArmed(true);
                }}
            />

            <Button
                isDisabled={!isArmed}
                ariaLabel={"Reset"}
                renderContent={(flags) => <PageControlButtonContent flags={flags} glyph={CONTROL_GLYPHS.replay} />}
                onClick={() => {
                    setIsArmed(false);
                }}
            />
        </PageControlRow>
    );
};
