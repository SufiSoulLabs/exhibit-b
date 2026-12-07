# Exhibit B 005: the odometer on your car loan (the 84-month car loan)

**For the owner, first:**
- Both figures are from the Fed's G.19 (release of November 6, 2026), but from two different series:
  - the **rate** is commercial banks' 72-month new-car rate, 2026 Q3 (7.17%);
  - the **amount financed** is finance companies' new-car average, 2026 Q2 ($41,705; Q3 not yet published).
- G.19 publishes no 84-month rate. The episode applies 7.17% to all three terms. Longer loans usually carry
  higher rates, so the 84-month cost shown is, if anything, **understated**. The script says "about seven
  percent" and makes no claim about how common 84-month loans are.
- "$0 owed" for the 60-month buyer at month 60: that's the last payment of a 60-month loan, by definition.
- The odometer prop's dial was repainted in code (the generator drew garbled numerals).

## Sources (read)
1. Federal Reserve, G.19 Consumer Credit, "Terms of Credit" (not seasonally adjusted).
   Columns: 2021, 2022, 2023, 2024, 2025, 2025 Q3, Q4, 2026 Q1, Q2, Q3.
   - "Commercial bank interest rates ... New car loans ... 72-month 4.82 5.50 7.89 8.29 7.80 7.80 7.50 7.53 6.97 7.17"
     → **7.17%, 2026 Q3**.
   - "Finance companies (new car loans) ... Amount financed (dollars) 35,307 38,900 38,716 39,386 40,582 40,803
     41,742 41,727 41,705 n.a." → **$41,705, 2026 Q2**.
   https://www.federalreserve.gov/releases/g19/current/default.htm

## Arithmetic (checked by `plan_check.py` from episode.json "math") (standard amortization: P = 41,705, r = 7.17% / 12, payment M = P·r / (1 − (1+r)^−n))
- 60 months: M = **$829.16**; total interest 829.16 × 60 − 41,705 = **$8,045** (said "eight thousand")
- 84 months: M = **$632.91** (said "six thirty-three"); total interest 632.91 × 84 − 41,705 = **$11,459**
  (said "eleven and a half thousand"; on screen the counter lands on $11,459)
- Extra cost of the two extra years: 11,459 − 8,045 = **$3,414**
- Payment saved per month: 829.16 − 632.91 = $196.25
- Balance still owed on the 84-month loan after payment 60: P(1+r)^60 − M·((1+r)^60 − 1)/r = **$14,112**
  (said "fourteen thousand")

## Caption
Your car loan has a line most people skip: the term.

At the Fed's ~7% and $41,705 financed, 84 months instead of 60 costs about $3,400 more in interest.
Five years in, the 60-month buyer owns the car. The 84-month buyer still owes about $14,000.

#carloan #autoloan #personalfinance #moneytips #debt
