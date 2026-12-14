# Exhibit B 018: the funnel on your student loan (capitalized student-loan interest)

**For the owner, first (doubts and flags):**
- **FSA's $30,000 / 6% / 12-month deferment comparison is a federal regulatory form example, not a national average balance:** Federal Student Aid's *In-School Deferment Request* Capitalization Chart (OMB No. 1845-0011) models a $30,000 unsubsidized loan at a 6% fixed interest rate entering a 12-month deferment when repayment begins, assuming repayment under the 10-year (120-payment) Standard Repayment Plan. For context, 2026-27 federal Direct Unsubsidized Loan fixed rates are 6.52% (undergraduate) and 8.07% (graduate/professional), and actual balances, deferment lengths, and repayment plans vary.
- **Exact chart arithmetic vs rounded web summary ($598 vs "about $620"):** On the official Capitalization Chart PDF (`InSchoolDeferment-en-us.pdf`), total repaid is $41,767 when interest is paid as it accrues (120 x $333.06 + $1,800 accrued interest = $41,767.38) versus $42,365 when the $1,800 capitalizes to $31,800 (120 x $353.05 = $42,365.42). The exact extra interest-on-interest cost from capitalization alone is **$598** (`$42,365 - $41,767 = $598`, matching exact unrounded amortization `$598.04`). FSA's narrative webpage (`get-temporary-relief`) informally writes "about $620" (rounding from `$20 x 120 - $1,800 = $600`, or approximate monthly rounding). Under rule F5 ("when two honest numbers differ, use the smaller"), this reel uses **$598**.
- **Scope of capitalization on Direct Loans (34 CFR § 685.202(b) and post-2023 rules):** Under current FSA guidance, unpaid interest on Direct Loans managed by the U.S. Department of Education capitalizes after a deferment on an unsubsidized loan (and if a borrower leaves or no longer qualifies for income-based payments under IBR). Unpaid interest does not capitalize at the end of an initial 6-month post-school grace period or after a forbearance on Direct Loans, and never capitalizes on Direct Subsidized Loans (where the government pays deferment interest) or Federal Perkins Loans. Note also that under the One Big Beautiful Bill Act (Public Law 119-21), economic hardship and unemployment deferments are eliminated for loans made on or after July 1, 2027, and Direct Loans disbursed on or after July 1, 2026 move from Standard to the Tiered Standard Repayment Plan.
- **Opting out applies to automatic in-school deferment, not initial in-school status:** FSA's In-School Deferment guidance notes that borrowers who return to school at least half-time after using their 6-month grace period can opt out of an automatic in-school deferment to keep making payments (and can always pay accruing interest during any deferment or status).
- **The loan statement on screen is a recreation** (`LOAN STATEMENT #018`, `ALDER & VANE LOAN SERVICING`, `DL-018 · 018-A/B` are fictional exhibit labels).
- **Licensed burn/flare Foley (v2, downloaded 14.12.26):** freshly downloaded per-episode Epidemic Sound takes (`match.mp3` 7.54 s at 129 kbps, `paper.mp3` 17.47 s at 128 kbps; lower bitrate than 320 kbps asked, logged per R7c), compiled via `engine/make_burn.py` into `episodes/ep018/build/sfx/flare.wav` (1.30 s, -20.0 dB mean, -1.1 dB peak) and `burn.wav` (2.50 s, -20.2 dB mean, 0.0 dB peak); raw downloads removed and neither WAV is committed.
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

## Screen-Off Test (Pass 0, W2)
Blind fresh-agent test on ONLY the 8 spoken lines (`docs/critic_prompt.md`, Pass 0):

### Questions

**Q1 (Which document):**
- Quote: Line 1: `"Your student loan statement"` (also Line 2: `"Your bill"`).
- Answer: A student loan statement / bill.

**Q2 (What I lose: one amount, over what time or under what condition):**
- Quote: Line 1: `"That pause costs five hundred ninety-eight dollars."`; Line 3: `"On a thirty thousand dollar unsubsidized loan, daily interest still builds all year."`; Line 4: `"When deferment ends, that unpaid interest funnels into principal."`; Line 5: `"every month for a decade."`; Line 6: `"In Federal Student Aid's example, capitalizing that interest adds five hundred ninety-eight dollars extra."`
- Answer: $598 extra in Federal Student Aid's example, under the condition of pausing a $30,000 unsubsidized loan in deferment all year and letting unpaid interest capitalize when deferment ends, paid out over a decade of monthly interest-on-interest charges.

**Q3 (Why, in one sentence; what question lines 1–2 raise; which line answers it):**
- Quote: Line 1: `"Your student loan statement says zero due. That pause costs five hundred ninety-eight dollars."`; Line 2: `"Your bill shows zero in deferment. No interest seems to funnel into your loan. Harmless."`; Line 3: `"On a thirty thousand dollar unsubsidized loan, daily interest still builds all year."`; Line 4: `"When deferment ends, that unpaid interest funnels into principal. They call it capitalization."`; Line 5: `"Now your loan charges interest on interest every month for a decade."`; Line 6: `"In Federal Student Aid's example, capitalizing that interest adds five hundred ninety-eight dollars extra."`
- Why (one sentence): Daily interest keeps building all year on an unsubsidized loan during deferment, and when deferment ends that unpaid interest capitalizes into principal so the loan charges interest on interest every month for a decade.
- Question raised by lines 1–2: If my bill shows zero due in deferment and no interest seems to be added, how can that pause cost $598?
- Which line answers it: Lines 3–6 answer it together—Line 3 reveals daily interest still builds, Line 4 gives the core mechanism (capitalization into principal), Line 5 shows the resulting interest-on-interest compounding, and Line 6 ties it back to the $598 extra cost.

**Q4 (What I do tomorrow):**
- Quote: Line 8: `"Pay the interest before deferment ends, or opt out and keep paying."`
- Answer: Pay the accruing interest before deferment ends, or opt out of deferment and keep paying.

**Q5 (What I would type forwarding it to a friend):**
- Quote basis: Lines 1, 3, 4, 6, 8 (`"Your student loan statement says zero due."`, `"On a thirty thousand dollar unsubsidized loan, daily interest still builds all year."`, `"When deferment ends, that unpaid interest funnels into principal."`, `"capitalizing that interest adds five hundred ninety-eight dollars extra."`, `"Pay the interest before deferment ends, or opt out and keep paying."`).
- Text: "If your unsubsidized student loans are in deferment, $0 due isn't free—daily interest still builds and capitalizes into principal when deferment ends ($598 extra in Federal Student Aid's example), so pay the interest before it ends or opt out."

---

### Line-by-Line Flags

- **Line 2 — F2:** `"No interest seems to funnel into your loan."` Nobody says this aloud, and on first hearing without visuals it is unclear what "funnel into your loan" means before unpaid interest and principal are distinguished in Line 4. (The aside `"Harmless."` works fine as series style.)
- **Lines 1, 3, 4, 5, 6, 7, 8 — No flags:** Each sentence carries one clear idea, follows logically from the previous line, and is clear on first hearing. In Line 4 (`"that unpaid interest funnels into principal"`), naming both unpaid interest and principal makes the recurring verb immediately decodable; `"Generous."` (Line 5) and `"Otherwise..."` (Line 8) fit series style.

---

### Reasoning & Verdict

Q1 (`"Your student loan statement"`, Line 1), Q2 ($598 extra in Federal Student Aid's example on a $30,000 unsubsidized loan after a year of deferment capitalized over a decade, Lines 1 & 3–6), and Q4 (`"Pay the interest before deferment ends, or opt out and keep paying."`, Line 8) are all explicitly quoted in the spoken lines. Only 1 line (Line 2, F2) causes a first-time listener stumble, which is within the limit of at most 2 flagged lines.

---

Q1: Line 1 `"Your student loan statement"` (Line 2 `"Your bill"`) — your student loan statement/bill.
Q2: Lines 1, 3–6 `"five hundred ninety-eight dollars"` / `"adds five hundred ninety-eight dollars extra"` — $598 extra on a $30,000 unsubsidized loan paused in deferment all year after unpaid interest capitalizes and accrues interest on interest every month for a decade (Federal Student Aid's example).
Q3: Lines 3–6 — Daily interest still builds during deferment and capitalizes into principal when it ends so you pay interest on interest for a decade; lines 1–2 ask how a $0-due deferment can cost $598, answered across lines 3–6 (core mechanism in Line 4, compounding in Line 5, $598 total in Line 6).
Q4: Line 8 `"Pay the interest before deferment ends, or opt out and keep paying."` — pay the interest before deferment ends or opt out and keep paying.
Q5: "Deferment on an unsubsidized student loan isn't free—daily interest still builds and capitalizes into principal when it ends ($598 extra in Federal Student Aid's example), so pay the interest before deferment ends or opt out."
Flagged lines: Line 2 (F2)
Verdict: PASS

## Caption
Capitalized student loan interest adds $598 on a $30,000 loan after one year of deferment.

On unsubsidized federal loans, daily interest accrues during deferment and rolls into principal when the pause ends, raising the 10-year Standard payment from $333 to $353 a month in Federal Student Aid's 6% example.
Paying the interest before deferment ends, or opting out of an automatic in-school deferment, keeps principal from growing (example figures; loan terms vary).

#studentloans #studentloaninterest #deferment #personalfinance #exhibitb

## Render, QC and Critic (v2, 14.12.26)
- **Branch / Delivery:** `run-antigravity-ep018-v2` (resolves GitHub Issue #11 without merging to `main`), deliverable `exhibitb_018_v2.mp4` (`1,568 frames` at `30 fps` CFR, `1080x1920`, initial full render `1,844 s` + `--redo 5,8` `504/1568 frames` in `1,121 s`, `41/41` audio cues mixed).
- **Voice (`Ryan`, `tts_tempo: 1.1`):** `52.24 s` total duration, `44.58 s` raw speech across 8 lines / 107 spoken words (`hold +1.6 s` after `"due."` at `2.73 s`; flash-forward `3.73 -> 5.52 s = 1.80 s`). Only changed lines (`1, 2, 3, 4, 6, 8`) were re-voiced via GitHub Actions `render-reel`; Lines 5 and 7 reused unchanged from v1:
  - Line 1 (`1.00 -> 8.57`, `5.97 s` raw, `14 w`, `2.35 wps`, re-voiced): `"Your student loan statement says zero due. That pause costs five hundred ninety-eight dollars."`
  - Line 2 (`8.87 -> 13.81`, `4.94 s` raw, `15 w`, `3.04 wps`, re-voiced): `"Your bill shows zero in deferment. No interest seems to funnel into your loan. Harmless."`
  - Line 3 (`14.11 -> 18.91`, `4.81 s` raw, `13 w`, `2.70 wps`, re-voiced): `"On a thirty thousand dollar unsubsidized loan, daily interest still builds all year."`
  - Line 4 (`19.21 -> 25.06`, `5.85 s` raw, `13 w`, `2.22 wps`, re-voiced): `"When deferment ends, that unpaid interest funnels into principal. They call it capitalization."`
  - Line 5 (`25.36 -> 31.71`, `6.35 s` raw, `13 w`, `2.05 wps`, reused from v1): `"Now your loan charges interest on interest every month for a decade. Generous."`
  - Line 6 (`32.27 -> 38.96`, `6.69 s` raw, `14 w`, `2.09 wps`, re-voiced): `"In Federal Student Aid's example, capitalizing that interest adds five hundred ninety-eight dollars extra."`
  - Line 7 (`39.26 -> 43.57`, `4.31 s` raw, `12 w`, `2.78 wps`, reused from v1): `"So deferment was never a free pause. It builds a bigger principal."`
  - Line 8 (`43.87 -> 49.54`, `5.67 s` raw, `13 w`, `2.29 wps`, re-voiced): `"Pay the interest before deferment ends, or opt out and keep paying. Otherwise..."`
- **QC (`qc.json`):** `lufs: -16.0`, `true_peak: -2.3 dBTP`, `still_pct: 40.2%`, `max_hold_s: 0.73` at `3.9 s`, `ssim_open: 0.922`, `ssim_noir: 0.9247`, `fails: []`.
- **Critic Pass 1 (pre-render stills):** `REVISE` (`interest_funnel` noir `inset:0` haze clipped inside `L()` zoom + funnel rim above `y 300`, Line 2 arrow hit cone, Line 1 title held `0.35 s`) -> fixes applied (`64eb79b`) -> **SHIP** (`composition: 4, light: 4, type: 4, texture: 4, motion: 3, props: 4`).
- **Critic Pass 2 (full video + `--redo 5,8`):** `REVISE` (Line 4→5 bare card swap & lingering top overlays; Line 8 funnel spout/chunk width) -> fixed in `devices.js`, `build_timeline.py`, `episode.json` -> `--redo 5,8` -> **SHIP** (`composition: 4, light: 4, type: 4, texture: 4, motion: 4, props: 4, sound: 4`).
- **v1 History (superseded by v2):** Branch `run-antigravity-ep018`, `exhibitb_018_v1.mp4` (`89 MB`, `51.46 s`, `−15.9 LUFS` / `−2.4 dBTP`, Issue #11 flagged W2 hook/L2/L8 script defects, caption length, `"Generous."` clip, and Line 8 IG button overlap).
