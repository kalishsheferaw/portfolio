# Kalish Shiferaw — Data &amp; BI portfolio

A fast, static portfolio for a data analyst, BI analyst and Power BI developer. No framework, no build step, no dependencies: plain HTML, CSS and JavaScript. It is designed to be hosted free on GitHub Pages.

**Live site (after deploy):** https://kalishsheferaw.github.io/portfolio/

---

## What is inside

- **Home page** with a hero, a live Power BI demo (optional autoplay), project filters, a skills flow, credentials, and a contact form.
- **Two case studies**: Olist customer retention (Power BI, DAX) and mortgage loan analytics (SQL Server, SSIS, SSRS, Power BI).
- **Working credential links**: Data Analytics and Power BI badges open the official Credly verification page; the Google AI Fundamentals certificate opens its Coursera verification page.
- **Fixed badge assets**: official Credly PNGs converted to lightweight WebP.
- **Polish that stays usable**: light/dark theme with a saved preference, reduced-motion support, keyboard-accessible lightbox and quick-nav palette, scroll progress, reveal animations, and a local Dallas clock.
- **PWA basics**: web manifest, install icons, and a service worker with an offline page.
- **SEO and sharing**: canonical URLs, Open Graph and Twitter cards, JSON-LD (Person, WebSite, ProfilePage, Article), sitemap and robots.
- **Accessibility**: skip link, focus styles, labelled controls, live regions, and 100/100 Lighthouse accessibility on the three main pages at the time of writing.

## Project structure

```
portfolio-main/
├── index.html                     # home page
├── 404.html                       # custom not-found page
├── offline.html                   # service-worker offline fallback
├── manifest.webmanifest           # PWA metadata
├── sw.js                          # service worker (cache + offline)
├── robots.txt
├── sitemap.xml
├── .nojekyll                      # tells GitHub Pages to skip Jekyll
├── .gitignore
├── README.md
├── GITHUB_GUIDE.md                # step-by-step deploy and maintenance guide
├── projects/
│   ├── olist-retention-analysis.html
│   └── mortgage-loan-analytics.html
└── assets/
    ├── css/styles.css             # one design system, light + dark
    ├── js/config.js               # EDIT THIS: email, GitHub, CV, repo links
    ├── js/main.js                 # all interactions
    ├── docs/                      # CV and Colaberry certificate PDFs
    ├── fonts/                     # self-hosted variable fonts
    ├── img/                       # badges, screenshots, OG image, icons
    └── video/                     # dashboard demo + poster
```

## Preview locally

The service worker needs `http://` or `https://` (not `file://`), so start a tiny server from this folder.

**Python (already installed on most machines):**

```powershell
cd C:\Users\ABH-User\Desktop\Kal\portfolio-main\portfolio-main
python -m http.server 8080
```

Then open <http://127.0.0.1:8080/>.

**Node alternative:**

```powershell
npx serve .
```

> If a change does not appear, hard-reload with `Ctrl+F5`. A service worker can keep an older copy of the shell files; see *Updating the site* in `GITHUB_GUIDE.md`.

## Make it yours (the only file you normally touch)

Open `assets/js/config.js` and edit the values:

| Key | What it does | Leave empty to hide |
| --- | --- | --- |
| `email` | Turns on the email buttons, copy-email button, and mailto contact form | the email links hide |
| `github` | Header/footer/quick-nav GitHub links | **confirm your real profile URL** |
| `linkedin` | LinkedIn links | — |
| `siteUrl` | Used by the share button and quick nav | — |
| `cv` | CV download button; only shown if the PDF really exists | the CV button hides |
| `mortgageRepo` | "Source on GitHub" on the mortgage page | link hides |
| `olistRepo` | "Source on GitHub" on the Olist page | link hides |
| `olistLive` | Power BI "Publish to web" URL | link hides |
| `formEndpoint` | Formspree endpoint (see below) | falls back to opening the user's email app |
| `credlyData`, `credlyPowerBI`, `courseraAI` | Verification links used by quick nav | — |

The CV currently lives at `assets/docs/Kalish_Shiferaw_CV.pdf`. If you replace it, keep the filename or update `cv` in `config.js`.

### Contact form

- Default: no endpoint, so the form validates the fields and opens the visitor's email app with a pre-filled message.
- To send without leaving the page: create a free form at <https://formspree.io>, then set `formEndpoint` to the endpoint, for example `https://formspree.io/f/abcdwxyz`.

### If your GitHub username or repository name is different

The site is pre-wired for `https://kalishsheferaw.github.io/portfolio/`. If you publish somewhere else, update the absolute URLs in:

- `index.html`, `projects/olist-retention-analysis.html`, `projects/mortgage-loan-analytics.html` — canonical, `og:*`, `twitter:*`, JSON-LD
- `assets/js/config.js` — `github`, `siteUrl`
- `manifest.webmanifest` — `id`, `start_url`, `scope`, shortcut URLs
- `sitemap.xml`, `robots.txt`
- `404.html`, `offline.html` — absolute asset and return links

`GITHUB_GUIDE.md` has a copy-paste search-and-replace recipe.

## Deploying

The short version: create a GitHub repository named **`portfolio`**, push these files to `main`, then enable **Settings → Pages → Deploy from a branch → `main` / root**. The full walkthrough, custom domains, updates, rollback and troubleshooting are in [`GITHUB_GUIDE.md`](GITHUB_GUIDE.md).

## Performance notes

- Images are WebP and lazy-loaded below the fold; badges are 400×400 and around 25 KB each.
- Fonts are self-hosted variable WOFF2, preloaded once.
- The hero video is **not** autoplayed on small screens or when the visitor has data-saver on. It is also deliberately excluded from the service-worker cache.
- `assets/video/olist-dashboard-demo.mp4` is about 33 MB. For a faster first visit, compress it (for example to 720p H.264, CRF 26–28) or replace it with a shorter clip. The poster image keeps the layout stable either way.

## Credits

- Design, code and content: Kalish Shiferaw.
- Fonts: Bricolage Grotesque and Source Serif 4, licensed under the SIL Open Font License.
- Badge artwork: Colaberry via Credly, used to represent earned credentials.
- Certificate artwork: Google/Coursera and LinkedIn Learning, used to represent earned credentials.

No tracking, no analytics, no third-party scripts.