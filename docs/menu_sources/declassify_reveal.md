# Declassify reveal (variation-menu source)

A black bar wipes OFF the hidden figure. Copied 13.12.26 from SufiSoulLabs/social-media-video-agent (owner's repo, retired); reference fragments, not loaded by the engine.

```js
// --- templates/shared/captions.js: spring (deterministic, seekable) ---
  // Deterministic analytical damped harmonic spring (safe for random-access frame seeking)
  function spring(t, delay, stiffness, damping) {
    const dt = Number(t || 0) - Number(delay || 0);
    if (dt <= 0) return 0;
    const k = Number(stiffness || 240);
    const c = Number(damping || 18);
    const w0 = Math.sqrt(k);
    const zeta = Math.min(0.98, c / (2 * w0));
    const wd = w0 * Math.sqrt(Math.max(0.0001, 1 - zeta * zeta));
    const env = Math.exp(-zeta * w0 * dt);
    if (env < 0.001) return 1;
    return 1 - env * (Math.cos(wd * dt) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * dt));
  }

  // Smooth phrase-level kinetic headline rise (Frame 0 settles immediately; zero mid-letter clip-path slicing)
  function staggerHeadline(s, localT, isFrame0, baseDelay) {
    if (isFrame0) return formatEmphasis(s);
    const tokens = String(s || '').trim().match(/\*[^*]+\*[^\s]*|\S+/g) || [];
// --- templates/shared/captions.js: redactSpan ---
  function redactSpan(innerHtml, revealProgress, isFrame0) {
    const p = isFrame0 ? 1 : Math.max(0, Math.min(1, Number(revealProgress || 0)));
    const barScale = Math.max(0, 1 - p).toFixed(3);
    const barOp = p >= 0.99 ? '0' : '1';
    return `<span class="redact-wrap" data-check="quick-ok">${innerHtml}<span class="redact-bar" data-check="quick-ok" style="transform:scaleX(${barScale});opacity:${barOp}"></span></span>`;
  }

  function renderCaptions(t, chunks, containerEl, voEnvVal) {
    if (!containerEl) return;
    // Keep Frame 0 (t=0.00s) 100% subtitle-free so cover.png / cover_4x5.png stay pristine
    if (Number(t || 0) < 0.04) {
      containerEl.innerHTML = '';
      return;
    }
    let active = null;
    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      if (t >= ch.start - 0.03 && t <= ch.end + 0.05) {
        active = ch;
        break;
      }
    }
    if (!active || !active.text) {
      containerEl.innerHTML = '';
      return;
    }
    const vLift = Math.max(0, Math.min(1, Number(voEnvVal || 0)));
    const words = active.words && active.words.length ? active.words : [{ word: active.text, start: active.start, end: active.end }];
// --- templates/editorial_dossier/index.html: applyRedactWord + timing ---
    function applyRedactWord(htmlStr, word, revealProg, isF0) {
      if (!word) return htmlStr;
      const safeW = HS.escapeHtml(HS.smartTypo(word));
      const idx = htmlStr.toLowerCase().indexOf(safeW.toLowerCase());
      if (idx < 0) return htmlStr;
      return htmlStr.slice(0, idx)
        + HS.redactSpan(htmlStr.slice(idx, idx + safeW.length), revealProg, isF0)
        + htmlStr.slice(idx + safeW.length);
    }

    function buildInkLayer(sc, ev, localT, isF0) {
      const redactAt = typeof ev.redact_at === 'number' ? ev.redact_at : Math.min(dur * 0.42, 0.85);
      const redactProg = isF0 ? 1 : HS.spring(localT, redactAt, 260, 22);

```
