# UX Overhaul: Split Pane, Payment Cap, Inline Glossary

Date: 2026-04-05

## Summary

Four interconnected changes to improve the calculator UX:

1. Split-pane layout with independent scroll
2. Optional max payment cap that hard-limits sliders
3. System selection moves to results panel as tabs
4. Inline glossary and explanations replace separate tab

## 1. Split-pane layout

### Desktop (>768px)
- CSS grid, two columns: inputs (left) + results (right)
- Both panels are viewport-height with `overflow-y: auto` — each scrolls independently
- Inputs panel is narrower (~35-40%), results panel takes the rest

### Mobile (<=768px)
- Single column, stacked: inputs on top, results below
- Normal document scroll (no independent scroll panes)

### Navigation
- Remove the SIMULADOR/GLOSSARIO tab bar entirely (glossary becomes inline)
- Share button stays at the bottom of the results panel

## 2. Max payment cap

### UI
- Toggle at bottom of inputs panel: `[ ] LIMITAR PARCELA`
- When enabled, reveals a Slider: "PARCELA MAXIMA"
  - Range: R$100 – R$50.000, step R$100
  - Same Slider component, prefix "R$", formatCurrency/parseCurrency
- When disabled, all sliders return to normal ranges

### Behavior: hard stop
- With cap active, dynamically recalculate the `max` prop of constrained sliders
- The selected system determines the math (different formulas per system)
- Sliders physically can't exceed the value that would produce a payment above the cap

### Constrained sliders
- **Principal max**: solve for max principal given (cap, rate, term, system)
- **Term min**: some systems have a minimum term to keep payments under cap — but term slider already has min=1, so this is mainly about not letting term go *too low* (which increases payments). Clamp term `min` upward when cap would be exceeded.
- **Rate max**: solve for max rate given (cap, principal, term, system)

### Inverse formulas per system

**Price** (fixed payment):
```
payment = principal * r * (1+r)^n / ((1+r)^n - 1)
max_principal = cap * ((1+r)^n - 1) / (r * (1+r)^n)
```

**SAC** (first payment is highest):
```
first_payment = principal/n + principal * r
max_principal = cap / (1/n + r)
```

**Simple** (first payment is highest):
```
first_payment = principal/n + principal * r
max_principal = cap / (1/n + r)
```

**SAM** (average of Price and SAC first payments):
```
first_payment = (price_first + sac_first) / 2
Solve numerically or use: max_principal where SAM first payment = cap
```

### Edge cases
- If current values already exceed the cap when toggled on, auto-adjust principal downward to fit
- If no valid combination exists (cap too low for min principal + min term), show a message: "Limite muito baixo para os valores minimos"
- Changing system while cap is active recalculates constraints immediately

### URL state
- New param `parcela` — only present when cap is active
- Absent = cap disabled

## 3. System selection in results panel

- Move PRICE/SAC/SIMPLES/SAM buttons from inputs section to top of results panel
- Style as tab navigation (consistent with brutalist design)
- Selected system shows: Summary + AmortizationTable
- Comparison section stays below, showing all systems side-by-side
- `system` state stays in App.svelte, just the UI moves

## 4. Inline glossary and explanations

### New `Term` component
- Wraps known terms in a clickable `<dfn>` element
- Click/tap toggles a tooltip with the definition
- Brutalist tooltip: black 2px border, white background, monospace, positioned below the term
- Click outside or click again to dismiss
- Mobile: same click behavior (no hover)

### Data consolidation
- Merge `TERMS` (from Glossary) and `EXPLANATIONS` (from didactic.ts) into a single data source
- Each entry has: `term`, `definition` (short — for tooltips), and optional `explanation` (long — for expanded content)
- Terms with longer explanations show a "ver mais" link in the tooltip that expands inline

### Application
- Summary labels: "Total pago", "Total de juros", "Primeira parcela" etc.
- AmortizationTable headers: "Parcela", "Juros", "Amortizacao", "Saldo devedor"
- Any occurrence of a glossary term in explanation text

### Removed
- GLOSSARIO tab and tab navigation
- Standalone `Explanation.svelte` component (content merges into Term tooltips)
- `Glossary.svelte` component

## Components changed

| Component | Change |
|-----------|--------|
| `App.svelte` | Remove tab nav, split-pane layout, add cap state, move system selector |
| `Slider.svelte` | No changes (max prop already dynamic) |
| `Summary.svelte` | Wrap labels in `<Term>` |
| `AmortizationTable.svelte` | Wrap headers in `<Term>` |
| `Comparison.svelte` | Minor — no structural changes |
| `Explanation.svelte` | Remove (merge into Term) |
| `Glossary.svelte` | Remove (merge into Term) |
| **New:** `Term.svelte` | Clickable term with tooltip |
| **New:** `PaymentCap.svelte` | Toggle + slider for max payment |
| `utils/didactic.ts` | Merge glossary terms + explanations into single source |
| `utils/inverse.ts` | **New:** inverse formulas per system (solve for max principal/rate/term) |
| `styles.css` | Split-pane grid, tooltip styles, system tabs in results |
| `calculators/types.ts` | Add `SimulationInput.maxPayment?: number` or keep separate |
