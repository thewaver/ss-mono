import type { SignalPair } from "@thewaver/ss-components-solid";
import type { ViewportAnchor } from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";

export type {
    PlaygroundThemeStyle,
    PlaygroundTheme,
    ViewportAnchor,
    NavSettingsOption,
} from "@thewaver/ss-playground/App/PageComponents/NavSettings/NavSettings.types";

export type PageNavSettingsProps = {
    showsDescriptionOnly: SignalPair<boolean>;
    viewportAnchor: SignalPair<ViewportAnchor>;
};
