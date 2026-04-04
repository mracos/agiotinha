export type System = "price" | "sac" | "simples" | "sam";

export interface Installment {
  number: number;
  payment: number;
  interest: number;
  amortization: number;
  remainingBalance: number;
}

export interface SimulationResult {
  system: System;
  name: string;
  installments: Installment[];
  totalPaid: number;
  totalInterest: number;
  firstPayment: number;
  lastPayment: number;
}

export interface SimulationInput {
  principal: number;
  monthlyRate: number;
  term: number;
}
