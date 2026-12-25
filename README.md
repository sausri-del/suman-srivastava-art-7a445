# Suman Srivastava — Handmade Art Gallery

A warm editorial online gallery showcasing **45 original handmade paintings** by **Suman Srivastava** (age 66), created after her return to art following retirement (2025–2026).

- **Instagram:** [@kalabysuman](https://www.instagram.com/kalabysuman/)
- **Connected Repositories:**
  - **Netlify:** `sausri-del/suman-srivastava-art-7a445`
  - **GitHub Pages:** `sausri-del/suman-srivastava-art` — https://sausri-del.github.io/suman-srivastava-art/

---

## Collection Overview

The gallery features **45 original works** spanning four distinct disciplines (2025–2026):

- **15 Charcoal** — Meditative monochrome studies drawn in willow and compressed charcoal, capturing sacred devotion (*Sacred Ganesha*, *Devotion — Lord Hanuman*), expressive portraiture, wildlife, and atmospheric scenes.
- **13 Acrylic** — Expressive painterly brushwork on paper, bringing luminous waterfalls, rainy umbrellas (*Umbrellas in the Rain*), serene alpine lakes, devotional symbols (*Bansuri & Morpankh*), sunlit landscapes, and whimsical dreamscapes (*The Floating Sanctuary*) to life.
- **12 Oil Pastel** — Rich, buttery pigment layered and blended by hand, spanning devotional radiance (*Shakti — Radiant Maa Durga*, *Kathakali Majesty*), vibrant portraiture (*Prismatic Gaze*, *Sunburst Reflections*), autumn light, and botanical studies.
- **5 Charcoal & Gold Leaf** — Velvety charcoal paired with hand-applied gold leaf (*Yashoda & Bal Krishna*, *Gilded Quietude*, *Golden Aura*, *Gilded Panther*, *Golden Moon & Leaves*).

---

## Highlights

- **Warm Editorial Design:** Archival linen canvas, ivory museum mats, travertine alternating bands, burnt sienna & ochre accents, and refined serif typography (`Cormorant Garamond` + `Plus Jakarta Sans`).
- **Slide-Based Exhibition Showcase:** Browse the collection as a curated slide-based exhibition with an optional **Grid View** toggle, orientation-aware museum framing, and live work counts across **Oil Pastel**, **Charcoal**, **Charcoal & Gold Leaf**, and **Acrylic**.
- **Exhibition Lightbox Viewer:** Full-screen viewing with URL deep-linking (e.g. `#yashoda-and-krishna`), **Copy Link**, `1× / 1.8×` detail zoom, keyboard navigation (`←`, `→`, `Esc`), curatorial story notes, and one-click inquiry pre-selection.
- **Her Story & Studio:** Editorial biography, pull-quote, studio still-life frame, and a three-chapter post-retirement timeline.
- **Netlify Forms Inquiries & Static Fallback:** Built-in inquiry submission powered by **Netlify Forms** (`gallery-inquiry`), with a graceful static fallback (formatted note preview & **Copy Note**) when hosted on static platforms like GitHub Pages, plus direct link to [@kalabysuman](https://www.instagram.com/kalabysuman/).
- **Zero Build Tools Required:** Pure HTML5, CSS3, and vanilla ES6 JavaScript using 100% relative paths.

---

## Folder Structure

```text
suman-srivastava-art/
├── index.html                  # Gallery page structure & metadata
├── styles.css                  # Warm editorial design system & responsive layouts
├── app.js                      # Filtering, exhibition slides, grid toggle, lightbox & inquiry logic
├── favicon.svg                 # Terracotta & ivory "SS" serif monogram
├── .nojekyll                   # Disables Jekyll processing on GitHub Pages
├── data/
│   └── paintings.js            # Artist bio, 4 mediums, and 45-work catalog (window.GALLERY_DATA)
├── assets/
│   ├── studio-table.png        # Studio still-life image
│   └── paintings/              # 45 original handmade painting photographs (.jpg)
├── HOW-TO-ADD-PAINTINGS.md     # Non-technical guide to adding future photos & editing catalog
└── README.md                   # Project overview (this file)
```

---

## Adding New Artwork

All 45 works in the catalog are Suman Srivastava's original handmade paintings from 2025–2026.

For step-by-step instructions on uploading future paintings and adding entries to `data/paintings.js` directly in the GitHub web interface, see **[HOW-TO-ADD-PAINTINGS.md](HOW-TO-ADD-PAINTINGS.md)**.

---

© 2026 Suman Srivastava. All rights reserved.
