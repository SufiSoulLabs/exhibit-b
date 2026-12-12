# Exhibit B 008: the envelope on your W-4 (your tax refund is an interest-free loan to the IRS)

**For the owner, first (doubts and caveats):**
- **The rate changed between quarters.** The reel says **8%**: the IRS's individual underpayment rate for the quarter
  beginning **Jan. 1, 2027** (announced Nov. 24, 2026). Until Dec. 31, 2026 it is **7%**. On screen: "THEIR RATE //
  FROM JAN. 1, 2027". If this posts before Jan. 1, that is still true as labelled; the rate is reset every quarter.
  Interest is charged on tax paid late; late-payment penalties come on top and are not counted.
- **The exhibit is fictional.** A stylised Form W-4 (2026) for one employee paid monthly, whose over-withholding all sits
  on Step 4(c) at $280.50 a month, set so that a year of it equals this year's average refund. "EXHIBIT 008", "008-A/B"
  and the bust's "$280.50" slip are exhibit labels. Real refunds also come from refundable credits (EITC, child tax
  credit), not only over-withholding; the reel never says the average refund is all over-withholding.
- **"Average envelope held $3,366"** is the IRS average refund, 2026 filing season, cumulative to Oct. 16, 2026 (the
  latest weekly table I could open; the IRS statistics index returned 404, so a later week may exist).
- **"Interest the IRS pays you on them: $0."** True while withheld (no interest during the year) and for a refund issued
  within the IRS's administrative window (typically 45 days); overpayment interest never starts before the filing due date.
- **"Ten years: $33,660"** assumes the same $3,366 refund each year for ten years, no interest: a plain multiplication,
  not a forecast; the assumption is on screen under the number ("ASSUMES $3,366 A YEAR · NO INTEREST PAID").
- **The fix** (set 4(c) back to $0.00) is right only for someone who added extra withholding they don't need; the
  script sends viewers to the IRS estimator first ("Run the IRS estimator"). Under-withholding can mean owing in April.
- No highlight comparisons this episode (plan_check: no double-highlight warnings).

## Sources (read 12.12.26)
1. IRS, "Filing season statistics for week ending Oct. 16, 2026"
   https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-oct-16-2026
   "Cumulative statistics comparing Oct. 17, 2025, and Oct. 16, 2026. ... Average refund amount $3,052 $3,366 10.3"
   → **$3,366**.
2. IRS newsroom IR-2026-144 (Nov. 24, 2026), "Interest rates increase for the first quarter of 2027"
   https://www.irs.gov/newsroom/interest-rates-increase-for-the-first-quarter-of-2027
   "For individuals, the rate for overpayments and underpayments will be 8% per year, compounded daily." → **8%**.
   (Q4 2026, IR-2026-98: "... will be 7% per year, compounded daily." https://www.irs.gov/newsroom/interest-rates-remain-the-same-for-the-fourth-quarter-of-2026)
3. IRS, "Interest" https://www.irs.gov/payments/interest
   "In general, we pay interest on the amount you overpay starting from the later of the: Tax return filing due date ...
   Exception: We have administrative time (typically 45 days) to issue your refund without paying interest on it."
4. IRS, Form W-4 (2026) https://www.irs.gov/pub/irs-pdf/fw4.pdf (text extracted from the PDF)
   "(c) Extra withholding. Enter any additional tax you want withheld each pay period" · "If too much is withheld, you
   will generally be due a refund." · "Consider using the estimator at www.irs.gov/W4App to determine the most accurate
   withholding".

## Arithmetic (checked by `plan_check.py` from episode.json "math")
- Withheld per month: 3,366 ÷ 12 = **$280.50** (said "two eighty fifty", shown $280.50)
- One year of 4(c): 280.50 × 12 = **$3,366** (on screen "12 × $280.50 = $3,366")
- Ten years of refunds: 3,366 × 10 = **$33,660** (said and shown $33,660)

## Caption
Your W-4 has a line that lends the IRS your money. At zero.

This year's average refund was $3,366 (IRS, 2026 season through Oct. 16). Withheld all year, paid back with no interest. Pay them late and they charge 8% (IRS rate from Jan. 1, 2027).
Refunds also include credits; run the IRS Tax Withholding Estimator before you change your W-4.

#taxrefund #w4 #taxes #personalfinance #irs
