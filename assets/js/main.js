(function () {
  "use strict";

  // Visitor analytics with GoatCounter (no cookies, no personal data).
  // Put the code from your GoatCounter account here, e.g. "jackyjiang" for
  // jackyjiang.goatcounter.com. Leave it empty to turn analytics off.
  var GOATCOUNTER_CODE = "jackyjiang";

  var analyticsOn = /^[a-z0-9-]+$/i.test(GOATCOUNTER_CODE);
  if (analyticsOn) {
    window.goatcounter = { endpoint: "https://" + GOATCOUNTER_CODE + ".goatcounter.com/count", no_events: true };
    var gc = document.createElement("script");
    gc.async = true;
    gc.src = "https://gc.zgo.at/count.js";
    document.head.appendChild(gc);

    // Count clicks on links marked data-track="<name>", including repo cards
    // added later. Totals only; nothing identifies who clicked.
    var trackClick = function (e) {
      if (e.type === "auxclick" && e.button !== 1) return; // middle click only
      var link = e.target.closest && e.target.closest("[data-track]");
      if (!link || !window.goatcounter.count) return;
      var name = link.getAttribute("data-track");
      window.goatcounter.count({ path: name, title: name, event: true });
    };
    document.addEventListener("click", trackClick);
    document.addEventListener("auxclick", trackClick);
  }
  document.querySelectorAll("[data-analytics-note]").forEach(function (note) {
    note.hidden = !analyticsOn;
  });

  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");

  // Mobile menu
  if (toggle && links) {
    var setOpen = function (open) {
      links.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    toggle.addEventListener("click", function () {
      setOpen(!links.classList.contains("is-open"));
    });

    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  // Border under the nav once the page scrolls
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Highlight the nav link for the section in view
  if (links && "IntersectionObserver" in window) {
    var navLinks = links.querySelectorAll('a[href^="#"]');
    var byId = {};
    navLinks.forEach(function (a) {
      byId[a.getAttribute("href").slice(1)] = a;
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
          var active = byId[entry.target.id];
          if (active) active.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  // Hide the resume buttons until a resume PDF has been added to the repo,
  // so visitors never hit a broken download link.
  var resumeLinks = document.querySelectorAll("[data-resume]");
  if (resumeLinks.length) {
    var hideResume = function () {
      resumeLinks.forEach(function (a) { a.hidden = true; });
    };
    if (location.protocol === "file:" || !window.fetch) {
      // Can't check from a local file; leave the buttons visible.
    } else {
      fetch(resumeLinks[0].getAttribute("href"), { method: "HEAD" })
        .then(function (res) { if (!res.ok) hideResume(); })
        .catch(hideResume);
    }
  }

  // Projects, live from GitHub.
  // - Cards with data-repo="<name>" get an "Updated <date>" line from that repo.
  // - Every other public repo tagged with the SHOW_TOPIC topic gets its own
  //   card under "More on GitHub", using the repo's description, language and
  //   topics. Adding or removing the topic on GitHub adds or removes the card.
  // If GitHub can't be reached, the last good copy is used; with none, the
  // hand-written cards simply stay as they are.
  var GITHUB_USER = "jjiang0611";
  var SHOW_TOPIC = "portfolio";
  var CACHE_KEY = "gh-repos:" + GITHUB_USER;
  var CACHE_MINUTES = 10;

  var featured = document.querySelectorAll("[data-repo]");
  var repoSection = document.querySelector("[data-github-repos]");
  var repoList = document.querySelector("[data-github-repos-list]");

  var formatDate = function (iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  var el = function (tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  var prettyName = function (name) {
    return name.replace(/[-_]+/g, " ");
  };

  var repoCard = function (repo) {
    var card = el("article", "project-card repo-card");
    var body = el("div", "project-body");

    var updated = formatDate(repo.pushed_at);
    if (updated) body.appendChild(el("p", "repo-updated", "Updated " + updated));

    var h3 = el("h3");
    var link = el("a", "", prettyName(repo.name));
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("data-track", "repo-" + repo.name);
    h3.appendChild(link);
    body.appendChild(h3);

    if (repo.description) body.appendChild(el("p", "", repo.description));

    var labels = [];
    if (repo.language) labels.push(repo.language);
    (repo.topics || []).forEach(function (t) {
      if (t !== SHOW_TOPIC) labels.push(t);
    });
    if (labels.length) {
      var tags = el("ul", "tags");
      tags.setAttribute("aria-label", "Topics");
      labels.slice(0, 6).forEach(function (t) { tags.appendChild(el("li", "tag", t)); });
      body.appendChild(tags);
    }

    var more = el("span", "read-more", "View on GitHub");
    more.setAttribute("aria-hidden", "true");
    more.insertAdjacentHTML("beforeend",
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
    body.appendChild(more);

    card.appendChild(body);
    return card;
  };

  var showRepos = function (repos) {
    var byName = {};
    repos.forEach(function (r) { byName[r.name.toLowerCase()] = r; });

    var featuredNames = {};
    featured.forEach(function (card) {
      var name = card.getAttribute("data-repo").toLowerCase();
      featuredNames[name] = true;
      var repo = byName[name];
      var line = card.querySelector("[data-repo-updated]");
      var updated = repo && formatDate(repo.pushed_at);
      if (line && updated) {
        line.textContent = "Updated " + updated + " on GitHub";
        line.hidden = false;
      }
    });

    if (!repoSection || !repoList) return;
    var extra = repos
      .filter(function (r) {
        return (r.topics || []).indexOf(SHOW_TOPIC) !== -1 &&
          !featuredNames[r.name.toLowerCase()] &&
          /^https:\/\/github\.com\//.test(r.html_url);
      })
      .sort(function (a, b) { return a.pushed_at < b.pushed_at ? 1 : -1; });

    repoList.textContent = "";
    extra.forEach(function (r) { repoList.appendChild(repoCard(r)); });
    repoSection.hidden = extra.length === 0;
  };

  var readCache = function () {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY));
    } catch (e) {
      return null;
    }
  };

  if ((featured.length || repoSection) && window.fetch) {
    var cached = readCache();
    var fresh = cached && Date.now() - cached.time < CACHE_MINUTES * 60 * 1000;

    if (fresh) {
      showRepos(cached.repos);
    } else {
      fetch("https://api.github.com/users/" + GITHUB_USER + "/repos?per_page=100&sort=pushed", {
        headers: { Accept: "application/vnd.github+json" }
      })
        .then(function (res) {
          if (!res.ok) throw new Error("GitHub API " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (!Array.isArray(data)) throw new Error("Unexpected GitHub response");
          var repos = data.map(function (r) {
            return {
              name: r.name,
              html_url: r.html_url,
              description: r.description,
              language: r.language,
              topics: r.topics,
              pushed_at: r.pushed_at
            };
          });
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), repos: repos }));
          } catch (e) { /* storage full or blocked: fine */ }
          showRepos(repos);
        })
        .catch(function () {
          if (cached) showRepos(cached.repos);
        });
    }
  }

  // Current year in the footer
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
