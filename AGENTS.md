# Agiotinha

Brutalist lending calculator in PT-BR. Compare Price, SAC, SAM, and simple interest amortization systems.

See [README.md](README.md) for project overview and setup.

## Stack

- **Svelte 5 + TypeScript** - compiled components, no virtual DOM
- **Vite** - build tooling
- **Vitest** - testing
- Static site deployed to GitHub Pages

## Conventions

- Code identifiers in English, UI strings in Portuguese
- URL parameters in Portuguese (user-facing): `valor`, `taxa`, `prazo`, `sistema`, `periodo`
- Brutalist CSS: monospace fonts, heavy borders, black/white palette, no rounded corners
- All calculator functions are pure - take `SimulationInput`, return `SimulationResult`
- Svelte components use `$state`, `$derived`, `$effect` runes
- `bind:value` for two-way bindings (sliders ↔ inputs)

## Structure

```
src/
  index.html          # Entry point
  main.ts             # Mounts Svelte app
  App.svelte          # Root component - state, layout, tabs
  styles.css          # Brutalist CSS (global, rem units)
  svelte.d.ts         # Type declarations
  components/         # Svelte UI components
    Slider.svelte     # Range + editable input, bi-directional
    Summary.svelte    # Result summary cards
    AmortizationTable.svelte  # Collapsible installment table
    Comparison.svelte # Side-by-side system comparison
    Explanation.svelte # Expandable [?] didactic sections
    Glossary.svelte   # Lending terms dictionary
  calculators/        # Pure math - no DOM
    types.ts          # Shared types
    price.ts          # Tabela Price (fixed payments)
    sac.ts            # SAC (fixed amortization)
    simples.ts        # Simple interest
    sam.ts            # SAM (Price + SAC average)
    __tests__/        # Calculator tests
  utils/
    format.ts         # Currency/percent formatting (pt-BR)
    didactic.ts       # Explanation content
```

## Commands

```bash
npm run dev       # Vite dev server
npm run check     # Type-check (svelte-check)
npm run build     # Type-check + production build
npm run preview   # Preview production build
npm test          # Run tests
```

## Testing

- Calculator tests verify math against known values
- Tests are pure TS (vitest) - no Svelte component tests needed
- Test behavior, not implementation
- AAA structure (arrange, act, assert)

## ADRs

Architectural decisions in `docs/adrs/`. See template at `docs/adrs/template.md`.
