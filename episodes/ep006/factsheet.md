# Exhibit B 006: the piggy bank on your W-4 (your tax refund is an interest-free loan to the IRS)

**For the owner, first:**
- **The exhibit is fictional.** The W-4 shown is a stylised Form W-4 (2026) with real step labels, filled in for
  one employee paid monthly whose whole over-withholding sits on Step 4(c), set at $280.50 so that a year of it equals
  this year's average refund. Real refunds also come from refundable credits (EITC, child tax credit), not only from
  over-withholding; the script never claims the average refund is all over-withholding.
- **"Ten years: $33,660"** assumes the same $3,366 refund every year for ten years, no interest. It is a plain
  multiplication, not a forecast; the assumption is on screen under the number.
- **"Interest the IRS pays you: $0."** True for a refund paid inside the IRS's administrative window (typically 45
  days); overpayment interest never runs during the year you are withheld, only from the filing due date (at best).
- **"Pay a dollar late, they charge 7%."** The individual underpayment rate for Oct-Dec 2026. It is reset every
  quarter (federal short-term rate + 3 points); penalties for late payment are extra and not counted.
- "4(C)" on the bust's slip and "006-A/B" are exhibit labels, not real form numbers.

## Sources (read, 12.07.26)
1. IRS, "Filing season statistics for week ending Oct. 16, 2026"
   https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-oct-16-2026
   "Cumulative statistics comparing Oct. 17, 2025, and Oct. 16, 2026 ... Average refund amount $3,052 $3,366 10.3"
   → **$3,366**, 2026 season (cumulative to Oct. 16, 2026).
2. IRS newsroom, "Interest rates remain the same for the fourth quarter of 2026"
   https://www.irs.gov/newsroom/interest-rates-remain-the-same-for-the-fourth-quarter-of-2026
   "For individuals, the rate for overpayments and underpayments will be 7% per year, compounded daily." → **7%**.
3. IRS, "Interest" https://www.irs.gov/payments/interest
   "we pay interest on the amount you overpay starting from the later of the: Tax return filing due date ...
   Exception: We have administrative time (typically 45 days) to issue your refund without paying interest on it."
4. IRS, Form W-4 (2026) https://www.irs.gov/pub/irs-pdf/fw4.pdf
   "(c) Extra withholding. Enter any additional tax you want withheld each pay period" and "Consider using the
   estimator at www.irs.gov/W4App to determine the most accurate withholding".

## Arithmetic (checked by `plan_check.py` from episode.json "math")
- Withheld per month: 3,366 ÷ 12 = **$280.50** (said "two eighty")
- Ten years of refunds: 3,366 × 10 = **$33,660** (said "thirty-three thousand"; on screen $33,660)

## Caption
Your W-4 has a line that lends the IRS money, at zero.

This year's average refund was $3,366 (IRS, through Oct. 16, 2026). That's about $280 a month, held for up to a year, no interest. Owe them late and they charge 7% (Q4 2026 rate).
Refunds also include credits; check yours with the IRS Tax Withholding Estimator before changing your W-4.

#taxrefund #w4 #taxes #personalfinance #irs
