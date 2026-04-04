import { SimulationInput, Installment, SimulationResult } from "./types";

export function calculatePrice(input: SimulationInput): SimulationResult {
  const { principal, monthlyRate, term } = input;
  const i = monthlyRate / 100;

  const coeficiente = i === 0
    ? 1 / term
    : (i * Math.pow(1 + i, term)) / (Math.pow(1 + i, term) - 1);

  const paymentValue = principal * coeficiente;
  const installments: Installment[] = [];
  let balance = principal;

  for (let n = 1; n <= term; n++) {
    const interest = balance * i;
    const amortization = paymentValue - interest;
    balance = balance - amortization;

    installments.push({
      number: n,
      payment: paymentValue,
      interest,
      amortization,
      remainingBalance: Math.max(balance, 0),
    });
  }

  const totalPaid = installments.reduce((s, p) => s + p.payment, 0);
  const totalInterest = installments.reduce((s, p) => s + p.interest, 0);

  return {
    system: "price",
    name: "Tabela Price",
    installments,
    totalPaid,
    totalInterest,
    firstPayment: installments[0].payment,
    lastPayment: installments[installments.length - 1].payment,
  };
}
