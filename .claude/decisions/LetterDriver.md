# Decisions: `LetterDriver`

Part of the decisions record. Every heading is indexed in `.claude/decisions.md`.

### Letters in joined and right-to-left scripts: a word is one letter, and every box is told its direction

**The fault had two halves, and only the first was obvious.** A browser
joins and shapes letters only inside one box, so an Arabic word split into a box per letter came out unjoined. And a
box says nothing about direction — the bidirectional algorithm counts an inline block as a neutral character — so a
row of letter boxes is laid out in the direction of the element holding them: Arabic and Hebrew came out backwards on
an English page, and English backwards on an Arabic one. Keeping a word whole fixes the first and not the second:
two whole Arabic words on an English page still came out in English order (probed).

**The unit is `StringUtils.splitSeparableLetters`**, which every counter and renderer of the letter drivers uses in
place of `splitGraphemes`: a grapheme, except that a run of a right-to-left script or a shaped one (the Brahmic
scripts, Mongolian, Phags-pa) up to the next space or other script is one piece — Motion's `splitText` answer, which
splits such words "into words but not characters". So such a word counts as one letter everywhere: its weight, its
index, the run's length, `computeAnimationName`'s character, the caret. That settled the item's open question about
timing. **The script list is hand-written because JavaScript regular expressions expose a character's script but
not its joining type or bidirectional class.** The Brahmic scripts are in it although the grapheme splitter already
keeps many conjuncts whole: it does so only where the browser's Unicode data is recent, and Kannada still split
(probed). Thai, Lao, Khmer and Myanmar are left out on purpose: they put no spaces between words, so "up to the
next space" would make a whole phrase one box that cannot wrap.

**Direction is told to the browser, never computed into positions.** `LetterDriverUtils.computeDirections` works
out, per letter, the direction the browser gives it in plain text, and `groupRuns` cuts a stretch of letters into
runs of one direction. A renderer draws each run in an inline element carrying `letterDriverRun[direction]`, whose
`::before` and `::after` hold an invisible direction mark, so the boxes between them are neutrals between two strong
characters and take the run's direction; the element's `direction` is inherited by the boxes, which is what mirrors a
bracket. The marks are generated content, so the text a screen reader, a copy and `textContent` get is unchanged —
the reason a mark written into the text was refused. The alternative of reordering the boxes in the document was
refused under WCAG 1.3.2, Meaningful Sequence: the reading order must stay the logical one. `direction` and
`unicode-bidi` on the inline block itself were probed and change nothing, since an atomic inline is a neutral
whatever it declares.

**`computeDirections` follows the Unicode Bidirectional Algorithm's rules for where things go, and only those**:
a letter takes its script's direction and a direction mark counts as a letter (strong types); a number takes the
last letter's direction (W2, W7), and its digits sit in an isolated left-to-right element, `letterDriverNumber`, so
they stay in order inside a right-to-left run; a decimal point or comma between digits joins the number (W4), and so
do a plus or minus between them and a percent or currency sign against them (W4, W5) — except after an
Arabic-script letter, where the browser turns the number into an Arabic number first and the signs stay apart
(W2 before W5); a bracket pair takes one direction for both (N0), which is why the page's own direction is an input,
read by `getBaseDirection` from the element the letters are drawn in; and anything else takes the direction shared
by its neighbors, or the page's (N1, N2). Each rule was added because a probe of the real `Typewriter` against the
same text laid out by the browser disagreed, in Chromium and WebKit, on an English and an Arabic page: mixed words,
numbers at the end of a line, brackets at a boundary, decimal numbers, percent and dollar signs, Hebrew. **Not
followed**: the explicit embedding and isolate controls (U+202A–U+202E, U+2066–U+2069) inside the text, and a
change of the page's direction while the text stays the same, since the base direction is read when the letters
change.

**`ScrambleText`'s word became an inline `white-space: nowrap` element rather than an inline block.** An inline
block is a neutral to the algorithm, so a word box would have needed its own direction run outside the letters'
runs. An inline element is transparent to it, and `nowrap` keeps the property the word box existed for — no line
breaks between its letters — in Chromium and WebKit (probed, at a width narrower than the word).

**`ScrambleText`'s noise for a whole word is a word of the same length**: `rollGlyphs` picks a glyph per character,
from the union of what `computeGlyphs` gives each of them, so `computeGlyphs` still receives one character. The
glyph set is the consumer's: noise drawn from a Latin set over an Arabic word is Latin.

**`PaintedText`'s drawn letters take their direction too**, as the SVG `direction` attribute, anchored at the
letter's right edge when it reads right to left, so a bracket drawn alone mirrors as it does in the line at rest.
