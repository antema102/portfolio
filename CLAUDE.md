# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Single-page portfolio, published with GitHub Pages at https://antema102.github.io/portfolio/ from `main`. Plain HTML, CSS and JavaScript with no build step or dependency. All visible text is in French; keep it that way.

The content follows the CV at `cv/CV-Antema-Andriamihaja.pdf`: full-stack developer, React / React Native first, Node.js on the server, Python for automation and scraping. Don't add a skill or claim the CV doesn't support.

## Commands

There is no package manager, linter or test suite. Serve the repo root and open the page:

```
python -m http.server 8000
```

## Architecture

The site is `index.html`, `css/style.css`, `js/main.js`, the variable font in `fonts/` (Instrument, loaded with `@font-face`) and the WebP screenshots in `img/`.

- **Styles:** colours, radius and page width are CSS variables in `:root` at the top of `style.css`. There is a single dark theme. Breakpoints are 1000px and 680px.
- **Screenshots:** each `.zoom` button carries the full-size image in `data-full`; `main.js` opens it in the `<dialog class="viewer">`.
- **Hero collage:** the `.shot` elements move with the pointer according to their `data-depth`, only with a fine pointer and without reduced motion.
- **Mobile menu:** below 680px, `.burger` toggles the `open` class on `.nav`.

**Contact form:** EmailJS, no backend. The library is loaded from a CDN in `index.html`; the public key, service and template IDs are in `main.js`. It sends the admin email, then a copy to the visitor. The templates read the inputs' `name` attributes (`from_name`, `reply_to`, `subject`, `message`), so don't rename them. Submitting the form sends real emails: stub `window.emailjs` when testing.

## Content notes

- Check project screenshots for real people's names, emails and phone numbers before adding them.
- Keep screenshots as WebP; the current ones are 30 to 140 KB.
