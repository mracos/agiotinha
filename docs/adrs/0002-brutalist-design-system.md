# [ADR Agiotinha - 0002]: Brutalist design system

> Date: 2026/04/04
>
> Authors: `Marcos Ferreira`

## Context

- Agiotinha follows the same design language as camaradas and ilik-a
- Both use a brutalist aesthetic: monospace fonts, heavy borders, black/white, no decoration
- A lending calculator benefits from high legibility and clear data hierarchy
- The design must be didactic - users need to understand what they're looking at

## Decision

**Brutalist CSS with no framework**, following these constraints:

**1. Typography:**
- `Courier New, monospace` everywhere
- Base 15px, values 20-22px bold, labels 11-12px uppercase with letter-spacing
- Editable number inputs styled to look like display text (transparent background, underline on focus)

**2. Color palette:**
- Pure black (#000) and white (#fff) for primary content
- Gray scale for secondary text (#555, #888) with better contrast than typical brutalist
- No colors, no gradients, no shadows

**3. Layout:**
- 2px solid black borders for major sections
- 1px borders for table cells and subdivisions
- 2px dashed borders for callout boxes (savings comparison, explanations)
- No rounded corners anywhere
- Max-width 820px centered

**4. Interactive elements:**
- Custom range sliders: black track, square black thumb
- Toggle buttons: black fill for active state, border-only for inactive
- Expandable `[?]` sections with dashed border containers

## Consequences

**Positive:**

- Zero CSS dependencies, small file (~8kb)
- High legibility for financial data
- Consistent with the calculator project family
- Print-friendly by nature (black on white)
- Responsive via simple media queries

**Negative:**

- Monospace font reduces information density vs proportional fonts
- No visual differentiation between systems via color (deliberate choice)
- Some users may find the aesthetic austere

## Related Decisions

- [ADR 0001](0001-vite-vanilla-typescript.md) - Stack choice
