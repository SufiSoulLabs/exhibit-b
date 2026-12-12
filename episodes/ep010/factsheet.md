# Exhibit B 010: the parcel on your stock plan form (ESPP discount left unclaimed)

**For the owner, first (doubts and caveats):**
- **The salary is an example, not a statistic.** "10% of $60,000 in pay" is a labelled example (on screen: "10% OF
  $60,000 PAY", and in the hook's sub). I wanted the median wage as the viewer's real case, but bls.gov and ssa.gov are
  not readable from this session (ssa.gov was added to the allowlist; the site itself then refused the request, and a
  real-browser fetch was refused by the session's safety check). No source, so no "median" claim is made.
- **Not every plan gives 15%.** The tax code caps the discount at 15% (price ≥ 85% of market); a plan may offer less,
  or none. The reel says "the tax code lets them sell you the parcel at 85% of the price" (the parcel = the employer's stock), which is the statute's floor, and
  the form is fictional. Plans also set their own contribution limits; 10% is the example.
- **"17.6%, day one" assumes** the plan's full 15% discount and selling at the purchase-date price (no lookback, no
  price change). With a lookback, the discount can be larger; if the stock falls before you sell, smaller or a loss.
- **Taxes.** Sold early (holding period not met), the discount is taxed as wages (IRS Pub. 525); all figures are
  before tax. The $1,059 and $10,588 are pre-tax gains on the example, flat pay, ten identical years, no investment
  growth.
- **Concentration risk.** Holding employer stock ties your pay and your savings to one company. The fix says "enroll",
  not "hold": the caption says sell-or-hold is a separate decision.
- **Rule status.** 26 U.S.C. § 423 read in the U.S. Code 2024 edition on govinfo (amendment notes run to Pub. L.
  115-97, 2017). I found no later amendment, but I did not check 2025-26 public laws on congress.gov one by one.
- **The exhibit is fictional:** "ESPP ENROLLMENT #010" from "Ashgrove & Vane Manufacturing Co.", file "010-A/B",
  "PLAN TYPE: SECTION 423", "CONTRIBUTION 0% OF PAY" → "10% OF PAY". The bust's "0%" slip is an exhibit label.
- **No highlight comparisons** (plan_check's four double-highlight warnings were fixed by dropping a highlight).

## Sources (read 12.12.26)
1. 26 U.S.C. § 423, U.S. Code 2024 edition (govinfo)
   https://www.govinfo.gov/content/pkg/USCODE-2023-title26/html/USCODE-2023-title26-subtitleA-chap1-subchapD-partII-sec423.htm
   (that URL serves the 2024 edition)
   - "(6) under the terms of the plan, the option price is not less than the lesser of— (A) an amount equal to 85
     percent of the fair market value of the stock at the time such option is granted, or (B) an amount which under
     the terms of the option may not be less than 85 percent of the fair market value of the stock at the time such
     option is exercised;" → **85%**, so a discount of at most **15%**
   - "(8) ... no employee may be granted an option which permits his rights to purchase stock ... to accrue at a rate
     which exceeds $25,000 of fair market value of such stock ... for each calendar year" → the example ($7,059 of stock
     a year) is under the cap
2. IRS Topic 427, Stock options — https://www.irs.gov/taxtopics/tc427
   - "Options granted under an employee stock purchase plan ... are statutory stock options ... if you don't meet
     special holding period requirements, you'll have to treat income from the sale as ordinary income."
3. IRS Publication 525 (2025) — https://www.irs.gov/publications/p525
   - "If you don't satisfy the holding period requirement, your ordinary income is the amount by which the stock's FMV
     when you exercised the option exceeded the option price."

## Arithmetic (checked by `plan_check.py` from episode.json "math")
- Discount: 100 − 85 = **15%**
- Day-one gain: 100 ÷ 85 − 1 = 0.17647 → **17.6%** ($85 buys $100 of stock)
- Contribution: 10% × $60,000 = **$6,000** a year
- Stock it buys at 85%: 6,000 ÷ 0.85 = 7,058.82 → **$7,059**
- Discount uncollected: 7,058.82 − 6,000 = 1,058.82 → **$1,059** a year
- Ten years: 10 × 1,058.82 = 10,588.2 → **$10,588** (said and shown $10,588; the hook shows the same)

## Caption
Your stock plan form says 0%. That's a 15% discount nobody collected.

$85 buys $100 of your employer's stock: 17.6% on day one, before tax. At 10% of a $60,000 salary, that's $1,059 a
year, $10,588 over ten (example; assumes a 15% plan, sold at purchase, flat pay). Whether to hold the stock is a
separate decision.

#ESPP #personalfinance #stockoptions #employeebenefits #moneytips
