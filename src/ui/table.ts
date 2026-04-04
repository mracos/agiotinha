import { SimulationResult } from "../calculators/types";
import { formatCurrency } from "../utils/format";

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

export function renderTable(result: SimulationResult): string {
  const rows = result.installments
    .map(
      (p) => `
    <tr>
      <td class="cell-num">${p.number}</td>
      <td class="cell-money">${formatCurrency(p.payment)}</td>
      <td class="cell-money">${formatCurrency(p.interest)}</td>
      <td class="cell-money">${formatCurrency(p.amortization)}</td>
      <td class="cell-money">${formatCurrency(p.remainingBalance)}</td>
    </tr>
  `
    )
    .join("");

  return `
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
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}
