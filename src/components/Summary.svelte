<script lang="ts">
  import type { SimulationResult } from "../calculators/types";
  import { formatCurrency } from "../utils/format";
  import Term from "./Term.svelte";

  let { result }: { result: SimulationResult } = $props();
</script>

<div class="resumo">
  <div class="resumo-grid">
    <div class="resumo-item">
      <span class="resumo-label">PRIMEIRA <Term key="parcela" label="PARCELA" /></span>
      <span class="resumo-value">{formatCurrency(result.firstPayment)}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">ÚLTIMA <Term key="parcela" label="PARCELA" /></span>
      <span class="resumo-value">{formatCurrency(result.lastPayment)}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">TOTAL PAGO</span>
      <span class="resumo-value">{formatCurrency(result.totalPaid)}</span>
    </div>
    <div class="resumo-item highlight">
      <span class="resumo-label">TOTAL DE <Term key="juros_compostos" label="JUROS" /></span>
      <span class="resumo-value">{formatCurrency(result.totalInterest)}</span>
    </div>
  </div>
</div>
