# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Single-page portfolio, published with GitHub Pages at https://antema102.github.io/portfolio/ from `main`. Plain HTML, CSS and JavaScript with no build step or dependency, plus one Vercel function for the AI assistant. French is the default language; `en/index.html` is the English copy. When the content of `index.html` changes, change `en/index.html` the same way.

The content follows the CV at `cv/CV-Antema-Andriamihaja.pdf`: full-stack developer, React / React Native first, Node.js on the server, Python for automation and scraping. Don't add a skill or claim the CV doesn't support.

## Commands

There is no build step, linter or test suite; `package.json` only exists for the Vercel function. Serve the repo root and open the page:

```
python -m http.server 8000
```

## Architecture

The site is `index.html`, `css/style.css`, `js/main.js`, the variable font in `fonts/` (Instrument, loaded with `@font-face`) and the WebP screenshots in `img/`.

- **Styles:** colours, radius and page width are CSS variables in `:root` at the top of `style.css`. There is a single dark theme. Breakpoints are 1000px and 680px, plus 359px to keep the nav bar on one line on the narrowest phones.
- **Screenshots:** each `.zoom` button carries the full-size image in `data-full`; `main.js` opens it in the `<dialog class="viewer">`.
- **Hero collage:** the `.shot` elements move with the pointer according to their `data-depth`, only with a fine pointer and without reduced motion.
- **Mobile menu:** below 680px, `.burger` toggles the `open` class on `.nav`.
- **Languages:** `en/index.html` reuses the same CSS, JS, images, fonts and CV through `../` paths, and keeps the French section ids. The `.lang` switcher in the nav links the two pages, and both pages carry the same `hreflang` links. `main.js` picks its messages from `<html lang>`. There is only a French CV, so the English page labels it "(French)".

**AI assistant:** the "Poser une question" chat widget at the bottom right. The page stays static on GitHub Pages; the widget posts the conversation to a Vercel serverless function, `api/chat.js`, which calls the Gemini API. The function's URL is in `<meta name="chat-api">` in `index.html`; without that tag the widget stays hidden.

- The function reads `GEMINI_API_KEY` (required), and optionally `GEMINI_MODEL`, `GEMINI_FALLBACKS` and `ALLOWED_ORIGINS`, from the Vercel project's environment variables. Never put the key in the front end.
- Requests are refused from origins outside `ALLOWED_ORIGINS` and limited per IP. The limit lives in memory, so it resets whenever Vercel starts a new instance.
- Everything the assistant knows about Antema is in `SYSTEM_PROMPT` in `api/chat.js`. It repeats the CV: when the CV or the page content changes, update it too.
- To test the widget locally, stub `window.fetch`: `localhost:8000` is not an allowed origin, and real calls use the Gemini quota.

**Contact form:** EmailJS, no backend. The library is loaded from a CDN in `index.html`; the public key, service and template IDs are in `main.js`. It sends the admin email, then a copy to the visitor. The templates read the inputs' `name` attributes (`from_name`, `reply_to`, `subject`, `message`), so don't rename them. Submitting the form sends real emails: stub `window.emailjs` when testing.

## Content notes

- Check project screenshots for real people's names, emails and phone numbers before adding them.
- Keep screenshots as WebP; the current ones are 30 to 140 KB.
- **SEO:** both pages carry Open Graph tags and a JSON-LD `Person` block in `<head>`, in their own language, and `sitemap.xml` lists both pages. When the job title, links or skills change, update them too, and the sitemap's `lastmod`. A `robots.txt` here would be ignored: crawlers only read it at the domain root.
- **Link previews:** `og:image` points to `img/apercu-fr.jpg` and `img/apercu-en.jpg`, 1200×630 images with the name, job title and main skills. They are JPG, not WebP, because some apps don't show WebP previews. Regenerate them when the job title or skills change.
- **Search Console:** keep the `google-site-verification` meta tag in `index.html`; removing it can unverify the property.
