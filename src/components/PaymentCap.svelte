<script lang="ts">
  import Slider from "./Slider.svelte";
  import { formatCurrency } from "../utils/format";

  interface Props {
    enabled: boolean;
    value: number;
    warning?: string;
  }

  let {
    enabled = $bindable(),
    value = $bindable(),
    warning = "",
  }: Props = $props();

  function parseCurrency(s: string): number {
    const n = Number(s.replace(/[^\d]/g, ""));
    return isNaN(n) ? 0 : n;
  }
</script>

<div class="payment-cap">
  <label class="cap-toggle">
    <span>LIMITAR PARCELA</span>
    <input type="checkbox" bind:checked={enabled} />
    <span class="toggle-track"><span class="toggle-thumb"></span></span>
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
    {#if warning}
      <p class="cap-warning">{warning}</p>
    {/if}
  {/if}
</div>
