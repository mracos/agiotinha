<script lang="ts">
  import type { SimulationResult } from "../calculators/types";
  import { formatCurrency } from "../utils/format";

  let { result }: { result: SimulationResult } = $props();
</script>

<div class="resumo">
  <h3>{result.name}</h3>
  <div class="resumo-grid">
    <div class="resumo-item">
      <span class="resumo-label">PRIMEIRA PARCELA</span>
      <span class="resumo-value">{formatCurrency(result.firstPayment)}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">ÚLTIMA PARCELA</span>
      <span class="resumo-value">{formatCurrency(result.lastPayment)}</span>
    </div>
    <div class="resumo-item">
      <span class="resumo-label">TOTAL PAGO</span>
      <span class="resumo-value">{formatCurrency(result.totalPaid)}</span>
    </div>
    <div class="resumo-item highlight">
      <span class="resumo-label">TOTAL DE JUROS</span>
      <span class="resumo-value">{formatCurrency(result.totalInterest)}</span>
    </div>
  </div>
</div>
