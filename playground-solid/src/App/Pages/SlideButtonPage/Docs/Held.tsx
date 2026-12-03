import { createSignal } from "solid-js";

import { Button, SlideButton } from "@thewaver/ss-components-solid";
import { HOLD_ENTER_SPACE_ARM_DESCRIPTION } from "@thewaver/ss-playground/App/Pages/SlideButtonPage/SlideButtonPage.const";
import { CONTROL_GLYPHS } from "@thewaver/ss-playground/App/StyledComponents/ControlButtonContent/ControlButtonContent.const";

import { PageControlRow } from "../../../PageComponents/ControlRow/ControlRow";
import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import { PageControlButtonContent } from "../../../StyledComponents/ControlButtonContent/ControlButtonContent";
import { PageSlideButtonContent } from "../../../StyledComponents/SlideButtonContent/SlideButtonContent";

export const HeldDocsExample = () => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const [getIsArmed, setIsArmed] = createSignal(false);

    return (
        <PageControlRow>
            <SlideButton
                ariaDescription={HOLD_ENTER_SPACE_ARM_DESCRIPTION}
                isPressed={getIsArmed}
                thumbSize={() => getThemeStyleSizes().slideButton.thumb.width}
                renderContent={(getRenderProps) => (
                    <PageSlideButtonContent renderProps={getRenderProps}>Slide or hold</PageSlideButtonContent>
                )}
                onActivate={() => {
                    setIsArmed(true);
                }}
            />

            <Button
                isDisabled={() => !getIsArmed()}
                ariaLabel={"Reset"}
                renderContent={(getFlags) => (
                    <PageControlButtonContent flags={getFlags} glyph={CONTROL_GLYPHS.replay} />
                )}
                onClick={() => {
                    setIsArmed(false);
                }}
            />
        </PageControlRow>
    );
};
