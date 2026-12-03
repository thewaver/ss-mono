import { Fragment, type PropsWithChildren, useState } from "react";

import {
    Accordion,
    Button,
    Checkbox,
    Listbox,
    MediaQueryMonitorReactUtils,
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
} from "@thewaver/ss-components-react";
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
import { revealTheme, useAppliedTheme } from "../../PageComponents/Theme/ThemeReact.const";
import { ThemeStyleContextProvider, useThemeStyleSizes } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
import { revealThemeStyle, useAppliedThemeStyle } from "../../PageComponents/ThemeStyle/ThemeStyleReact.const";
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
    ThemeStyleStateGridProps,
    ThemeStyleStateProps,
} from "./AppearancePage.types";

const ThemeStyleSampleColumn = (props: PropsWithChildren<ThemeStyleSampleColumnProps>) => {
    const nextLayerClass = useNextLayerClass();

    return (
        <div
            className={[styles.themeStyleColumn, nextLayerClass, props.isWide && styles.themeStyleWideColumn]
                .filter(Boolean)
                .join(" ")}
        >
            <PageLayer>
                <div className={styles.themeStyleColumnName}>{props.name}</div>

                {props.children}
            </PageLayer>
        </div>
    );
};

const ThemeStyleStateGrid = (props: PropsWithChildren<ThemeStyleStateGridProps>) => (
    <div
        className={[styles.themeStyleStateGrid, props.isFitted && styles.themeStyleFittedStateGrid]
            .filter(Boolean)
            .join(" ")}
    >
        {props.children}
    </div>
);

const ThemeStyleBarStack = (props: PropsWithChildren) => (
    <div className={styles.themeStyleBarStack}>{props.children}</div>
);

const ThemeStyleBarCell = (props: PropsWithChildren<ThemeStyleStateProps>) => (
    <div className={styles.themeStyleBarCell}>
        <div className={styles.themeStyleBarCaption}>{props.state}</div>

        {props.children}
    </div>
);

const ThemeStyleButtonSample = (props: ThemeStyleStateProps) => (
    <Button
        sizing={"fill"}
        isPressed={props.isPressed}
        isDisabled={props.isDisabled}
        hasError={props.hasError}
        renderContent={(flags) => <PageButtonContent flags={flags}>{props.state}</PageButtonContent>}
    />
);

const ThemeStyleSimpleButtonSample = (props: ThemeStyleStateProps) => (
    <Button
        isPressed={props.isPressed}
        isDisabled={props.isDisabled}
        hasError={props.hasError}
        renderContent={(flags) => <PageControlButtonContent flags={flags}>{props.state}</PageControlButtonContent>}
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
    const valueState = useState(props.state);

    return (
        <TextInput
            value={valueState}
            padding={FIELD_PADDING}
            gap={FIELD_GAP}
            isReadOnly={props.isReadOnly}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(flags) => <PageTextFieldContent flags={flags} />}
            renderLeading={(flags) => (
                <PageTextFieldAdornment flags={flags}>
                    <PageIcon src={person} />
                </PageTextFieldAdornment>
            )}
            renderTrailing={() => (
                <Button
                    isDisabled={props.isDisabled}
                    renderContent={(flags) => (
                        <PageTextFieldButtonContent flags={flags}>Clear</PageTextFieldButtonContent>
                    )}
                />
            )}
        />
    );
};

const ThemeStyleToggleSample = (props: ThemeStyleStateProps) => {
    const checkedState = useState(props.isChecked ?? false);

    return (
        <Toggle
            checked={checkedState}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(flags) => <PageToggleContent flags={flags}>{props.state}</PageToggleContent>}
        />
    );
};

const ThemeStyleCheckboxSample = (props: ThemeStyleStateProps) => {
    const checkedState = useState(props.isChecked ?? false);

    return (
        <Checkbox
            checked={checkedState}
            isMixed={props.isMixed}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            ariaLabel={props.state}
            renderContent={(flags) => <PageCheckboxContent flags={flags}>{props.state}</PageCheckboxContent>}
        />
    );
};

const ThemeStyleRadioSample = (props: ThemeStyleStateProps) => {
    const valueState = useState(props.isChecked ? props.state : undefined);

    return (
        <RadioGroup value={valueState} ariaLabel={props.state} gap={RADIO_GROUP_GAP} hasError={props.hasError}>
            <Radio
                value={props.state}
                ariaLabel={props.state}
                isDisabled={props.isDisabled}
                hasError={props.hasError}
                renderContent={(flags) => <PageRadioContent flags={flags}>{props.state}</PageRadioContent>}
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
            renderContent={(state) => <PageProgressContent state={state} />}
        />
    </ThemeStyleBarCell>
);

const ThemeStyleRangeSample = (props: ThemeStyleStateProps) => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(THEME_STYLE_SAMPLE_RANGE);

    return (
        <ThemeStyleBarCell state={props.state}>
            <Range
                value={valueState}
                ariaLabel={props.state}
                isDisabled={props.isDisabled}
                hasError={props.hasError}
                thumbSize={themeStyleSizes.range.thumb.width}
                renderContent={(renderProps) => <PageRangeContent renderProps={renderProps} />}
            />
        </ThemeStyleBarCell>
    );
};

const ThemeStyleTagSample = (props: ThemeStyleStateProps) => {
    const themeStyleSizes = useThemeStyleSizes();

    const valueState = useState(THEME_STYLE_SAMPLE_TAGS);

    return (
        <TagInput
            value={valueState}
            ariaLabel={props.state}
            gap={FIELD_GAP}
            padding={FIELD_PADDING}
            minHeight={themeStyleSizes.input.height}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            computeTagAriaLabel={computeTagAriaLabel}
            renderContent={(flags) => <PageTagInputContent flags={flags} />}
            renderPlaceholder={() => <PageTagInputPlaceholder>{props.state}</PageTagInputPlaceholder>}
            renderTag={(tag, flags) => <PageTagContent flags={flags}>{tag}</PageTagContent>}
        />
    );
};

const ThemeStyleSplitPaneSample = () => {
    const ratios = useState(THEME_STYLE_SAMPLE_SPLIT);

    return (
        <PageSplitPaneFrame>
            <SplitPane
                panes={PAIR}
                ratios={ratios}
                orientation={"horizontal"}
                ariaLabel={"Split pane"}
                renderPane={(_pane, index) => (
                    <PageSplitPaneBox>{index === 0 ? "Navigation" : "Content"}</PageSplitPaneBox>
                )}
                renderGutter={(flags) => <PageSplitPaneGutter flags={flags} orientation={"horizontal"} />}
            />
        </PageSplitPaneFrame>
    );
};

const ThemeStyleDropZoneSample = (props: ThemeStyleStateProps) => (
    <div
        className={[
            styles.themeStyleDropZoneSample,
            props.isHovered && themeStyleStates.isHovered,
            props.isReceiving && themeStyleStates.isReceiving,
            props.isDisabled && themeStyleStates.isDisabled,
            props.hasError && themeStyleStates.hasError,
        ]
            .filter(Boolean)
            .join(" ")}
    >
        <div className={dropZoneStyles.fileDropZonePrompt}>{THEME_STYLE_SAMPLE_DROP_PROMPT}</div>
        <div className={[dropZoneStyles.fileDropZoneNames, dropZoneStyles.isEmpty].join(" ")}>{NO_FILES}</div>
    </div>
);

const ThemeStyleTooltipSample = () => (
    <div className={styles.themeStyleTooltipSample}>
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
            <div className={tooltipStyles.tooltipBody}>{THEME_STYLE_SAMPLE_TOOLTIP_TEXT}</div>
        </PageTooltipSurface>
    </div>
);

const ThemeStyleHoveredOption = (props: ThemeStyleHoveredOptionProps) => (
    <div className={styles.themeStyleHoveredOption}>
        {props.isGliding ? (
            <div className={styles.themeStyleHoveredFloater}>
                <PageGlideFloater kind={"highlight"} visibilityTarget={1} transitionDurationMs={0} />
            </div>
        ) : null}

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
    const valueState = useState<string | undefined>(THEME_STYLE_SAMPLE_SELECTED_OPTION);

    return (
        <PageListboxSurface>
            <Listbox
                value={valueState}
                options={THEME_STYLE_SAMPLE_OPTIONS}
                ariaLabel={"Listbox"}
                renderSelectionFloater={renderPageSelectionFloater}
                renderHighlightFloater={renderPageHighlightFloater}
                renderOption={(option, flags) => (
                    <PageSelectOptionContent hasHoverFloater hasSelectionFloater flags={flags}>
                        {option.value}
                    </PageSelectOptionContent>
                )}
            />

            <ThemeStyleHoveredOption isGliding />
        </PageListboxSurface>
    );
};

const ThemeStyleListboxWithoutFloaterSample = () => {
    const valueState = useState<string | undefined>(THEME_STYLE_SAMPLE_SELECTED_OPTION);

    return (
        <PageListboxSurface>
            <Listbox
                value={valueState}
                options={THEME_STYLE_SAMPLE_OPTIONS}
                ariaLabel={"Listbox without floater"}
                renderOption={(option, flags) => (
                    <PageSelectOptionContent flags={flags}>{option.value}</PageSelectOptionContent>
                )}
            />

            <ThemeStyleHoveredOption />
        </PageListboxSurface>
    );
};

const ThemeStyleSlideSample = (props: ThemeStyleStateProps) => {
    const themeStyleSizes = useThemeStyleSizes();

    return (
        <SlideButton
            ariaDescription={THEME_STYLE_SAMPLE_SLIDE_DESCRIPTION}
            thumbSize={themeStyleSizes.slideButton.thumb.width}
            isDisabled={props.isDisabled}
            hasError={props.hasError}
            renderContent={(renderProps) => (
                <PageSlideButtonContent renderProps={renderProps}>{props.state}</PageSlideButtonContent>
            )}
        />
    );
};

const ThemeStyleSamples = (props: ThemeStyleSamplesProps) => {
    const expandedState = useState(THEME_STYLE_SAMPLE_EXPANDED_SECTIONS);

    const idPrefix = `theme-style-${props.themeStyle}`;

    const tabs = THEME_STYLE_SAMPLE_TABS.map((tab) => ({
        ...tab,
        id: getTabId(idPrefix, tab.value),
        panelId: getPanelId(idPrefix, tab.value),
    }));

    return (
        <>
            <ThemeStyleSampleColumn name={"Surface"}>
                <div className={styles.themeStylePanel}>{"A panel inside a surface."}</div>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Tabs"}>
                <div className={styles.themeStyleWideSample}>
                    <Tabs
                        tabGap={ROW_TAB_GAP}
                        ariaLabel={"Tabs"}
                        tabs={tabs}
                        selectedValue={THEME_STYLE_SAMPLE_SELECTED_TAB}
                        renderGutter={() => <PageTabGutter orientation={"horizontal"} />}
                        renderSelectionFloater={(visibilityTarget, transitionDurationMs) => (
                            <PageTabFloater
                                orientation={"horizontal"}
                                visibilityTarget={visibilityTarget}
                                transitionDurationMs={transitionDurationMs}
                            />
                        )}
                        renderTab={(tab, flags) => (
                            <PageTabContent
                                flags={flags}
                                orientation={"horizontal"}
                                isSelected={tab.value === THEME_STYLE_SAMPLE_SELECTED_TAB}
                            >
                                {tab.value}
                            </PageTabContent>
                        )}
                    />

                    <PageTabPanel
                        id={getPanelId(idPrefix, THEME_STYLE_SAMPLE_SELECTED_TAB)}
                        tabId={getTabId(idPrefix, THEME_STYLE_SAMPLE_SELECTED_TAB)}
                    >
                        {THEME_STYLE_SAMPLE_TAB_PANEL}
                    </PageTabPanel>
                </div>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Input"} isWide>
                <ThemeStyleStateGrid isFitted>
                    <ThemeStyleInputSample state={"Default"} />
                    <ThemeStyleInputSample state={"Read-only"} isReadOnly />
                    <ThemeStyleInputSample state={"Disabled"} isDisabled />
                    <ThemeStyleInputSample state={"Error"} hasError />
                    <ThemeStyleInlineSample state={"Inline"} />
                    <ThemeStyleInlineSample state={"Inline hovered"} isHovered />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Tags"} isWide>
                <ThemeStyleStateGrid isFitted>
                    <ThemeStyleTagSample state={"Default"} />
                    <ThemeStyleTagSample state={"Disabled"} isDisabled />
                    <ThemeStyleTagSample state={"Error"} hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Listbox"}>
                <ThemeStyleBarStack>
                    <ThemeStyleBarCell state={"With floater"}>
                        <ThemeStyleListboxSample />
                    </ThemeStyleBarCell>

                    <ThemeStyleBarCell state={"Without floater"}>
                        <ThemeStyleListboxWithoutFloaterSample />
                    </ThemeStyleBarCell>
                </ThemeStyleBarStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Static item"}>
                <ThemeStyleBarStack>
                    {THEME_STYLE_SAMPLE_STATIC_ITEMS.map((item) => (
                        <PageSortableItemContent key={item.state} flags={item.flags}>
                            {item.state}
                        </PageSortableItemContent>
                    ))}
                </ThemeStyleBarStack>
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
                    <ThemeStyleToggleSample state={"Disabled"} isDisabled />
                    <ThemeStyleToggleSample state={"Error"} hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Checkbox"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleCheckboxSample state={"Off"} />
                    <ThemeStyleCheckboxSample state={"On"} isChecked />
                    <ThemeStyleCheckboxSample state={"Mixed"} isMixed />
                    <ThemeStyleCheckboxSample state={"Disabled"} isDisabled />
                    <ThemeStyleCheckboxSample state={"Error"} hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Radio"}>
                <ThemeStyleStateGrid>
                    <ThemeStyleRadioSample state={"Off"} />
                    <ThemeStyleRadioSample state={"On"} isChecked />
                    <ThemeStyleRadioSample state={"Disabled"} isDisabled />
                    <ThemeStyleRadioSample state={"Error"} hasError />
                </ThemeStyleStateGrid>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Progress"}>
                <ThemeStyleBarStack>
                    <ThemeStyleProgressSample state={"Default"} />
                    <ThemeStyleProgressSample state={"Error"} hasError />
                </ThemeStyleBarStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Range"}>
                <ThemeStyleBarStack>
                    <ThemeStyleRangeSample state={"Default"} />
                    <ThemeStyleRangeSample state={"Disabled"} isDisabled />
                    <ThemeStyleRangeSample state={"Error"} hasError />
                </ThemeStyleBarStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Slide button"}>
                <ThemeStyleBarStack>
                    <ThemeStyleSlideSample state={"Default"} />
                    <ThemeStyleSlideSample state={"Disabled"} isDisabled />
                    <ThemeStyleSlideSample state={"Error"} hasError />
                </ThemeStyleBarStack>
            </ThemeStyleSampleColumn>

            <ThemeStyleSampleColumn name={"Accordion"}>
                <div className={styles.themeStyleWideSample}>
                    <Accordion
                        items={THEME_STYLE_SAMPLE_SECTIONS}
                        gap={DOCS_GAP}
                        expanded={expandedState}
                        renderSection={(renderContent, _, flags) => (
                            <PageAccordionWrapper flags={flags}>{renderContent()}</PageAccordionWrapper>
                        )}
                        renderHeader={(item, flags) => (
                            <PageAccordionHeader flags={flags}>{item.value}</PageAccordionHeader>
                        )}
                        renderPanel={(_item, visibilityTarget, transitionDurationMs) => (
                            <PageAccordionPanel
                                visibilityTarget={visibilityTarget}
                                transitionDurationMs={transitionDurationMs}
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
        value={props.themeStyle}
        ariaLabel={props.label}
        sizing={"fill"}
        renderContent={(flags) => (
            <div id={computeThemeStyleRowId(props.themeStyle)} className={styles.themeStyleRow}>
                <div className={styles.themeStyleSampleBoundary}>
                    <div className={PLAYGROUND_THEME_STYLES[props.themeStyle]}>
                        <div className={styles.themeStyleSamples}>
                            <PageRadioContent flags={flags}>{props.label}</PageRadioContent>

                            <div className={styles.themeStyleColumns} inert={true} aria-hidden="true">
                                <ThemeStyleContextProvider value={{ themeStyle: props.themeStyle }}>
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
        value={props.theme}
        ariaLabel={props.label}
        sizing={"fill"}
        renderContent={(flags) => (
            <div
                id={computeThemeRowId(props.theme)}
                className={`${styles.themeStyleRow} ${PLAYGROUND_PALETTES[props.theme]}`}
            >
                <div className={styles.themeStyleSamples}>
                    <PageRadioContent flags={flags}>{props.label}</PageRadioContent>

                    <div className={styles.themeGrid} inert={true} aria-hidden="true">
                        <span />

                        {THEME_SWATCH_FAMILIES.map((family) => (
                            <span key={family} className={styles.themeStyleColumnName}>
                                {family}
                            </span>
                        ))}

                        {THEME_SWATCH_SHADES.map((shade) => (
                            <Fragment key={shade}>
                                <span className={styles.themeStyleColumnName}>{shade}</span>

                                {THEME_SWATCH_FAMILIES.map((family) => (
                                    <div key={family} className={styles.themeSwatches[family][shade]} />
                                ))}
                            </Fragment>
                        ))}
                    </div>
                </div>
            </div>
        )}
    />
);

export const AppearancePage = () => {
    const theme = useAppliedTheme();
    const themeStyle = useAppliedThemeStyle();

    const prefersReducedMotion = MediaQueryMonitorReactUtils.useReducedMotion();

    const pickTheme = (nextTheme: PlaygroundTheme) => {
        void revealTheme(nextTheme, {
            origin: document.getElementById(computeThemeRowId(nextTheme)) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: prefersReducedMotion ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    const pickThemeStyle = (nextThemeStyle: PlaygroundThemeStyle) => {
        void revealThemeStyle(nextThemeStyle, {
            origin: document.getElementById(computeThemeStyleRowId(nextThemeStyle)) ?? SHAPE_REVEAL_DEFAULTS.origin,
            durationMs: prefersReducedMotion ? NO_MOTION_DURATION_MS : SHAPE_REVEAL_DEFAULTS.durationMs,
        });
    };

    return (
        <div className={styles.appearancePage} data-view={"appearance"}>
            <h1 className={styles.appearanceTitle}>{"Appearance"}</h1>

            <section className={styles.appearanceSection}>
                <h2 className={styles.appearanceHeading}>{"Theme"}</h2>

                <p className={styles.appearanceDescription}>{THEME_DESCRIPTION}</p>

                <RadioGroup
                    value={[theme, pickTheme]}
                    ariaLabel={"Theme"}
                    orientation={"vertical"}
                    gap={THEME_STYLE_ROW_GAP}
                >
                    {THEME_OPTIONS.map((option) => (
                        <ThemeRow key={option.value} theme={option.value} label={option.label} />
                    ))}
                </RadioGroup>
            </section>

            <section className={styles.appearanceSection}>
                <h2 className={styles.appearanceHeading}>{"Theme style"}</h2>

                <p className={styles.appearanceDescription}>{THEME_STYLE_DESCRIPTION}</p>

                <RadioGroup
                    value={[themeStyle, pickThemeStyle]}
                    ariaLabel={"Theme style"}
                    orientation={"vertical"}
                    gap={THEME_STYLE_ROW_GAP}
                >
                    {THEME_STYLE_OPTIONS.map((option) => (
                        <ThemeStyleRow key={option.value} themeStyle={option.value} label={option.label} />
                    ))}
                </RadioGroup>
            </section>
        </div>
    );
};
