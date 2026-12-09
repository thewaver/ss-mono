# Decisions: `Pathways`

Part of the decisions record. Every heading is indexed in `.claude/decisions.md`.

### `Pathways`: rows of nodes whose paths split and merge, as its own component rather than an extended `Bracket`

Asked for as the map in Slay the Spire: rows of rooms, where one room can lead to several and several can lead into
one. Built in all four frameworks, with `e2e/pathways.spec.ts`.

**A separate component, the user's choice over extending `Bracket` or rebuilding `Bracket` on top of it.** Merges
break the three things `Bracket` rests on: its ids are paths through the tree, and both the focused route and the
family rows are read off those paths; a node is centered between its first and last child, which has no answer when
those children are shared; and the keyboard's `to_root` step is ambiguous once a node has two parents. Extending it
would have put a tree-or-graph branch in each. Rebuilding `Bracket` on the new layout was turned down because a
general layout does not reproduce `Bracket`'s centering, so finished boards would shift for nothing they show. What
the two may share is the connector drawing, pulled into a helper both call.

**The consumer places every node, by row and column, and that is the user's choice.** Put to them against the
component deriving rows and columns from the links, or taking the row and ordering each row itself to cut crossings.
A game map is usually generated with positions already in hand, so the component has no layout algorithm and no
crossing reduction: a position times the node size and the gaps, and a row may have empty columns.

**A line has one of three statuses — `taken`, `available`, `other` — the user's design, after two builds that lit
lines on and off.** Selection is the consumer's on/off state on each node, `isSelected`, beside `isDisabled`; focus is
where the keyboard or the last press is. A line between two selected nodes is `taken`; one from a selected node to a
node neither selected nor disabled is `available`; one leaving the focused node is `available` whatever it reaches, so
focusing a candidate previews the rooms past it even while they are locked (the user's pick, over counting focus as a
selection, which on a game map previews nothing, a fourth status, and focus showing only its ring); everything else is
`other`. A node an `available` line reaches is `isAvailable`. On/off lighting kept hitting cases that drew wrong: a
line between two picks drawn as merely "next", and a line into a node still locked lit as though it were open — a
skill needing two paths now shows its second line as `other` until it opens. Focus leaving the board clears its part,
as on `Bracket`, so "start over" needs no command. The statuses live in the component because it orders the lines,
`other` then `available` then `taken`, so each kind is drawn over the ones before where two share a stretch; a page
drawing its own lighting got a lit line covered. The value names are the user's own words, chosen over `idle` for the
third.

**The component holds no unlocking rule; a helper finds the nodes after a given one, and that is the user's
choice.** Which nodes can be picked is the consumer's, through each node's disabled flag, so a game map (only the
nodes after the current one) and a skill tree (a node opens once all that lead to it are taken) are the same
component. The helper is documented in `Pathways.utils.ts` and turns the game-map case into one line. Put to them
against a `currentId` prop that disables everything else, which builds one game's rule in.

**The arrow keys move by the picture, and that is the user's choice.** Left and right move along a row; up and down
go to the nearest node by column in the next row, linked or not. Put to them against walking only along links, which
leaves dead ends and makes left and right depend on how a node was reached, and against preferring a linked node
with the nearest as fallback, which is harder to predict. Checked 2.1.1 Keyboard — "all functionality of the content
is operable through a keyboard interface" — which all three met, since every node stays reachable.

**Rows run either way, with `Bracket`'s `orientation` and an equivalent of its `rootSide` for which end row `0`
sits at.** Taken without a question: the geometry is the same arithmetic with the axes swapped, so it had no real
cost.

**The first build has `PanZoom`'s window and none of `Bracket`'s other extras, and that is the user's choice.** A
game map is taller than the screen, so it scrolls and zooms, and the window glides to keep the focused node in view.
Row headers and a family view are left out; the user doubts `Pathways` needs either. `Bracket`'s family is defined by
a node's one parent, so a family here would need a new definition before it could be built.

**The name is the user's call, plural.** Put to them and passed over: `Trellis` (already turned down as `Bracket`'s
name), `Lattice`, `Crossroads`, `RouteMap` and `JourneyMap`. They raised `Pathways` themselves, aware that "path" already
means a `Bracket` id and an SVG `path` element inside the code.

### `Pathways`: what it shares with `Bracket`, and how the keyboard treats a node that turns disabled under focus

**The connector samples are `Bracket`'s, widened rather than copied.** `BracketConnectorPaths` and each framework's
`BracketConnectors` read only a line's id, orientation and two end points, so their parameter is
`BracketConnectorLine`, a `Pick` of `BracketConnectorDefs`, and `PathwaysConnectorDefs` passes straight in. The
Playground lists every sample but `ball_and_arrow`, whose arrow sits at `from`: on `Bracket` that is the node
arrived at, on `Pathways` the node left, so it would point backwards.

**A disabled node keeps `tabindex="-1"` but refuses focus from a press, and keys act on the node that holds focus,
not on the tab stop.** A node made unfocusable while it holds focus drops focus to the page in Chrome, so a disabled
node stays focusable and is only left out of the walk; a press on one is refused focus, as a disabled control
elsewhere is, so clicking a room that cannot be picked does not move the focus preview to it. A game map disables the room
just picked, so focus sits on a node that is no longer a stop while the stop has moved to the first enabled one. Enter there does nothing,
and an arrow walks from the focused node as though it were a stop, so the walk carries on from where the reader is.
`Bracket` had the same faults and takes the same answers, the user's call: Enter acts on the focused node, the step
resolves through its own `getStepStops`, and a disabled node keeps `tabindex="-1"` and refuses a press's focus.

**The Playground reuses `Bracket`'s page styles** through a re-export in `PathwaysPage.css.ts`: a selected node
takes the root look, an available node the route ring, and each line status a width and colors from
`CONNECTOR_WIDTHS` and `CONNECTOR_COLORS`.

**Where paths merge, the skill web marks its rule with a badge on the edge the lines arrive at**, `&` for "needs every
skill before it" and `or` for "needs one" — the user's design, symbols included. The rule is the page's own, read
through `PathwaysUtils.getPreviousIds`, which the user chose over a field the component would read.

### The examples name where a room leads and what a skill needs

The Run map's opening rooms were three buttons named "Fight", and the Skill web said only that a skill needs "every"
or "one" skill before it (WCAG 1.3.1: the connections the drawing shows were not in the text). Each node's painter now
adds a visually hidden phrase built from the example's links — ", leads to Event or Fight", ", needs Fire and Frost" —
in the shared `PathwaysPage.const.ts`. The library is unchanged: the connector drawing stays decorative, and what a
node's name says is the consumer's.
