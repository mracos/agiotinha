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
  import Term from "./components/Term.svelte";
  import PaymentCap from "./components/PaymentCap.svelte";
  import { maxPrincipal, minTerm, maxRate } from "./utils/inverse";

  type Period = "mensal" | "anual";

  const SYSTEMS: { value: System; label: string }[] = [
    { value: "price", label: "PRICE" },
    { value: "sac", label: "SAC" },
    { value: "simples", label: "SIMPLES" },
    { value: "sam", label: "SAM" },
  ];

  const CALCULATORS = { price: calculatePrice, sac: calculateSAC, simples: calculateSimple, sam: calculateSAM } as const;

  // State
  let principal = $state(50000);
  let rate = $state(1.5);
  let term = $state(24);
  let system: System = $state("price");
  let period: Period = $state("mensal");
  let capEnabled = $state(false);
  let capValue = $state(5000);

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

  // Cap constraints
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

  let capWarning = $derived.by(() => {
    if (!capEnabled) return "";
    if (principalMax <= 1000) return "Limite muito baixo para os valores mínimos";
    return "";
  });

  $effect(() => {
    if (capEnabled) {
      if (principal > principalMax) principal = principalMax;
      if (rate > rateMax) rate = rateMax;
      if (term < termMin) term = termMin;
    }
  });

  // URL state
  function updateUrl() {
    const params = new URLSearchParams();
    params.set("valor", String(principal));
    params.set("taxa", String(rate));
    params.set("prazo", String(term));
    params.set("sistema", system);
    params.set("periodo", period);
    if (capEnabled) params.set("parcela", String(capValue));
    window.history.replaceState(null, "", `${window.location.pathname}?${params}`);
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("valor")) principal = Number(params.get("valor")) || 50000;
    if (params.get("taxa")) rate = Number(params.get("taxa")) || 1.5;
    if (params.get("prazo")) term = Number(params.get("prazo")) || 24;
    if (params.get("sistema")) system = (params.get("sistema") as System) || "price";
    if (params.get("periodo")) period = (params.get("periodo") as Period) || "mensal";
    if (params.get("parcela")) {
      capEnabled = true;
      capValue = Number(params.get("parcela")) || 5000;
    }
  }

  readUrl();

  $effect(() => {
    principal; rate; term; system; period; capEnabled; capValue;
    updateUrl();
  });

  // Share
  let shareUrl = $state("");
  let shareVisible = $state(false);
  let shareCopied = $state(false);

  function share() {
    const params = new URLSearchParams();
    params.set("valor", String(principal));
    params.set("taxa", String(rate));
    params.set("prazo", String(term));
    params.set("sistema", system);
    params.set("periodo", period);
    if (capEnabled) params.set("parcela", String(capValue));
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

<div class="split-pane">
  <div class="pane-inputs">
    <section class="inputs-section">
      <Slider
        id="valor" label="VALOR DO EMPRÉSTIMO"
        min={1000} max={principalMax} step={1000}
        bind:value={principal}
        prefix="R$" formatFn={formatCurrency} parseFn={parseCurrency}
        inputSize={9}
      />
      <Slider
        id="taxa" label="TAXA DE JUROS"
        min={0.1} max={rateMax} step={0.1}
        bind:value={rate}
        suffix="% ao mês" formatFn={formatPercent} parseFn={parseRate}
        inputSize={5} inputMode="decimal"
      />
      <Slider
        id="prazo" label="PRAZO"
        min={termMin} max={360} step={1}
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
      </div>

      <PaymentCap bind:enabled={capEnabled} bind:value={capValue} warning={capWarning} />
    </section>
  </div>

  <div class="pane-results">
    <section class="resultado-section">
      <div class="sistema-tabs">
        {#each SYSTEMS as s}
          <button class="sistema-tab" class:active={system === s.value} onclick={() => system = s.value}>{s.label}</button>
        {/each}
      </div>
      <Summary {result} />
      <AmortizationTable {result} />
    </section>

    <section class="comparativo-section">
      <h2 class="section-title">COMPARATIVO</h2>
      <Comparison results={allResults} />
    </section>

    <section class="dicas-section">
      <p><Term key="cet" label="O que é o CET?" /></p>
      <p><Term key="armadilhas" label="Armadilhas comuns" /></p>
    </section>

    <div class="share-section">
      <button id="share-btn" onclick={share}>{shareCopied ? "COPIADO!" : "COMPARTILHAR"}</button>
      {#if shareVisible}
        <input type="text" id="share-url" value={shareUrl} readonly />
      {/if}
    </div>
  </div>
</div>
