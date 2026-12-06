# Paper craft, collage and editorial print as sources of cinematic document treatments (Exhibit B)

**Method note (read first):** In this session WebFetch could not reach artofthetitle.com, tympanus.net (Codrops), en.wikipedia.org or developer.mozilla.org (DNS blocked by the session's network allowlist). Every citation below is therefore based on **search-result snippets and search-engine summaries**, not on full pages I read. Treat cited findings as "secondary / snippet-level" unless the claim is also obviously documented elsewhere. The build recipes (filter values, layer stacks, timing numbers) are mostly my own engineering inferences and sit in the Inferences sections, not presented as sourced fact. To raise confidence, allow those four hosts and re-fetch the Art of the Title Catch Me If You Can interview, the Codrops feTurbulence article, and the Wikipedia pages on MICR, OCR-B, Guilloché and Cutout animation.

---

## 1. Paper physicality: which details make a document feel physical, and which read on a phone?

### Takeaway
The most credible craft source, film graphic-prop designer Annie Atkins (The Grand Budapest Hotel), recommends a restrained mix: typewritten copy, rubber-stamped dates, punch holes, chosen paper stock, and light aging. She warns that heavy aging turns everything into "an old pirate map." In code, feTurbulence + feDisplacementMap (edges), feTurbulence + lighting (paper tooth) and offset text-shadows (letterpress bite) are the standard building blocks. At 1080x1920 viewed on a phone, silhouette and value details carry (edge shape, shadow, a stamp, a fold line). Micro-texture does not.

### Cited Findings
- Atkins's prop approach: legible copy on the "top sheets," real typewritten notes, rubber stamps and carefully chosen paper types. Her finishing touches include rubber-stamped dates, pencil signatures, two different pens, typewritten notes and punched binding holes. — [AIGA Eye on Design, "So You Wanna Design for the Movies?"](https://eyeondesign.aiga.org/so-you-wanna-design-for-the-movies/) (snippet); [99% Invisible, "Hero Props" transcript](https://99percentinvisible.org/episode/hero-props-graphic-design-film-television/transcript/) (snippet)
- Atkins on aging: "a little bit of a tricky balance… if you go too far in that direction, then all of a sudden everything looks a bit like an old pirate map." Her methods include tea-dipping and hand blow-drying. Her book reportedly lists tea, Brasso and balsamic as stains. — [99% Invisible transcript](https://99percentinvisible.org/episode/hero-props-graphic-design-film-television/transcript/); [Phaidon blog on *Fake Love Letters, Forged Telegrams, and Prison Escape Maps*](https://www.phaidon.com/en-gb/blogs/phaidon-archive/all-you-need-to-know-about-fake-love-letters-forged-telegrams-and-prison-escape-maps-designing-graphic-props-for-filmmaking) (snippets)
- For Grand Budapest, "nothing could have an air of newness to it." Her props included stationery, banknotes, postage stamps, menus, passports and newspapers. She made multiple copies of each prop because they got torn or had coffee spilled on them. — [Fast Company](https://fastcompany.com/3027566/the-real-star-of-the-grand-budapest-hotel-graphic-design); [Quartz](https://qz.com/348179/the-graphic-designer-behind-wes-andersons-the-grand-budapest-hotel) (snippets)
- Rough paper texture in SVG: Codrops shows feTurbulence noise combined with SVG lighting (feDiffuseLighting/feSpecularLighting) to make a "simple rough paper texture," and the same noise fed to feDisplacementMap to distort images and text. — [Codrops, "SVG Filter Effects: Creating Texture with feTurbulence" (2019)](https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/) (snippet; fetch blocked)
- feDisplacementMap moves the pixels of `in` according to the channel values of `in2`. MDN's example uses baseFrequency ≈ 0.05, numOctaves 2, scale 50, R/G channel selectors. Tutorials commonly use scale 10–20 for subtle roughness. type="fractalNoise" gives softer patterns suited to paper. — [MDN feDisplacementMap](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap); [MDN feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence); [DEV, organic textures with SVG filters](https://dev.to/hexshift/creating-organic-textures-with-svg-filter-distortions-1moj) (search summary)
- Torn/grainy edges: CodePen examples use feDisplacementMap + feComposite to clip a "grainy faded edge." Sources agree there is no canonical recipe; it is tuned by eye. — [CodePen fguilleme](https://codepen.io/fguilleme/pen/MMyKXB); [CodePen anon LYgqPbQ](https://codepen.io/anon/pen/LYgqPbQ) (search summary)
- Letterpress in CSS: line25 uses a text-shadow lighter than the text colour (#555 shadow against #222 text) with a small vertical offset and slight blur. Reversing the offset direction switches between deboss and emboss. Smashing frames letterpress as light-and-shadow imitation of dents in paper. — [line25](https://line25.com/tutorials/create-a-letterpress-effect-with-css-text-shadow/); [SitePoint embossed text](https://www.sitepoint.com/using-css-text-shadow-to-create-embossed-text); [Smashing Magazine 2012](https://www.smashingmagazine.com/2012/07/letterpress-effect-fireworks-css/) (snippets)
- No source returned a worked SVG "ink spread / letterpress squeeze" filter. The only "ink bleed" hit was a Framer component that animates blur→sharp, which is not letterpress. — [Framer Ink Bleed Text](https://www.framer.com/marketplace/components/ink-bleed-text/)

### Inferences
Build recipes (mine, not sourced):
- **Paper tooth (cheap, global):** pre-render one 2160x3840 tileable grain PNG once (feTurbulence fractalNoise, baseFrequency ~0.8, numOctaves 3, then feDiffuseLighting with a low-elevation distant light, azimuth ~225°). Apply it to every document as `mix-blend-mode: multiply` at 6–12% opacity. Do not run live SVG lighting filters per frame in Playwright; they are slow, and a baked PNG looks the same.
- **Torn / deckled edge:** generate the outline as an SVG path, a straight edge plus a low-amplitude 1D noise polyline (2–6 px amplitude, about 40–80 vertices per 1000 px). Use that as `clip-path: path()` or a mask, so it is deterministic per document (seeded) and costs nothing at render time. Add a 1–2 px lighter "fibre" rim (the exposed paper core of a tear) by drawing the same path stroked in a lighter cream underneath. Deckle (soft, uneven handmade edge) is the same with lower amplitude and higher frequency.
- **Fold / crease:** a fold reads as a value change, not a line. Use a linear-gradient band across the sheet: a 1 px darker line, a 30–60 px soft highlight on one side and a soft shade on the other, at multiply/screen ~8–15%. For a tri-fold statement, do two bands at 1/3 and 2/3. Optionally offset the two panels' drop shadow so the sheet doesn't lie quite flat.
- **Curled corner:** a small triangle clipped off one corner, with a gradient-filled triangle (the curl's underside, slightly darker cream) and a contact shadow that grows under it. It reads well on a phone.
- **Stamps / rubber-stamp ink:** a stamp is an SVG group (border, all-caps sans or slab text, date). Make it irregular with feTurbulence → feComponentTransfer (threshold) → composite "in" as a knockout mask, giving patchy ink coverage of about 70–90%. Rotate it 2–7°, use one ink colour (oxblood, faded navy, violet "date-stamp" ink) and `mix-blend-mode: multiply`. Stamps are the single highest-value, phone-legible "crafted" detail, given Atkins's emphasis on them and the Catch Me If You Can precedent below.
- **Coffee ring:** an annulus with a darker outer edge (coffee rings dry darker at the rim), alpha 10–20%, multiply, slightly broken via a noise mask. It reads on a phone only when large. Use sparingly; it fits "bohemian desk" but risks "pirate map."
- **Staples / paper clips:** small cut-out gouache props (the existing hero-prop pipeline) with a 1 px hard shadow plus a soft shadow. Two tiny dark dots where the staple legs pierce the back sheet sell it.
- **Perforation / receipt tear-off:** a row of circles subtracted in a mask (perf), or a zigzag clip path (receipt tear). Receipts work as thermal-paper grey type with slight fade toward one end.
- **Carbon copy:** duplicate the type layer in blue-violet (#3b3f8f-ish), blur 0.6–1 px, offset 1–2 px, alpha ~60%, on thin, slightly grey paper. Onionskin: a lighter sheet at ~85% opacity over another doc, so underlying type ghosts through at 10–15%.
- **Typewriter unevenness:** per-glyph random baseline jitter of ±0.5–1 px, per-glyph opacity 0.75–1.0, and an occasional glyph darker at its top or left (uneven strike). Wrap each character in a span with seeded CSS variables. It is cheap and deterministic.
- **Pencil annotation:** the owner banned hand-drawn marks. Typeset alternatives are a printed tick-box with an "X" from the typewriter font, a red rubber-stamped "PAID"/"VOID", or a typed underscore line.
- **Phone legibility (my judgement):** at roughly 6-inch viewing distance on a 1080-wide frame, items over about 12–15 px of feature size read (fold bands, stamps, torn silhouette, curl, staple, coffee ring, contact shadow). Below about 4 px they become noise or compression mush after Instagram's re-encode: paper fibre, letterpress halo, fine guilloche lines, typewriter jitter. These still add perceived "expensiveness" in aggregate but should never carry meaning. Keep grain subtle: high-frequency grain is expensive in H.264/HEVC bitrate and Instagram re-encodes aggressively, which produces banding and shimmer.

### Gaps
- No primary measurements on what survives Instagram Reels compression. The legibility thresholds above are judgement, not sourced. Recommend a test render with a detail ladder.
- Full Codrops/MDN filter code not read (fetch blocked).
- Atkins's book recipes were not accessible beyond snippets.

---

## 2. Paper motion: how stop-motion and cut-out animators move paper, and how to build page curls and folds

### Takeaway
Cut-out animation is stop-motion of flat, jointed paper pieces (Reiniger, Gilliam). Its look comes from stepped timing (12 fps "on twos"), no motion blur, linear-ish moves and small hand-placement imperfections. Kuntzel+Deygas's Catch Me If You Can titles are the strongest single precedent for Exhibit B: hand-carved rubber stamps, a 1960s Saul Bass lineage, and roughness kept on purpose. For page turns, the proven web approach is a cylinder-wrapped mesh (Three.js) or a two-texture curl fragment shader. Pure CSS peels exist but lack true curl shading.

### Cited Findings
- Cutout animation is "a form of stop-motion animation using flat characters, props and backgrounds cut from materials such as paper, card, stiff fabric or photographs." — [Wikipedia, Cutout animation](https://en.wikipedia.org/wiki/Cutout_animation) (search summary)
- Lotte Reiniger's figures were paper/cardboard cut-outs weighted with lead and hinged at the joints with wire. They were backlit on a "tricktisch" (trick table) with an overhead camera. She is credited (with some dispute) with an early multiplane setup (1923–26) before Disney's. — [Wikipedia, Lotte Reiniger](https://en.wikipedia.org/wiki/Lotte_Reiniger); [Library of Congress, Inside Adams (2025)](https://blogs.loc.gov/inside_adams/2025/04/lotte-reiniger/); [Columbia WFPP](https://wfpp.columbia.edu/pioneer/lotte-reiniger) (snippets)
- Terry Gilliam (Monty Python) cut images from magazines, newspapers, photographs and postcards into separate jointed pieces. He separated the lower jaw for speech, blacked the edges of cut-outs so they stood off the background, and called it "the quickest, easiest form of animation that I know." Source: his 1974 BBC tutorial for Bob Godfrey's *Do-It-Yourself Animation Show*. — [Open Culture](https://www.openculture.com/2020/11/terry-gilliam-reveals-the-secrets-of-monty-python-animations-a-1974-how-to-guide.html); [Pixartprinting blog](https://www.pixartprinting.co.uk/blog/terry-gilliams-unusual-animated-collages/); [Make](https://makezine.com/article/craft/how-to_cut-out_animation_with) (snippets)
- Catch Me If You Can (2002) titles, by Olivier Kuntzel and Florence Deygas: they imagined the characters "in stamp form," using the same techniques as the film's forger protagonist, and kept the roughness. A secondary source says they hand-carved rubber stamps and animated silhouettes traditionally on paper, then composited digitally. The style is described as transposing Saul Bass's handmade design with modern means. Production credit is given to Nexus Productions by one source and Imaginary Forces by another (conflict). — [Art of the Title interview](https://www.artofthetitle.com/title/catch-me-if-you-can/) (snippet only; fetch blocked); [Patreon post](https://www.patreon.com/posts/163658935) (secondary); [Stopdesign 2003](https://v5.stopdesign.com/archive/2003/01/06/catch-me-credit.html); [People's Graphic Design Archive](https://peoplesgdarchive.org/item/8173/Catch%20Me%20If%20You%20Can)
- Kuntzel+Deygas's later *Le Petit Nicolas* titles are described as a 3-D paper-cutout, pop-up-book world. — [Watch the Titles](https://www.watchthetitles.com/titlesequence/le-petit-nicolas/) (snippet)
- Stop motion is typically 12 fps ("on twos" on a 24 fps timeline). The digital "synthetic stop-motion" approach is Posterize Time, removing motion blur, favouring linear/mechanical moves over eases, and adding a wiggler for imperfection. — [paper-animation.pages.dev blog](https://paper-animation.pages.dev/blog/creating-stop-motion-look) (promotional, low reliability); [Skillshare, Rich Armstrong "Synthetic Stop-Motion in After Effects"](https://www.skillshare.com/classes/Synthetic-Stop-Motion-in-After-Effects-Quick-and-Easy-Techniques-for-Hand-made-Animations/384542156) (course description)
- Buck on stop motion: "there's an earned quality to stop motion" (re the Expedia Super Bowl spot on practical sets). No Buck/Oddfellows/Giant Ant paper-specific case study was found. — [Buck "Pencils Down," The Return of Stop Motion](https://pencilsdown.buck.co/p/the-return-of-stop-motion) (snippet)
- Paper-craft commercial build detail: Picturesmith's "Merry Foxmas" zoetrope had each fox in 10 components, cut, glued and numbered. This is an example of replacement animation with physical paper. — [Creativepool](https://creativepool.com/picturesmith/projects/merry-foxmas-a-paper-craft-zoetrope)
- Page curl implementations:
  - Single-pass WebGL fragment shader with two textures (uTex0 outgoing, uTex1 incoming) and a progress uniform, classifying pixels into curl regions. — [alvarotrigo page-flip generator](https://alvarotrigo.com/fullPage/page-flip-effect/)
  - Three.js: pages as canvas textures on subdivided planes, each vertex deformed along a cylindrical path. — [turngl (GitHub)](https://github.com/oguzhanT/turngl); [book.js](https://github.com/HousamKak/book.js)
  - DOM screenshot → WebGL peel (experimental, ~5 weekly downloads). — [webgl-page-curl (npm)](https://npmjs.com/package/webgl-page-curl)
  - Pure CSS/clip-path peel, no true curl shading. — [peel-js](https://eytienne.github.io/peel-js)
  - Geometry write-up of the page-curl math. — [ggcrunchy PageCurl article](https://ggcrunchy.github.io/projects/GeometryArticles/PageCurl.html); historical: [Google "20 Things" pageflip case study](https://web.dev/case-studies/20things-pageflip.md.txt)

### Inferences
Motion grammar for documents (mine):
- **Step everything at 12 fps** (hold each pose 2 frames at 24, or 2–3 at 30) for paper elements, including camera moves on the desk if the "shot on a rostrum" feel is wanted. Keep the VO and captions smooth. That contrast (stepped world, fluid narration) is a premium cue.
- **Per-hold micro-jitter ("paper boil"):** on each new hold, translate ±0.5–1.5 px and rotate ±0.15–0.4°, seeded and deterministic, *only* while the element is "being handled." Resting documents stay dead still; constant boil on everything reads cheap. Inferred from the sourced guidance to "lean into" boil but avoid noisy stiffness.
- **Slides, not fades:** documents enter by physically sliding in from frame edge on twos, landing with a 1–2 frame overshoot and settling, contact shadow tightening as they land. Exits by being pulled off or covered by the next sheet (stacking). No opacity fades on paper; fades are a "web card" tell.
- **Stack reveal:** the next document drops on top with a 2-frame drop: shadow large/soft → small/hard. The previous sheet underneath gets a 1° nudge from the impact.
- **Stamp hit:** stamp appears at 100% in one frame with a 1-frame 3–4% scale-down "thunk," plus a 1-frame camera shake of 2–3 px. Pair it with a Foley stamp sound (ties to the planned Foley task). This is the Catch Me If You Can grammar.
- **Unfold:** model a tri-fold as 3 panels with CSS 3D `rotateX`, `transform-origin` at the crease, `perspective` ~1500px, and stepped timing (6–8 holds). Shade each panel by angle (a darker overlay proportional to sin(angle)). This is cheaper and more controllable than a curl shader and reads as "letter opened."
- **Page turn:** for the rare full page turn, a Three.js cylinder-deformed plane (turngl approach) rendered headless in Playwright works, but WebGL in headless Chromium needs `--use-gl=swiftshader` or `angle` and is slower. A 2D cheat is often enough: a CSS 3D rotateY flip with a gradient "curl" overlay, on twos.
- **Replacement animation:** for crumple/flatten or fold-state changes, pre-render 4–6 discrete paper states (baked PNGs or gouache scans) and swap them, rather than morphing. This is true to stop-motion practice (Picturesmith-style numbered components) and is deterministic.
- **Gilliam lesson for collage:** a thin dark (or light) outline around cut-outs (Gilliam "blacked the edges") separates layered paper on a busy desk. Use a 1–2 px darkened rim or a hard 1 px offset shadow.

### Gaps
- Art of the Title interview text was not read in full; the stamp-carving detail comes from a secondary Patreon source.
- No primary case studies found for Buck, Oddfellows, Giant Ant or Hornet paper-craft spots, or for Mary Blair or Kirikou (Michel Ocelot) technique. Kirikou is not actually cut-out in production, though Ocelot made silhouette films (e.g. *Princes et Princesses*) in Reiniger's tradition. That last point is from my training knowledge, unverified here.
- No sourced numbers for jitter amplitude; the values above are mine.

---

## 3. Collage and bohemian ephemera: combining documents, photos and stamps tastefully (no handwriting)

### Takeaway
The sourced reference point is film graphic-prop design (Atkins). Authenticity comes from a coherent *system* of period-correct ephemera (stationery, stamps, banknotes, tickets, menus) in a consistent invented world, plus restraint. Collage succeeds when every element is plausibly from the same world and era, layered with real shadows and a few anchoring stamps. I could not retrieve specific It's Nice That, New Yorker, Monocle, Kinfolk or NYT Magazine art-direction write-ups.

### Cited Findings
- Atkins designed a whole invented state's ephemera (packaging, stationery, banknotes, postage stamps, signage, menus, passports, newspapers) for the fictional Republic of Zubrowka. The coherence of that system is what Fast Company credits as "the real star." — [Fast Company](https://fastcompany.com/3027566/the-real-star-of-the-grand-budapest-hotel-graphic-design); [Design Observer "Grand Illusions"](https://designobserver.com/grand-illusions/); [Fonts In Use, GBH poster and props](https://fontsinuse.com/uses/7035/the-grand-budapest-hotel-poster-and-props) (snippets)
- Atkins: "legible copy on the top sheets" (the sheet the camera sees must be fully, plausibly written). She prefers traditional methods (a real 1930s typewriter) and sourced naturally aged unmarked 1940s paper. — [AIGA Eye on Design](https://eyeondesign.aiga.org/so-you-wanna-design-for-the-movies/); [It's Nice That feature](https://www.itsnicethat.com/features/annie-atkins-graphic-design-for-film-prop-making-wes-anderson-170817) (snippets)
- Atkins has published "10 rules for working under pressure." — [WeTransfer WePresent, "A Manifesto by Annie Atkins"](https://wepresent.wetransfer.com/stories/manifesto-annie-atkins) (title only; content not read)
- Gilliam's collage source material: magazines, newspapers, illustrations, photographs, postcards, edge-darkened. — [Pixartprinting](https://www.pixartprinting.co.uk/blog/terry-gilliams-unusual-animated-collages/)

### Inferences
Collage rules for Exhibit B (mine, derived from the above):
- **One invented world:** create a fictional bank, brokerage and fund family with consistent logos, colours, address blocks, form numbers ("Form EB-1040-R rev. 3/71") and account-number formats, reused across all 200 episodes. Recurring ephemera become brand equity, as Zubrowka did. Never use real institutions' marks.
- **Layer order (back to front):** desk → large document (statement) → small secondary (receipt, cheque, stub) at 3–8° rotation → one photo or cut-out gouache object (coin, key, cigarette, lighter, matchbook: noir/bohemian) → stamp or clip that physically binds two layers (a staple through two sheets, a clip over a corner). The binding element is what makes it read as an arranged collage, not floating cards.
- **Max 3–4 pieces per shot** for 9:16 legibility, with one hero document at ≥60% frame width.
- **Typeset-only "annotation" vocabulary** (handwriting is banned): rubber stamps (PAID, OVERDUE, RECEIVED, COPY, CONFIDENTIAL, dated), typewriter X marks, punched holes, perforation "VOID" (punched-hole lettering as on cancelled cheques), cancellation postmarks, ticket stubs, embossed notary/corporate seals (deboss via inset shadow), a typed index tab, a red typed "Note:" line.
- **Bohemian dab:** one off-world element per frame (a postage stamp from abroad, a theatre ticket, a matchbook from a jazz bar, a pressed leaf) against the financial paperwork. Restraint, per Atkins's "pirate map" warning.
- **Noir lighting on collage:** a single raking key light from top-left with long soft shadows, and documents slightly darker toward the frame edges (vignette on the desk, not on the doc). Contact shadows should differ by stack height.

### Gaps
- No primary sources retrieved on It's Nice That, New Yorker, Monocle, Kinfolk or NYT Magazine collage/ephemera art direction. These remain unresearched in this pass.
- Mary Blair and editorial collage illustrators were not researched.

---

## 4. Editorial typography for documents: period-correct forms to replace generic mono

### Takeaway
The financial-document vernacular has well-documented, specific typefaces: **MICR E-13B** (cheques, ABA 1958, ANSI 1963), **OCR-B** (Frutiger, ECMA/ISO 1073-2, c.1968; remittance slips and statement scan lines), **Courier** (Bud Kettler for IBM, 1955/56, later adapted for the Selectric ball), and **guilloché** security patterns (spirograph-type curves, generatable in SVG). Using these *in their correct roles* is what separates a convincing statement from a web card with a mono font.

### Cited Findings
- **MICR E-13B:** developed by Stanford Research Institute with GE Computer Laboratory in the mid-1950s. Shown to the American Bankers Association in July 1956, adopted by the ABA in 1958 as the US standard for negotiable documents, and adopted by ANSI in 1963. The character set is 10 digits plus 4 control symbols (transit, on-us, amount, dash). "13" refers to the 0.013-inch grid; sources disagree on the meaning of E and B. Current standard: ANSI X9.100-20. Also used on coupons, airline tickets, insurance premium receipts and billings. — [Wikipedia, MICR](https://www.wikipedia.org/wiki/MICR); [Digital Check, "MICR: weird font"](https://www.digitalcheck.com/micr-weird-font-magnetic-printing/); [ANSI blog](https://blog.ansi.org/ansi/micr-specifications-checks-ansi-x9-standards/?amp=1); [Fonts In Use, MICR](https://fontsinuse.com/typefaces/295/micr) (snippets)
- **OCR-B:** Frutiger was approached in 1963 (École Estienne and Bull). ECMA wanted a face more human-readable than OCR-A. It went to ISO in 1965 and became ISO 1073-2. The release year is commonly given as 1968, with other dates (1966, 1973, 1976) cited for stages. The character set grew from 121 (1976) to 147 (1994). Frutiger drew a constant-stroke version and a "Letterpress" version with optically adjusted strokes. Adobe sells OCR-B. — [Wikipedia, OCR-B](https://en.wikipedia.org/wiki/OCR-B); [Birkhäuser, *Adrian Frutiger – Typefaces* (issuu)](https://issuu.com/birkhauser.ch/docs/adrian-frutiger-typefaces/28); [Tedium, OCR typography history](https://tedium.co/2017/03/22/ocr-typography-optical-character-recognition-history/); [Adobe Fonts OCR-B](https://fonts.adobe.com/fonts/ocr-b) (snippets; date conflicts noted by sources)
- **Courier:** designed by Howard "Bud" Kettler for IBM, mid-1950s (1955 vs 1956 disputed). It was nearly named "Messenger." IBM did not secure exclusivity, so it became a universal typewriter face. For the Selectric type ball it was adapted (serifs shortened, numerals narrowed). The reported Frutiger involvement is disputed; Paul Shaw says it is confusion with Frutiger's Univers-for-Selectric work. — [Wikipedia, Courier](https://en.wikipedia.org/wiki/Courier_(typeface)); [CreativePro, "Napoleon and the Courier Font"](https://creativepro.com/?p=7579); [historyofinformation.com](https://historyofinformation.com/detail.php?id=2059) (snippets)
- **Guilloché:** mathematically, nested sums and products of sinusoids (MathWorld). Generators build stacks of hypotrochoid/epitrochoid (spirograph) curves or sine waves as real vector paths. One browser generator explicitly warns its output "is not a security feature." Historically made with rose engines. — [MathWorld, Guilloche Pattern](https://mathworld.wolfram.com/GuillochePattern.html); [Wolfram Demonstrations](https://demonstrations.wolfram.com/GuillochePatterns/); [Luther Tychonievich, UVA blog](https://www.cs.virginia.edu/luther/blog/posts/233.html); [softsolder guilloche generator](https://softsolder.com/2023/11/08/guilloche-generator-now-with-layers-colors); [Carbide3D forum (rose engine)](https://community.carbide3d.com/t/guilloche-spirograph-vector-generator/20227) (snippets)

### Inferences
Type system for Exhibit B documents (mine):
- **Role-correct faces:**
  - Cheque bottom line → MICR E-13B glyphs (routing ⑆ transit, account ⑈ on-us, amount ⑇). Free/commercial E-13B fonts exist; or draw the 14 glyphs once as SVG.
  - Statement remittance/scan line ("0123 4567 8901 2 00004200") → OCR-B.
  - Body of typed letters and notices → a Courier-family face with typewriter imperfections (Courier Prime is a well-drawn open-source revival, not period-exact; an IBM Selectric revival or "Prestige Elite" style face is more distinctive). Avoid default `monospace` and modern coding monos (JetBrains, SF Mono). They read as "web."
  - Statement headers, bank name, fund names → an engraved or banknote-style serif/roman in caps with generous tracking, or a period grotesque (e.g. a News Gothic / Franklin Gothic class face) for 60s–70s brokerage forms.
  - Tabular figures → a lining, tabular-figure serif or grotesque with `font-variant-numeric: tabular-nums`. Ledger convention: right-aligned decimals, negative numbers in parentheses, dotted leaders between label and amount, and a double rule under totals (single rule above subtotal, double below grand total, standard accounting convention).
- **Hierarchy for 9:16:** design documents at real paper proportion (Letter 8.5x11 is ≈0.77 ratio, close to the 4:5 feed crop) but *scale the one figure that matters* 3–5x larger than the rest. Fake it physically as a highlighted line, a red stamped circle around it (typeset ring stamp), or a camera push-in to the line. Everything else can be ~20–28 px at 1080 width (texture, not to be read). The hero number should be ≥64 px cap height.
- **Grid:** a visible form grid with hairline rules (0.5–1 px, 40% ink), boxed fields with tiny all-caps field labels (6–8 pt equivalent) top-left inside each box. Box labels are a strong "real form" cue even when unreadable.
- **Security-print layer:** a guilloché rosette or border band generated once with a hypotrochoid function into a few SVG files. Overprint it in a pale tint (light green or sepia, 10–20%) behind the amount box and the header. Add a faint repeating microtext line ("EXHIBIT B TRUST COMPANY" at 3 px, reads as a line) and a void pantograph band. These read as "real financial paper" at a glance even though the detail is below phone resolution; a pale tint keeps compression artefacts low.
- **Ink realism:** type layers in near-black warm ink (#1d1a17), never #000. Optional 0.3 px blur plus a subtle feMorphology dilate (radius 0.3–0.5) for ink spread on letterpress elements, and a 1 px lighter offset shadow for bite. Different documents get different ink behaviour: offset-printed bank forms crisp, typewriter fill-ins uneven, stamps patchy. That contrast between print processes on one sheet (pre-printed form + typed fill-in + stamp) is the single biggest realism lever.

### Gaps
- Licensing of specific MICR/OCR-B/Courier revival fonts not checked.
- No sourced examples of real 1960s–80s US bank statement layouts were retrieved; recommend pulling scans from archive.org or museum collections.
- The double-rule accounting convention is general knowledge, not sourced here.

---

## 5. What is cheap to build once and reuse across ~200 episodes?

### Takeaway
Nearly everything above can be a seeded, deterministic component library plus a small set of baked textures. Live SVG lighting/turbulence per frame and WebGL page curls are the expensive items; bake or limit those.

### Cited Findings
- feTurbulence output depends on deterministic parameters including `seed`, so identical parameters give identical output (supports seeded reuse). — [MDN feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence) (search summary)
- Guilloche generators output true vector paths reusable at any resolution. — [softsolder](https://softsolder.com/2023/11/08/guilloche-generator-now-with-layers-colors); [UVA blog](https://www.cs.virginia.edu/luther/blog/posts/233.html)
- Atkins makes multiple copies of each prop for reuse and damage. This parallels a template-plus-variants approach. — [Quartz](https://qz.com/348179/the-graphic-designer-behind-wes-andersons-the-grand-budapest-hotel)

### Inferences
Build-once inventory, ranked by value/cost (mine):
1. **Baked textures (one-time, near-zero runtime):** 2–3 paper grain PNGs (cream laid, smooth bond, thin onionskin), 1 fold-band overlay, 3 coffee-ring PNGs, 6 stamp-ink noise masks, 1 desk vignette.
2. **`<Doc>` component:** props for paper stock, edge type (clean / torn / deckle / perforated / receipt zigzag), folds [positions], curl corner, seed, and shadow depth by stack index. Seeded noise generates edges as clip paths at build time.
3. **`<Stamp>` component:** text, date, shape (rect / circle / oval), ink colour, rotation and coverage, all seeded. Paired with a hit animation preset and a Foley cue.
4. **`<TypewriterText>`:** per-glyph seeded jitter and opacity spans; carbon-copy variant.
5. **Type tokens:** MICR line, OCR-B scan line, form-label style, ledger table (tabular-nums, leaders, parens negatives, double rule).
6. **Security-print SVG set:** 4–6 guilloché rosettes and borders, a microtext line, a void pantograph.
7. **Document templates for the fictional institutions:** pay stub, bank statement, brokerage statement, fund fact sheet, cheque, receipt, 1099/W-2-like forms (fictionalised), and a letter. Data fields filled from the episode script JSON.
8. **Motion presets:** `slideIn(onTwos, overshoot)`, `dropOnStack`, `stampHit`, `triFoldOpen`, `handledBoil`. All step-timed and seeded.
9. **Expensive, use sparingly:** WebGL page curl (Three.js cylinder mesh), live feDiffuseLighting. Pre-render page turns once per template as PNG sequences where possible.

### Gaps
- No benchmark of Playwright frame-render cost for SVG filters vs baked PNGs; worth a quick timing test in the engine.
- Instagram re-encode behaviour on fine grain and guilloché is untested; render a test reel with a detail ladder before committing.
