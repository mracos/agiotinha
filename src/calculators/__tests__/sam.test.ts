import { describe, it, expect } from "vitest";
import { calculateSAM } from "../sam";
import { calculatePrice } from "../price";
import { calculateSAC } from "../sac";

describe("calculateSAM", () => {
  const input = { principal: 50000, monthlyRate: 1.5, term: 24 };

  it("each payment is the average of Price and SAC payments", () => {
    const sam = calculateSAM(input);
    const price = calculatePrice(input);
    const sac = calculateSAC(input);

    for (let i = 0; i < input.term; i++) {
      const expected = (price.installments[i].payment + sac.installments[i].payment) / 2;
      expect(sam.installments[i].payment).toBeCloseTo(expected, 2);
    }
  });

  it("total interest is between Price and SAC", () => {
    const sam = calculateSAM(input);
    const price = calculatePrice(input);
    const sac = calculateSAC(input);

    expect(sam.totalInterest).toBeGreaterThan(sac.totalInterest);
    expect(sam.totalInterest).toBeLessThan(price.totalInterest);
  });

  it("first payment is between Price and SAC first payments", () => {
    const sam = calculateSAM(input);
    const price = calculatePrice(input);
    const sac = calculateSAC(input);

    expect(sam.firstPayment).toBeGreaterThan(price.firstPayment);
    expect(sam.firstPayment).toBeLessThan(sac.firstPayment);
  });

  it("last payment is between SAC and Price last payments", () => {
    const sam = calculateSAM(input);
    const price = calculatePrice(input);
    const sac = calculateSAC(input);

    expect(sam.lastPayment).toBeGreaterThan(sac.lastPayment);
    expect(sam.lastPayment).toBeLessThan(price.lastPayment);
  });

  it("has the correct number of installments", () => {
    const result = calculateSAM(input);
    expect(result.installments).toHaveLength(24);
    expect(result.system).toBe("sam");
  });
});
