# Decisions: `Mosaic`

Part of the decisions record. Every heading is indexed in `.claude/decisions.md`.

### `Mosaic`: one side comes from the parent, the other is what the arrangement costs

Settled with the user across one conversation, from "a grid of sorts that occupies the minimum possible
size". The name is theirs, chosen from three sets — a mosaic is unequal pieces set into a rectangle with
grout between them, and the gap prop is the grout.

**"Minimum possible size" does not define itself, and the size anchor is what fixed that.** Minimum by area,
minimum against a target shape and minimum height for a given width are three different arrangements, and
the first two can come out wider than the parent and spill. `sizeAnchor: "width" | "height"` is
`CellAnimation`'s prop and its vocabulary: one side is taken from the parent, the other is whatever the
arrangement costs, and the objective is to make that second side as small as it goes. Nothing can overflow
the side that was given, and there is no number to tune.

**The two anchors are one algorithm and a transpose, not two.** Sizes go in swapped, placements come back
swapped, and everything between works in one space where the anchored axis is `x` and the free axis is `y`.
`MosaicUtils.transposeSize` and `transposePlacement` are the whole of it.

**The gap is baked into the cell rather than added afterwards.** Every item is inflated by the gap on its
right and bottom edges and packed into a container one gap wider than the real one. Two neighbors then have
exactly one gap between them and the outermost items sit flush against the edges, with no special case for the
first column or the last row. The placement written out is the inflated cell minus the gap again.

**Items are packed tallest first, and that is what fills the holes.** A short item leaves room beside a tall
one that a plain row layout can never reclaim; the packer tries every place against a tile already placed, and
the next item that fits drops into it. `elementMosaic.spec.ts` pins the invariant that says so for the default
origin — a tile's top edge is either the top of the mosaic or exactly one gap below some other tile's bottom
edge — because a packer that quietly fell back to rows would still pass a no-overlap check.

**An item wider than the container overhangs rather than being shrunk.** Shrinking it is what scaled tiles
are for, and silently distorting something the consumer gave a fixed size to is worse than showing that it does
not fit. It reserves the full container width, so nothing is placed beside it.

**The reading order is derived from the finished geometry, and the DOM is rendered in it.** The user's call,
over the safer option of forbidding hole-filling so that placement order and reading order agree by
construction — their reasoning was that a mosaic which leaves its holes open is not a mosaic. So the
arrangement is cut recursively: find a horizontal line no item straddles and the mosaic splits into bands;
within a band find a vertical line and it splits into columns; recurse, alternating. This is how reading
order is recovered from a scanned page. An arrangement that decomposes on neither axis falls back to sorting
by top edge then left edge.

**Which makes the accessibility answer the DOM itself, with no `tabindex` and no ARIA, unless the keyboard
walk is switched on** (_"the keyboard walk is opt-in"_ below). WCAG 1.3.2
Meaningful Sequence and 2.4.3 Focus Order are both Level A, and both are satisfied by putting the elements
in the order they read: Tab and a screen reader then follow the eye by construction. The property that
survives every arrangement, and the one the spec asserts, is that an item announced later never sits above
**and** to the left of one announced earlier — announcement may move right and it may move down, and it
never goes back.

**`<For>` runs over one stable slot per item, not over the placements.** A placement is a fresh object on
every pass, so `<For>` would key on nothing stable and rebuild every tile whenever the container resized. The
slots are keyed by the item's identity, for the reasons under _"tiles are keyed by identity"_ below, so a
reorder moves the existing nodes rather than rebuilding them. Moving a node does not keep its focus, though —
the browser drops focus from an element taken out of the document, even for the instant of a move — so focus
is noted before the reorder and put back after it, as that entry describes. The order memo compares element by
element so an unchanged order does not re-diff at all.

**`readingIndex` is on the item state because nothing else can work it out.** The consumer knows its own
array order and the component decides the announcement order, so a consumer staggering an animation along
the reading order has no other way to ask. Everything else on `MosaicItemState` mirrors `Formation`'s.

**An unplaced item is rendered and hidden, never left out.** Where the sizes come from mounted elements —
which is fixed sizing — an item that is not in the DOM can never be measured and would never earn a
placement, so leaving it out is a deadlock rather than an optimization. It renders at the origin with `visibility: hidden`, which still measures,
and takes its place on the next pass. That is also what covers the first frame, where nothing has been
measured yet.

**The measuring wrapper is `width: max-content`, and that is what stops the height anchor eating itself.**
An ordinary block inside the positioned wrapper would shrink to fit the container, so its measured width
would depend on the container's width — which, when the height is the anchored side, is itself computed
from the measurements. `max-content` breaks the circle by making an item's width its own business, and it
is the same rule that lets an oversized item overhang.

**Sizes are read with `ElementObserverUtils.createBorderBoxSizeObserver` rather than from a client rect.** A
bounding client rect is the transformed size, so inside a `Viewport` it is the layout value times the scale
factor and the whole mosaic packs against numbers that are wrong by a constant. `ResizeObserver`'s
`borderBoxSize` is the layout box and no transform touches it.

### `Mosaic`: a re-pack glides through the Web Animations API, and a resize does not

**Tiles are moved in the document as the reading order changes, and a moved element does not run CSS transitions reliably, so the glide is written with `element.animate`.** After each pass, a tile whose box changed animates a translate from its old box to its new one, plus width and height where tiles are scaled. `left` and `top` are written at their final values, so anything measuring a tile reads where it is going.

**Only a pass that kept the anchored extent glides.** A pass where the anchored side changed is the container resizing, or the fixed side being switched, and there the tiles follow at once and any glide in progress is canceled. A tile placed for the first time appears in place, since it has nowhere to glide from.

**An interrupted glide restarts from where the tile is on screen,** read from its computed transform and size, so a burst of changes never snaps a tile back to its last target. Under reduced motion every tile jumps; WCAG 2.3.3 was checked.

### `Mosaic`: tiles are keyed by identity, and duplicate keys are counted rather than merged

Index keys would make a removal hand every later tile its neighbor's contents, which a glide makes visible as the wrong tiles sliding. Each item is its own key. `ImageMosaic` passes each source's `src` as the item, since a consumer may rebuild the source objects. Each key keeps a stable slot object, matched by key and by which occurrence it is, so two equal keys still get two elements. `<For>` runs over the slots in reading order.

**A tile's index comes from its key, never from the layout.** Fixed sizing measures its elements by index. An index derived from reading order would feed the measurement that decides the reading order, which is a cycle.

**Focus is put back after a reorder.** The tiles are reordered with `insertBefore`, so the element holding focus is noted before the reorder and refocused afterwards, with `preventScroll`.

### `Mosaic`: the keyboard walk is opt-in, named, and follows what the eye sees

**Passing `onActivate` is the opt-in, and it makes `ariaLabel` required.** The two travel as one union, `MosaicWalkProps`, in `ModalNameProps`' shape. When on, the mosaic is one tab stop in Bracket's shape: a labeled `list`, a `listitem` per tile, and a `role="button"` inside each with a roving tabindex. Without it the mosaic has no stop of its own, and the reading-ordered document is what Tab follows.

**Left and Right follow the reading order; Up and Down follow the geometry.** The next tile in reading order may be anywhere, so a vertical step goes to the tile directly below or above that shares the most width, earlier in reading order on a tie. "Directly" means in sight: across the width the two tiles share, a candidate is skipped if nearer tiles cover all of it. Without that, a narrow pair under a wide tile would be jumped over for the wider tile beneath them. None of the steps wraps, as in Bracket. The helper is `MosaicUtils.computeStepIndex`, and it is pure.

**The browser's own `:focus-visible` answer reaches the painter as `isFocusVisible`,** read on focus and on keydown and cleared on blur. WCAG 2.1.1 and 2.4.3 were checked: every tile can be reached and activated from the keyboard, and in an order that matches what is seen.

### `Mosaic`: sizing is a prop of one base, with `ElementMosaic` and `ImageMosaic` as thin presets on it

Settled with the user, reopening the earlier call that made `ElementMosaic` and `ImageMosaic` two presets over an unexported base. **The old argument was weak**: it said the choice is not a runtime value, but plenty of props are set once and never changed. What the variants really differ on is where a tile's size comes from: measured from the element (`sizing: "fixed"`) or handed in as a shape and rescaled (`sizing: "scaled"`). The gap that forced the question was that rescaled tiles could only ever be pictures.

**Scaled tiles cannot measure their own shape**, because a scaled tile's content is stretched to the cell, so measuring it reads back the size the mosaic chose. So `computeAspectRatio(item)` is required with `"scaled"`, and answering `undefined` leaves the tile unplaced and hidden until it is known.

**`ImageMosaic` stays, thin**, because it keeps `alt` required by type (WCAG 1.1.1, Level A) and does the loading. It hands `Mosaic` each source's `src` as the item, so tiles are keyed by address. Every feature — the walk, the glide, keying — lives once in `Mosaic`, so the two cannot fall out of step.

**`Mosaic` stays unexported, and `ElementMosaic` is a pass-through preset over it**, the user's call after the unification first left `Mosaic` public with `ImageMosaic` beneath it. A public parent with a public child is a shape the library has nowhere else: every family is an unexported base with sibling presets (`BinarySwitch` under `Checkbox`, `Toggle` and `Radio`; the three spotlights). So `ElementMosaic` — the consumer's own elements, fixed or scaled through `sizing` — is the base with nothing added, about a line per framework, and `ImageMosaic` is the base given pictures. The user counts the extra name a benefit to consumers in its own right.

**The settings that only mean something together are a type union**, `MosaicSizingProps<T>`, in `ModalNameProps`' shape: `origin` with fixed tiles, `computeAspectRatio`, `targetAspectRatio` and `contour` only with scaled ones, and `origin` again only with a ragged contour (`MosaicContourProps`). A setting that would do nothing cannot be passed. In Solid the union is spelled out in `MosaicProps<T>` with `computeAspectRatio` outside `AccessorProps`, since a generic member cannot pass through it.

### `Mosaic`: fixed tiles grow outward from an origin, through one packer for every origin

The user asked for the packing to start anywhere, not only at the top left — the center, a corner, or any point such as 33% across and 66% down. **`origin` is a `Point2d` of shares, as `Carousel`'s is.** The user offered nine named points (corners, edge middles, center) in case they made it cheaper; they would not have, because what costs is growing both ways along the free side, and the middle row of the nine already does that.

**The packer, `MosaicUtils.packFixed(defs, origin)`, picks each place by two tests in order.** First, which candidate grows the mosaic least along the free side, counting the origin's share: with the origin 66% down, room above it is charged as if it were a third of the whole. Second, among those that tie, the one nearest the origin. Candidates are every spot touching a side of a tile already placed, lined up with either end of that side or slid toward the origin. The chosen tile is then slid toward the origin until it rests against its neighbors. At `y: 0` this reproduces the old skyline's look — rows fill outward from the origin's point across, then the next row down — which is why the old skyline was removed rather than kept for the default (the user's pick, after the convention on clamping inputs rather than branching at edge values: two packers would make `y: 0` and `y: 0.01` look different).

**The cost is the cube of the tile count**, against the skyline's square; the user took it on the argument that a page of measured elements rarely holds the counts where it shows. Candidates are scored before they are checked for overlap, so only one that would win pays for the check.

### `Mosaic`: scaled tiles fill a rectangle or leave a ragged edge

**`contour: "rectangle"`**, the default, is the stretched rows `ImageMosaic` always had (`packStretchedRows`). **`contour: "ragged"`**, the user's idea, gives every row one thickness and leaves each as long as its tiles make it (`packRaggedRows`): no holes inside, an uneven edge along the fixed side. The rows are left as they fall, the user's choice over shaping them toward an outline, so there is nothing for `origin` to do down the free side; its share across the fixed side places each row in the room it leaves. The thickness is searched for by halving until the whole comes out nearest the target shape, and is capped so no single tile is wider than the mosaic.

### `Mosaic`: rows or columns, and ragged lines may take tiles out of order

**`orientation: "horizontal" | "vertical"`**, the repo's one axis word, on the rectangle and ragged contours only. Left out, lines run along the fixed side, which is what the two contours always did. Lines that cross the fixed side are new packers: they stack across the fixed side, and their length comes from the target shape, since nothing else gives one. `packRaggedColumns` searches the widest column whose columns still fit across, so nothing overflows the fixed side; `packStretchedColumns` reuses the rows' even-split program on the inverted ratios, and with the cuts known the length that makes the columns fill the width exactly follows from one division — the classic masonry wall, with an exact rather than a ragged edge.

**`isReordered`**, on the ragged contour only, the user's pick (C, a prop over always or never): order matters to a timeline and not to a gallery, and that is the consumer's to say. Off by default, a line closes as soon as the next tile does not fit; on, each tile goes into the first line with room. The reading order follows the geometry either way, so Tab and a screen reader still follow the eye (WCAG 1.3.2 and 2.4.3, both Level A).

### `Mosaic`: a collage fills a rectangle with no holes by giving every tile its own size

**`contour: "collage"`** is BRIC (Atkins, ACM Multimedia 2008), which the user took as the answer to a mosaic with no holes and no rows. The run of tiles is halved again and again into a tree, and each pair of halves is laid side by side or one above the other, whichever brings the whole nearer the target shape. **What makes it exact in one pass is that every group's width is a straight-line function of its height**, gaps included: a tile's width is its ratio times its height, two groups side by side add their slopes and offsets plus a gap, and two stacked combine through the reciprocals. So the root's height for the fixed width falls out of one division, and placing works down the tree handing each group its exact share. Only the halving point is tried, not every split, which keeps the build to about the square of the tile count; order is kept. The cost the user accepted is that two tiles of one shape can come out very different sizes.

### `Mosaic`: `resizing: "scale"` fits the finished arrangement to the room instead of packing again

The user's idea, for real-time resizing: **arrange once, then scale to fit the room both ways, centered, as `object-fit: contain` does** — the content rect fitted inside the container rect, as `ViewportWrapper` does for a page. Offered only with scaled tiles, since fixed tiles must keep their own size. The arrangement is frozen at the size it was made for and re-made whenever anything but the room changes — the sizes, the packer's settings, the gap — and that size becomes the new reference. The gap scales with everything else; keeping it fixed would mean solving positions again, which is most of a repack. A change of scale is not a re-pack, so it never glides. Under `"scale"` the mosaic fills its parent both ways, so a parent with no height draws it at nothing, and `MosaicUtils.warnIfNoRoomHeight` warns in development when that happens.

### `Mosaic`: `targetAspectRatio: "container"` aims at the shape of the room

The user's expectation, once the Playground's box became resizable: the parent sets the target shape. With a fixed target, stretched rows give the same arrangement at every width, so re-arranging on a resize looked like scaling. **`"container"` as a value of `targetAspectRatio`**, the user's call over a third `resizing` value: it is what the mosaic aims at, not what happens on a resize. The mosaic then fills its parent both ways, like `resizing: "scale"`, and shares its no-height warning. **The arrangement is also fitted inside the room, as under `"scale"`**: no packer hits every shape exactly — the collage only chooses side by side or stacked at each halving — and one that came out taller than the room overflowed it, and in a scrolling parent the scrollbar narrowed the room and set off a re-pack at the new width. Fitting shrinks an arrangement that comes out too tall and centers it, so a container-aimed mosaic never overflows its room. The room it aims at is read with the arrangement, so under `"scale"` it is the room at arrangement time, and a change of room is never a re-pack, so it never glides.
