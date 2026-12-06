# Case 003: Credit card minimum payment (fact sheet)

**For the owner:** nothing doubtful. One thing to know: the $5,000 balance is an illustration (not a statistic). The APR is the Fed's average for accounts charged interest.

## Sources (read 2026-12-06)
1. **Fed G.19 Consumer Credit**, released Nov 6, 2026. Credit card plans, accounts assessed interest: **22.36%** (Aug 2026).
   https://www.federalreserve.gov/releases/g19/current/default.htm
2. **Reg Z, 12 CFR 1026.7(b)(12)**: every card statement must show the bold "Minimum Payment Warning: If you make only the minimum payment each period, you will pay more in interest and it will take you longer to pay off your balance", the minimum-only payoff time and total cost, and the payment that clears the balance in 36 months, with its total cost and savings.
   https://www.ecfr.gov/current/title-12/chapter-X/part-1026/subpart-B/section-1026.7
3. **Chase cardmember agreement** (CFPB credit card agreement database, Q2 2026): the minimum is "the larger of: (a) $40 ... or (b) the sum of: (i) 1% of the new balance ... PLUS (ii) any periodic interest charges and late fees we have billed you".
   https://files.consumerfinance.gov/a/assets/credit-card-agreements/pdf/Q22026/JPMORGAN_CHASE_BANK_NATIONAL_ASSOCIATION/COL00040-271320.pdf

## Arithmetic
Balance $5,000, APR 22.36%, monthly rate r = 0.2236 / 12 = 1.863%. No new charges, no fees.
- **Month 1 minimum:** interest 5,000 × r = $93.17; 1% of balance = $50.00; total **$143.17** (> $40). Spoken "a hundred forty-three".
- **Minimum only:** recomputed each month as max($40, 1% of balance + interest). Paid off in **184 months (15.3 years)**. Total paid $12,596, interest **$7,596**. Spoken "fifteen years", "seventy-six hundred".
- **36 months:** payment = 5,000 × r / (1 − (1 + r)^−36) = **$191.88** (spoken "a hundred ninety-two"). Total $6,908, interest $1,908.
- **Kept:** 7,596 − 1,908 = **$5,688** (spoken "about fifty-seven hundred"; on screen ≈ $5,688).
- Simulation uses APR/12 monthly; issuers compound daily under Appendix M1, so a real statement's figures differ slightly.

## Caption
The most honest thing your bank will ever say is printed in a box on your statement.
Minimum payments on $5,000 at 22%: 15 years and $7,600 in interest. $192 a month: 3 years.
The box tells you both numbers. Read it.
#creditcard #personalfinance #debtfree #moneytips #creditcarddebt
