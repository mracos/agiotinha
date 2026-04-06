import type { System } from "../calculators/types";

export function maxPrincipal(cap: number, monthlyRate: number, term: number, system: System): number {
  if (cap <= 0 || term <= 0) return 0;
  const r = monthlyRate / 100;

  switch (system) {
    case "price": {
      if (r === 0) return cap * term;
      const coeff = (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      return cap / coeff;
    }
    case "sac":
    case "simples": {
      const factor = 1 / term + r;
      return factor > 0 ? cap / factor : 0;
    }
    case "sam": {
      if (r === 0) return cap * term;
      const coeff = (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      const sacFactor = 1 / term + r;
      return (2 * cap) / (coeff + sacFactor);
    }
  }
}

export function minTerm(cap: number, monthlyRate: number, principal: number, system: System): number {
  if (cap <= 0 || principal <= 0) return 360;

  for (let n = 1; n <= 360; n++) {
    const payment = highestPayment(principal, monthlyRate / 100, n, system);
    if (payment <= cap) return n;
  }
  return 360;
}

export function maxRate(cap: number, principal: number, term: number, system: System): number {
  if (cap <= 0 || principal <= 0 || term <= 0) return 0.1;

  for (let rate = 150; rate >= 1; rate--) {
    const r = rate / 1000;
    const payment = highestPayment(principal, r, term, system);
    if (payment <= cap) return rate / 10;
  }
  return 0.1;
}

function highestPayment(principal: number, r: number, term: number, system: System): number {
  switch (system) {
    case "price": {
      if (r === 0) return principal / term;
      const coeff = (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      return principal * coeff;
    }
    case "sac":
    case "simples":
      return principal / term + principal * r;
    case "sam": {
      const pricePayment = r === 0
        ? principal / term
        : principal * (r * Math.pow(1 + r, term)) / (Math.pow(1 + r, term) - 1);
      const sacFirst = principal / term + principal * r;
      return (pricePayment + sacFirst) / 2;
    }
  }
}
