# Exhibit B 016: the camera on your credit report (credit utilization)

**For the owner, first (doubts and flags):**
- **The card balance and credit limit ($4,000 on $10,000 = 40%, refiled to $400 = 4%) are a labelled worked example**, not a national average. They illustrate how paying a monthly bill in full on the due date can still leave a 40% reported utilization ratio on your credit report.
- **Reporting date varies by issuer:** Experian notes that card companies report balances at the end of the billing cycle, typically 21 days before the payment due date. A few issuers report on a different day of the month (for example, month-end) or allow off-cycle updates; check your own credit report's "Date Reported" line.
- **Score drop varies by credit profile:** myFICO states that high credit utilization (over 30%) "can negatively affect your score by as much as 45 points." The actual drop depends on your whole profile, whether you cross a scoring tier, and which FICO version a lender pulls. Older FICO models look only at the most recently reported balance; FICO Score 10T also looks at multi-month trends.
- **Mortgage interest example uses myFICO's Aug. 19, 2025 national rate averages** for a 30-year fixed $250,000 loan (clearly dated on screen as `MYFICO AUG. 2025 AVG`). Dropping one tier from 760-850 (6.924% APR, $345,271 total interest) to 700-759 (7.227% APR, $362,554 total interest) adds $17,283 in total interest ($48/month). Current 2026 rates and other loan sizes will differ.
- **0% vs low single-digit utilization:** myFICO notes that people with 850 FICO Scores average around 4.1% overall utilization and that a low reported balance can score slightly better than 0% across all cards. Paying down to 4% before closing (rather than $0 on every card) avoids an all-zero penalty while staying in single digits.
- **The credit report on screen is a recreation** (`CREDIT REPORT #016`, `ALDER & VANE CREDIT BUREAU`, `CR-16 · 016-A/B` are fictional exhibit labels).
- **Licensed burn/flare Foley:** this Antigravity VM has no Higgsfield / Epidemic Sound connector, so `build/sfx/burn.wav` and `flare.wav` are not present locally yet. Before posting, download licensed Epidemic Sound match + paper takes into `episodes/ep016/build/sfx_dl/` and run `make_burn.py` (or pass them to `render-reel.yml`).
- **No speech recognition here:** the voice is checked by line durations and words/s only.
- **No highlight comparison:** no caption chunk carries two highlights.

## Sources (read directly, 13.12.26)
1. **Amounts Owed = 30% of FICO Score; statement balance reported even when paid in full:** myFICO, "How Owing Money Can Impact Your Credit Score", https://www.myfico.com/credit-education/credit-scores/amount-of-debt
   - Quote: "Amounts owed on accounts determines 30% of a FICO® Score ... Note that even if you pay off your credit cards in full each month, your credit report may show a balance on those cards. The total balance on your last statement is generally the amount that will show in your credit report."
2. **Card issuers report at statement closing, typically 21 days before due date:** Experian, "Should I Pay My Credit Card Bill Early?" (Dec. 2, 2026), https://www.experian.com/blogs/ask-experian/can-i-pay-my-balance-before-i-get-the-bill/
   - Quote: "Before the statement closing date: Credit card companies report your account balance to credit reporting agencies at the end of the billing cycle, typically 21 days before your payment is due. Making a payment before the billing cycle ends could reduce the balance that gets reported to credit bureaus, effectively lowering your utilization for the month."
3. **High utilization (over 30%) can cut up to 45 points:** myFICO, "How Can Identity Theft Affect Your FICO Scores?", https://www.myfico.com/credit-education/blog/identity-theft-affects-fico-scores
   - Quote: "Since Amounts Owed accounts for 30% of your FICO® Scores, a high credit utilization (over 30%) can negatively affect your score by as much as 45 points."
4. **Mortgage rate tiers ($250,000, 30-year fixed, Aug. 19, 2025 averages):** myFICO, "How Can Your Credit Score Affect Your Mortgage Rate?", https://www.myfico.com/credit-education/blog/credit-score-mortgage-rates
   - Quote: "(based on national rate averages for a 30-year fixed loan of $250,000 as of 8/19/2025). FICO score 760-850: APR 6.924%, Monthly payment $1,654, Total interest paid $345,271. FICO score 700-759: APR 7.227%, Monthly payment $1,702, Total interest paid $362,554."
5. **850 FICO Scores average ~4.1% utilization; pay early to lower reported ratio:** myFICO, "Credit Utilization Ratio: How It Affects Scores" (June 24, 2024), https://www.myfico.com/credit-education/blog/accounts-credit-utilization-ratio
   - Quote: "If you regularly use a large portion of your available credit and pay your bill in full, you may want to make early payments to avoid having a high utilization rate. ... people with 850 FICO Scores have an average overall utilization rate around 4.1%."

## Arithmetic (checked by plan_check from episode.json "math")
- Example reported utilization: `$4,000 / $10,000 = 40%`.
- Refiled target utilization (paid down before closing): `$400 / $10,000 = 4%`.
- Extra 30-year mortgage interest (one tier down, 760-850 vs 700-759 on myFICO's Aug. 2025 $250,000 table): `$362,554 - $345,271 = $17,283` (`$1,702 - $1,654 = $48` per month).

## Caption
Paying your credit card in full on the due date can still leave 40% credit utilization on your credit report.

Issuers usually report your balance on the statement closing date, about 21 days before the payment is due. Amounts owed makes up 30% of a FICO score, and crossing 30% utilization can cost up to 45 points. On myFICO's Aug. 2025 averages for a $250,000 30-year mortgage, dropping one score tier (760-850 to 700-759) adds $17,283 in interest. Paying down to single digits before the statement closes changes what gets reported. Example figures; issuer reporting dates and loan rates vary.

#creditscore #creditutilization #creditcard #personalfinance #exhibitb
