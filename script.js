// Theme toggle. Initial theme is applied in <head> to avoid a flash of wrong colors.
(function () {
    var root = document.documentElement;
    var button = document.getElementById("themeToggle");

    function updateButton(theme) {
        if (!button) return;
        var isDark = theme === "dark";
        button.textContent = isDark ? "Light" : "Dark";
        button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    }

    if (button) {
        updateButton(root.getAttribute("data-theme"));

        button.addEventListener("click", function () {
            var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            try {
                localStorage.setItem("theme", next);
            } catch (e) { /* storage may be unavailable */ }
            updateButton(next);
        });
    }

    var year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
})();


// --- Post discovery ---
// Any `blog_*.html` file in this folder appears on the index automatically.
// The repo/path below come from <meta> tags in index.html, so this folder can be
// moved into its own repo by changing one line there.

(function () {
    var list = document.getElementById("postList");
    if (!list) return; // Only the index page has a post list.

    var repoMeta = document.querySelector('meta[name="github-repo"]');
    var pathMeta = document.querySelector('meta[name="github-path"]');
    var repo = (repoMeta && repoMeta.content) || "momin-mostafa/technical_blogs";
    var subpath = ((pathMeta && pathMeta.content) || "").replace(/^\/+|\/+$/g, "");
    var api = `https://api.github.com/repos/${repo}`;
    var cacheKey = "technicalBlogCards";
    var cacheTtl = 60 * 60 * 1000;
    var dateFormat = new Intl.DateTimeFormat(undefined, {
        year: "numeric", month: "short", day: "numeric"
    });

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }

    function fetchJson(url) {
        return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
            .then(function (res) {
                if (!res.ok) throw new Error(res.status + " " + res.statusText);
                return res.json();
            });
    }

    function fetchText(url) {
        return fetch(url).then(function (res) {
            if (!res.ok) throw new Error(res.status + " " + res.statusText);
            return res.text();
        });
    }

    function remotePath(file) {
        return subpath ? subpath + "/" + file : file;
    }

    function readMeta(doc, names) {
        for (var i = 0; i < names.length; i++) {
            var tag = doc.querySelector('meta[name="' + names[i] + '"]');
            if (tag && tag.content) return tag.content.trim();
        }
        return null;
    }

    function findDateInText(text) {
        if (!text) return null;
        var patterns = [
            /\b\d{4}-\d{2}-\d{2}(?:[T ].*)?/,
            /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4}\b/i,
            /\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b/i
        ];
        for (var i = 0; i < patterns.length; i++) {
            var match = text.match(patterns[i]);
            if (!match) continue;
            var date = new Date(match[0].replace(/[\u2013\u2014]\s*/g, ", "));
            if (!Number.isNaN(date.getTime())) return date.toISOString();
        }
        return null;
    }

    function trimSummary(text) {
        text = String(text || "").replace(/\s+/g, " ").trim();
        return text.length > 180 ? text.slice(0, 180).trimEnd() + "…" : text;
    }

    function parsePost(text, file) {
        var doc = new DOMParser().parseFromString(text, "text/html");
        var heading = doc.querySelector(".article-hero h1, main h1, h1");
        var title = heading ? heading.textContent : (doc.title || file);
        var subtitle = doc.querySelector(".subtitle, .lede");
        var intro = subtitle ? subtitle.textContent : "";

        if (!intro) {
            var paragraphs = doc.querySelectorAll("article p, main p, p");
            for (var i = 0; i < paragraphs.length; i++) {
                var candidate = paragraphs[i].textContent.replace(/\s+/g, " ").trim();
                if (candidate.length < 40) continue;
                intro = candidate;
                break;
            }
        }

        var created = readMeta(doc, ["created-at", "created_at", "created", "date", "published_at"]);
        if (!created && doc.querySelector("time[datetime]")) {
            created = doc.querySelector("time[datetime]").getAttribute("datetime");
        }
        if (!created) {
            created = findDateInText(doc.querySelector(".article-meta")?.textContent || "");
        }
        if (!created) {
            created = findDateInText((doc.body?.textContent || "").slice(0, 4000));
        }

        return {
            file: file,
            title: trimSummary(title),
            summary: trimSummary(intro || readMeta(doc, ["description"]) || ""),
            created: created,
            modified: readMeta(doc, ["modified-at", "modified_at", "updated-at", "modified"])
        };
    }

    function readGitDates(file) {
        return fetchJson(api + "/commits?path=" + encodeURIComponent(remotePath(file)) + "&per_page=100")
            .then(function (commits) {
                if (!Array.isArray(commits) || !commits.length) return {};
                return {
                    created: commits[commits.length - 1].commit.committer.date,
                    modified: commits[0].commit.committer.date
                };
            });
    }

    function loadPost(file) {
        var item = { file: file.name, title: file.name, summary: "", created: null, modified: null };

        return Promise.all([
            fetchText(file.url)
                .then(function (text) { Object.assign(item, parsePost(text, file.name)); })
                .catch(function () {}),
            readGitDates(file.name)
                .then(function (dates) {
                    item.created = item.created || dates.created || null;
                    item.modified = item.modified || dates.modified || null;
                })
                .catch(function () {})
        ]).then(function () { return item; });
    }

    function formatDate(value) {
        if (!value) return "";
        var date = new Date(value);
        return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
    }

    function dateLine(item) {
        var created = formatDate(item.created);
        var modified = formatDate(item.modified);
        if (!created && !modified) return "";
        if (!created) return "Updated " + modified;
        if (!modified || modified === created) return created;
        return created + " · Updated " + modified;
    }

    function render(items) {
        list.innerHTML = items.map(function (item) {
            var dates = dateLine(item);
            return '\n                <article class="post">\n                    <a href="' + escapeHtml(item.file) + '">' +
                (dates ? '<div class="post-meta">' + escapeHtml(dates) + "</div>" : "") +
                "<h3>" + escapeHtml(item.title) + "</h3>" +
                (item.summary ? "<p>" + escapeHtml(item.summary) + "</p>" : "") +
                '<span class="post-read">Read note →</span>' +
                "</a>\n                </article>";
        }).join("");
    }

    function readCache() {
        try {
            return JSON.parse(localStorage.getItem(cacheKey) || "null");
        } catch (e) {
            return null;
        }
    }

    function writeCache(data) {
        try {
            localStorage.setItem(cacheKey, JSON.stringify(data));
        } catch (e) { /* storage may be full or unavailable */ }
    }

    function numberFrom(name) {
        var match = name.match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
    }

    fetchJson(api + "/contents/" + (subpath ? subpath : ""))
        .then(function (contents) {
            var files = contents
                .filter(function (file) {
                    return file.type === "file" && /^blog[-_].*\.html$/i.test(file.name);
                })
                .sort(function (a, b) { return numberFrom(a.name) - numberFrom(b.name); })
                .map(function (file) { return { name: file.name, url: file.download_url }; });

            // Nothing published yet: keep the static fallback card.
            if (!files.length) return;

            var signature = files.map(function (file) { return file.name; }).join(",");
            var cached = readCache();
            if (cached && cached.signature === signature &&
                Date.now() - cached.at < cacheTtl && Array.isArray(cached.items)) {
                render(cached.items);
                return;
            }

            return Promise.all(files.map(loadPost)).then(function (items) {
                items.sort(function (a, b) {
                    var aDate = a.created ? Date.parse(a.created) : 0;
                    var bDate = b.created ? Date.parse(b.created) : 0;
                    return bDate - aDate || numberFrom(b.file) - numberFrom(a.file);
                });
                writeCache({ signature: signature, at: Date.now(), items: items });
                render(items);
            });
        })
        .catch(function (error) {
            // Offline, rate-limited, or not pushed yet: keep the static fallback card.
            console.warn("Technical blog list: keeping static fallback.", error);
        });
})();
