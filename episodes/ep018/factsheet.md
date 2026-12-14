# Exhibit B 018: the funnel on your student loan (capitalized student-loan interest)

**For the owner, first (doubts and flags):**
- **FSA's $30,000 / 6% / 12-month deferment comparison is a federal regulatory form example, not a national average balance:** Federal Student Aid's *In-School Deferment Request* Capitalization Chart (OMB No. 1845-0011) models a $30,000 unsubsidized loan at a 6% fixed interest rate entering a 12-month deferment when repayment begins, assuming repayment under the 10-year (120-payment) Standard Repayment Plan. For context, 2026-27 federal Direct Unsubsidized Loan fixed rates are 6.52% (undergraduate) and 8.07% (graduate/professional), and actual balances, deferment lengths, and repayment plans vary.
- **Exact chart arithmetic vs rounded web summary ($598 vs "about $620"):** On the official Capitalization Chart PDF (`InSchoolDeferment-en-us.pdf`), total repaid is $41,767 when interest is paid as it accrues (120 x $333.06 + $1,800 accrued interest = $41,767.38) versus $42,365 when the $1,800 capitalizes to $31,800 (120 x $353.05 = $42,365.42). The exact extra interest-on-interest cost from capitalization alone is **$598** (`$42,365 - $41,767 = $598`, matching exact unrounded amortization `$598.04`). FSA's narrative webpage (`get-temporary-relief`) informally writes "about $620" (rounding from `$20 x 120 - $1,800 = $600`, or approximate monthly rounding). Under rule F5 ("when two honest numbers differ, use the smaller"), this reel uses **$598**.
- **Scope of capitalization on Direct Loans (34 CFR § 685.202(b) and post-2023 rules):** Under current FSA guidance, unpaid interest on Direct Loans managed by the U.S. Department of Education capitalizes after a deferment on an unsubsidized loan (and if a borrower leaves or no longer qualifies for income-based payments under IBR). Unpaid interest does not capitalize at the end of an initial 6-month post-school grace period or after a forbearance on Direct Loans, and never capitalizes on Direct Subsidized Loans (where the government pays deferment interest) or Federal Perkins Loans. Note also that under the One Big Beautiful Bill Act (Public Law 119-21), economic hardship and unemployment deferments are eliminated for loans made on or after July 1, 2027, and Direct Loans disbursed on or after July 1, 2026 move from Standard to the Tiered Standard Repayment Plan.
- **Opting out applies to automatic in-school deferment, not initial in-school status:** FSA's In-School Deferment guidance notes that borrowers who return to school at least half-time after using their 6-month grace period can opt out of an automatic in-school deferment to keep making payments (and can always pay accruing interest during any deferment or status).
- **The loan statement on screen is a recreation** (`LOAN STATEMENT #018`, `ALDER & VANE LOAN SERVICING`, `DL-018 · 018-A/B` are fictional exhibit labels).
- **Licensed burn/flare Foley:** freshly downloaded per-episode Epidemic Sound takes (`match.mp3` 7.54 s at 129 kbps, `paper.mp3` 17.47 s at 128 kbps; lower bitrate than 320 kbps asked, logged per R7c), compiled via `engine/make_burn.py` into `episodes/ep018/build/sfx/flare.wav` (1.30 s, -20.0 dB mean, -1.1 dB peak) and `burn.wav` (2.50 s, -20.2 dB mean, 0.0 dB peak); raw downloads removed and neither WAV is committed.
- **No speech recognition here:** the voice is checked by line durations and words/s only.
- **No highlight comparison:** no caption chunk carries two highlights.

## Sources (read directly, 14.12.26)
1. **FSA Capitalization Chart example ($30,000, 6%, 12-month deferment, $1,800 accrued, $31,800 new principal, $333 vs $353/mo over 120 payments, $41,767 vs $42,365 total repaid):** U.S. Department of Education, Federal Student Aid, *In-School Deferment Request* (OMB No. 1845-0011, Exp. 12/31/2027), pp. 5-7, https://studentaid.gov/sites/default/files/InSchoolDeferment-en-us.pdf
   - Quote: "The Capitalization Chart below provides an example of the monthly payments and the total amount repaid for a $30,000 unsubsidized loan. The example loan has a 6% interest rate and the example deferment lasts for 12 months and begins when the loan entered repayment. ... Interest is paid $30,000 $0 $30,000 $333 120 $41,767 Interest is capitalized at the end $30,000 $1,800 $31,800 $353 120 $42,365"
2. **Statutory/regulatory authority for capitalization after deferment:** 34 CFR § 685.202(b) (Electronic Code of Federal Regulations, up to date as of Dec. 10, 2026), https://www.ecfr.gov/current/title-34/subtitle-B/chapter-VI/part-685/subpart-B/section-685.202
   - Quote: "34 CFR § 685.202 ... (b) Capitalization. (1) The Secretary may add unpaid accrued interest to the borrower's unpaid principal balance. This increase in the principal balance of a loan is called \"capitalization.\" (2) For a Direct Loan not eligible for interest subsidies during periods of deferment, the Secretary capitalizes the unpaid interest that has accrued on the loan upon the expiration of the deferment."
3. **Monthly payment jump (~$20/mo) and option to opt out of automatic in-school deferment:** Federal Student Aid, "Get Temporary Relief: Deferment and Forbearance", https://studentaid.gov/manage-loans/lower-payments/get-temporary-relief
   - Quote: "In this example, if you are on the Standard Repayment Plan, interest capitalization would increase your monthly payment by about $20 per month and increase the total amount that you would pay by about $620. ... You have the option to opt out of an automatic in-school deferment if you'd like to continue making payments."
4. **Daily interest accrual, capitalization triggers, and 2026-27 fixed Direct Loan rates:** Federal Student Aid, "Interest Rates and Fees for Federal Student Loans", https://studentaid.gov/understand-aid/types/loans/interest-rates
   - Quote: "Direct Loans are \"daily interest\" loans. On daily interest loans, interest accrues (adds up) every day. ... Unpaid interest on Direct Loans and Federal Family Education Loan (FFEL) Program loans managed by the U.S. Department of Education (ED) capitalizes after a deferment on an unsubsidized loan; or if you are repaying your loans under the income-based repayment (IBR) plan and no longer qualify to make payments based on income or leave the IBR plan. ... Direct Subsidized Loans and Direct Unsubsidized Loans Undergraduate 6.52% Direct Unsubsidized Loans Graduate or Professional 8.07%"
5. **Paying interest as it accrues vs capitalization, and grace period vs in-school deferment opt-out:** Federal Student Aid, "In-School Deferment" and "Student Loan Deferment", https://studentaid.gov/manage-loans/lower-payments/get-temporary-relief/deferment/in-school
   - Quote: "Keep in mind that interest will still accrue (add up) on some loan types (unsubsidized and PLUS loans) during an in-school deferment. Any outstanding interest will capitalize at the end of the deferment. ... Can opt out ... Unpaid interest doesn't capitalize at the end of the grace period ... Unpaid interest capitalizes at the end of the deferment"
6. **10-year Standard Repayment Plan term (120 monthly payments):** Federal Student Aid, "Standard Plan", https://studentaid.gov/manage-loans/repayment/plans/standard
   - Quote: "Payments are fixed and made for up to 10 years (between 10 and 30 years for consolidation loans)."

## Arithmetic (checked by plan_check from episode.json "math")
- One-year accrued interest on $30,000 at 6%: `$30,000 * 0.06 = $1,800`.
- Capitalized new principal balance: `$30,000 + $1,800 = $31,800`.
- 10-year (120-month) Standard payment if interest is paid as it accrues: `round($30,000 * (0.06/12) / (1 - (1 + 0.06/12)^-120)) = $333` (`$333.06` unrounded; chart: `$333`).
- 10-year (120-month) Standard payment after $1,800 capitalizes: `round($31,800 * (0.06/12) / (1 - (1 + 0.06/12)^-120)) = $353` (`$353.05` unrounded; chart: `$353`).
- Monthly payment increase from capitalization: `$353 - $333 = $20`.
- Total extra interest-on-interest cost from capitalization alone (FSA chart): `$42,365 - $41,767 = $598` (`round($1,800 * ((0.06/12)/(1 - (1 + 0.06/12)^-120)*120 - 1)) = $598`).

## Caption
Capitalized student loan interest can add $598 to a $30,000 loan after a single year of deferment.

Under 34 CFR § 685.202, unpaid interest that accrues on unsubsidized Direct Loans during deferment is added to your principal balance when the deferment ends.

In Federal Student Aid's $30,000 example at 6% over 12 months, letting $1,800 capitalize raises the Standard 10-year payment from $333 to $353 a month ($42,365 repaid vs. $41,767 if paid as it accrued). Paying accrued interest before deferment ends, or opting out of an automatic in-school deferment, keeps principal from growing. Example figures; your loan type, rate, and repayment plan vary.

#studentloans #studentloaninterest #deferment #personalfinance #exhibitb

## Render, QC and Critic (14.12.26)
- **Branch / Delivery:** `run-antigravity-ep018`, deliverable `exhibitb_018_v1.mp4` (`89 MB`, `1,544 frames` at `30 fps` CFR, `1080x1920`, rendered in `1,979 s` with `39/39` audio cues mixed).
- **Voice (`Ryan`, `tts_tempo: 1.1`):** `51.46 s` total duration, `44.25 s` raw speech across 8 lines / 104 spoken words (`hold +1.2 s` after `"$598."` at `2.96 s`):
  - Line 1 (`1.00 -> 6.75`, `4.60 s` raw, `13 w`, `2.83 wps`): `"Your student loan statement can add five hundred ninety-eight. A funnel into principal."`
  - Line 2 (`7.05 -> 11.93`, `4.88 s` raw, `14 w`, `2.87 wps`): `"Deferment prints zero due, so you miss the funnel. Where does interest go? Harmless."`
  - Line 3 (`12.23 -> 18.34`, `6.11 s` raw, `13 w`, `2.13 wps`): `"But on unsubsidized loans it runs daily. A year paused adds eighteen hundred."`
  - Line 4 (`18.64 -> 24.00`, `5.36 s` raw, `12 w`, `2.24 wps`): `"When deferment ends, the funnel tips. Unpaid interest capitalizes straight into principal."`
  - Line 5 (`24.30 -> 30.65`, `6.35 s` raw, `13 w`, `2.05 wps`): `"Now your loan charges interest on interest every month for a decade. Generous."`
  - Line 6 (`31.21 -> 37.48`, `6.27 s` raw, `14 w`, `2.23 wps`): `"Eighteen hundred joins principal. On the federal chart, capitalizing it adds five hundred ninety-eight."`
  - Line 7 (`37.78 -> 42.09`, `4.31 s` raw, `12 w`, `2.78 wps`): `"So deferment was never a free pause. It builds a bigger principal."`
  - Line 8 (`42.39 -> 48.76`, `6.37 s` raw, `13 w`, `2.04 wps`): `"Pay interest before deferment ends. Tip the funnel aside, or opt out. Otherwise..."`
- **QC (`qc.json`):** `lufs: -15.9`, `true_peak: -2.4 dBTP`, `still_pct: 38.3%`, `max_hold_s: 0.77` at `4.3 s`, `ssim_open: 0.9211`, `ssim_noir: 0.9172`, `fails: []`.
- **Critic Pass 1:** `REVISE` -> fixes applied (Line 6 `IF INTEREST PAID` / `IF CAPITALIZED` labels, expanded `shot.key` `46,46,92` + `numY: 865`, `oneTake.sheets[0].x: 2970`) -> `SHIP` (`composition: 4, light: 4, type: 4, texture: 4, motion: 4, props: 4`).
- **Critic Pass 2:** `SHIP` (`composition: 3, light: 4, type: 4, texture: 4, motion: 4, props: 4, sound: 4`). Non-blocking composition note: Line 8 tipped funnel spout reaches `x ≈ 1055 px` (`x 975+` IG UI rail) under tight `pullFrame` `[92, 420, 860, 1135]` after `45.90 s` (text remains unobscured; noted in `gaps.md` for widening `pullFrame` right bound in future builds).

