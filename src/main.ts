import { System, SimulationInput } from "./calculators/types";
import { calculatePrice } from "./calculators/price";
import { calculateSAC } from "./calculators/sac";
import { calculateSimple } from "./calculators/simples";
import { calculateSAM } from "./calculators/sam";
import { renderAllSliders, updateSliderDisplay, clampValue, SLIDER_CONFIGS } from "./ui/sliders";
import { renderSummary, renderTable } from "./ui/table";
import { calculateAll, renderComparison } from "./ui/comparison";
import { renderGlossary } from "./ui/glossary";
import { renderExplanation } from "./ui/didactic";
import { setupDidacticToggles } from "./ui/didactic";
import { readUrl, writeUrl, getShareUrl, UrlState } from "./utils/url";

type Tab = "simulador" | "comparativo" | "glossario";

const CALCULATORS = {
  price: calculatePrice,
  sac: calculateSAC,
  simples: calculateSimple,
  sam: calculateSAM,
} as const;

let state: UrlState;

function getInput(): SimulationInput {
  let monthlyRate = state.rate;
  if (state.period === "anual") {
    monthlyRate = (Math.pow(1 + state.rate / 100, 1 / 12) - 1) * 100;
  }
  return {
    principal: state.principal,
    monthlyRate,
    term: state.term,
  };
}

function renderTaxaConversao(): string {
  if (state.period === "mensal") {
    const anual = (Math.pow(1 + state.rate / 100, 12) - 1) * 100;
    return `<span class="taxa-equiv">= ${anual.toFixed(2)}% ao ano</span>`;
  }
  const mensal = (Math.pow(1 + state.rate / 100, 1 / 12) - 1) * 100;
  return `<span class="taxa-equiv">= ${mensal.toFixed(2)}% ao mês</span>`;
}

function renderSistemaSelector(): string {
  const sistemas: { value: System; label: string }[] = [
    { value: "price", label: "PRICE" },
    { value: "sac", label: "SAC" },
    { value: "simples", label: "SIMPLES" },
    { value: "sam", label: "SAM" },
  ];

  return `
    <div class="sistema-selector">
      <span class="sistema-label">SISTEMA</span>
      <div class="sistema-buttons">
        ${sistemas
          .map(
            (s) =>
              `<button class="sistema-btn ${state.system === s.value ? "active" : ""}" data-sistema="${s.value}">${s.label}</button>`
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderPeriodoToggle(): string {
  return `
    <div class="periodo-toggle">
      <button class="periodo-btn ${state.period === "mensal" ? "active" : ""}" data-periodo="mensal">AO MÊS</button>
      <button class="periodo-btn ${state.period === "anual" ? "active" : ""}" data-periodo="anual">AO ANO</button>
    </div>
  `;
}

function renderSimulador(): void {
  const content = document.getElementById("tab-content")!;
  const input = getInput();
  const calculate = CALCULATORS[state.system];
  const result = calculate(input);

  content.innerHTML = `
    <section class="inputs-section">
      <div class="sliders">
        ${renderAllSliders()}
      </div>
      <div class="taxa-extras">
        ${renderPeriodoToggle()}
        <div class="taxa-conversao" id="taxa-conversao">${renderTaxaConversao()}</div>
        ${renderExplanation("taxa")}
      </div>
      ${renderSistemaSelector()}
      ${renderExplanation(state.system)}
    </section>

    <section class="resultado-section">
      ${renderSummary(result)}
      ${renderExplanation("amortizacao")}
      ${renderTable(result)}
    </section>

    <section class="dicas-section">
      ${renderExplanation("cet")}
      ${renderExplanation("armadilhas")}
    </section>

    <div class="share-section">
      <button id="share-btn">COMPARTILHAR</button>
      <input type="text" id="share-url" readonly hidden />
    </div>
  `;

  syncSliders();
  setupEventListeners();
  setupDidacticToggles();
}

function renderComparativoTab(): void {
  const content = document.getElementById("tab-content")!;
  const input = getInput();
  const results = calculateAll(input);

  content.innerHTML = `
    <section class="inputs-section">
      <div class="sliders">
        ${renderAllSliders()}
      </div>
      <div class="taxa-extras">
        ${renderPeriodoToggle()}
        <div class="taxa-conversao" id="taxa-conversao">${renderTaxaConversao()}</div>
      </div>
    </section>

    <section class="comparativo-section">
      ${renderComparison(results)}
    </section>
  `;

  syncSliders();
  setupEventListeners();
}

function renderGlossarioTab(): void {
  const content = document.getElementById("tab-content")!;
  content.innerHTML = `
    <section class="glossario-section">
      ${renderGlossary()}
    </section>
  `;
}

function syncSliders(): void {
  const valorSlider = document.getElementById("valor") as HTMLInputElement | null;
  const taxaSlider = document.getElementById("taxa") as HTMLInputElement | null;
  const prazoSlider = document.getElementById("prazo") as HTMLInputElement | null;

  if (valorSlider) valorSlider.value = String(state.principal);
  if (taxaSlider) taxaSlider.value = String(state.rate);
  if (prazoSlider) prazoSlider.value = String(state.term);

  updateSliderDisplay("valor", state.principal);
  updateSliderDisplay("taxa", state.rate);
  updateSliderDisplay("prazo", state.term);
}

function setupEventListeners(): void {
  // Sliders
  const sliderMapping: Record<string, keyof Pick<UrlState, "principal" | "rate" | "term">> = {
    valor: "principal",
    taxa: "rate",
    prazo: "term",
  };

  ["valor", "taxa", "prazo"].forEach((id) => {
    const slider = document.getElementById(id) as HTMLInputElement | null;
    if (!slider) return;
    slider.addEventListener("input", () => {
      const value = Number(slider.value);
      state[sliderMapping[id]] = value;
      updateSliderDisplay(id, value);

      if (id === "taxa") {
        const conv = document.getElementById("taxa-conversao");
        if (conv) conv.innerHTML = renderTaxaConversao();
      }

      recalculate();
      writeUrl(state);
    });
  });

  // Number inputs (bi-directional sync with sliders)
  ["valor", "taxa", "prazo"].forEach((id) => {
    const numInput = document.getElementById(`${id}-input`) as HTMLInputElement | null;
    const slider = document.getElementById(id) as HTMLInputElement | null;
    if (!numInput || !slider) return;

    const config = SLIDER_CONFIGS[id];

    const commitValue = () => {
      const parsed = config.parseRaw(numInput.value);
      const clamped = clampValue(id, parsed);
      state[sliderMapping[id]] = clamped;
      slider.value = String(clamped);
      updateSliderDisplay(id, clamped);

      if (id === "taxa") {
        const conv = document.getElementById("taxa-conversao");
        if (conv) conv.innerHTML = renderTaxaConversao();
      }

      recalculate();
      writeUrl(state);
    };

    numInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commitValue();
        numInput.blur();
      }
    });

    numInput.addEventListener("blur", commitValue);
  });

  // Sistema buttons
  document.querySelectorAll(".sistema-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.system = (btn as HTMLButtonElement).dataset.sistema as System;
      render();
      writeUrl(state);
    });
  });

  // Periodo toggle
  document.querySelectorAll(".periodo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.period = (btn as HTMLButtonElement).dataset.periodo as UrlState["period"];
      render();
      writeUrl(state);
    });
  });

  // Share
  const shareBtn = document.getElementById("share-btn");
  const shareUrl = document.getElementById("share-url") as HTMLInputElement | null;
  if (shareBtn && shareUrl) {
    shareBtn.addEventListener("click", () => {
      const url = getShareUrl(state);
      shareUrl.value = url;
      shareUrl.hidden = false;
      shareUrl.select();
      navigator.clipboard.writeText(url);
      shareBtn.textContent = "COPIADO!";
      setTimeout(() => {
        shareBtn.textContent = "COMPARTILHAR";
      }, 2000);
    });
  }
}

function recalculate(): void {
  if (state.tab === "simulador") {
    const input = getInput();
    const calculate = CALCULATORS[state.system];
    const result = calculate(input);

    const resumoEl = document.querySelector(".resumo");
    if (resumoEl) resumoEl.outerHTML = renderSummary(result);

    const tabelaEl = document.querySelector(".tabela-wrapper");
    if (tabelaEl) tabelaEl.outerHTML = renderTable(result);
  } else if (state.tab === "comparativo") {
    const input = getInput();
    const results = calculateAll(input);

    const compGrid = document.querySelector(".comparativo-section");
    if (compGrid) compGrid.innerHTML = renderComparison(results);
  }
}

function render(): void {
  // Update tab buttons
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle(
      "active",
      (btn as HTMLButtonElement).dataset.tab === state.tab
    );
  });

  switch (state.tab) {
    case "simulador":
      renderSimulador();
      break;
    case "comparativo":
      renderComparativoTab();
      break;
    case "glossario":
      renderGlossarioTab();
      break;
  }
}

function init(): void {
  state = readUrl();

  // Update slider configs with URL state
  SLIDER_CONFIGS.valor.value = state.principal;
  SLIDER_CONFIGS.taxa.value = state.rate;
  SLIDER_CONFIGS.prazo.value = state.term;

  // Tab navigation
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = (btn as HTMLButtonElement).dataset.tab as Tab;
      render();
      writeUrl(state);
    });
  });

  render();
}

init();
