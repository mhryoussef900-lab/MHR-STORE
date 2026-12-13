# MHR Store — How to Edit Products & Settings

> **You do not need to know any code.**  
> Everything is in **one file** for products and **one file** for settings.

---

## Quick Start (5 minutes)

1. Open the project folder on your computer.
2. To **add / edit / remove products**: edit `js/products.json`.
3. To **change the WhatsApp number, phone, Instagram, or city**: edit `js/config.js`.
4. To **add product photos**: drop image files into `images/products/` folder.
5. After changes, **re-deploy** (see README.md).

---

## 1. Edit Products — `js/products.json`

This is a **JSON** file (list of products). Each product has these fields:

| Field | Required? | What it is |
|-------|-----------|------------|
| `id` | ✅ Yes | Unique short name, no spaces. Example: `chrono-noir-gold` |
| `name` | ✅ Yes | Display name. Example: `Chrono Noir Gold` |
| `category` | ✅ Yes | Either `watch` or `accessory` |
| `price` | ✅ Yes | Number in MAD (no currency symbol). Example: `1499` |
| `shortDescription` | ✅ Yes | 1–2 lines shown on cards |
| `description` | ✅ Yes | Full text on product page |
| `images` | ✅ Yes | List of image paths. Use `images/products/your-file.jpg` |
| `inStock` | ✅ Yes | `true` (available) or `false` (out of stock) |
| `featured` | No | `true` = shows on Home page featured sections |
| `createdAt` | No | Date string `YYYY-MM-DD`. Used for "Newest first" sort |

---

### Example — Add a New Watch

1. Put 2–3 photos in `images/products/` (e.g. `my-new-watch-1.jpg`, `my-new-watch-2.jpg`).
2. Open `js/products.json` in **Notepad** or **VS Code**.
3. Copy an existing watch block and paste it at the **top** of the list (so it appears first in "Newest").
4. Change the values:

```json
{
  "id": "my-new-watch",
  "name": "My New Watch",
  "category": "watch",
  "price": 1299,
  "shortDescription": "Slim steel case, navy dial, leather strap.",
  "description": "A beautiful new watch with Swiss movement...",
  "images": [
    "images/products/my-new-watch-1.jpg",
    "images/products/my-new-watch-2.jpg"
  ],
  "inStock": true,
  "featured": true,
  "createdAt": "2026-01-15"
},
```

> ⚠️ **Don't forget the comma** after the closing `}` if there's another product after it. The **last** product in the list should **not** have a trailing comma.

---

### Example — Add a New Accessory

Same steps, but set `"category": "accessory"` and use accessory photo filenames.

---

### Mark a Product Out of Stock (Hide "Order" Button)

Find the product in `js/products.json` and change:

```json
"inStock": false
```

Result:
- Red **"Out of stock"** badge appears on the card.
- The gold **"Order on WhatsApp"** button disappears.
- A **"Ask on WhatsApp"** button appears instead (links to WhatsApp asking about availability).

---

### Remove / Hide a Product Completely

**Option A (recommended):** Set `"inStock": false` and `"featured": false`.  
**Option B:** Delete the whole block (from `{` to `},`).  
If you delete, **keep the commas** correct: the new last item must **not** end with a comma.

---

### Change a Price

Find the product and edit:

```json
"price": 1599,
```

---

### Change Product Photos

1. Add the new photo to `images/products/` (same filename or new name).
2. Update the `images` array:

```json
"images": [
  "images/products/chrono-noir-gold-1.jpg",
  "images/products/chrono-noir-gold-2.jpg"
]
```

You can have 1–4 images per product. The first is the main photo.

---

## 2. Edit Store Settings — `js/config.js`

Open `js/config.js` in Notepad. Change only the **values in quotes**:

```js
window.MHR_CONFIG = {
  storeName: "MHR Store",

  // WhatsApp number — IMPORTANT FORMAT:
  // NO "+", NO spaces, NO leading zero.
  // Morocco 0722 05 43 67  ->  212722054367
  whatsappIntl: "212722054367",

  phoneDisplay: "0722 05 43 67",   // shown on screen
  phoneTel: "+212722054367",       // used in tel: links

  instagramUrl: "https://instagram.com/mhr.store",
  city: "Casablanca, Morocco",
  currency: "MAD"
};
```

### Change WhatsApp Number

1. Take your Moroccan number: `07 XX XX XX XX`
2. Remove the leading `0` → `7 XX XX XX XX`
3. Add country code `212` → `212 7 XX XX XX XX`
4. Remove spaces → `2127XXXXXXXX`
5. Put in `whatsappIntl` and `phoneTel` (with `+`).

**Example:**  
New number `06 12 34 56 78` → `whatsappIntl: "212612345678"`, `phoneTel: "+212612345678"`, `phoneDisplay: "06 12 34 56 78"`

---

### Change Instagram

Replace the URL:

```js
instagramUrl: "https://instagram.com/your-new-handle",
```

---

### Change City

```js
city: "Marrakech, Morocco",
```

---

## 3. Add Product Photos

- Folder: `images/products/`
- Formats: **JPG** (recommended), **PNG**, or **WebP**
- Size: **under 300 KB each** for fast loading
- Recommended dimensions: **800×1000 px** (4:5 portrait)
- Name files like: `my-watch-1.jpg`, `my-watch-2.jpg`, `my-watch-3.jpg`
- Then reference in `products.json` exactly as shown above.

> Tip: You can use free tools like **TinyPNG** (tinypng.com) or **Squoosh** (squoosh.app) to compress photos before uploading.

---

## 4. Add an Admin Page with Netlify CMS (Decap CMS)

Netlify CMS is a free, open-source headless CMS that works with static sites. It uses Git for version control and lets you edit products through a web UI at `/admin`.

### 4.1. Add the admin files
1. Create a new folder: `admin/`
2. Add `admin/index.html` (the CMS entry page)
3. Add `admin/config.yml` (defines the admin interface)
4. The CMS uses Netlify Identity for login and Git Gateway for file storage.

### 4.2. Update the products.json wrapper
The CMS expects `products.json` to have a top-level object with a `products` array:

```json
{
  "products": [
    {
      "id": "chrono-noir-gold",
      "name": "Chrono Noir Gold",
      "category": "watch",
      "price": 1499,
      "shortDescription": "Matte black chronograph with gold accents and a genuine leather strap.",
      "description": "A bold chronograph built for evenings that matter. Matte black steel case, brushed gold markers, and a soft genuine-leather strap that ages beautifully. Water resistant to 50m with a Japanese quartz movement.",
      "images": [
        "images/products/watch-chrono-noir-1.jpg",
        "images/products/watch-chrono-noir-2.jpg",
        "images/products/watch-chrono-noir-3.jpg"
      ],
      "inStock": true,
      "featured": true,
      "createdAt": "2026-01-10"
    }
    // ... other products
  ]
}
```

### 4.3. Update app.js to unwrap products
The `app.js` file was updated to read `js/products.json` and unwrap the `products` array if present:

```js
// Load product dataset (supports { products: [...] } wrapper or a bare array)
try {
  const res = await fetch('js/products.json');
  if (res.ok) {
    const data = await res.json();
    this.products = Array.isArray(data) ? data : data.products || [];
  }
} catch (e) {
  console.error('Failed to load products.json:', e);
}
```

### 4.4. Add /admin redirect to Netlify
Add this to your `.netlify.toml` file:

```toml
# Admin — Decap CMS
[[redirects]]
  from = "/admin"
  to = "/admin/index.html"
  status = 200
```

### 4.5. Netlify setup steps
1. **Connect your Git repo** (GitHub, GitLab, or Bitbucket) to Netlify
2. **Deploy** your site (Netlify will auto-detect the static site)
3. **Enable Netlify Identity** in your Netlify dashboard:
   - Go to **Identity** → **Settings**
   - Enable **Identity**
   - Under **Roles**, create a role for your admin user (e.g., `admin`)
   - Under **Services**, enable **Git Gateway** (for file storage)
4. **Create a test user**:
   - Go to **Identity** → **Users**
   - Click **Invite user** and enter your email
   - Assign the `admin` role you created
5. **Log in**:
   - Visit your site
   - Click the **Netlify Identity** button (usually in the top-right)
   - Log in with the credentials of the invited admin user
   - You’ll be redirected to `/admin/` and see the CMS interface

### 4.6. How to use the admin
- **Add a product**: Fill out the form and click **Save** (commits to `js/products.json` and triggers a Netlify deploy)
- **Edit a product**: Click the product name in the list, edit, then **Save**
- **Delete a product**: Click the trash icon on the product card
- **Preview changes**: The site auto-deploys on every commit; you can preview in the Netlify dashboard

### 4.7. Troubleshooting
- **"Not found" errors**: Make sure the `/admin` redirect exists in `.netlify.toml`
- **Login loop**: Ensure Netlify Identity is enabled and the user has the correct role
- **File not loading**: Verify `admin/config.yml` is in the root and the `media_folder` path matches your image folder structure

That's it! Your site now has a secure, login-protected admin interface at `/admin` that edits `js/products.json` without touching code.

## 5. Common Mistakes Checklist

| Problem | Fix |
|---------|-----|
| Site shows nothing / broken | Check `js/products.json` for missing comma or extra comma |
| "Out of stock" not showing | Make sure `"inStock": false` (lowercase) |
| WhatsApp link wrong number | Check `whatsappIntl` in `js/config.js` — no `+`, no spaces |
| Photos not loading | Filename in `products.json` must **exactly match** file in `images/products/` (case-sensitive) |
| New product not on Home | Add `"featured": true` to the product |

---

## 6. Need Help?

- Open `js/products.json` in **VS Code** (free) — it highlights JSON errors in red.
- If you paste JSON and aren't sure, validate at **jsonlint.com**
- For photo compression: **squoosh.app** (drag & drop, free)

---

**That's it!**  
Edit the two files, replace photos, re-deploy. Your store updates instantly.