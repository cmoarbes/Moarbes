# Working rules for this repository (moarbes.com)

- The site is static. Edit the page designs in `pages/*.dc.html`; site-wide behaviour
  (links, contact links, share buttons, forms, vCards, settings such as LinkedIn addresses)
  lives in `build.js` (see `CONFIG`). Never edit `dist/` by hand: it is rebuilt.
- After any change, run `npm run build && npm run check`. The check must report 0 broken links.
- Make changes on a branch and open a pull request into `main`; merging to `main` uploads to IONOS.
- Content rules from Charbel Moarbes: no client names in biographies; headshots black and white;
  lowercase "moarbes." wordmark with the red full stop (#E4402C), DM Sans, black and white;
  write "Charbel Moarbes" without a middle initial; blanks still to fill are written [XXX].
- Keep `docs/launch-checklist.md` up to date: tick items as they are completed.
- Do not name the hosting provider or other service providers on public pages unless asked.
