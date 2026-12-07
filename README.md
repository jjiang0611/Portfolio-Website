# Jacky Jiang — Data Analyst Portfolio

Personal portfolio site: skills, projects, experience, and education, written for recruiters and hiring managers.

Plain HTML, CSS, and a little JavaScript. No build step.

## Structure

```
index.html                     Home page (hero, about, skills, projects, experience, education, contact)
projects/congestion-pricing.html   Case study: NYC congestion pricing analysis
projects/pos-system.html           Case study: point-of-sale system
assets/css/style.css           All styles
assets/js/main.js              Mobile menu, active nav link, resume-button check, GitHub project sync, analytics
assets/img/                    Charts, diagram, favicon, link-preview image
```

## Updating your resume

The "Download resume" buttons serve **`assets/resume.pdf`**. To update it, replace that file
and commit. (If the file is ever missing, the buttons hide themselves instead of showing a
broken link.) The public copy leaves out the phone number.

## Projects stay in sync with GitHub

The Projects section reads your public repos from the GitHub API each time someone opens the
page (cached in their browser for 10 minutes). Nothing needs rebuilding or redeploying.

- **To add a project to the site:** open the repo on GitHub, click the gear next to **About**,
  and add the topic **`portfolio`**. Its card appears under "More on GitHub" with the repo's
  description, language, topics, and last-updated date. Remove the topic to take it off.
- **What the card shows comes from the repo:** edit its About description and topics to change it.
- **Featured case studies** (the two cards with pictures) are written by hand. Each card shows
  the date its repo was last updated (AMS-561-Project and Convenience-Store-POS). Their text and
  the case study pages only change when you edit them here.
- Private repos never appear: the site only sees public ones.
- If GitHub can't be reached, the page uses the visitor's last saved copy, or else just shows
  the hand-written cards.

The username and topic are set at the top of the GitHub section in `assets/js/main.js`
(`GITHUB_USER`, `SHOW_TOPIC`).

## Visitor analytics

Visits are counted with [GoatCounter](https://www.goatcounter.com): no cookies and no personal
data, so no cookie banner is needed. It's switched on by `GOATCOUNTER_CODE` at the top of
`assets/js/main.js`; leave it empty to turn analytics off (the footer note hides itself too).

Besides page views, it counts clicks on links marked `data-track="<name>"`:

| Event | Link |
| --- | --- |
| `resume-download` | Download resume buttons |
| `linkedin-profile`, `github-profile`, `github-repositories` | LinkedIn and GitHub links |
| `project-congestion-notebook`, `project-congestion-slides` | Notebook and slides on the congestion pricing case study |
| `project-pos-code` | "View code on GitHub" on the POS case study |
| `repo-<name>` | Cards under "More on GitHub" |

To leave your own visits out, open the site once with `#toggle-goatcounter` at the end of the
address in each browser you use. Local previews are never counted.

## Publishing on GitHub Pages

1. Merge this branch into `main`.
2. In the repo on GitHub: **Settings → Pages → Build and deployment**.
3. Source: **Deploy from a branch**, Branch: **`main`**, folder **`/ (root)`**, then **Save**.
4. After a minute the site is live at <https://jjiang0611.github.io/Portfolio-Website/>.

## Preview locally

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>.
