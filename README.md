# Engineering Fundamentals

A personal site about software engineering fundamentals — the ideas that stay useful
when languages, frameworks, and tools change.

The site is intentionally static and dependency-free: plain HTML, CSS, and a small
JavaScript file for the theme toggle. It is structured so this folder can become its
own repository without referencing anything outside it.

## Files

```text
index.html       # Landing page: author intro and topic map
styles.css       # All styling, including light/dark themes
script.js        # Theme toggle and footer year
legend_101.png   # Author portrait
```

## Adding a post

1. Add a `blog_*.html` file in this folder (for example, `blog_KAC.html`).
2. Put the title in an `<h1>` (`.article-hero h1` works too). The index card reads it automatically.
3. Add `<meta name="description" content="...">` for the card summary, or use a `.subtitle` / `.lede` element. Dates are read from `<meta name="created-at">` / `<meta name="modified-at">`, `<time datetime>`, a visible date, or git history.
4. Push the file. `script.js` discovers posts through the GitHub API and caches them in the browser for an hour; adding or removing a file invalidates the cache.

The repo and folder to scan are set in `index.html`:

```html
<meta name="github-repo" content="momin-mostafa/go-novice-blog" />
<meta name="github-path" content="technical-blogs" />
```

When this folder becomes its own repo, change `github-repo` to that repo and set `github-path` to an empty string. The static card in `index.html` is only a fallback for local/offline viewing before the post is pushed.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
# technical_blogs
