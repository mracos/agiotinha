import { SimulationResult } from "../calculators/types";
import { formatCurrency } from "../utils/format";

const PREVIEW_ROWS = 5;

export function renderSummary(result: SimulationResult): string {
  return `
    <div class="resumo">
      <h3>${result.name}</h3>
      <div class="resumo-grid">
        <div class="resumo-item">
          <span class="resumo-label">PRIMEIRA PARCELA</span>
          <span class="resumo-value">${formatCurrency(result.firstPayment)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-label">ÚLTIMA PARCELA</span>
          <span class="resumo-value">${formatCurrency(result.lastPayment)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-label">TOTAL PAGO</span>
          <span class="resumo-value">${formatCurrency(result.totalPaid)}</span>
        </div>
        <div class="resumo-item highlight">
          <span class="resumo-label">TOTAL DE JUROS</span>
          <span class="resumo-value">${formatCurrency(result.totalInterest)}</span>
        </div>
      </div>
    </div>
  `;
}

function renderRow(p: SimulationResult["installments"][0], hidden: boolean): string {
  return `
    <tr${hidden ? ' class="tabela-hidden"' : ""}>
      <td class="cell-num">${p.number}</td>
      <td class="cell-money">${formatCurrency(p.payment)}</td>
      <td class="cell-money">${formatCurrency(p.interest)}</td>
      <td class="cell-money">${formatCurrency(p.amortization)}</td>
      <td class="cell-money">${formatCurrency(p.remainingBalance)}</td>
    </tr>
  `;
}

export function renderTable(result: SimulationResult): string {
  const total = result.installments.length;
  const needsCollapse = total > PREVIEW_ROWS + 2;

  const rows = result.installments
    .map((p, i) => renderRow(p, needsCollapse && i >= PREVIEW_ROWS))
    .join("");

  const toggleBtns = needsCollapse
    ? `<button class="tabela-expand" id="tabela-expand">
        VER TODAS AS ${total} PARCELAS
      </button>
      <button class="tabela-collapse" id="tabela-collapse">
        MOSTRAR MENOS
      </button>`
    : "";

  return `
    <div class="tabela-wrapper" id="tabela-wrapper">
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
          ${rows}
        </tbody>
      </table>
      ${toggleBtns}
    </div>
  `;
}

export function setupTableExpand(): void {
  const wrapper = document.getElementById("tabela-wrapper");
  if (!wrapper) return;

  const expandBtn = document.getElementById("tabela-expand");
  const collapseBtn = document.getElementById("tabela-collapse");

  expandBtn?.addEventListener("click", () => {
    wrapper.classList.add("tabela-expanded");
  });

  collapseBtn?.addEventListener("click", () => {
    wrapper.classList.remove("tabela-expanded");
    wrapper.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
