import { MediaQueryMonitorReactUtils, SHAPE_REVEAL_DEFAULTS, Toggle } from "@thewaver/ss-components-react";
import {
    THEME_FIELD_ID,
    THEME_OPTIONS,
    THEME_STYLE_FIELD_ID,
    THEME_STYLE_OPTIONS,
    VIEWPORT_ANCHOR_OPTIONS,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.const";
import {
    DEFAULT_THEME,
    NO_MOTION_DURATION_MS,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.const";
import { EXAMPLES_ONLY_PROP } from "@thewaver/ss-playground/App/PageComponents/Prop/Prop.const";
import { DEFAULT_THEME_STYLE } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";

import { PageToggleContent } from "../../StyledComponents/ToggleContent/ToggleContent";
import { PageExampleKnobsButton } from "../ExampleKnobs/ExampleKnobs";
import { PageSelectField } from "../Field/Field";
import { PageProp } from "../Prop/Prop";
import { revealTheme, useAppliedTheme } from "../Theme/ThemeReact.const";
import { revealThemeStyle, useAppliedThemeStyle } from "../ThemeStyle/ThemeStyleReact.const";
import type {
    PageNavSettingsProps,
    PlaygroundTheme,
    PlaygroundThemeStyle,
    ViewportAnchor,
} from "./NavSettingsReact.types";

const computeViewportAnchorLabel = (anchor: ViewportAnchor) =>
    VIEWPORT_ANCHOR_OPTIONS.find((option) => option.value === anchor)?.label ?? String(anchor);

const computeThemeLabel = (theme: PlaygroundTheme) =>
    THEME_OPTIONS.find((option) => option.value === theme)?.label ?? theme;

const computeThemeStyleLabel = (themeStyle: PlaygroundThemeStyle) =>
    THEME_STYLE_OPTIONS.find((option) => option.value === themeStyle)?.label ?? themeStyle;

export const PageNavSettings = (props: PageNavSettingsProps) => {
    const theme = useAppliedTheme();
    const themeStyle = useAppliedThemeStyle();

    const prefersReducedMotion = MediaQueryMonitorReactUtils.useReducedMotion();

    const pickTheme = (nextTheme: PlaygroundTheme) => {
        void revealTheme(nextTheme, {
            origin: document.getElementById(THEME_FIELD_ID) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: prefersReducedMotion ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    const pickThemeStyle = (nextThemeStyle: PlaygroundThemeStyle) => {
        void revealThemeStyle(nextThemeStyle, {
            origin: document.getElementById(THEME_STYLE_FIELD_ID) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: prefersReducedMotion ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    return (
        <PageExampleKnobsButton
            exampleKey={"library"}
            exampleName={"Library"}
            renderKnobs={() => (
                <>
                    <PageProp
                        itemKey={"showsDescriptionOnly"}
                        label={"Show pages without examples"}
                        hint={
                            "Lists the pages with no live examples anywhere, only a description and the API, which are hidden otherwise."
                        }
                        controls={EXAMPLES_ONLY_PROP}
                        defaultValue={false}
                    >
                        <Toggle
                            checked={props.showsDescriptionOnly}
                            ariaLabel={"Show pages without examples"}
                            renderContent={(flags) => <PageToggleContent flags={flags} />}
                        />
                    </PageProp>

                    <PageProp
                        itemKey={"viewportAnchor"}
                        label={"Viewport anchor"}
                        hint={
                            "The height the whole playground is laid out at before it is scaled to fit the window. None lays it out at the window's own size and Auto at the screen's height, both at the window's shape; 1080p and 1440p lay out a fixed 16:9 page of that height, with empty bars around it."
                        }
                        controls={EXAMPLES_ONLY_PROP}
                        defaultValue={"Auto"}
                    >
                        <PageSelectField
                            value={props.viewportAnchor[0]}
                            values={VIEWPORT_ANCHOR_OPTIONS.map((option) => option.value)}
                            computeLabel={computeViewportAnchorLabel}
                            ariaLabel={"Viewport anchor"}
                            onChange={props.viewportAnchor[1]}
                        />
                    </PageProp>

                    <PageProp
                        itemKey={"theme"}
                        label={"Theme"}
                        hint={
                            "Which color theme the playground is drawn in, independent of the framework it runs in. The new theme is uncovered by a circle growing from this field."
                        }
                        controls={EXAMPLES_ONLY_PROP}
                        defaultValue={computeThemeLabel(DEFAULT_THEME)}
                    >
                        <PageSelectField
                            id={THEME_FIELD_ID}
                            value={theme}
                            values={THEME_OPTIONS.map((option) => option.value)}
                            computeLabel={computeThemeLabel}
                            ariaLabel={"Theme"}
                            onChange={pickTheme}
                        />
                    </PageProp>

                    <PageProp
                        itemKey={"themeStyle"}
                        label={"Theme style"}
                        hint={
                            "How the playground is drawn: the shapes, borders, shadows and fonts its controls are painted with, and where the theme's colors go. The new theme style is uncovered by a circle growing from this field."
                        }
                        controls={EXAMPLES_ONLY_PROP}
                        defaultValue={computeThemeStyleLabel(DEFAULT_THEME_STYLE)}
                    >
                        <PageSelectField
                            id={THEME_STYLE_FIELD_ID}
                            value={themeStyle}
                            values={THEME_STYLE_OPTIONS.map((option) => option.value)}
                            computeLabel={computeThemeStyleLabel}
                            ariaLabel={"Theme style"}
                            onChange={pickThemeStyle}
                        />
                    </PageProp>
                </>
            )}
        />
    );
};
