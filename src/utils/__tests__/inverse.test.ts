import { describe, it, expect } from "vitest";
import { maxPrincipal, minTerm, maxRate } from "../inverse";
import { calculatePrice } from "../../calculators/price";
import { calculateSAC } from "../../calculators/sac";
import { calculateSimple } from "../../calculators/simples";
import { calculateSAM } from "../../calculators/sam";

describe("maxPrincipal", () => {
  it("Price: payment equals cap", () => {
    const cap = 2500;
    const principal = maxPrincipal(cap, 1.5, 24, "price");
    const result = calculatePrice({ principal, monthlyRate: 1.5, term: 24 });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("SAC: first payment equals cap", () => {
    const cap = 2500;
    const principal = maxPrincipal(cap, 1.5, 24, "sac");
    const result = calculateSAC({ principal, monthlyRate: 1.5, term: 24 });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("Simple: payment equals cap", () => {
    const cap = 2500;
    const principal = maxPrincipal(cap, 1.5, 24, "simples");
    const result = calculateSimple({ principal, monthlyRate: 1.5, term: 24 });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("SAM: first payment equals cap", () => {
    const cap = 2500;
    const principal = maxPrincipal(cap, 1.5, 24, "sam");
    const result = calculateSAM({ principal, monthlyRate: 1.5, term: 24 });
    expect(result.firstPayment).toBeCloseTo(cap, 0);
  });

  it("returns 0 when cap is too low", () => {
    expect(maxPrincipal(0, 1.5, 24, "price")).toBe(0);
  });

  it("handles zero interest rate", () => {
    const principal = maxPrincipal(1000, 0, 12, "price");
    expect(principal).toBeCloseTo(12000, 0);
  });
});

describe("minTerm", () => {
  it("Price: payment fits under cap", () => {
    const cap = 3000;
    const term = minTerm(cap, 1.5, 50000, "price");
    const result = calculatePrice({ principal: 50000, monthlyRate: 1.5, term });
    expect(result.firstPayment).toBeLessThanOrEqual(cap + 1);

    if (term > 1) {
      const shorter = calculatePrice({ principal: 50000, monthlyRate: 1.5, term: term - 1 });
      expect(shorter.firstPayment).toBeGreaterThan(cap);
    }
  });

  it("SAC: first payment fits under cap", () => {
    const cap = 3000;
    const term = minTerm(cap, 1.5, 50000, "sac");
    const result = calculateSAC({ principal: 50000, monthlyRate: 1.5, term });
    expect(result.firstPayment).toBeLessThanOrEqual(cap + 1);
  });

  it("returns 360 when no term fits", () => {
    expect(minTerm(1, 1.5, 50000, "price")).toBe(360);
  });
});

describe("maxRate", () => {
  it("Price: payment fits under cap", () => {
    const cap = 3000;
    const rate = maxRate(cap, 50000, 24, "price");
    const result = calculatePrice({ principal: 50000, monthlyRate: rate, term: 24 });
    expect(result.firstPayment).toBeLessThanOrEqual(cap + 1);
    expect(result.firstPayment).toBeGreaterThan(cap - 200);
  });

  it("returns 0.1 when cap is too low", () => {
    expect(maxRate(1, 50000, 24, "price")).toBeCloseTo(0.1, 1);
  });
});
