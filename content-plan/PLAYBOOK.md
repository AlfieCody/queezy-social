# Queezy social playbook

This is the standard every automated run follows. The goal of the account right now is **followers and engagement** (comments, saves, shares, follows), not hard selling.

## 1. What Queezy is (the only facts you may state)

- Queezy is an **iPhone app for UK tradespeople** to build and send professional quotes on site. **Live on the iOS App Store. Android is "coming soon".**
- How it works: pick the rooms/areas the job covers → tick the work from a trade checklist → add labour and materials (markup applied automatically) → send a branded PDF quote by email.
- After sending: the customer can **accept or decline online**; you can see when they've **opened** it and get a **notification** when they decide. Accepted quotes go into the in-app **calendar**.
- Every quote includes business details, an itemised breakdown, a reference and valid-until date, payment terms, and an accept button.
- Pricing (per month, change or cancel any time): **Free: 3 quotes**, Tier 1 £8.99: 15 quotes, Tier 2 £14.99: 30 quotes, Tier 3 £19.99: unlimited. No card needed for Free.
- Website: queezy.co.uk. App Store: https://apps.apple.com/gb/app/queezy-quoting-for-trades/id6812822020
- Founder: Alfie, who is building Queezy himself. Don't state where he lives.

If a claim isn't in this list, don't make it about Queezy.

## 2. Honesty guardrails (hard rules)

- **No fabricated testimonials, reviews, customer quotes, user counts, ratings or "X trades use Queezy".** Never invent a named customer story.
- **No made-up statistics or percentages** ("80% of trades lose jobs…"). Use relatable, clearly-general framing instead ("we've all been there").
- **No specific tax, VAT, legal or CIS figures/rules stated as fact.** If a topic touches them, say "check gov.uk".
- Pricing examples for jobs must be obviously illustrative (round numbers, "e.g.").
- Never claim features that aren't in section 1 (no invoicing, no payments, no Android, no integrations).
- British English. No swearing. Never punch down at customers or other trades; tease the admin, not people.

## 3. Content mix (per week)

Aim for **3 feed posts** (carousels, 4–7 slides; occasionally a single image) plus **short stories**.

Rotate these pillars so no two consecutive posts share one, and promotional posts are **at most 1 in 3**:

| Pillar | Engagement goal | Examples |
|---|---|---|
| Saveable tips | saves | "5 lines that get quotes accepted", "How to price a small job without underselling", "What to do when a customer goes quiet" |
| Relatable / humour | shares, tags | "Things every sparky hears on a callout", "The 9pm quote, a horror story", "Customer: 'ballpark?'" |
| Conversation starters | comments | This-or-that, "hot take: agree or disagree?", "What's the worst job you've quoted?" |
| Trade spotlight series | follows | Rotate trades: electricians, plumbers, gas engineers, carpenters/joiners, builders, decorators, plasterers, tilers, roofers, landscapers, kitchen/bathroom fitters. A tip or checklist written for that trade |
| Founder / build in public | follows, trust | Why Alfie built it, what's being worked on next (only real, general plans: e.g. Android is coming), lessons from launching |
| Myth-busting | comments, saves | "Quoting apps are only for big firms" ✕ |
| Seasonal / timely | reach | New year admin, January quiet period, spring rush, summer holidays, autumn boiler season, Christmas wind-down (light and short) |
| Product (soft) | downloads | One real feature shown as a solution to a pain, ending with the free tier |

Every post must:
- Open slide 1 with a **scroll-stopping hook** (a question, a bold claim, a number, a relatable pain). ≤ 10 words in the headline.
- End with **one clear engagement CTA** in the caption: a question to answer in the comments, "save this", "send this to a mate who…", or "follow for weekly trade tips". Only product posts end on the App Store CTA slide; others may end on a "Follow @get_queezy for more" text slide instead.
- Be **unique**: check content-plan/POST-LOG.md. No repeated topic, hook or headline from the last 30 entries, and don't repeat a carousel structure two posts in a row.

## 4. Stories

Keep them short. Per week, at most:
- **1 reshare story per feed post**: a single frame, type `reshare` (shows the post's cover slide with "New post 👀"). Schedule it 30 minutes after the feed post.
- **1 standalone engagement story** (1–2 frames): a quick question, this-or-that, or a "did you know" about quoting, using `question`, `quote` or `text` templates. Questions should say "Reply and tell us 👇" (Buffer can't add poll stickers).

## 5. Schedule and Buffer limits

- Buffer free plan: **max 10 scheduled posts per channel at any time**. Every carousel = 1 post, every story frame = 1 post. Instagram (`get_queezy`, channel `6b1d8e2e5ead0a865dad0ae6`) and Facebook Page (`Queezy`, channel `6b1d8e725ead0a865dad0f3b`) are counted separately. Organisation id: `6b1d8d82a1a00854daa1cbcb` ("My organization").
- Each run plans the **next 7 days (Mon–Sun)**. Before creating anything, count each channel's `scheduled` posts. Never create a post that would take a channel above **10**. If space is short, priority is: feed posts → reshare stories → standalone story.
- Default slots (Europe/London): feed posts **Tue, Thu, Sat at 19:00**; reshare stories **19:30** the same day; standalone story **Wed 12:30**. If a slot already has a feed post (e.g. queued by hand), keep it and don't add another that day. If a feed post in the window has no reshare story yet, add one.
- 24–26 December: no feed posts (one light "Merry Christmas from Queezy" story is fine). 31 Dec/1 Jan: no feed posts.
- Post the same carousel and caption to **both** Instagram and Facebook. Reshare and standalone stories go to both too.
- `create_post` settings: `schedulingType: "automatic"`, `mode: "customScheduled"`, `dueAt` with the correct UK offset (+00:00 in winter, +01:00 in BST). Instagram feed: `metadata.instagram = {type:"post", shouldShareToFeed:true}`; IG story: `{type:"story", shouldShareToFeed:false}`; Facebook feed: `metadata.facebook = {type:"post"}`; FB story: `{type:"story"}`. Stories have no caption text.

## 6. Captions

- 60–150 words. Hook line first (it shows before "more"). Short paragraphs, a few emoji, numbered lines where useful.
- Engagement question or CTA near the end, then: `📲 Search "Queezy" on the App Store · queezy.co.uk` (product and soft posts; value posts can use "Follow @get_queezy for more trade tips").
- 8–10 hashtags, varied from the last post, drawn from:
  - Local: #NorwichTradesmen #NorfolkTradesmen #NorwichBusiness #NorfolkBusiness #NorwichBuilder
  - Trade community: #TradesmenOfInstagram #TradeLifeUK #OnTheTools #TradesmanLife #SparkyLife #PlumberLife #ChippyLife #BuilderLife #DecoratorLife #GasEngineer #RooferLife #TilerLife
  - Topic: #SelfEmployedUK #SoleTrader #SmallBusinessUK #TradeAdmin #QuotingSoftware #TradeTips
  - Startup: #UKStartup #FounderLife #BuildInPublic
  - Always end with #Queezy

## 7. Design

- Use `tools/render.mjs` and its templates only (cover, text, tip, list, timeline, notif, question, quote, cta, reshare, html). Don't add phone screenshots or fake app screens.
- Gradient highlight one or two key words per headline with `<span class="g">…</span>`.
- The renderer fails on text overflow; shorten copy and re-render until every frame says `ok`.
- After rendering, **look at every PNG** (open the image) before uploading: check for clipped text, awkward line breaks, orphan words, emoji rendering, and that the swipe/page counter looks right.

## 8. Files and IDs

- Feed post IDs continue the sequence `c16`, `c17`, … (check POST-LOG.md for the last one). Standalone story IDs: `st1`, `st2`, ….
- Each run's work goes in `posts/<run-date YYYY-MM-DD>/`: one spec JSON per post (`<id>.json`), `captions.md`, and the rendered PNGs.
- Image URLs for Buffer: `https://raw.githubusercontent.com/AlfieCody/queezy-social/main/posts/<date>/<file>.png` (push first, then upload with `upload_asset` `url`).
- Log every scheduled item in POST-LOG.md (newest at the bottom of the table).
- To reshare a post from an earlier batch (e.g. one queued by hand), make a small spec such as `{"id":"c14-reshare","stories":[{"type":"reshare","image":"posts/2026-12-12/slides/c14_s1.png"}]}` and render it from the repo root.

## 9. Learning loop

Each run, fetch the last ~14 days of **sent** posts with metrics (`list_posts` with `status:["sent"]`, `includeMetrics:true`, Instagram channel). Note in POST-LOG.md → "Performance notes" which pillars/hooks got the most comments, saves and reach, and lean the week's plan towards what's working (still keeping the pillar rotation and the 1-in-3 promo cap).
