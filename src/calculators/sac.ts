import { SimulationInput, Installment, SimulationResult } from "./types";

export function calculateSAC(input: SimulationInput): SimulationResult {
  const { principal, monthlyRate, term } = input;
  const i = monthlyRate / 100;
  const fixedAmortization = principal / term;

  const installments: Installment[] = [];
  let balance = principal;

  for (let n = 1; n <= term; n++) {
    const interest = balance * i;
    const payment = fixedAmortization + interest;
    balance = balance - fixedAmortization;

    installments.push({
      number: n,
      payment,
      interest,
      amortization: fixedAmortization,
      remainingBalance: Math.max(balance, 0),
    });
  }

  const totalPaid = installments.reduce((s, p) => s + p.payment, 0);
  const totalInterest = installments.reduce((s, p) => s + p.interest, 0);

  return {
    system: "sac",
    name: "SAC",
    installments,
    totalPaid,
    totalInterest,
    firstPayment: installments[0].payment,
    lastPayment: installments[installments.length - 1].payment,
  };
}
