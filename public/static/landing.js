(() => {
  const dataElement = document.getElementById("hero-editions");
  if (!dataElement) return;

  let editions;
  try {
    editions = JSON.parse(dataElement.textContent || "[]");
  } catch {
    return;
  }
  if (!Array.isArray(editions) || editions.length === 0) return;

  const image = document.getElementById("hero-image");
  const caption = document.getElementById("edition");
  const count = document.getElementById("hero-count");
  const previous = document.getElementById("prev-edition");
  const next = document.getElementById("next-edition");
  if (!image || !caption || !count) return;

  const pad = value => String(value).padStart(2, "0");
  let index = 0;
  let swapTimer = 0;

  const apply = item => {
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.label;
    count.textContent = `${pad(index + 1)} / ${pad(editions.length)}`;
    image.classList.remove("is-switching");
  };

  const show = step => {
    index = (index + step + editions.length) % editions.length;
    const item = editions[index];
    window.clearTimeout(swapTimer);
    image.classList.add("is-switching");
    swapTimer = window.setTimeout(() => apply(item), 180);
  };

  previous?.addEventListener("click", () => show(-1));
  next?.addEventListener("click", () => show(1));

  // Warm the remaining hero plates once the page is idle so switching feels instant.
  const warm = () => {
    for (const edition of editions.slice(1)) {
      const preload = new Image();
      preload.src = edition.src;
    }
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(warm, { timeout: 1800 });
  else window.setTimeout(warm, 500);
})();
