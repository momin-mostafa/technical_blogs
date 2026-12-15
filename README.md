# Engineering Fundamentals

A personal site about software engineering fundamentals — the ideas that stay useful
when languages, frameworks, and tools change.

The site is intentionally static and dependency-free: plain HTML, CSS, and a small
JavaScript file for the theme toggle. It is structured so this folder can become its
own repository without referencing anything outside it.

## Files

```text
index.html       # Landing page: author intro, writing, topics
blog_*.html      # Post pages (e.g. blog_KAC.html)
styles.css       # All styling, including light/dark themes
script.js        # Theme toggle, footer year, post discovery
legend_101.png   # Author portrait
sitemap.xml      # URLs for search engines
robots.txt       # Points crawlers to the sitemap
llms.txt         # AEO / answer-engine index (llm.txt is an alias)
llm.txt          # Same content as llms.txt
```

## SEO notes

`index.html` and each post include a canonical URL, meta description, Open Graph tags,
and JSON-LD structured data (`WebSite` / `BlogPosting`). Posts also use `<time datetime>`
for their publication date.

Those absolute URLs assume the site is published at:

```text
https://momin-mostafa.github.io/technical_blogs/
```

If the repo name or domain changes, update the canonical, `og:url`, JSON-LD URLs,
`llms.txt` / `llm.txt` links, and the URLs in `sitemap.xml` / `robots.txt`. Then submit
the sitemap URL in Google Search Console.

When adding a post, also add a `<meta name="description">`, a canonical URL, Open Graph
tags, and `BlogPosting` JSON-LD, plus an entry in `sitemap.xml` (and a static fallback
card in `index.html` so the post exists in the initial HTML for crawlers).

## Adding a post

1. Add a `blog_*.html` file in this folder (for example, `blog_KAC.html`).
2. Put the title in an `<h1>` (`.article-hero h1` works too). The index card reads it automatically.
3. Add `<meta name="description" content="...">` for the card summary, or use a `.subtitle` / `.lede` element. Dates are read from `<meta name="created-at">` / `<meta name="modified-at">`, `<time datetime>`, a visible date, or git history.
4. Push the file. `script.js` discovers posts through the GitHub API and caches them in the browser for an hour; adding or removing a file invalidates the cache.

The repo and folder to scan are set in `index.html`:

```html
<meta name="github-repo" content="momin-mostafa/technical_blogs" />
<meta name="github-path" content="" />
```

The folder is published as its own repo, so `github-path` is empty. The static card in
`index.html` is only a fallback for local/offline viewing before a post is pushed.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
# technical_blogs
