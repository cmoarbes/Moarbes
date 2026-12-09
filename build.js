// Builds the static Moarbes LLP website from the canvas pages.
const fs = require('fs');
const path = require('path');
const M = require('./src/site.js');

const SRC = path.join(__dirname, 'pages') + '/';
const OUT = path.join(__dirname, 'dist') + '/';
const DOMAIN = 'https://moarbes.com/';

const PAGES = [
  ['Option4-Home', 'index.html', 'Moarbes LLP · Attorneys at law since 1946', 'Moarbes LLP, attorneys at law since 1946. One firm to set up, negotiate and resolve: companies, transactions, arbitration and litigation, from Washington, D.C., Paris and Beirut.'],
  ['Option4-Home-Globe', 'index-globe.html', 'Moarbes LLP · Attorneys at law since 1946', 'Moarbes LLP, attorneys at law since 1946, in Washington, D.C., Paris and Beirut.', { noindex: true }],
  ['Desk', 'western-balkans-desk.html', 'Western Balkans Desk · Moarbes LLP', 'US legal advice in Bosnian, Croatian and Serbian for companies from Serbia, Croatia, Bosnia and Herzegovina, Montenegro and Slovenia entering the American market.'],
  ['Professionals', 'professionals.html', 'Our people · Moarbes LLP', 'The lawyers of Moarbes LLP in Washington, D.C., Paris and Beirut.'],
  ['Bio-Moarbes', 'charbel-moarbes.html', 'Charbel Moarbes · Moarbes LLP', 'Charbel Moarbes, Managing Partner of Moarbes LLP: counsel and arbitrator in international arbitration and complex corporate disputes. New York, Paris and Beirut bars.'],
  ['Bio-Lazic', 'djurdja-lazic.html', 'Djurdja Lazić · Moarbes LLP', 'Djurdja Lazić, Partner at Moarbes LLP in Washington, D.C.: international arbitration, mediation and the Western Balkans Desk.'],
  ['Profile', 'rick-graf.html', 'Rick Graf · Moarbes LLP', 'Rick Graf, head of private equity and venture capital at Moarbes LLP in Washington, D.C.'],
  ['Bio-Mason', 'geoffrey-mason.html', 'Geoffrey Mason · Moarbes LLP', 'Geoffrey Mason, U.S. Managing Partner of Moarbes LLP and head of the IP, FinTech and Life Sciences practices.'],
  ['Bio-McClain', 'alexander-mcclain.html', 'Alexander McClain · Moarbes LLP', 'Alexander McClain, Partner and head of Global Project Finance at Moarbes LLP in Washington, D.C.'],
  ['Bio-Krygier', 'scott-krygier.html', 'Scott Krygier · Moarbes LLP', 'Scott Krygier, Of Counsel at Moarbes LLP: FDA strategy and compliance for pharmaceutical, device and biotech companies.'],
  ['Bio-Mouawad', 'caline-mouawad.html', 'Caline Mouawad · Moarbes LLP', 'Caline Mouawad, Senior Partner and head of the corporate practice at Moarbes LLP in Beirut.'],
  ['Bio-CarolineMoarbes', 'caroline-moarbes.html', 'Caroline Moarbes · Moarbes LLP', 'Caroline Moarbes, Partner at Moarbes LLP in Beirut: banking, finance and litigation.'],
  ['Bio-ElAchkar', 'marc-el-achkar.html', 'Marc El Achkar · Moarbes LLP', 'Marc El Achkar, Associate at Moarbes LLP in Beirut: arbitration, M&A, venture capital and regulatory matters.'],
  ['Practice-Arbitration', 'international-arbitration.html', 'International arbitration · Moarbes LLP', 'International arbitration counsel and arbitrators for companies, investors and States: ICC, ICSID, LCIA, UNCITRAL, AAA and regional centres. Washington, D.C., Paris and Beirut.'],
  ['Briefing', 'briefing.html', 'Briefing · Moarbes LLP', 'Short notes from the lawyers of Moarbes LLP on arbitration, investment and cross-border business.'],
  ['Analysis-Sanctions', 'briefing-sanctions-award-assignment.html', 'The $14 million awards assigned for $20,000: a sanctions workaround? · Moarbes LLP', 'A U.S. court enforces three arbitral awards assigned by a Russian state-owned company weeks before sanctions. What it says about the public policy exception.'],
  ['Analysis-LawFirms', 'briefing-lebanon-law-firms.html', 'Lebanon’s lawyers can now form true law firms · Moarbes LLP', 'The Beirut Bar Association’s reform of civil professional companies of lawyers, and why it matters.'],
  ['Article', 'news-rick-graf-joins-moarbes.html', 'Rick Graf joins Moarbes · Moarbes LLP', 'Rick Graf joins Moarbes LLP as head of the venture capital and private equity practice.'],
  ['Activity', 'activity.html', 'Activity · Moarbes LLP', 'Talks, webinars, analysis and news from the lawyers of Moarbes LLP.'],
  ['Legal', 'legal.html', 'Legal notice, privacy and attorney advertising · Moarbes LLP', 'Legal notice, privacy and cookies, and attorney advertising information for moarbes.com.'],
];
const LINKMAP = Object.fromEntries(PAGES.map((p) => [p[0] + '.dc.html', p[1]]));

const PHOTOS = {
  '6536c2172dbecfd6b4e471081085b342': 'charbel-moarbes', '69302d2ca98cf24ffddfe579be82c3c4': 'djurdja-lazic',
  'f909b650be01daf2014b56c1e72e7c72': 'rick-graf', '50f488e4e39c5cbfa62c9f4fc2502ddb': 'caroline-moarbes',
  '31ce447ca208d3e762efdc1f964d9571': 'alexander-mcclain', 'cf732fbe6d7a96a8322fb8c4b05ac68f': 'caline-mouawad',
  'ecf7b7e177634a35ff49339d26f97188': 'scott-krygier', '3f6d27209db41b34a20c2bbd71985ad8': 'geoffrey-mason',
  'd26ffab825c552d698d324680fc9b93f': 'marc-el-achkar',
};

function fixLinks(s) {
  s = s.replace(/([A-Za-z0-9-]+\.dc\.html)/g, (m) => {
    if (!LINKMAP[m]) throw new Error('No page for link ' + m);
    return LINKMAP[m];
  });
  s = s.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => {
    if (!PHOTOS[id]) throw new Error('No photo for ' + id);
    return 'assets/img/' + PHOTOS[id] + '.jpg';
  });
  return s;
}

// ---- Settings to complete before launch -------------------------------------------
const CONFIG = {
  firmLinkedIn: '',            // firm LinkedIn page URL; the footer link is hidden while empty
  linkedIn: {                  // personal LinkedIn pages; the button is hidden for anyone not listed
    'charbel-moarbes.html': 'https://www.linkedin.com/in/arbitration/',
    'djurdja-lazic.html': 'https://www.linkedin.com/in/djurdjalazic/',
  },
};
const OFFICES = {
  'Washington, D.C.': { street: '1717 K St NW, Suite 954', city: 'Washington', region: 'DC', zip: '20006', country: 'United States' },
  'Paris': { street: '18 rue de Tilsitt', city: 'Paris', region: '', zip: '75017', country: 'France' },
  'Beirut': { street: 'Aramouni Street, Tager Bldg., 2nd Floor, Achrafieh', city: 'Beirut', region: '', zip: '', country: 'Lebanon' },
};

function pageFixes(s, out, title) {
  const url = DOMAIN + (out === 'index.html' ? '' : out.replace(/\.html$/, ''));
  const isBio = /^(charbel-moarbes|djurdja-lazic|rick-graf|geoffrey-mason|alexander-mcclain|scott-krygier|caline-mouawad|caroline-moarbes|marc-el-achkar)\.html$/.test(out);
  // Footer links to the legal page sections
  if (out !== 'legal.html') s = s.replace(/href="#(notice|privacy|advertising)"/g, 'href="legal.html#$1"');
  // Firm section anchor on the homepage
  s = s.replace('<section aria-label="Our firm" style="background: #FFFFFF">', '<section id="firm" aria-label="Our firm" style="background: #FFFFFF">');
  // "Our history" button: no history page yet
  s = s.replace(/\n?<a href="#top"[^>]*>Our history<\/a>/, '');
  // Footer LinkedIn (firm)
  s = s.replace(/<a href="#top" style="color: rgba\(255, 255, 255, 0\.6\)">LinkedIn<\/a>/g, CONFIG.firmLinkedIn ? `<a href="${CONFIG.firmLinkedIn}" rel="noopener" style="color: rgba(255, 255, 255, 0.6)">LinkedIn</a>` : '');
  if (isBio) {
    const slug = out.replace('.html', '');
    s = s.replace(/<a href="#top"([^>]*)>vCard<\/a>/, `<a href="vcard/${slug}.vcf" download$1>vCard</a>`);
    const li = CONFIG.linkedIn[out];
    s = s.replace(/\n?<a href="#top"([^>]*)>LinkedIn<\/a>/, li ? `\n<a href="${li}" rel="noopener"$1>LinkedIn</a>` : '');
  }
  // Sign-up forms: send to subscribe.php (see README)
  s = s.replace(/<form style=/g, '<form action="subscribe.php" method="post" style=');
  s = s.replace(/<input id="([a-z0-9-]+)" type="email"/g, '<input id="$1" name="email" type="email" required autocomplete="email"');
  s = s.replace(/(<form action="subscribe\.php"[^>]*>)/g, '$1\n<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position: absolute; left: -9999px; width: 1px; height: 1px">');
  s = s.replace(/<button type="button"([^>]*>(?:Sign up|Subscribe)<\/button>)/g, '<button type="submit"$1');
  // Phone numbers and emails on biographies become tap-to-call / tap-to-email links
  s = s.replace(/(<span style="display: flex; flex-wrap: wrap; gap: 6px 24px; font-size: 15px; color: #4A4A4A">)((?:<span>[^<]*<\/span>)+)/, (m, open, inner) =>
    open + inner.replace(/<span>([^<]*)<\/span>/g, (mm, c) => {
      if (c.includes('[')) return mm;
      if (c.includes('@')) return `<span><a href="mailto:${c}" style="color: inherit">${c}</a></span>`;
      return `<span><a href="tel:${c.replace(/[^+0-9]/g, '')}" style="color: inherit">${c}</a></span>`;
    }));
  // Article: related practices and contact button
  s = s.replace(/<a href="#top"(\s+style="padding: 14px 0; border-bottom[^>]*)>/g, '<a href="index.html#needs"$1>');
  s = s.replace(/<a href="#top"([^>]*)>Speak with our team<\/a>/g, '<a href="index.html#contact"$1>Speak with our team</a>');
  // Share buttons
  const enc = encodeURIComponent;
  s = s.replace(/<a href="#top"([^>]*aria-label="Share on LinkedIn")/g, `<a href="https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}" target="_blank" rel="noopener"$1`);
  s = s.replace(/<a href="#top"([^>]*aria-label="Share by email")/g, `<a href="mailto:?subject=${enc(title)}&amp;body=${enc(url)}"$1`);
  s = s.replace(/<a href="#top"([^>]*aria-label="Copy link")/g, `<a href="${url}" data-copy-link$1`);
  return s;
}
// Menu entries that have their own practice page; the others lead to "What we do" on the homepage.
const PRACTICE_LINKS = { 'International arbitration': 'international-arbitration.html' };

function scriptFixes(s) {
  // Footer firm links: firm section on the homepage, offices to the addresses in the footer
  s = s.replace(/const firmLinks = \['Our firm', 'History since 1946', 'Beirut', 'Paris', 'Washington, D\.C\.'\]\.map\(\(l\) => \(\{ label: l, href: '[^']*' \}\)\);/,
    "const firmLinks = [['Our firm', 'index.html#firm'], ['History since 1946', 'index.html#firm'], ['Beirut', '#contact'], ['Paris', '#contact'], ['Washington, D.C.', '#contact']].map(([l, h]) => ({ label: l, href: h }));");
  // Menu entries with their own practice page
  return s.replace(/\.map\(\(l\) => \(\{ label: l, href: ('[^']*') \}\)\)/g, (m, h) => `.map((l) => ({ label: l, href: (${JSON.stringify(PRACTICE_LINKS)})[l] || ${h} }))`);
}

// Links between pages use the clean addresses the server provides (/charbel-moarbes, not /charbel-moarbes.html).
function cleanUrls(s) {
  for (const [, file] of PAGES) {
    const slug = file === 'index.html' ? './' : file.replace(/\.html$/, '');
    s = s.split('"' + file).join('"' + slug).split("'" + file).join("'" + slug);
  }
  return s.replace(/(["'])\.\/#/g, '$1./#');
}

function cleanTemplate(s) {
  // Language switcher (header and mobile menu variants): French and Arabic versions do not exist yet.
  s = s.replace(/<span class="nv-d" style="display: flex; gap: 14px; margin-right: 8px; font-size: 13px; font-weight: 600"><a href="#top" aria-current="true">EN<\/a>.*?<\/span>/g, '');
  s = s.replace(/<div style="display: flex; gap: 20px; padding: 16px 0 0 0; border-top: 1px solid #EAEAEA; font-size: 15px; font-weight: 600"><a href="#top" aria-current="true">EN<\/a>.*?<\/div>/g, '');
  // Language switcher: French and Arabic versions do not exist yet.
  s = s.replace(/<span class="d-only" style="display: flex; gap: 14px; margin-right: 8px; font-size: 13px; font-weight: 600">.*?<\/span>/s, '');
  // Search button: the site has no search.
  s = s.replace(/<button aria-label="Search"[\s\S]*?<\/button>\n?/, '');
  return s;
}

function between(s, a, b, from = 0) {
  const i = s.indexOf(a, from); if (i < 0) return null;
  const j = s.indexOf(b, i + a.length); if (j < 0) return null;
  return s.slice(i + a.length, j);
}

function isBioPage(out) { return /^(charbel-moarbes|djurdja-lazic|rick-graf|geoffrey-mason|alexander-mcclain|scott-krygier|caline-mouawad|caroline-moarbes|marc-el-achkar)\.html$/.test(out); }
function writeVcard(out, body) {
  const dec = (x) => x.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').trim();
  const name = dec(/<h1[^>]*>(.*?)<span/.exec(body)[1]);
  const role = dec(/<span style="font-size: 15px; font-weight: 600; color: #6B6B6B">([^<]*)<\/span>/.exec(body)[1]);
  const [title, where] = role.split(' · ');
  const contacts = [...(/<span style="display: flex; flex-wrap: wrap; gap: 6px 24px; font-size: 15px; color: #4A4A4A">((?:<span>.*?<\/span>)+)<\/span>/.exec(body)[1]).matchAll(/<span>(.*?)<\/span>/g)].map((m) => dec(m[1]));
  const parts = name.split(' '); const last = parts.slice(1).join(' '), first = parts[0];
  const esc = (x) => x.replace(/([,;\\])/g, '\\$1');
  const L = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(last)};${esc(first)};;;`, `FN:${esc(name)}`, 'ORG:Moarbes LLP', `TITLE:${esc(title)}`];
  contacts.forEach((c) => {
    if (c.includes('@')) { if (!c.includes('[')) L.push(`EMAIL;TYPE=INTERNET,WORK:${c}`); }
    else L.push(`TEL;TYPE=${c.startsWith('+33 6') ? 'CELL' : 'WORK,VOICE'}:${c}`);
  });
  Object.entries(OFFICES).forEach(([k, o]) => { if ((where || '').includes(k)) L.push(`ADR;TYPE=WORK:;;${esc(o.street)};${o.city};${o.region};${o.zip};${o.country}`); });
  L.push(`URL:${DOMAIN}${out.replace('.html', '')}`, 'END:VCARD');
  fs.mkdirSync(OUT + 'vcard', { recursive: true });
  fs.writeFileSync(OUT + 'vcard/' + out.replace('.html', '.vcf'), L.join('\r\n') + '\r\n');
}

const report = { deadLinks: {}, placeholders: {} };

function buildPage([src, out, title, desc, opt = {}]) {
  const raw = fs.readFileSync(SRC + src + '.dc.html', 'utf8');
  let helmet = between(raw, '<helmet>', '</helmet>') || '';
  const xdc = between(raw, '<x-dc>', '</x-dc>');
  let tpl = xdc.slice(xdc.indexOf('</helmet>') + '</helmet>'.length);
  const scriptTag = /<script type="text\/x-dc" data-dc-script data-props='([^']*)'>([\s\S]*?)<\/script>/.exec(raw);
  const propsDef = JSON.parse(scriptTag[1]);
  const props = {};
  for (const [k, v] of Object.entries(propsDef)) if (k[0] !== '$' && v && 'default' in v) props[k] = v.default;
  let script = cleanUrls(scriptFixes(fixLinks(scriptTag[2])));
  helmet = helmet.replace(/<link rel="preconnect"[^>]*>\n?/g, '').replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/g, '');
  tpl = cleanUrls(pageFixes(fixLinks(cleanTemplate(tpl)), out, title));

  const Component = new Function('DCLogic', script + '\nreturn Component;')(M.DCLogic);
  const inst = new Component(props);
  const body = M.render(M.parse(tpl), inst.renderVals());

  // audit
  const dead = [...body.matchAll(/<a\b[^>]*href="(#top|#)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (dead.length) report.deadLinks[out] = dead;
  const ph = [...new Set([...body.replace(/<[^>]+>/g, ' ').matchAll(/\[[^\]\n]{1,90}\]/g)].map((m) => m[0]))];
  if (ph.length) report.placeholders[out] = ph;

  if (isBioPage(out)) writeVcard(out, body);

  const jsonTpl = JSON.stringify(tpl).replace(/</g, '\\u003c');
  const img = (body.match(/src="(assets\/img\/[^"]+)"/) || [])[1];
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc.replace(/"/g, '&quot;')}">
${opt.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${DOMAIN}${out === 'index.html' ? '' : out.replace(/\.html$/, '')}">`}
<meta property="og:site_name" content="Moarbes LLP">
<meta property="og:title" content="${title.replace(/"/g, '&quot;')}">
<meta property="og:description" content="${desc.replace(/"/g, '&quot;')}">
<meta property="og:type" content="website">
<meta property="og:image" content="${DOMAIN}${img || 'assets/img/share.png'}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="stylesheet" href="assets/fonts.css">
${helmet.trim()}
</head>
<body>
<div id="dc-root">${body}</div>
<script type="application/json" id="dc-tpl">${jsonTpl}</script>
<script src="assets/site.js"></script>
<script>
${script}
Moarbes.mount(Component, ${JSON.stringify(props)});
</script>
</body>
</html>
`;
  fs.writeFileSync(OUT + out, html);
  return out;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT + 'assets/img', { recursive: true });
const built = PAGES.map(buildPage);
fs.copyFileSync(__dirname + '/src/site.js', OUT + 'assets/site.js');
fs.cpSync(__dirname + '/static', OUT, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(OUT + 'sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  PAGES.filter((p) => !(p[4] && p[4].noindex)).map((p) => `<url><loc>${DOMAIN}${p[1] === 'index.html' ? '' : p[1].replace(/\.html$/, '')}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(__dirname + '/report.json', JSON.stringify(report, null, 1));
console.log('built', built.length, 'pages');
