(() => {
  const scene = document.querySelector('#typography-scene');
  const phrases = [1, 2, 3].map(n => document.querySelector(`#phrase${n}`));
  const words = Array.from(document.querySelectorAll('.conclusion-word'));
  if (!scene || phrases.some(phrase => !phrase)) return;

  const centers = [620, 1400, 780];
  const fades = [[0.1, 0.8], [1, 1.7], [1.85, 2.55]];
  const smooth = (value, start, end) => {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  let pending = false;

  function render() {
    pending = false;
    const position = Math.max(0, -scene.getBoundingClientRect().top / Math.max(1, window.innerHeight));
    const alignment = smooth(position, 2.8, 3.9);
    const fadeOut = smooth(position, 4.4, 5.1);
    phrases.forEach((phrase, index) => {
      phrase.style.opacity = String(smooth(position, ...fades[index]) * (1 - fadeOut));
      phrase.setAttribute('transform', `translate(${((994 - centers[index]) * alignment).toFixed(2)} 0)`);
    });
    words.forEach((word, index) => {
      const start = 5.2 + index * 0.34;
      word.style.opacity = String(smooth(position, start, start + 0.45));
    });
  }
  window.addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(render);
    }
  }, { passive: true });
  window.addEventListener('resize', render);
  render();
})();
