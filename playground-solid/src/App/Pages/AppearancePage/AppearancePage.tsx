import { For, type ParentProps, Show, createSignal } from "solid-js";

import {
    Accordion,
    Button,
    Checkbox,
    Listbox,
    MediaQueryMonitorSolidUtils,
    Progress,
    Radio,
    RadioGroup,
    Range,
    SHAPE_REVEAL_DEFAULTS,
    SlideButton,
    SplitPane,
    Tabs,
    TagInput,
    TextInput,
    Toggle,
} from "@thewaver/ss-components-solid";
import { computeTagAriaLabel } from "@thewaver/ss-playground/App/PageComponents/Announcements/Announcements.const";
import {
    NO_MOTION_DURATION_MS,
    THEME_OPTIONS,
    THEME_STYLE_OPTIONS,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.const";
import type {
    PlaygroundTheme,
    PlaygroundThemeStyle,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";
import { DOCS_GAP } from "@thewaver/ss-playground/App/Pages/Accordions/AccordionPage/AccordionPage.const";
import {
    THEME_DESCRIPTION,
    THEME_STYLE_DESCRIPTION,
    THEME_STYLE_ROW_GAP,
    THEME_STYLE_SAMPLE_DROP_PROMPT,
    THEME_STYLE_SAMPLE_EXPANDED_SECTIONS,
    THEME_STYLE_SAMPLE_HOVERED_FLAGS,
    THEME_STYLE_SAMPLE_HOVERED_OPTION,
    THEME_STYLE_SAMPLE_INLINE_FLAGS,
    THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS,
    THEME_STYLE_SAMPLE_OPTIONS,
    THEME_STYLE_SAMPLE_PROGRESS,
    THEME_STYLE_SAMPLE_RANGE,
    THEME_STYLE_SAMPLE_SECTIONS,
    THEME_STYLE_SAMPLE_SECTION_BODY,
    THEME_STYLE_SAMPLE_SELECTED_OPTION,
    THEME_STYLE_SAMPLE_SELECTED_TAB,
    THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION,
    THEME_STYLE_SAMPLE_SPLIT,
    THEME_STYLE_SAMPLE_STATIC_ITEMS,
    THEME_STYLE_SAMPLE_TABS,
    THEME_STYLE_SAMPLE_TAB_PANEL,
    THEME_STYLE_SAMPLE_TAGS,
    THEME_STYLE_SAMPLE_TOOLTIP_TEXT,
    THEME_SWATCH_FAMILIES,
    THEME_SWATCH_SHADES,
    computeThemeRowId,
    computeThemeStyleRowId,
    computeThemeStyleSampleTooltipAim,
} from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";
import { RADIO_GROUP_GAP } from "@thewaver/ss-playground/App/Pages/RadioPage/RadioPage.const";
import { PAIR } from "@thewaver/ss-playground/App/Pages/SplitPanePage/SplitPanePage.const";
import { ROW_TAB_GAP, getPanelId, getTabId } from "@thewaver/ss-playground/App/Pages/TabsPage/TabsPage.const";
import * as tabsPageStyles from "@thewaver/ss-playground/App/Pages/TabsPage/TabsPage.css";
import { NO_FILES } from "@thewaver/ss-playground/App/StyledComponents/FileDropZoneContent/FileDropZoneContent.const";
import * as dropZoneStyles from "@thewaver/ss-playground/App/StyledComponents/FileDropZoneContent/FileDropZoneContent.css";
import {
    FIELD_GAP,
    FIELD_PADDING,
} from "@thewaver/ss-playground/App/StyledComponents/TextFieldContent/TextFieldContent.css";
import * as tooltipStyles from "@thewaver/ss-playground/App/StyledComponents/TooltipContent/TooltipContent.css";
import { computeTooltipGeometry } from "@thewaver/ss-playground/App/StyledComponents/TooltipContent/TooltipContent.utils";
import { PLAYGROUND_PALETTES } from "@thewaver/ss-playground/App/Theme.css";
import { PLAYGROUND_THEME_STYLES } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.const";
import { themeStyleStates } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.css";
import person from "@thewaver/ss-playground/App/person.svg";

import { PageLayer } from "../../PageComponents/Layer/Layer";
import { PageTabPanel } from "../../PageComponents/TabPanel/TabPanel";
import { getAppliedTheme, revealTheme } from "../../PageComponents/Theme/ThemeSolid.const";
import { ThemeStyleContextProvider, useThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
import { getAppliedThemeStyle, revealThemeStyle } from "../../PageComponents/ThemeStyle/ThemeStyleSolid.const";
import {
    PageAccordionHeader,
    PageAccordionPanel,
    PageAccordionWrapper,
} from "../../StyledComponents/AccordionContent/AccordionContent";
import { PageButtonContent } from "../../StyledComponents/ButtonContent/ButtonContent";
import { PageCheckboxContent } from "../../StyledComponents/CheckboxContent/CheckboxContent";
import { PageControlButtonContent } from "../../StyledComponents/ControlButtonContent/ControlButtonContent";
import {
    PageGlideFloater,
    renderPageHighlightFloater,
    renderPageSelectionFloater,
} from "../../StyledComponents/GlideFloater/GlideFloater";
import { PageIcon } from "../../StyledComponents/Icon/Icon";
import { PageInlineEditContent } from "../../StyledComponents/InlineEditContent/InlineEditContent";
import { useNextLayerClass } from "../../StyledComponents/Layer/Layer.context";
import { PageListboxSurface } from "../../StyledComponents/ListboxSurface/ListboxSurface";
import { PageProgressContent } from "../../StyledComponents/ProgressContent/ProgressContent";
import { PageRadioContent } from "../../StyledComponents/RadioContent/RadioContent";
import { PageRangeContent } from "../../StyledComponents/RangeContent/RangeContent";
import { PageSelectOptionContent } from "../../StyledComponents/SelectOptionContent/SelectOptionContent";
import { PageSlideButtonContent } from "../../StyledComponents/SlideButtonContent/SlideButtonContent";
import { PageSortableItemContent } from "../../StyledComponents/SortableContent/SortableContent";
import {
    PageSplitPaneBox,
    PageSplitPaneFrame,
    PageSplitPaneGutter,
} from "../../StyledComponents/SplitPaneContent/SplitPaneContent";
import { PageTabContent, PageTabFloater, PageTabGutter } from "../../StyledComponents/TabContent/TabContent";
import {
    PageTagContent,
    PageTagInputContent,
    PageTagInputPlaceholder,
} from "../../StyledComponents/TagInputContent/TagInputContent";
import { PageTextFieldAdornment } from "../../StyledComponents/TextFieldAdornment/TextFieldAdornment";
import { PageTextFieldButtonContent } from "../../StyledComponents/TextFieldButtonContent/TextFieldButtonContent";
import { PageTextFieldContent } from "../../StyledComponents/TextFieldContent/TextFieldContent";
import { PageToggleContent } from "../../StyledComponents/ToggleContent/ToggleContent";
import { PageTooltipSurface } from "../../StyledComponents/TooltipContent/TooltipSurface";
import type {
    ThemeRowProps,
    ThemeStyleHoveredOptionProps,
    ThemeStyleRowProps,
    ThemeStyleSampleColumnProps,
    ThemeStyleSamplesProps,
    ThemeStyleStateProps,
    ThemeStyleTabsSampleProps,
} from "./AppearancePage.types";

const ThemeStyleSampleColumn = (props: ParentProps<ThemeStyleSampleColumnProps>) => {
    const getNextLayerClass = useNextLayerClass();

    return (
        <div class={[styles.themeStyleColumn, getNextLayerClass()].join(" ")}>
            <PageLayer>
                <div class={styles.themeStyleColumnName}>{props.name}</div>

                {props.children}
            </PageLayer>
        </div>
    );
};

const ThemeStyleStateGrid = (props: ParentProps) => <div class={styles.themeStyleStateGrid}>{props.children}</div>;

const ThemeStyleStack = (props: ParentProps) => <div class={styles.themeStyleBarStack}>{props.children}</div>;

const ThemeStyleBarCell = (props: ParentProps<ThemeStyleStateProps>) => (
    <div class={styles.themeStyleBarCell}>
        <div class={styles.themeStyleBarCaption}>{props.state}</div>

        {props.children}
    </div>
);

const ThemeStyleButtonSample = (props: ThemeStyleStateProps) => (
    <Button
        sizing={"fill"}
        isPressed={props.isPressed}
        isDisabled={props.isDisabled}
        hasError={props.hasError}
        renderContent={(getFlags) => <PageButtonContent flags={getFlags}>{props.state}</PageButtonContent>}
    />
);

const ThemeStyleSimpleButtonSample = (props: ThemeStyleStateProps) => (
    <Button
        isPressed={props.isPressed}
        isDisabled={props.isDisabled}
        hasError={props.hasError}
        renderContent={(getFlags) => (
            <PageControlButtonContent flags={getFlags}>{props.state}</PageControlButtonContent>
        )}
    />
);

const ThemeStyleInlineSample = (props: ThemeStyleStateProps) => (
    <PageInlineEditContent
        flags={props.isHovered ? THEME_STYLE_SAMPLE_INLINE_HOVERED_FLAGS : THEME_STYLE_SAMPLE_INLINE_FLAGS}
    >
        {props.state}
    </PageInlineEditContent>
);

const ThemeStyleInputSample = (props: ThemeStyleStateProps) => {
    const valueSignal = createSignal(props.state);

    return (
        <TextInput
            value={valueSignal}
            padding={FIELD_PADDING}
            gap={FIELD_GAP}
            isReadOnly={props.isReadOnly}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(getFlags) => <PageTextFieldContent flags={getFlags} />}
            renderLeading={(getFlags) => (
                <PageTextFieldAdornment flags={getFlags}>
                    <PageIcon src={person} />
                </PageTextFieldAdornment>
            )}
            renderTrailing={() => (
                <Button
                    isDisabled={props.isDisabled}
                    renderContent={(getFlags) => (
                        <PageTextFieldButtonContent flags={getFlags}>Clear</PageTextFieldButtonContent>
                    )}
                />
            )}
        />
    );
};

const ThemeStyleToggleSample = (props: ThemeStyleStateProps) => {
    const checkedSignal = createSignal(props.isChecked ?? false);

    return (
        <Toggle
            checked={checkedSignal}
            isMixed={props.isMixed}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(getFlags) => <PageToggleContent flags={getFlags}>{props.state}</PageToggleContent>}
        />
    );
};

const ThemeStyleCheckboxSample = (props: ThemeStyleStateProps) => {
    const checkedSignal = createSignal(props.isChecked ?? false);

    return (
        <Checkbox
            checked={checkedSignal}
            isMixed={props.isMixed}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(getFlags) => <PageCheckboxContent flags={getFlags}>{props.state}</PageCheckboxContent>}
        />
    );
};

const ThemeStyleRadioSample = (props: ThemeStyleStateProps) => {
    const valueSignal = createSignal(props.isChecked ? props.state : undefined);

    return (
        <RadioGroup value={valueSignal} ariaLabel={props.state} gap={RADIO_GROUP_GAP} hasError={props.hasError}>
            <Radio
                value={() => props.state}
                ariaLabel={() => props.state}
                isDisabled={props.isDisabled}
                hasError={props.hasError}
                renderContent={(getFlags) => <PageRadioContent flags={getFlags}>{props.state}</PageRadioContent>}
            />
        </RadioGroup>
    );
};

const ThemeStyleProgressSample = (props: ThemeStyleStateProps) => (
    <ThemeStyleBarCell state={props.state}>
        <Progress
            value={THEME_STYLE_SAMPLE_PROGRESS}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(getState) => <PageProgressContent state={getState} />}
        />
    </ThemeStyleBarCell>
);

const ThemeStyleRangeSample = (props: ThemeStyleStateProps) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const valueSignal = createSignal(THEME_STYLE_SAMPLE_RANGE);

    return (
        <ThemeStyleBarCell state={props.state}>
            <Range
                value={valueSignal}
                ariaLabel={props.state}
                isDisabled={props.isDisabled}
                hasError={props.hasError}
                thumbSize={() => getThemeStyleSizes().range.thumb.width}
                renderContent={(getRenderProps) => <PageRangeContent renderProps={getRenderProps} />}
            />
        </ThemeStyleBarCell>
    );
};

const ThemeStyleTagSample = (props: ThemeStyleStateProps) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    const valueSignal = createSignal(THEME_STYLE_SAMPLE_TAGS);

    return (
        <TagInput
            value={valueSignal}
            ariaLabel={props.state}
            gap={FIELD_GAP}
            padding={FIELD_PADDING}
            minHeight={() => getThemeStyleSizes().input.height}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            computeTagAriaLabel={computeTagAriaLabel}
            renderContent={(getFlags) => <PageTagInputContent flags={getFlags} />}
            renderPlaceholder={() => <PageTagInputPlaceholder>{props.state}</PageTagInputPlaceholder>}
            renderTag={(getTag, getFlags) => <PageTagContent flags={getFlags}>{getTag()}</PageTagContent>}
        />
    );
};

const ThemeStyleSplitPaneSample = () => {
    const ratios = createSignal(THEME_STYLE_SAMPLE_SPLIT);

    return (
        <PageSplitPaneFrame>
            <SplitPane
                panes={PAIR}
                ratios={ratios}
                orientation={"horizontal"}
                ariaLabel={"Split pane"}
                renderPane={(_getPane, index) => (
                    <PageSplitPaneBox>{index === 0 ? "Navigation" : "Content"}</PageSplitPaneBox>
                )}
                renderGutter={(getFlags) => <PageSplitPaneGutter flags={getFlags} orientation={"horizontal"} />}
            />
        </PageSplitPaneFrame>
    );
};

const ThemeStyleDropZoneSample = (props: ThemeStyleStateProps) => (
    <div
        class={styles.themeStyleDropZoneSample}
        classList={{
            [themeStyleStates.isHovered]: props.isHovered,
            [themeStyleStates.isReceiving]: props.isReceiving,
            [themeStyleStates.isDisabled]: props.isDisabled,
            [themeStyleStates.hasError]: props.hasError,
        }}
    >
        <div class={dropZoneStyles.fileDropZonePrompt}>{THEME_STYLE_SAMPLE_DROP_PROMPT}</div>
        <div class={[dropZoneStyles.fileDropZoneNames, dropZoneStyles.isEmpty].join(" ")}>{NO_FILES}</div>
    </div>
);

const ThemeStyleTooltipSample = () => (
    <div class={styles.themeStyleTooltipSample}>
        <PageTooltipSurface
            hasArrow={true}
            computeGeometry={(size, bodyStyle) =>
                computeTooltipGeometry(
                    size,
                    { arrow: "even", arrowAim: computeThemeStyleSampleTooltipAim(size) },
                    bodyStyle,
                )
            }
        >
            <div class={tooltipStyles.tooltipBody}>{THEME_STYLE_SAMPLE_TOOLTIP_TEXT}</div>
        </PageTooltipSurface>
    </div>
);

const ThemeStyleHoveredOption = (props: ThemeStyleHoveredOptionProps) => (
    <div class={styles.themeStyleHoveredOption}>
        <Show when={props.isGliding}>
            <div class={styles.themeStyleHoveredFloater}>
                <PageGlideFloater kind={"highlight"} visibilityTarget={1} transitionDurationMs={0} />
            </div>
        </Show>

        <PageSelectOptionContent
            hasHoverFloater={props.isGliding}
            hasSelectionFloater={props.isGliding}
            flags={THEME_STYLE_SAMPLE_HOVERED_FLAGS}
        >
            {THEME_STYLE_SAMPLE_HOVERED_OPTION}
        </PageSelectOptionContent>
    </div>
);

const ThemeStyleListboxSample = () => {
    const valueSignal = createSignal<string | undefined>(THEME_STYLE_SAMPLE_SELECTED_OPTION);

    return (
        <PageListboxSurface>
            <Listbox
                value={valueSignal}
                options={THEME_STYLE_SAMPLE_OPTIONS}
                ariaLabel={"Listbox"}
                renderSelectionFloater={renderPageSelectionFloater}
                renderHighlightFloater={renderPageHighlightFloater}
                renderOption={(getOption, getFlags) => (
                    <PageSelectOptionContent hasHoverFloater hasSelectionFloater flags={getFlags}>
                        {getOption().value}
                    </PageSelectOptionContent>
                )}
            />

            <ThemeStyleHoveredOption isGliding />
        </PageListboxSurface>
    );
};

const ThemeStyleListboxWithoutFloaterSample = () => {
    const valueSignal = createSignal<string | undefined>(THEME_STYLE_SAMPLE_SELECTED_OPTION);

    return (
        <PageListboxSurface>
            <Listbox
                value={valueSignal}
                options={THEME_STYLE_SAMPLE_OPTIONS}
                ariaLabel={"Listbox without floater"}
                renderOption={(getOption, getFlags) => (
                    <PageSelectOptionContent flags={getFlags}>{getOption().value}</PageSelectOptionContent>
                )}
            />

            <ThemeStyleHoveredOption />
        </PageListboxSurface>
    );
};

const ThemeStyleSlideSample = (props: ThemeStyleStateProps) => {
    const getThemeStyleSizes = useThemeStyleSizes();

    return (
        <SlideButton
            ariaDescription={THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION}
            thumbSize={() => getThemeStyleSizes().slideButton.thumb.width}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            renderContent={(getRenderProps) => (
                <PageSlideButtonContent renderProps={getRenderProps}>{props.state}</PageSlideButtonContent>
            )}
        />
    );
};

const ThemeStyleTabsSample = (props: ThemeStyleTabsSampleProps) => {
    const getIdPrefix = () => `theme-style-${props.themeStyle}-${props.orientation}`;

    const getTabs = () =>
        THEME_STYLE_SAMPLE_TABS.map((tab) => ({
            ...tab,
            id: getTabId(getIdPrefix(), tab.value),
            panelId: getPanelId(getIdPrefix(), tab.value),
        }));

    return (
        <div class={tabsPageStyles.tabsDemo} data-orientation={props.orientation}>
            <Tabs
                orientation={props.orientation}
                tabGap={ROW_TAB_GAP}
                ariaLabel={"Tabs"}
                tabs={getTabs}
                selectedValue={() => THEME_STYLE_SAMPLE_SELECTED_TAB}
                renderGutter={() => <PageTabGutter orientation={props.orientation} />}
                renderSelectionFloater={(getVisibilityTarget, getTransitionDurationMs) => (
                    <PageTabFloater
                        orientation={props.orientation}
                        visibilityTarget={getVisibilityTarget}
                        transitionDurationMs={getTransitionDurationMs}
                    />
                )}
                renderTab={(getTab, getFlags) => (
                    <PageTabContent
                        flags={getFlags}
                        orientation={props.orientation}
                        isSelected={() => getTab().value === THEME_STYLE_SAMPLE_SELECTED_TAB}
                    >
                        {getTab().value}
                    </PageTabContent>
                )}
            />

            <div class={tabsPageStyles.tabsDemoPanel}>
                <PageTabPanel
                    id={getPanelId(getIdPrefix(), THEME_STYLE_SAMPLE_SELECTED_TAB)}
                    tabId={getTabId(getIdPrefix(), THEME_STYLE_SAMPLE_SELECTED_TAB)}
                >
                    {THEME_STYLE_SAMPLE_TAB_PANEL}
                </PageTabPanel>
            </div>
        </div>
    );
};

const ThemeStyleSamples = (props: ThemeStyleSamplesProps) => {
    const expandedSignal = createSignal(THEME_STYLE_SAMPLE_EXPANDED_SECTIONS);

    return (
        <>
            <ThemeStyleSampleColumn name={"Surface"}>
                <div class={styles.themeStylePanel}>{"A panel inside a surface."}</div>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Tabs"}>
                <ThemeStyleTabsSample themeStyle={props.themeStyle} orientation={"horizontal"} />
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Vertical tabs"}>
                <ThemeStyleTabsSample themeStyle={props.themeStyle} orientation={"vertical"} />
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Input"}>
                <ThemeStyleStack>
                    <ThemeStyleInputSample state={"Default"} />
                    <ThemeStyleInputSample state={"Read-only"} isReadOnly />
                    <ThemeStyleInputSample state={"Disabled"} isDisabled />
                    <ThemeStyleInputSample state={"Error"} hasError />
                    <ThemeStyleInlineSample state={"Inline"} />
                    <ThemeStyleInlineSample state={"Inline hovered"} isHovered />
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Tags"}>
                <ThemeStyleStack>
                    <ThemeStyleTagSample state={"Default"} />
                    <ThemeStyleTagSample state={"Disabled"} isDisabled />
                    <ThemeStyleTagSample state={"Error"} hasError />
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Listbox"}>
                <ThemeStyleStack>
                    <ThemeStyleBarCell state={"With floater"}>
                        <ThemeStyleListboxSample />
                    </ThemeStyleBarCell>

                    <ThemeStyleBarCell state={"Without floater"}>
                        <ThemeStyleListboxWithoutFloaterSample />
                    </ThemeStyleBarCell>
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Static item"}>
                <ThemeStyleStack>
                    <For each={THEME_STYLE_SAMPLE_STATIC_ITEMS}>
                        {(item) => <PageSortableItemContent flags={item.flags}>{item.state}</PageSortableItemContent>}
                    </For>
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Button"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleButtonSample state={"Default"} />
                    <ThemeStyleButtonSample state={"Pressed"} isPressed />
                    <ThemeStyleButtonSample state={"Disabled"} isDisabled />
                    <ThemeStyleButtonSample state={"Error"} hasError />
                    <ThemeStyleButtonSample state={"Pressed Error"} isPressed hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Simple button"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleSimpleButtonSample state={"Default"} />
                    <ThemeStyleSimpleButtonSample state={"Pressed"} isPressed />
                    <ThemeStyleSimpleButtonSample state={"Disabled"} isDisabled />
                    <ThemeStyleSimpleButtonSample state={"Error"} hasError />
                    <ThemeStyleSimpleButtonSample state={"Pressed Error"} isPressed hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Toggle"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleToggleSample state={"Off"} />
                    <ThemeStyleToggleSample state={"On"} isChecked />
                    <ThemeStyleToggleSample state={"Mixed"} isMixed />
                    <ThemeStyleToggleSample state={"Disabled"} isDisabled />
                    <ThemeStyleToggleSample state={"Error"} hasError />
                    <ThemeStyleToggleSample state={"On Error"} isChecked hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Checkbox"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleCheckboxSample state={"Off"} />
                    <ThemeStyleCheckboxSample state={"On"} isChecked />
                    <ThemeStyleCheckboxSample state={"Mixed"} isMixed />
                    <ThemeStyleCheckboxSample state={"Disabled"} isDisabled />
                    <ThemeStyleCheckboxSample state={"Error"} hasError />
                    <ThemeStyleCheckboxSample state={"On Error"} isChecked hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Radio"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleRadioSample state={"Off"} />
                    <ThemeStyleRadioSample state={"On"} isChecked />
                    <ThemeStyleRadioSample state={"Disabled"} isDisabled />
                    <ThemeStyleRadioSample state={"Error"} hasError />
                    <ThemeStyleRadioSample state={"On Error"} isChecked hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Progress"}>
                <ThemeStyleStack>
                    <ThemeStyleProgressSample state={"Default"} />
                    <ThemeStyleProgressSample state={"Error"} hasError />
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Range"}>
                <ThemeStyleStack>
                    <ThemeStyleRangeSample state={"Default"} />
                    <ThemeStyleRangeSample state={"Disabled"} isDisabled />
                    <ThemeStyleRangeSample state={"Error"} hasError />
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Slide button"}>
                <ThemeStyleStack>
                    <ThemeStyleSlideSample state={"Default"} />
                    <ThemeStyleSlideSample state={"Disabled"} isDisabled />
                    <ThemeStyleSlideSample state={"Error"} hasError />
                </ThemeStyleStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Accordion"}>
                <div class={styles.themeStyleWideSample}>
                    <Accordion
                        items={THEME_STYLE_SAMPLE_SECTIONS}
                        gap={DOCS_GAP}
                        expanded={expandedSignal}
                        renderSection={(renderContent, _, getFlags) => (
                            <PageAccordionWrapper flags={getFlags}>{renderContent()}</PageAccordionWrapper>
                        )}
                        renderHeader={(getItem, getFlags) => (
                            <PageAccordionHeader flags={getFlags}>{getItem().value}</PageAccordionHeader>
                        )}
                        renderPanel={(_getItem, getVisibilityTarget, getTransitionDurationMs) => (
                            <PageAccordionPanel
                                visibilityTarget={getVisibilityTarget}
                                transitionDurationMs={getTransitionDurationMs}
                            >
                                {THEME_STYLE_SAMPLE_SECTION_BODY}
                            </PageAccordionPanel>
                        )}
                    />
                </div>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Split pane"}>
                <ThemeStyleSplitPaneSample />
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Drop zone"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleBarCell state={"Default"}>
                        <ThemeStyleDropZoneSample state={"Default"} />
                    </ThemeStyleBarCell>
                    <ThemeStyleBarCell state={"Hovered"}>
                        <ThemeStyleDropZoneSample state={"Hovered"} isHovered />
                    </ThemeStyleBarCell>
                    <ThemeStyleBarCell state={"Receiving"}>
                        <ThemeStyleDropZoneSample state={"Receiving"} isReceiving />
                    </ThemeStyleBarCell>
                    <ThemeStyleBarCell state={"Disabled"}>
                        <ThemeStyleDropZoneSample state={"Disabled"} isDisabled />
                    </ThemeStyleBarCell>
                    <ThemeStyleBarCell state={"Error"}>
                        <ThemeStyleDropZoneSample state={"Error"} hasError />
                    </ThemeStyleBarCell>
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Tooltip"}>
                <ThemeStyleTooltipSample />
            </ThemeStyleSampleColumn>
        </>
    );
};

const ThemeStyleRow = (props: ThemeStyleRowProps) => (
    <Radio
        value={() => props.themeStyle}
        ariaLabel={() => props.label}
        sizing={"fill"}
        renderContent={(getFlags) => (
            <div id={computeThemeStyleRowId(props.themeStyle)} class={styles.themeStyleRow}>
                <div class={styles.themeStyleSampleBoundary}>
                    <div class={PLAYGROUND_THEME_STYLES[props.themeStyle]}>
                        <div class={styles.themeStyleSamples}>
                            <PageRadioContent flags={getFlags}>{props.label}</PageRadioContent>

                            <div class={styles.themeStyleColumns} inert aria-hidden="true">
                                <ThemeStyleContextProvider value={{ themeStyle: () => props.themeStyle }}>
                                    <ThemeStyleSamples themeStyle={props.themeStyle} />
                                </ThemeStyleContextProvider>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
    />
);

const ThemeRow = (props: ThemeRowProps) => (
    <Radio
        value={() => props.theme}
        ariaLabel={() => props.label}
        sizing={"fill"}
        renderContent={(getFlags) => (
            <div
                id={computeThemeRowId(props.theme)}
                class={`${styles.themeStyleRow} ${PLAYGROUND_PALETTES[props.theme]}`}
            >
                <div class={styles.themeStyleSamples}>
                    <PageRadioContent flags={getFlags}>{props.label}</PageRadioContent>

                    <div class={styles.themeGrid} inert aria-hidden="true">
                        <span />

                        <For each={THEME_SWATCH_FAMILIES}>
                            {(family) => <span class={styles.themeStyleColumnName}>{family}</span>}
                        </For>

                        <For each={THEME_SWATCH_SHADES}>
                            {(shade) => (
                                <>
                                    <span class={styles.themeStyleColumnName}>{shade}</span>

                                    <For each={THEME_SWATCH_FAMILIES}>
                                        {(family) => <div class={styles.themeSwatches[family][shade]} />}
                                    </For>
                                </>
                            )}
                        </For>
                    </div>
                </div>
            </div>
        )}
    />
);

export const AppearancePage = () => {
    const getPrefersReducedMotion = MediaQueryMonitorSolidUtils.createReducedMotion();

    const pickTheme = (theme: PlaygroundTheme) => {
        void revealTheme(theme, {
            origin: document.getElementById(computeThemeRowId(theme)) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: getPrefersReducedMotion() ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    const pickThemeStyle = (themeStyle: PlaygroundThemeStyle) => {
        void revealThemeStyle(themeStyle, {
            origin: document.getElementById(computeThemeStyleRowId(themeStyle)) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: getPrefersReducedMotion() ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    return (
        <div class={styles.appearancePage} data-view={"appearance"}>
            <h1 class={styles.appearanceTitle}>{"Appearance"}</h1>

            <section class={styles.appearanceSection}>
                <h2 class={styles.appearanceHeading}>{"Theme"}</h2>

                <p class={styles.appearanceDescription}>{THEME_DESCRIPTION}</p>

                <RadioGroup
                    value={[getAppliedTheme, pickTheme]}
                    ariaLabel={"Theme"}
                    orientation={"vertical"}
                    gap={THEME_STYLE_ROW_GAP}
                >
                    <For each={THEME_OPTIONS}>{(option) => <ThemeRow theme={option.value} label={option.label} />}</For>
                </RadioGroup>
            </section>

            <section class={styles.appearanceSection}>
                <h2 class={styles.appearanceHeading}>{"Theme style"}</h2>

                <p class={styles.appearanceDescription}>{THEME_STYLE_DESCRIPTION}</p>

                <RadioGroup
                    value={[getAppliedThemeStyle, pickThemeStyle]}
                    ariaLabel={"Theme style"}
                    orientation={"vertical"}
                    gap={THEME_STYLE_ROW_GAP}
                >
                    <For each={THEME_STYLE_OPTIONS}>
                        {(option) => <ThemeStyleRow themeStyle={option.value} label={option.label} />}
                    </For>
                </RadioGroup>
            </section>
        </div>
    );
};
