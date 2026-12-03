import { ThemeStyleUtils } from "./ThemeStyle.utils";

import { themeVars } from "../Theme.css";

export const themeStyleBaseLevel = ThemeStyleUtils.computeLevelFamily(themeVars.color.layers);
