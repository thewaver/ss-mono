<script setup lang="ts">
import { THEME_STYLE_SAMPLE_DROP_PROMPT } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";
import { NO_FILES } from "@thewaver/ss-playground/App/StyledComponents/FileDropZoneContent/FileDropZoneContent.const";
import * as dropZoneStyles from "@thewaver/ss-playground/App/StyledComponents/FileDropZoneContent/FileDropZoneContent.css";
import { themeStyleStates } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.css";

import type { ThemeStyleStateProps } from "./AppearancePage.types";

defineProps<ThemeStyleStateProps>();
</script>

<template>
    <div
        :class="[
            styles.themeStyleDropZoneSample,
            isHovered && themeStyleStates.isHovered,
            isReceiving && themeStyleStates.isReceiving,
            isDisabled && themeStyleStates.isDisabled,
            hasError && themeStyleStates.hasError,
        ]"
    >
        <div :class="dropZoneStyles.fileDropZonePrompt">{{ THEME_STYLE_SAMPLE_DROP_PROMPT }}</div>
        <div :class="[dropZoneStyles.fileDropZoneNames, dropZoneStyles.isEmpty]">{{ NO_FILES }}</div>
    </div>
</template>
