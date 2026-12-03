<script lang="ts">
    import {
        THEME_STYLE_SAMPLE_TOOLTIP_TEXT,
        computeThemeStyleSampleTooltipAim,
    } from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.const";
    import * as styles from "@thewaver/ss-playground/App/Pages/AppearancePage/AppearancePage.css";
    import * as tooltipStyles from "@thewaver/ss-playground/App/StyledComponents/TooltipContent/TooltipContent.css";
    import { computeTooltipGeometry } from "@thewaver/ss-playground/App/StyledComponents/TooltipContent/TooltipContent.utils";

    import TooltipSurface from "../../StyledComponents/TooltipContent/TooltipSurface.svelte";
</script>

<div class={styles.themeStyleTooltipSample}>
    <TooltipSurface
        hasArrow={true}
        computeGeometry={(size, bodyStyle) =>
            computeTooltipGeometry(size, { arrow: "even", arrowAim: computeThemeStyleSampleTooltipAim(size) }, bodyStyle)}
    >
        <div class={tooltipStyles.tooltipBody}>{THEME_STYLE_SAMPLE_TOOLTIP_TEXT}</div>
    </TooltipSurface>
</div>
