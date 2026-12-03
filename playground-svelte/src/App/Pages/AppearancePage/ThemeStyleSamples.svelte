<script lang="ts">
    import { Accordion, Tabs } from "@thewaver/ss-components-svelte";
    import { DOCS_GAP } from "@thewaver/ss-playground/App/Pages/Accordions/AccordionPage/AccordionPage.const";
    import {
        THEME_STYLE_SAMPLE_EXPANDED_SECTIONS,
        THEME_STYLE_SAMPLE_SECTIONS,
        THEME_STYLE_SAMPLE_SECTION_BODY,
        THEME_STYLE_SAMPLE_SELECTED_TAB,
        THEME_STYLE_SAMPLE_STATIC_ITEMS,
        THEME_STYLE_SAMPLE_TABS,
        THEME_STYLE_SAMPLE_TAB_PANEL,
    } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";
    import { ROW_TAB_GAP, getPanelId, getTabId } from "@thewaver/ss-playground/App/Pages/TabsPage/TabsPage.const";

    import { setThemeStyleContext } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
    import PageTabPanel from "../../PageComponents/TabPanel/TabPanel.svelte";
    import PageAccordionHeader from "../../StyledComponents/AccordionContent/PageAccordionHeader.svelte";
    import PageAccordionPanel from "../../StyledComponents/AccordionContent/PageAccordionPanel.svelte";
    import PageAccordionWrapper from "../../StyledComponents/AccordionContent/PageAccordionWrapper.svelte";
    import PageSortableItemContent from "../../StyledComponents/SortableContent/PageSortableItemContent.svelte";
    import PageTabContent from "../../StyledComponents/TabContent/PageTabContent.svelte";
    import PageTabFloater from "../../StyledComponents/TabContent/PageTabFloater.svelte";
    import PageTabGutter from "../../StyledComponents/TabContent/PageTabGutter.svelte";
    import ThemeStyleButtonSample from "./ThemeStyleButtonSample.svelte";
    import ThemeStyleBarCell from "./ThemeStyleBarCell.svelte";
    import ThemeStyleCheckboxSample from "./ThemeStyleCheckboxSample.svelte";
    import ThemeStyleDropZoneSample from "./ThemeStyleDropZoneSample.svelte";
    import ThemeStyleInlineSample from "./ThemeStyleInlineSample.svelte";
    import ThemeStyleInputSample from "./ThemeStyleInputSample.svelte";
    import ThemeStyleListboxSample from "./ThemeStyleListboxSample.svelte";
    import ThemeStyleProgressSample from "./ThemeStyleProgressSample.svelte";
    import ThemeStyleRadioSample from "./ThemeStyleRadioSample.svelte";
    import ThemeStyleRangeSample from "./ThemeStyleRangeSample.svelte";
    import ThemeStyleSimpleButtonSample from "./ThemeStyleSimpleButtonSample.svelte";
    import ThemeStyleSampleColumn from "./ThemeStyleSampleColumn.svelte";
    import ThemeStyleSlideSample from "./ThemeStyleSlideSample.svelte";
    import ThemeStyleSplitPaneSample from "./ThemeStyleSplitPaneSample.svelte";
    import ThemeStyleTagSample from "./ThemeStyleTagSample.svelte";
    import ThemeStyleToggleSample from "./ThemeStyleToggleSample.svelte";
    import ThemeStyleTooltipSample from "./ThemeStyleTooltipSample.svelte";
    import type { ThemeStyleSamplesProps } from "./AppearancePage.types";

    let props: ThemeStyleSamplesProps = $props();

    setThemeStyleContext({
        get themeStyle() {
            return props.themeStyle;
        },
    });

    let expanded = $state.raw(THEME_STYLE_SAMPLE_EXPANDED_SECTIONS);

    const idPrefix = $derived(`theme-style-${props.themeStyle}`);

    const tabs = $derived(
        THEME_STYLE_SAMPLE_TABS.map((tab) => ({
            ...tab,
            id: getTabId(idPrefix, tab.value),
            panelId: getPanelId(idPrefix, tab.value),
        })),
    );
</script>

<ThemeStyleSampleColumn name={"Surface"}>
    <div class={styles.themeStylePanel}>A panel inside a surface.</div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Tabs"}>
    <div class={styles.themeStyleWideSample}>
        <Tabs tabGap={ROW_TAB_GAP} ariaLabel={"Tabs"} {tabs} selectedValue={THEME_STYLE_SAMPLE_SELECTED_TAB}>
            {#snippet renderGutter()}
                <PageTabGutter orientation={"horizontal"} />
            {/snippet}

            {#snippet renderSelectionFloater(visibilityTarget, transitionDurationMs)}
                <PageTabFloater orientation={"horizontal"} {visibilityTarget} {transitionDurationMs} />
            {/snippet}

            {#snippet renderTab(tab, flags)}
                <PageTabContent {flags} orientation={"horizontal"} isSelected={tab.value === THEME_STYLE_SAMPLE_SELECTED_TAB}>
                    {tab.value}
                </PageTabContent>
            {/snippet}
        </Tabs>

        <PageTabPanel
            id={getPanelId(idPrefix, THEME_STYLE_SAMPLE_SELECTED_TAB)}
            tabId={getTabId(idPrefix, THEME_STYLE_SAMPLE_SELECTED_TAB)}
        >
            {THEME_STYLE_SAMPLE_TAB_PANEL}
        </PageTabPanel>
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Input"} isWide={true}>
    <div class={[styles.themeStyleStateGrid, styles.themeStyleFittedStateGrid]}>
        <ThemeStyleInputSample state={"Default"} />
        <ThemeStyleInputSample state={"Read-only"} isReadOnly={true} />
        <ThemeStyleInputSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleInputSample state={"Error"} hasError={true} />
        <ThemeStyleInlineSample state={"Inline"} />
        <ThemeStyleInlineSample state={"Inline hovered"} isHovered={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Tags"} isWide={true}>
    <div class={[styles.themeStyleStateGrid, styles.themeStyleFittedStateGrid]}>
        <ThemeStyleTagSample state={"Default"} />
        <ThemeStyleTagSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleTagSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Listbox"}>
    <div class={styles.themeStyleBarStack}>
        <ThemeStyleBarCell state={"With floater"}>
            <ThemeStyleListboxSample isGliding={true} />
        </ThemeStyleBarCell>

        <ThemeStyleBarCell state={"Without floater"}>
            <ThemeStyleListboxSample />
        </ThemeStyleBarCell>
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Static item"}>
    <div class={styles.themeStyleBarStack}>
        {#each THEME_STYLE_SAMPLE_STATIC_ITEMS as item (item.state)}
            <PageSortableItemContent flags={item.flags}>{item.state}</PageSortableItemContent>
        {/each}
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Button"}>
    <div class={styles.themeStyleStateGrid}>
        <ThemeStyleButtonSample state={"Default"} />
        <ThemeStyleButtonSample state={"Pressed"} isPressed={true} />
        <ThemeStyleButtonSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleButtonSample state={"Error"} hasError={true} />
        <ThemeStyleButtonSample state={"Pressed Error"} isPressed={true} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Simple button"}>
    <div class={styles.themeStyleStateGrid}>
        <ThemeStyleSimpleButtonSample state={"Default"} />
        <ThemeStyleSimpleButtonSample state={"Pressed"} isPressed={true} />
        <ThemeStyleSimpleButtonSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleSimpleButtonSample state={"Error"} hasError={true} />
        <ThemeStyleSimpleButtonSample state={"Pressed Error"} isPressed={true} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Toggle"}>
    <div class={styles.themeStyleStateGrid}>
        <ThemeStyleToggleSample state={"Off"} />
        <ThemeStyleToggleSample state={"On"} isChecked={true} />
        <ThemeStyleToggleSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleToggleSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Checkbox"}>
    <div class={styles.themeStyleStateGrid}>
        <ThemeStyleCheckboxSample state={"Off"} />
        <ThemeStyleCheckboxSample state={"On"} isChecked={true} />
        <ThemeStyleCheckboxSample state={"Mixed"} isMixed={true} />
        <ThemeStyleCheckboxSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleCheckboxSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Radio"}>
    <div class={styles.themeStyleStateGrid}>
        <ThemeStyleRadioSample state={"Off"} />
        <ThemeStyleRadioSample state={"On"} isChecked={true} />
        <ThemeStyleRadioSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleRadioSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Progress"}>
    <div class={styles.themeStyleBarStack}>
        <ThemeStyleProgressSample state={"Default"} />
        <ThemeStyleProgressSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Range"}>
    <div class={styles.themeStyleBarStack}>
        <ThemeStyleRangeSample state={"Default"} />
        <ThemeStyleRangeSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleRangeSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Slide button"}>
    <div class={styles.themeStyleBarStack}>
        <ThemeStyleSlideSample state={"Default"} />
        <ThemeStyleSlideSample state={"Disabled"} isDisabled={true} />
        <ThemeStyleSlideSample state={"Error"} hasError={true} />
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Accordion"}>
    <div class={styles.themeStyleWideSample}>
        <Accordion items={THEME_STYLE_SAMPLE_SECTIONS} gap={DOCS_GAP} bind:expanded>
            {#snippet renderSection(renderContent, _, flags)}
                <PageAccordionWrapper {flags}>{@render renderContent()}</PageAccordionWrapper>
            {/snippet}

            {#snippet renderHeader(item, flags)}
                <PageAccordionHeader {flags}>{item.value}</PageAccordionHeader>
            {/snippet}

            {#snippet renderPanel(_item, visibilityTarget, transitionDurationMs)}
                <PageAccordionPanel {visibilityTarget} {transitionDurationMs}>
                    {THEME_STYLE_SAMPLE_SECTION_BODY}
                </PageAccordionPanel>
            {/snippet}
        </Accordion>
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Split pane"}>
    <ThemeStyleSplitPaneSample />
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Drop zone"}>
    <div class={styles.themeStyleStateGrid}>
        <ThemeStyleBarCell state={"Default"}><ThemeStyleDropZoneSample state={"Default"} /></ThemeStyleBarCell>
        <ThemeStyleBarCell state={"Hovered"}><ThemeStyleDropZoneSample state={"Hovered"} isHovered={true} /></ThemeStyleBarCell>
        <ThemeStyleBarCell state={"Receiving"}><ThemeStyleDropZoneSample state={"Receiving"} isReceiving={true} /></ThemeStyleBarCell>
        <ThemeStyleBarCell state={"Disabled"}><ThemeStyleDropZoneSample state={"Disabled"} isDisabled={true} /></ThemeStyleBarCell>
        <ThemeStyleBarCell state={"Error"}><ThemeStyleDropZoneSample state={"Error"} hasError={true} /></ThemeStyleBarCell>
    </div>
</ThemeStyleSampleColumn>

<ThemeStyleSampleColumn name={"Tooltip"}>
    <ThemeStyleTooltipSample />
</ThemeStyleSampleColumn>
