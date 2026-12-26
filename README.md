# Bactra — Antibiotic Spectrum & 3D Mechanism Explorer

An interactive microbiology & infectious disease pharmacotherapy web app for pharmacy and medical students. Runs **100% client-side** (zero backend required) with an interactive **Three.js 3D bacterial target viewer**.

## Features

- **Introductory Landing Page (`#/`)** featuring a live rotatable 3D bacterial cell where you can switch target sites (Cell Wall, 30S Ribosome, 50S Ribosome, DNA Gyrase, Folate Pathway) and Gram+ / Gram− envelopes right on the hero.
- **Interactive Explorer (`#/explorer`)** with 3 modes:
  - **By Antibiotic**: 16 high-yield antibiotics across 10 classes with 3D / 2D toggleable target mechanism viewer, resistance determinants, clinical pearls, major adverse effects, and full Gram+/Gram−/Anaerobe/Atypical spectrum.
  - **By Pathogen**: 14 major pathogens (MRSA, VRE, Pseudomonas, E. coli, B. fragilis, C. diff, Atypicals, etc.) with ranked first-line vs. active vs. resistant antibiotics + empiric clinical syndrome cheat sheet.
  - **Full 16 × 14 Coverage Matrix**: Complete interactive heatmap table.

## Run Locally & Deploy to Vercel

```bash
npm install
npm run dev      # local dev server
npm run build    # outputs static site to dist/ (ready for Vercel / Netlify / GitHub Pages)
```
