export namespace PathwaysKnobs {
    export const MIN_ROW_GAP = 10;
    export const MAX_ROW_GAP = 120;
    export const ROW_GAP_STEP = 2;
    export const MIN_COL_GAP = 0;
    export const MAX_COL_GAP = 60;
    export const COL_GAP_STEP = 2;

    export const CONNECTOR_TEXT = {
        label: "Connectors",
        hint: "The line drawn for each link: straight, elbowed, or curved.",
        controls: "Picks the sample connector drawn by PathwaysProps.renderConnector",
    };

    export const ORIENTATION_TEXT = {
        label: "Orientation",
        hint: "Whether the rows follow each other across the page or down it.",
        controls: "Sets PathwaysProps.orientation",
    };

    export const FIRST_ROW_SIDE_TEXT = {
        label: "First row side",
        hint: "Which end of the board the first row sits at, and so which way the rows read.",
        controls: "Sets PathwaysProps.firstRowSide",
    };

    export const ROW_GAP_TEXT = {
        label: "Row gap (px)",
        hint: "The space between one row and the next.",
        controls: "Sets PathwaysProps.rowGap",
    };

    export const COL_GAP_TEXT = {
        label: "Column gap (px)",
        hint: "The space between two neighboring columns.",
        controls: "Sets PathwaysProps.colGap",
    };
}
