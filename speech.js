(() => {
  const scene = document.querySelector(".speech-scene");
  const stage = document.querySelector(".speech-stage");
  const images = [...stage.querySelectorAll(".speech-pose img")];
  const shade = document.querySelector(".speech-end-shade");
  const fadeStart = 4.5;
  const fadeScreens = 0.6;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smooth = (value) => {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  };

  function waitForImage(image) {
    if (image.complete) {
      return image.naturalWidth ? Promise.resolve() : Promise.reject(new Error("Missing speech frame"));
    }
    return new Promise((resolve, reject) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", reject, { once: true });
    });
  }

  Promise.all(images.map(waitForImage)).then(() => {
    function update() {
      const position = clamp((window.scrollY - scene.offsetTop) / Math.max(1, stage.clientHeight), 0, fadeStart + fadeScreens);
      shade.style.opacity = smooth((position - fadeStart) / fadeScreens);
    }

    update();
    stage.classList.add("is-ready");
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }).catch((error) => {
    console.error("The speech frames could not be loaded:", error);
  });
})();
