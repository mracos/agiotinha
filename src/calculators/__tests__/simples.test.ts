import { describe, it, expect } from "vitest";
import { calculateSimple } from "../simples";
import { calculatePrice } from "../price";
import { calculateSAC } from "../sac";

describe("calculateSimple", () => {
  it("charges interest on original principal every month", () => {
    const result = calculateSimple({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    const expectedInterest = 50000 * 0.015;
    for (const inst of result.installments) {
      expect(inst.interest).toBeCloseTo(expectedInterest, 2);
    }
  });

  it("has equal payments throughout", () => {
    const result = calculateSimple({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    for (const inst of result.installments) {
      expect(inst.payment).toBeCloseTo(result.firstPayment, 2);
    }
  });

  it("ends with zero remaining balance", () => {
    const result = calculateSimple({
      principal: 10000,
      monthlyRate: 2,
      term: 12,
    });

    const lastInstallment = result.installments[result.installments.length - 1];
    expect(lastInstallment.remainingBalance).toBeCloseTo(0, 2);
  });

  it("total interest is higher than Price and SAC for same inputs", () => {
    const input = { principal: 50000, monthlyRate: 1.5, term: 24 };
    const simple = calculateSimple(input);
    const price = calculatePrice(input);
    const sac = calculateSAC(input);

    expect(simple.totalInterest).toBeGreaterThan(price.totalInterest);
    expect(simple.totalInterest).toBeGreaterThan(sac.totalInterest);
  });

  it("total interest = principal * rate * term (simple interest formula)", () => {
    const result = calculateSimple({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    expect(result.totalInterest).toBeCloseTo(50000 * 0.015 * 24, 2);
  });
});
