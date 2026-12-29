(() => {
  const scene = document.querySelector(".scroll-scene");
  const story = document.querySelector(".novel-scene");
  const canvas = document.querySelector("#drawing");
  const context = canvas.getContext("2d", { alpha: true });
  const error = document.querySelector(".error");
  const stage = document.querySelector(".stage");
  const quotes = [...document.querySelectorAll(".quote")];
  const blackOverlay = document.querySelector(".fade-to-black");
  const growthScreens = 8;
  const reverseStart = growthScreens + quotes.length;
  const reverseScreens = 2.4;
  const blackoutScreens = 0.6;
  const drawingStart = 15.8;

  // Bounds describe the visible marks in each full-size drawing. They allow both
  // neighbouring drawings to grow together before one is blended into the next.
  const frames = [
    { file: "5380", bounds: [856, 524, 958, 620] },
    { file: "5381", bounds: [836, 505, 982, 636] },
    { file: "5392", bounds: [802, 478, 1070, 670] },
    { file: "5384", bounds: [755, 458, 1097, 726] },
    { file: "5385", bounds: [692, 398, 1182, 789] },
    { file: "5386", bounds: [582, 372, 1376, 832] },
    { file: "5387", bounds: [480, 320, 1479, 906] },
    { file: "5388", bounds: [395, 195, 1535, 944] },
    { file: "5389", bounds: [276, 144, 1683, 944] },
    { file: "5390", bounds: [245, 81, 1758, 1014] },
  ];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const mix = (start, end, amount) => start + (end - start) * amount;
  const smooth = (value) => {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  };
  let requestRender = () => {};

  function loadFrame(frame, attempt = 0) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = "assets/" + frame.file + ".png";
    }).then((image) => {
      frame.image = image;
      error.hidden = true;
      requestRender();
    }).catch(() => {
      // A temporary connection failure must not stop scroll animations.
      const delay = Math.min(30000, 1000 * (2 ** attempt));
      setTimeout(() => loadFrame(frame, attempt + 1), delay);
    });
  }

  function box(frame) {
    const [left, top, right, bottom] = frame.bounds;
    return {
      centerX: (left + right) / 2,
      centerY: (top + bottom) / 2,
      width: right - left,
      height: bottom - top,
    };
  }

  function paintFrame(frame, target, opacity, composite) {
    const source = box(frame);
    const scaleX = target.width / source.width;
    const scaleY = target.height / source.height;
    const x = target.centerX - source.centerX * scaleX;
    const y = target.centerY - source.centerY * scaleY;

    context.globalAlpha = opacity;
    context.globalCompositeOperation = composite;
    context.drawImage(frame.image, x, y, 1920 * scaleX, 1080 * scaleY);
  }

  function draw(progress, loaded) {
    const position = clamp(progress, 0, 1) * (loaded.length - 1);
    const index = Math.min(Math.floor(position), loaded.length - 2);
    const amount = position - index;
    const nearestLoaded = (wanted) => loaded.reduce((best, frame, i) =>
      frame.image && (!best || Math.abs(i - wanted) < best.distance)
        ? { frame, distance: Math.abs(i - wanted) } : best, null)?.frame;
    const first = nearestLoaded(index);
    const second = nearestLoaded(index + 1);
    if (!first || !second) return;
    const from = box(first);
    const to = box(second);
    const target = {
      centerX: canvas.width / 2,
      centerY: canvas.height / 2,
      width: mix(from.width, to.width, amount),
      height: mix(from.height, to.height, amount),
    };

    context.clearRect(0, 0, canvas.width, canvas.height);
    paintFrame(first, target, 1 - amount, "source-over");
    paintFrame(second, target, amount, "lighter");
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  }

  function scrollPosition() {
    const storyPosition = Math.max(0, window.scrollY - story.offsetTop) / Math.max(1, stage.clientHeight);
    scene.style.opacity = smooth((storyPosition - 15.25) / (drawingStart - 15.25));
    return Math.max(0, storyPosition - drawingStart);
  }

  function showQuotes(position) {
    const quotePosition = position - growthScreens;
    quotes.forEach((quote, index) => {
      const phase = quotePosition - index;
      const fadeIn = clamp((phase - 0.08) / 0.15, 0, 1);
      const fadeOut = 1 - clamp((phase - 0.78) / 0.15, 0, 1);
      const opacity = Math.min(fadeIn, fadeOut);
      quote.style.opacity = opacity;
      quote.style.visibility = opacity > 0 ? "visible" : "hidden";
      quote.setAttribute("aria-hidden", opacity < 0.5 ? "true" : "false");
    });
  }

  function renderScene(position, loaded) {
    const reverse = clamp((position - reverseStart) / reverseScreens, 0, 1);
    const drawingProgress = position < reverseStart
      ? clamp(position / growthScreens, 0, 1)
      : 1 - reverse;
    const openingOpacity = smooth(position / 0.55);
    const closingOpacity = 1 - smooth((reverse - 0.88) / 0.12);
    const blackout = smooth((position - reverseStart - reverseScreens) / blackoutScreens);

    draw(drawingProgress, loaded);
    canvas.style.opacity = openingOpacity * closingOpacity;
    blackOverlay.style.opacity = blackout;
    showQuotes(position);
  }

  {
    let current = scrollPosition();
    let target = current;
    let lastTime = 0;
    let request = 0;

    function animate(time) {
      const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16;
      lastTime = time;
      const smoothing = 1 - Math.exp(-elapsed / 85);
      current += (target - current) * smoothing;

      if (Math.abs(target - current) < 0.00005) current = target;
      renderScene(current, frames);

      if (current !== target) {
        request = requestAnimationFrame(animate);
      } else {
        request = 0;
        lastTime = 0;
      }
    }

    function update() {
      target = scrollPosition();
      document.body.classList.toggle("has-scrolled", target > 0.08);
      if (!request) request = requestAnimationFrame(animate);
    }

    requestRender = function () {
      if (!request) request = requestAnimationFrame(animate);
    };
    // Keep progress and captions responsive even if a drawing is still loading.
    renderScene(current, frames);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // Limit simultaneous downloads to avoid overloading slow connections.
    let nextFrame = 0;
    async function loadNext() {
      while (nextFrame < frames.length) {
        const frame = frames[nextFrame++];
        await loadFrame(frame);
      }
    }
    for (let i = 0; i < 3; i++) loadNext();
  }
})();


