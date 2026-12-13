# MHR Store — Deploy & Update Guide

A luxury, mobile-first static store for watches & accessories in Morocco.  
Orders via WhatsApp, cash on delivery. No database, no backend.

---

## 1. Project Structure (what to upload)

```
index.html              ← Home page
shop.html               ← Shop page (all products)
product.html            ← Product detail (reads ?id=)
404.html                ← Not-found page
css/style.css           ← All styling & animations
js/
  config.js             ← Settings (WhatsApp, phone, city, Instagram)
  products.json         ← All products (edit this to add/remove)
  app.js                ← Main logic (renders grids, WhatsApp links)
  animations.js         ← Scroll reveals, parallax, progress bar
  i18n.js               ← Translation loader (en / fr / ar ready)
  translations/en.json  ← English strings
images/
  hero.svg              ← Hero background (replace with JPG later)
  og-image.svg          ← Social share image
  favicon.svg           ← Browser tab icon
  products/             ← Product photos (drop files here)
.netlify.toml           ← Netlify config (also works on Vercel/GH Pages)
HOW-TO-EDIT.md          ← Non-technical editing guide
```

---

## 2. Quick Deploy (Free) — Three Options

### Option A: Netlify (recommended, easiest)

1. Go to **https://app.netlify.com/drop**
2. Drag the **entire project folder** (the one containing `index.html`) onto the page.
3. Wait ~30 seconds. You get a live URL like `https://random-name.netlify.app`.
4. (Optional) Click **Site settings → Change site name** → `mhr-store` → your URL becomes `https://mhr-store.netlify.app`.

### Option B: Vercel

1. Go to **https://vercel.com/new**
2. Import the folder (or connect GitHub repo).
3. Framework: **Other** (or leave blank), Build command: *empty*, Output: `.` (root).
4. Deploy — you get `https://mhr-store.vercel.app`.

### Option C: GitHub Pages

1. Create a GitHub repo, push this folder to `main` branch.
2. Repo **Settings → Pages** → Source: **Deploy from branch** → `main` / `/(root)`.
3. URL: `https://yourname.github.io/mhr-store/`.

---

## 3. Connect Your Own Domain (mhrstore.ma)

**Buy the domain first** (e.g. from GoDaddy, Namecheap, Hostinger, or a Moroccan registrar).

### On Netlify:
1. Site settings → **Domain management** → **Add custom domain** → `mhrstore.ma`
2. Netlify shows DNS records. In your registrar's DNS panel, add:
   - **A record**: `@` → `75.2.60.5` (Netlify's load balancer IP)
   - **CNAME**: `www` → `your-site-name.netlify.app`
3. Back in Netlify, click **Verify DNS** → wait ~5–30 min → **HTTPS auto-enabled**.

### On Vercel:
1. Project Settings → **Domains** → Add `mhrstore.ma`
2. Add the DNS records Vercel gives you at your registrar.
3. HTTPS is automatic.

### On GitHub Pages:
1. Repo Settings → Pages → Custom domain → `mhrstore.ma`
2. At registrar: add `CNAME` `www` → `yourname.github.io` and `A` records for apex (`@`) pointing to GitHub Pages IPs:
   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```
3. Enforce HTTPS in the same settings page.

---

## 4. How to Update After Deploy

### If you used Drag-and-Drop (Netlify Drop / Vercel CLI):
1. Make your changes locally (edit `products.json`, add photos, etc.).
2. Go to the same deploy page and **drag the folder again**. It overwrites the previous deploy.

### If you connected a Git repo (Netlify / Vercel / GitHub Pages):
1. Edit files on your computer.
2. Commit & push:
   ```bash
   git add .
   git commit -m "Add new watch: Royal Blue"
   git push
   ```
3. The host auto-detects the push and rebuilds/deploys in ~1 minute.

---

## 5. Local Testing (Before Deploy)

You **must** run a local server — opening `index.html` directly (`file://`) won't load `products.json` (CORS).

### Option 1: VS Code Live Server (easiest)
1. Install **Live Server** extension.
2. Right-click `index.html` → **Open with Live Server**.
3. Opens `http://127.0.0.1:5500` — works perfectly.

### Option 2: Python (if installed)
```bash
cd "C:\Users\mhryo\OneDrive\Desktop\PYT TEST"
python -m http.server 8000
```
Then open `http://localhost:8000`

### Option 3: Node / npx
```bash
cd "C:\Users\mhryo\OneDrive\Desktop\PYT TEST"
npx serve .
```
Opens `http://localhost:3000`

### Option 4: PHP (if installed)
```bash
cd "C:\Users\mhryo\OneDrive\Desktop\PYT TEST"
php -S localhost:8000
```

---

## 6. Checklist Before Going Live

- [ ] `js/config.js` has your real WhatsApp number in `whatsappIntl` format
- [ ] `js/config.js` has correct `phoneDisplay`, `phoneTel`, `instagramUrl`, `city`
- [ ] `js/products.json` has all products with correct `inStock` values
- [ ] Product photos are in `images/products/` and filenames match exactly
- [ ] Test on mobile: open local URL on your phone (same Wi-Fi) or use Chrome DevTools device toolbar
- [ ] Click a product → "Order on WhatsApp" → opens WhatsApp with correct prefilled message
- [ ] Out-of-stock products show badge and **no** Order button
- [ ] Floating WhatsApp button works on all pages
- [ ] Shop page: filter tabs, search, sort all work
- [ ] Home page scroll animations smooth (reduced motion respected)

---

## 7. Future: Adding French / Arabic

The site is i18n-ready. To add a language:

1. Copy `js/translations/en.json` to `js/translations/fr.json`
2. Translate every string value (keep keys identical)
3. In `js/i18n.js`, change `init('en')` to `init('fr')` or add a language switcher
4. For Arabic: add `ar.json`, and in HTML add `dir="rtl"` on `<html>` tag when Arabic is active

---

## 8. Support / Questions

- Edit guide: **HOW-TO-EDIT.md**
- Config: **js/config.js** (WhatsApp, phone, city, Instagram)
- Products: **js/products.json** (add, remove, price, stock, photos)

Everything is in plain files — no CMS login, no database, no hidden magic.