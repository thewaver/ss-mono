# Decisions: `ThemeStyles`

Part of the decisions record. Every heading is indexed in `.claude/decisions.md`.

### Theme styles

**A Theme is values — colors and the scales, spacing, font sizes, radii, durations; a theme style is CSS: shape and where
those values go** — the user's split, in their words "Theme is consts, theme style is css", taken after comparing Material
UI, whose theme holds a few scales and whose per-component detail is CSS written per component. **The Theme is the
main object, and the theme style sits under it** — the user's later design, in their words `currentTheme = {
...SHARED_THEME_VALUES, ...userSelectedPalette, ...userSelectedStyles }`. In `Theme.const.ts` a palette holds only
colors (`ALL_PALETTES`) and `SHARED_THEME_VALUES` the scales; `Theme.css.ts` joins the two into one class per
palette (`PLAYGROUND_PALETTES`, still picked by the "theme" setting), and the picked theme style's root class supplies
the styles, so the current Theme on the page is the palette's class plus the theme style's. The variables a theme style reads
are `themeStyleVars` (`barAngle`, `startValue`, `endValue`), kept beside the theme style entries in `ThemeStyle.css.ts` rather than
in `themeVars`, the user's call: painters write them and theme styles read them, and the Theme type holds only what a
consumer fills in. A painter's level is not among them: it sets a class, and each theme style makes its own level variables.
**A theme style defines no colors**: the accent and the
focus ring are the Theme's own `primary.main` and `outline`, which is what the theme style's two color variables
used to fall back to before they were removed. The palette and the theme style stay separate so any palette combines with
any theme style. **The painted set ships this Theme's type, as Material UI does** — the user's decision, which retired the
earlier rule that a shipped painter reads only the theme styles: its painters read the Theme freely, and its consumer fills
in the type. **The headless set carries no Theme**, and its consumer brings any Theme shape and any painters; the two
deliveries keep opposite philosophies on purpose. Shaded paints a gradient button; another theme style might paint a bordered
one with heavily rounded corners, from the same Theme. A theme style owns everything that paints — color, background,
shadow, border, radius, padding, font — and the size of a bar's parts and the split pane's grip, written as plain
widths and heights; display, position, z-index, transforms and transitions stay in the painter. **A theme style hands
painters no values**; the only variables between the two are those painters write for theme styles to read
(`themeVars.styles`). A size a theme style sets is never read back by a painter: a painter that used to compute with one was
rebuilt so the layout follows whatever size the theme style wrote (below, under the bars). **A theme style is picked the way a
Theme is**: a class on `<html>`, swapped from the left nav's settings (`PageComponents/ThemeStyle`, beside
`PageComponents/Theme`), from `PLAYGROUND_THEME_STYLES` in `ThemeStyles/ThemeStyle.const.ts`. **Shadows belong to the theme styles, and the Theme has
none** — the user's call: each theme style that casts them holds its own (`SHADOW_SMALL`, `SHADOW_MEDIUM`,
`SHADOW_LARGE` in Shaded and Glass), and a painter outside the theme styles — a custom layout, an Exotic, a page — casts
none. **Every theme style lives in
`ThemeStyles/Variants/`**, one file each, the user's placement; `ThemeStyles/` itself holds only the machinery.

**"Theme style" replaced the word "skin"**, the user's retirement of it, with every name following the
`themeStyleVars` they had already chosen. Of the entries only the page entry was renamed, to `body`; the user keeps
the rest as they are until it is settled which components ship a painted version, and then maps entries to
components more closely.

**Fourteen theme styles were built, Shaded being the default; `PLAYGROUND_THEME_STYLES` holds the ones still kept**, and
the list below describes all fourteen. The user approved the first six from a published
reference each and asked for every further idea to be built for rating, with the warning that a theme style has to
change shape, not just where colors fall; several will be dropped once lived with:

- **Plasma** — flat and bordered: no gradient or shadow anywhere, 2px rims in the layer's `contrast` color,
  pill radius on everything small and a doubled `full` radius on boxes; buttons and tags are "stickers", a flat
  `primary.light` fill rimmed in `primary.dark`.
- **Xenon** — dark panes at 85–95% over a faint grid, one-pixel strokes that glow (`box-shadow` at 6px and
  14px) and text that glows (`text-shadow`) on anything lit — a button, a selected item, a checked switch —
  with the error color glowing the same way.

- **Brutalist** — neobrutalism: square corners, hard unblurred offset shadows in black (the user's call, after
  contrast-colored shadows read as white cut-outs on a dark Theme), and a 3px stroke in the layer's `contrast`
  color **on the inputs only** — fields and the checkbox, radio and toggle boxes; surfaces, buttons, popups and
  tags are shadow and fill alone, also the user's call; uppercase bold buttons; selected means inverted.
- **Glass** — translucent fills over a page gradient with colored glows (so the frost has something to blur),
  `backdrop-filter`, a one-pixel light edge and an inset top highlight, pill buttons. **The `body`
  entry sits on the app root, not the page column**, so it runs under the left nav and the portalled layers too;
  a frosted nav over the flat body color had nothing to blur and looked solid.
- **Clay** — soft neumorphism: every surface in its own layer color, lifted by a lighter and a darker shadow
  made with relative color syntax (`hsl(from … calc(l ± 8))`), sunk inward when pressed, checked or selected.
- **Terminal** — monospace inside every entry, one-pixel rules, no radius and no shadow, `primary.main` used
  only for text, outlines and a segmented progress fill.
- **Blocky** — early desktop chrome, finished by the user: square everything, and a bevel of two inset shadows in
  see-through white and black (light top-left when raised, swapped when sunk), so it shades whatever color lies
  under it rather than being derived from that color. Fields and switch boxes are sunk; buttons, thumbs, panels and popups
  are raised; surfaces add a hard offset drop shadow; a selected item is a raised `primary.main` block; the
  progress fill is segmented.
- **Pixel** — 4px borders with the corner pixel clipped off (`clip-path` notches), checkerboard dither for
  hover, tracks and the checked toggle, monospace; nothing casts a shadow, since a clip would cut it.
- **Blueprint** — outlines only: transparent surfaces, one-pixel lines in the layer's `contrast` color, dashed
  for panels, hatching for every fill, a two-scale grid behind the page; selected means inverted.
- **Paper** — hand-drawn: the classic uneven `border-radius` pair gives every box a wobble, 2px ink lines,
  ruled-paper lines behind the page, scribble fills, and the Theme's `alert` color as a highlighter for
  selection, hover and tags.
- **HUD** — cut corners (`clip-path` polygons) on panes and small cells, half-strength primary frames, tiny
  spaced uppercase labels, and glow only inward (`inset` shadows) on hover and selection, because an outer glow
  would be clipped.
- **Flat** — the elevation ladder (1, 2, 4, 8dp shadows), filled buttons without borders, text buttons in
  primary, filled inputs with only a bottom line, pill chips, and selection as a 12% primary tint.
- **Aqua** — a glossy cap (a white gradient fading at the midline) over every colored control, pinstriped
  surfaces, sunken wells for inputs and tracks, jelly pills for buttons, tags and the selected item.

**Fourteen more, prefixed `_`, are interpretations of the user's old Protos project** (protos.vercel.app; its
source survives only in the site's published source maps), built for grading at the user's request, all fourteen
of its themes including those whose names overlap a theme style above — the user's point being that the earlier builds
were bad, not the ideas. Each started as a copy of Shaded's file, the user's method, and keeps all of its
entries. Protos styled only a field, two buttons and a checkbox, from a random palette in JavaScript; the
translation onto the Theme is: Protos' two accents → `primary` and `secondary`; its "mix" color (black or white
against the background) → the level's `contrast` (`LEVEL.contrast`), and its inverse → that color inverted with relative color syntax;
its shadow color (the background 25 lighter or darker) → `background.dark` darkened, clamped at zero; its
lightness shifts, hue spins and mixes → `hsl(from …)` and `color-mix()`. Every Theme here is dark, so Protos'
dark-background branch is the one taken. Protos painted a checkbox like its primary button; here a checked or mixed
box takes the button's recipe and an unchecked one the field's. Everything Protos never styled (surfaces, tabs,
bars, the accordion, floaters) is extrapolated from the field and button recipes, and is the part most open to
the user's grading.

**The mechanism is the user's option B**: every theme style paints the same set of shared entry classes
(`themeStyleEntries` in `ThemeStyles/ThemeStyle.css.ts` — `button`, `input`, `surface` and the rest), and a painter adds an entry by
composing it, `style([themeStyleEntries.button, { …layout }])`. A theme style writes its rules once through
`ThemeStyleUtils.define(root, entries)`, which scopes each under the theme style's root class — `&` is the entry,
selectors may nest, a top-level comma inside `:is(…)` is not split — and puts them in the `themeStyle` cascade layer.
A variables contract like Theme's was weighed and set aside: it caps every theme style at the properties the first one
planned for.

- **What every theme style writes the same is written once, in `ThemeStyleBaseUtils`** (`ThemeStyles/ThemeStyleBase.utils.ts`) — the user's
  call, to keep the theme styles DRY. `compute(level)` builds the shared rules from the theme style's `LEVEL`, and each theme style passes
  its own rules through `merge(LEVEL, rules)` into `define`, which lays them over the base with
  `ObjectUtils.deepMerge`. **The base holds only what is identical in every theme style and depends on nothing but the
  Theme, `LEVEL` and the machinery** — a rule written the same but calling a theme style's own helper (`...ITEM`,
  `surface(LEVEL)`, `ACCORDION`) paints differently per theme style and stays in each. `ThemeStyleBaseEntry` names the entries the
  base covers whole, which a theme style may leave out or override; `ThemeStyleBasePartEntry` names those it covers in part
  (`input`, `itemStatic`, `tabsItemBase`), which every theme style still writes, so the type check still
  fails on a missing entry. `ThemeStyleBaseUtils.INTERACTIBLE_STATES` is the shared hover, press and disabled filter. **The base may also hold a look the user picked from one theme style for all of them**: `scrollerThumb` is
  Shaded's minus its shadow, and Blocky overrides it with its raised bevel. A new rule every theme style would start on goes in the base; a theme style that wants its own look writes the entry, and its values win.

- **A theme style's rules stop at `themeStyleBoundary`**, so a box can wear a different theme style from the page around it (the theme styles
  page's rows). Each rule is emitted as `@scope (.<themeStyle root>) to (.themeStyleBoundary) { :scope <selector> }` inside the
  layer. The lower boundary is what isolates a row, not the nearer root winning: the cascade compares
  specificity before scope proximity, so without the boundary the page's theme style still reaches in with any rule the
  row's theme style does not write — a hover, a gradient. **A nested theme style takes two elements**, the boundary outside and
  the theme style's root class inside it, so no root is also its own limit. `:scope` stands where `.<root>` used to, so
  specificity is unchanged. What a nested box opens in a portal (a list, a tooltip) lands outside it and wears the
  page's theme style.

- **Only a theme style reacts to the level, and it names every value it uses there** — the user's design, so a consumer
  whose Theme has no background levels, or who wants the level to change something other than color, describes it
  in their own terms. `PageLayer` reports the level only, as one of three empty classes (`layerLevelVariants`);
  nothing carries a color. `ThemeStyleUtils.byLevel({ l0, l1, l2 })` hands back a variable whose value is the one for the
  level an element sits at, `l1` and `l2` falling back to the level below when left out. Being a variable, it
  inherits, so the nearest level wins — a docs code box dropping to 0 inside a level-1 example takes `l0`, which no
  selector matching an ancestor could do. `define` writes the values onto the level classes inside the theme style's own
  scope, and the `l0` values onto the theme style's root, so `<html>` and anything portalled to the end of the page have
  them. Every `byLevel` variable is kept, and every `define` writes all of them on its root, so a variable made once serves every theme style. The `LEVEL` family is therefore built once, `ThemeStyleBaseUtils.LEVEL` from `themeVars.color.layers` — the user's call — and `ThemeStyleBaseUtils.merge` reads it rather than taking it.
  **A level can change a value, not which elements a rule matches.** A theme style rule matching a level class on the
  element itself was tried first and set aside: most painted parts do not carry the class.

- **The layer is what lets a painter override a theme style.** Unlayered rules always beat layered ones, so any paint
  still in a painter wins over its entry, whatever the specificity or stylesheet order. Paint left in a painter
  is, by that, paint no entry covers yet.
- **States come from shared classes, not pseudo-classes.** `themeStyleStates` (`isHovered`, `isActive`, `isSelected`,
  `isReadOnly`, `isDisabled`, `hasError`) carry the library's verdict, which `:hover`, `:active` and
  `[aria-selected]` do not: the flags force hover off while disabled, report a keyboard press as active, and
  mark a keyboard-highlighted item that the pointer never touched. A painter composes the shared class into its
  own — `export const isHovered = style([themeStyleStates.isHovered])` — so its markup is unchanged in every
  framework, and its own selectors still name the composition's unique class and cannot match a neighbor's.
- **A theme style writes no selector of its own** — the user's rule. Every state a theme style can paint is a named key in
  `themeStyleSelectors` (`ThemeStyles/ThemeStyle.css.ts`), joined with `ThemeStyleUtils.anyOf` where one rule covers two and
  `ThemeStyleUtils.allOf` where a rule needs two at once (it chains each as `:is(…)` on the entry, so it cannot take
  `line`'s pseudo-element or `fieldText`, whose `&` is not the painted element), so a new
  Theme style imports the names and writes only the styles. A state a theme style needs that has no key gets one there,
  never a literal in the theme style.
- **A painter's internals are opaque to the theme style writer** — the user's rule. An entry is written in the terms of
  any box (`color`, `backgroundColor`, `borderColor`, …), never in how the painter happens to draw it: the slide
  button's arrow is an SVG line, so its painter sets `stroke: currentColor` and every theme style's `slideButtonThumb`
  sets the `color` the arrow inherits. A painter that draws with `stroke`, `fill` or a gradient's `stopColor` maps `currentColor` onto it.
- **A theme style's rule matches a state on the entry's own element** (`&.isHovered`), so a checkbox row's hover filter
  and its box's paint cannot stack. **The ancestor matches are the switches' row states** (`.hasError &`,
  `.isChecked &`, `.isMixed &`): checkbox, radio and toggle carry their state on the row around the box, and the
  box and its mark each have an entry — `checkboxBox`, `radioBox`, `toggleTrack` beside their marks — so a theme style
  can change either by state. The user's call; Shaded paints the boxes as `input` through one shared
  constant.
- **A field's typed text is painted through its wrapper** — the user's pick. The library's `<input>` sits beside
  the painted box, not inside it, and inherits color and font from the wrapper both share, so `input` paints
  that wrapper with `:has(> &)`: text color, caret color, font size, and a dimmer color while disabled. Painters
  hand the library no `computeTextStyle` for it.
- **Who the entries are for.** `drawer` is every page-edge or full panel — the left nav, drawers, modals and the
  sidebar sample, which paints exactly the left nav (an earlier call of the user's). `tooltip` takes the small
  floating popups — spotlight as well as the tooltip; the hover card is a `dropdown`, the user's move. `itemStatic` — the
  user's — is an item that is only shown, not picked: the rows, chips and tiles inside `EdgeFader` and `Scroller`, and
  `Sortable`'s items. `dropZone` — the user's — is a box things land in or sit on: `FileInput`'s zone, `Sortable`'s
  surface and the `Toolbar` and `Menubar` bars. `surface` is the example and variant boxes,
  toasts and the knobs popup; `pageContainer` — the user's — is the wrapping box of the docs' "Show code" disclosures
  and the API tables, and the frame of the Appearance page's rows; `panel` the boxes of content inside them, code boxes,
  prop rows, the dependency chips, the `Table` frame, the `Sidebar` example's frame and the `Preview` box — the last with its fill overridden to the level's solid `main` and no image, the user's override, since its fade runs into that color; that fill and the fade are plain black now, the user's pick. `decoration` — the user's — is the small see-through button inside or beside a
  field (select clear, picker triggers, era and AM/PM toggles, stepper arrows, adornments, the sidebar toggle),
  and it reacts to plain `isHovered`: every painter that hands it hover is a button's, and the static adornment
  never passes hover on (_"The in-field adornment painter"_). `tag` is a tag input's chip; the other chips and badges keep
  their own paint, the user's call. The tabs mirror the list item, the user's design: `tabsItemBase`,
  `tabsItemHoverFloater` and `tabsItemSelectionFloater`, plus `tabsTrack`, which paints the library's
  `renderGutter`, named track by the user to match the other entries' track-thumb-fill parts. Each theme style starts the
  two tab floaters and the tab's without-floater states on its own `ITEM_FLOATER_HOVER` / `ITEM_FLOATER_SELECTED`,
  as written by the user — where that constant is only a text color, the selection floater paints nothing, and the
  user chose that over keeping the tab's own selected color. The track and the floaters keep the boxes the library
  gives them, the whole list and the tab. A vertical list carries `isVertical` on all four. Every other theme style starts on Shaded's tab paint, the user's
  call while they are temporary. The honeycomb tabs are a custom variant and keep their own paint. The segmented radio is painted as tabs, the user's call: `tabsTrack`, `tabsItemBase` and `tabsItemSelectionFloater`. The binary switches' insides — `checkboxMark`, `radioDot`, `toggleThumb` —
  and the standard bars — `progressTrack`, `progressFill` and `progressTip`, `rangeTrack`, `rangeFill` and `rangeThumb`,
  `scrollerTrack` and `scrollerThumb` (painted on `::before`), and the slide button's `slideButtonTrack`,
  `slideButtonFill` and `slideButtonThumb` — have entries, the slide button's added at the user's request with its
  error marked on each part. The user folded its hint and arrow entries into the parts around them: the hint's
  text styling is set on `slideButtonTrack` and the arrow's color on `slideButtonThumb`, both inherited, so a
  Theme style colors the hint and the arrow apart. `slideButtonTrack` paints its own element inside an unpainted box and
  holds the hint, with the fill and thumb beside it over the track's border, as Range's are: a border on the box
  itself had pushed the thumb inward, and a fill inside the bordered track missed the thumb's edge by that border's
  width. The fill is unclipped and paints over the border and the hint, the user's call, so the hint is covered as
  the thumb passes; the painter does not fade it, and a theme style that wants a fade reads `themeStyleVars.endValue`. Shaded keeps the slide button's
  earlier paint, every other theme style paints its track, fill and thumb with its range's (`RANGE_TRACK`, `RANGE_FILL`,
  `RANGE_THUMB`), so the two stay in step until a theme style parts them — Flat does: its slide button is a pill and
  its thumb takes the strip's main color with the arrow in the family's `contrast`, because a thumb as tall as its
  strip showed the strip's corners behind it, a second shade beside it, and an arrow at 1.22:1 against WCAG 1.4.11's
  3:1 (the user's pick, B on both); `isChecked` and `isMixed` joined
  the shared states for the toggle's handle, matched on the row around it, as is a progress fill's error.
- **A bar's axis is a state; its text direction is not** — the user's call. `isVertical` is on each part of a
  standing progress bar or range (the progress painter's own `orientation`, since `Progress` has none). The state
  sets `themeStyleVars.barAngle` (`ThemeStyle.css.ts`), and a gradient along a bar takes that angle, so a theme style writes
  each gradient once and needs no vertical rule — the user's call, to be rid of selectors combining two states. A theme style paints the same in a right-to-left box: a gradient
  along the bar keeps its direction there. **A pair's thumbs are one entry with two states**, `isStart` and
  `isEnd` — the user's pick over two entries, since a theme style writes the thumb once and only the difference; a
  single-value range's thumb carries neither.
- **A bar's parts are sized by the theme style, and the painters lay out around whatever it writes** — the user's call.
  The base sets the range's track, fill and thumb, the progress track and the tip through `themeStyleVars.size`
  (Shaded thins its range track); each part takes one thickness, and the painter swaps axes under `isVertical`. The range painter stacks its parts in one grid cell, so the bar
  is as tall as its tallest part with no arithmetic, and centers each thumb on its press area with `translate`
  against the thumb's own size, flipped under `:dir(rtl)`. The progress tip defaults to a square as thick as the
  track. **The range fill runs from thumb center to thumb center.** A theme style that rounds the fill's ends lengthens it
  by half its own thickness at each end with `ThemeStyleUtils.roundedFillEnds`, which reads `size.range.fill.thickness`, so its rounded end shares the thumb's
  center — the user's original reason for the overhang, a pill fill and a round thumb whose circles did not line
  up. Half the thumb's width would line up only when the two are equally thick. A
  single-value range's fill begins at the track's start and carries `isStart`, under which the start is not
  lengthened.
- **The entries that replaced the level's colors in the standard Essentials** — the user's picks, after the layer
  stopped carrying colors. `placeholder` is text standing in for a missing value, painted as the surrounding text color at 50% so it
  follows its field's or zone's own text color (the user caught it pinned to the level's color) (field and tag placeholders, an
  empty select value, empty file names, an empty popover); `divider` a line between parts (the form-section rule,
  Paginator's panel rows, Stepper's connectors, the docs props table's rules, the line between a docs example and its
  knobs, the props panel's rule); `grip` a handle's mark (Table's resize handle); `itemGroup` and `itemGroupLabel` the box and label of grouped items (Select's and Menu's groups);
  `breadcrumb` and `breadcrumbSeparator`; and the Table's own three, `tableHeader`, `tableCell` and `tableDetail`.
  Five shared states came with them: `isCurrent`, `isSortable`, `isSorted`, `isPinned` (worn for either pinned edge)
  and `isCarried`, the last on `itemStatic` for a carried `Sortable` item. **The Select group's select-all mark wears
  `checkboxBox` and `checkboxMark`**, the user's call, with its checked and mixed states on a wrapper around them as
  on a checkbox row; its default size (`size.selectGroup.markBox`) is the user's, smaller than a checkbox's to fit the group's small header. **`InlineEdit`'s resting text wears `input` with the state `isInline`** — the user's call, like `isReadOnly` on a
  field: under `themeStyleSelectors.isInlineAtRest` (inline and not hovered) each theme style removes its field paint, so the
  value reads as plain text, and the hint — hover or keyboard focus, sent as `isHovered` — shows the theme style's full
  field, previewing the editor that opens. Every theme style starts on the same resting rule. **`SplitPane` has an entry per part** — the user's call: `splitPaneFrame` around everything, `splitPaneGutter` between
  the panes (dragging is `isActive`) and `splitPaneGrip` on the gutter. The grip's size is the theme style's, asked for by the user:
  the base's `splitPaneGrip` sets the side-by-side split's upright grip, and a stacked split's grip carries `isVertical`,
  under which the width and height swap. The gutter centers the grip, so any size sits in the middle; one thicker
  than the gutter spills onto the panes. The gutter's thickness has no variable: it is the `gutterSize`
  number the library lays out and drags with, and the page's knob owns it. **Each pane wears `panel`**, the user's call
  over a pane entry of SplitPane's own, so a pane looks like every other box of content in its theme style. The frame starts on the old 25% border and 10% background and no rounding: `SplitPane` hands the frame's corners
  to the panes at its ends and clips them there, so a rounded frame in the base rounded every square theme style's panes.
  The theme styles that round their panels (Flat, Glossy, Shaded, Tek) round the frame themselves. The comparison example's
  image box keeps no entry, since the picture covers it. **The accent is the Theme's `primary.main`**: the color a painter uses for a current
  item's mark, an always-on accent or a drop and resize line (Carousel's current dot, FlyoutMenu's current link and
  submenu arrow, MenuItem's check, TableOfContents' current bar, Sortable's and Table's drop lines, Table's resize
  line, the Paginator demo's row numbers). **The focus ring is the Theme's `outline`**, and the page-wide
  `:focus-visible` rule lives in `ThemeStyle.css.ts`, so the real ring and every painted copy of it (`SegmentedInput`'s
  caret cell, `TagInput`'s picked tag, `ColorArea`, the Exotics' and Pages' rings) stay one color. Neither is a theme style
  variable any more: a theme style defines no colors, the user's call. **`Calendar`'s month title
  wears `decoration`**, the user's call: it is a small button opening a picker, like the picker triggers. **The
  Appearance page's Input group shows `InlineEdit` at rest and hovered**, its painter handed fixed flags since the
  previews cannot be hovered. The same way, the **Drop zone** column shows the file drop zone's painter in five fixed states and the
  **Tooltip** column draws the tooltip's painted surface in place, its arrow aimed at its own bottom edge. **A Stepper marker for a step not reached yet wears `itemStatic`**, the user's pick over a `stroke` ring; its
  circle and number size stay the painter's. **The painter keeps the geometry and the
  entry the color**: a painter sets a line's width and style on the side it draws, and the entry sets `borderColor`;
  where the part is a mark rather than a border, the entry sets `color` and the painter draws in `currentColor`.
  The Table's selected tints, its sorted color and the breadcrumb's link color moved into the entries too, so those
  painters read no Theme color. Every theme style starts on the same rules, which reproduce the painters' old look in its
  own `LEVEL`. **One entry means one alpha per theme style**: the Paginator panel's rows went from 10% to the divider's 25%;
  the Table resize handle went from 25% to the grip's 50%; the menu groups gained the
  select groups' background, the level's text color at 5% opacity; and the Carousel slide's back is now a `panel`
  rather than that color at 10%.

- **The sizes a component needs as a number**: Range's and SlideButton's thumb length and the field height
  TagInput takes as `minHeight`. A theme style's size reaches CSS as a variable, but these also feed the library's
  arithmetic, so they are typed as plain numbers (`ThemeStyleNumericSizes`), each theme style exports its merged sizes
  (`<themeStyle>Sizes`), and `PLAYGROUND_THEME_STYLE_SIZES` in `ThemeStyle.const.ts` maps them by name. An example reads the applied
  Theme style's sizes, or inside an Appearance row that row's theme style through a context set by the row, so a row and its CSS
  agree, in `PageComponents/ThemeStyle/ThemeStyle.context.ts` of each Playground:
    - Solid: `useThemeStyleSizes()` hands back a getter, read inside an accessor prop.
    - React: `useThemeStyleSizes()` hands back the sizes, re-rendering when the theme style changes.
    - Vue: `useThemeStyleSizes()` hands back a `computed`; the row calls `provideThemeStyleContext`.
    - Svelte: `$derived.by(getThemeStyleSizes())`; the row calls `setThemeStyleContext` with a getter.

    The painters still read only the variable, which carries the same value. **A thumb's
    `width` is its length along the track and `height` its breadth**, swapped by the painter under `isVertical` like
    the bars' other parts, so one number serves both orientations. The range painter's own press size, a fixed
    constant the visible thumb was centered on, went with it: the press area is now the thumb's length.

- **A painter's fixed part sizes are the theme style's too** — the user's call: Calendar's cells, Clock's options, the
  ColorInput swatch, the SegmentedInput cell, Step's marker, the scroller bar and its line, Table's icon slots and
  resize handle. **What is not a style size**, all the user's calls: field widths and padding, the page's layout
  untethered to the Theme; the gap inside a field and the chevron (_"The Playground's field look is one surface"_,
  in `playground-look.md`); and FlyoutMenu's minimum target, which grows with the font from WCAG 2.5.8's 24-pixel
  floor (`max(24px, 1.5em)`).

- **Entries are as few as possible, but a component with an entry for one part gets one for each part** — the
  user's rule. So the accordion body has `accordionPanel` beside `accordionHeader` rather than borrowing
  `panel`. The surface of a section is `accordionWrapper`, the user's design, and the header and panel draw only on top
  of it.
- **A modal's backdrop has one entry, `overlay`, for the see-through kind**; the opaque kind is always solid
  black, the user's call, so its painter paints it and no theme style can change it. The painter otherwise keeps only
  what animates the backdrop open and shut.
- **A custom layout gets no entries of its own, but wears existing ones where they fit** — the user's rule, stated
  precisely after it was first read as "custom layouts keep their own paint": they _may_ have their own paint, so no
  entry is created to accommodate one, but a part painted with the properties an entry sets wears that entry. **Nor a
  size group in `themeStyleVars.size`**, the user's call: a custom layout keeps its sizes in its painter, as the range
  knob and the segmented radio do. So the
  range knob wears `rangeThumb`, the radial tree's nodes `itemStatic` (the centre told apart only by its size and bold label, the user's experiment), the honeycomb's hex tab `tabsItemBase` and the arc
  stepper's cell `itemStatic`. **SVG lines and glyphs take no entry**, since entries paint boxes: the arc stepper's and
  radial tree's connectors, the progress ring's track, the scroller arc, the paginator dial's wedge and the rating's
  empty stars derive from the surrounding text color (`currentColor`, or `color-mix(in srgb, currentColor N%,
transparent)`), so they follow the ThemeStyle at any level. **The color area's rings are a fixed `#888888`** like
  `ColorInput`'s swatch ring (`SWATCH_RING_COLOR`), and its checkerboards a fixed light base, since both frame or
  show an arbitrary color rather than the theme style. **The Exotics follow the same rule**, the user's mapping: text takes
  the surrounding color; lines, borders and faint tints derive from it at their old strengths; content frames and
  cards wear `panel`, tiles and cells `itemStatic` (except the drum's cards, solid black, since a see-through face on
  a turning drum shows the faces behind it), WheelMenu's close button `buttonSimple`; and what no entry paints
  — SVG fills and one-off fills (the Wheel's wedges and pips, the WheelMenu's wedges, Formation's shapes,
  SortableGrid's item contour, the frosted covers, Bracket's layer header, the Wheel card back's stripes) — is black,
  with SVG strokes in the Theme's primary (CirclePacking's label halo). The Typewriter karaoke's unread half takes the
  Theme's level-1 text color: the line's text is transparent so its gradient shows, which leaves `currentColor` empty.
  Exotics may read the Theme, since they do not ship. A radius computed from a painter's own size (a track's
  thickness) stays in the painter.
- **Hover in a list is the floater's, everywhere a list can have one** — the user's rule. Hover and selection are
  two separate choices, since most lists glide a hover floater but paint their own selected state (the nav, `Tree`,
  `Select`, `Menu`), and only the `Listbox` examples have a selection floater too. So an item is three entries,
  the user's design: `itemBase` paints the item, and `itemHoverFloater` / `itemSelectionFloater` paint the two
  markers. A painter sets the states `hasHoverFloater` and `hasSelectionFloater` from its props, and `itemBase`
  paints the hover and selected backgrounds only without them (`themeStyleSelectors.isHoveredWithoutFloater`,
  `isSelectedWithoutFloater`); hover covers pointer hover, the keyboard highlight and an open submenu, so a keyboard
  walk stays visible. The tab entries follow the same shape. **`Calendar`'s cells and `Clock`'s options are items too**,
  the user's call, with no floater. Today and now are underlined, in the text's own color, so no theme style has anything to
  override. While a range is being picked every day of the preview switches on the hover state, the user's pick over a
  separate in-range state, "simple for samples", so the day under the pointer does not stand out in the preview and it
  is to be revisited if it looks wrong. The held start wears hover and selected together, the user's call; a day cannot
  tell that start from a finished range's end, which is why `CalendarRenderProps` carries `isRangePending`. A finished range is selected on every day, in `aria-selected` as well as in
  paint (WCAG 1.3.1). `Calendar` squares the corners where range days meet, so its
  ends keep the theme style's radius outside. What the painters keep is the dimming outside the month and their font size,
  which disagrees with the other items'.
- **Where a painter disagreed with its entry, the entry won** — the user's call. Padding, radius and font join
  an entry only when every painter using it agrees, and are expected to converge later; until then they stay in
  the painters. **Radius is the one a theme style most needs**, since a theme style decides shape and an unlayered radius in a
  painter beats it: `input`, `checkboxBox`, `radioBox`, `toggleTrack` and `tooltip` carry it (their painters all
  agreed), so Brutalist and Terminal can square them. **A pressed toggle button is painted by the theme style through
  `isPressed`** — before, the painter ignored the flag and only `aria-pressed` told the state, a WCAG 1.3.1 gap;
  each theme style sinks, inverts or hatches it in its own idiom, distinct from hover and the press-down. The Button
  page's own `PressedButtonContent` wrapper, which drew a white inset ring over the painter, went with it.
  `accordionHeader` has its own entry, with `isExpanded` among
  the shared states so a theme style can mark an open header. **Where an open header meets its panel is a theme style state too**,
  the user's call: `isJoinedBlockStart`, `…BlockEnd`, `…InlineStart` and `…InlineEnd` name the edge of a part that
  touches its partner, the painter picks one from the side the panel opens on (`headerJoins` and `panelJoins` in
  `AccordionContent.css.ts`), and the theme style decides what a join looks like — `ThemeStyleUtils.joinedCorners(radius)` sets the two corners on the joined edge, `0` by default, which is what Shaded takes.
  A painter's own radius from its theme style cannot inherit the library's squared seam, and ARIA has nothing to read on
  the panel: `aria-expanded` is on the header's button only. **The hover and selection floaters take their radius
  from the theme style**, matched to that theme style's items, since a floater is the shape drawn behind an item. `surface`,
  `panel` and `dropdown` carry it too, since the user
  unified their painters to each entry's majority — `surface` and `dropdown` at `full`, `panel` at `half` — which
  rounded the toast, the modal-free popovers and the select list a little more, and squared the API table box,
  the dependency summary and gave the accordion panel corners it had not had. **A radius computed from a painter's
  own size** (a track's thickness, a pill badge) stays in the painter — except the standard bars': the user moved
  `rangeTrack`'s and `rangeFill`'s to the theme styles, as `progressTrack`'s and `progressFill`'s already were, and each
  Theme style gives a range part the radius it gives the matching progress part.
- **`Table`'s header and pinned cells keep their solid fill** — the user's call, after weighing a see-through header
  and a new entry. The header stays pinned while rows scroll beneath it and pinned cells do the same sideways, so
  they have to hide what passes behind them, and `panel` on the frame is see-through.
- **`FanMenu`'s items are `itemBase` with `itemHoverFloater`, each also wearing `dropdown`** so it looks like an item
  in a real menu, the user's call. A highlighted item drops its `dropdown` fill, or the floater behind it would be
  hidden. It keeps its small font.
- **A selected `SegmentedInput` cell also wears `itemBase`**, only while selected, so it takes the item's selection
  paint as a calendar range does. The user's call.
- **The `Sidebar` toggle's `border: none` lives in the `themeStyle` layer**: it is a native `<button>` and no theme style sets a
  border on `decoration`, so removing it brings back the browser's own border, while left unlayered it would beat any
  Theme style that does.
- **`dropZone` has two drag states, `isCarrying` and `isReceiving`** — the user's design, painted by each theme style on the
  entry and carried by `Sortable`'s surface. `isCarrying` is on every list while anything is carried and `isReceiving`
  only on the list the item is over, so a theme style writes `isReceiving` after `isCarrying`. The entry also takes every input's states through
  `INPUT_STATES`, the user's call: `FileInput`'s zone sends hover, disabled and error, its drag-over is `isReceiving`,
  and `Sortable`'s surface sends disabled, so none of those looks stays in a painter. A carried `Sortable` item writes no
  `border-style`: with no width from its entry the browser draws a 3px border, the card grows as it is picked up,
  and the landing marker ends up on a card.
- **The left nav's settings survive a refresh**, in `localStorage`, at the user's request, through `NavSettingsUtils`.
  Theme and theme style are written only when picked, so a reader who never picks one keeps the default (`DEFAULT_THEME`, `DEFAULT_THEME_STYLE`). Every
  value read back is checked against that setting's list of options, since browser storage can be edited; a value no
  longer on the list falls back to the default. ASVS 8.2.2 asks that browser storage hold no sensitive data, and these
  are display preferences only.
- **The page's font and backdrop are constants, not the theme style's** — the user's call. The `body` rule in
  `Theme.css.ts` holds the font family, size, line height and the backdrop behind the app, and sets no text
  color: every painted area sets its own.
- **A theme style reaches SVG paint through a hidden box**: a fill or stroke handed to `Shape` is data, not a class, so the
  tooltip surface (`PageTooltipSurface`, shared by the tooltip painter and the Tooltip page's arrow-bed demos, which
  keep their own outlines and corners) renders an invisible element wearing `themeStyleEntries.tooltip` beside its `Shape` and converts that
  element's computed style with `SVGStyleDefsUtils` — the user's call that the tooltip wears `tooltip`. The theme style's
  radius, shadow and border go onto the body before the arrow is attached, and a fill layer whose edges all move by
  one amount keeps that amount on the arrow's edges. The style is read when the tooltip is drawn, not again when the
  Theme style changes while it is open. The text color comes from the same box. **Every Playground tooltip draws the
  triangle arrow** — the user's call — so each passes the aim its `renderContent` is handed; a tooltip that passes
  `arrow` itself (the Tooltip page's knob) keeps its own.
- **The loading screen is plain black** (`vite/loadingScreen.ts`), the user's call, so it belongs to no Theme or
  Theme style and the build config needs neither.

- **`e2e/`** — Playwright interaction suite. Imports from neither tree; drives the built Playground in
  a real browser. See _"Verifying interaction"_ in `conventions.md`.
