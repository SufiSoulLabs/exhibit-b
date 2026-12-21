# ep019 script draft: deferred interest (issue #13, 21.12.26)

First script written for the screen-off test from the start, and the first without the cold open (S4 retired).
Status: **W2 PASS** (4 fresh readers in a row); **owner by ear 21.12.26: "It's nice"** (Ryan preview). Not yet an episode: no episode.json,
props or render.

Topic: "no interest if paid in full" card deals (deferred interest). Evidence: the promo line on the card statement,
`NO INTEREST IF PAID IN FULL IN 12 MONTHS`. Betrayal (W14): you pay every month, on time, and still owe a year of
back-interest.

## Spoken (8 lines, 103 words, 39.5 s of Ryan at tempo 1.06)
1. Your statement says no interest if paid in full. Fall short? Sixty-five dollars.  (5.7 s)
2. You put a new TV on that card and pay every month. Responsible.  (4.2 s)
3. Paid in full means all of it, within twelve months.  (3.9 s)
4. Leave anything unpaid, and the interest reaches back to the day you bought it.  (5.3 s)
5. All year, the card was counting interest on whatever you still owed. Patient.  (5.2 s)
6. In the regulator's example, a hundred left over brings sixty-five, a whole year's worth.  (6.7 s)
7. So it was never a free loan. It was interest on a timer.  (4.0 s)
8. Find the end date. Pay it all off early, not the minimum. Otherwise...  (4.5 s)

plan_check's own functions on these lines: 3 spoken numbers (sixty-five, twelve, hundred), hook 13 words, no
symbols in `spoken`, no banned or W4 phrases. Punch: `Responsible.`, `Patient.`

- `send`: to a friend who just bought something on a 12-month no-interest deal; says "wait, if you don't pay off the
  whole thing in 12 months they charge you interest back to the day you bought it?" (all 3 passing readers' Q5 said this).
- `figures`: headline `$65`; screen `$400`, `$25/mo`, `25% APR`, `$100` (the price and the APR live on the statement only).
- Villain (proposed, not in props.md yet): a brass kitchen timer, wound on line 2, ticking under the statement in
  act 2, rings on line 6 (the back-interest lands), put away face-down in the fix. The voice names it once, on line 7.

## Sources (read 21.12.26)
- CFPB, "How to understand special promotional financing offers on credit cards" (archive blog, 2017; page modified
  25.06.26): https://www.consumerfinance.gov/archive/blog/how-understand-special-promotional-financing-offers-credit-cards/
  - "Deferred interest offers use language like “No interest if paid in full within 12 months.”"
  - "interest going back to the date of the purchase will be added on top of the remaining balance."
  - The example (a $400 TV, $25 a month, 25% during the promotion): "you will owe $165 after the promotional period
    ends - $100 on the TV itself and another $65 in interest charges." The page labels it "just an example".
  - "The minimum payment due is usually not enough to pay off the balance by the end of the period."
- CFPB, Ask CFPB en-40 (reviewed 22.01.24): https://www.consumerfinance.gov/ask-cfpb/i-got-a-credit-card-promising-no-interest-for-a-purchase-if-i-pay-in-full-within-12-months-how-does-this-work-en-40/
  - "That means you would owe all of the interest back to the original date of the charge."
- Math: the balance falls $400 → $125 over 12 payments of $25; 25%/12 on each month's balance sums to $65.62 (the
  CFPB's $65); $400 − 12 × $25 = $100 left over.

For the owner (F5): $65 is the CFPB's labelled example, and the voice says so ("the regulator's example"); the screen
must label it too. The source page is in the CFPB's archive (2017). The rule it describes is still current (en-40,
2024), but the episode should cite en-40 for the mechanism and the archive page only for the example.

## Screen-off runs (docs/critic_prompt.md pass 0, a fresh reader each time, spoken lines only)
| Draft | Verdict | Flags | Changed next |
|---|---|---|---|
| 2 | PASS (2, at the limit) | L1 unclear "it"; L6 "C.F.P.B." by ear | name the statement, "the regulator", tie the example to the TV |
| 4 | PASS (2) | L1 "that if" as a noun; L5 whose "it" | "Fall short?"; "the card was"; say the amount left over |
| 5 | PASS (2) | L1 teaser; L6 $65 on $100 sounds like 65% | L6 "a whole year's worth" |
| 6 | **PASS (1)** | L6 dense, "brings" (L1 teaser noted, not counted) | L5 lost "quietly" for W1 (7.3 s → 5.2 s) |

What the runs taught (for the next script): the hook's teaser is always noticed, and it is acceptable when a later line
pays it off. Line 6, the line where the number lands, is the hardest. A number said beside its condition ($65 when
$100 is left) needs the reason in the same breath, or it sounds wrong.
Open: line 6 is still the densest line. If the owner's ear agrees, try
"In the regulator's example, that's sixty-five dollars of back interest, on a hundred left." and re-test.
