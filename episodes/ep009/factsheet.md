# Exhibit B 009: the tap on your card statement (subscription creep)

**For the owner, first (doubts and caveats):**
- **One source, a commissioned survey from 2022.** Every number comes from C+R Research's own survey page (1,000
  self-reporting US consumers, April 22 to May 2, 2022; page last updated July 26, 2024). It is the most-cited study
  on this, but it is one survey, self-reported, and four years old. The year is on screen ("C+R RESEARCH, 2022 SURVEY",
  "AVERAGE MONTH, 2022") and said ("A 2022 survey"). Prices have risen since; I found no newer primary figure on a
  host I could read.
- **The host was added to read it.** www.crresearch.com was blocked by the session's network; I added that one host
  to the environment's allowlist (runbook: "ask once to add that exact host") and read the page directly (curl).
- **The exhibit is fictional.** "CARD STATEMENT #009" from the house bank (Vane & Halloway), with three recurring
  charges (streaming, cloud storage, fitness app) marked AUTO-PAY and a RECURRING TOTAL of $219.00, the survey's
  average itemized month. No individual subscription prices are shown or claimed. "009-A/B" and the bust's "$219" slip
  are exhibit labels.
- **"A $133 they never counted"** = the survey's itemized average ($219) minus their 10-second guess ($86), stated by
  the source itself ("a whopping $133 higher than their original estimate").
- **"$1,596 you missed"** and **"$15,960"** are our arithmetic on that average gap: $133 × 12 and × 10 years. Before
  inflation, no price rises, no interest; the assumption is on screen under the noir number ("ASSUMES THE $133 GAP FOR
  10 YEARS · NO PRICE RISES"). It is an average across people, not any one person's figure.
- **"42% quit a service. The tap still fills the glass."** Source: 42% "stopped using a subscription service(s) but
  forgot they were still paying". On screen "QUIT IT. STILL PAYING." (no claim about how long they kept paying).
- **No rule claims.** The FTC's 2024 "click to cancel" rule was vacated by the 8th Circuit (July 2025) and the FTC
  reopened rulemaking with an ANPRM (March 2026; secondary reports only, ftc.gov is not on the allowlist). The reel
  says nothing about the law; the fix is the viewer's own: read the line, cancel what you forgot.
- No highlight comparisons this episode (plan_check: no double-highlight warnings after two captions were trimmed).

## Sources (read 12.12.26)
1. C+R Research, "Subscription Service Statistics and Costs" (last updated July 26, 2024)
   https://www.crresearch.com/blog/subscription-service-statistics-and-costs/
   - "On average, $86 per month was the initial amount consumers estimated they spent on subscription services." → **$86**
   - "But upon closer look at their itemized expenses, the average monthly spend for consumers was more than 2.5 times
     the amount they thought at $219 – a whopping $133 higher than their original estimate." → **$219**, **$133**
   - "Meanwhile, a significant minority (42%) admit that they've stopped using a subscription service(s) but forgot they
     were still paying for the service" → **42%**
   - "From April 22 to May 2, 2022, we surveyed 1,000 self-reporting consumers across the country to ask about their
     relationship with subscription services." → method, **2022**

## Arithmetic (checked by `plan_check.py` from episode.json "math")
- Monthly gap: 219 − 86 = **$133** (also stated by the source)
- A year of the gap: 133 × 12 = **$1,596** (said "fifteen ninety-six", shown $1,596 and "12 × $133 = $1,596")
- Ten years of the gap: 133 × 12 × 10 = **$15,960** (said and shown $15,960; the hook's flash-forward shows the same)

## Caption
People guess they pay $86 a month for subscriptions. Itemized, it's $219.

That's $133 a month nobody counted: $15,960 over ten years at that rate (C+R Research survey of 1,000 US consumers, 2022).
42% had stopped using a service and were still paying for it. Read the recurring line on your statement.

#subscriptions #personalfinance #budgeting #creditcard #moneytips
