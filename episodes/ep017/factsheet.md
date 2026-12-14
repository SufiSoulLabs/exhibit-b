# Exhibit B 017: the padlock on your policy illustration (whole life vs term insurance)

**For the owner, first (doubts and flags):**
- **NAIC age-35 comparison is a regulatory consumer-guide example, not a live quote:** NAIC's Consumer Life Insurance Guide compares a $100,000 death benefit at age 35 at $1,800/year for whole life versus $250/year for annual renewable term ($1,550/year difference, or 7.2x the term rate).
- **20-year extra premium ($31,000 = $1,550 x 20) uses NAIC's $1,550/year spread as a labelled example:** NAIC labels its $250 figure "annual renewable term," whose renewal rate rises with age; by contrast, a 20-year level term policy locks a fixed annual premium for the full 20-year period (NY DFS). Actual 20-year level term and whole life premiums depend on age, health class, insurer, and face amount.
- **Death-benefit exception:** NAIC states that on a standard whole life policy, beneficiaries collect no more than the stated death benefit regardless of accumulated cash value, and unpaid policy loans plus interest are subtracted. NAIC also notes the exception: some policies or riders pay both the death benefit and cash value, and participating policies can use non-guaranteed dividends to buy paid-up additions that raise the death benefit over time.
- **Early cash value:** NAIC's Standard Nonforfeiture Law (Model #808, Section 2B) sets statutory cash surrender value requirements after at least 3 full years of premiums for ordinary life insurance; individual contracts vary, and early surrender is costly (NAIC, CA DOI, NY DFS).
- **The policy illustration on screen is a recreation** (`POLICY ILLUSTRATION #017`, `ALDER & VANE MUTUAL LIFE`, `WL-17 · 017-A/B` are fictional exhibit labels).
- **Licensed burn/flare Foley:** freshly downloaded per-episode Epidemic Sound takes ("Fire, Ignite, Match Lighting, Close Fire Burst 01" and "Fire, Crackle, Paper, Burning, Several Pieces, Gentle"), built via `engine/make_burn.py` into `episodes/ep017/build/sfx/flare.wav` (1.30 s, -20.0 dB mean, -1.1 dB peak) and `burn.wav` (2.50 s, -20.2 dB mean, 0.0 dB peak); raw downloads removed and neither WAV is committed.
- **No speech recognition here:** the voice is checked by line durations and words/s only.
- **No highlight comparison:** no caption chunk carries two highlights.

## Sources (read directly, 14.12.26)
1. **Whole life vs term age-35 comparison ($1,800 vs $250 = $1,550/yr on $100,000 death benefit) and cash value at death:** National Association of Insurance Commissioners (NAIC), "Life Insurance", https://content.naic.org/consumer/life-insurance.htm
   - Quote: "Example: $100,000 death benefit at age 35 Annual whole life premium: $1,800 Annual renewable term premium: $250 Difference: $1,550 ... Buy term. You keep the difference."
   - Quote: "What happens to the cash value in my policy when I die? When you die, the insurance company will pay the death benefit. No matter how much cash value you may have had in the policy the moment before you died, your beneficiaries can collect no more than the stated death benefit. Any loans you have not repaid (plus interest) will be subtracted from the death benefit. ... The exception: some whole life policies pay both the death benefit and the cash value when you die."
2. **Statutory minimum nonforfeiture period (3 full years for ordinary life insurance):** NAIC, *Standard Nonforfeiture Law for Life Insurance* (Model #808, Section 2B), https://content.naic.org/sites/default/files/model-law-808.pdf
   - Quote: "upon surrender of the policy within sixty (60) days after the due date of any premium payment in default after premiums have been paid for at least three (3) full years in the case of ordinary insurance or five (5) full years in the case of industrial insurance, the company will pay, in lieu of any paid-up nonforfeiture benefit, a cash surrender value"
3. **Whole life cash value is a reserve; policy loans charge interest and reduce proceeds:** California Department of Insurance, *Life Insurance Guide*, https://www.insurance.ca.gov/01-consumers/105-type/95-guides/07-life/life-ins-guide.cfm
   - Quote: "To keep the premium level, the premium at the younger ages exceed the actual cost of protection. This extra premium builds a reserve (cash value) which helps pay for the policy in later years as the cost of protection rises above the premium. ... The cash value can be used as loan collateral for borrowing funds at the interest rate specified in the policy. Any outstanding loans are deducted from policy proceeds at death or at policy surrender."
4. **Level term locks fixed premiums for 5, 10, or 20 years; whole life cash value vs premiums paid:** New York State Department of Financial Services (NY DFS), "Life Insurance Information for Consumers", https://www.dfs.ny.gov/consumers/life_insurance
   - Quote: "This period could be as short as one year or provide coverage for a specific number of years such as 5, 10, 20 years ... Under a level term policy the face amount of the policy remains the same for the entire period. ... The premium stays the same each year. ... Sometimes, there is no correlation between the size of the cash value and the premiums paid."
5. **Policy illustrations show both guaranteed and non-guaranteed elements:** NAIC, "Life Insurance Illustrations" (Model #582), https://content.naic.org/insurance-topics/life-insurance-illustrations
   - Quote: "The basic illustration is used in the marketing of the policy and shows both guaranteed and non-guaranteed elements of the policy."

## Arithmetic (checked by plan_check from episode.json "math")
- Annual premium gap (NAIC age-35 $100,000 example): `$1,800 - $250 = $1,550/yr`.
- Whole life to term cost ratio: `$1,800 / $250 = 7.2x`.
- 20-year extra premium at NAIC's $1,550/yr spread (labelled example): `$1,550 x 20 = $31,000`.
- 20-year total level whole life premiums: `$1,800 x 20 = $36,000`.

## Caption
Whole life insurance costs more than 7x term for the same death benefit, and on a standard policy your family does not collect both the death benefit and the cash value.

In the NAIC's age-35 example for $100,000 of coverage, whole life runs $1,800 a year against $250 for starting annual renewable term, a $1,550 annual gap ($31,000 over 20 years at that spread). Standard nonforfeiture law requires no cash surrender value until three full years of premiums are paid, policy loans charge interest, and at death beneficiaries receive only the stated death benefit unless a rider or paid-up additions apply. Pricing a level term policy for the years your family needs coverage lets you keep the difference in your own account. Example figures; actual policy terms and rates vary.

#wholelifeinsurance #termlifeinsurance #lifeinsurance #personalfinance #exhibitb
