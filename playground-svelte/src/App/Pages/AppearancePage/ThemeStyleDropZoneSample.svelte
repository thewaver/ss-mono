<script lang="ts">
    import { THEME_STYLE_SAMPLE_DROP_PROMPT } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";
    import { themeStyleStates } from "@thewaver/ss-playground/App/ThemeStyles/ThemeStyle.css";
    import { NO_FILES } from "@thewaver/ss-playground/App/StyledComponents/FileDropZoneContent/FileDropZoneContent.const";
    import * as dropZoneStyles from "@thewaver/ss-playground/App/StyledComponents/FileDropZoneContent/FileDropZoneContent.css";

    import type { ThemeStyleStateProps } from "./AppearancePage.types";

    let props: ThemeStyleStateProps = $props();
</script>

<div
    class={[
        styles.themeStyleDropZoneSample,
        props.isHovered && themeStyleStates.isHovered,
        props.isReceiving && themeStyleStates.isReceiving,
        props.isDisabled && themeStyleStates.isDisabled,
        props.hasError && themeStyleStates.hasError,
    ]}
>
    <div class={dropZoneStyles.fileDropZonePrompt}>{THEME_STYLE_SAMPLE_DROP_PROMPT}</div>
    <div class={[dropZoneStyles.fileDropZoneNames, dropZoneStyles.isEmpty]}>{NO_FILES}</div>
</div>
