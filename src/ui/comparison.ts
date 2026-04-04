import { SimulationInput, SimulationResult } from "../calculators/types";
import { calculatePrice } from "../calculators/price";
import { calculateSAC } from "../calculators/sac";
import { calculateSimple } from "../calculators/simples";
import { calculateSAM } from "../calculators/sam";
import { formatCurrency } from "../utils/format";

export function calculateAll(input: SimulationInput): SimulationResult[] {
  return [
    calculatePrice(input),
    calculateSAC(input),
    calculateSimple(input),
    calculateSAM(input),
  ];
}

export function renderComparison(results: SimulationResult[]): string {
  const lowestInterest = Math.min(...results.map((r) => r.totalInterest));
  const highestInterest = Math.max(...results.map((r) => r.totalInterest));
  const savings = highestInterest - lowestInterest;

  const cards = results
    .map((r) => {
      const isBest = r.totalInterest === lowestInterest;
      return `
      <div class="comp-card ${isBest ? "comp-melhor" : ""}">
        ${isBest ? '<span class="comp-badge">MENOR CUSTO</span>' : ""}
        <h3>${r.name}</h3>
        <div class="comp-row">
          <span>Primeira parcela</span>
          <span>${formatCurrency(r.firstPayment)}</span>
        </div>
        <div class="comp-row">
          <span>Última parcela</span>
          <span>${formatCurrency(r.lastPayment)}</span>
        </div>
        <div class="comp-row">
          <span>Total pago</span>
          <span>${formatCurrency(r.totalPaid)}</span>
        </div>
        <div class="comp-row comp-juros">
          <span>Total de juros</span>
          <span>${formatCurrency(r.totalInterest)}</span>
        </div>
      </div>
    `;
    })
    .join("");

  return `
    <div class="comp-economia">
      A diferença entre o sistema mais caro e o mais barato é de
      <strong>${formatCurrency(savings)}</strong> em juros.
    </div>
    <div class="comp-grid">
      ${cards}
    </div>
  `;
}
