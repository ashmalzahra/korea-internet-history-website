# 🌐 Korea Connected — South Korea's Internet Evolution (2004–2025)

> A four-page responsive website tracing South Korea's journey from world-leading broadband to nationwide 5G and smart cities — built with a custom template engine, World Bank API integration, JSON validation, and offline fallback support.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![World Bank API](https://img.shields.io/badge/API-World%20Bank-blue?style=for-the-badge)

---

## 📗 Table of Contents

- [📖 About the Project](#-about-the-project)
- [💻 Getting Started](#-getting-started)
- [Live Demo](#live-demo)
- [📄 Documentation](#-documentation)
- [🗂 Project Structure](#-project-structure)
- [📄 Pages](#-pages)
  - [Landing Page](#landing-page)
  - [Page 1 — Broadband to LTE (2004–2013)](#page-1--broadband-to-lte-20042013)
  - [Page 2 — LTE to 5G (2013–2019)](#page-2--lte-to-5g-20132019)
  - [Page 3 — 5G & Smart Connectivity (2019–2025)](#page-3--5g--smart-connectivity-20192025)
- [⚙️ Technical Implementation](#️-technical-implementation)
  - [Template Engine](#template-engine)
  - [JSON Validation](#json-validation)
  - [World Bank API & Offline Fallback](#world-bank-api--offline-fallback)
  - [Client-Side Routing](#client-side-routing)
- [♿ Accessibility & Validation](#-accessibility--validation)
- [📁 Data Sources & Media Credits](#-data-sources--media-credits)
- [🔭 Possible Future Improvements](#-possible-future-improvements)
- [👤 Author](#-author)
- [🤝 Contributing](#-contributing)
- [📝 License](#-license)

---

## 📖 About the Project

**Korea Connected** is a Web Development (CM1040) coursework project documenting South Korea's internet history from 2004 to 2025 — spanning broadband dominance, the LTE era, the world's first nationwide 5G launch, and the ongoing smart city rollout.

The site is built as a single-page application served from `index.html`, with a URL query parameter (`?page=`) driving a client-side router that loads the appropriate JSON data and HTML template for each section. All dynamic content — era cards, timeline ribbons, stats, milestones, glossary entries — is rendered from JSON files using a custom Handlebars-inspired template engine written from scratch in vanilla JavaScript.

The live stats section fetches three World Bank indicators in real time, with a locally cached fallback JSON if the API is unreachable.

---

## 💻 Getting Started

The site loads JSON and template files via `fetch()`, so it **requires a local server** — opening `index.html` directly via `file://` will block all data requests due to browser CORS restrictions.

**Option 1 — VS Code Live Server (recommended)**

Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension, right-click `index.html` inside the `Final/` folder, and select **Open with Live Server**.

**Option 2 — Python**

```bash
cd Final
python -m http.server 8000
```

Then open `http://localhost:8000`.

**Option 3 — Node.js**

```bash
cd Final
npx serve .
```

Navigate between pages using the navbar or the hero CTA buttons. Live World Bank data loads if you're connected to the internet; the offline fallback kicks in automatically if not.

---

## Live Demo

[Live Demo Link](https://ashmalzahra.github.io/korea-internet-history-website/)

---

## 📄 Documentation

[📄Project Report](docs/web-development-report.pdf)

---

## 🗂 Project Structure

```
Final/
│
├── index.html                      # Single entry point for all pages
├── script.js                       # Template engine, router, API logic, JSON validation
├── style.css                       # Responsive styles for all pages
│
├── templates/
│   ├── landing.html                # Landing page template
│   ├── broadband-to-lte.html       # Page 1 template
│   ├── lte-to-5g.html              # Page 2 template
│   └── 5g-smart-connectivity.html  # Page 3 template
│
├── data/
│   ├── landing.json                # Landing page content
│   ├── broadband-to-lte.json       # Page 1 content
│   ├── lte-to-5g.json              # Page 2 content
│   ├── 5g-smart-connectivity.json  # Page 3 content
│   └── fallback-wb.json            # Offline fallback for World Bank API data
│
└── images/                         # All media assets (credited in data sources)
```

---

## 📄 Pages

<h3 id="landing-page">Landing Page</h3>

The entry point introduces South Korea's internet evolution with a full-bleed hero, three live API-driven stat cards (internet users %, mobile subscriptions per 100, population), era teaser cards linking to each sub-page, a 10-point scrollable timeline ribbon (2004–2025), and a "By the Numbers" summary row.

The stats section renders immediately from fallback JSON, then silently re-renders once the World Bank API responds — so the page is never blank while waiting for the network.

---

<h3 id="page-1--broadband-to-lte-20042013">Page 1 — Broadband to LTE (2004–2013)</h3>

Covers South Korea's rise from world-leading fixed broadband (25+ subs per 100 people in 2004) through the cultural impact of PC-bangs, the iPhone 3GS arrival in 2009, public transit Wi-Fi, and the nationwide LTE rollout reaching ~99% population coverage by 2013.

The comparison chart in Section 1 is hydrated live from the World Bank API (`IT.NET.BBND.P2` fixed broadband and `IT.CEL.SETS.P2` mobile subscriptions), showing year-by-year values for 2004–2008. If the API is unavailable, pre-cached rows from the JSON file are used instead. Section 2 includes an interactive transit Wi-Fi map rendered from JSON node data. Section 3 shows a two-frame coverage growth stepper (2011 vs 2013).

---

<h3 id="page-2--lte-to-5g-20132019">Page 2 — LTE to 5G (2013–2019)</h3>

Covers LTE at its peak (Korea consistently ranked #1 globally in speed and availability), the network densification years (4×4 MIMO, edge computing trials), the 2018 PyeongChang Winter Olympics 5G showcase, and the April 2019 commercial 5G launch — the world's first nationwide rollout.

Features include a horizontally scrollable device carousel (LTE flagship phones from 2011–2019 rendered from JSON), an interactive Olympics demo strip where clicking a thumbnail swaps the active caption, a latency callout card, and a two-frame coverage growth map stepper for 2019.

---

<h3 id="page-3--5g--smart-connectivity-20192025">Page 3 — 5G & Smart Connectivity (2019–2025)</h3>

Covers how 5G underpins Seoul's public connectivity expansion: the S-Net citywide Wi-Fi programme, smart poles integrating 5G radio, CCTV, sensors, and SOS systems, V2X mobility trials, and the 2025 full 5G urban integration target. Includes a cultural angle section on the societal normalisation of always-connected public spaces and a digital twin dashboard visual for Incheon.

---

## ⚙️ Technical Implementation

<h3 id="template-engine">Template Engine</h3>

`script.js` implements a `SimpleTemplateEngine` class that fetches an HTML template file and renders it against a JavaScript data object. Supported syntax:

| Syntax | Function |
|---|---|
| `{{variable}}` | Variable interpolation (including `{{this}}` for primitive array items) |
| `{{#each array}}...{{/each}}` | Array iteration with recursive rendering |
| `{{#if key}}...{{/if}}` | Conditional rendering |
| `{{#if key}}...{{else}}...{{/if}}` | If-else branching |
| `{{!-- comment --}}` | Template comments (stripped before render) |

The engine is recursive — each `#each` item is itself passed through `_renderFragment`, so nested `#if` and `{{variable}}` inside loops work correctly. A loading state CSS class (`is-loading`) is applied to the `#content` element on `DOMContentLoaded` and removed automatically after the first `renderTemplate` call.

---

<h3 id="json-validation">JSON Validation</h3>

Before any data is passed to the template engine, it is run through `validateJSON()` against a schema defined in the `SCHEMAS` object. Each page schema specifies:

- `required` — keys that must be present at the top level
- `oneOf` — groups where at least one key must exist (e.g. `heroImage` or `heroImg`)
- `arrays` — array fields where each item must contain specific keys

If the primary JSON fails validation, the system automatically tries `fallback-wb.json` and validates that too. Rendering proceeds with the best available valid data, and errors are logged to the console without crashing the page.

A `normalizePageData()` function also runs before validation — it aliases `heroImg → heroImage` for consistency and ensures all expected arrays default to `[]` if absent, so templates never receive `undefined`.

---

<h3 id="world-bank-api--offline-fallback">World Bank API & Offline Fallback</h3>

Three World Bank indicators are fetched for South Korea (`KOR`) in real time:

| Indicator | Description |
|---|---|
| `IT.NET.USER.ZS` | Internet users (% of population) |
| `IT.CEL.SETS.P2` | Mobile subscriptions (per 100 people) |
| `SP.POP.TOTL` | Total population |

API calls use a 10-second timeout via `Promise.race`. If the API is slow or unavailable, `fallback-wb.json` is loaded instead. The landing page stats re-render silently in the background once live data arrives — the page is always functional from the first paint. Page 1's chart rows are hydrated from `IT.NET.BBND.P2` and `IT.CEL.SETS.P2` for 2004–2008, with the same fallback pattern.

---

<h3 id="client-side-routing">Client-Side Routing</h3>

All four pages are served from a single `index.html`. The `?page=` query parameter controls which template and JSON file load:

```
index.html                             → landing page
index.html?page=broadband-to-lte       → Page 1
index.html?page=lte-to-5g             → Page 2
index.html?page=5g-smart-connectivity  → Page 3
```

A `click` event listener intercepts links to `*.html` era pages and rewrites them as `index.html?page=...` navigation, keeping routing consistent without a server-side setup.

---

## ♿ Accessibility & Validation

The site was tested against WCAG 2.1 and W3C HTML validation standards, with all issues resolved before final submission:

| Issue | File | Fix Applied |
|---|---|---|
| Color-alone (WCAG 1.4.1) | `index.html` | Replaced plain text on coloured backgrounds with card elements; added visible text labels to timeline year circles |
| Link purpose unclear (WCAG 2.4.4) | `landing.html` | Added `<nav class="page-nav">` with explicit next/previous page links at the bottom of each page |
| Duplicate ID `s2-timeline` | `broadband-to-lte.html` | Moved the `id` to the parent `<div>`, removing the duplicate on the `<ul>` |
| Stray `</p>` tag | `lte-to-5g.html` | Removed the orphaned closing tag from the hero section |

Additional accessibility features throughout: semantic HTML (`<nav>`, `<section>`, `<article>`, `<footer>`), skip navigation links, sufficient colour contrast on all text, and a "Back to Top" footer button added after peer wireframe feedback.

---

## 📁 Data Sources & Media Credits

**Key events**

| Year | Event | Source |
|---|---|---|
| 2004 | World-leading broadband penetration | The Economist / OECD |
| 2009 | iPhone 3GS launch in Korea | Reuters / Yonhap News |
| 2011 | LTE commercial launch in Seoul | SK Telecom Press Archive |
| 2013 | LTE ~99% population coverage | OpenSignal / The Fast Mode |
| 2016 | South Korea #1 in LTE speed | OpenSignal Global Report |
| 2018 | 5G trials at PyeongChang Olympics | IOC / ITU News |
| 2019 | First nationwide commercial 5G | BBC News / Reuters |
| 2022 | Target citywide public Wi-Fi | Seoul Metropolitan Government |
| 2025 | Full 5G urban integration target | World Bank / Yonhap News |

**API:** [World Bank Open Data](https://data.worldbank.org) — indicators `IT.NET.USER.ZS`, `IT.CEL.SETS.P2`, `IT.NET.BBND.P2`, `SP.POP.TOTL`

**Media:** Images sourced from Wikimedia Commons (CC BY-SA), Unsplash, SK Telecom press releases, Samsung Global Newsroom, Getty Images, IEEE Spectrum, ETRI, Seoul Metropolitan Government, Dreamstime, and OECD OPSI. Full per-image credits are stored in each page's JSON file.

---

## 🔭 Possible Future Improvements

- Replace the query-parameter router with the History API (`pushState`) for cleaner, shareable URLs
- Add animated SVG or canvas chart rendering for the broadband vs mobile comparison on Page 1
- Implement a service worker for full offline support beyond the fallback JSON
- Add scroll-triggered section reveals using `IntersectionObserver`
- Extend JSON schemas to cover nested array item validation on Pages 2 and 3

---

## 👤 Author

👤 **Ashmal Zahra**

- GitHub: [@ashmalzahra](https://github.com/ashmalzahra)
- Twitter: [@AshmalZahraa](https://twitter.com/AshmalZahraa)
- LinkedIn: [ashmal-zahra](https://www.linkedin.com/in/ashmal-zahra)

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

Feel free to check the [issues page](https://github.com/ashmalzahra/korea-internet-history-website/issues).

---

## 📝 License

This project is [MIT](./LICENSE) licensed.

---

<p align="center">HTML · CSS · Vanilla JS · World Bank API · Custom Template Engine</p>