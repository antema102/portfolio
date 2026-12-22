# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Single-page portfolio, published at https://antema102.github.io/portfolio/. Plain HTML, CSS and JavaScript with no framework or dependency. All visible text, CSS classes, JS identifiers and comments are in French; keep it that way.

The content comes from the CV served at `Cv/cv_antema.pdf`. The positioning is data scraper and Python developer first, web and mobile second. Don't add a skill or claim the CV or a listed project doesn't support.

## Commands

There is no package manager, build step, linter or test suite. Serve the repo root and open the page:

```
python -m http.server 8000
```

Fonts come from Google Fonts. EmailJS is loaded from a CDN only when someone focuses the contact form.

## Architecture

The site is `index.html`, `css/style.css`, `js/main.js` and the images it references.

**The extractor in the hero scrapes the page itself.** `main.js` runs the visitor's CSS selector on `#contenu` and turns each match into a table row, reading the `data-champ` attributes inside it. The four preset buttons target `.poste`, `.projet`, `.competence` and `.diplome`. So the HTML is the only data source, and markup changes affect the demo:

- A new job, project, skill group or degree needs the same class and the same `data-champ` names as its neighbours to show up in the table and exports.
- "Nettoyer" splits `période` into `début`/`fin` (it expects `MM/YYYY – MM/YYYY`, `MM/YYYY – actuel` or years) and turns the comma-separated fields in `CHAMPS_LISTE` into arrays. A comma inside an item would split it.
- Column order is set by `ORDRE`. The first column is the button that scrolls to the source element and draws the inspection overlay.

**Visual system:** the palette is the box-model overlay of browser devtools (`--marge` orange, `--bordure` yellow, `--padding` green, `--contenu` blue) plus a navy ink. The hero frames, the method steps and the overlay use the colours in that order. Colours are CSS variables; the dark theme redefines them under `.sombre`.

**Theme:** dark is the default. An inline script in `<head>` adds `sombre` to `<html>` before first paint unless `localStorage.darkMode === 'disabled'`.

**Contact form:** EmailJS, no backend. IDs are in the `EMAILJS` constant in `main.js`. It sends the admin email, then a confirmation to the visitor; a failed confirmation still counts as sent. The templates read the inputs' `name` attributes (`from_name`, `reply_to`, `subject`, `message`), so don't rename them. Submitting the form sends real emails: stub `window.emailjs` when testing.

## Content notes

- Check project screenshots for real people's names, emails and phone numbers before adding them. Two Ilo screenshots were removed for that reason.
- `img/apercu.png` (1200×630) is the social sharing image, a screenshot of the hero. Regenerate it if the hero changes.
