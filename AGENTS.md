# Mikael Chew Website

> Personal brand and book-launch site for Mikael Chew at mikaelchew.com.

## What this is

Static HTML/CSS/JS site serving as Mikael Chew's personal brand hub for his Zinzino business and thought-leadership content. It is live at mikaelchew.com. The site is currently running a 12-week book-launch campaign for 《直銷孫子兵法之不戰而勝》 ("The Art of War for Direct Selling"), with the ebook launching 20 October 2026 (print 4–8 weeks later).

## Tech stack

- Static HTML pages (no framework), redesigned October 2026 as "The Strategist's Map" (see `DESIGN.md`)
- CSS: `css/site.css` (shared design system + motion layer), `css/map.css` (homepage), `css/book.css` (book page), `css/inner.css` (inner pages + Writing index)
- Vanilla JS: `js/site.js` (every page: GA4, nav, forms, buy form, seals, Writing filter/scheduling, scroll motion), `js/map.js` (homepage map)
- Self-hosted fonts in `vendor/fonts/` (Overpass + a Noto Serif TC display subset built by `build_fonts.py`)
- Python generators (system Python `/usr/bin/python3`; needs lxml, fonttools, brotli, Pillow), run together by `build_all.sh`
- Hosted on **GitHub Pages**: pushing `main` publishes. CNAME `mikaelchew.com`

## Setup

```bash
# No install step for the site itself. Generators use system Python:
/usr/bin/python3 -c "import lxml, fontTools, brotli, PIL"
python3 server.py          # local preview (gitignored, port 8080)
```

## Run / Build / Test

```bash
./build_all.sh                                   # regenerate everything, in order (see below)
/usr/bin/python3 -m unittest discover -s tests -t .   # the test suite; must pass before any push
```

`build_all.sh` runs: `build_chapters.py` (chapter data → map + book cards) → `build_chapter.py` (Chapter 1
from the manuscript) → `build_posts.py` (blog posts from `content/posts/*.json`) → `build_blog.py` (Writing
index from `data/posts.json`) → `build_quotes.py` (LinkedIn recommendations) → `build_shell.py` (shared
header/footer + launch phase) → `build_zh.py` (the `/zh/` mirror) → `build_fonts.py` (Chinese display subset).
Never hand-edit generated output: `zh/`, `chapter-1.html`, `blog/<new post>.html`, or anything between
`<!-- … -->` build markers.

**Launch switch:** `data/site.json` `{"phase": "prelaunch"}` → `"launched"`, then `./build_all.sh`, test, push.
That shows the buy section and "on sale now" copy everywhere (`.when-launched`) and hides pre-launch copy.

**English edition switch:** `data/site.json` `"english"` is `"off" | "preorder" | "live"`, independent of the
launch phase. It sets `<html data-english>` and the `.when-en-off` / `.when-en-on` (preorder or live) /
`.when-en-preorder` / `.when-en-live` classes. `preorder` shows the English edition with a "coming soon" email
form; `live` adds English to the book page's edition choice and preselects it on English pages. Set `live` only
once the delivery script sends English buyers the English files, and only after adding the English Kindle link
in `book.html` (the comment by the Amazon button; `tests/test_english.py` fails without it).

**Checkout contract (for the Apps Script delivery session):** the buy form POSTs, as `text/plain` JSON, to the
same endpoint as before: `{"action": "buy", "name": …, "email": …, "edition": "zh" | "en"}`. A request with no
`edition` is a Chinese-edition purchase. The script must carry `edition` through the Billplz bill to delivery.

**Delivery guarantee (V11, 21 Oct 2026):** `book-delivery/apps-script.gs` is the source of truth for the live
`Code.gs` (paste it, then Deploy → Manage deployments → edit → New version; never a new deployment). Every
delivery email links to `download.html?t=<signed token>&f=epub|pdf` (built by `dlPage_(billId, lang, f)`), which
asks the script (`?dl=`) to log the download in the orders sheet's "events" tab and returns the Drive file. The
thank-you page asks `?verify=<bill id>` and shows download buttons once Billplz confirms payment. `resend.html`
POSTs `{action: 'resend'}`; a new address needs the purchase's Bill ID. `dailyDownloadCheck` (10:00 MYT trigger)
reminds buyers with no download after 24 h, once, and emails Mikael a summary. The link-signing key `DL_SECRET`
lives in Script Properties and is created automatically. The book repo's `course.gs` uses `dlPage_` too, and its
`workbook_mail.gs` (same Apps Script project) calls `sheet_()`, `send_()`, `prop_()`, `events_()`, `logEvent_()` and
`alertAdmin_()`: keep those names and signatures.

**Stripe (V12, 24 Oct 2026):** cards issued outside Malaysia fail on Billplz, so the buy form has a second, quiet
"Pay with Stripe" button (`gateway: 'stripe'`). The script creates a card-only MYR Checkout Session tagged
`metadata[product]=ebook`; there is no webhook. Payment is read back from the Stripe API by the thank-you page
(`?verify=STRIPE-<session id>`) and by `pollStripe` (5-minute trigger, `installStripePoller()`), and each session is
delivered once. Order ids are `STRIPE-<session id>`, so everything downstream treats them like Billplz bills. Script
Properties: `STRIPE_SECRET_KEY` (a live key in production; a test key sends buyers to Stripe's sandbox) and
`STRIPE_ENABLED=false` to switch the button off without a deploy. Stripe bans MLM services: keep everything Stripe
sees about the book.
The English pre-order copy on `book.html` was removed on 21 Oct, after the English edition went on sale.

**Chapter 1:** `build_chapter.py` takes both manuscripts. `chapter-1.html` is the English edition's Chapter 1;
the Chinese original goes to `content/chapter-1.zh.html`, which `build_zh.py` swaps into `zh/chapter-1.html`.

**New blog post:** add `content/posts/<slug>.json` (see an existing one for the shape: metadata, bilingual
blocks, CTA, optional `image` or `cover_zh` for a generated map cover via `tools/make_covers.py`), then
`./build_all.sh`. Posts dated in the future stay hidden on the site until their day (`js/site.js`); the RSS
feed only picks up posts dated on or before the build day, so rebuild and push after a scheduled post's date.

## Key files

- `index.html` — homepage (the Map)
- `book.html` — book page; buy section switches on with the launch phase
- `blog.html` / `blog/` — Writing index (generated) and posts; `content/posts/` holds post sources
- `data/` — `site.json` (launch phase), `chapters.json`, `posts.json`, `testimonials.json`
- `about.html` — about page
- `work-with-me.html` — Zinzino collaboration / business page
- `speaking.html` — speaking engagements
- `concepts.html` — key concepts / content pillars
- `contact.html` — contact form
- `zh/` — Traditional Chinese versions of pages (generated by `build_zh.py`)
- `BOOK_LAUNCH_PLAN.md` — full 12-week launch campaign plan with checklists
- `FACEBOOK_GROUP_PLAN.md` — Facebook group growth strategy
- `YOUTUBE_PODCAST_PLAN.md` — YouTube and podcast content plan
- `MARBLISM_INSTRUCTIONS.md` — brand voice and facts (the original 2026 build brief; the visual design is now in `DESIGN.md`)
- `DESIGN.md` — the redesign's design system: tokens, components, motion rules, page compositions
- `PRODUCT.md` — who the site is for and what it must do
- `tests/` — the unittest suite (facts, integrations, bilingual output, posts, motion-safe markup)
- `downloads/` — downloadable assets (e.g. chapter preview PDF)
- `images/` — site images and graphics
- `llms.txt` — LLM-readable site summary

## Campaign phase structure

The book launch is a 12-week campaign in three phases:

### Phase 1 — Pre-Launch (Weeks 1–6)
- Weeks 1–2: Foundation — finalize manuscript, set up book sales page, pre-order mechanism, email list landing page, visual assets
- Weeks 3–4: Teaser Campaign — announce launch date, "Behind the Book" content series, excerpt posts, endorser and podcast outreach
- Weeks 5–6: Momentum Building — ramp content to 3–4 posts/week, share endorsements, release Chapter 1 preview more aggressively, form a 20–30 person Book Launch Team, send advance review copies

### Phase 2 — Launch Week (Week 7)
- Day 1: Full multi-channel announcement, email blast, launch video, activate Book Launch Team, update book.html with live purchase links
- Days 2–3: Share first reader reactions, run "First 100 buyers" or launch-week special
- Days 4–5: Chapter insight teaser, live Q&A, YouTube/podcast episode
- Days 6–7: Final urgency push, review roundup, community thank-you

### Phase 3 — Post-Launch (Weeks 8–12)
- Weekly book insight posts, reader review collection, podcast guest appearances, blog posts tied to book concepts
- Secondary pushes: Week 9 reviews compilation, Week 11 "missed launch week" reminder, Week 12 announce what's next (coaching, masterclass, speaking)

## Conventions & gotchas

- The site has both English pages at root and a Chinese mirror under `zh/` — always run `build_zh.py` after editing any page that has a Chinese equivalent
- `book.html` is the critical page to keep updated throughout the campaign; it starts as "Coming Soon" and goes live on launch day
- Distribution is primarily via mikaelchew.com direct sales (highest margin, captures customer data); secondary channels are Amazon, Malaysian bookstores (MPH, Kinokuniya, Popular), bulk orders, and speaking events
- Pricing: **eBook RM 35.00 direct (new purchases, approved 23 Dec 2026; previously RM 29.90) / USD 9.99 Kindle (raised from 7.99 on 2026-09-29 — KDP draft set at 9.99, 70% band now $2.99–$12.99)**; physical RM 79–99 indicative, not yet confirmed
- Book is written in Traditional Chinese; the English edition ("The Art of War for Direct Selling: Winning Without Fighting") is targeted for the same 20 Oct launch, RM 35.00 direct for either edition for new purchases (historical paid orders retain their original price) (see "English edition switch")
- All campaign tracking checklists live in `BOOK_LAUNCH_PLAN.md` — update checkboxes there as tasks complete

## Open tasks / next steps

*(Synced 2026-10-02, after the redesign went live — see `BOOK_LAUNCH_PLAN.md` for the full campaign checklist.)*

- **Done (2026-10-02):** "The Strategist's Map" redesign live on every page, EN and ZH, with Chapter 1, the
  Writing index, 16 weekly posts (1 Jul – 14 Oct) and all 8 LinkedIn recommendations. See `DESIGN.md`.
- **Done:** Purchase flow: book.html buy form → Billplz via the Apps Script endpoint → `book-thank-you.html`;
  Mikael completed two real purchases (2026-10-01). Amazon Kindle link set (B0HLDGD5M3). Kit email capture
  (three forms, double opt-in, `KIT_EMAIL_SETUP.md`).
- **20 Oct 2026:** flip the launch phase (see "Launch switch" above), rebuild, test, push.
- **English edition:** go/no-go Mon 12 Oct; English Kindle URL expected ~14 Oct (add it to `book.html`); once the
  delivery script handles `edition: "en"`, set `"english": "live"`, rebuild, test, push. If the English ebook
  misses 20 Oct, leave it on `"preorder"`.
- **After 7 and 14 Oct:** rebuild and push once each, so those scheduled posts reach `feed.xml`.
- **Done (2026-10-02):** Kit emails updated from "RM 28" to "RM 128" (another session).
- **Mikael:** supply 2–3 real (anonymised is fine) mentee cases for a Work With Me case-study section.
- Review the drafted launch copy in `BOOK_LAUNCH_COPY.md` and fill its `[PLACEHOLDERS]`.
- Blog posts: keep book stories to roughly one post in four; the rest are essays (Mikael, 2026-10-01).

## Notes for agents

- Live site is at mikaelchew.com — pushing `main` publishes via GitHub Pages. Get Mikael's OK before any push.
- New blog posts: a source file in `content/posts/` and `./build_all.sh`; never hand-edit `blog.html`'s index
  or `data/posts.json` order (both are generated/maintained by the build).
- New pages with Chinese equivalents: carry `data-en`/`data-zh` on every text element, then `./build_all.sh`.
- The manuscript (`../../writing/Claude_Book_Editing/Manuscript_v2.0_FINAL.docx`, outside this repo) is the
  source of truth for book content; `build_chapter.py` regenerates Chapter 1 from it. Facts on the site must
  match it (e.g. first commission cheque RM 128; 38 rejections; 8 years field + 15 corporate).
- Campaign plan checklists are in `BOOK_LAUNCH_PLAN.md`; supplementary plans are in `FACEBOOK_GROUP_PLAN.md` and `YOUTUBE_PODCAST_PLAN.md`
- Owner email: mikaelchew@gmail.com (the Google, Apps Script and Kit login). Public address and sender since 3 Oct 2026: mikael@mikaelchew.com (ImprovMX forwards it to Gmail; Gmail "Send mail as" and Kit both send from it). Use mikael@ anywhere an address is shown to readers or buyers.


## Marketing intent standard

For every marketing asset, including social posts, brochures, buntings, posters and campaigns, design with a clear sales and marketing purpose. Define the audience and desired action; use a strong, attention-grabbing hook; deliver a clear benefit or useful value; and include a specific call to action that advances the audience toward the relevant product or business. Education should support that purpose rather than stand alone without intent. Review the visual and copy together before calling the asset complete, and ensure any promised resource exists. Keep claims accurate and supported.
