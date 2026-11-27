---
version: 1
slug: "web-index-html"
primary_target: "web/index.html"
related_targets: ["web/src/App.tsx"]
---

## Scope

The one-page site at `/` (`web/index.html`, React in `web/src/`). Mode: operate. The builder is the
first viewport; a short plain explanation ("How it works") and Recent prompts follow. `/studio/`
redirects to `/`.

Audience: beginners from AI communities and experienced creators, equally. Task: describe a scene,
optionally pick a look, copy the prompt. Constraints: no keys, nothing stored server-side,
Vercel hosting, copy written plainly (Feynman) and humanized.

## Direction contract

THESIS: Every part of the prompt shows where it came from. The page refuses the dark AI-tool panel
with a violet button; it is a light swatchbook where colour means something.

OWN-WORLD: Cool white ground #F4F6F8, ink #15171C, white cards. Eight lighting-gel colours, one
per realism layer (subject magenta, camera orange, light amber, lens green, texture teal, colour
blue, framing violet, grain purple), flat and saturated, used only for their layer. Schibsted
Grotesk throughout, heavy display weight. Pill chips, 10px inputs, 16px cards. Ink bar on top.

STORY: The visitor types a subject, sees a full prompt appear, sees which words are theirs, which are
the look they picked (underlined in that layer's gel) and which the builder added, copies it, and
can read below why the eight layers matter.

FIRST VIEWPORT: Ink top bar with name, How it works and GitHub; an 8-colour gel strip under it.
Left column (about 560px): headline, one sentence, three fields, Light and Colour chips. Right:
sticky white prompt card with the prompt at 19px, Copy prompt pill in ink, word count, and the
realism check as eight overlapping gel strips with a large tabular score.

FORM: Gel Swatchbook, position 7 of my grounded list. seed:eb0d6e6de4ca0ab1

Signature interaction: the eight gel strips. A covered layer is a solid translucent strip; a missing
one is an empty outline; strips overlap with multiply so a full 8/8 reads as one stacked spectrum.
Motion grammar: colour and opacity changes only, 160ms; the stale prompt dims while updating.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
