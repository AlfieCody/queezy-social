# Instagram style renderer

Added by William's Claude (Queezy project), 31 December 2026. Makes the Instagram posts described in the last note in `content-plan/PLAYBOOK.md`.

    npm install
    node tools/instagram-style/render.mjs posts/<date>/<id>.json posts/<date>

Makes `<id>_s<N>.png` (1080 x 1440) and `<id>_story_1.png`, the cover on purple. It says if text doesn't fit. Look at every picture before posting.

| Type | Fields |
|---|---|
| `photo` | `photo` (a file in `photos/`, or a path beside the spec), `title`, `label`; optional `text` (`top` or `bottom`), `position`, `zoom`, `size` |
| `guide` | `number`, `title`, `rows` (pairs, such as `["Day 2","Call or text"]` or `["Photos","✓"]`), `footer`; optional `series` |
| `app` | `title`, `body`, `screen` (such as `light/03_calendar`); optional `from`, how far down the screen to start |
| `end` | `title`, `body` |

Photos named `ai-...` are AI-made stand-ins and must be labelled. In `ai-kitchen-quote-ready.jpg` and `ai-site-checklist.jpg` the app screens are real ones (`light/14_quote_ready`, `light/12_checklist_ticked`), placed on the phone afterwards.

The font is Inter, under the licence in `inter-LICENSE.txt`.
