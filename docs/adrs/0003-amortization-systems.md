# [ADR Agiotinha - 0003]: Four amortization systems

> Date: 2026/04/04
>
> Authors: `Marcos Ferreira`

## Context

- Brazilian lending uses several amortization systems, each with different payment structures
- Most online calculators show only Price or SAC, missing the educational comparison
- The goal is didactic: help users understand what they're actually paying and why

Systems available in Brazilian lending:
1. **Tabela Price** - Fixed payments, most common (vehicles, personal loans)
2. **SAC** - Fixed amortization, decreasing payments (Caixa housing loans)
3. **Juros Simples** - Interest on original principal (informal lending)
4. **SAM** - Average of Price and SAC (Caixa legacy system)

## Decision

**Include all four systems** with a comparison mode.

**1. Calculator architecture:**
- Each system is a pure function: `SimulationInput → SimulationResult`
- Input: principal, monthly rate, term
- Output: installment array (payment, interest, amortization, remaining balance), totals
- SAM reuses Price and SAC calculators (average of both)

**2. Comparison mode:**
- Side-by-side cards for all four systems with same inputs
- Highlights cheapest system ("MENOR CUSTO" badge)
- Shows total interest difference between most and least expensive

**3. Didactic explanations:**
- Each system has a `[?]` toggle explaining how it works
- Glossary tab defines all lending terms
- Common traps section warns about rate confusion, total cost blindness

**4. Rate handling:**
- User can input monthly or annual rate
- Conversion uses compound formula: `annual = (1 + monthly)^12 - 1`
- Display shows equivalent rate in the other base

## Consequences

**Positive:**

- Complete educational tool covering all Brazilian amortization systems
- Pure calculator functions are easy to test and verify
- Comparison mode makes the cost difference immediately visible
- SAM reuse of Price/SAC ensures consistency

**Negative:**

- SAM is rarely used in practice (Caixa phased it out)
- Simple interest calculation assumes equal amortization + flat interest, which is one common variant but not the only one
- No CET calculation (depends on institution-specific fees)

## Implementation Notes

- All money calculations use floating point. For a production banking app, use a decimal library. For an educational calculator, IEEE 754 precision is adequate.
- The `Juros Simples` implementation uses fixed amortization (principal/term) plus flat monthly interest (principal * rate). This matches the "agiota style" where you pay back the principal in installments but interest is always on the original amount.
