import { describe, it, expect } from "vitest";
import { calculateSAC } from "../sac";
import { calculatePrice } from "../price";

describe("calculateSAC", () => {
  it("has constant amortization across all installments", () => {
    const result = calculateSAC({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    const expectedAmortization = 50000 / 24;
    for (const inst of result.installments) {
      expect(inst.amortization).toBeCloseTo(expectedAmortization, 2);
    }
  });

  it("has decreasing payments", () => {
    const result = calculateSAC({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    for (let i = 1; i < result.installments.length; i++) {
      expect(result.installments[i].payment).toBeLessThan(
        result.installments[i - 1].payment
      );
    }
  });

  it("first payment is the highest, last is the lowest", () => {
    const result = calculateSAC({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    expect(result.firstPayment).toBeGreaterThan(result.lastPayment);

    // First payment: amortization + interest on full principal
    // 50000/24 + 50000*0.015 = 2083.33 + 750 = 2833.33
    expect(result.firstPayment).toBeCloseTo(2833.33, 0);
  });

  it("ends with zero remaining balance", () => {
    const result = calculateSAC({
      principal: 10000,
      monthlyRate: 2,
      term: 12,
    });

    const lastInstallment = result.installments[result.installments.length - 1];
    expect(lastInstallment.remainingBalance).toBeCloseTo(0, 2);
  });

  it("total interest is less than Price for same inputs", () => {
    const input = { principal: 50000, monthlyRate: 1.5, term: 24 };
    const sac = calculateSAC(input);
    const price = calculatePrice(input);

    expect(sac.totalInterest).toBeLessThan(price.totalInterest);
  });
});
