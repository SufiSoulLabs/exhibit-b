# ep014 test run (13.12.26, Claude cloud, supervised): runbook gaps

Each gap: what happened · what it cost · the runbook line that would have prevented it.
Two full renders (1 avoidable: gap 1). Critic 1 REVISE, critic 2 REVISE (fixed before delivery).

1. **refile_document's prop landed off frame.** I reordered line 8 so "Tie the trap shut" came before "Quit after",
   to give the fix prop time on screen. The device holds a tight camera on the letter until `newRow.word`, so a prop
   summoned before that word slides in clipped at the right edge, under the caption band. Critic 2's worst defect.
   The 2-s stills showed it at 45.2 s and I read it as an entrance.
   Cost: **one full render (~16 min)** + a critic pass.
   Line (§7 device notes): "refile_document: `newRow.word` must come BEFORE `prop.word` (the camera stays tight on
   the document until the new row), and `prop.word` must land ≥ 2 s before `clear` ('Otherwise' wipes the desk)."
   (plan_check could enforce both.)
2. **The fix prop showed for ~0.1 s.** In the first draft "trap." was the last word before "Otherwise…", and `clear`
   wiped the desk almost at once. Cost: a re-voice of line 8 + a stills round (~4 min). Line: as in gap 1.
3. **A source quote that didn't say the claim.** For "any reason springs the trap" I cited the Airbnb 2018 plan
   §4.6.1, "Terminated for any reason other than death, Disability or for Cause … may exercise … only … Vested Shares".
   That's an exercise clause, not a forfeiture clause, and it shows three exceptions under "any reason". Critic 1
   caught it; I replaced it with the form RSU agreement §2.4 ("Termination of Service for any or no reason … shall
   … be forfeited"). Cost: one critic round, ~10 min. Line (§3): "The quote must state the claim itself
   (forfeited, not 'may exercise only vested'); a clause about the next step over is not a source."
4. **A real company's clause on screen.** I put "AIRBNB … PLAN" on the slip and "Layoffs included" next to it.
   The critic recalled (from memory, unverified) that Airbnb waived its cliff in its 2020 layoffs. Cost: part of
   gap 3's round. Line (§3): "A real document on screen: show the form ('FORM OF RSU AWARD AGREEMENT §2.4'), not the
   company, unless the story is about that company; cite the company in sources and the fact sheet."
5. **BLS refuses automated reads.** Line 5 was built on BLS Employee Tenure ("one worker in five under a year"). The
   web-fetch agent couldn't reach it; I added www.bls.gov to the allowlist (one approval prompt) and the site still
   returned 403 Access Denied. The runbook's site-refused fallback worked (line rewritten). Cost: ~8 min + an
   environment change you approved. Line (§3): "Known to refuse automated reads even when allowlisted: www.bls.gov.
   Don't build a line on a BLS figure; use a host you can read."
6. **EDGAR reading route.** The web-fetch agent read a wrong Airbnb exhibit (a lease) and couldn't reach
   efts.sec.gov. curl with a User-Agent on www.sec.gov worked, with the filing folder
   `/Archives/edgar/data/<CIK>/<accession>/` listing every exhibit. Cost: ~4 min. Line (§3): "SEC filings: curl
   www.sec.gov with a User-Agent header; list a filing's exhibits from its Archives folder (full-text search,
   efts.sec.gov, is not reachable)."
7. **A wide prop sits low in a square PNG.** The trap's cut-out is 844×844 with the object in the bottom 71%, so at
   w 430 it read small and placed low. Cost: one stills round (~3 min). Line (§6): "Wide objects come back square
   with empty space above: read the alpha bbox (PIL `getbbox()`) and size/place by the object, not the PNG box (keep
   the PNG square: prop()'s floor shadow assumes it)."
8. **The villain's state change can't be generated.** Three seeds of a sprung trap (9, 10, 11) drifted in shape. The
   "change the plan after 3 seeds" rule worked (the fix became the same trap tied shut with red twine, drawn in PIL),
   but critic 1 still wanted the trap to spring on line 5. Cost: 3 prop calls (~3 min) + an unfulfilled upgrade.
   Line (§2, casting): "Pick a villain whose fix state is a pose (rotate/flip) or an added object (twine, a seal),
   never a mechanical state change (open → sprung): the generator can't hold the shape across states."
9. **Hold for a short word.** `hold 1.0` after "cliff." gave a 1.65 s flash-forward; 1.35 gave 2.0 s. Cost: one
   `--until 8` render (4 min) + a full stills redo. Line (§8 Opening): "a one-syllable hold word ('cliff.') starts at
   1.35, like a short number."
10. **Comment lines inside a device header.** I put the new device's comment between `  vest_grid: {` and
    `    family:`; plan_check reported "unknown device" four times. Cost: one check cycle (~1 min). Line (§7): "…then
    `    family:` on the very next line (comments go above `  name: {`)."
11. **`chunk: 2` didn't separate "Otherwise…".** On line 8 the chunker still grouped "not before. Otherwise…" (it
    breaks on sentence ends first). Cost: two timeline builds (~1 min); left at the default. Line: §2's chunk note
    should say it only helps when the sentence before "Otherwise" has ≤ 2 words; otherwise accept the pairing.
12. **The summon rule makes the villain's name a tic.** "trap" is said 9 times in 8 lines, because a prop on screen
    must have its word in every line it's on screen in (critic 1 flagged it). Cost: none in time; a script weakness I
    left. Line: owner decision. Either allow a carried villain (`oneTake.carry` or `enter:false`) on screen without
    its word, or say in §2 "budget the villain's name: ≤ 6 lines; give the others a scene without it".
13. **Python packages missing.** doctor.py flagged `pip install -r requirements.txt`; §0 names only `npm install`.
    Cost: ~30 s. Line (§0): "`npm install` and `pip install -r requirements.txt` first in every fresh session."
14. **Sorting stills for a sheet.** `contact.py still_*.png` sorts 10 before 2. Cost: one wrong sheet. Line (§8):
    "sheets of stills: `contact.py $(ls still_*.png | sort -t_ -k2 -g)`."

Left for the owner to judge (critic 2 notes not changed, because ep005 does the same):
- The fix's new row value is typed in teal ("MONTH 13"); the engine does this in every episode, ep005 included.
  The critic reads it as a teal "success" mark from brand.md's Never list.
- Line 2's small bust beside the letter (oneTake.bust.show from the summon word), as in ep005.
- The still life cut by the frame edge at 27–30 s and 44–47 s (the desk at an edge, as in ep005, milder there).
