import { formatCurrency, formatPercent } from "../utils/format";

interface SliderConfig {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  format: (v: number) => string;
  rawValue: (v: number) => string;
  parseRaw: (s: string) => number;
  inputSize: number;
  suffix?: string;
}

export const SLIDER_CONFIGS: Record<string, SliderConfig> = {
  valor: {
    id: "valor",
    label: "VALOR DO EMPRÉSTIMO",
    min: 1000,
    max: 1000000,
    step: 1000,
    value: 50000,
    format: formatCurrency,
    rawValue: (v) => String(v),
    parseRaw: (s) => {
      const n = Number(s.replace(/[^\d]/g, ""));
      return isNaN(n) ? 0 : n;
    },
    inputSize: 9,
    suffix: "R$",
  },
  taxa: {
    id: "taxa",
    label: "TAXA DE JUROS",
    min: 0.1,
    max: 15,
    step: 0.1,
    value: 1.5,
    format: (v) => formatPercent(v),
    rawValue: (v) => v.toFixed(2).replace(".", ","),
    parseRaw: (s) => {
      const n = Number(s.replace(",", "."));
      return isNaN(n) ? 0 : n;
    },
    inputSize: 5,
    suffix: "% ao mês",
  },
  prazo: {
    id: "prazo",
    label: "PRAZO",
    min: 1,
    max: 360,
    step: 1,
    value: 24,
    format: (v) => `${v} ${v === 1 ? "mês" : "meses"}`,
    rawValue: (v) => String(v),
    parseRaw: (s) => {
      const n = Math.round(Number(s.replace(/[^\d]/g, "")));
      return isNaN(n) ? 0 : n;
    },
    inputSize: 4,
    suffix: "meses",
  },
};

export function renderSlider(config: SliderConfig): string {
  return `
    <div class="slider-group">
      <div class="slider-header">
        <label for="${config.id}">${config.label}</label>
        <div class="slider-value" id="${config.id}-display">
          ${config.suffix === "R$" ? `<span class="slider-prefix">R$</span>` : ""}
          <input
            type="text"
            inputmode="${config.step % 1 === 0 ? "numeric" : "decimal"}"
            class="slider-input"
            id="${config.id}-input"
            value="${config.rawValue(config.value)}"
            size="${config.inputSize}"
          />${config.suffix && config.suffix !== "R$" ? `<span class="slider-suffix">${config.suffix}</span>` : ""}
        </div>
      </div>
      <input
        type="range"
        id="${config.id}"
        min="${config.min}"
        max="${config.max}"
        step="${config.step}"
        value="${config.value}"
      />
      <div class="slider-range">
        <span>${config.format(config.min)}</span>
        <span>${config.format(config.max)}</span>
      </div>
    </div>
  `;
}

export function updateSliderDisplay(id: string, value: number): void {
  const config = SLIDER_CONFIGS[id];
  if (!config) return;
  const input = document.getElementById(`${id}-input`) as HTMLInputElement | null;
  if (input) {
    input.value = config.rawValue(value);
  }
}

export function clampValue(id: string, value: number): number {
  const config = SLIDER_CONFIGS[id];
  if (!config) return value;
  return Math.min(config.max, Math.max(config.min, value));
}

export function renderAllSliders(): string {
  return Object.values(SLIDER_CONFIGS).map(renderSlider).join("");
}
