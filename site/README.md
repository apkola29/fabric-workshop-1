# Workshop site

Builds the GitHub Pages site from `../README.md`, `../labs`, `../TROUBLESHOOTING.md`, and `../DATASETS.md`. No workshop content lives here: change the labs, not the site.

```text
npm ci
npm run build     # writes dist/
npm run publish   # builds, then replaces the gh-pages branch with one commit of dist/
```

GitHub Pages serves the `gh-pages` branch (**Settings > Pages > Deploy from a branch**).
