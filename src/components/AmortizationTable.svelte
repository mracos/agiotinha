<script lang="ts">
  import type { SimulationResult } from "../calculators/types";
  import { formatCurrency } from "../utils/format";
  import Term from "./Term.svelte";

  const PREVIEW_ROWS = 5;

  let { result }: { result: SimulationResult } = $props();
  let expanded = $state(false);

  let needsCollapse = $derived(result.installments.length > PREVIEW_ROWS + 2);
  let visibleRows = $derived(
    needsCollapse && !expanded
      ? result.installments.slice(0, PREVIEW_ROWS)
      : result.installments
  );
</script>

<div class="tabela-wrapper">
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th><Term key="parcela" label="PARCELA" /></th>
        <th><Term key="juros_compostos" label="JUROS" /></th>
        <th><Term key="amortizacao" label="AMORTIZAÇÃO" /></th>
        <th><Term key="saldo_devedor" label="SALDO DEVEDOR" /></th>
      </tr>
    </thead>
    <tbody>
      {#each visibleRows as p}
        <tr>
          <td class="cell-num">{p.number}</td>
          <td class="cell-money">{formatCurrency(p.payment)}</td>
          <td class="cell-money">{formatCurrency(p.interest)}</td>
          <td class="cell-money">{formatCurrency(p.amortization)}</td>
          <td class="cell-money">{formatCurrency(p.remainingBalance)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  {#if needsCollapse && !expanded}
    <button class="tabela-expand" onclick={() => expanded = true}>
      VER TODAS AS {result.installments.length} PARCELAS
    </button>
  {/if}
  {#if needsCollapse && expanded}
    <button class="tabela-collapse tabela-collapse-visible" onclick={() => expanded = false}>
      MOSTRAR MENOS
    </button>
  {/if}
</div>
