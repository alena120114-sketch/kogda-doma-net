(() => {
  const items = Array.from(document.querySelectorAll('.story-reveal'));
  if (!items.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ending = document.querySelector('#story-ending');
  const endingLines = ending ? Array.from(ending.querySelectorAll('.story-ending-line')) : [];
  if (ending && endingLines.length === 3) ending.classList.add('is-animated');
  const fade = (value, start, end) => {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  let pending = false;
  function render() {
    pending = false;
    const h = Math.max(1, innerHeight);
    for (const item of items) {
      const rect = item.getBoundingClientRect();
      if (rect.top > h * 1.25 || rect.bottom < -h * .25) continue;
      const progress = Math.max(0, Math.min(1, (h * .94 - rect.top) / (h * .42)));
      item.style.opacity = String(progress * progress * (3 - 2 * progress));
    }
    if (ending && endingLines.length === 3) {
      const rect = ending.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - h)));
      endingLines[0].style.opacity = String(fade(progress, 0, .08) * (1 - fade(progress, .22, .30)));
      endingLines[1].style.opacity = String(fade(progress, .34, .43) * (1 - fade(progress, .56, .64)));
      endingLines[2].style.opacity = String(fade(progress, .70, .82));
    }
  }
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(render); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  render();
})();
