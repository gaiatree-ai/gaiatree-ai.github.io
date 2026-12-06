{
  // The tree walk: light each card on the path in turn and tick the done-list.
  const STEPS = 6, PAUSE = 2600, STEP_MS = 900;
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const set = (k, on) => {
    document.querySelectorAll('[data-step="' + k + '"],[data-seg="' + k + '"]').forEach(el => el.classList.toggle('on', on));
    document.querySelectorAll('[data-done="' + k + '"] .ck,[data-done="' + k + '"] .i').forEach(el => el.classList.toggle('on', on));
  };
  const all = on => { for (let k = 1; k <= STEPS; k++) set(k, on); };
  const walkBtn = document.getElementById('walk');
  if (document.querySelector('.tree')) {
    if (still) {
      all(true);
      if (walkBtn) walkBtn.hidden = true;
    } else {
      // Walks the tree three times, then stays finished. The button pauses or replays it.
      let k = 0, rounds = 0, timer = null, visible = true, paused = false;
      const label = () => { if (walkBtn) { walkBtn.textContent = paused ? 'Play the walk' : 'Pause the walk'; walkBtn.setAttribute('aria-pressed', String(paused)); } };
      const tick = () => {
        timer = null;
        if (paused) return;
        if (!visible) { timer = setTimeout(tick, 600); return; }
        if (k === STEPS) {
          rounds += 1;
          if (rounds >= 3) { paused = true; label(); return; }
          k = 0; all(false); timer = setTimeout(tick, 700); return;
        }
        k += 1; set(k, true);
        timer = setTimeout(tick, k === STEPS ? PAUSE : STEP_MS);
      };
      if (walkBtn) walkBtn.addEventListener('click', () => {
        paused = !paused;
        if (!paused) {
          if (k === STEPS) { k = 0; rounds = 0; all(false); }
          if (!timer) timer = setTimeout(tick, 300);
        } else if (timer) { clearTimeout(timer); timer = null; }
        label();
      });
      if ('IntersectionObserver' in window) {
        const treeObserver = new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); });
        document.querySelectorAll('.tree').forEach(t => treeObserver.observe(t));
      }
      timer = setTimeout(tick, 500);
    }
  }

  // Copy buttons for the quick-start commands.
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const src = document.getElementById(btn.dataset.copy);
      if (!src) return;
      try {
        await navigator.clipboard.writeText(src.textContent);
        btn.textContent = 'Copied';
      } catch (e) {
        const r = document.createRange(); r.selectNodeContents(src);
        const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        btn.textContent = 'Selected';
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    });
  });
}
