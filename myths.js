(() => {
  const items = Array.from(document.querySelectorAll('.story-reveal'));
  if (!items.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
  }
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(render); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  render();
})();
