// Renders the CV PDFs in public/ from cv/content.js. See the README for setup.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const cvs = require('./content');

const root = path.join(__dirname, '..');
const pkg = (p) => path.join(root, 'node_modules', p);
const css = (p) => `<link rel="stylesheet" href="${pathToFileURL(pkg(p))}">`;
const icon = (name) => {
  const set = name === 'linkedin' ? 'brands' : 'solid';
  const svg = fs.readFileSync(pkg(`@fortawesome/fontawesome-free/svgs/${set}/${name}.svg`), 'utf8');
  return `<i aria-hidden="true">${svg}</i>`;
};
const list = (rows) =>
  `<ul class="side">${rows.map(([i, text, href]) => `<li>${icon(i)}<span>${href ? `<a href="${href}">${text}</a>` : text}</span></li>`).join('')}</ul>`;

const item = (x) => `<article><h3>${x.title}</h3>
${x.where ? `<p class="where">${x.where}</p>` : ''}${x.when ? `<p class="when">${x.when}</p>` : ''}${x.note ? `<p class="when">${x.note}</p>` : ''}
${x.bullets ? `<ul>${x.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>` : ''}</article>`;

const html = (cv) => `<!doctype html><html lang="${cv.lang}"><head><meta charset="utf-8"><title>${cv.name} - CV</title>
${[400, 500, 700].map((w) => css(`@fontsource/montserrat/${w}.css`)).join('')}
${cv.lang === 'zh-CN' ? [400, 700, 900].map((w) => css(`@fontsource/noto-sans-sc/${w}.css`)).join('') : ''}
<style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { width: 210mm; height: 297mm; display: grid; grid-template-columns: 70mm 1fr; font: 8.4pt/1.32 Montserrat, 'Noto Sans SC', sans-serif; color: #032b43; background: #f5f3e4; -webkit-print-color-adjust: exact }
a { color: inherit; text-decoration: none }
aside { background: #00517d; color: #f5f3e4; padding: 6mm 5mm }
h1 { font-size: 23pt; line-height: 1; font-weight: 700; margin-bottom: 3mm }
aside h2 { font-size: 10.5pt; font-weight: 400; margin: 4mm 0 2.5mm }
aside ul + h2 { border-top: .3mm solid #f5f3e4; padding-top: 2.5mm }
.side { list-style: none }
.side li { display: flex; gap: 3mm; padding: .5mm 0 .5mm 1.5mm }
.side i { flex: 0 0 4.5mm; text-align: center }
.side svg { height: 3.1mm; max-width: 4.5mm; fill: currentColor; vertical-align: -.4mm }
main { padding: 5mm 7mm 0 5mm; display: flex; flex-direction: column; gap: 2.6mm }
main h2 { font-size: 11.5pt; font-weight: 400; display: flex; align-items: center; gap: 2mm; margin-bottom: 1.4mm }
main h2::after { content: ''; flex: 1; border-top: .3mm solid }
article + article { margin-top: 1.9mm }
h3 { font-size: 9.6pt; font-weight: 700 }
.where { font-weight: 500 }
.when { font-size: 7.4pt; color: #47616f }
main ul { padding-left: 3.4mm; margin-top: .6mm }
main li { margin-top: .5mm }
</style></head><body>
<aside><h1>${cv.name}</h1><p>${cv.role}</p><p>${cv.place}</p>
<h2>${cv.headings.contact}</h2>${list(cv.contact)}
<h2>${cv.headings.skills}</h2>${list(cv.skills)}
<h2>${cv.headings.languages}</h2>${list(cv.languages.map((l) => ['language', l]))}
<h2>${cv.headings.interests}</h2>${list(cv.interests)}</aside>
<main>${cv.sections.map((s) => `<section><h2>${s.title}</h2>${s.text ? `<p>${s.text}</p>` : s.items.map(item).join('')}</section>`).join('')}</main>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const tmp = path.join(__dirname, '.tmp.html');
  try {
    for (const cv of Object.values(cvs)) {
      const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
      fs.writeFileSync(tmp, html(cv));
      await page.goto(pathToFileURL(tmp).href);
      await page.evaluate(() => document.fonts.ready);
      const spare = await page.evaluate(() => document.body.getBoundingClientRect().bottom - document.querySelector('main').lastElementChild.getBoundingClientRect().bottom);
      if (spare < 12) throw new Error(`${cv.file} does not fit on one page (${Math.round(spare)}px left)`);
      await page.pdf({ path: path.join(root, 'public', cv.file), preferCSSPageSize: true, printBackground: true });
      console.log(cv.file, `${Math.round(spare)}px spare`);
      await page.close();
    }
  } finally {
    fs.rmSync(tmp, { force: true });
    await browser.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
