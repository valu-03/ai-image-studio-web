---
name: AI Image Studio Web
description: A light swatchbook prompt builder where each of eight gel colours means one realism layer.
colors:
  ground: "#f4f6f8"
  surface: "#ffffff"
  sunk: "#eceff3"
  ink: "#15171c"
  ink-2: "#444a55"
  ink-3: "#5d6470"
  rule: "#d5dae1"
  rule-soft: "#e4e8ed"
  on-ink: "#ffffff"
  on-ink-2: "#c4c9d2"
  danger: "#b4232f"
  danger-wash: "#fdecee"
  gel-core: "#e5267b"
  gel-camera: "#ff6a13"
  gel-lighting: "#ffb000"
  gel-lens: "#6fbf2a"
  gel-texture: "#00a6a6"
  gel-colour: "#2a63f5"
  gel-composition: "#7a4dff"
  gel-grain: "#b83dd6"
typography:
  display:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.6rem + 2.2vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  prompt:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
  caption:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  score:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
rounded:
  input: "10px"
  card: "16px"
  pill: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "20px"
  s6: "24px"
  s8: "32px"
  s10: "40px"
  s12: "48px"
  s16: "64px"
  s20: "80px"
components:
  button-key:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.pill}"
    padding: "16px 32px"
    typography: "{typography.title}"
  button-key-hover:
    backgroundColor: "{colors.ink-2}"
    textColor: "{colors.on-ink}"
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-hover:
    backgroundColor: "{colors.sunk}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
    typography: "{typography.label}"
  chip-picked-lighting:
    backgroundColor: "{colors.gel-lighting}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  chip-picked-colour:
    backgroundColor: "{colors.gel-colour}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "12px 16px"
    typography: "{typography.body}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "32px"
  topbar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    height: "60px"
  error:
    backgroundColor: "{colors.danger-wash}"
    textColor: "{colors.danger}"
    rounded: "{rounded.input}"
    padding: "12px 16px"
---

# Design System: AI Image Studio Web

## Overview

**Creative North Star: "The Gel Swatchbook"**

The page is a lighting technician's swatchbook laid on a light box: a cool white ground, ink type, white cards, and eight flat, saturated gel colours that each stand for one realism layer of a photograph. Colour is never decoration here. When a gel appears, it says which layer a word, a chip, or a strip belongs to, so the visitor can see where every part of their prompt came from.

The density is calm and task-first. One builder column on the left (scene fields, look chips, finish options), one sticky white prompt card on the right with the prompt set large and a single ink Copy pill. Below it, a plain-language "Why a short prompt looks fake" section and the visitor's saved prompts. An ink bar runs across the top with the full eight-gel strip under it, the only place all eight appear together outside the realism check.

The world deliberately rejects the dark AI-tool panel with a violet glow button. It is light, flat, and literal: hierarchy comes from weight (Schibsted Grotesk at 800 against 400 to 700), ink against white, and hairline rules, not from glow, gradients, or shadow stacks. Motion is state only.

**Key Characteristics:**
- Cool white ground, ink text, white cards with one soft ambient shadow.
- Eight gels, one per realism layer, used only for that layer.
- Schibsted Grotesk only; heavy 800 headings, tight negative tracking.
- Pills for actions and choices, 10px inputs, 16px cards.
- The realism check is the signature: eight overlapping translucent gel strips multiplied into a stacked spectrum, with a large tabular score.
- Motion is colour and opacity only, 160ms, and respects reduced motion.

## Colors

A neutral cool-grey paper-and-ink base carrying eight saturated lighting gels that function as a legend, not a palette.

### Primary
- **Darkroom Ink** (`ink`): the one action colour. Body text, headings, the Copy prompt pill, the top bar and footer, the focus border on fields, and the heavy outline of a selected "Auto" or segmented option.

### Tertiary: the eight gels
Each gel belongs to exactly one realism layer and appears in three places only: a picked chip or set select for that layer, the underline wash on that layer's look phrase in the prompt, and that layer's strip, dot and swatch in the realism check and explanation. They are listed in hue order, the order used everywhere on the page.
- **Magenta Gel** (`gel-core`): photo words / subject layer.
- **Orange Gel** (`gel-camera`): camera layer.
- **Amber Gel** (`gel-lighting`): light layer. Also lends the text-selection wash and the focus outline on the ink bars.
- **Leaf Green Gel** (`gel-lens`): lens layer.
- **Teal Gel** (`gel-texture`): texture layer.
- **Blue Gel** (`gel-colour`): colour layer. Also the system focus ring (2px outline, and a 30% wash ring around focused fields).
- **Violet Gel** (`gel-composition`): framing layer.
- **Purple Gel** (`gel-grain`): grain layer.

### Neutral
- **Cool Paper** (`ground`): page background and scrollbar track.
- **White Card** (`surface`): cards, fields, chips, the How it works band, the phone dock.
- **Sunk Grey** (`sunk`): secondary button hover and skeleton bars.
- **Graphite** (`ink-2`): secondary text, intro sentence, explanatory paragraphs.
- **Slate** (`ink-3`): hints, placeholders, meta, uncovered layer names, field hover border.
- **Rule** (`rule`): field and chip borders, empty dashed strips.
- **Soft Rule** (`rule-soft`): card borders and section dividers.
- **On-Ink White / On-Ink Grey** (`on-ink`, `on-ink-2`): text on the ink bar and footer; grey for nav links at rest, white on hover.
- **Danger / Danger Wash** (`danger`, `danger-wash`): the error message only.

### Named Rules
**The One Layer, One Gel Rule.** A gel colour means its realism layer and nothing else. Never use a gel for a generic accent, a button, a badge or a heading.

**The Auto Is Not A Look Rule.** An "Auto" choice is never gel-filled. Selected Auto shows as a white chip with a heavy ink outline.

**The Ink Action Rule.** The one primary action, Copy prompt, is the ink pill. No other element is filled ink inside the builder.

## Typography

**Display Font:** Schibsted Grotesk (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Schibsted Grotesk
**Label/Mono Font:** none distinct; numbers use tabular figures (`font-variant-numeric: tabular-nums`).

**Character:** One grotesk doing everything, split by weight: 800 with tight negative tracking reads like a swatchbook cover, 400 to 700 stays plain and friendly for instructions.

### Hierarchy
- **Display** (800, clamp 2.25rem to 3.25rem, 1.05, -0.03em): the page headline only, max 18ch, balanced wrap.
- **Headline** (800, 2.25rem, 1.05): section headings ("Why a short prompt looks fake", "How to use it", "Your saved prompts").
- **Title** (700, 1.1875rem, -0.01em): group titles ("The look", "The finish"), layer names, the brand in the top bar (800).
- **Prompt** (400, 1.1875rem, 1.6): the generated prompt; the visitor's own words in 700, picked looks with a gel underline wash. Drops to 1rem on phones.
- **Body** (400, 1rem, 1.5): paragraphs, inputs. Explanatory text set at 1.1875rem in ink-2, 38 to 52ch.
- **Label** (500, 0.875rem): field labels, chips, card heading "Your prompt", nav links, meta.
- **Caption** (400, 0.8125rem): field hints, legend, look phrases under chips.
- **Score** (800, 3.5rem, 1, -0.04em, tabular): the realism score, with "/8" at 1.5rem 700 in slate. 2.75rem on phones.

### Named Rules
**The Weight Not Case Rule.** Hierarchy comes from weight and size. No all-caps labels, no eyebrows or kickers above headings.

**The Tabular Count Rule.** Every number that changes (score, word count, step numbers) uses tabular figures.

## Layout

A single centred container (1280px max) with 48px side padding, dropping to 24px under 64rem and 16px under 40rem. All spacing is the 4px scale (`s1` to `s20`).

The first viewport is a two-column stage: a builder column capped at 33rem and a fluid prompt column, 48px apart, padded 40px top and 64px bottom. The prompt card is sticky at 84px from the top (clearing the 60px top bar plus its 6px gel strip). The How it works band is full-width white with 80px vertical padding and a 26rem-plus-fluid two-column grid (64px gap); layer explanations sit in a two-column list. Saved prompts are a ruled list of full-width rows.

Under 64rem everything stacks to one column, the card stops being sticky, and a fixed white dock at the bottom carries the word count and a smaller Copy pill so the action stays in reach on phones. Under 40rem the paired fields and layer list go single-column, the strip names drop to two columns, and the GitHub link leaves the top bar.

## Elevation & Depth

Mostly flat with tonal layering: ground, white surface, and sunk grey separate the planes, and hairline rules (1.5px) do the structural work. There is one shadow, used only on the prompt card. Depth inside the realism check comes from transparency, not shadow: covered strips are 55% gel washes with `mix-blend-mode: multiply`, so overlaps deepen into new colours like stacked gels on a light box.

### Shadow Vocabulary
- **Card Ambient** (`box-shadow: 0 1px 2px rgb(21 23 28 / 0.04), 0 8px 24px -12px rgb(21 23 28 / 0.12)`): the prompt card only.
- **Focus Wash** (`box-shadow: 0 0 0 3px` blue gel at 30%): focused text fields, paired with an ink border.

### Named Rules
**The One Lift Rule.** Only the prompt card is lifted. Everything else sits flat on the ground or on a white band.

## Shapes

Three radii, each tied to a role: pills (999px) for every button, chip, select-chip and the disclosure toggle; 10px for text fields, selects and the error box; 16px for cards. Gel strips and the explanatory swatches use a softer 8px, and the legend dots 3px. Borders are 1.5px throughout: solid for fields, chips and dividers, dashed for an uncovered layer (an empty gel outline).

## Components

### Buttons
Plain, confident pills that say what they do.
- **Shape:** full pill (999px).
- **Key (Copy prompt):** ink fill, white text, 700 at 1.1875rem, 16px by 32px, with an inline copy/check icon at 18px. Shrinks to 1rem and 12px by 24px in the phone dock.
- **Hover / Focus:** key hover shifts to graphite; standard hover to sunk grey; focus is the 2px blue-gel outline at 2px offset. Disabled drops to 40% opacity.
- **Standard:** white pill with a 1.5px ink border, 700, 12px by 24px ("Try an example").
- **Quiet:** same pill with a rule-grey border and 500 weight ("Clear the form").
- **Text link button:** underlined graphite text at 0.875rem, darkens to ink on hover ("Undo").

### Chips
- **Style:** white pill, 1.5px rule border, 0.875rem, 8px by 16px.
- **State:** hover darkens the border to slate. Picked fills with the chip's layer gel (border too), ink text, 700. A select styled as a chip ("More…") fills the same way once set. Auto and segmented choices show selection as a white fill with an ink border, never a gel.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** white.
- **Shadow Strategy:** Card Ambient (see Elevation).
- **Border:** 1.5px soft rule.
- **Internal Padding:** 32px, 20px on phones.

### Inputs / Fields
- **Style:** white fill, 1.5px rule border, 10px radius, 12px by 16px padding, 1rem text; slate placeholders. Selects use a drawn two-triangle chevron in graphite.
- **Focus:** border goes ink with a 3px blue-gel wash ring; no default outline.
- **Error:** errors appear as a danger-wash box with danger text below the prompt, not on the field.

### Navigation
Ink top bar, 60px tall and sticky, brand in 800 at left, "How it works" and GitHub links in on-ink grey at 0.875rem that turn white on hover; focus outline in amber gel. A 6px eight-gel strip sits directly under the bar. The footer repeats the ink band.

### Realism Check (signature)
A score set at 3.5rem 800 in tabular figures with "/8" in slate, beside a 76px-tall spectrum of eight strips in hue order. Each strip is two-ninths wide and offset by one-ninth, so neighbours overlap. A covered layer is a borderless 55% gel wash multiplied onto its neighbour; a missing layer is an empty dashed rule outline. Under it, a four-column list of layer names with gel dots (dashed when missing), and a plain one-line note. Transitions are background and border colour at 160ms.

### Prompt Text
The prompt is rendered with provenance: the visitor's words in 700, a picked look's phrase with an inset underline wash of its gel at 38% (0.42em tall), and builder additions in plain 400. While a new prompt is computing, the old one dims to 45% opacity.

## Do's and Don'ts

### Do:
- **Do** take every colour, font, size and duration from `web/src/tokens.css`; spacing stays on the 4px scale.
- **Do** keep each gel tied to its one realism layer, in hue order (core, camera, lighting, lens, texture, colour, composition, grain) wherever the layers are listed.
- **Do** make Copy prompt the ink pill and the only ink-filled control in the builder.
- **Do** show a covered layer as a translucent multiplied gel and a missing one as a dashed empty outline.
- **Do** limit motion to colour and opacity transitions at 160ms with the `cubic-bezier(0.16, 1, 0.3, 1)` ease, and honour `prefers-reduced-motion`.
- **Do** set changing numbers in tabular figures.

### Don't:
- **Don't** build a dark AI-tool panel or a violet glow call-to-action; this world is light and flat.
- **Don't** gel-fill an Auto choice or use a gel as a generic accent.
- **Don't** use all-caps labels, eyebrows or kickers above headings.
- **Don't** add a second font family or use a literal colour or `font-family` in `styles.css`.
- **Don't** lift anything but the prompt card with a shadow.
- **Don't** animate position, scale or layout; state changes are colour and opacity only.

## Icon

`web/public/favicon.svg` is the source drawing: four gel cards (magenta, amber, teal, blue) fanned open from a white rivet on an ink rounded square, like a lighting-gel swatchbook. Every other size (favicon.ico at 16/32/48, apple-touch-icon 180, icon-192, icon-512, a maskable 512 on full ink) is rendered from it, and the same mark sits at 28px beside the name in the top bar.
