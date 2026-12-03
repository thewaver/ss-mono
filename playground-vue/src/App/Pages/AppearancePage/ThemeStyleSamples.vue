<script setup lang="ts">
import { computed, shallowRef } from "vue";

import { Accordion, Tabs } from "@thewaver/ss-components-vue";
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

import PageTabPanel from "../../PageComponents/TabPanel/TabPanel.vue";
import { provideThemeStyleContext } from "../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageAccordionHeader from "../../StyledComponents/AccordionContent/PageAccordionHeader.vue";
import PageAccordionPanel from "../../StyledComponents/AccordionContent/PageAccordionPanel.vue";
import PageAccordionWrapper from "../../StyledComponents/AccordionContent/PageAccordionWrapper.vue";
import PageSortableItemContent from "../../StyledComponents/SortableContent/PageSortableItemContent.vue";
import PageTabContent from "../../StyledComponents/TabContent/PageTabContent.vue";
import PageTabFloater from "../../StyledComponents/TabContent/PageTabFloater.vue";
import PageTabGutter from "../../StyledComponents/TabContent/PageTabGutter.vue";
import type { ThemeStyleSamplesProps } from "./AppearancePage.types";
import ThemeStyleBarCell from "./ThemeStyleBarCell.vue";
import ThemeStyleButtonSample from "./ThemeStyleButtonSample.vue";
import ThemeStyleCheckboxSample from "./ThemeStyleCheckboxSample.vue";
import ThemeStyleDropZoneSample from "./ThemeStyleDropZoneSample.vue";
import ThemeStyleInlineSample from "./ThemeStyleInlineSample.vue";
import ThemeStyleInputSample from "./ThemeStyleInputSample.vue";
import ThemeStyleListboxSample from "./ThemeStyleListboxSample.vue";
import ThemeStyleProgressSample from "./ThemeStyleProgressSample.vue";
import ThemeStyleRadioSample from "./ThemeStyleRadioSample.vue";
import ThemeStyleRangeSample from "./ThemeStyleRangeSample.vue";
import ThemeStyleSampleColumn from "./ThemeStyleSampleColumn.vue";
import ThemeStyleSimpleButtonSample from "./ThemeStyleSimpleButtonSample.vue";
import ThemeStyleSlideSample from "./ThemeStyleSlideSample.vue";
import ThemeStyleSplitPaneSample from "./ThemeStyleSplitPaneSample.vue";
import ThemeStyleTagSample from "./ThemeStyleTagSample.vue";
import ThemeStyleToggleSample from "./ThemeStyleToggleSample.vue";
import ThemeStyleTooltipSample from "./ThemeStyleTooltipSample.vue";

const props = defineProps<ThemeStyleSamplesProps>();

provideThemeStyleContext({ themeStyle: props.themeStyle });

const expanded = shallowRef(THEME_STYLE_SAMPLE_EXPANDED_SECTIONS);

const idPrefix = computed(() => `theme-style-${props.themeStyle}`);

const tabs = computed(() =>
    THEME_STYLE_SAMPLE_TABS.map((tab) => ({
        ...tab,
        id: getTabId(idPrefix.value, tab.value),
        panelId: getPanelId(idPrefix.value, tab.value),
    })),
);
</script>

<template>
    <ThemeStyleSampleColumn name="Surface">
        <div :class="styles.themeStylePanel">A panel inside a surface.</div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Tabs">
        <div :class="styles.themeStyleWideSample">
            <Tabs
                :tab-gap="ROW_TAB_GAP"
                ariaLabel="Tabs"
                :tabs="tabs"
                :selected-value="THEME_STYLE_SAMPLE_SELECTED_TAB"
            >
                <template #renderGutter>
                    <PageTabGutter orientation="horizontal" />
                </template>

                <template #renderSelectionFloater="{ visibilityTarget, transitionDurationMs }">
                    <PageTabFloater
                        orientation="horizontal"
                        :visibility-target="visibilityTarget"
                        :transition-duration-ms="transitionDurationMs"
                    />
                </template>

                <template #renderTab="{ tab, flags }">
                    <PageTabContent
                        :flags="flags"
                        orientation="horizontal"
                        :is-selected="tab.value === THEME_STYLE_SAMPLE_SELECTED_TAB"
                        >{{ tab.value }}</PageTabContent
                    >
                </template>
            </Tabs>

            <PageTabPanel
                :id="getPanelId(idPrefix, THEME_STYLE_SAMPLE_SELECTED_TAB)"
                :tab-id="getTabId(idPrefix, THEME_STYLE_SAMPLE_SELECTED_TAB)"
                >{{ THEME_STYLE_SAMPLE_TAB_PANEL }}</PageTabPanel
            >
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Input" is-wide>
        <div :class="[styles.themeStyleStateGrid, styles.themeStyleFittedStateGrid]">
            <ThemeStyleInputSample state="Default" />
            <ThemeStyleInputSample state="Read-only" is-read-only />
            <ThemeStyleInputSample state="Disabled" is-disabled />
            <ThemeStyleInputSample state="Error" has-error />
            <ThemeStyleInlineSample state="Inline" />
            <ThemeStyleInlineSample state="Inline hovered" is-hovered />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Tags" is-wide>
        <div :class="[styles.themeStyleStateGrid, styles.themeStyleFittedStateGrid]">
            <ThemeStyleTagSample state="Default" />
            <ThemeStyleTagSample state="Disabled" is-disabled />
            <ThemeStyleTagSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Listbox">
        <div :class="styles.themeStyleBarStack">
            <ThemeStyleBarCell state="With floater">
                <ThemeStyleListboxSample is-gliding />
            </ThemeStyleBarCell>

            <ThemeStyleBarCell state="Without floater">
                <ThemeStyleListboxSample />
            </ThemeStyleBarCell>
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Static item">
        <div :class="styles.themeStyleBarStack">
            <PageSortableItemContent
                v-for="item in THEME_STYLE_SAMPLE_STATIC_ITEMS"
                :key="item.state"
                :flags="item.flags"
            >
                {{ item.state }}
            </PageSortableItemContent>
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Button">
        <div :class="styles.themeStyleStateGrid">
            <ThemeStyleButtonSample state="Default" />
            <ThemeStyleButtonSample state="Pressed" is-pressed />
            <ThemeStyleButtonSample state="Disabled" is-disabled />
            <ThemeStyleButtonSample state="Error" has-error />
            <ThemeStyleButtonSample state="Pressed Error" is-pressed has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Simple button">
        <div :class="styles.themeStyleStateGrid">
            <ThemeStyleSimpleButtonSample state="Default" />
            <ThemeStyleSimpleButtonSample state="Pressed" is-pressed />
            <ThemeStyleSimpleButtonSample state="Disabled" is-disabled />
            <ThemeStyleSimpleButtonSample state="Error" has-error />
            <ThemeStyleSimpleButtonSample state="Pressed Error" is-pressed has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Toggle">
        <div :class="styles.themeStyleStateGrid">
            <ThemeStyleToggleSample state="Off" />
            <ThemeStyleToggleSample state="On" is-checked />
            <ThemeStyleToggleSample state="Disabled" is-disabled />
            <ThemeStyleToggleSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Checkbox">
        <div :class="styles.themeStyleStateGrid">
            <ThemeStyleCheckboxSample state="Off" />
            <ThemeStyleCheckboxSample state="On" is-checked />
            <ThemeStyleCheckboxSample state="Mixed" is-mixed />
            <ThemeStyleCheckboxSample state="Disabled" is-disabled />
            <ThemeStyleCheckboxSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Radio">
        <div :class="styles.themeStyleStateGrid">
            <ThemeStyleRadioSample state="Off" />
            <ThemeStyleRadioSample state="On" is-checked />
            <ThemeStyleRadioSample state="Disabled" is-disabled />
            <ThemeStyleRadioSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Progress">
        <div :class="styles.themeStyleBarStack">
            <ThemeStyleProgressSample state="Default" />
            <ThemeStyleProgressSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Range">
        <div :class="styles.themeStyleBarStack">
            <ThemeStyleRangeSample state="Default" />
            <ThemeStyleRangeSample state="Disabled" is-disabled />
            <ThemeStyleRangeSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Slide button">
        <div :class="styles.themeStyleBarStack">
            <ThemeStyleSlideSample state="Default" />
            <ThemeStyleSlideSample state="Disabled" is-disabled />
            <ThemeStyleSlideSample state="Error" has-error />
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Accordion">
        <div :class="styles.themeStyleWideSample">
            <Accordion v-model:expanded="expanded" :items="THEME_STYLE_SAMPLE_SECTIONS" :gap="DOCS_GAP">
                <template #renderSection="{ renderContent, flags }">
                    <PageAccordionWrapper :flags="flags"><component :is="renderContent" /></PageAccordionWrapper>
                </template>

                <template #renderHeader="{ item, flags }">
                    <PageAccordionHeader :flags="flags">{{ item.value }}</PageAccordionHeader>
                </template>

                <template #renderPanel="{ visibilityTarget, transitionDurationMs }">
                    <PageAccordionPanel
                        :visibility-target="visibilityTarget"
                        :transition-duration-ms="transitionDurationMs"
                        >{{ THEME_STYLE_SAMPLE_SECTION_BODY }}</PageAccordionPanel
                    >
                </template>
            </Accordion>
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Split pane">
        <ThemeStyleSplitPaneSample />
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Drop zone">
        <div :class="styles.themeStyleStateGrid">
            <ThemeStyleBarCell state="Default"><ThemeStyleDropZoneSample state="Default" /></ThemeStyleBarCell>
            <ThemeStyleBarCell state="Hovered"
                ><ThemeStyleDropZoneSample state="Hovered" is-hovered
            /></ThemeStyleBarCell>
            <ThemeStyleBarCell state="Receiving"
                ><ThemeStyleDropZoneSample state="Receiving" is-receiving
            /></ThemeStyleBarCell>
            <ThemeStyleBarCell state="Disabled"
                ><ThemeStyleDropZoneSample state="Disabled" is-disabled
            /></ThemeStyleBarCell>
            <ThemeStyleBarCell state="Error"><ThemeStyleDropZoneSample state="Error" has-error /></ThemeStyleBarCell>
        </div>
    </ThemeStyleSampleColumn>

    <ThemeStyleSampleColumn name="Tooltip">
        <ThemeStyleTooltipSample />
    </ThemeStyleSampleColumn>
</template>
