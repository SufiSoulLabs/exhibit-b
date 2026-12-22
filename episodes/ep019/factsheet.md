# Exhibit B 019: the TV on your no-interest deal (deferred interest)

**For the owner, first (doubts and flags):**
- **$65 is the CFPB's own worked example, not a typical bill.** The example: a $400 TV on a "no interest if paid in full in 12 months" deal, $25 paid every month, 25% purchase APR, $100 left when the promotion ends, $65 of back-interest, $165 owed. The CFPB labels it "just an example. An actual billing statement might be slightly different." The voice says "in the regulator's example" (line 6), and the screen labels it CFPB EXAMPLE from line 1 (the document's sub-line and the tag).
- **The CFPB page's monthly figures are loose.** It describes the first month's recorded interest as "roughly $8" and the second as "roughly $7", and its total is $65. Interest at 25%/12 on each month's opening balance ($400 falling $25 a month to $125) sums to $65.62, which matches the stated $65. The TV's screen tally on line 5 follows that schedule, scaled to land on $65 exactly; its mid-roll numbers ($15, $41, $51...) are our arithmetic on the CFPB's inputs.
- **The example source sits in the CFPB's archive** (blog of 08.06.2017, page modified 25.06.2026). The mechanism (interest back to the original date of the charge, figured on each month's balance) is confirmed on the CFPB's current Ask CFPB page (reviewed 22.01.2024).
- **Rule W13, the loss within 3 s, is not met.** The approved script says the $65 at ~5.9 s, and with the cold open retired (S4, 21.12.26) the screen shows it at ~5.1 s (the tag). This is a known cost of the retired cold open. plan_check warns.
- **Line 3's `doc_marks` repeats ep018's line-3 device.** It is a plain read of two figures on the evidence (the promo row and the 12-month term); varying it would add a device for a line whose job is the document itself.
- **The card statement on screen is a recreation** (`CARD STATEMENT #019`, `MERCER & VANE CARD SERVICES`, `PROMO · 019-A/B` are fictional exhibit labels). Its rows quote only the CFPB example's figures.
- **Licensed burn/flare Foley:** freshly downloaded for this episode via Higgsfield (Epidemic Sound match, 7.54 s at 187 kbps; paper, 17.47 s at 280 kbps; 320 asked), built with `engine/make_burn.py` into `build/sfx/flare.wav` and `burn.wav`. Not committed, not reused.
- **Voice:** Ryan, tempo 1.06, seed 7: the exact read the owner heard and liked on 21.12.26 (line 5 re-voiced once to drop "quietly", for W1). No speech recognition here: checked by durations and words/s only.
- **No highlight comparison:** no caption chunk carries two highlights.

## Sources (read directly, 21.12.26)
1. **The "if", the example, the recorded-not-charged mechanism, the minimum payment:** CFPB, "How to understand special promotional financing offers on credit cards" (archive blog, 08.06.2017), https://www.consumerfinance.gov/archive/blog/how-understand-special-promotional-financing-offers-credit-cards/
   - "Look for the “if.” ... Deferred interest offers use language like “No interest if paid in full within 12 months.” The “if” means you could end up paying more than you expected."
   - "Here’s an example based on buying a $400 TV ... Please note the following calculation is just an example. An actual billing statement might be slightly different."
   - Table: "Purchase amount $400 ... (assume payment of $25 per month) $300 ... Remaining principal balance after promo ends $100 ... Interest rate during the promotional period 0% 25% Accrued interest during the first 12 months $0 $65 ... Amount you owe at the end of the promotional period $100 $165"
   - "records the interest charge, roughly $8. But, this interest is not charged yet. ... So all the charges that were recorded and not yet charged are now added together"
   - "The minimum payment due is usually not enough to pay off the balance by the end of the period."
2. **Back to the original date; each month's balance:** CFPB, Ask CFPB en-40 (reviewed 22.01.2024), https://www.consumerfinance.gov/ask-cfpb/i-got-a-credit-card-promising-no-interest-for-a-purchase-if-i-pay-in-full-within-12-months-how-does-this-work-en-40/
   - "you could have to pay all of the interest that you expected to be deferred. That means you would owe all of the interest back to the original date of the charge."
   - "Usually, the interest is calculated based on the balance you owed in each month since you first made the purchase."

## Arithmetic (checked by plan_check from episode.json "math")
- Paid during the promotion: `12 × $25 = $300`; left over: `$400 − $300 = $100`.
- Back-interest: balances $400 → $125 (12 months), `(400 + 125) / 2 × 12 × 25% / 12 = $65.62` (the CFPB's $65).
- Owed at the end: `$100 + $65 = $165`.

## Caption
Deferred interest: how a "no interest if paid in full" deal bills you a year of interest.

Leave anything unpaid at the end and the interest goes back to the day you bought it. The CFPB's example: a $400 TV at $25 a month leaves $100, plus $65 of back-interest.
Find the end date and clear the balance before it. The minimum usually won't. (Example figures; your card's terms decide.)

#deferredinterest #creditcards #personalfinance #moneytips #exhibitb
