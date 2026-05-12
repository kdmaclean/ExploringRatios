# Exploring Ratios

An interactive, static website that helps business students build intuition for financial ratios across industries.

The current version uses a curated snapshot of 43 public companies across technology, retail, construction, industrials, energy, automotive, consumer brands, healthcare, travel, and utilities. Students can compare ratios by industry, drill into companies, and find companies in other industries with similar values.

## Local Development

Open `index.html` in a browser. No build step, database, or private API key is required.

You can also serve the folder with any static file server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Data

The app reads from `data/ratio-data.js`, which is committed as a static browser-loaded file so the site can run on GitHub Pages.

The included snapshot was extracted from StockAnalysis.com statistics pages on 2026-05-12. Treat it as an educational snapshot, not investment advice. Definitions and exact timing can vary by provider.

To rebuild the data file after refreshing the source HTML pages in `C:\tmp`, run:

```powershell
node tools/build-data.mjs
```

## Publishing

Because this is plain HTML, CSS, and JavaScript, it can be published directly with GitHub Pages.
