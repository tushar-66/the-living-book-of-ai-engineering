# The Living Book of AI Engineering

An interactive tutorial with 17 core chapters, an optional Ollama lab, and a documentation-assistant capstone. It includes worked examples, exercises, prerequisite links, 11 animated walkthroughs with downloadable GIFs, and interactive cosine similarity and causal attention labs. The React app stores bookmarks, theme, the last opened chapter, and reading progress in the current browser.

## Run locally

Use a Node.js version supported by Vite 8 (tested with Node 24).

```sh
npm ci
npm run dev
```

## Verify the production build

```sh
npm run build
npx playwright install chromium
npm test
```

You can set `BOOK_BROWSER_PATH` to an installed Chromium-compatible browser to use it in the tests. Playwright serves the compiled app under `/course/` to verify behavior at a repository subpath.

## GitHub Pages

The build writes the static site to `dist/`. Vite uses relative asset paths, and chapter links use hashes so the host serves the same entry page for deep links. Set the GitHub Pages source to GitHub Actions. The included workflow builds the site and deploys `dist/` when changes land on `main`.

## Course provenance

The available “AI Engineering Roadmap” material describes the textbook brief. The original syllabus and exercises were unavailable. The original-course panel records the available course summary. The main curriculum follows prerequisite order and includes newly authored lessons. **Covered** describes prior material reported as taught, **Overview covered** refers to the transformer summary, **Familiar** refers to tool integrations, and **Experimented** refers to reported local model runs. Quantization is **Skipped**, LoRA is **Pending · next**, and RAG is **Supplementary**. The worked examples, exercises and deeper explanations were authored for the book. Reading progress is independent of historical course labels.
