# Exhibit B 006: the umbrella on your bank statement (overdraft fees)

**For the owner, first:**
- **The exhibit is fictional.** "CHECKING STATEMENT #006", the bank name, form and file labels (006-A/B) are
  exhibit labels. The statement shows one $26.00 debit card purchase on an empty account, a $35.00 overdraft fee,
  an ending balance of −$61.00 and 3 days overdrawn: the CFPB's typical case, filled in.
- **There is no federal overdraft fee cap today.** The $35 / under $26 / three days figures come from the CFPB's
  press release of Jan. 17, 2024, which proposed an overdraft rule. The CFPB finalized it on Dec. 12, 2024
  (89 FR 106768, effective date Oct. 1, 2025), and Congress disapproved it: Public Law 119-10 (S.J. Res. 18),
  approved May 9, 2025, says the rule "shall have no force or effect". The episode cites only the three figures,
  never the rule, and nothing in the script or caption implies a cap. (eCFR still displayed § 1026.62 "Overdraft
  credit" on 12.07.26: a publication lag; the Public Law controls.) "$35" is what large banks (over $10 billion in
  assets) *typically* charged in the CFPB's 2024 data; some banks charge less or none.
- **"Under $26":** the CFPB says the majority of debit card overdrafts are *for less than* $26. The episode uses $26
  as the worked example. A smaller purchase gives a higher rate, so 16,378% is, if anything, an understatement.
- **"16,378% a year" is our arithmetic, not a CFPB figure.** It prices the $35 fee as a finance charge on a $26 loan
  for 3 days, annualised without compounding (an APR, not an APY). The CFPB release calls overdraft an "overdraft
  loan" and asks for "interest rate disclosures"; banks do not print an APR on the fee (hence "APR · NOT PRINTED").
- **The fix applies to ATM and one-time debit card transactions only** (Regulation E, 12 CFR 1005.17). Without the
  opt-in, the bank may not charge an overdraft fee on those. Checks, ACH and recurring debit payments can still
  overdraw with a fee. Revoking does not refund fees already charged. Said in the caption.

## Sources (read, 12.07.26)
1. CFPB newsroom, "CFPB Proposes Rule to Close Bank Overdraft Loophole that Costs Americans Billions Each Year in
   Junk Fees" (Jan. 17, 2024)
   https://www.consumerfinance.gov/about-us/newsroom/cfpb-proposes-rule-to-close-bank-overdraft-loophole-that-costs-americans-billions-each-year-in-junk-fees/
   "These institutions typically charge $35 for an overdraft loan, even though the majority of consumers' debit card
   overdrafts are for less than $26, and are repaid within three days." → **$35**, **$26**, **3 days**.
2. CFPB, Regulation E, 12 CFR 1005.17, "Requirements for overdraft services"
   https://www.consumerfinance.gov/rules-policy/regulations/1005/17/
   (b)(1): "a financial institution holding a consumer's account shall not assess a fee or charge on a consumer's
   account for paying an ATM or one-time debit card transaction pursuant to the institution's overdraft service,
   unless the institution: ... (iii) Obtains the consumer's affirmative consent, or opt-in"
   (f): "A consumer may also revoke consent at any time in the manner made available to the consumer for providing
   consent." Commentary 17(f): revoking "does not require the financial institution to waive or reverse any overdraft
   fees assessed ... prior to" it.
3. Public Law 119-10 (S.J. Res. 18), approved May 9, 2025
   https://www.govinfo.gov/content/pkg/PLAW-119publ10/html/PLAW-119publ10.htm
   "Congress disapproves the final rule submitted by the Bureau of Consumer Financial Protection relating to
   ``Overdraft Lending: Very Large Financial Institutions'' (89 Fed. Reg. 106768 (December 30, 2024)), and such rule
   shall have no force or effect." With the CFPB's final-rule page (issued Dec. 12, 2024; effective date Oct. 1, 2025):
   https://www.consumerfinance.gov/rules-policy/final-rules/overdraft-lending-very-large-financial-institutions-final-rule/
4. Supporting (not quoted on screen): CFPB Data Point, "Checking account overdraft" (July 2014): "the median amount
   that leads to an overdraft fee is $24" (debit card); "more than half becoming positive within three days".
   https://files.consumerfinance.gov/f/201407_cfpb_report_data-point_overdrafts.pdf

## Arithmetic (checked by `plan_check.py` from episode.json "math")
- You paid: 26 + 35 = **$61** (on the counter card and in line 5; the statement's ending balance −$61.00 assumes $0
  before the purchase)
- APR: fee ÷ amount × (365 ÷ days) = 35 ÷ 26 × 365 ÷ 3 = 1.3462 × 121.67 = 163.78 → **16,378%** (said "sixteen
  thousand, three hundred seventy-eight percent"; same figure on the flash-forward, the noir card and the caption)

## Caption
Your bank statement has a line most people pay without reading: the overdraft fee.

Big banks typically charge $35, and most debit card overdrafts are under $26, repaid within 3 days (CFPB). Priced as a loan, that's about 16,378% a year.
The fix: overdraft fees on ATM and one-time debit card purchases need your opt-in (Reg E). You can revoke it any time. Checks and autopay can still overdraw.

#overdraft #banking #personalfinance #moneytips #fees
