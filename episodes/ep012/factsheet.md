# Exhibit B 012: the hourglass on your savings (Cash sitting at 0.01% APY)

**For the owner, first:**
- **Licensed burn/flare Foley:** This VM has no Higgsfield connector, so `match.mp3` and `paper.mp3` could not be downloaded fresh from Epidemic Sound; the reel renders with the house fallback `assets/sfx/burn.wav` and no `flare.wav` (below the bar until fresh Epidemic Sound takes are placed in `episodes/ep012/build/sfx_dl/` and `make_burn.py` is run + audio remuxed).
- **No speech recognition in this environment:** Word timings are estimated from voiced segments (`engine/build_timeline.py`), checked by line durations and words/s.
- **Mixed data dates (explicit on screen & below):**
  - Household cash balance (`$8,200`) is the **2025** conditional median of U.S. household *transaction accounts* (checking, savings, money market, call accounts, prepaid debit cards) from the Federal Reserve's Survey of Consumer Finances, published October 2026 (`scf26.pdf`). It includes checking alongside savings.
  - The `0.01%` APY is Chase Savings (effective Sept. 18, 2026, all balances in all states); FDIC national average savings deposit rate as of Nov. 16, 2026 is `0.39%` (noted for context).
  - The `4.15%` bank rate is the Federal Reserve's Interest on Reserve Balances (**IORB**), raised to `4.15%` effective Dec. 10, 2026. Banks do not hold 100% of every retail deposit at the Fed (deposits fund reserves, Treasuries, and loans), so `$340/yr` is what `$8,200` earns at the Fed's reserve rate, not a bank's net profit after overhead.
  - The `3.75%` APY fix benchmark is Marcus by Goldman Sachs Online Savings Account (FDIC-insured, no fees, no minimum deposit, as of Dec. 12, 2026). All deposit APYs and the Fed IORB rate are variable and subject to change.
  - The 10-year `$3,641` gap (`$3,649` at `3.75%` vs `$8` at `0.01%` on `$8,200`) assumes constant rates, annual compounding, no additional deposits/withdrawals, and is **before tax** (ordinary income tax applies to savings interest; noted on screen).
- **Fictional exhibit label:** `SAVINGS SUMMARY #012` / `ALDER & VANE NATIONAL BANK` is a fictional composite document illustrating the real `0.01%` APY and `$8,200` median balance.
- **Highlight comparison note:** Zero multi-highlight chunks (every caption chunk has ≤ 1 non-exempt highlight).

## Sources (read directly)
1. **Chase Savings APY (0.01%):** Chase Savings Offer disclosures (read via web reader, Dec. 13, 2026).
   - Quote: `"The Annual Percentage Yield (APY) for Chase Savings℠, effective as of 9/18/2026, is 0.01% for all balances in all states."`
   - https://www.chase.com/personal/offers/chase-savings-account-offer
2. **Median U.S. household cash balance ($8,200, 2025):** Federal Reserve Board, *Changes in U.S. Family Finances from 2022 to 2025* (Survey of Consumer Finances, published Oct. 9, 2026; PDF downloaded and extracted via `pdftotext`).
   - Quote: `"Transaction accounts—which include checking accounts, savings accounts, money market accounts, call accounts, and prepaid debit cards—remained the most commonly held category of financial asset in 2025 ... The conditional median value of transaction accounts fell 6 percent between 2022 and 2025 to $8,200."`
   - https://www.federalreserve.gov/publications/files/scf26.pdf
3. **Federal Reserve IORB rate paid to banks (4.15%, effective Dec. 10, 2026):** Federal Reserve Board, *Implementation Note issued December 9, 2026* (read directly).
   - Quote: `"The Board of Governors of the Federal Reserve System voted unanimously to raise the interest rate paid on reserve balances to 4.15 percent, effective December 10, 2026."`
   - https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a1.htm
4. **High-yield online savings benchmark (3.75% APY, FDIC-insured):** Marcus by Goldman Sachs, *High Yield Online Savings Account* (read directly, as of Dec. 12, 2026).
   - Quote: `"Online Savings Account 3.75% Annual Percentage Yield. No fees. No minimum deposit. ... Annual percentage yield as of December 12, 2026."`
   - https://www.marcus.com/us/en/savings/high-yield-savings
5. **FDIC National Deposit Rate for Savings (0.39%, context):** FDIC, *National Rates and Rate Caps – November 2026* (read directly, accurate as of Nov. 16, 2026).
   - Quote: `"Monthly Rate Cap Information as of November 16, 2026 ... Savings | National Deposit Rates: 0.39"`
   - https://www.fdic.gov/national-rates-and-rate-caps

## Arithmetic (checked by `plan_check.py` from `episode.json` `"math"`)
- Principal `P = $8,200` (2025 Fed SCF conditional median transaction accounts).
- 1 year at `0.01%` APY: `8,200 × 0.0001 = $0.82` (spoken: *"eighty-two cents"*, screen: `$0.82`).
- 1 year at `4.15%` Fed IORB: `8,200 × 0.0415 = $340.30` → rounded to nearest dollar: **`$340`** (spoken: *"three hundred forty dollars"*, screen: `$340`).
- Rate ratio: `4.15 / 0.01 = 415` → **`415×`** (spoken: *"four hundred fifteen times"*).
- 10 years compounded at `0.01%` APY (constant rate, before tax): `8,200 × (1.0001^10 − 1) = $8.20` → **`$8`** (spoken: *"eight dollars"*, screen: `$8`).
- 10 years compounded at `3.75%` APY (constant rate, before tax): `8,200 × (1.0375^10 − 1) = $3,649.36` → **`$3,649`**.
- 10-year difference (`3.75%` vs `0.01%`, before tax, constant rates): `8,200 × ((1.0375^10 − 1) − (1.0001^10 − 1)) = $3,641.16` → **`$3,641`** (spoken: *"thirty-six forty-one"*, screen: `$3,641`).

## Caption
Your bank's savings rate line is probably still sitting at 0.01%.

On the Fed's $8,200 median household cash balance (2025 SCF), 0.01% pays $0.82 a year — while the Fed pays banks 4.15% on reserve balances (Dec. 2026). Over ten years at flat rates before tax, an FDIC-insured high-yield savings account at 3.75% earns $3,641 more (rates are variable; interest is taxable).

#savingsaccount #highyieldsavings #personalfinance #banking #money
