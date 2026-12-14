# Verification round: noir_light_lens.md and premium_explainers.md checked against primary pages

Method: pages fetched with curl on 2026-12-06, HTML stripped to text, then searched for each claim. Labels used below: VERIFIED (exact quote matches), CORRECTED (the page says something different), NOT FOUND (page read, claim absent) and NOT READ (page unreachable).

**Pages actually read (full text retrieved):**
- ASC, "Blade Runner: Cronenweth's Photography" — https://theasc.com/article/blade-runner-cronenweths-photography/
- ASC, "Uncanny Valley" (BR2049, Deakins first person) — https://theasc.com/articles/uncanny-valley-blade-runner-2049
- ASC, "Dive Deeper into Blade Runner 2049" — https://theasc.com/articles/deakins-blade-runner-2049 (mostly video/stub; no lighting text)
- ASC, "Beyond the Law: Prisoners" — https://theasc.com/articles/beyond-the-law-prisoners
- ASC, Conversations with Darius Khondji excerpt — https://theasc.com/articles/book-excerpt-conversations-with-darius-khondji
- ASC, "Wrap Shot: In Cold Blood" (Mar 22, 2019) — https://theasc.com/article/wrap-shot-in-cold-blood-2/ (the URL in the notes, /articles/wrap-shot-in-cold-blood, does not serve this article)
- ASC, "John Alton: Cinematography's Outlier pt 2" — https://theasc.com/post/johns-bailiwick/john-alton-cinematographys-outlier-part-two/
- ASC, Arrival / Bradford Young — https://theasc.com/articles/arrival-cinematography-bradford-young
- MDN feDiffuseLighting, feSpecularLighting, feTurbulence, mix-blend-mode
- MJP, "How To Fake Bokeh" — https://therealmjp.github.io/posts/bokeh/
- Wikipedia: John Alton, The Kid Stays in the Picture, Film noir, In Cold Blood (film)
- No Film School: Arrival / Bradford Young interview; "Breaking the fourth wall… Big Short"
- IndieWire: "Adam McKay and Editor Hank Corwin" profile; McKay "Bourne-style" interview

**Pages that could not be read:**
- ASC Mar 1999 page (theasc.com/magazine/mar99/blade/pg1.htm): returns "Page Not Found".
- Art of the Title, Succession: the page has a credits listing only, with no interview text.
- Art of the Title, The Big Short: 404.
- medium.com: Cloudflare block.
- School of Motion Caswell podcast: empty response.
- No Film School / School of Motion piece specifically on Joss Fong's process: none found by search.

---

## Q1. Do the noir lighting claims (noir_light_lens.md) survive the primary pages?

### Takeaway
The core DP claims hold up, and several become primary-sourced. Five details were wrong and need fixing:
- One Cronenweth quote is paraphrased.
- Deakins' caustics line says "background to the action", not "character lighting".
- The Khondji "more radical… than any I had used before" quote does not exist.
- The Prisoners CTO line comes from the gaffer, and the ASC article never calls Prisoners "noir".
- Alton's "Mystery Lighting" chapter does cover cigarette and fire effects, which contradicts a stated gap.

### Cited Findings

**Cronenweth / Blade Runner (1982)**
- CORRECTED (wording): the quote is "Naturally, to get shafts of light one must have some medium, which necessitated the use of smoke. The story lent itself very well to it, in the context of a highly polluted environment." The notes have "to create shafts". — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)
- VERIFIED: "I can never use enough backlighting. It's just that some directors want to see the face." — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)
- VERIFIED: "We changed the filters in conjunction with the angle of light and density of smoke. The stronger the backlight, the lighter the filter." These were low-contrast filters, used to keep the same texture where smoke was lighter. — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)
- VERIFIED (the ASC writers' words, not Cronenweth's): "The combination of warm soft uplight in the foreground with hard backlight and smoke in the background is probably the most characteristic feature of the lighting style for Blade Runner." — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)
- VERIFIED, with a source fix: "they bathe the city in constantly swinging lights". The quote is in the 1982 article above, not the Mar 1999 page, which is a 404. The motivation was invented airships "with enormously powerful beams… much the way a prison is monitored by moving search lights. The shafts of light represent invasion of privacy by a supervising force." — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)
- VERIFIED (re-sourced): the Spinner interior combined light, wind, water and smoke. "We built two sets of programmable strip lights, each about eight feet long and each containing twelve photofloods wired individually and dyed different colors… The bulbs were then flashed at assorted intervals… set lights activated by a keyboard, so the lights were literally 'played.' Moving the camera on both axes… using wind, water and smoke enhanced the illusion." — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)
- VERIFIED: "We used contrast, backlight, smoke, rain and lightning to give the film its personality and moods." — [ASC](https://theasc.com/article/blade-runner-cronenweths-photography/)

**Deakins / Blade Runner 2049**
- CORRECTED: "we bounced 10Ks off the water, and by using wave machines to move the water very slightly, we created caustics on the wall. But this was just a background to the action; to actually light the characters, we used 285 Tweenies rigged in two concentric rigs directly above the center of the action." The phrase "just a background to the actual character lighting" is a paraphrase. — [ASC Uncanny Valley](https://theasc.com/articles/uncanny-valley-blade-runner-2049)
- VERIFIED: "three circles of light about 25 feet in circumference, with about 35 10K Fresnel lamps on each circle, and put them on a dimmer chaser to create a pattern of moving light. There were square cuts for the light some 15 feet below the lamps so that there were defined patterns across the walls." — [ASC Uncanny Valley](https://theasc.com/articles/uncanny-valley-blade-runner-2049)
- NOT FOUND: "256 × 300 W Fresnels". Neither ASC page has it. The "Dive Deeper" page has no lighting text. The rig "conflict" in the notes rests on an unverified figure; the primary number is about 35 × 10K per circle, three circles.
- VERIFIED (motivation): "always had the feeling of moving sunlight… so I looked for different ways to bring patterns of moving light into them. One architectural reference we liked used water as a ceiling piece to create a caustic light effect." — [ASC Uncanny Valley](https://theasc.com/articles/uncanny-valley-blade-runner-2049)

**Deakins / Prisoners**
- VERIFIED: "Basic source lighting was the rule throughout much of the production." This is the ASC writer's sentence. — [ASC](https://theasc.com/articles/beyond-the-law-prisoners)
- CORRECTED (attribution): the CTO line is chief lighting technician Chris Napolitano speaking, not Deakins: "Depending on the scene, Roger would usually warm the flashlights a bit with CTO." The flashlights were practicals "fitted with 500-lumen LEDs". — [ASC](https://theasc.com/articles/beyond-the-law-prisoners)
- CORRECTED: the RV scene is not the Thanksgiving sequence. It is the rainy-night police approach on Jones' RV: "boosting the RV headlights with a couple of Tweenies mounted on the front". Thanksgiving in the article is the opening family dinner and Loki's restaurant scene, which was lit with 19″ China balls. — [ASC](https://theasc.com/articles/beyond-the-law-prisoners)
- NOT FOUND: Deakins calling Prisoners "noir" or "naturalistic". The word "noir" does not appear in the ASC article.

**Khondji / Se7en**
- VERIFIED: "To get the blacks the way we wanted—to make them that India ink black — we used a bleach bypass process on the prints, working with Beverly Wood at Deluxe. The process was called CCE." — [ASC](https://theasc.com/articles/book-excerpt-conversations-with-darius-khondji)
- CORRECTED: the quoted "a more radical bleach-bypass process than any I had used before" is not on the page. The actual text: "CCE was a little more radical than the others, and to get those beautiful blacks, it would drain out a lot of the color." — [ASC](https://theasc.com/articles/book-excerpt-conversations-with-darius-khondji)
- VERIFIED: "Darius, it has to be scary." — [ASC](https://theasc.com/articles/book-excerpt-conversations-with-darius-khondji)
- VERIFIED, upgraded from secondary to primary: "What we did on Se7en was underexpose many of the interiors by two stops on a film negative that was quite contrasty… so that the brightness is always coming from the outside." Khondji says the bright-exterior / dark-interior idea "comes from [Robert] Frank's photos". — [ASC](https://theasc.com/articles/book-excerpt-conversations-with-darius-khondji)

**Conrad Hall / In Cold Blood**
- VERIFIED and corrected (source URL and rig): the correct URL is /article/wrap-shot-in-cold-blood-2/. Hall: "rain was being created outside the window… we used a wind machine to create some movement in the rain. But the machine blew a mist on the windowpanes, and after a certain point the mist became so heavy that it started to trail down… the light from outside was shining through the water sliding down the window pane and projecting a pattern resembling tears on the face of Robert Blake's stand-in." This settles the "spray vs fan" conflict: rain made outside the window plus a wind machine, with the mist on the glass doing the work. — [ASC](https://theasc.com/article/wrap-shot-in-cold-blood-2/)
- VERIFIED: "the blocking for Blake's character was changed so that the 'tears' would stay on his face", and Hall called it "purely a visual accident". — [Wikipedia](https://en.wikipedia.org/wiki/In_Cold_Blood_(film))
- NEW detail: the other sources in that scene were "light from the prison yard… a dim, moody ambiance, and the chaplain was reading from the Bible by the light of a little desk lamp". — [ASC](https://theasc.com/article/wrap-shot-in-cold-blood-2/)

**John Alton**
- VERIFIED, with a correction: "In Chapter 3, 'Mystery Lighting,' Alton discusses fire effects, from cigarettes, fireplaces, candles, to campfires, but he devotes only two pages to presenting what he calls 'criminal lighting,' and has only two illustrations." This **contradicts the noir notes' gap** ("nothing citable on match or cigarette glow"): Alton's own book treats cigarette and fire effects in that chapter. The ASC page does not give the chapter's contents. — [ASC pt 2](https://theasc.com/post/johns-bailiwick/john-alton-cinematographys-outlier-part-two/)
- VERIFIED: the noir tropes include "single source hard key lights, often from a low angle or from a table lamp prominent in the scene", and "a low, wide-angle lens foreground close-up, camera tilted toward the set ceiling, featuring background actors low in the frame". — [ASC pt 2](https://theasc.com/post/johns-bailiwick/john-alton-cinematographys-outlier-part-two/)
- NEW: arc lamps were "never bettered for evenness of illumination, and especially for their razor sharp shadows that are a signature of noir style". — [ASC pt 2](https://theasc.com/post/johns-bailiwick/john-alton-cinematographys-outlier-part-two/)
- NEW (Wikipedia; that section is flagged as uncited): *Painting with Light* argues "depth is created by placing the brightest object in the scene furthest from the camera". Its chapters include "Mystery Lighting", "Special Illumination" and "Visual Symphony". — [Wikipedia: John Alton](https://en.wikipedia.org/wiki/John_Alton)

**Film noir visual style (Wikipedia)**
- VERIFIED and extended: "The shadows of Venetian blinds or banister rods, cast upon an actor, a wall, or an entire set, are an iconic visual in noir and had already become a cliché well before the neo-noir era." This supports the notes' advice to rotate gobos. — [Wikipedia: Film noir](https://en.wikipedia.org/wiki/Film_noir)
- NEW: noir uses "low-angle, wide-angle, and skewed, or Dutch angle shots… shots of people reflected in one or more mirrors, shots through curved or frosted glass or other distorting objects". Critic Alain Silver: "side light is used… to reflect character ambivalence", and underlighting follows "a convention… which associates shadows cast upward of the face with the unnatural and ominous". — [Wikipedia: Film noir](https://en.wikipedia.org/wiki/Film_noir)

**Bradford Young / Arrival**
- VERIFIED: "Young adheres to a 'less is more' lighting philosophy partly inspired by the work of the late Harris Savides". There is also a rumour that Savides "would only use lamps he could put his hands on". — [ASC](https://theasc.com/articles/arrival-cinematography-bradford-young)
- NOT FOUND: darkness as "an unknown rather than a reason to be afraid". It is on neither the ASC page nor the No Film School page.
- CORRECTED (wording): the quote is "I chose the ones I felt would soften and give me a lot of exploring power… darkness". The text around "in the darkness" was split in extraction, so treat it as a near-quote. — [No Film School](https://nofilmschool.com/2016/11/arrival-cinematographer-bradford-young-interview)
- NEW: Camtec "Vintage Series Ultra Prime" lenses gave "softer contrast and increased flare… beautiful creaminess and flare [similar to] a Canon K-35". They were shot wide open at T1.9, at ISO 1,280, to "work with less light and [lend] some texture". — [ASC](https://theasc.com/articles/arrival-cinematography-bradford-young)

### Inferences
- Fix in notes: replace "background to the actual character lighting" with "just a background to the action". Drop the 256 × 300 W figure. Reattribute the CTO line to Napolitano. Remove the Khondji "more radical… than any" quote and the "Prisoners = noir" claim.
- In Cold Blood rig for Exhibit B: what made the tears was **mist on the glass condensing into rivulets**, lit from outside, not rain itself. That supports the planned animated displacement gobo: a window-shaped light, multiplied by a slow, downward-trailing rivulet mask.
- The Khondji two-stop interior underexposure with exteriors kept bright is now primary-sourced. In Exhibit B terms: the window or beam stays at full value while the desk ambient drops about 2 stops.
- The Spinner "played" strip lights (12 individually wired, coloured bulbs flashed at intervals) are a sourced model for a passing-light event: a row of small sources whose intensities are sequenced, rather than one moving shape.

### Gaps
- Mar 1999 ASC Blade Runner page is dead. Its content could not be checked.
- The text of Alton's "Mystery Lighting" chapter (actual cigarette/fire setups) was not read. Only the ASC summary was.

---

## Q2. Do the SVG / CSS / bokeh implementation claims survive?

### Takeaway
The MDN claims are verified, with one nuance: specular output is described as already "added". The MJP article confirms the hot-spot problem and the bright-pixel sprite approach. The "sprite size mismatch" pitfall is not in it. MJP's actual thresholds are now known.

### Cited Findings
- VERIFIED: "The <feDiffuseLighting> SVG filter primitive lights an image using the alpha channel as a bump map… The light map produced by this filter primitive can be combined with a texture image using the multiply term of the arithmetic <feComposite> compositing method. Multiple light sources can be simulated by adding several of these light maps together before applying it to the texture image." Baseline "since July 2015". — [MDN feDiffuseLighting](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDiffuseLighting)
- VERIFIED (nuanced): feSpecularLighting "follows the standard specular component of the Phong lighting model… The result of the lighting calculation is added. The filter primitive assumes that the viewer is at infinity in the z direction." In MDN's wording, the result is meant to be added to the texture via feComposite arithmetic. — [MDN feSpecularLighting](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feSpecularLighting)
- VERIFIED: "Like other filter primitives, it handles color components in the linearRGB color space by default. You can use color-interpolation-filters to use sRGB instead." The same line is on the diffuse, specular and turbulence pages. — [MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDiffuseLighting)
- VERIFIED: feTurbulence "creates an image using the Perlin turbulence function. It allows the synthesis of artificial textures like clouds or marble." Attributes: baseFrequency, numOctaves, seed, stitchTiles, type. Baseline since July 2015. The notes' specific values (baseFrequency 0.6–0.9 etc.) are the author's, not MDN's. — [MDN feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence)
- VERIFIED: mix-blend-mode is Baseline "since January 2020". It "blends the element with content behind it in the stacking context". NEW: the formal syntax includes `plus-lighter`, a true additive mode in CSS that suits bokeh discs and beams. — [MDN mix-blend-mode](https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode)
- VERIFIED: "A disc blur or even Gaussian blur is fine for approximating the look of out-of-focus areas that are mostly low-frequency, but the hot spots just don't look right at all (especially if you don't do it in HDR)." — [MJP](https://therealmjp.github.io/posts/bokeh/)
- VERIFIED: the bright-spot approach is to "Pick out the bright spots, render those as point sprites using the aperture shape, and do everything else with a 'traditional' blur-based DOF technique". — [MJP](https://therealmjp.github.io/posts/bokeh/)
- NOT FOUND: the pitfall about sprite size not matching the blur radius. It is not in MJP's article.
- NEW, concrete numbers from MJP:
  - Extraction: "compute the average brightness of the 5x5 block surrounding the pixel… If the pixel brightness minus the average brightness is above a certain threshold and the CoC size is above a certain threshold, push the pixel… and output a value of 0.0." In other words, the extracted pixel is removed from the blur input.
  - Each sprite is drawn as "a quad with size equal to the CoC size", textured with the aperture shape and "additively blend[ed]". The sprite pass and DOF pass are summed, then bloom and tonemapping are applied.
  - CoC: "a very simple linear interpolation between 'out-of-focus' and 'in-focus' distances, and then multiplied… by a tweakable maximum CoC size."
  - Blur: a two-pass, 16-sample Poisson disc, "to avoid some of the nasty banding artifacts".
  - Source: [MJP](https://therealmjp.github.io/posts/bokeh/)

### Inferences
- MJP's approach confirms the notes' recipe (linear CoC × one global max, one aperture per shot) as a practitioner method, not just an estimate.
- For the Playwright pipeline:
  - Detect highlights by **local contrast** (a pixel brighter than its 5×5 neighbourhood mean), not by absolute value.
  - Knock those pixels out of the blurred layer.
  - Stamp aperture sprites at CoC size with `mix-blend-mode: plus-lighter`. That is MDN-supported additive blending, closer to MJP's additive sprites than `screen`.
- Since lighting primitives work in linearRGB by default, a raking-light emboss will look darker or harsher than expected in sRGB-authored art. Set `color-interpolation-filters="sRGB"` on the filter if matching designer mockups matters.

### Gaps
- No headless-Chromium cost data for these filters was found (unchanged from the notes).

---

## Q3. Do the premium-explainer claims (premium_explainers.md) survive?

### Takeaway
- Big Short: the McKay influence claims are verified in IndieWire. The jargon-definition detail could not be checked. The No Film School piece does not contain the "contrast" or "idiot's guide" reading the notes attribute to it.
- Succession: the Picturemill and Britell credits are verified, but Art of the Title has no interview text.
- The Kid Stays in the Picture: its Wikipedia page says nothing about parallax.
- Vox/Fong: still no primary source on her process.

### Cited Findings
- VERIFIED: Art of the Title credits "Title Design Studio: Picture Mill", "Series Music by: Nicholas Britell". Category "live action, main title"; creator Jesse Armstrong; HBO; 1.85:1. The page has no interview or process text. — [Art of the Title: Succession](https://www.artofthetitle.com/title/succession/)
- NOT FOUND: an Art of the Title entry for The Big Short (/title/the-big-short/ returns 404).
- VERIFIED (McKay influences): "I rewatched all of the 'Bourne' films and I realized, this is the way it has to be done. But then I had the style, breaking the fourth wall and having these explainers come in… Actually, the movie I was really, really inspired by was '24 Hour Party People,' that was the one." He also wanted to "blend that verite Greengrass/Ackroyd style with some more traditional framing". — [IndieWire, McKay interview](https://www.indiewire.com/features/general/interview-adam-mckay-talks-the-big-short-making-a-bourne-style-financial-drama-angering-judd-apatow-more-100043/)
- NEW (Corwin): only after "seeing that the film's fourth-wall breaking explainers would allow him to be more creative in the editing room without the risk of losing the audience did he sign on." The profile also reports two of his cuts:
  - Unprompted by the script or McKay, he "interweaved clips from rapper Ludacris' music video for 'Money Maker'" into Burry's bank meetings.
  - After Baum's "moral redemption at the roulette table" line, "Corwin cuts to stock footage of a homeless encampment under a bridge… there is no metaphor."
  - McKay: "It was playful. It was artful. It was breaking rules, surprising you, yet at the same time it had a narrative thread."
  - Source: [IndieWire profile](https://www.indiewire.com/influencers/adam-mckay-hank-corwin/)
- NOT FOUND in the pages read: Corwin asking Adam Davidson to define "tranche" and similar terms. The IndieWire pages don't have it, and the postPerspective and Slate sources in the notes were not re-read. It stays secondary.
- CORRECTED: the No Film School Big Short piece (Christopher Boone, Feb 28, 2016) does not discuss the cameos working through contrast, nor an "idiot's guide" criticism. Zero matches for "contrast", "glamor" or "idiot". It argues the fourth-wall breaks make the film "accessible" but that "three key emotional scenes" matter more. It also says co-writer Charles Randolph credits McKay with the idea. — [No Film School](https://nofilmschool.com/2016/02/breaking-fourth-wall-not-most-important-storytelling-element-big-short)
- NOT FOUND: Wikipedia's The Kid Stays in the Picture page never mentions parallax, 2.5D or animated photos. It says only that the film "uses Evans' narration interspersed mostly with photographs from Evans' life as well as brief film footage". The "popularised 2.5D parallax" claim remains secondary (PictureCorrect). — [Wikipedia](https://en.wikipedia.org/wiki/The_Kid_Stays_in_the_Picture)
- NOT FOUND: a No Film School, School of Motion, Motionographer or Filmmaker piece on Joss Fong's production process. Search returned only Medium posts (blocked) and a School of Motion Caswell podcast page that returned empty.

### Inferences
- The Corwin examples give Exhibit B a sourced, faceless-compatible device: an **un-metaphorical hard cut to a plain image of consequence**, right after a dry-wit line. This is the "homeless encampment" cut. It fits the "dry wit, melancholy" brand better than celebrity cameos, and it costs one stock-like still per episode.
- McKay's own framing for Exhibit B's pacing is verité texture with occasional formal frames. The equivalent would be handheld-feel micro camera drift on the desk, with locked-off, symmetric frames reserved for definition cards.

### Gaps
- Vox analog/paper technique and Fong's process: still unsourced from primary pages.
- Succession title process (VHS shoot, 80% reuse): Art of the Title has no text. Still rests on Yahoo/Design Week.
- Corwin's jargon definitions via Adam Davidson: unverified in this round.
