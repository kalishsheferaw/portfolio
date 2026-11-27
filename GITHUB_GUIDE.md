# Deploy this portfolio to GitHub Pages

A complete walkthrough, from an unversioned folder to a live HTTPS site. Commands are for **Windows PowerShell**, which is what this project was built in. macOS/Linux equivalents are the same `git` commands.

Total time: about 10–15 minutes, plus a few minutes for GitHub to publish.

---

## 0. Before you start

### 0.1 Confirm the GitHub username

The site is pre-wired for:

```
GitHub user:  kalishsheferaw
Repository:   portfolio
Live URL:     https://kalishsheferaw.github.io/portfolio/
```

Your email and LinkedIn use **kalishshiferaw** (with an `i`), while the original site URL used **kalishsheferaw** (with an `e`). Only you can confirm which one is your GitHub account.

Open <https://github.com/kalishsheferaw> in a private window:

- If it loads **your** profile, you are set.
- If it is someone else or a 404, use your real username and follow [§9 Replace the URLs](#9-replace-the-urls) before pushing.

### 0.2 Confirm Git is installed and set your identity

```powershell
git --version
git config --global user.name
git config --global user.email
```

If the name or email is wrong or empty:

```powershell
git config --global user.name "Kalish Shiferaw"
git config --global user.email "kalishshiferaw@gmail.com"
```

### 0.3 Do a final local check

```powershell
cd C:\Users\ABH-User\Desktop\Kal\portfolio-main\portfolio-main
python -m http.server 8080
```

Open <http://127.0.0.1:8080/> and click through:

- [ ] Both badges in the hero show the official Credly artwork.
- [ ] "Verify badge" opens the correct Credly page; the AI certificate opens Coursera.
- [ ] The CV button appears and downloads the PDF.
- [ ] Project filter buttons work.
- [ ] `Ctrl+K` (or `Cmd+K`) opens quick navigation.
- [ ] Light/dark toggle works, and the choice survives a reload.
- [ ] A screenshot opens in the lightbox; arrow keys and Esc work.
- [ ] The contact form validates fields.
- [ ] Both case-study pages open from the home page and from quick nav.
- [ ] Layout is usable at a narrow window width (phone size).

Stop the server with `Ctrl+C` when done.

---

## 1. Make the one configuration edit

Open `assets/js/config.js`.

- Set `github` to your real GitHub profile URL.
- Leave `formEndpoint` empty to use the mailto fallback, or add a Formspree endpoint (see §8).
- Add `mortgageRepo`, `olistRepo`, `olistLive` only if those public links exist. Empty values hide the link instead of showing a dead one.

```js
window.SITE = {
  email:        "kalishshiferaw@gmail.com",
  github:       "https://github.com/kalishsheferaw",   // <-- confirm
  ...
};
```

---

## 2. Create the repository on GitHub

1. Sign in at <https://github.com>.
2. Click **+ → New repository**.
3. **Repository name:** `portfolio`
   - Name it exactly `portfolio` if you want the pre-wired URLs to work unchanged.
   - If you name it `<your-username>.github.io`, the site becomes a **user site** at the domain root and `/portfolio/` must be removed from every URL — see §9.
4. **Visibility:** Public (required for free GitHub Pages).
5. Do **not** tick "Add a README", ".gitignore" or a license. This folder already has them.
6. Click **Create repository**.
7. Leave the page open; you need the repository URL, e.g. `https://github.com/kalishsheferaw/portfolio.git`.

---

## 3. Turn the folder into a repository and push

Run these from the **inner** site folder (the one that contains `index.html`):

```powershell
cd C:\Users\ABH-User\Desktop\Kal\portfolio-main\portfolio-main

git init -b main
git add .
git status
```

`git status` should list `index.html`, `assets/`, `projects/`, `sw.js`, and the rest. It should **not** list `.env` or `node_modules` (the `.gitignore` handles those).

Check the size of what you are about to commit:

```powershell
git count-objects -vH
```

The 33 MB demo video is included on purpose. If you would rather keep the repository light, compress it first (see §10) or exclude it and use the poster image only.

Commit and push:

```powershell
git commit -m "Portfolio: fixed badges, new UI, case studies, credentials"

git remote add origin https://github.com/kalishsheferaw/portfolio.git
git branch -M main
git push -u origin main
```

If Git asks you to authenticate, use a **Personal Access Token** as the password (GitHub no longer accepts account passwords over HTTPS):

1. GitHub → **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token**.
2. Scope: `repo`.
3. Copy the token and paste it when Git asks for a password.
4. Or install the GitHub CLI (`gh auth login`) and let it handle credentials.

Alternative with the GitHub CLI:

```powershell
gh repo create portfolio --public --source . --remote origin --push
```

---

## 4. Enable GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. **Branch:** `main`; **Folder:** `/ (root)`.
4. Click **Save**.
5. Wait 1–10 minutes. The page will show the live URL when ready:
   `https://kalishsheferaw.github.io/portfolio/`
6. Open it in a private window and repeat the checklist from §0.3.

The `.nojekyll` file is already present, so GitHub Pages serves the files as-is instead of running Jekyll.

---

## 5. Verify the deployment

```powershell
# should return 200 and the HTML
curl.exe -I https://kalishsheferaw.github.io/portfolio/

# should return 200
curl.exe -I https://kalishsheferaw.github.io/portfolio/assets/css/styles.css
```

Then in the browser:

- [ ] The home page loads with styles.
- [ ] `view-source:` shows the canonical URL you expect.
- [ ] Both case-study URLs load.
- [ ] A deliberately wrong URL shows the custom `404.html`.
- [ ] The padlock is present (GitHub provides HTTPS automatically).
- [ ] On a phone, "Add to Home Screen" offers the site icon (PWA manifest).

Optional sharing preview: paste the live URL into a LinkedIn post draft or <https://www.opengraph.xyz> and confirm the OG image appears.

---

## 6. Custom domain (optional)

Only do this if you own a domain.

1. In **Settings → Pages → Custom domain**, enter `portfolio.example.com` and save.
2. At your DNS provider, add a `CNAME` record pointing the subdomain to `kalishsheferaw.github.io`.
3. Wait for DNS (minutes to a few hours), then tick **Enforce HTTPS**.
4. For an apex domain (`example.com`), use GitHub's A records instead:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, plus a `CNAME` for `www`.
5. After the domain works, update every absolute URL listed in §9 to the new domain. The manifest `scope`/`start_url` must match the new path as well.

---

## 7. Updating the site later

```powershell
cd C:\Users\ABH-User\Desktop\Kal\portfolio-main\portfolio-main
git status
git add .
git commit -m "Describe the change"
git push
```

GitHub Pages redeploys automatically, usually within a minute or two.

### Important: bump the service-worker version

`sw.js` caches the page shell for fast repeat visits. When you change HTML, CSS, JS, fonts, or images that are listed in the `SHELL` array, edit the first line of `sw.js`:

```js
var CACHE_VERSION = "ks-v2";   // change to ks-v3, ks-v4, ...
```

Otherwise returning visitors may keep seeing the old files until their browser updates the cache. The activate handler deletes old caches automatically.

### If a change still does not appear

1. Hard reload: `Ctrl+F5` (Windows) or `Cmd+Shift+R` (Mac).
2. DevTools → **Application → Service Workers → Unregister**, then **Storage → Clear site data**, then reload.
3. Confirm the commit reached `main` on GitHub.
4. Confirm Pages finished deploying (the Actions tab shows the run).

### Rollback

```powershell
git log --oneline
git revert <commit-hash>
git push
```

Or revert the commit directly on GitHub and let Pages redeploy.

---

## 8. Optional: make the contact form send without leaving the site

The form works out of the box: it validates the fields and opens the visitor's email app with a pre-filled message.

To submit in-page instead:

1. Create a free account at <https://formspree.io>.
2. Create a form, copy its endpoint (`https://formspree.io/f/xxxxxxxx`).
3. Set it in `assets/js/config.js`:

   ```js
   formEndpoint: "https://formspree.io/f/xxxxxxxx"
   ```

4. The form now POSTs JSON with `name`, `email`, `message` and shows a success or error message. The note under the button changes from "Opens your email app" to "Sends securely".

Formspree's free tier is limited; check their current limits. Alternative services (Getform, Basin, Netlify Forms) need small changes to the endpoint and payload.

---

## 9. Replace the URLs

Use this only if your username, repository name, or domain differs from `kalishsheferaw` / `portfolio`.

### 9.1 If you keep the repository name `portfolio`

Replace the username `kalishsheferaw` with your username in:

- `index.html`
- `projects/olist-retention-analysis.html`
- `projects/mortgage-loan-analytics.html`
- `assets/js/config.js`
- `manifest.webmanifest`
- `sitemap.xml`
- `robots.txt`
- `404.html`
- `offline.html`

PowerShell preview of every occurrence:

```powershell
Select-String -Path index.html,projects/*.html,assets/js/config.js,manifest.webmanifest,sitemap.xml,robots.txt,404.html,offline.html -Pattern "kalishsheferaw"
```

Replace in one pass (review with `git diff` afterwards):

```powershell
$files = @("index.html","projects/olist-retention-analysis.html","projects/mortgage-loan-analytics.html","assets/js/config.js","manifest.webmanifest","sitemap.xml","robots.txt","404.html","offline.html")
foreach ($f in $files) {
  (Get-Content $f -Raw) -replace "kalishsheferaw","YOUR-USERNAME" | Set-Content $f -NoNewline
}
```

Do **not** replace `kalishshiferaw@gmail.com` — that is the email address, spelled with an `i`.

### 9.2 If you use a user site (`<username>.github.io`) or a custom domain

The site currently assumes a project path of `/portfolio/`. That appears in:

- `manifest.webmanifest`: `id`, `start_url`, `scope`, and the three `shortcuts[].url`
- `404.html` and `offline.html`: absolute asset/return links
- Canonical, `og:url`, `og:image`, `twitter:image`, and JSON-LD URLs in all three HTML pages
- `sitemap.xml` and `robots.txt`

For a user site, change `/portfolio/` to `/` and `https://kalishsheferaw.github.io/portfolio/` to `https://YOUR-USERNAME.github.io/`.
For a custom domain, use `https://your-domain.example/` and `scope: "/"`.

The relative asset paths inside `index.html` and `projects/*.html` (for example `assets/css/styles.css` and `../assets/...`) do **not** need changing.

---

## 10. Performance and quality checklist

- [ ] **Compress the demo video.** `assets/video/olist-dashboard-demo.mp4` is about 33 MB. A 720p H.264 version at CRF 26–28 is usually a few MB and looks fine on a dashboard screen. Example with FFmpeg:

  ```powershell
  ffmpeg -i assets/video/olist-dashboard-demo.mp4 -vf "scale=-2:720" -c:v libx264 -crf 27 -preset slow -c:a aac -b:a 96k -movflags +faststart assets/video/olist-dashboard-demo-720.mp4
  ```

  Then rename/replace the file, or update both `<source>` elements. Keep the poster image.
- [ ] Keep new images in WebP where possible and add `width`/`height` to avoid layout shift.
- [ ] Re-run Lighthouse (Chrome DevTools → Lighthouse) on the home page and both case studies.
- [ ] Test with a keyboard only: skip link, nav, theme toggle, quick nav, tabs, lightbox, form.
- [ ] Test at 200% zoom.
- [ ] Check the site with JavaScript disabled: content must still be readable (reveal animations fall back to visible).
- [ ] Preview in both light and dark OS themes.

---

## 11. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `404` at the live URL | Pages not enabled, wrong branch/folder, or the repo is private | Settings → Pages: `main` / root; make the repo public |
| Site shows a README instead of the portfolio | Files pushed into the wrong folder | The repository root must contain `index.html` |
| Styles missing, page looks plain | Path case mismatch (Windows is case-insensitive, GitHub is not) | Match filenames exactly; keep folders lowercase |
| Old design appears after an update | Service worker / browser cache | Bump `CACHE_VERSION` in `sw.js`, push, then hard reload or unregister the SW |
| Badge images broken | Wrong path or missing file | Confirm `assets/img/badge-data-analytics.webp` and `badge-power-bi.webp` are committed |
| CV button does not appear | `config.js` points to a missing file, or the HEAD check failed | Keep `assets/docs/Kalish_Shiferaw_CV.pdf` or update `cv` |
| Contact form does nothing | No endpoint and the browser blocks `mailto:` | Use Formspree, or test with a configured email client |
| Custom domain shows "not secure" | DNS not propagated or HTTPS not enforced | Wait, then tick **Enforce HTTPS** |
| Pages build fails | Jekyll tried to process the site | Ensure `.nojekyll` is committed at the root |
| Video does not play on mobile | Autoplay rules and data-saver | Tap Play; the video is designed to be user-started on small screens |
| Quick nav says 404 | Wrong `siteUrl` or repo path | Update `config.js` and the canonical URLs (§9) |

Still stuck? Check **Actions** (deployment log) and **Settings → Pages** (current status) first; they usually name the exact problem.

---

## 12. Privacy and security

- No analytics, cookies, or third-party scripts are loaded.
- The only data collection is what a visitor chooses to type into the contact form. With the default mailto flow, none of it touches a server you control.
- The theme preference is stored in `localStorage` under `theme`.
- The service worker caches same-origin pages and assets. It never caches the demo video.
- Do not commit secrets, tokens, or private client data. `.gitignore` is intentionally minimal; add anything sensitive before your first push.

---

## 13. Pre-publish checklist

- [ ] `github` in `config.js` points to the real profile.
- [ ] All absolute URLs match the final domain (§9).
- [ ] `sitemap.xml` and `robots.txt` use the final domain.
- [ ] `manifest.webmanifest` `scope` and `start_url` match the final path.
- [ ] CV and certificate PDFs are present and open.
- [ ] Badge and certificate verification links resolve to the official pages.
- [ ] No console errors in DevTools on all three pages.
- [ ] Lighthouse: Accessibility, Best Practices and SEO are 100 (or the failures are understood).
- [ ] `git status` is clean after the final commit.
- [ ] The live site has been checked in a private window and on a phone.

Done. Push, wait for Pages, and share the URL.