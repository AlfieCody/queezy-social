# Queezy social

Content pipeline for Queezy's Instagram (@get_queezy) and Facebook Page, and its videos, scheduled through Buffer.

- `CLAUDE.md`: start here if you're making Queezy posts or videos with Claude, on any platform.
- `content-plan/PLAYBOOK.md`: the rules every run follows (facts, guardrails, mix, schedule, Buffer limits).
- `content-plan/WEEKLY-RUN.md`: the steps the Sunday scheduled task follows.
- `content-plan/POST-LOG.md`: every post sent or scheduled, plus notes on what works.
- `tools/render.mjs`: renders a post spec (JSON) to on-brand PNGs. `npm install` (and `npx playwright-core install chromium` if you have no Chromium), then `node tools/render.mjs posts/<date>/<id>.json posts/<date>`.
- `specs/EXAMPLE.json`: every template in one example.
- `posts/<date>/`: each batch's specs, captions and images. Buffer fetches the images from this public repo's raw URLs, so **don't put anything private here**.

A weekly scheduled task on Will's Claude (Sunday evening) plans, renders, pushes and queues the following week's posts.
