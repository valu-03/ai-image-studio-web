# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, equally weighted (owner's answer, 2026-11-26):

- **Beginners** from AI communities (Skool groups such as AI Video Bootcamp, AI Automation
  Society, AI Creator School) who make AI images but are new to writing prompts.
- **Experienced creators** who already use Midjourney, Nano Banana, ChatGPT or Flux and want
  a better prompt faster.

The job: turn a short idea ("a ginger cat in a wet alley at night") into a prompt that makes
the generator return something that looks like a real photograph, then copy it.

## Product Purpose

A free, keyless prompt builder. The visitor describes a scene in three short fields, optionally
picks the light, shot size, colour grade, style and film, and copies a finished prompt to paste
into any image generator. Success: a visitor copies a prompt on their first visit without
needing to read instructions.

## Positioning

It runs the same prompt engine as the AI Image Studio desktop app. The engine checks every
prompt against the eight things a real photograph has (subject, camera, lens, light, texture,
colour, framing, grain) and fills in whatever the visitor's words left out, so the score reaches
8 of 8. The site shows that check, layer by layer.

## Operating Context

Visitors arrive from a community post, usually on a laptop, sometimes on a phone, with an image
generator open in another tab. They type, copy, switch tabs and paste. Recent prompts are kept in
the visitor's own browser only.

## Capabilities and Constraints

- One page (owner's choice, 2026-11-26): the builder at the top of the home page, with a short
  plain explanation below it. `/studio/` stays reachable for old links.
- No image generation, no API keys, no accounts, nothing stored on the server.
- Hosted on Vercel: static pages plus one Python function for `/api/*`.
- Every explanation is written plainly (Feynman style: a newcomer understands it the first
  time), with the humanizer pass applied.

## Brand Commitments

None kept from the old site (owner: "start fresh"). The product name AI Image Studio is the
product's real name and stays as plain text.

## Evidence on Hand

- The builder itself and its real output (prompt text, realism score).
- The desktop app's source: https://github.com/valu-03/ai-image-studio
- Absent, must not be invented: user counts, testimonials, logos, example images generated from
  these prompts.

## Product Principles

1. The prompt is the product: nothing on the page may make the prompt worse.
2. Usable in the first ten seconds: one field to type in, one button to copy.
3. Explain like to a friend: plain words, a concrete example, no jargon left undefined.
4. Show the check, don't claim it: the realism layers are visible, not promised.
