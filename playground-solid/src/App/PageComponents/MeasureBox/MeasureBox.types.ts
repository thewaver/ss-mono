import type { AccessorProps } from "@thewaver/ss-components-solid";

export type PageMeasureBoxProps = AccessorProps<{
    width?: number;
    height?: number;
    padding?: number;
    isFilling?: boolean;
    resize?: "both" | "horizontal" | "vertical";
}>;
