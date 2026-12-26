(() => {
  const STORAGE_KEY = "prototype-01-tutorial-seen-v1";

  const COPY = {
    en: {
      eyebrow: "Interactive guide",
      close: "Close tutorial",
      skip: "Skip",
      back: "Back",
      next: "Next",
      start: "Start exploring",
      stepOf: (current, total) => `Step ${current} of ${total}`,
      zones: {
        left: {
          edge: "Left",
          title: "View presets",
          text: "Eight angles, from Dial to Exploded. Click one or press 1–8.",
        },
        right: {
          edge: "Right",
          title: "Control panels",
          text: "Parts, Explode, Crown & winding, and Demonstrations. Each opens a detailed drawer.",
        },
        top: {
          edge: "Top",
          title: "Utilities & strap",
          text: "Language, share, studio lighting, viewing guide, hide controls, and strap selection.",
        },
        bottom: {
          edge: "Bottom",
          title: "Time & zoom",
          text: "Pause or resume time, open time controls, zoom in or out, and reset the view.",
        },
      },
      controls: {
        rotate: {
          title: "Rotate view",
          chip: "Left-click + drag",
          text: "Hold the left mouse button and drag to turn the watch in any direction.",
          sub: "<b>Touch:</b> swipe with one finger.",
        },
        pan: {
          title: "Pan the watch",
          chip: "Right-click + drag",
          text: "Hold the right mouse button and drag to shift the watch across the frame.",
          sub: "<b>Also:</b> Shift + drag, or drag with two fingers.",
        },
        zoom: {
          title: "Zoom",
          chip: "Scroll wheel",
          text: "Scroll to move closer or pull back from the watch.",
          sub: "<b>Also:</b> pinch with two fingers.",
        },
        focus: {
          title: "Focus a detail",
          chip: "Double-click",
          text: "Double-click any part of the watch to zoom in on it.",
          sub: "<b>Single-click</b> to inspect a component.",
        },
      },
      tips: {
        crown: {
          title: "Wind the crown",
          text: "Click and drag the crown sideways to pull it, or up and down to wind.",
        },
        rotor: {
          title: "Spin the micro-rotor",
          text: "Click and drag around the micro-rotor to spin it.",
        },
        layers: {
          title: "Explore the movement",
          text: "Open Parts, Explode, Crown, or Demonstrations from the right-hand controls.",
        },
        clock: {
          title: "Control time",
          text: "Use play/pause at bottom left, or click the time to open the time controls.",
        },
      },
      shortcutsTitle: "Keyboard shortcuts",
      shortcuts: [
        ["1–8", "Switch view"],
        ["Space", "Pause / resume"],
        [".", "Advance one tooth"],
        ["R", "Reset view"],
        ["F", "Hide / show controls"],
        ["Esc", "Close panel or tutorial"],
      ],
      footnote: "You can revisit the full controls anytime in Viewing guide (the ? button at top right).",
    },
    id: {
      eyebrow: "Panduan interaktif",
      close: "Tutup tutorial",
      skip: "Lewati",
      back: "Kembali",
      next: "Lanjut",
      start: "Mulai menjelajahi",
      stepOf: (current, total) => `Langkah ${current} dari ${total}`,
      zones: {
        left: {
          edge: "Kiri",
          title: "Pilihan tampilan",
          text: "Delapan sudut pandang, dari Dial hingga Terurai. Klik salah satu atau tekan 1–8.",
        },
        right: {
          edge: "Kanan",
          title: "Panel kontrol",
          text: "Komponen, Uraikan, Mahkota, dan Demo. Setiap tombol membuka panel detail.",
        },
        top: {
          edge: "Atas",
          title: "Utilitas & tali",
          text: "Bahasa, bagikan, pencahayaan studio, panduan tampilan, sembunyikan kontrol, dan pilih tali.",
        },
        bottom: {
          edge: "Bawah",
          title: "Waktu & zoom",
          text: "Jeda atau lanjutkan waktu, buka kontrol waktu, perbesar atau perkecil, dan reset tampilan.",
        },
      },
      controls: {
        rotate: {
          title: "Putar tampilan",
          chip: "Klik kiri + seret",
          text: "Tahan tombol kiri mouse lalu seret untuk memutar jam ke segala arah.",
          sub: "<b>Sentuh:</b> geser dengan satu jari.",
        },
        pan: {
          title: "Geser jam",
          chip: "Klik kanan + seret",
          text: "Tahan tombol kanan mouse lalu seret untuk menggeser posisi jam di layar.",
          sub: "<b>Alternatif:</b> Shift + seret, atau dua jari.",
        },
        zoom: {
          title: "Zoom",
          chip: "Roda mouse",
          text: "Gulir roda mouse untuk mendekat atau menjauh dari jam.",
          sub: "<b>Alternatif:</b> cubit dengan dua jari.",
        },
        focus: {
          title: "Fokus ke detail",
          chip: "Klik dua kali",
          text: "Klik dua kali pada bagian jam untuk mendekat ke detailnya.",
          sub: "<b>Klik sekali</b> untuk melihat info komponen.",
        },
      },
      tips: {
        crown: {
          title: "Putar mahkota",
          text: "Klik dan seret mahkota ke samping untuk menariknya, atau ke atas dan bawah untuk memutar.",
        },
        rotor: {
          title: "Putar mikrorotor",
          text: "Klik dan seret melingkar pada mikrorotor untuk memutarnya.",
        },
        layers: {
          title: "Jelajahi mesin",
          text: "Buka Komponen, Uraikan, Mahkota, atau Demo dari kontrol di sisi kanan.",
        },
        clock: {
          title: "Atur waktu",
          text: "Gunakan tombol jeda di kiri bawah, atau klik tampilan waktu untuk membuka kontrol waktu.",
        },
      },
      shortcutsTitle: "Pintasan keyboard",
      shortcuts: [
        ["1–8", "Ganti sudut pandang"],
        ["Space", "Jeda / lanjutkan"],
        [".", "Maju satu gigi"],
        ["R", "Reset tampilan"],
        ["F", "Sembunyikan / tampilkan kontrol"],
        ["Esc", "Tutup panel atau tutorial"],
      ],
      footnote: "Tips lengkap selalu tersedia di Panduan tampilan (tombol ? di kanan atas).",
    },
  };

  const STEPS = {
    en: [
      {
        title: "Welcome to Prototype 01",
        lead: "Take a quick tour of the interface and learn how to move the watch before you dive in.",
      },
      {
        title: "Control the view",
        lead: "Use your mouse or touch gestures to orbit, pan, and zoom around the watch.",
      },
      {
        title: "Explore the watch",
        lead: "A few shortcuts to get more from the model.",
      },
    ],
    id: [
      {
        title: "Selamat datang di Prototype 01",
        lead: "Ikuti tur singkat antarmuka dan pelajari cara menggerakkan jam sebelum mulai menjelajah.",
      },
      {
        title: "Kendalikan tampilan",
        lead: "Gunakan mouse atau gerakan sentuh untuk memutar, menggeser, dan memperbesar jam.",
      },
      {
        title: "Jelajahi jam",
        lead: "Beberapa cara cepat untuk menikmati modelnya.",
      },
    ],
  };

  const lang = document.documentElement.lang === "id" ? "id" : "en";
  const t = COPY[lang];
  const steps = STEPS[lang];

  const lineIcon = paths =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const mouseSvg = {
    left: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M18 27V19A14 14 0 0 1 32 5v22Z" fill="var(--tut-accent)" stroke="none"/><rect x="18" y="5" width="28" height="54" rx="14" stroke="currentColor" stroke-width="2"/><path d="M18 27h28M32 5v22" stroke="currentColor" stroke-width="2"/></svg>`,
    right: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M46 27V19A14 14 0 0 0 32 5v22Z" fill="var(--tut-accent)" stroke="none"/><rect x="18" y="5" width="28" height="54" rx="14" stroke="currentColor" stroke-width="2"/><path d="M18 27h28M32 5v22" stroke="currentColor" stroke-width="2"/></svg>`,
    wheel: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="18" y="5" width="28" height="54" rx="14" stroke="currentColor" stroke-width="2"/><path d="M18 27h28M32 5v22" stroke="currentColor" stroke-width="2"/><rect x="29" y="11" width="6" height="12" rx="3" fill="var(--tut-accent)"/><path d="M48 31l3 3-3 3M51 34h-8" stroke="var(--tut-accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    double: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M18 27V19A14 14 0 0 1 32 5v22Z" fill="var(--tut-accent)" stroke="none"/><rect x="18" y="5" width="28" height="54" rx="14" stroke="currentColor" stroke-width="2"/><path d="M18 27h28M32 5v22" stroke="currentColor" stroke-width="2"/><path d="M48 27a11 11 0 0 1 0 10M53 23a17 17 0 0 1 0 18" stroke="var(--tut-accent)" stroke-width="2" stroke-linecap="round"/></svg>`,
  };

  const zoneIcon = {
    views: lineIcon('<path d="M4 7h16M4 12h11M4 17h7"/><path d="m16.5 15.5 3.5 2.5-3.5 2.5"/>'),
    controls: lineIcon(
      '<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    ),
    utilities: lineIcon(
      '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/><circle cx="7" cy="6.5" r=".8" fill="currentColor" stroke="none"/>',
    ),
    time: lineIcon('<circle cx="11" cy="11" r="7"/><path d="M11 7.5V11l2.5 1.5M19.5 19.5l-3.1-3.1"/>'),
  };

  const tipIcon = {
    crown: lineIcon('<path d="M5 16h14l1-8-4.5 3L12 5 8.5 11 4 8l1 8Z"/><path d="M6 19h12"/>'),
    rotor: lineIcon(
      '<path d="M20 12a8 8 0 0 1-13.7 5.6M4 12a8 8 0 0 1 13.7-5.6"/><path d="M17.7 3.5v3h-3M6.3 20.5v-3h3"/>',
    ),
    layers: lineIcon('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'),
    clock: lineIcon('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'),
  };

  const closeIcon = lineIcon('<path d="m6 6 12 12M18 6 6 18"/>');
  const infoIcon = lineIcon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>');

  function stepOne() {
    const zones = [
      ["views", t.zones.left.edge, t.zones.left.title, t.zones.left.text],
      ["controls", t.zones.right.edge, t.zones.right.title, t.zones.right.text],
      ["utilities", t.zones.top.edge, t.zones.top.title, t.zones.top.text],
      ["time", t.zones.bottom.edge, t.zones.bottom.title, t.zones.bottom.text],
    ];
    return `<div class="tut-zones">${zones
      .map(
        ([icon, edge, title, text]) =>
          `<article class="tut-zone"><div class="tut-zone__icon">${zoneIcon[icon]}</div><div><div class="tut-zone__edge">${edge}</div><h3>${title}</h3><p>${text}</p></div></article>`,
      )
      .join("")}</div>`;
  }

  function controlCard(icon, title, chip, text, sub) {
    return `<article class="tut-control"><div class="tut-mouse">${mouseSvg[icon]}</div><div class="tut-control__text"><div class="tut-control__head"><h3>${title}</h3><span class="tut-chip">${chip}</span></div><p>${text}</p><p class="tut-sub">${sub}</p></div></article>`;
  }

  function stepTwo() {
    return `<div class="tut-controls">${[
      controlCard("left", t.controls.rotate.title, t.controls.rotate.chip, t.controls.rotate.text, t.controls.rotate.sub),
      controlCard("right", t.controls.pan.title, t.controls.pan.chip, t.controls.pan.text, t.controls.pan.sub),
      controlCard("wheel", t.controls.zoom.title, t.controls.zoom.chip, t.controls.zoom.text, t.controls.zoom.sub),
      controlCard("double", t.controls.focus.title, t.controls.focus.chip, t.controls.focus.text, t.controls.focus.sub),
    ].join("")}</div>`;
  }

  function stepThree() {
    const tips = [
      ["crown", t.tips.crown.title, t.tips.crown.text],
      ["rotor", t.tips.rotor.title, t.tips.rotor.text],
      ["layers", t.tips.layers.title, t.tips.layers.text],
      ["clock", t.tips.clock.title, t.tips.clock.text],
    ];
    return `<div class="tut-explore"><div class="tut-tips">${tips
      .map(
        ([icon, title, text]) =>
          `<article class="tut-tip"><div class="tut-tip__icon">${tipIcon[icon]}</div><div><h3>${title}</h3><p>${text}</p></div></article>`,
      )
      .join("")}</div><aside class="tut-keys"><h3>${t.shortcutsTitle}</h3><div class="tut-keylist">${t.shortcuts
      .map(([key, label]) => `<div class="tut-keyrow"><kbd>${key}</kbd><span>${label}</span></div>`)
      .join("")}</div></aside><p class="tut-footnote">${infoIcon}<span>${t.footnote}</span></p></div>`;
  }

  const stepRenderers = [stepOne, stepTwo, stepThree];

  function seen() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markSeen() {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Storage can be unavailable in private or file contexts; the tutorial still works for this visit.
    }
  }

  let dialog;
  let index = 0;

  function buildDialog() {
    const el = document.createElement("dialog");
    el.id = "watch-tutorial";
    el.className = "tut-modal";
    el.setAttribute("aria-labelledby", "tut-title");
    el.innerHTML = `<header class="tut-head"><div class="tut-head__row"><div><div class="tut-eyebrow">${t.eyebrow}</div><h2 id="tut-title"></h2></div><button type="button" class="tut-close" data-tut="close" aria-label="${t.close}" title="${t.close}">${closeIcon}</button></div><p class="tut-lead" id="tut-lead"></p><div class="tut-progress"><span data-tut-progress aria-live="polite"></span><div class="tut-dots" data-tut-dots aria-hidden="true"></div></div></header><div class="tut-body" id="tut-body"></div><footer class="tut-foot"><button type="button" class="tut-textbtn" data-tut="skip">${t.skip}</button><div class="tut-actions"><button type="button" class="tut-btn tut-btn--ghost" data-tut="back">${t.back}</button><button type="button" class="tut-btn tut-btn--primary" data-tut="next"></button></div></footer>`;
    el.addEventListener("click", handleClick);
    el.addEventListener("cancel", event => {
      event.preventDefault();
      finish();
    });
    return el;
  }

  function render() {
    const step = steps[index];
    dialog.dataset.step = String(index + 1);
    dialog.querySelector("#tut-title").textContent = step.title;
    dialog.querySelector("#tut-lead").textContent = step.lead;
    dialog.querySelector("#tut-body").innerHTML = `<div class="tut-slide" data-tut-slide="${index + 1}">${stepRenderers[index]()}</div>`;
    dialog.querySelector("[data-tut-progress]").textContent = t.stepOf(index + 1, steps.length);
    dialog.querySelector("[data-tut-dots]").innerHTML = steps
      .map((_, i) => `<span class="${i === index ? "is-active" : ""}${i < index ? " is-done" : ""}"></span>`)
      .join("");
    dialog.querySelector("[data-tut='back']").hidden = index === 0;
    dialog.querySelector("[data-tut='skip']").hidden = index === steps.length - 1;
    dialog.querySelector("[data-tut='next']").textContent = index === steps.length - 1 ? t.start : t.next;
    dialog.querySelector("#tut-body").scrollTop = 0;
  }

  function handleClick(event) {
    const control = event.target.closest("[data-tut]");
    if (!control) return;
    const action = control.dataset.tut;
    if (action === "next") {
      if (index === steps.length - 1) {
        finish();
      } else {
        index += 1;
        render();
        dialog.querySelector("[data-tut='next']").focus({ preventScroll: true });
      }
    } else if (action === "back") {
      if (index > 0) {
        index -= 1;
        render();
        dialog.querySelector("[data-tut='back']").focus({ preventScroll: true });
      }
    } else if (action === "skip" || action === "close") {
      finish();
    }
  }

  function finish() {
    markSeen();
    if (dialog?.open) dialog.close();
    dialog?.remove();
    dialog = undefined;
  }

  function openTutorial(force = false) {
    if (dialog?.open || (!force && seen())) return;
    if (!dialog) dialog = buildDialog();
    index = 0;
    document.body.append(dialog);
    render();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.querySelector("[data-tut='next']").focus({ preventScroll: true });
  }

  function whenWatchReady() {
    const started = performance.now();
    const timer = window.setInterval(() => {
      if (document.querySelector("#loading.fallback")) {
        window.clearInterval(timer);
        return;
      }
      const loading = document.getElementById("loading");
      if (window.watch?.viewer && loading?.hidden) {
        window.clearInterval(timer);
        const params = new URLSearchParams(location.search);
        if (document.body.classList.contains("presenting") || params.get("ui") === "0" || params.has("tour")) return;
        window.setTimeout(() => {
          if (!document.body.classList.contains("presenting") && !document.querySelector("dialog[open]")) openTutorial();
        }, 450);
      } else if (performance.now() - started > 30000) {
        window.clearInterval(timer);
      }
    }, 120);
  }

  window.watchTutorial = { open: () => openTutorial(true) };

  if (!seen()) whenWatchReady();
})();
