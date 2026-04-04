# [ADR Agiotinha - 0001]: Vite + vanilla TypeScript

> Date: 2026/04/04
>
> Authors: `Marcos Ferreira`

## Context

- Building a static lending calculator, similar to camaradas (resistor calc) and ilik-a (date calc)
- Both reference projects use zero-dependency vanilla JS served as static files
- This project needs sliders with live recalculation, tabs, expandable sections, and amortization tables
- User requested TypeScript and a modern stack

Options considered:
1. **Zero-dep vanilla TS** - `tsc` + ES modules, no bundler
2. **Vite + vanilla TS** - Lightweight bundler, HMR, TypeScript
3. **Vite + Preact** - Tiny React-like for reactive UI (~3kb)

## Decision

**Vite + vanilla TypeScript**, no framework.

- Vite provides fast HMR dev server and optimized production builds with zero config
- TypeScript adds type safety for calculator math and state management
- The UI complexity (sliders, tabs, expandable sections) is straightforward DOM manipulation - no framework needed
- Stays true to the brutalist zero-framework spirit of the other calculator projects
- Build output is static HTML/CSS/JS deployable to GitHub Pages

## Consequences

**Positive:**

- Type safety catches math errors at compile time
- Fast dev experience with HMR
- Tiny production bundle (~17kb JS, ~8kb CSS)
- No runtime dependencies, no framework lock-in
- Static output deploys anywhere

**Negative:**

- Manual DOM manipulation is more verbose than a reactive framework
- No component model - UI rendering is template strings
- Adding complex interactive features later may push toward a framework

## Related Decisions

- [ADR 0002](0002-brutalist-design-system.md) - Design system
