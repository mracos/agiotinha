<script lang="ts">
  import type { System, SimulationInput } from "./calculators/types";
  import { calculatePrice } from "./calculators/price";
  import { calculateSAC } from "./calculators/sac";
  import { calculateSimple } from "./calculators/simples";
  import { calculateSAM } from "./calculators/sam";
  import { formatCurrency, formatPercent } from "./utils/format";
  import Slider from "./components/Slider.svelte";
  import Summary from "./components/Summary.svelte";
  import AmortizationTable from "./components/AmortizationTable.svelte";
  import Comparison from "./components/Comparison.svelte";
  import Explanation from "./components/Explanation.svelte";
  import Glossary from "./components/Glossary.svelte";

  type Tab = "simulador" | "glossario";
  type Period = "mensal" | "anual";

  const SYSTEMS: { value: System; label: string }[] = [
    { value: "price", label: "PRICE" },
    { value: "sac", label: "SAC" },
    { value: "simples", label: "SIMPLES" },
    { value: "sam", label: "SAM" },
  ];

  const CALCULATORS = { price: calculatePrice, sac: calculateSAC, simples: calculateSimple, sam: calculateSAM } as const;

  // State
  let tab: Tab = $state("simulador");
  let principal = $state(50000);
  let rate = $state(1.5);
  let term = $state(24);
  let system: System = $state("price");
  let period: Period = $state("mensal");

  // Derived
  let monthlyRate = $derived.by(() => {
    if (period === "anual") {
      return (Math.pow(1 + rate / 100, 1 / 12) - 1) * 100;
    }
    return rate;
  });

  let rateConversion = $derived.by(() => {
    if (period === "mensal") {
      return `= ${((Math.pow(1 + rate / 100, 12) - 1) * 100).toFixed(2)}% ao ano`;
    }
    return `= ${((Math.pow(1 + rate / 100, 1 / 12) - 1) * 100).toFixed(2)}% ao mês`;
  });

  let input: SimulationInput = $derived({ principal, monthlyRate, term });
  let result = $derived(CALCULATORS[system](input));
  let allResults = $derived([
    calculatePrice(input),
    calculateSAC(input),
    calculateSimple(input),
    calculateSAM(input),
  ]);

  // URL state
  function updateUrl() {
    const params = new URLSearchParams();
    params.set("tab", tab);
    params.set("valor", String(principal));
    params.set("taxa", String(rate));
    params.set("prazo", String(term));
    params.set("sistema", system);
    params.set("periodo", period);
    window.history.replaceState(null, "", `${window.location.pathname}?${params}`);
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab")) tab = (params.get("tab") as Tab) || "simulador";
    if (params.get("valor")) principal = Number(params.get("valor")) || 50000;
    if (params.get("taxa")) rate = Number(params.get("taxa")) || 1.5;
    if (params.get("prazo")) term = Number(params.get("prazo")) || 24;
    if (params.get("sistema")) system = (params.get("sistema") as System) || "price";
    if (params.get("periodo")) period = (params.get("periodo") as Period) || "mensal";
  }

  readUrl();

  $effect(() => {
    // Track all state to update URL
    tab; principal; rate; term; system; period;
    updateUrl();
  });

  // Share
  let shareUrl = $state("");
  let shareVisible = $state(false);
  let shareCopied = $state(false);

  function share() {
    const params = new URLSearchParams();
    params.set("tab", tab);
    params.set("valor", String(principal));
    params.set("taxa", String(rate));
    params.set("prazo", String(term));
    params.set("sistema", system);
    params.set("periodo", period);
    shareUrl = `${window.location.origin}${window.location.pathname}?${params}`;
    shareVisible = true;
    navigator.clipboard.writeText(shareUrl);
    shareCopied = true;
    setTimeout(() => { shareCopied = false; }, 2000);
  }

  // Slider helpers
  function parseCurrency(s: string): number {
    const n = Number(s.replace(/[^\d]/g, ""));
    return isNaN(n) ? 0 : n;
  }
  function parseRate(s: string): number {
    const n = Number(s.replace(",", "."));
    return isNaN(n) ? 0 : n;
  }
  function parseTerm(s: string): number {
    const n = Math.round(Number(s.replace(/[^\d]/g, "")));
    return isNaN(n) ? 0 : n;
  }
</script>

<nav class="tabs">
  <button class="tab-btn" class:active={tab === "simulador"} onclick={() => tab = "simulador"}>SIMULADOR</button>
  <button class="tab-btn" class:active={tab === "glossario"} onclick={() => tab = "glossario"}>GLOSSÁRIO</button>
</nav>

{#if tab === "simulador"}
  <div id="tab-content">
    <section class="inputs-section">
      <Slider
        id="valor" label="VALOR DO EMPRÉSTIMO"
        min={1000} max={1000000} step={1000}
        bind:value={principal}
        prefix="R$" formatFn={formatCurrency} parseFn={parseCurrency}
        inputSize={9}
      />
      <Slider
        id="taxa" label="TAXA DE JUROS"
        min={0.1} max={15} step={0.1}
        bind:value={rate}
        suffix="% ao mês" formatFn={formatPercent} parseFn={parseRate}
        inputSize={5} inputMode="decimal"
      />
      <Slider
        id="prazo" label="PRAZO"
        min={1} max={360} step={1}
        bind:value={term}
        suffix="meses" formatFn={(v) => `${v} ${v === 1 ? "mês" : "meses"}`} parseFn={parseTerm}
        inputSize={4}
      />

      <div class="taxa-extras">
        <div class="periodo-toggle">
          <button class="periodo-btn" class:active={period === "mensal"} onclick={() => period = "mensal"}>AO MÊS</button>
          <button class="periodo-btn" class:active={period === "anual"} onclick={() => period = "anual"}>AO ANO</button>
        </div>
        <div class="taxa-conversao">
          <span class="taxa-equiv">{rateConversion}</span>
        </div>
        <Explanation key="taxa" />
      </div>

      <div class="sistema-selector">
        <span class="sistema-label">SISTEMA</span>
        <div class="sistema-buttons">
          {#each SYSTEMS as s}
            <button class="sistema-btn" class:active={system === s.value} onclick={() => system = s.value}>{s.label}</button>
          {/each}
        </div>
      </div>
      <Explanation key={system} />
    </section>

    <section class="resultado-section">
      <Summary {result} />
      <Explanation key="amortizacao" />
      <AmortizationTable {result} />
    </section>

    <section class="comparativo-section">
      <h2 class="section-title">COMPARATIVO</h2>
      <Comparison results={allResults} />
    </section>

    <section class="dicas-section">
      <Explanation key="cet" />
      <Explanation key="armadilhas" />
    </section>

    <div class="share-section">
      <button id="share-btn" onclick={share}>{shareCopied ? "COPIADO!" : "COMPARTILHAR"}</button>
      {#if shareVisible}
        <input type="text" id="share-url" value={shareUrl} readonly />
      {/if}
    </div>
  </div>
{:else}
  <section class="glossario-section">
    <Glossary />
  </section>
{/if}
