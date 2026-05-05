class SimpleTemplateEngine {
  constructor(template_url) { this.template_url = template_url; }
  loadTemplate() {
    return fetch(this.template_url, { cache: "no-store" })
      .then(r => r.text()).then(t => { this.template = t; });
  }
  renderTemplate(tag_id, data) {
    const el = document.getElementById(tag_id);
    el.innerHTML = this._renderFragment(this.template, data);
  }
  _renderFragment(text, data) {
    let out = text;

    // Strip Handlebars-style comments
    out = out.replace(/{{!--[\s\S]*?--}}/g, "");

    // EACH
    out = out.replace(/{{#each (\w+)}}([\s\S]*?){{\/each}}/g, (m, arr, frag) => {
      const list = data?.[arr];
      if (!Array.isArray(list)) return "";
      return list.map(item => this._renderFragment(frag, item)).join("");
    });

    // IF-ELSE
    out = out.replace(/{{#if (\w+)}}([\s\S]*?){{else}}([\s\S]*?){{\/if}}/g,
      (m, cond, ifFrag, elseFrag) => {
        const pass = !!(data && data[cond]);
        return this._renderFragment(pass ? ifFrag : elseFrag, data);
      }
    );

    // IF (no else)
    out = out.replace(/{{#if (\w+)}}([\s\S]*?){{\/if}}/g,
      (m, cond, frag) => (data && data[cond]) ? this._renderFragment(frag, data) : ""
    );

    // VARIABLES (includes {{this}} for arrays of strings/numbers)
    out = out.replace(/{{(\w+)}}/g, (m, key) => {
      if (key === "this") {
        if (typeof data === "string" || typeof data === "number") return String(data);
        if (data && Object.prototype.hasOwnProperty.call(data, "this")) return data["this"] ?? "";
        return "";
      }
      return (data && data[key] != null) ? String(data[key]) : "";
    });

    return out;
  }
}

// Helpers
function withTimeout(promise, ms) {
  const t = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
  return Promise.race([promise, t]);
}
async function fetchNoStoreJSON(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("fetch failed: " + url);
  return res.json();
}
function escapeAttr(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

// JSON validation
const SCHEMAS = {
  landing: {
    required: ["headline"],
    oneOf: [["heroImage", "heroImg"]],
    arrays: { eras: ["title", "img", "alt", "credit", "href"], timeline: ["year", "label"] }
  },
  "broadband-to-lte": {
    required: ["intro"],
    oneOf: [["heroImage", "heroImg"]]
  },
  "lte-to-5g": {
    required: ["intro"],
    oneOf: [["heroImage", "heroImg"]]
  },
  "5g-smart-connectivity": {
    required: [],
    oneOf: [["heroImage", "heroImg"]]
  }
};

function validateJSON(obj, schema) {
  const errs = [];
  (schema.required || []).forEach(k => { if (!(k in obj)) errs.push(`missing "${k}"`); });
  (schema.oneOf || []).forEach(group => {
    const ok = group.some(k => k in obj);
    if (!ok) errs.push(`needs one of [${group.join(", ")}]`);
  });
  const arrays = schema.arrays || {};
  Object.keys(arrays).forEach(arrKey => {
    if (!(arrKey in obj)) return;
    if (!Array.isArray(obj[arrKey])) { errs.push(`"${arrKey}" should be an array`); return; }
    const req = arrays[arrKey];
    obj[arrKey].forEach((item, i) => req.forEach(k => {
      if (!(k in item)) errs.push(`${arrKey}[${i}] missing "${k}"`);
    }));
  });
  return errs;
}

function normalizePageData(pageKey, data) {
  const d = { ...data };
  if (!d.heroImage && d.heroImg) d.heroImage = d.heroImg;

  if (pageKey === "landing") {
    d.eras = Array.isArray(d.eras) ? d.eras : [];
    d.timeline = Array.isArray(d.timeline) ? d.timeline : [];
    d.stats = Array.isArray(d.stats) ? d.stats : [];
  }
  if (pageKey === "broadband-to-lte") {
    d.s1_rows = Array.isArray(d.s1_rows) ? d.s1_rows : [];
  }
  if (pageKey === "lte-to-5g") {
    d.s1_paragraphs = Array.isArray(d.s1_paragraphs) ? d.s1_paragraphs : [];
    d.s1_collage = Array.isArray(d.s1_collage) ? d.s1_collage : [];
    d.s2_paragraphs = Array.isArray(d.s2_paragraphs) ? d.s2_paragraphs : [];
    d.s2_thumbs = Array.isArray(d.s2_thumbs) ? d.s2_thumbs : [];
    d.s3_paragraphs = Array.isArray(d.s3_paragraphs) ? d.s3_paragraphs : [];
  }
  if (pageKey === "5g-smart-connectivity") {
    d.s1 = Array.isArray(d.s1) ? d.s1 : [];
    d.s2 = Array.isArray(d.s2) ? d.s2 : [];
    d.s3 = Array.isArray(d.s3) ? d.s3 : [];
  }
  return d;
}

async function loadDataValidated(pageKey, primaryUrl, fallbackUrl) {
  const schema = SCHEMAS[pageKey] || { required: [] };

  try {
    const pData = await fetchNoStoreJSON(primaryUrl);
    const pNorm = normalizePageData(pageKey, pData);
    const pErrs = validateJSON(pNorm, schema);
    if (pErrs.length === 0) return { data: pNorm, source: "primary", valid: true, errors: [] };

    console.warn(`[schema] primary invalid for "${pageKey}":`, pErrs);
    try {
      const fbAll = await fetchNoStoreJSON(fallbackUrl);
      const raw = fbAll[pageKey] || fbAll;
      const fNorm = normalizePageData(pageKey, raw);
      const fErrs = validateJSON(fNorm, schema);
      if (fErrs.length === 0) return { data: fNorm, source: "fallback", valid: true, errors: [] };
      console.warn(`[schema] fallback invalid for "${pageKey}":`, fErrs);
      return { data: pNorm, source: "primary", valid: false, errors: pErrs };
    } catch (e2) {
      console.warn(`[data] fallback fetch failed for "${pageKey}":`, e2.message);
      return { data: pNorm, source: "primary", valid: false, errors: pErrs };
    }
  } catch (e1) {
    console.warn(`[data] primary fetch failed for "${pageKey}":`, e1.message);
    try {
      const fbAll = await fetchNoStoreJSON(fallbackUrl);
      const raw = fbAll[pageKey] || fbAll;
      const fNorm = normalizePageData(pageKey, raw);
      const fErrs = validateJSON(fNorm, schema);
      if (fErrs.length === 0) return { data: fNorm, source: "fallback", valid: true, errors: [] };
      return { data: fNorm, source: "fallback", valid: false, errors: fErrs };
    } catch (e3) {
      console.error(`[data] both primary & fallback failed for "${pageKey}"`);
      return { data: null, source: "none", valid: false, errors: [e1.message, e3.message] };
    }
  }
}

// WB API (+ local fallback)
async function wbSeries(indicator) {
  const url = `https://api.worldbank.org/v2/country/KOR/indicator/${indicator}?format=json`;
  try {
    const res = await withTimeout(fetch(url, { cache: "no-store" }), 10000);
    if (!res.ok) throw new Error("WB error");
    const json = await res.json();
    const series = (json && json[1]) ? json[1] : [];
    const clean = series.filter(d => d.value !== null)
      .map(d => ({ year: d.date, y: +d.value }));
    return { series: clean, status: "live" };
  } catch {
    try {
      const fb = await fetchNoStoreJSON("data/fallback-wb.json");
      let s = fb[indicator] || [];
      if (Array.isArray(s)) return { series: s, status: "fallback" };
      if (s && typeof s === "object" && "value" in s) {
        return { series: [{ year: s.year, y: +s.value }], status: "fallback" };
      }
    } catch { }
    return { series: [], status: "none" };
  }
}

// Page 1 data hydration (WB API)
async function prepareBroadbandToLTEData(base) {
  const [fixed, mobile] = await Promise.all([
    wbSeries("IT.NET.BBND.P2"),
    wbSeries("IT.CEL.SETS.P2")
  ]);

  const years = [2004, 2005, 2006, 2007, 2008];
  const pick = (pack, y) => {
    const hit = pack && pack.series && pack.series.find(d => d.year === String(y));
    return hit ? +hit.y : null;
  };

  const s1_rows_api = years.map(y => {
    const f = pick(fixed, y); const m = pick(mobile, y);
    if (f == null || m == null) return null;
    return {
      year: String(y),
      fixedPct: f, mobilePct: m,
      fixedVal: `${f.toFixed(1)}/100`,
      mobileVal: `${m.toFixed(1)}/100`
    };
  }).filter(Boolean);

  const s1_rows = s1_rows_api.length ? s1_rows_api : (Array.isArray(base.s1_rows) ? base.s1_rows : []);

  return {
    ...base, s1_rows, s1_wb: {
      fixed: fixed?.status || "none",
      mobile: mobile?.status || "none"
    }
  };
}

// Page 2 / 3 UI helpers
function p2_bindOlympicThumbs() {
  const strip = document.getElementById('p2-olympics');
  const caption = document.getElementById('p2-demo-caption');
  if (!strip) return;
  strip.querySelectorAll('.p2-thumb').forEach(fig => {
    fig.addEventListener('click', () => {
      strip.querySelectorAll('.p2-thumb').forEach(f => f.classList.remove('active'));
      fig.classList.add('active');
      if (caption) caption.textContent = fig.getAttribute('data-caption') || '';
    });
  });
}
function p2_initHScroll() {
  const groups = {};
  document.querySelectorAll('.p2-hbtn[data-target]').forEach(btn => {
    const id = btn.getAttribute('data-target');
    (groups[id] = groups[id] || []).push(btn);
    btn.addEventListener('click', () => {
      const el = document.getElementById(id);
      if (el) el.scrollBy({ left: (+btn.getAttribute('data-dir') || 1) * 280, behavior: 'smooth' });
    });
  });
}
function p2_initCoverageStepper() {
  const root = document.getElementById('p2-coverage');
  if (!root) return;
  const frames = Array.from(root.querySelectorAll('.frame'));
  const dots = Array.from(root.querySelectorAll('.dots .dot'));
  let i = 0;
  const show = (idx) => {
    i = (idx + frames.length) % frames.length;
    frames.forEach((f, k) => f.style.display = (k === i ? 'block' : 'none'));
    dots.forEach((d, k) => d.classList.toggle('active', k === i));
  };
  const prev = root.querySelector('.nav.prev');
  const next = root.querySelector('.nav.next');
  if (prev) prev.addEventListener('click', () => show(i - 1));
  if (next) next.addEventListener('click', () => show(i + 1));
  dots.forEach((d, k) => d.addEventListener('click', () => show(k)));
  show(0);
}

// Router
const params = new URLSearchParams(window.location.search);
const page = params.get("page") || "landing";
const templatePath = `templates/${page}.html`;
const dataPath = `data/${page}.json`;
const engine = new SimpleTemplateEngine(templatePath);

// App init
async function init() {
  try {
    await engine.loadTemplate();

    // Validate + load
    const { data, source } = await loadDataValidated(page, dataPath, "data/fallback.json");
    if (!data) throw new Error("No valid data after fallback");
    const baseView = { loaded: true, ...data, dataSource: source };

    // Render immediately
    engine.renderTemplate("content", baseView);

    if (page === "landing") {
      if (location.hash) {
        const t = document.querySelector(location.hash);
        if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
      // Fetch World Bank series in background, then re-render stats
      Promise.all([
        wbSeries("IT.NET.USER.ZS"),
        wbSeries("IT.CEL.SETS.P2"),
        wbSeries("SP.POP.TOTL")
      ]).then(([u, m, p]) => {
        const latest = s => (s && s.series && s.series.length ? s.series[0] : null);
        const U = latest(u), M = latest(m), P = latest(p);
        const stats = [
          { title: "Internet Users (% of population)", value: U ? U.y.toFixed(1) + "%" : "—", valueNum: U?.y || 0, year: U?.year || "", isPct: true },
          { title: "Mobile Subscriptions (per 100 people)", value: M ? M.y.toFixed(1) : "—", valueNum: M?.y || 0, year: M?.year || "", isPer100: true },
          { title: "Population", value: P ? new Intl.NumberFormat().format(Math.round(P.y)) : "—", valueNum: P ? Math.round(P.y) : 0, year: P?.year || "", isPopulation: true, popMax: P ? Math.round(P.y * 1.05) : 60000000 }
        ];
        engine.renderTemplate("content", { ...baseView, stats });
      }).catch(() => { });
      return;
    }

    if (page === "broadband-to-lte") {
      // Hydrate chart rows
      prepareBroadbandToLTEData({ ...data })
        .then(viewData => engine.renderTemplate("content", { loaded: true, ...viewData, dataSource: source }))
        .catch(() => { });
      return;
    }

    if (page === "lte-to-5g") {
      p2_initHScroll(); p2_bindOlympicThumbs(); p2_initCoverageStepper();
      return;
    }



  } catch (err) {
    console.error("Fatal init error:", err);
    // Minimal UI fallback if everything fails
    engine.renderTemplate("content", {
      loaded: true,
      headline: "South Korea’s Internet Evolution: 2004–2025",
      subheading: "Content failed to load — minimal fallback.",
      heroImage: "images/seoul-skyline.jpg",
      heroCredit: "",
      ctas: [], stats: [], eras: [], timeline: [], numbers: []
    });
  }
}
document.addEventListener("DOMContentLoaded", init);

// Client-side routing for local pages
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a) return;
  const href = a.getAttribute("href");
  const m = href && href.match(/(?:^|\/)(broadband-to-lte|lte-to-5g|5g-smart-connectivity)\.html$/);
  if (m) {
    e.preventDefault();
    window.location.href = `index.html?page=${m[1]}`;
  }
});

// Loading state 
(function () {
  function contentEl() { return document.getElementById('content'); }
  document.addEventListener('DOMContentLoaded', () => {
    const el = contentEl();
    if (el) { el.classList.add('is-loading'); }
  });
  try {
    const _render = SimpleTemplateEngine.prototype.renderTemplate;
    let cleared = false;
    SimpleTemplateEngine.prototype.renderTemplate = function (tag_id, data) {
      const res = _render.call(this, tag_id, data);
      if (!cleared) {
        const el = contentEl();
        if (el) { el.classList.remove('is-loading'); }
        cleared = true;
      }
      return res;
    };
  } catch { }
})();
