import { SimulationInput, Installment, SimulationResult } from "./types";
import { calculatePrice } from "./price";
import { calculateSAC } from "./sac";

export function calculateSAM(input: SimulationInput): SimulationResult {
  const price = calculatePrice(input);
  const sac = calculateSAC(input);

  const installments: Installment[] = [];

  for (let n = 0; n < input.term; n++) {
    const pp = price.installments[n];
    const ps = sac.installments[n];

    installments.push({
      number: n + 1,
      payment: (pp.payment + ps.payment) / 2,
      interest: (pp.interest + ps.interest) / 2,
      amortization: (pp.amortization + ps.amortization) / 2,
      remainingBalance: (pp.remainingBalance + ps.remainingBalance) / 2,
    });
  }

  const totalPaid = installments.reduce((s, p) => s + p.payment, 0);
  const totalInterest = installments.reduce((s, p) => s + p.interest, 0);

  return {
    system: "sam",
    name: "SAM",
    installments,
    totalPaid,
    totalInterest,
    firstPayment: installments[0].payment,
    lastPayment: installments[installments.length - 1].payment,
  };
}
