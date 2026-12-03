<script setup lang="ts">
import { h, shallowRef } from "vue";

import { Range } from "@thewaver/ss-components-vue";
import type { InteractionTooltipDefs, RangeRenderProps } from "@thewaver/ss-components-vue";
import { DISABLED_BUT_REACHABLE_RANGE_LABEL } from "@thewaver/ss-playground/App/Pages/RangePage/RangePage.const";

import { useThemeStyleSizes } from "../../../PageComponents/ThemeStyle/ThemeStyle.context";
import PageRangeContent from "../../../StyledComponents/RangeContent/RangeContent.vue";
import PageTooltipContent from "../../../StyledComponents/TooltipContent/TooltipContent.vue";
import type { RangeTooltipDocsExampleProps } from "../RangePageVue.types";

type Props = RangeTooltipDocsExampleProps;

defineProps<Props>();

const themeStyleSizes = useThemeStyleSizes();

const value = shallowRef(75);

const tooltipDefs: InteractionTooltipDefs<RangeRenderProps> = {
    placement: { x: "center", y: "top_out" },
    offset: { x: 0, y: 10 },
    renderContent: ({ visibilityTarget, transitionDurationMs, arrowAim }) =>
        h(
            PageTooltipContent,
            { visibilityTarget, transitionDurationMs, arrowAim },
            () =>
                "Focusable so this tooltip can be read, but arrow keys and dragging must leave the value where it is.",
        ),
};
</script>

<template>
    <Range
        id="tooltipVolume"
        v-model:value="value"
        :ariaLabel="DISABLED_BUT_REACHABLE_RANGE_LABEL"
        :is-disabled="isDisabled"
        :is-reachable-when-disabled="isReachableWhenDisabled"
        :thumb-size="themeStyleSizes.range.thumb.width"
        :tooltip-defs="tooltipDefs"
    >
        <template #renderContent="renderProps">
            <PageRangeContent :render-props="renderProps" />
        </template>
    </Range>
</template>
