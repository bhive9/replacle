# Replacle design system the ladder

Replacle is a four-letter word ladder. The interface should feel like a daily
puzzle page you already trust: a charcoal canvas, block letter tiles, one
signal color, and rules written the way a puzzle editor writes them. Think of
the NYT Games family Wordle, Connections not as a theme to copy but as the
standard: almost no chrome, color only where it means something, and a puzzle
page that treats the player like an adult.

This replaces the earlier "paper and ink" system. Warm paper backgrounds,
serif display faces, notebook metaphors and folio copy are gone.

## Direction

- **Two canvases.** A white canvas by default; a near-black neutral charcoal
  when the system asks for dark. Both are hueless; only the accent carries
  hue, and it comes from the logo.
- **The tiles are the interface.** Flat blocks with strong borders, like Wordle
  tiles. Nothing glows, nothing floats, nothing is "physical paper".
- **Color means something.** One accent marks the changed letter, the target,
  and the active turn; nothing else earns color. Semantic states (solved,
  timeout, error) are muted and rare.
- **Type is utilitarian.** A news gothic for everything UI, tight on display
  sizes. A mono only for the puzzle number, room code, and countdown. Hierarchy
  from size, never from boxes or effects.
- **Copy is rulebook, not ad copy.** The header states the game and the puzzle
  number. Rules are stated once, plainly. No slogans, no folio lines, no
  metaphor.

## Principles

1. Charcoal and ink do 95% of the work; the brand cyan does the rest.
2. The changed letter is always the most saturated pixel in its row.
3. Every border separates something real, or it is deleted.
4. Sentence case everywhere except the letter tiles themselves.
5. If a screen can lose an element without losing meaning, lose it.

## Tokens

Use `tokens` from `src/theme.ts`. Never write a raw brand hex value in a
component. Near-black is allowed only for type on an accent fill.

### Canvas ramp

| Token | Value | Use |
| --- | --- | --- |
| bg | `#111114` | page background |
| surface | `#1A1B1F` | cards, dialogs, result panels |
| raised | `#24252B` | pressed states, segmented control |
| tile | `#202127` | letter tiles at rest |
| tileBorder | `#3A3B42` | the edge of a letter tile |

### Ink ramp

| Token | Value | Use |
| --- | --- | --- |
| ink | `#F1F0EB` | headings, primary text, tile letters |
| inkSecondary | `#A9A8A1` | body copy and secondary labels |
| inkMuted | `#74736E` | metadata, captions, disabled text |
| hairline | `rgba(241,240,235,0.10)` | structural rules and card borders |
| hairlineStrong | `rgba(241,240,235,0.22)` | emphasis rules, outlined controls |

### Signal and semantics

The accent is a signal amber, hue 42. The reasoning: yellow is the highest
luminance hue on the wheel, which makes it the strongest attention colour in
small areas, exactly what the changed letter needs; it reads like a
highlighter mark on a puzzle page. Semantics come from wheel spacing: danger
sits further along the warm band at hue 12, clearly distinct from the accent
by hue, and success sits in the green band at hue 145. One warm accent, two
semantic hues, neutrals everywhere else.

Every value below was picked by computing WCAG contrast. The ramp keeps the
hue and moves lightness only. On white the amber fill is a light surface, so
accent fills carry a 1px boundary line to meet non-text contrast; on charcoal
the boundary is unnecessary.

Light canvas (white `#FFFFFF`):

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| accent | `#F2B63C` | fills: changed letter, target underline, active dot, primary action | 10.35 to 1 with near-black type |
| accentDeep | `#E3A62A` | hover and pressed fills | 8.76 to 1 with type |
| accentInk | `#9A6A06` | accent text, icons, focus ring | 4.73 to 1 vs white |
| accentSoft | `rgba(242,182,60,0.18)` | changed-letter wash in history | |
| accentLine | `rgba(26,26,30,0.35)` | boundary of accent fills on white | |
| success | `#15803D` | solved ladder, pass state | 5.02 to 1 vs white |
| danger | `#B3402E` | errors, timeouts, low timer | 5.69 to 1 vs white |

Dark canvas (charcoal `#111114`):

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| accent | `#F2B63C` | fills and accent text | 10.35 to 1 vs charcoal |
| accentDeep | `#C98F1F` | hover and pressed fills, muted accent text | 6.67 to 1 vs charcoal |
| accentInk | `#F2B63C` | accent text, icons, focus ring | 10.35 to 1 vs charcoal |
| accentSoft | `rgba(242,182,60,0.14)` | changed-letter wash in history | |
| success | `#6FA871` | solved ladder, pass state | 6.75 to 1 vs charcoal |
| danger | `#D9634E` | errors, timeouts, low timer | 5.2 to 1 vs charcoal |

Near-black `#111114` is the only type colour on accent fills, in both themes.
Timer warnings reuse the accent ink; the timer goes danger when it matters.

### Shape

| Radius | Use |
| --- | --- |
| 6px | letter tiles |
| 8px | inputs, buttons, chips |
| 12px | cards, panels, dialogs |
| 999px | status dots only |

No drop shadows. Depth comes from surface steps against the charcoal and from
hairlines. The result card may keep one soft neutral shadow only where it
floats over the page after a win.

## Typography

Loaded with `next/font/google` in `src/app/layout.tsx`.

| Family | Role | Weights |
| --- | --- | --- |
| Libre Franklin | headlines, body, buttons, tile letters, labels, room code, countdown | 400, 500, 600, 700 |

One family only. Libre Franklin is the news-gothic workhorse: it reads like a
puzzle page, not like a landing page, and it is not a slop-family; nobody's
template ships in Franklin. The slots that used a mono face (room code,
countdown, move indices) use Franklin with tabular figures and tracking
instead.

### Scale

| Step | Size | Typical use |
| --- | --- | --- |
| display | 28–44px | page h1, result headline |
| title | 18–24px | section titles, player names, mode names |
| body | 14–16px | instructions, helper copy, dialog text |
| label | 11–12px | mono annotations, table headers |
| tile | 12–36px | xs, sm, md, lg letter tiles |

Display type is 700 weight with `-0.01em` tracking and 1.08 leading gothic
headlines are bold, not thin. Body copy is 400 at 1.6 leading. Buttons are 500.
Tile letters are 600 caps with `0.02em` tracking; room codes are caps with
`0.18em`. Letter tiles, room codes and the puzzle number are the only
uppercase text.

Numbers use `tabular-nums` everywhere they change: countdown, par, move count.

## Layout and spacing

- Page shell: max width 1040px, 16px side padding on phones, 24px on tablets,
  32px on desktop.
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64. Equal things share equal
  sizes; grouping reads through space, not boxes.
- Game screens use a full-height frame at 1200×760 and above. Below that the
  board scrolls naturally.
- Two-column boards put the ladder on the left and the turn/rules rail on the
  right. The rail stacks below the board under 1200px.
- Touch targets are at least 44×44px, including icon-only controls.

## Components

### Wordmark

The word **Replacle** in Libre Franklin 700, tracking tight, next to a small
favicon mark next to the name. One instance per page. It links home on content screens; on
immersive game screens it is a plain mark.

### Letter tile

`LetterTile` / `TileRow` in `src/components/game/LetterTile.tsx`.

- Four sizes: xs 24×30, sm 26×32, md 44×52, lg 60×72 (desktop adds 8–12px).
- Tones: charcoal tile at rest; the changed letter is a solid accent block with
  a near-black letter; the target word is a charcoal tile with an accent
  underline and accent letter; muted raised for disabled.
- In history, the changed letter is an accent letter over a faint accent wash.
- Tiles are decorative by default; the parent word supplies the accessible name.

### Page shell

`PageShell` owns the page margins and the header. The header is one row:
wordmark left; on the right, the puzzle number in mono (`No. 412`) and the
controls. The puzzle number is the signature: every puzzle is a numbered
edition, like the NYT.

### Home

Three plain rows, not cards: the game name, one factual line, and a chevron.
Row height and gap are identical. The whole row is a link. No accent fill
anywhere; the accent appears only in the tiles of a small static example ladder
at right (desktop) or below (mobile). The page title is the game's own name
with a plain sub-line:

> Replacle
> A four-letter word ladder. Change one letter at a time.

### Game header

Wordmark left; mode name and puzzle number in mono beside it; Home and New
game as quiet text buttons right. Labels appear at 480px; below that both
controls are 44px icon targets with accessible names. The header is not sticky.

### Current word

A mono label, the large tiles, and only when useful the note
`One letter from WARM`. The whole row has a single `role="img"` name.

### Ladder goal

One compact row: START tiles, par as a mono figure (`Par 4`), TARGET tiles with
the accent letter treatment. The three columns stay on one line on phones.

### History

A `role="log"` list named Move history. Each rung: a mono two-digit index, the
tiles, and the player name or move label connected by a dashed hairline.
Only the changed letter carries the accent. The empty state is
`No moves yet.` The list is keyboard-scrollable.

### Word input

One four-letter field, one Play button, and the help line `One letter changes
each turn.` Enter submits. The field is capped at four characters, uppercased
visually, and only autofocuses on a fine pointer. Errors appear in a plain
alert above the field and can be dismissed.

### Turn card

Now playing: the player name, a tabular countdown with a slim progress bar, and
both seats. The active player gets the accent dot and the word `playing`; the
other seat is muted with `waiting`. The bar turns danger only under 10
seconds. For remote play the seat rows say `you` / `them`.

### Rules card

A short numbered list with mono indices, maximum three rules plus one note.
The title is the mode name, never `How to play`.

### Result screens

The result is the h1: `You solved it.` `Grace wins.` `Out of time.`
Under it, the factual line: moves taken vs par, or the winning rung. The final
ladder is a read-only recap. Play again or New puzzle is the primary action;
Home is secondary. On Letter Hop the recap sits in a second column on wide
screens; otherwise below the headline. The h1 receives focus on mount without
a visible focus rectangle.

## The ladder interaction

The product's signature is the changed letter. Every rung answers three
questions at a glance: what is the word, which letter moved, and who played it.

1. Compare the previous word with the new one.
2. If exactly one letter differs, mark that index.
3. In the current word, that letter becomes a solid accent tile.
4. In history, it becomes an accent letter on a faint accent wash.
5. If the words are not one hop apart, mark nothing and let validation explain.

This rule is implemented once in `changedLetterIndex()` and reused everywhere.

## Motion

- Motion is limited to hover and press state changes and the timer bar, which
  scales its width via transform.
- No entrance animations, springs, parallax, or looping motion.
- Honour `prefers-reduced-motion: reduce`; transitions collapse to 0.01ms.

## Accessibility

- Target WCAG 2.2 AA.
- All interactive controls have a visible 2px accent focus ring with 2px
  offset. Programmatically focused headings hide the ring without hiding focus.
- The changed letter carries an underline as well as the accent, so color is
  never the only signal; statuses use text as well as dots; the current word
  hint repeats the previous word in text.
- The countdown has a direct text value and a named progressbar.
- History is a named log; the loading skeleton is `role="status"`.
- Icon-only buttons have `aria-label`. Decorative tiles and rules are hidden.
- Contrast: ink on bg, inkSecondary on bg, and near-black on accent all meet
  AA at their used sizes. Amber is never used for small text on charcoal  
  accent text uses `accentDeep`, and the changed letter carries an underline.

## Voice

- Write like a puzzle editor: dry, exact, and economical.
- State rules once, in the rules card. Do not repeat them in helper text and
  empty states.
- Buttons are verbs: `Play`, `New puzzle`, `Home`.
- Numbers over adjectives: moves taken, par, seconds left, puzzle number.
- No emoji, no exclamation marks, no slogans, no metaphor, no greetings, no
  `Let's go`, no `Oops`. The result headline may end in a period because it is
  a sentence; everything shorter ends clean.

## Avoid

- Warm paper tints, cream backgrounds, notebook and stationery metaphors.
- Serif display faces, gradient text, glow, glass, neon.
- Purple accent schemes; Wordle green; confetti.
- Inventing brand furniture. The mark is the favicon file, as shipped.
- Deriving the accent from the mark. The mark can change; the accent comes
  from the colour wheel and the contrast math.
- All-caps tracked eyebrow labels; emoji; drop shadows on resting surfaces.
- Marketing copy: no `quick thinkers`, no `playful`, no folio taglines.
- Placeholder-only labels, invisible focus, or hit areas under 44px.

## QA checklist

- [ ] `npx tsc --noEmit` passes.
- [ ] `npm test` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run test:e2e` passes.
- [ ] Check 390×844, 768×1024, and 1280×800.
- [ ] Every interactive element has a visible focus state and a 44px target.
- [ ] The changed letter is marked on every rung and in the current word.
- [ ] Every navigation control is a link, not a button with a router call.
- [ ] No raw brand hex values in components.
- [ ] No serif display faces, warm tints, gradients, or drop shadows.
- [ ] The screen still reads with motion reduced and at 200% zoom.
- [ ] Template check: with the name swapped out, nothing on the page would fit
      another product the puzzle number, the ladder goal row, and the amber
      changed letter are Replacle's own furniture.
