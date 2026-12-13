# Exhibit B 014: the trap in your offer letter (The vesting cliff)

**For the owner, first (doubts and flags):**
- **The $100,000 grant, 48-month schedule and 1-year cliff are an illustrative example**, not a statistic. The offer
  letter (`OFFER LETTER #014`, `HALLORAN & PIKE, INC.`, `OFFER · 014-A/B`) is a fictional exhibit. On screen the grid's
  sub line says `EXAMPLE · $100,000 VESTING MONTHLY` and the noir line says `EXAMPLE · $100,000 GRANT · MONTH 11`.
  Real cliffs, schedules and grant sizes vary by offer; some companies waive or shorten the cliff (for example in
  layoffs). The reel says "the plan says", not "every plan says".
- **The clause on screen is real, the company is not named on screen.** `FORM OF RSU AWARD AGREEMENT · §2.4` quotes
  Airbnb's form RSU award agreement (2020 Incentive Award Plan), filed with the SEC as Exhibit 10.14(c) to its 2020
  Form S-1. Critic pass 1 caught that my first choice, the 2018 plan's §4.6.1, is a post-termination *exercise*
  clause, not a forfeiture clause; it was replaced before the render. Reason for not naming the company: Airbnb
  publicly waived the cliff in its May 2020 layoffs (the critic recalled this from memory; I did not verify it), so
  pinning "layoffs included" on them would be unfair and invite the obvious reply.
- **"Layoffs included"** is our reading of "Termination of Service for any or no reason": a layoff is a termination of
  service. The quoted agreement does not use the word "layoff".
- **Not tax or legal advice:** RSUs vs options differ (options also have a post-termination exercise window); this
  reel only covers the cliff.
- **No speech recognition in this environment:** numbers checked by line durations and words/s from build_timeline.
- **BLS tenure figure dropped:** I wanted "one worker in five has under a year in the job" (BLS Employee Tenure).
  www.bls.gov was added to the allowlist but the site itself refuses automated reads (403 Access Denied), so line 5
  was rewritten around the forfeiture clause instead. No number from BLS is used.
- **Highlight comparison note:** no chunk carries two highlights.

## Sources (read directly, sec.gov, 13.12.26)
1. **Unvested RSUs are forfeited on termination for any reason:** Airbnb, Inc. 2020 Incentive Award Plan, Global
   Restricted Stock Unit Award Grant Notice and Agreement (form), Exhibit 10.14(c) to Form S-1 (2020).
   - Quote: "2.4 Forfeiture, Termination and Cancellation upon Termination of Service . Notwithstanding any contrary
     provision of this Agreement or the Plan, upon the Participant’s Termination of Service for any or no reason, all
     Restricted Stock Units which have not vested prior to or in connection with such Termination of Service shall
     thereupon automatically be forfeited, terminated and cancelled as of the applicable Termination Date"
   - https://www.sec.gov/Archives/edgar/data/1559720/000119312520294801/d81668dex1014c.htm
2. **Forfeited shares go back into the pool for new awards:** Airbnb, Inc. 2020 Incentive Award Plan, Exhibit 10.14(a).
   - Quote: "5.2 Share Recycling . (a) If all or any part of an Award or Prior Plan Award expires, lapses or is
     terminated, ... canceled without having been fully exercised or forfeited, ... the unused Shares covered by the
     Award or Prior Plan Award will, as applicable, become or again be available for Awards under the Plan."
   - https://www.sec.gov/Archives/edgar/data/1559720/000119312520294801/d81668dex1014a.htm

## Arithmetic (checked by plan_check from episode.json "math")
- Schedule: 4 years × 12 = **48 months**; cliff 1 year = **12 months**; last month before it: 12 − 1 = **11**; first
  after it: 12 + 1 = **13** (the fix's "LAST DAY · MONTH 13").
- With the cliff, leaving in month 11 vests **$0**.
- Without a cliff (monthly vesting, 1/48 a month): $100,000 × 11 / 48 = $22,916.67 → **$22,917** (spoken "twenty-two
  thousand nine seventeen"; same figure in the hook, line 4 and the noir payoff).

## Caption
Your offer letter's vesting line has a trap in it, and it's set for month eleven.

On a $100,000 RSU grant vesting over 4 years with a 1-year cliff, quitting (or being let go) in month 11 vests $0. Monthly vesting would have given you $22,917 by then. Unvested shares go back into the company's pool for the next hire. Example figures; check your own grant.

#equity #rsu #startupjobs #personalfinance #exhibitb
