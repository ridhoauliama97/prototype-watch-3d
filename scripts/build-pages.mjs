import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const escapeHtml = value =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function renderTemplate(template, values, rawKeys = new Set()) {
  let output = template;
  for (const [token, value] of Object.entries(values)) {
    const replacement = rawKeys.has(token) ? String(value) : escapeHtml(value);
    output = output.replaceAll(`%%${token}%%`, replacement);
  }
  const leftovers = output.match(/%%[A-Z_]+%%/g);
  if (leftovers) throw new Error(`Unresolved template tokens: ${[...new Set(leftovers)].join(", ")}`);
  return output;
}

/* -------------------------------------------------------------------------- */
/* Watch page                                                                  */
/* -------------------------------------------------------------------------- */

const watchTemplate = fs.readFileSync(path.join(root, "src/pages/watch.template.html"), "utf8");

const watchPages = {
  id: {
    LANG: "id",
    TITLE: "Prototype 01 · Kalender abadi emas putih",
    DESCRIPTION:
      "Kalender abadi emas putih. Ikuti jarum tanggal melewati bulan, balikkan jam tangan, dan putar mikrorotor dalam 3D.",
    OG_LOCALE: "id_ID",
    CANONICAL: "/id/watch/",
    LOADING: "Menyusun mekanisme",
    CANVAS_LABEL:
      "Jam tangan 3D Prototype 01. Seret untuk memutar, gulir untuk memperbesar, Shift+seret untuk menggeser.",
    NAV_STRAP: "Ganti tali",
    NAV_VIEWS: "Tampilan",
    NAV_CONTROLS: "Kontrol",
    CLOSE: "Tutup",
    NOSCRIPT: "Aktifkan JavaScript untuk menjelajahi jam tangan ini.",
  },
  en: {
    LANG: "en",
    TITLE: "Prototype 01 · White gold perpetual calendar",
    DESCRIPTION:
      "A white gold perpetual calendar. Follow the date hand across the moon, turn the watch over and wind the micro-rotor in 3D.",
    OG_LOCALE: "en_GB",
    CANONICAL: "/en/watch/",
    LOADING: "Assembling the movement",
    CANVAS_LABEL: "Prototype 01 3D watch. Drag to rotate, scroll to zoom, Shift-drag to pan.",
    NAV_STRAP: "Change strap",
    NAV_VIEWS: "Views",
    NAV_CONTROLS: "Controls",
    CLOSE: "Close",
    NOSCRIPT: "Enable JavaScript to explore this watch.",
  },
};

for (const [lang, values] of Object.entries(watchPages)) {
  const html = renderTemplate(watchTemplate, values);
  const dir = path.join(root, "public", lang, "watch");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log(`Wrote public/${lang}/watch/index.html`);
}

/* -------------------------------------------------------------------------- */
/* Collection landing page                                                     */
/* -------------------------------------------------------------------------- */

const homeTemplate = fs.readFileSync(path.join(root, "src/pages/home.template.html"), "utf8");
const arrowIcon =
  '<svg viewBox="0 0 24 24" fill="none" width="20" height="20" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';

const landingPages = {
  id: {
    LANG: "id",
    TITLE: "Prototype 01 · Kalender abadi emas putih",
    DESCRIPTION:
      "Kalender abadi emas putih. Ikuti jarum tanggal melewati bulan, balikkan jam tangan, dan putar mikrorotor dalam 3D.",
    OG_LOCALE: "id_ID",
    CANONICAL: "/id/",
    NAV_LABEL: "Navigasi utama",
    LANG_LABEL: "Bahasa",
    links: [
      { href: "/id/watch/?view=front", label: "Dial" },
      { href: "/id/watch/?view=moon", label: "Fase bulan" },
      { href: "/id/watch/?view=back", label: "Mesin" },
      { href: "/id/watch/?view=exploded", label: "Terurai" },
    ],
    HERO_ALT: "Jam tangan Prototype 01 dengan tali kulit cokelat",
    STRAPLINE: "Kalender abadi emas putih",
    LEAD: "Pada tengah malam tanggal lima belas, jarum tanggal melompat sembilan puluh derajat untuk membiarkan bulan tetap terlihat.",
    EXPLORE_LABEL: "Jelajahi dalam 3D",
    EXPLORE_HREF: "/id/watch/?view=front",
    SPECS_LABEL: "Lihat spesifikasi",
    SPECS_HREF: "#spesifikasi",
    TOUR_HREF: "/id/watch/?tour=hero",
    TOUR_LABEL: "Tur berpemandu",
    EDITION_INITIAL: "Kulit cokelat",
    PREV_LABEL: "Sebelumnya",
    NEXT_LABEL: "Berikutnya",
    STATS_ID: "spesifikasi",
    STATS_LABEL: "Spesifikasi utama",
    stats: [
      ["Diameter casing", '40 <span>mm</span>'],
      ["Tinggi keseluruhan", '11.92 <span>mm</span>'],
      ["Frekuensi", '4 <span>Hz</span>'],
      ["Cadangan daya model", '48 <span>h</span>'],
    ],
    VIEWS_ID: "koleksi",
    VIEWS_EYEBROW: "KOLEKSI　 /　 JELAJAHI",
    VIEWS_TITLE: "Tiga sudut pandang, satu jam tangan",
    VIEWS_INTRO:
      "Setiap tampilan membuka sisi berbeda dari Prototype 01. Mulai dari dial, balikkan untuk melihat mesin, lalu uraikan seluruh rakitannya.",
    cards: [
      {
        no: "01",
        href: "/id/watch/?view=front",
        img: "/plates/studio-front.webp",
        alt: "Dial Prototype 01",
        title: "Dial & kalender abadi",
        text: "Dua subdial cekung, jarum tanggal sabit, dan bukaan bulan di bagian bawah dial.",
        link: "Buka tampilan dial",
      },
      {
        no: "02",
        href: "/id/watch/?view=back",
        img: "/plates/studio-back.webp",
        alt: "Mesin Prototype 01",
        title: "Mesin & mikrorotor",
        text: "Jembatan perak Jerman, mikrorotor dengan rim platina, dan roda imbang yang berdenyut pada 4 Hz.",
        link: "Buka tampilan mesin",
      },
      {
        no: "03",
        href: "/id/watch/?view=exploded",
        img: "/plates/studio-exploded.webp",
        alt: "Rakitan terurai Prototype 01",
        title: "Rakitan terurai",
        text: "Lihat seluruh lapisan jam tangan terurai sepanjang sumbunya, dari safir depan hingga tutup belakang.",
        link: "Buka tampilan terurai",
      },
    ],
    editions: [
      {
        src: "/plates/studio-hero.webp",
        label: "Kulit cokelat",
        alt: "Jam tangan Prototype 01 dengan tali kulit cokelat",
      },
      {
        src: "/plates/night-back.webp",
        label: "Mesin",
        alt: "Tampilan belakang mesin jam tangan Prototype 01",
      },
      {
        src: "/plates/night-band.webp",
        label: "Gelang emas putih",
        alt: "Jam tangan Prototype 01 dengan gelang emas putih",
      },
    ],
    FOOTER_NOTE:
      "Studi desain interaktif. Cadangan daya, lompatan tanggal, dan escapement menggunakan batasan gerak yang diidealkan. Toleransi fisik dan ketepatan waktu belum diuji.",
    FOOTER_CREDITS: "Prototype 01 | NASA's Scientific Visualization Studio · LRO LOLA / LROC",
    COPYRIGHT: "© 2026 Prototype 01. Hak cipta dilindungi.",
    REPO_URL: "https://github.com/ridhoauliama97/prototype-watch-3d",
    REPO_LABEL: "github.com/ridhoauliama97/prototype-watch-3d",
    REPO_ARIA: "Buka repositori GitHub di tab baru",
  },
  en: {
    LANG: "en",
    TITLE: "Prototype 01 · White gold perpetual calendar",
    DESCRIPTION:
      "A white gold perpetual calendar. Follow the date hand across the moon, turn the watch over and wind the micro-rotor in 3D.",
    OG_LOCALE: "en_GB",
    CANONICAL: "/en/",
    NAV_LABEL: "Main navigation",
    LANG_LABEL: "Language",
    links: [
      { href: "/en/watch/?view=front", label: "Dial" },
      { href: "/en/watch/?view=moon", label: "Moon phase" },
      { href: "/en/watch/?view=back", label: "Movement" },
      { href: "/en/watch/?view=exploded", label: "Exploded" },
    ],
    HERO_ALT: "Prototype 01 white gold perpetual calendar with brown leather strap",
    STRAPLINE: "The white gold perpetual calendar",
    LEAD: "At midnight on the fifteenth, the date hand leaps ninety degrees to leave the moon in view.",
    EXPLORE_LABEL: "Explore in 3D",
    EXPLORE_HREF: "/en/watch/?view=front",
    SPECS_LABEL: "View specifications",
    SPECS_HREF: "#specifications",
    TOUR_HREF: "/en/watch/?tour=hero",
    TOUR_LABEL: "Guided tour",
    EDITION_INITIAL: "Brown leather",
    PREV_LABEL: "Previous",
    NEXT_LABEL: "Next",
    STATS_ID: "specifications",
    STATS_LABEL: "Key specifications",
    stats: [
      ["Case diameter", '40 <span>mm</span>'],
      ["Overall height", '11.92 <span>mm</span>'],
      ["Frequency", '4 <span>Hz</span>'],
      ["Modelled reserve", '48 <span>h</span>'],
    ],
    VIEWS_ID: "collection",
    VIEWS_EYEBROW: "COLLECTION　 /　 EXPLORE",
    VIEWS_TITLE: "Three views, one watch",
    VIEWS_INTRO:
      "Each view opens a different side of Prototype 01. Start at the dial, turn it over to see the movement, then take the whole assembly apart.",
    cards: [
      {
        no: "01",
        href: "/en/watch/?view=front",
        img: "/plates/studio-front.webp",
        alt: "Prototype 01 dial",
        title: "Dial & perpetual calendar",
        text: "Two recessed registers, a crescent date hand and the moon aperture below.",
        link: "Open the dial view",
      },
      {
        no: "02",
        href: "/en/watch/?view=back",
        img: "/plates/studio-back.webp",
        alt: "Prototype 01 movement",
        title: "Movement & micro-rotor",
        text: "A German silver bridge, a platinum-rimmed micro-rotor and a balance beating at 4 Hz.",
        link: "Open the movement view",
      },
      {
        no: "03",
        href: "/en/watch/?view=exploded",
        img: "/plates/studio-exploded.webp",
        alt: "Prototype 01 exploded assembly",
        title: "Exploded assembly",
        text: "See every layer of the watch open along its axis, from the front sapphire to the caseback.",
        link: "Open the exploded view",
      },
    ],
    editions: [
      {
        src: "/plates/studio-hero.webp",
        label: "Brown leather",
        alt: "Prototype 01 white gold perpetual calendar with brown leather strap",
      },
      {
        src: "/plates/night-back.webp",
        label: "Movement",
        alt: "Prototype 01 movement seen from the back",
      },
      {
        src: "/plates/night-band.webp",
        label: "White gold bracelet",
        alt: "Prototype 01 white gold perpetual calendar with bracelet",
      },
    ],
    FOOTER_NOTE:
      "An interactive design study. Power reserve, date jump and escapement use idealised motion constraints. Physical tolerances and timekeeping have not been tested.",
    FOOTER_CREDITS: "Prototype-01 | NASA's Scientific Visualization Studio · LRO LOLA / LROC",
    COPYRIGHT: "© 2026 Prototype 01. All rights reserved.",
    REPO_URL: "https://github.com/ridhoauliama97/prototype-watch-3d",
    REPO_LABEL: "github.com/ridhoauliama97/prototype-watch-3d",
    REPO_ARIA: "Open the GitHub repository in a new tab",
  },
};

function buildLandingValues(lang, data) {
  const navLinks = data.links
    .map(link => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`)
    .join("");

  const langSwitch = [
    `<a href="/en/" lang="en" hreflang="en"${lang === "en" ? ' aria-current="page"' : ""}>EN</a>`,
    '<span class="sep" aria-hidden="true">/</span>',
    `<a href="/id/" lang="id" hreflang="id"${lang === "id" ? ' aria-current="page"' : ""}>ID</a>`,
  ].join("");

  const footerLang = [
    `<a lang="en" hreflang="en" href="/en/"${lang === "en" ? ' aria-current="page"' : ""}>English</a>`,
    `<a lang="id" hreflang="id" href="/id/"${lang === "id" ? ' aria-current="page"' : ""}>Bahasa Indonesia</a>`,
  ].join("");

  const numbers = data.stats
    .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${value}</dd></div>`)
    .join("");

  const cards = data.cards
    .map(
      card =>
        `<a class="view-card" href="${escapeHtml(card.href)}">` +
        `<figure><img src="${escapeHtml(card.img)}" alt="${escapeHtml(card.alt)}" width="1200" height="990" loading="lazy" decoding="async"></figure>` +
        `<div class="card-body"><span class="card-no">${escapeHtml(card.no)}</span>` +
        `<h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p>` +
        `<span class="card-link">${escapeHtml(card.link)}${arrowIcon}</span></div></a>`,
    )
    .join("");

  const editionsJson = JSON.stringify(data.editions).replaceAll("<", "\\u003c");

  return {
    raw: new Set([
      "NAV_LINKS",
      "LANG_SWITCH",
      "FOOTER_LANG",
      "NUMBERS",
      "CARDS",
      "EDITIONS_JSON",
    ]),
    values: {
      ...data,
      NAV_LINKS: navLinks,
      LANG_SWITCH: langSwitch,
      FOOTER_LANG: footerLang,
      NUMBERS: numbers,
      CARDS: cards,
      EDITIONS_JSON: editionsJson,
    },
  };
}

for (const [lang, data] of Object.entries(landingPages)) {
  const { values, raw } = buildLandingValues(lang, data);
  const html = renderTemplate(homeTemplate, values, raw);
  const dir = path.join(root, "public", lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log(`Wrote public/${lang}/index.html`);
}
