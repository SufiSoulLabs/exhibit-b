# Exhibit B 015: the scale in your mortgage (row 1 of the amortization schedule)

**For the owner, first (doubts and flags):**
- **The loan is a worked example built from two sourced figures plus one assumption.** Price = the Census median
  sales price of new houses sold in October 2026 ($391,300). Down payment = 20% (the CFPB's no-PMI threshold), so
  the loan is $313,040. Rate = Freddie Mac's 30-year fixed average for the week of December 10, 2026 (7.23%).
  Your own loan, price, down payment and rate will differ. On screen the sub line reads `30-YR FIXED // 7.23% //
  $313,040`.
- **Census figure: new houses only, October 2026, and Census itself gives it a ±10.9% margin** on the month-on-month
  change. Existing-home medians differ.
- **Principal and interest only.** Real monthly bills usually add property tax and insurance (escrow), and some add
  PMI; none of that is in the $2,131.24.
- **Prepayment:** the fix (an extra $200 a month to principal) assumes no prepayment penalty. The CFPB notes some
  loans have one (usually on paying off the whole balance within 3 to 5 years). Check the note before paying extra.
- **Rounded figures in the voice.** The voice and captions say $386,000 (exact $385,564, interest through row 245)
  and $454,000 (exact $454,206, 360 rows). On screen these two counters carry a "≈" and match the caption; the
  documents (the hook card and the noir schedule row) show the exact $454,206. ep005 did the same with $14,000 /
  $14,112.
- **"Year 21":** the principal part first exceeds the interest part in row 246 (month 246 = year 21, 20.5 years in).
- **"7 years sooner":** with $200 extra a month, principal first exceeds interest in row 162 (246 − 162 = 84 months)
  and the loan is paid off in 276 months instead of 360 (also 84 months). Interest saved: about $124,684 (not on
  screen).
- **"For twenty years you're not buying the house":** rhetorical; through row 245 (20.4 years) most of every
  payment is interest. Equity still grows from month 1 (by $245.17 in row 1).
- **The schedule is a recreation** (`MORTGAGE SCHEDULE #015`, `HALLOWAY HOME LOANS`, `SCHED · 015-A/B` are
  fictional exhibit labels); the numbers on it are computed from the sources below.
- **No speech recognition here:** the voice was checked by line durations and words/s only.
- **No highlight comparison** (no chunk carries two highlights).

## Sources (read directly, 13.12.26)
1. **30-year fixed rate, 7.23%:** Freddie Mac, Primary Mortgage Market Survey, https://www.freddiemac.com/pmms
   - Quote: "The 30-year fixed-rate mortgage averaged 7.23% as of December 10, 2026, up from last week when it
     averaged 7.21%."
2. **Median new-house price, $391,300:** U.S. Census Bureau, New Residential Sales (current release),
   https://www.census.gov/construction/nrs/current/index.html
   - Quote: "The median sales price of new houses sold in October 2026 was $391,300."
3. **20% down:** CFPB, "What is private mortgage insurance?",
   https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/
   - Quote: "You might consider saving up the money to make a 20 percent down payment. When you pay 20 percent down,
     PMI is not required with a conventional loan."
4. **How the split works:** CFPB, "What is amortization and how could it affect my loan?",
   https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-loan-en-1943/
   - Quote: "Each month, part of your monthly payment goes toward paying off the principal and part pays interest on
     the loan. ... Over time, as you pay down the principal, you owe less interest each month, because your loan
     balance is lower. This means that over time, more of your monthly payment goes to paying down the principal."
5. **Prepayment penalty caveat:** CFPB, "What is a prepayment penalty?",
   https://www.consumerfinance.gov/ask-cfpb/what-is-a-prepayment-penalty-en-1957/

## Arithmetic (checked by plan_check from episode.json "math"; r = 7.23% / 12)
- Loan: $391,300 × 0.8 = **$313,040**.
- Payment: 313,040 × r / (1 − (1 + r)^−360) = **$2,131.24**.
- Row 1: interest 313,040 × r = **$1,886.07**; principal 2,131.24 − 1,886.07 = **$245.17**.
- Crossover: row 245 principal $1,061.73 < half the payment ($1,065.62); row 246 $1,068.11 > it. **Row 246, year 21.**
- Interest through row 245: 245 × 2,131.24 − (313,040 − balance after 245) = **$385,564** (said "$386,000").
- Total interest, 360 rows: 360 × 2,131.24 − 313,040 = **$454,206** (said "$454,000").
- Extra $200 (payment $2,331.24): balance after 275 rows $1,462 > 0, after 276 rows < 0, so paid off in **276
  months**; principal first beats interest in **row 162**. 360 − 276 = 246 − 162 = **84 months = 7 years**.

## Caption
Row one of your mortgage schedule pays you $245. The bank gets $1,886.

On a 30-year loan at 7.23% (a $391,300 new house, 20% down), the payment doesn't tip toward principal until year 21, and 30 years of rows add up to $454,206 in interest. An extra $200 a month tips it 7 years sooner, if your loan has no prepayment penalty. Example figures; read your own schedule.

#mortgage #homebuying #personalfinance #exhibitb
