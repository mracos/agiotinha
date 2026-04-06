# UX Overhaul Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restructure the calculator into a split-pane layout with independent scroll, add an optional max payment cap that hard-limits sliders, move system selection to results panel, and replace the separate glossary tab with inline term tooltips.

**Architecture:** Four sequential feature blocks. Each builds on the previous: (1) data layer consolidation, (2) inverse math utilities, (3) new UI components (Term, PaymentCap), (4) layout restructure in App.svelte + styles. Pure calculator logic stays untouched.

**Tech Stack:** Svelte 5 (runes), TypeScript, Vitest, Vite

**Design doc:** `docs/plans/2026-04-05-ux-overhaul-design.md`

---

### Task 1: Consolidate glossary + explanations data

Merge `TERMS` (Glossary.svelte) and `EXPLANATIONS` (didactic.ts) into a single data source so Term component can look up any term.

**Files:**
- Modify: `src/utils/didactic.ts`

**Step 1: Update the data model**

Replace the current `Explanation` interface and `EXPLANATIONS` record with a unified `TermEntry`:

```typescript
export interface TermEntry {
  term: string;
  definition: string;
  explanation?: string;
}

export const TERMS: Record<string, TermEntry> = {
  amortizacao: {
    term: "Amortização",
    definition: "Parte da parcela que efetivamente reduz o saldo devedor. Não inclui juros.",
    explanation: "Cada parcela tem duas partes: amortização (o quanto você está efetivamente " +
      "pagando da dívida) e juros (o custo do dinheiro emprestado). " +
      "Amortização reduz o saldo devedor. Juros é o lucro de quem emprestou. " +
      "Quanto mais rápido você amortiza, menos juros paga no total.",
  },
  cet: {
    term: "CET (Custo Efetivo Total)",
    definition: "Percentual que inclui todos os custos do empréstimo: juros, tarifas, seguros, IOF. Obrigatório por lei. Use para comparar propostas de bancos diferentes.",
    explanation: "Custo Efetivo Total. Inclui não só os juros, mas também tarifas, seguros, " +
      "e outras cobranças do empréstimo. É obrigatório por lei (Resolução 3.517 do Bacen). " +
      "É o número que você deve usar para comparar empréstimos de bancos diferentes. " +
      "Nesta calculadora, mostramos apenas os juros - o CET real depende de cada instituição.",
  },
  iof: {
    term: "IOF (Imposto sobre Operações Financeiras)",
    definition: "Imposto federal cobrado sobre operações de crédito. Incide sobre o valor financiado. Alíquota varia conforme o tipo de operação.",
  },
  juros_compostos: {
    term: "Juros compostos",
    definition: "Juros sobre juros. A cada período, os juros incidem sobre o saldo devedor (que já inclui juros anteriores não pagos). É o padrão em financiamentos bancários.",
  },
  juros_simples: {
    term: "Juros simples",
    definition: "Juros calculados sempre sobre o valor original do empréstimo, sem capitalização. Menos comum em bancos, mais comum em empréstimos informais.",
  },
  parcela: {
    term: "Parcela",
    definition: "Valor pago periodicamente. Composta de amortização + juros. Pode ser fixa (Price), decrescente (SAC), ou mista (SAM).",
  },
  price: {
    term: "Price (Tabela Price / Sistema Francês)",
    definition: "Sistema com parcelas fixas. No início, a maior parte da parcela é juros. Com o tempo, a proporção se inverte. Mais usado em financiamentos de veículos.",
    explanation: "Sistema de amortização com parcelas fixas. O valor da prestação não muda, " +
      "mas a composição sim: no início, você paga mais juros e menos amortização. " +
      "No final, a proporção se inverte. É o sistema mais usado em financiamentos " +
      "de veículos e empréstimos pessoais no Brasil. Também chamado de Sistema Francês.",
  },
  sac: {
    term: "SAC (Sistema de Amortização Constante)",
    definition: "A amortização é fixa, os juros diminuem com o saldo. Parcelas decrescentes. Padrão da Caixa para financiamento imobiliário.",
    explanation: "Sistema de Amortização Constante. A amortização (quanto você abate da dívida) " +
      "é igual todo mês. Como os juros incidem sobre o saldo devedor, que diminui, " +
      "as parcelas vão caindo ao longo do tempo. A primeira parcela é a maior. " +
      "É o sistema padrão da Caixa para financiamento imobiliário.",
  },
  sam: {
    term: "SAM (Sistema de Amortização Misto)",
    definition: "Média entre Price e SAC. Parcela = (parcela Price + parcela SAC) / 2. Criado pela Caixa Econômica Federal.",
    explanation: "Sistema de Amortização Misto. É literalmente a média aritmética entre " +
      "Price e SAC: cada parcela é (parcela Price + parcela SAC) / 2. " +
      "Foi criado pela Caixa Econômica Federal como meio-termo. " +
      "As parcelas começam menores que no SAC e terminam menores que na Price.",
  },
  simples: {
    term: "Juros Simples (sistema)",
    definition: "Juros calculados sobre o valor original todo mês. Custo total geralmente maior que Price ou SAC.",
    explanation: "Os juros são calculados sempre sobre o valor original do empréstimo, " +
      "não sobre o saldo devedor. Isso significa que você paga a mesma quantia " +
      "de juros todo mês, independente de quanto já amortizou. " +
      "Comum em empréstimos informais e entre pessoas. O custo total é geralmente " +
      "maior que Price ou SAC para o mesmo prazo e taxa.",
  },
  saldo_devedor: {
    term: "Saldo devedor",
    definition: "Quanto você ainda deve. Começa no valor do empréstimo e diminui conforme você amortiza. Os juros incidem sobre esse saldo.",
  },
  taxa: {
    term: "Taxa nominal vs taxa efetiva",
    definition: "Taxa nominal é a anunciada. Taxa efetiva considera a capitalização. Exemplo: 1% ao mês nominal = 12,68% ao ano efetiva (não 12%).",
    explanation: "Cuidado: 1% ao mês NÃO é 12% ao ano. Por causa dos juros compostos, " +
      "1% ao mês equivale a ~12,68% ao ano. A fórmula é: " +
      "taxa anual = (1 + taxa mensal)^12 - 1. " +
      "Bancos costumam anunciar a taxa mensal, que parece menor. " +
      "Compare sempre usando a mesma base.",
  },
  armadilhas: {
    term: "Armadilhas comuns",
    definition: "Erros frequentes ao comparar empréstimos.",
    explanation: "1) Confundir taxa mensal com anual - 2% ao mês = 26,8% ao ano, não 24%. " +
      "2) Olhar só o valor da parcela sem ver o total pago. " +
      "3) Prazo longo reduz parcela mas explode os juros totais. " +
      "4) 'Sem juros' no cartão geralmente tem juros embutidos no preço. " +
      "5) Comparar empréstimos pelo valor da parcela em vez do CET.",
  },
};

// Helper to look up by display name (case-insensitive, accent-insensitive)
export function findTerm(displayName: string): TermEntry | undefined {
  const normalized = displayName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return Object.values(TERMS).find((t) => {
    const termNorm = t.term.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return termNorm.includes(normalized) || normalized.includes(termNorm.split(" ")[0]);
  });
}
```

**Step 2: Verify no type errors**

Run: `npm run check`
Expected: PASS (no other file imports `Explanation` type yet besides Explanation.svelte, which we'll remove later)

**Step 3: Commit**

```
Consolidate glossary and explanations into unified TERMS data
```

---

### Task 2: Inverse math utilities (for payment cap)

Pure functions that solve for max principal, max rate, and min term given a payment cap. TDD.

**Files:**
- Create: `src/utils/inverse.ts`
- Create: `src/utils/__tests__/inverse.test.ts`

**Step 1: Write the failing tests**

```typescript
// src/utils/__tests__/inverse.test.ts
import { describe, it, expect } from "vitest";
import { maxPrincipal, minTerm, maxRate } from "../inverse";
import { calculatePrice } from "../../calculators/price";
import { calculateSAC } from "../../calculators/sac";
import { calculateSimple } from "../../calculators/simples";
import { calculateSAM } from "../../calculators/sam";

describe("maxPrincipal", () => {
  it("Price: returns principal where payment equals cap", () => {
    const cap = 2500;
    const rate = 1.5;
    const term = 24;
    const principal = maxPrincipal(cap, rate, term, "price");
    const result = calculatePrice({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("SAC: returns principal where first payment equals cap", () => {
    const cap = 2500;
    const rate = 1.5;
    const term = 24;
    const principal = maxPrincipal(cap, rate, term, "sac");
    const result = calculateSAC({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("Simple: returns principal where payment equals cap", () => {
    const cap = 2500;
    const rate = 1.5;
    const term = 24;
    const principal = maxPrincipal(cap, rate, term, "simples");
    const result = calculateSimple({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("SAM: returns principal where first payment equals cap", () => {
    const cap = 2500;
    const rate = 1.5;
    const term = 24;
    const principal = maxPrincipal(cap, rate, term, "sam");
    const result = calculateSAM({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("returns 0 when cap is too low", () => {
    expect(maxPrincipal(0, 1.5, 24, "price")).toBe(0);
  });
});

describe("minTerm", () => {
  it("Price: returns term where payment is at or below cap", () => {
    const cap = 3000;
    const rate = 1.5;
    const principal = 50000;
    const term = minTerm(cap, rate, principal, "price");
    const result = calculatePrice({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeLessThanOrEqual(cap + 1);
    // One fewer month should exceed cap
    if (term > 1) {
      const shorter = calculatePrice({ principal, monthlyRate: rate, term: term - 1 });
      expect(shorter.firstPayment).toBeGreaterThan(cap);
    }
  });

  it("SAC: returns term where first payment is at or below cap", () => {
    const cap = 3000;
    const rate = 1.5;
    const principal = 50000;
    const term = minTerm(cap, rate, principal, "sac");
    const result = calculateSAC({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeLessThanOrEqual(cap + 1);
  });

  it("returns 360 when no term fits within max", () => {
    expect(minTerm(1, 1.5, 50000, "price")).toBe(360);
  });
});

describe("maxRate", () => {
  it("Price: returns rate where payment is at or below cap", () => {
    const cap = 3000;
    const principal = 50000;
    const term = 24;
    const rate = maxRate(cap, principal, term, "price");
    const result = calculatePrice({ principal, monthlyRate: rate, term });
    expect(result.firstPayment).toBeLessThanOrEqual(cap + 1);
    expect(result.firstPayment).toBeGreaterThan(cap - 100);
  });

  it("returns 0.1 when cap is too low for any rate", () => {
    expect(maxRate(1, 50000, 24, "price")).toBeCloseTo(0.1, 1);
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `npm test -- src/utils/__tests__/inverse.test.ts`
Expected: FAIL — module not found

**Step 3: Write implementation**

```typescript
// src/utils/inverse.ts
import type { System } from "../calculators/types";

/**
 * Max principal for a given payment cap.
 * Returns the highest principal where the max payment <= cap.
 */
export function maxPrincipal(cap: number, monthlyRate: number, term: number, system: System): number {
  if (cap <= 0 || term <= 0) return 0;
  const r = monthlyRate / 100;

  switch (system) {
    case "price": {
      if (r === 0) return cap * term;
      const coeff = (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      return cap / coeff;
    }
    case "sac": {
      // first_payment = P/n + P*r = P*(1/n + r)
      const factor = 1 / term + r;
      return factor > 0 ? cap / factor : 0;
    }
    case "simples": {
      // payment = P/n + P*r = P*(1/n + r)
      const factor = 1 / term + r;
      return factor > 0 ? cap / factor : 0;
    }
    case "sam": {
      // SAM first payment = (price_payment + sac_first) / 2
      // So cap = (price + sac) / 2 => price + sac = 2*cap
      // price = P * coeff, sac_first = P*(1/n + r)
      // P*coeff + P*(1/n + r) = 2*cap
      // P = 2*cap / (coeff + 1/n + r)
      if (r === 0) return cap * term;
      const coeff = (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      const sacFactor = 1 / term + r;
      const denom = coeff + sacFactor;
      return denom > 0 ? (2 * cap) / denom : 0;
    }
  }
}

/**
 * Min term (integer) so max payment <= cap.
 * Binary search since closed-form is complex for some systems.
 */
export function minTerm(cap: number, monthlyRate: number, principal: number, system: System): number {
  if (cap <= 0 || principal <= 0) return 360;
  const r = monthlyRate / 100;

  for (let n = 1; n <= 360; n++) {
    const payment = highestPayment(principal, r, n, system);
    if (payment <= cap) return n;
  }
  return 360;
}

/**
 * Max rate (to 0.1 precision) so max payment <= cap.
 * Linear scan from 15 down to 0.1.
 */
export function maxRate(cap: number, principal: number, term: number, system: System): number {
  if (cap <= 0 || principal <= 0 || term <= 0) return 0.1;

  for (let rate = 150; rate >= 1; rate--) {
    const r = rate / 1000; // 0.1 steps as decimal
    const payment = highestPayment(principal, r, term, system);
    if (payment <= cap) return rate / 10; // return as percentage
  }
  return 0.1;
}

/** Returns the highest payment for a given system (first payment for SAC/SAM, any for Price/Simple) */
function highestPayment(principal: number, r: number, term: number, system: System): number {
  switch (system) {
    case "price": {
      if (r === 0) return principal / term;
      const coeff = (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      return principal * coeff;
    }
    case "sac":
    case "simples": {
      return principal / term + principal * r;
    }
    case "sam": {
      const pricePayment = r === 0
        ? principal / term
        : principal * (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      const sacFirst = principal / term + principal * r;
      return (pricePayment + sacFirst) / 2;
    }
  }
}
```

**Step 4: Run tests to verify they pass**

Run: `npm test -- src/utils/__tests__/inverse.test.ts`
Expected: PASS

**Step 5: Run full test suite**

Run: `npm test`
Expected: All tests pass

**Step 6: Commit**

```
Add inverse math utilities for payment cap constraints
```

---

### Task 3: Term component (inline glossary tooltips)

New Svelte component that wraps a term in a clickable `<dfn>` with a tooltip.

**Files:**
- Create: `src/components/Term.svelte`

**Step 1: Create the component**

```svelte
<script lang="ts">
  import { TERMS, type TermEntry } from "../utils/didactic";

  interface Props {
    key: string;
    label?: string;
  }

  let { key, label }: Props = $props();
  let open = $state(false);

  let entry: TermEntry | undefined = $derived(TERMS[key]);
  let displayLabel = $derived(label || entry?.term || key);

  function toggle(e: MouseEvent) {
    e.stopPropagation();
    open = !open;
  }

  function close() {
    open = false;
  }

  // Close on outside click
  function handleWindowClick() {
    if (open) open = false;
  }
</script>

<svelte:window onclick={handleWindowClick} />

{#if entry}
  <span class="term-wrapper">
    <dfn class="term" class:active={open} onclick={toggle} role="button" tabindex="0">{displayLabel}</dfn>
    {#if open}
      <span class="term-tooltip" onclick={(e) => e.stopPropagation()}>
        <strong>{entry.term}</strong>
        <p>{entry.definition}</p>
        {#if entry.explanation}
          <details>
            <summary>ver mais</summary>
            <p>{entry.explanation}</p>
          </details>
        {/if}
      </span>
    {/if}
  </span>
{:else}
  {displayLabel}
{/if}
```

**Step 2: Type-check**

Run: `npm run check`
Expected: PASS

**Step 3: Commit**

```
Add Term component for inline glossary tooltips
```

---

### Task 4: Term tooltip styles

**Files:**
- Modify: `src/styles.css`

**Step 1: Add tooltip styles at the end of styles.css (before media queries)**

Add before the `@media (min-width: 64rem)` block:

```css
/* --- Term tooltips --- */
.term-wrapper {
  position: relative;
  display: inline;
}

.term {
  font-style: normal;
  text-decoration: underline;
  text-decoration-style: dotted;
  text-underline-offset: 0.2rem;
  cursor: pointer;
  font-weight: inherit;
}

.term:hover,
.term.active {
  background: var(--black);
  color: var(--white);
}

.term-tooltip {
  position: absolute;
  left: 0;
  top: 100%;
  z-index: 100;
  width: max(16rem, 100%);
  max-width: 24rem;
  padding: 1rem;
  background: var(--white);
  border: var(--border);
  font-size: 0.8125rem;
  line-height: 1.5;
  margin-top: 0.25rem;
}

.term-tooltip strong {
  display: block;
  font-size: 0.6875rem;
  letter-spacing: 0.05rem;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.term-tooltip p {
  margin: 0 0 0.5rem;
}

.term-tooltip details summary {
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05rem;
}

.term-tooltip details p {
  margin-top: 0.5rem;
}
```

**Step 2: Verify visually**

Run: `npm run dev`
Open browser, check tooltip positioning

**Step 3: Commit**

```
Add brutalist styles for Term tooltips
```

---

### Task 5: Wire Term into Summary and AmortizationTable

Replace plain text labels with `<Term>` components.

**Files:**
- Modify: `src/components/Summary.svelte`
- Modify: `src/components/AmortizationTable.svelte`

**Step 1: Update Summary.svelte**

Add import and replace labels. The current labels are:
- "PRIMEIRA PARCELA" → wrap "PARCELA" with `<Term key="parcela" label="PARCELA" />`
- "ÚLTIMA PARCELA" → same
- "TOTAL PAGO" → leave as-is (not a glossary term)
- "TOTAL DE JUROS" → wrap "JUROS" with `<Term key="juros_compostos" label="JUROS" />`

Read the file first, then make targeted replacements.

**Step 2: Update AmortizationTable.svelte**

Replace table header text:
- "PARCELA" → `<Term key="parcela" label="PARCELA" />`
- "JUROS" → `<Term key="juros_compostos" label="JUROS" />`
- "AMORTIZAÇÃO" → `<Term key="amortizacao" label="AMORTIZAÇÃO" />`
- "SALDO DEVEDOR" → `<Term key="saldo_devedor" label="SALDO DEVEDOR" />`

Read the file first, then make targeted replacements.

**Step 3: Type-check**

Run: `npm run check`
Expected: PASS

**Step 4: Verify visually**

Run: `npm run dev`
Click on underlined terms — tooltips should appear.

**Step 5: Commit**

```
Wire Term tooltips into Summary and AmortizationTable
```

---

### Task 6: Move system selector to results panel

Move the PRICE/SAC/SIMPLES/SAM buttons from inputs-section to resultado-section.

**Files:**
- Modify: `src/App.svelte`

**Step 1: Read App.svelte**

Re-read the file to get current state.

**Step 2: Remove sistema-selector from inputs-section**

Remove the `<div class="sistema-selector">` block and `<Explanation key={system} />` from the inputs section (around lines 165-173).

**Step 3: Add system tabs to top of resultado-section**

Insert the system selector at the top of `<section class="resultado-section">`, restyled as tabs:

```svelte
<section class="resultado-section">
  <div class="sistema-tabs">
    {#each SYSTEMS as s}
      <button class="sistema-tab" class:active={system === s.value} onclick={() => system = s.value}>{s.label}</button>
    {/each}
  </div>
  <Summary {result} />
  <AmortizationTable {result} />
</section>
```

**Step 4: Also remove the standalone `<Explanation key="amortizacao" />` from resultado-section**

This content is now accessible via Term tooltips.

**Step 5: Type-check**

Run: `npm run check`
Expected: PASS

**Step 6: Commit**

```
Move system selector to results panel as tabs
```

---

### Task 7: System tabs styling

**Files:**
- Modify: `src/styles.css`

**Step 1: Add system tab styles**

Replace `.sistema-selector` / `.sistema-btn` styles with `.sistema-tabs` / `.sistema-tab`:

```css
.sistema-tabs {
  display: flex;
  border: var(--border);
  margin-bottom: 0;
}

.sistema-tab {
  flex: 1;
  padding: 0.875rem 0.5rem;
  background: var(--white);
  border: none;
  border-right: var(--border);
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1rem;
  cursor: pointer;
  text-transform: uppercase;
  transition: background-color 100ms, color 100ms;
}

.sistema-tab:last-child {
  border-right: none;
}

.sistema-tab.active {
  background: var(--black);
  color: var(--white);
}

.sistema-tab:hover:not(.active) {
  background: var(--gray-200);
}
```

**Step 2: Verify visually**

Run: `npm run dev`

**Step 3: Commit**

```
Style system selector as tabs in results panel
```

---

### Task 8: Remove tab navigation, Glossary tab, and Explanation component

**Files:**
- Modify: `src/App.svelte`
- Delete: `src/components/Glossary.svelte`
- Delete: `src/components/Explanation.svelte`

**Step 1: Read App.svelte**

Re-read to get current state after Task 6 changes.

**Step 2: Remove tab state and nav**

- Remove `type Tab` declaration
- Remove `let tab: Tab = $state("simulador")`
- Remove the `<nav class="tabs">` block
- Remove `{#if tab === "simulador"}` / `{:else}` / `{/if}` — keep only the simulador content
- Remove `tab` from URL read/write functions
- Remove the Glossary import

**Step 3: Remove remaining Explanation usages**

Remove all `<Explanation key="..." />` instances from App.svelte and the import. The content is now in Term tooltips (for system explanations) and inline in the results section (for CET/armadilhas — these should become Term tooltips too, added to Summary or as standalone Terms in the dicas section).

For CET and armadilhas, keep the dicas section but replace Explanation with Term:

```svelte
<section class="dicas-section">
  <p><Term key="cet" label="O que é o CET?" /></p>
  <p><Term key="armadilhas" label="Armadilhas comuns" /></p>
</section>
```

**Step 4: Remove Explanation.svelte import**

**Step 5: Delete files**

```bash
rm src/components/Glossary.svelte src/components/Explanation.svelte
```

**Step 6: Type-check**

Run: `npm run check`
Expected: PASS

**Step 7: Run full test suite**

Run: `npm test`
Expected: All pass

**Step 8: Commit**

```
Remove Glossary tab, Explanation component, and tab navigation
```

---

### Task 9: Split-pane layout

Restructure App.svelte template and styles for two-column independent scroll.

**Files:**
- Modify: `src/App.svelte`
- Modify: `src/styles.css`

**Step 1: Update App.svelte template structure**

Re-read App.svelte. Wrap content in a split-pane container:

```svelte
<div class="split-pane">
  <div class="pane-inputs">
    <section class="inputs-section">
      <!-- sliders, rate extras, payment cap (next task) -->
    </section>
  </div>
  <div class="pane-results">
    <section class="resultado-section">
      <!-- system tabs, summary, table -->
    </section>
    <section class="comparativo-section">
      <!-- comparison -->
    </section>
    <section class="dicas-section">
      <!-- CET, armadilhas terms -->
    </section>
    <div class="share-section">
      <!-- share button -->
    </div>
  </div>
</div>
```

**Step 2: Update styles.css**

Replace the existing wide layout media query with split-pane styles:

```css
.split-pane {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.pane-inputs,
.pane-results {
  min-width: 0;
}

@media (min-width: 64rem) {
  main {
    max-width: 80rem;
    padding: 1.5rem;
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .split-pane {
    flex: 1;
    flex-direction: row;
    gap: 0;
    overflow: hidden;
  }

  .pane-inputs {
    width: 22rem;
    flex-shrink: 0;
    overflow-y: auto;
    border-right: var(--border);
    padding-right: 2rem;
  }

  .pane-results {
    flex: 1;
    overflow-y: auto;
    padding-left: 2rem;
  }
}
```

Remove the old `#tab-content` grid, `.inputs-section { position: sticky }` and related rules from the wide media query.

**Step 3: Verify visually on desktop and mobile**

Run: `npm run dev`
Desktop: two columns, each scrolls independently. Mobile: stacked.

**Step 4: Type-check**

Run: `npm run check`
Expected: PASS

**Step 5: Commit**

```
Implement split-pane layout with independent scroll
```

---

### Task 10: Payment cap — UI component

**Files:**
- Create: `src/components/PaymentCap.svelte`
- Modify: `src/App.svelte`

**Step 1: Create PaymentCap.svelte**

```svelte
<script lang="ts">
  import Slider from "./Slider.svelte";
  import { formatCurrency } from "../utils/format";

  interface Props {
    enabled: boolean;
    value: number;
  }

  let {
    enabled = $bindable(),
    value = $bindable(),
  }: Props = $props();

  function parseCurrency(s: string): number {
    const n = Number(s.replace(/[^\d]/g, ""));
    return isNaN(n) ? 0 : n;
  }
</script>

<div class="payment-cap">
  <label class="cap-toggle">
    <input type="checkbox" bind:checked={enabled} />
    <span>LIMITAR PARCELA</span>
  </label>
  {#if enabled}
    <Slider
      id="parcela"
      label="PARCELA MÁXIMA"
      min={100}
      max={50000}
      step={100}
      bind:value={value}
      prefix="R$"
      formatFn={formatCurrency}
      parseFn={parseCurrency}
      inputSize={9}
    />
  {/if}
</div>
```

**Step 2: Add cap state to App.svelte**

Add to state section:

```typescript
let capEnabled = $state(false);
let capValue = $state(5000);
```

Add to URL read/write:

```typescript
// In updateUrl:
if (capEnabled) params.set("parcela", String(capValue));

// In readUrl:
if (params.get("parcela")) {
  capEnabled = true;
  capValue = Number(params.get("parcela")) || 5000;
}
```

Add to effect tracking:

```typescript
$effect(() => {
  tab; principal; rate; term; system; period; capEnabled; capValue;
  updateUrl();
});
```

Add component in inputs section:

```svelte
<PaymentCap bind:enabled={capEnabled} bind:value={capValue} />
```

**Step 3: Type-check**

Run: `npm run check`
Expected: PASS

**Step 4: Commit**

```
Add PaymentCap toggle and slider component
```

---

### Task 11: Payment cap — slider constraints

Wire the inverse math to dynamically clamp slider max/min values.

**Files:**
- Modify: `src/App.svelte`

**Step 1: Read App.svelte**

Re-read to get current state.

**Step 2: Add derived constraints**

Import inverse functions and add derived values:

```typescript
import { maxPrincipal, minTerm, maxRate } from "./utils/inverse";

let principalMax = $derived.by(() => {
  if (!capEnabled) return 1000000;
  const max = maxPrincipal(capValue, monthlyRate, term, system);
  return Math.max(1000, Math.floor(max / 1000) * 1000);
});

let termMin = $derived.by(() => {
  if (!capEnabled) return 1;
  return minTerm(capValue, monthlyRate, principal, system);
});

let rateMax = $derived.by(() => {
  if (!capEnabled) return 15;
  const max = maxRate(capValue, principal, term, system);
  return Math.max(0.1, Math.round(max * 10) / 10);
});
```

**Step 3: Apply constraints to Slider components**

Update the principal Slider:
```svelte
<Slider
  id="valor" label="VALOR DO EMPRÉSTIMO"
  min={1000} max={principalMax} step={1000}
  bind:value={principal}
  ...
/>
```

Update the rate Slider:
```svelte
<Slider
  id="taxa" label="TAXA DE JUROS"
  min={0.1} max={rateMax} step={0.1}
  bind:value={rate}
  ...
/>
```

Update the term Slider:
```svelte
<Slider
  id="prazo" label="PRAZO"
  min={termMin} max={360} step={1}
  bind:value={term}
  ...
/>
```

**Step 4: Auto-clamp values when cap is toggled on**

Add an effect that clamps current values when cap becomes active:

```typescript
$effect(() => {
  if (capEnabled) {
    if (principal > principalMax) principal = principalMax;
    if (rate > rateMax) rate = rateMax;
    if (term < termMin) term = termMin;
  }
});
```

**Step 5: Type-check and test**

Run: `npm run check && npm test`
Expected: All pass

**Step 6: Manual verification**

Run: `npm run dev`
- Enable cap at R$2,000
- Try dragging principal slider — should stop before generating payment > R$2,000
- Change system — constraints should update immediately
- Disable cap — sliders should return to full range

**Step 7: Commit**

```
Wire payment cap to dynamically constrain slider ranges
```

---

### Task 12: Payment cap styles

**Files:**
- Modify: `src/styles.css`

**Step 1: Add cap toggle styles**

```css
/* --- Payment cap --- */
.payment-cap {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: var(--border-thin);
}

.cap-toggle {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1rem;
  text-transform: uppercase;
  margin-bottom: 1.5rem;
}

.cap-toggle input[type="checkbox"] {
  -webkit-appearance: none;
  appearance: none;
  width: 1.25rem;
  height: 1.25rem;
  border: var(--border);
  background: var(--white);
  cursor: pointer;
  position: relative;
}

.cap-toggle input[type="checkbox"]:checked {
  background: var(--black);
}

.cap-toggle input[type="checkbox"]:checked::after {
  content: "";
  position: absolute;
  left: 0.25rem;
  top: 0.0625rem;
  width: 0.5rem;
  height: 0.75rem;
  border: solid var(--white);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
```

**Step 2: Verify visually**

Run: `npm run dev`

**Step 3: Commit**

```
Style payment cap toggle and checkbox
```

---

### Task 13: Final cleanup and edge cases

**Files:**
- Modify: `src/App.svelte`
- Modify: `src/styles.css`

**Step 1: Handle edge case — cap too low**

In App.svelte, add a derived warning:

```typescript
let capWarning = $derived.by(() => {
  if (!capEnabled) return "";
  if (principalMax <= 1000) return "Limite muito baixo para os valores mínimos";
  return "";
});
```

Display it in the PaymentCap area:

```svelte
{#if capWarning}
  <p class="cap-warning">{capWarning}</p>
{/if}
```

Style:

```css
.cap-warning {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.75rem;
  border: 2px dashed var(--black);
  text-transform: uppercase;
  letter-spacing: 0.05rem;
  margin-top: 1rem;
}
```

**Step 2: Remove dead CSS**

Remove `.tabs`, `.tab-btn`, `.glossario-section`, `.glossario`, `.glossario-item`, `.explicacao`, `.explicacao-toggle`, `.explicacao-content`, `.sistema-selector`, `.sistema-label`, `.sistema-buttons`, `.sistema-btn` CSS rules.

**Step 3: Update share function**

Remove `tab` from the share URL params since there's no tab anymore.

**Step 4: Full verification**

Run: `npm run check && npm test && npm run build`
Expected: All pass, clean build

**Step 5: Commit**

```
Clean up dead CSS, handle cap edge cases, finalize layout
```

---

### Task 14: Verify everything works end-to-end

**Step 1: Run all checks**

```bash
npm run check && npm test && npm run build
```

Expected: All pass

**Step 2: Manual smoke test**

Run: `npm run dev` and verify:
- [ ] Split pane scrolls independently on desktop
- [ ] Mobile layout stacks correctly
- [ ] System tabs work in results panel
- [ ] Term tooltips appear on click, dismiss on outside click
- [ ] Tooltips with "ver mais" expand correctly
- [ ] Payment cap toggle shows/hides slider
- [ ] With cap enabled, principal slider max is constrained
- [ ] With cap enabled, rate slider max is constrained
- [ ] With cap enabled, term slider min is constrained
- [ ] Changing system while cap is on recalculates constraints
- [ ] Disabling cap restores full slider ranges
- [ ] URL state persists all params including `parcela`
- [ ] Share button generates correct URL
- [ ] No console errors
