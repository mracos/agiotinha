import { describe, it, expect } from "vitest";
import { calculatePrice } from "../price";

describe("calculatePrice", () => {
  it("calculates fixed payments for a standard loan", () => {
    const result = calculatePrice({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    expect(result.system).toBe("price");
    expect(result.installments).toHaveLength(24);

    // All payments should be equal (Price = fixed payment)
    const firstPayment = result.firstPayment;
    for (const inst of result.installments) {
      expect(inst.payment).toBeCloseTo(firstPayment, 2);
    }

    // Known value: R$50k at 1.5%/mo for 24mo ≈ R$2,496.21/mo
    expect(result.firstPayment).toBeCloseTo(2496.21, 0);
    expect(result.lastPayment).toBeCloseTo(2496.21, 0);
  });

  it("ends with zero remaining balance", () => {
    const result = calculatePrice({
      principal: 10000,
      monthlyRate: 2,
      term: 12,
    });

    const lastInstallment = result.installments[result.installments.length - 1];
    expect(lastInstallment.remainingBalance).toBeCloseTo(0, 2);
  });

  it("has decreasing interest and increasing amortization", () => {
    const result = calculatePrice({
      principal: 100000,
      monthlyRate: 1,
      term: 36,
    });

    for (let i = 1; i < result.installments.length; i++) {
      expect(result.installments[i].interest).toBeLessThan(
        result.installments[i - 1].interest
      );
      expect(result.installments[i].amortization).toBeGreaterThan(
        result.installments[i - 1].amortization
      );
    }
  });

  it("total paid = sum of all payments", () => {
    const result = calculatePrice({
      principal: 30000,
      monthlyRate: 1.5,
      term: 12,
    });

    const sumPayments = result.installments.reduce((s, i) => s + i.payment, 0);
    expect(result.totalPaid).toBeCloseTo(sumPayments, 2);
  });

  it("total interest = total paid - principal", () => {
    const result = calculatePrice({
      principal: 50000,
      monthlyRate: 1.5,
      term: 24,
    });

    expect(result.totalInterest).toBeCloseTo(result.totalPaid - 50000, 2);
  });

  it("handles zero interest rate", () => {
    const result = calculatePrice({
      principal: 12000,
      monthlyRate: 0,
      term: 12,
    });

    expect(result.firstPayment).toBeCloseTo(1000, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
  });
});
