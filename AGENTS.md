# Agiotinha

Brutalist lending calculator in PT-BR. Compare Price, SAC, SAM, and simple interest amortization systems.

See [README.md](README.md) for project overview and setup.

## Stack

- **Vite + vanilla TypeScript** - no framework, no runtime dependencies
- **Vitest** - testing
- Static site deployed to GitHub Pages

## Conventions

- Code identifiers in English, UI strings in Portuguese
- URL parameters in Portuguese (user-facing): `valor`, `taxa`, `prazo`, `sistema`, `periodo`
- Brutalist CSS: monospace fonts, heavy borders, black/white palette, no rounded corners
- All calculator functions are pure - take `SimulationInput`, return `SimulationResult`

## Structure

```
src/
  index.html          # Entry point
  main.ts             # App orchestration, state, event listeners
  styles.css          # Brutalist CSS
  calculators/        # Pure math - no DOM
    types.ts          # Shared types
    price.ts          # Tabela Price (fixed payments)
    sac.ts            # SAC (fixed amortization)
    simples.ts        # Simple interest
    sam.ts            # SAM (Price + SAC average)
  ui/                 # DOM rendering
    sliders.ts        # Range inputs with editable values
    table.ts          # Summary cards + amortization table
    comparison.ts     # Side-by-side system comparison
    glossary.ts       # Lending terms dictionary
    didactic.ts       # Expandable [?] explanations
  utils/
    format.ts         # Currency/percent formatting (pt-BR)
    url.ts            # Shareable URL state
    didactic.ts       # Explanation content
```

## Commands

```bash
npm run dev       # Vite dev server
npm run build     # Type-check + production build
npm run preview   # Preview production build
npm test          # Run tests
```

## Testing

- Calculator tests verify math against known values
- Test behavior, not implementation
- AAA structure (arrange, act, assert)

## ADRs

Architectural decisions in `docs/adrs/`. See template at `docs/adrs/template.md`.
