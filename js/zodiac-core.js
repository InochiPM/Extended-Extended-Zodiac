/* The Extended Extended Zodiac: shared glyph drawing and chart logic.
   Used by the website (js/app.js) and by the editor (_editor/editor.html). */
(function () {
const GLYPHS={
aries:'M22 42C18 18 46 14 50 40C54 14 82 18 78 42M50 40V86',
taurus:'M30 62a20 20 0 1 0 40 0a20 20 0 1 0-40 0M18 18C26 42 74 42 82 18',
gemini:'M24 18Q50 30 76 18M24 82Q50 70 76 82M38 25V75M62 25V75',
cancer:'M22 38a10 10 0 1 0 20 0a10 10 0 1 0-20 0M22 38C22 18 66 12 82 30M58 62a10 10 0 1 0 20 0a10 10 0 1 0-20 0M78 62C78 82 34 88 18 70',
leo:'M20 62a12 12 0 1 0 24 0a12 12 0 1 0-24 0M42 56C32 34 38 14 58 14C76 14 80 34 68 52C60 66 62 84 78 84',
virgo:'M16 30V76M16 36C16 22 34 22 34 36V76M34 36C34 22 52 22 52 36V72C52 86 72 86 78 70C82 56 66 50 58 60L46 84',
libra:'M16 80H84M16 64H36C28 50 30 30 50 30C70 30 72 50 64 64H84',
scorpio:'M14 30V74M14 36C14 22 32 22 32 36V74M32 36C32 22 50 22 50 36V72C50 80 56 82 64 82H84M76 74L84 82L76 90',
sagittarius:'M20 80L80 20M52 20H80V48M32 48L52 68',
capricorn:'M16 26L28 70L40 26C46 50 50 70 60 76C72 84 84 74 80 62C76 50 62 52 60 64C58 76 50 86 40 88',
aquarius:'M14 42L28 30L42 42L56 30L70 42L86 30M14 70L28 58L42 70L56 58L70 70L86 58',
pisces:'M22 16C42 36 42 64 22 84M78 16C58 36 58 64 78 84M24 50H76',
orb:'M22 50a28 28 0 1 0 56 0a28 28 0 1 0-56 0M50 22V78',
spire:'M50 14V86M30 34L50 14L70 34M32 86H68',
fork:'M30 16V46C30 62 70 62 70 46V16M50 16V86',
eye:'M14 50C30 24 70 24 86 50C70 76 30 76 14 50ZM42 50a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
key:'M14 50a14 14 0 1 0 28 0a14 14 0 1 0-28 0M42 50H86M72 50V66M84 50V62',
hook:'M60 14V62C60 84 26 84 26 62M48 14H72',
horns:'M20 80C20 40 40 24 50 50C60 24 80 40 80 80M34 86H66',
comet:'M28 72a12 12 0 1 0 24 0a12 12 0 1 0-24 0M46 62L84 20M38 58L64 18M56 70L86 44'};
const fd='fill="currentColor" stroke="none"';
const MARKS={dot:`<circle r="5.5" ${fd}/>`,twodots:`<circle cx="-8" r="4.5" ${fd}/><circle cx="8" r="4.5" ${fd}/>`,threedots:`<circle cx="-12" r="4" ${fd}/><circle r="4" ${fd}/><circle cx="12" r="4" ${fd}/>`,
bar:'<path d="M-13 0H13"/>',twobars:'<path d="M-12 -4H12M-12 5H12"/>',chevron:'<path d="M-12 5L0 -6L12 5"/>',vee:'<path d="M-12 -5L0 6L12 -5"/>',ring:'<circle r="8"/>',
cross:'<path d="M0 -10V10M-10 0H10"/>',x:'<path d="M-8 -8L8 8M8 -8L-8 8"/>',crescent:'<path d="M5 -9A10 10 0 1 0 5 9"/>',tri:'<path d="M-10 7H10L0 -9Z"/>',
diamond:'<path d="M0 -10L9 0L0 10L-9 0Z"/>',wave:'<path d="M-14 0Q-7 -9 0 0T14 0"/>',echo:'<path d="M-6 -8A9 9 0 0 1 -6 8M3 -12A14 14 0 0 1 3 12"/>',
snow:'<path d="M0 -11V11M-9.5 -5.5L9.5 5.5M-9.5 5.5L9.5 -5.5"/>',spark:'<path d="M0 5V-11M-5 5L-12 -5M5 5L12 -5"/>',zigzag:'<path d="M-14 4L-7 -5L0 4L7 -5L14 4"/>',
sprout:'<path d="M0 10V-1M0 -1C-2 -9 -10 -10 -12 -5M0 -1C2 -9 10 -10 12 -5"/>',star:'<path d="M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z" fill="currentColor" stroke-width="2"/>',
arrow:'<path d="M-12 0H10M4 -6L10 0L4 6"/>',hourglass:'<path d="M-8 -10H8L-8 10H8Z"/>',eyelet:'<path d="M-12 0Q0 -10 12 0Q0 10 -12 0Z"/>'};
const POS = ['top', 'bottom', 'left', 'right'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const cap = s => s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s;

function markPos(si) {
  const P = [[50, -10, 0, 1], [50, 110, 0, -1], [-10, 50, -90, 1], [110, 50, 90, 1]];
  if (si < 4) return P[si];
  const g = (si - 4) * Math.PI / 2 + Math.PI / 4;
  return [50 + 70 * Math.cos(g), 50 + 70 * Math.sin(g), 0, 1];
}
function frame(c, o, inner) {
  const sz = o.size || 48, st = o.style || 'plain', col = esc(c.color || '#888');
  let bg = '', ink = col;
  if (st === 'badge') { bg = `<circle cx="50" cy="50" r="73" fill="${col}"/>`; ink = '#fff'; }
  else if (st === 'ring') bg = `<circle cx="50" cy="50" r="70" fill="none" stroke="${col}" stroke-width="4"/>`;
  return `<svg ${o.xmlns ? 'xmlns="http://www.w3.org/2000/svg" ' : ''}viewBox="-24 -24 148 148" width="${sz}" height="${sz}"${o.xmlns ? '' : ' aria-hidden="true"'}>${bg}${inner(ink)}</svg>`;
}
/* A custom aspect symbol (aspect.markImage) is shaded in the sign's colour: its light and dark
   detail stays, the hue becomes the class colour, and it never goes fully black. */
function hexRGB(h) {
  let s = String(h || '').replace('#', '');
  if (s.length === 3) s = s.split('').map(ch => ch + ch).join('');
  const n = parseInt(s, 16);
  return /^[0-9a-f]{6}$/i.test(s) ? [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] : [.6, .6, .6];
}
function tintFilter(id, col) {
  const rows = hexRGB(col).map(c => [.55 * c * .2126, .55 * c * .7152, .55 * c * .0722, 0, .45 * c].map(v => v.toFixed(4)).join(' '));
  return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${rows.join(' ')} 0 0 0 1 0"/></filter></defs>`;
}
/* c = class, si = sway index, a = aspect (null for a class glyph) */
function glyph(c, si, a, o = {}) {
  return frame(c, o, ink => {
    let m = '', defs = '';
    if (a && si != null) {
      const [x, y, r, s] = markPos(si);
      if (a.markImage) {
        const src = o.markSrc ? o.markSrc(a) : (o.base || '') + a.markImage, id = 'tm' + ink.replace(/[^0-9a-z]/gi, '');
        defs = tintFilter(id, ink);
        m = `<image href="${esc(src)}" x="${x - 16}" y="${y - 16}" width="32" height="32" preserveAspectRatio="xMidYMid meet" filter="url(#${id})"/>`;
      } else m = `<g transform="translate(${x} ${y}) rotate(${r}) scale(1 ${s})" stroke-width="5.5">${MARKS[a.mark] || MARKS.dot}</g>`;
    }
    return `${defs}<g fill="none" stroke="${ink}" color="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPHS[o.glyph] || GLYPHS[c.glyph] || GLYPHS.orb}"/>${m}</g>`;
  });
}
function imageGlyph(c, href, o = {}) {
  const k = o.scale > 0 ? o.scale : 1, w = 132 * k, p = 50 - w / 2;   // o.scale: Site > Your symbol size, for fan-made signs
  return frame(c, o, () => `<image href="${esc(href)}" x="${p}" y="${p}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/>`);
}
const markSvg = (a, sz = 40, col = 'currentColor', base = '') => a.markImage ? `<img class="mk" src="${esc(base + a.markImage)}" width="${sz}" height="${sz}" alt="">` : `<svg viewBox="-18 -18 36 36" width="${sz}" height="${sz}" aria-hidden="true"><g fill="none" stroke="${col}" color="${col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${MARKS[a.mark] || MARKS.dot}</g></svg>`;
const baseSvg = (k, sz = 40, col = 'currentColor') => `<svg viewBox="-24 -24 148 148" width="${sz}" height="${sz}" aria-hidden="true"><path d="${GLYPHS[k] || GLYPHS.orb}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---- chart ---- */
const endOf = (a, s) => (a.ends && a.ends[s.id]) || (slug(a.name).slice(0, 2) + (slug(s.name)[0] || ''));
/* Signs in official order. Inside each class: the true sign's sway first, its canon aspects going
   backwards round the zodiac from the class's own sign (so no. 1 is the original zodiac sign), then the
   other sway the same way; fan aspects follow (25+), in their listed order. A class may give a sign an
   official spelling in c.names["<sway id>:<aspect>"]. */
function build(D) {
  const S = [], BY = {}, seen = {}, N = D.classes.length, zi = {};
  D.classes.forEach((c, i) => { if (c.trueAspect) zi[c.trueAspect] = i; });
  const fan = D.aspects.filter(a => zi[a.name] == null);
  D.classes.forEach((c, ci) => {
    const t = Math.max(0, D.sways.findIndex(s => s.id === c.trueSway));
    const order = [t, ...D.sways.map((_, i) => i).filter(i => i !== t)], list = [];
    order.forEach((si, b) => D.aspects.forEach((a, ai) => {
      const s = D.sways[si], z = zi[a.name], end0 = endOf(a, s), auto = cap((c.stem || '') + end0);
      const name = (c.names && c.names[s.id + ':' + a.name]) || auto;
      let p = 0; const st = (c.stem || '').toLowerCase(), nl = name.toLowerCase();
      while (p < st.length && st[p] === nl[p]) p++;
      const key = z != null ? [0, b, ((ci - z) % N + N) % N] : a.special ? [2, b, fan.indexOf(a)] : [1, b, fan.indexOf(a)];   // special aspects come last, so they never renumber the others
      list.push({ c, s, a, ci, si, ai, name, auto, stemShown: name.slice(0, p), end: name.slice(p), key });
    }));
    list.sort((u, v) => u.key[0] - v.key[0] || u.key[1] - v.key[1] || u.key[2] - v.key[2]);
    const tn = list[0] && list[0].a.name === c.trueAspect ? list[0].name : '';
    list.forEach((x, i) => {
      x.nn = i + 1; x.tn = tn;   // tn: the class's true sign (its art is the class's base SVG)
      let sl = slug(x.name) || 'sign';
      seen[sl] = (seen[sl] || 0) + 1;
      if (seen[sl] > 1) sl += '-' + seen[sl];
      x.slug = sl; S.push(x); BY[sl] = x;
    });
  });
  return { S, BY };
}
const info = (D, x) => (D.signs && D.signs[x.name]) || {};
/* "Sign of the <word>", like the official site: a sign's own epithet if set, else its aspect's word for its lunar sway */
const epithet = (D, x) => info(D, x).epithet || `Sign of the ${(x.a.nouns && x.a.nouns[x.s.id]) || x.a.name + '-bound'}`;
/* the class's base SVG: its own icon image if set, else its true sign's image (your Aries.svg for Rust) */
const classImage = (D, x) => x.c.image || (x.tn && (D.signs[x.tn] || {}).image) || '';
/* sign glyph, first match wins:
   1. the sign's own image (signs.<name>.image)
   2. a base SVG picked for it on the Signs page (signs.<name>.base)
   3. a drawn shape picked for it on the Signs page (signs.<name>.glyph)
   4. its class's base SVG (unless the Site setting says to draw glyphs instead)
   5. the drawn class glyph with its aspect mark */
function signGlyph(D, x, o = {}, base = '') {
  const inf = info(D, x), drawn = g => o.bare ? glyph(x.c, null, null, { ...o, glyph: g }) : glyph(x.c, x.si, x.a, { ...o, base: o.base ?? base, glyph: g });
  if (inf.image) return imageGlyph(x.c, base + inf.image, x.a.fan && D.site && +D.site.fanSymbolScale > 0 && +D.site.fanSymbolScale !== 100 ? { ...o, scale: +D.site.fanSymbolScale / 100 } : o);
  if (inf.base) return imageGlyph(x.c, base + inf.base, o);
  if (inf.glyph) return drawn(inf.glyph);
  const ci = !(D.site && D.site.fallbackDrawn) && classImage(D, x);
  return ci ? imageGlyph(x.c, base + ci, o) : drawn(o.glyph);
}
/* class icon: the class's own icon image if set, else its true sign's image (your Aries.svg for Rust),
   else the drawn base glyph */
function classGlyph(D, S, ci, o = {}, base = '') {
  const c = D.classes[ci]; if (!c) return '';
  if (c.image) return imageGlyph(c, base + c.image, o);
  const x = S && S.find(z => z.ci === ci), im = x && classImage(D, x);
  return im ? imageGlyph(c, base + im, o) : glyph(c, null, null, o);
}
function counts(D) {
  const c = D.classes.length, s = D.sways.length, a = D.aspects.length;
  return { c, s, a, fan: D.aspects.filter(x => x.fan).length, total: c * s * a };
}
function dupes(S) {
  const m = {};
  S.forEach(x => { const n = slug(x.name); (m[n] = m[n] || []).push(x); });
  return Object.values(m).filter(v => v.length > 1);
}


/* ---- rich text ----
   Long text fields (descriptions, notes, intros, footer) may hold a small set of HTML formatting made in the
   editor: bold, italic, underline, strike, headings, sizes, colours, alignment, lists, quotes and links.
   rich() turns a stored value into safe HTML; anything outside that set is dropped. Plain text (no tags)
   is shown as before, with line breaks kept. */
const RT = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h4', H6: 'h4',
  P: 'p', DIV: 'p', CENTER: 'p', BR: 'br', HR: 'hr', UL: 'ul', OL: 'ol', LI: 'li', A: 'a', BLOCKQUOTE: 'blockquote', SPAN: 'span', FONT: 'span', SUB: 'sub', SUP: 'sup' };
const RT_DROP = { SCRIPT: 1, STYLE: 1, TEMPLATE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, NOSCRIPT: 1, TITLE: 1, META: 1, LINK: 1 };
const looksRich = t => /<\s*\/?\s*(b|strong|i|em|u|s|strike|del|h[1-6]|p|div|center|br|hr|ul|ol|li|a|blockquote|span|font|sub|sup)\b[^>]*>/i.test(String(t || ''));
const hexOf = v => { v = String(v || '').trim(); if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v)) return v.toLowerCase(); const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(v); return m ? '#' + [m[1], m[2], m[3]].map(n => Math.min(255, +n).toString(16).padStart(2, '0')).join('') : ''; };
function rtNode(n) {
  let out = '';
  n.childNodes.forEach(c => {
    if (c.nodeType === 3) { out += esc(c.nodeValue); return; }
    if (c.nodeType !== 1 || RT_DROP[c.tagName]) return;
    const tag = RT[c.tagName], inner = rtNode(c);
    if (!tag) { out += inner; return; }
    if (tag === 'br' || tag === 'hr') { out += `<${tag}>`; return; }
    const st = c.getAttribute('style') || '', cls = [], css = [];
    const al = (c.getAttribute('align') || (/text-align\s*:\s*(left|center|right|justify)/i.exec(st) || [])[1] || (c.tagName === 'CENTER' ? 'center' : '')).toLowerCase();
    if (/^(center|right|justify)$/.test(al) && /^(p|h2|h3|h4|blockquote|li)$/.test(tag)) cls.push('t-al-' + al[0]);
    if (tag === 'a') {
      const h = (c.getAttribute('href') || '').trim();
      out += /^(https?:|mailto:|#)/i.test(h) ? `<a href="${esc(h)}"${/^https?:/i.test(h) ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>` : inner; return;
    }
    if (tag === 'span') {
      const fs = c.tagName === 'FONT' ? +(c.getAttribute('size') || 0) : +((/\bt-s([1-7])\b/.exec(c.className || '') || [])[1] || 0);
      if (fs >= 1 && fs <= 7 && fs !== 3) cls.push('t-s' + fs);
      const col = hexOf(c.tagName === 'FONT' ? c.getAttribute('color') : (/(?:^|;)\s*color\s*:\s*([^;]+)/i.exec(st) || [])[1]);
      if (col) css.push('color:' + col);
      if (!cls.length && !css.length) { out += inner; return; }
    }
    if (!inner && /^(p|h2|h3|h4|li|span|b|i|u|s|sub|sup|a|blockquote)$/.test(tag)) { if (tag === 'p') out += '<p><br></p>'; return; }
    out += `<${tag}${cls.length ? ` class="${cls.join(' ')}"` : ''}${css.length ? ` style="${css.join(';')}"` : ''}>${inner}</${tag}>`;
  });
  return out;
}
/* stored value -> safe HTML for display */
function rich(t) {
  t = String(t ?? '');
  if (!looksRich(t) || typeof DOMParser === 'undefined') return t ? `<p>${esc(t).replace(/\n/g, '<br>')}</p>` : '';
  return rtNode(new DOMParser().parseFromString(`<body>${t}</body>`, 'text/html').body);
}
/* editor HTML -> value to store: cleaned HTML, or plain text again when nothing is formatted */
function richStore(h) {
  const c = looksRich(h) ? rich(h) : String(h ?? '');
  if (!looksRich(c)) return c;
  if (/<(?!\/?(p|br)\b)/i.test(c)) return c.replace(/(<p><br><\/p>)+$/, '');
  return c.replace(/<p><br><\/p>/g, '<p></p>').replace(/<\/p>/g, '').replace(/<p>/g, '\n').replace(/<br>/g, '\n').replace(/^\n/, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\n+$/, '');
}
/* stored value -> plain text (for places that can only show text) */
const plain = t => looksRich(t) && typeof DOMParser !== 'undefined' ? (new DOMParser().parseFromString(`<body>${rich(t)}</body>`, 'text/html').body.textContent || '') : String(t ?? '');

/* ---- page text ----
   Every piece of fixed site text (links, buttons, headings, labels, page intros), by group, for the editor's
   Page text section. kind 'rich' = a formatted paragraph; otherwise a one-line label. {words} in braces are
   filled in by the site; the help line lists which ones each text understands. Values live in D.text; a
   missing one falls back to the default here. */
const TEXT = [
 ['Menu', [
  ['navHome', 'Home link', 'Home'], ['navTest', 'Test link', 'Take the test'], ['navAll', 'All signs link', 'All signs'], ['navAbout', 'About link', 'About'], ['navCredits', 'Credits link', 'Credits']]],
 ['Home page', [
  ['homeTestLink', 'Link under the intro', 'To find out your true sign, take the test now.'],
  ['homeListLink', 'Link under the grid', 'VIEW FULL LIST OF TRUE SIGNS'],
  ['homeSignOfDay', 'Sign of the day label', 'Sign of the day:', '', 'Leave empty to hide the sign of the day.'],
  ['homeBelowList', 'Text under the full list link', '', 'rich', 'Shown right under VIEW FULL LIST OF TRUE SIGNS. Leave empty to show nothing. {total} {classes} {aspects} {fan} {sways}'],
  ['homeDots', 'Divider', '• • • •', '', 'Leave empty to hide it.'],
  ['homeOutro', 'Closing paragraph', 'All {total} true signs are waiting. Ready to find yours?', 'rich', '{total} {classes} {aspects} {fan} {sways}'],
  ['homeBegin', 'Button', 'BEGIN', '', 'Leave empty to hide the button.']]],
 ['Your sign page (after the test)', [
  ['resultKicker', 'Line above the sign name', 'Your true sign is'],
  ['resultIntro', 'Paragraph under the line (optional)', '', 'rich']]],
 ['Sign pop-up', [
  ['signBreakdown', 'Name breakdown line', '{stem}* = {class} Sign  ·  *{end} = {sway} + {aspect}', '', '{stem} {end} {class} {sway} {aspect}'],
  ['signTraits', 'Paragraph under the symbol', 'If this is your true sign, you carry the combined traits of {class} Signs, {sway} Dreamers and the {aspect}-bound.', 'rich', '{name} {class} {sway} {aspect}'],
  ['signCopySvg', 'Copy SVG button text', 'Copy symbol SVG', '', 'Shown when no button image is set.'], ['signCopyLink', 'Copy link button text', 'Copy link', '', 'Shown when no button image is set.'], ['signCopied', 'After copying', 'Copied'],
  ['signNotes', 'Notes heading', 'Notes'], ['signClassHead', 'Class heading', 'Sign class:'], ['signSwayHead', 'Sway heading', 'Lunar sway:'], ['signAspectHead', 'Aspect heading', 'Aspect:'],
  ['signLearnMore', 'Learn more link', 'Learn more'], ['fanTag', 'Fan-made tag', 'fan-made'], ['constellation', 'Constellation label', 'Constellation:'], ['opposite', 'Opposite label', 'Opposite:'],
  ['signRetake', 'Retake button', 'Retake the test'], ['signMissingTitle', 'Unknown sign heading', 'No such sign'], ['signMissing', 'Unknown sign text', "That sign isn't on this chart. It may have been renamed.", 'rich']]],
 ['All signs page', [
  ['allTitle', 'Heading', 'All {total} true signs', '', '{total}'], ['allSearch', 'Search label', 'Search'], ['allSearchPh', 'Search hint', 'Virun, Scorpio…'],
  ['allSway', 'Sway filter label', 'Lunar sway'], ['allSwayAny', 'Sway filter: all', 'All sways'], ['allAspect', 'Aspect filter label', 'Aspect'], ['allAspectAny', 'Aspect filter: all', 'All aspects'],
  ['allFanSuffix', 'Fan aspect suffix in the filter', '(fan)'], ['allFanToggle', 'Fan-made checkbox', 'Show fan-made aspects'], ['allNone', 'No results', 'No signs match. Try clearing the filters.', 'rich']]],
 ['About pages', [
  ['aboutTabClasses', 'Tab: classes', 'Sign classes'], ['aboutTabSways', 'Tab: sways', 'Lunar sway'], ['aboutTabAspects', 'Tab: aspects', 'Aspects'],
  ['aboutClassesTitle', 'Classes page heading', 'About Sign Classes'],
  ['aboutClassesIntro', 'Classes page intro', 'Your sign class is the colour group your true sign belongs to. There are {classes}, one for each traditional sign of the zodiac, and each holds {perClass} true signs: {canonPerClass} canon signs and {fanPerClass} fan-made ones. The traditional sign you were born under is just one of them.', 'rich', '{classes} {perClass} {canonPerClass} {fanPerClass} {total}'],
  ['aboutClassHead', 'Class heading (Sign classes page)', '{class} Signs', '', '{class} {n}'],
  ['aboutBirthdays', 'Birthday note', 'birthdays from {date}', '', '{date}'], ['aboutNames', 'Name note', 'names start with {stem}*', '', '{stem}'],
  ['aboutSwaysTitle', 'Sway page heading', 'About Lunar Sway'],
  ['aboutSwaysIntro', 'Sway page intro', 'Your lunar sway is the dream moon that pulls on you. On every glyph it decides where the aspect mark sits.', 'rich', '{sways} {total}'],
  ['aboutMarkPos', 'Sway card note', 'Mark position: {pos}. {n} signs.', '', '{pos} {n}'],
  ['aboutAspectsTitle', 'Aspects page heading', 'About Aspects'],
  ['aboutAspectsCanonHead', 'Aspects page: True Aspects heading (the 12 originals)', 'True Aspects', '', '{n}'],
  ['aboutAspectsFanHead', 'Aspects page: Inner Aspects heading', 'Inner Aspects', '', '{n}'],
  ['aboutAspectsOuterHead', 'Aspects page: Outer Aspects heading', 'Outer Aspects', '', '{n}'],
  ['aboutAspectsSpecialHead', 'Aspects page: Pure Aspects heading (Truth and Lies)', 'Pure Aspects', '', '{n}'],
  ['aboutTabGod', 'Tab: classes (classpect)', 'Classes'], ['aboutGodTitle', 'Classes page heading', 'About Classes'],
  ['aboutGodIntro', 'Classes page intro', "Your class is the role you play in your session: not which aspect you have, but how you use it. Put the two together and you get your classpect, like Knight of Time or Seer of Light. The classes run along a scale from the most active, who act with their aspect directly and for themselves, to the most passive, who work through it for others. Every class has a mirror on the other side of the scale, and the chart below shows the pairs. This page covers only the {n} official classes, including the two master classes, Lord and Muse. To find your own classpect, try <a href=\"https://cjroshi.github.io/the-classpect-connector/index.html\">The Classpect Connector</a>.", 'rich', '{n}'],
  ['aboutGodActiveHead', 'Classes page: active heading', 'The {n} active Classes', '', '{n}'], ['aboutGodPassiveHead', 'Classes page: passive heading', 'The {n} passive Classes', '', '{n}'],
  ['godActive', 'Active label', 'Active'], ['godPassive', 'Passive label', 'Passive'], ['godPair', 'Pair label', 'Pair:'], ['godExamples', 'Canon examples label', 'Canon examples:'],
  ['aboutAspectsIntro', 'Aspects page intro', "Your aspect is the force that rules your story. Each one adds its own mark to the glyph and its own ending to the sign's name.", 'rich', '{aspects} {fan} {total}']]],
];
const TEXT_DEF = {}; TEXT.forEach(([, L]) => L.forEach(([k, , d]) => { TEXT_DEF[k] = d; }));
/* fixed text by key, {words} filled from vars (values are escaped when the result is formatted text) */
function text(D, k, vars = {}, forRich = false) {
  const v = D.text && D.text[k] != null ? D.text[k] : (TEXT_DEF[k] ?? '');
  return String(v).replace(/\{(\w+)\}/g, (m, n) => n in vars ? (forRich ? esc(vars[n]) : String(vars[n])) : m);
}

window.EEZ = { GLYPHS, MARKS, POS, esc, slug, cap, markPos, glyph, imageGlyph, markSvg, baseSvg, endOf, build, info, epithet, signGlyph, classGlyph, classImage, counts, dupes, rich, richStore, plain, looksRich, TEXT, TEXT_DEF, text };
})();
