<script lang="ts">
  interface Props {
    id: string;
    label: string;
    min: number;
    max: number;
    step: number;
    value: number;
    prefix?: string;
    suffix?: string;
    formatFn: (v: number) => string;
    parseFn: (s: string) => number;
    inputSize?: number;
    inputMode?: "numeric" | "decimal" | "text";
  }

  let {
    id,
    label,
    min,
    max,
    step,
    value = $bindable(),
    prefix = "",
    suffix = "",
    formatFn,
    parseFn,
    inputSize = 8,
    inputMode = "numeric",
  }: Props = $props();

  let rawValue = $state(formatRaw(value));

  function formatRaw(v: number): string {
    if (id === "taxa") return v.toFixed(2).replace(".", ",");
    return String(v);
  }

  function clamp(v: number): number {
    return Math.min(max, Math.max(min, v));
  }

  function onSliderInput(e: Event) {
    const v = Number((e.target as HTMLInputElement).value);
    value = v;
    rawValue = formatRaw(v);
  }

  function commitInput() {
    const parsed = parseFn(rawValue);
    const clamped = clamp(parsed);
    value = clamped;
    rawValue = formatRaw(clamped);
  }

  function onInputKeydown(e: KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      commitInput();
      (e.target as HTMLInputElement).blur();
    }
  }

  $effect(() => {
    rawValue = formatRaw(value);
  });
</script>

<div class="slider-group">
  <div class="slider-header">
    <label for={id}>{label}</label>
    <div class="slider-value">
      {#if prefix}<span class="slider-prefix">{prefix}</span>{/if}
      <input
        type="text"
        inputmode={inputMode}
        class="slider-input"
        id="{id}-input"
        bind:value={rawValue}
        size={inputSize}
        onblur={commitInput}
        onkeydown={onInputKeydown}
      />
      {#if suffix}<span class="slider-suffix">{suffix}</span>{/if}
    </div>
  </div>
  <input
    type="range"
    {id}
    {min}
    {max}
    {step}
    value={value}
    oninput={onSliderInput}
  />
  <div class="slider-range">
    <span>{formatFn(min)}</span>
    <span>{formatFn(max)}</span>
  </div>
</div>
