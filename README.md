# Moaz Amr Mohamed: portfolio

Personal portfolio website, built with Expo and React Native Web (web output). Navy and off-white palette, hero with a black-and-white portrait that turns to colour under the cursor, services, skills, portfolio (projects and certificate), contact, loading screen and an optional ambient sound toggle.

## Run

```
npm install
npm run web        # dev server on http://localhost:8081
npm run build      # static site into dist/
```

## Edit the content

Everything you write on the page (about text, services, skills, projects, certificate, contact links) is in `content.js`. Images are in `imgs/`.

## Files

- `App.js`: the page (nav, sections, frames, styles)
- `Duo.js`: portrait with the colour-on-hover reveal
- `Background.js`, `Cursor.js`, `NavGlow.js`, `Magnet.js`, `Loader.js`, `Reveal.js`: background, cursor, nav glow, magnetic buttons, loading screen, scroll-in animation
- `AmbientAudio.js`: sound toggle; put your track at `public/audio/ambient.mp3` (see `public/audio/README.md`)
- `icons.js`: logo paths (Simple Icons, CC0)
- `public/`: page template (`index.html` with title and sharing tags), favicon, `og.png` sharing image, audio

## Before publishing

- In `public/index.html`, change the two `/og.png` image addresses to your full address (for example `https://yourdomain.com/og.png`) and add an `og:url` line, so link previews work.
- Check the licence of your music track and credit it in the footer if needed.
