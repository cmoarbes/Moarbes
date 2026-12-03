# moarbes.com — Moarbes LLP website

The website of Moarbes LLP (Washington, D.C. · Paris · Beirut), built as plain HTML pages
and uploaded to the IONOS webspace automatically. Same way of working as arbitration.org:
changes are made here, and the site updates itself.

```
pages/                 the page designs (one file per page, from the design canvas)
src/site.js            small script that runs menus, filters and expandable sections
static/                files copied as they are: fonts, photos, icons, .htaccess, 404, subscribe.php
build.js               turns pages/ into the finished site in dist/ (titles, links, vCards, sitemap)
tools/check.py         checks every link, anchor and image in dist/
ops/deploy-upload.sh   uploads dist/ to IONOS over SFTP, changed files only
.github/workflows/
├── deploy.yml         on every change to main: build, check links, upload to IONOS
└── check.yml          on every pull request: build, check links, attach the built site
docs/launch-checklist.md   what is still missing before moarbes.com is switched over
```

## Working on the site

1. Ask Claude for the change (or edit `pages/` yourself). Changes go through a pull request.
2. The pull request is checked automatically: the site is built and every link tested.
3. Merge it into `main`: the *Build and deploy to IONOS* workflow uploads the changed files.

Build locally: `npm run build && npm run check` (Node 18+ and Python 3, no other dependencies).

## Where it is published

The workflow uploads into the folder named in the `SITE_PATH` secret. That folder is the
**new site's own folder** (for example `/moarbes-2026`), never the folder of the current
Drupal site; the upload script stops if it finds Drupal or PHP files there.

- Before launch, the folder is reached only through a preview subdomain
  (for example `preview.moarbes.com`). `.htaccess` tells search engines not to index any
  address other than moarbes.com itself.
- **Launch** = in IONOS, *Domains & SSL*, point moarbes.com and www.moarbes.com to that folder.
  No code change is needed. To undo, point them back to the old folder.

## Secrets (Settings → Secrets and variables → Actions)

| Secret | Value |
|---|---|
| `SFTP_HOST` | the IONOS SFTP server for the moarbes.com contract (IONOS → Hosting → SFTP & SSH) |
| `SFTP_USER` | the SFTP user name |
| `SFTP_PASSWORD` | its password |
| `SITE_PATH` | the new site's folder, for example `/moarbes-2026` |

Until these are set, the workflow builds and checks the site but uploads nothing.
Each run also keeps the built site as a downloadable file (Actions → the run → Artifacts).

## Good to know

- Nothing on the server is ever deleted by the upload. If a page is removed here,
  delete it on the server too (or ask Claude).
- Old moarbes.com addresses (`/professionals/charbel-moarbes`, `/news/...`, practice pages)
  are redirected to the new pages by `static/.htaccess`.
- Fonts are self-hosted; the site sets no cookies and has no analytics, so it needs no cookie banner.
- The Briefing sign-up (`static/subscribe.php`) emails new addresses to DC@moarbes.com.
  It needs PHP on the IONOS plan and a mailbox `website@moarbes.com` (or change the address in the file).
