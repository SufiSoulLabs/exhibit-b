# Exhibit B 013: the trophy on your prospectus (Active fund vs index fund fees)

**For the owner, first:**
- **Licensed burn/flare Foley:** Epidemic Sound / Higgsfield is not reachable from this VM, so `match.mp3` and `paper.mp3` could not be downloaded fresh. The reel renders with the house fallback `assets/sfx/burn.wav` and skips the `flare` cue (below the bar until fresh Epidemic Sound takes are placed in `episodes/ep013/build/sfx_dl/` and `make_burn.py` is run + audio remuxed).
- **No speech recognition in this environment:** Word timings are estimated from voiced segments (`engine/build_timeline.py`), verified by line durations and words/s.
- **Mixed data dates and scope (explicit on screen & below):**
  - The expense ratios (`0.64%` active equity mutual funds vs `0.05%` index equity mutual funds; ratio `12.8×`) are **2025** asset-weighted averages from ICI's *Trends in the Expenses and Fees of Funds, 2025* (published March 25, 2026). Asset-weighted averages reflect what investors actually paid per dollar invested; simple (equal-weighted) averages are higher (`1.08%` all equity mutual funds, `0.47%` index equity mutual funds). Index equity ETFs averaged `0.14%` asset-weighted in 2025.
  - The underperformance (`92.61%`) and survivorship (`36.52%`) figures are **20-year** figures through **June 30, 2026** from S&P Dow Jones Indices' *SPIVA® U.S. Scorecard, Mid-Year 2026* (published Sept. 17, 2026) specifically for **All Large-Cap U.S. Equity Funds** measured against the **S&P 500** (`90.49%` trailed over 15 years; `94.89%` of All Domestic U.S. Equity Funds trailed the S&P Composite 1500 over 20 years). Past performance does not guarantee future results, and underperformance rates vary by asset class and market regime (e.g. bond and international categories differ).
  - The `$40,153` fee gap is an **illustrative example** (explicitly labelled on screen: `EXAMPLE · $100K AT 7% GROSS · 20 YRS · BEFORE TAX`), comparing `$100,000` compounding for 20 years at a flat `7%` gross annual return minus `0.05%` (`$383,368`) vs minus `0.64%` (`$343,215`). It isolates the fee drag alone assuming identical gross returns, annual compounding, no additional contributions/withdrawals, and is **before taxes and inflation**.
- **Fictional exhibit label:** `PROSPECTUS FEE TABLE #013` / `HAWTHORNE & VANE FUNDS` (`N-1A · 013-A`) is a fictional composite Form N-1A fee table illustrating the real ICI 2025 averages (`0.64%` vs `0.05%`, `12.8×`).
- **Highlight comparison note:** Zero multi-highlight chunks (every caption chunk has ≤ 1 non-exempt highlight).

## Sources (read directly)
1. **Standardized prospectus fee table & expense ratio definition:** U.S. Securities and Exchange Commission (Investor.gov), *Mutual Fund and ETF Fees and Expenses – Investor Bulletin* (July 23, 2025; read directly).
   - Quote: `"Mutual funds and ETFs are required to provide a standardized table of fees and expenses in their prospectuses. ... Total Annual Fund Operating Expenses (Expressed as a % of the fund's average net assets, called the expense ratio)"`
   - https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/mutual-fund-and-etf-fees-and-expenses-investor-bulletin
2. **Active vs index equity mutual fund average expense ratios (2025: 0.64% vs 0.05%):** Investment Company Institute (ICI), *Trends in the Expenses and Fees of Funds, 2025*, ICI Research Perspective Vol. 32, No. 1 (March 2026; PDF read directly).
   - Quote: `"FIGURE 6 Average Expense Ratios for Both Actively Managed and Index Mutual Funds Have Fallen (Percent, asset-weighted averages) ... Equity mutual funds: Actively managed mutual funds 1996 1.08, 2024 0.64, 2025 0.64; Index mutual funds 1996 0.27, 2024 0.05, 2025 0.05 ... In 2025, index equity mutual funds had an asset-weighted average expense ratio of 0.05% (Figure 6) ... higher than the industry average of 0.64% (Figure 3)."`
   - https://www.ici.org/files/2026/per32-01.pdf
3. **20-year active U.S. large-cap underperformance vs S&P 500 (92.61%):** S&P Dow Jones Indices, *SPIVA® U.S. Scorecard, Mid-Year 2026* (data as of June 30, 2026, published Sept. 17, 2026; PDF read directly).
   - Quote: `"Report 1a: Percentage of U.S. Equity Funds Underperforming Their Benchmarks (Based on Absolute Return) ... All Large-Cap Funds | S&P 500 | YTD 67.18 | 1-Year 78.69 | 3-Year 76.63 | 5-Year 89.32 | 10-Year 83.33 | 15-Year 90.49 | 20-Year 92.61. Source: S&P Dow Jones Indices LLC, CRSP. Data as of June 30, 2026."`
   - https://www.spglobal.com/spdji/en/documents/spiva/spiva-us-mid-year-2026.pdf
4. **20-year active U.S. large-cap fund survivorship (36.52% of 690 funds):** S&P Dow Jones Indices, *SPIVA® U.S. Scorecard, Mid-Year 2026* (data as of June 30, 2026; PDF read directly).
   - Quote: `"Report 2: Survivorship and Style Consistency of U.S. Equity Funds (cont.) ... 20-Year | All Large-Cap Funds | Number of Funds at Start: 690 | Survivorship (%): 36.52 | Style Consistency (%): 58.26. Data as of June 30, 2026."`
   - https://www.spglobal.com/spdji/en/documents/spiva/spiva-us-mid-year-2026.pdf

## Arithmetic (checked by `plan_check.py` from `episode.json` `"math"`)
- Active vs index fee multiple (ICI 2025 asset-weighted equity mutual funds): `0.64 / 0.05 =` **`12.8×`** (spoken: *"twelve point eight times"*, screen: `12.8×`).
- Annual fee spread: `0.64% − 0.05% =` **`0.59%`** (59 basis points).
- Illustrative 20-year compounding example (`$100,000` initial balance, `7%` flat gross annual return, annual compounding, before tax and inflation):
  - Index fund (`0.05%` fee → `6.95%` net): `100,000 × (1.0695^20) = $383,368.18` → **`$383,368`**.
  - Active fund (`0.64%` fee → `6.36%` net): `100,000 × (1.0636^20) = $343,215.27` → **`$343,215`**.
  - 20-year fee gap alone: `$383,368.18 − $343,215.27 = $40,152.91` → **`$40,153`** (matches `$383,368 − $343,215 = $40,153`; spoken: *"forty thousand one fifty-three"*, screen: `$40,153`).

## Caption
Your fund's prospectus fee table charges for a trophy before anyone wins it.

In ICI's 2025 data, average active stock mutual funds cost 0.64% vs 0.05% for index stock funds (12.8× higher) — yet S&P's Mid-Year 2026 SPIVA Scorecard shows 92.61% of active U.S. large-cap funds trailed the S&P 500 over 20 years, and only 36.52% survived. On a hypothetical $100,000 at 7% gross over 20 years before tax, that 0.59% fee gap alone takes $40,153 (past performance doesn't guarantee future results).

#indexfunds #investing #mutualfunds #personalfinance #exhibitb
