<script lang="ts">
  import type { SimulationResult } from "../calculators/types";
  import { formatCurrency } from "../utils/format";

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
        <th>PARCELA</th>
        <th>JUROS</th>
        <th>AMORTIZAÇÃO</th>
        <th>SALDO DEVEDOR</th>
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
