# Design system

## Tokens

| Token | Value | Meaning |
|---|---|---|
| `--gx-bg` | `#0a0a0b` | page |
| `--gx-surface` / `-2` / `-3` | `#111113` / `#18181b` / `#222226` | cards, inner tracks |
| `--gx-line` / `-2` | white 7 % / 12 % | borders, dividers |
| `--gx-ink` / `-2` / `--gx-muted` / `--gx-faint` | `#f5f5f7` / `#c7c7cc` / `#8e8e93` / `#5a5a60` | text hierarchy |
| `--gx-accent` | `#7c5cff` | brand: title accent, active tab |
| `--gx-today` | `#38bdf8` | "today": the actual line, its area, highlights, KPI icons |
| target | `#c7c7cc`, dashed `[6,5]` | the plan |
| run rate | today colour, dotted `[2,4]` | the projection |
| `--gx-good` / `--gx-warn` / `--gx-bad` | `#4ade80` / `#f2c94c` / `#f87171` | status only (≥90 % / late / <70 %) |

**These meanings never change from chart to chart.** Green and red are reserved for status and direction, never for categories. Other categories are greys (`#636366`, `#8e8e93`).

## Visual grammar

- **Flat and minimal:** one sans font with tabular numbers, radius 14 on cards, 1 px borders, no glows or drop shadows.
- **Big numbers:** 28 px/700 with negative letter-spacing. Labels 13 px/500. Sub-metrics 11/13 px.
- **Each KPI card has:** an icon tile, a label with a unit underneath, the value, then exactly two sub-metrics side by side under a divider. A container query shrinks the text on narrow cards.
- **Every chart is transparent** on its card. The legend is at the bottom-left using thin `roundRect` icons, and the tooltip is dark and rounded.
- **End-of-line labels** ("Day target / 1.2K", "RR / 1.8K") replace legends wherever possible.
- **Titles say what is compared**, for example "Orders · running total vs target". Every chart has a `description` that defines the metric.

## Layout (1920×1080 kiosk, 24-column grid)

| Row | Height | Content |
|---|---|---|
| Header | h2 | title, period, filters in effect, freshness pill |
| Filter tabs | h1 | bare panel directly above the content it controls |
| KPI row | h4 | one Business Text panel draws all the cards (bare) |
| Trends + bullets | h7 | 3 × w8 |
| Breakdowns | h7 | donuts and ranked bars, w8 or w6 |
| Footer | h2 | metric definitions, below the fold |

Bare panels (header, tabs, KPI row, footer) have no card, so the cards they draw line up edge to edge with the panels below.
