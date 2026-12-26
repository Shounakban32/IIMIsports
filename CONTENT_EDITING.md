# Editing the website content

**All the words, events, results, photos and links on the site come from one file:**

### [`src/content.json`](src/content.json)

You can edit it directly on GitHub — no software, no coding setup. When you save (commit), the site automatically rebuilds and updates within a couple of minutes.

---

## How to edit (in the GitHub website)

1. Open the repository on GitHub.
2. Click into the file `src/content.json`.
3. Click the ✏️ / pencil icon (top-right) to edit.
4. Change the text between the `"quotes"`.
5. Scroll down, write a short note of what you changed, and click **"Commit changes"**.
6. Wait ~1–2 minutes. The **Actions** tab shows a green ✓ when the site has updated.

💡 Tip: After committing, open the **Actions** tab. A green check ✓ = live. A red X = something in the file is broken (usually a missing comma or quote) — undo your last change and try again.

---

## The golden rules of editing JSON

- Every piece of text goes inside **double quotes** — `"like this"`.
- Items are separated by **commas** `,` — keep them. The **last** item in a list has **no** comma after it.
- Don't delete the `{ }`, `[ ]`, `:` symbols — only change the text inside quotes.
- Numbers (like `count`, `pts`, `founded`) are written **without** quotes: `14`, not `"14"`.

If unsure, copy an existing entry and tweak it rather than typing from scratch.

---

## Using your own photos

Anywhere you see an `"image": ""` field, you have two options:

- **Leave it empty** (`""`) → the site shows an automatic placeholder picture.
- **Paste a photo link** → e.g. `"image": "https://example.com/our-photo.jpg"` and that photo is used instead.

You can upload photos to the repo's `public/` folder and reference them like: ``` "image": "./photos/cricket-final.jpg" ```

---

## What each section controls

| Section in `content.json` | Where it appears |
|--------------------------|------------------|
| `institute` | Site name, motto, address, Inventory form link, map location |
| `homeStats` | The colored number tiles on the home page |
| `programs` | Programme list in the footer |
| `slides` | The big Featured carousel on the home page |
| `fixtures` | The Match Day scores strip |
| `events` | The Events page cards (Dronotsav, Section Wars, etc.) |
| `achievements` | The results table on the Achievements page |
| `medalTally` | The Gold/Silver/Bronze count tiles |
| `facilities` | The Facilities page cards |
| `videos` | YouTube videos on the Media page (use the video ID) |
| `reels` | Instagram reels on the Media page (paste the reel URL) |
| `gallery` | Photos on the Gallery page |
| `caseStudies` | The Case Studies page cards |
| `standings` | The Section Wars league table |
| `news` | Latest News cards on the home page |

### You can add or remove items freely
The layout adjusts automatically — add a 10th event or a 20th photo, or remove some, and everything still lines up. Just keep each item's shape the same as its neighbours (copy an existing one as a template) and mind the commas.

### A couple of specifics
- **YouTube (`videos`)**: the `id` is the part after `watch?v=` in a YouTube link. Example: ``` https://www.youtube.com/watch?v=ScMzIvxBSi4  ``` The ID is:```ScMzIvxBSi4```
- **Instagram (`reels`)**: paste the full reel URL. Example:```https://www.instagram.com/reel/ABC123/```
- **Inventory form**: set `institute.inventoryFormUrl` to your Google Form link — the Inventory button in the menu opens it.
- **Events colors** (`color`): choose one of: ``` brand, magenta, pink, gold, teal```
- **Achievement medals** (`result`): use ``` Gold Silver Bronze ```
- **Form guides** (`form` in standings): a list of ```W D L``` where:- `W` = Win, `D` = Draw, `L` = Loss

---

## First-time setup (one-time, by an admin)

To make commits publish automatically:

1. Push this repo to GitHub.
2. Go to **Settings → Pages** and set **Source = GitHub Actions**.
3. That's it — the workflow in `.github/workflows/deploy.yml` does the rest on every push.


---

## New sections: where each one lives

Content now sits in small files inside `src/data/`. Until a gap is filled, the page shows "to be added".

| File | What to fill in | Example entry |
|---|---|---|
| `sports.json` | Captains and history for each sport | `"captains": [{ "name": "...", "team": "Men", "photo": "/photos/committee/x.jpg" }]`, `"history": [{ "year": 2025, "text": "..." }]` |
| `leagues.json` → `clubs` | Current and retired players | `"players": [{ "name": "...", "sport": "Football" }]`, same shape for `retired` |
| `leagues.json` → `history` | Past winners with photos | `{ "sport": "Football Men", "season": "2024-25", "winner": "...", "photo": "/photos/events/x.jpg" }` |
| `committee.json` → `members` | Batch and team of each member | `"batch": "current"` or `"graduated"`, `"team": "ST"` or `"JT"` |
| `committee.json` → `batches` | More batches | `{ "id": "2024-26", "label": "Batch of 2024-26" }`, then use that `id` as a member's `batch` |
| `sponsors.json` → `items` | Sponsors | `{ "name": "...", "logo": "/photos/sponsors/x.png", "url": "https://..." }` |
| `otherEvents.json` → `events` | ARB and similar events, rulebooks | `{ "name": "ARB", "about": "...", "rulebook": "/rulebooks/arb.pdf" }` |
| `otherEvents.json` → `collabs` | Events run with other clubs | Put a real logo path in `"logo"` to replace the drawn icon |
| `institute.json` → `secretary` | Name, phone, email | Shown in the footer, side bar and Contact page |
| `institute.json` → `socials` | Social links | Paste a link into `"url"` and its icon appears |

Put rulebook PDFs in `public/rulebooks/` and photos in `public/photos/`.
`sport` in `leagues.json` → `history` must match a champion's `sport` exactly.

The walkable campus on the home page reads the same files, so new champions show up there too.
To move a ground, edit `GROUNDS` in `src/arena/campus.js`. To change how a match is played, edit `src/arena/plays.js`.
Game names, instructions and medal scores are in `src/arena/rules.js`. How each game works is in `src/arena/games.js`.
