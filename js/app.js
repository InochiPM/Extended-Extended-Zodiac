/* The Extended Extended Zodiac: website.
   All content comes from data/zodiac-data.js (window.EEZ_DATA). Edit it with the editor in _editor/. */
(function () {
const { esc, slug, glyph, markSvg, endOf, POS, rich } = EEZ;
const NV = () => { const n = counts(); return { total: n.total, classes: n.c, aspects: n.a, fan: n.fan, sways: n.s }; };
/* fixed site text from the editor's Page text section: tl = one-line label (escaped), tr = formatted paragraph */
const tl = (k, v = {}) => esc(EEZ.text(D, k, { ...NV(), ...v }));
const tr = (k, v = {}, cls = '') => rt(EEZ.text(D, k, { ...NV(), ...v }, true), cls);
const rt = (t, cls = '') => t ? `<div class="rt${cls ? ' ' + cls : ''}">${rich(t)}</div>` : '';
let D = window.EEZ_DATA;
let S = [], BY = {};
const $ = id => document.getElementById(id);
const app = $('app'), sm = $('sm'), smc = $('smc'), smbox = $('smbox');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const epithet = x => EEZ.epithet(D, x);
const sg = (x, o) => EEZ.signGlyph(D, x, o);
const counts = () => EEZ.counts(D);
const fill = t => { const n = counts(); return String(t || '').replace(/\{(total|classes|aspects|fan|sways)\}/g, (_, k) => ({ total: n.total, classes: n.c, aspects: n.a, fan: n.fan, sways: n.s }[k])); };
const find = (ci, si, ai) => S.find(x => x.ci === ci && x.si === si && x.ai === ai);
/* A sign's symbol tile: the sway's backing (with its moon), the glyph, and the aspect icon beside the moon. */
const symTile = (x, o = {}) => `<span class="sym${x.s.backing ? '' : ' plainbg'}"${x.s.backing ? ` style="background-image:url('${esc(x.s.backing)}')"` : ''}>${sg(x, { size: 100, ...o })}${x.a.icon ? `<img class="sa" src="${esc(x.a.icon)}" alt="" onerror="this.remove()">` : ''}</span>`;
const tile = x => `<a class="tile" href="#sign-${x.slug}" title="${esc(epithet(x))}">${symTile(x)}<span>${esc(x.name)}</span></a>`;
const mini = (x, on) => `<a class="mini${on ? ' on' : ''}" href="#sign-${x.slug}" title="${esc(x.name)}" aria-label="${esc(x.name)}">${symTile(x)}</a>`;
/* front page tile: the symbol by itself, with no lunar sway backing and no aspect icon */
/* display-only tile for the Sign classes page: no link, just the box and the symbol */
const showMini = x => `<span class="mini bare" title="${esc(x.name)}"><span class="sym">${sg(x, { size: 100, bare: true })}</span></span>`;
/* sign pop-up class strip: still links, but just the box and the symbol (no moon, no aspect icon) */
const stripMini = (x, on) => `<a class="mini bare${on ? ' on' : ''}" href="#sign-${x.slug}" title="${esc(x.name)}" aria-label="${esc(x.name)}"><span class="sym">${sg(x, { size: 100, bare: true })}</span></a>`;
const bareMini = x => `<a class="mini bare" href="#sign-${x.slug}" title="${esc(x.name)}" aria-label="${esc(x.name)}"><span class="sym">${sg(x, { size: 100, bare: true })}</span></a>`;
/* Image buttons (Site > Buttons). Each has a normal image and a hover image; the hover one may be bigger
   (it carries the glow) and is centred over the normal one. Sizes are read from the files, so any pair works.
   Every button uses the same scale (830 px of image = 170 px on screen), so they all match. */
const IB_SCALE = 170 / 830, NB_SCALE = 36 / 139, IB_SIZE = {};   // NB: menu buttons, 36 px tall
function ibtn(tag, off, on, label, attrs = '', cur = false) {
  return `<${tag} class="ibtn${cur ? ' cur' : ''}" ${attrs} aria-label="${label}" data-ioff="${esc(off)}" data-ion="${esc(on || off)}" style="--off:${cssUrl(off)};--on:${cssUrl(on || off)}"></${tag}>`;
}
const ibSize = src => IB_SIZE[src] || (IB_SIZE[src] = new Promise(res => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res(null); im.src = src; }));
async function fitIbtns() {
  for (const el of document.querySelectorAll('.ibtn:not([data-fit])')) {
    el.dataset.fit = '1';
    const [a, b] = await Promise.all([ibSize(el.dataset.ioff), ibSize(el.dataset.ion)]);
    if (!a) continue;
    const [w, h] = a, [W, H] = b || a;
    el.style.width = (w * (el.classList.contains('nb') ? NB_SCALE : IB_SCALE)) + 'px'; el.style.aspectRatio = w + '/' + h;
    el.style.setProperty('--l', (-(W - w) / 2 / w * 100) + '%'); el.style.setProperty('--t', (-(H - h) / 2 / h * 100) + '%');
    el.style.setProperty('--w', (W / w * 100) + '%'); el.style.setProperty('--h', (H / h * 100) + '%');
  }
}
new MutationObserver(() => { if (document.querySelector('.ibtn:not([data-fit])')) fitIbtns(); }).observe(document.documentElement, { childList: true, subtree: true });
function build() { ({ S, BY } = EEZ.build(D)); }

/* ---------- site chrome: title, background, font ---------- */
/* the fixed title bar's height, so the page starts just below it (changes with the font, title length and window width) */
const fitHeader = () => { const t = document.querySelector('.titlebar'); if (t) document.documentElement.style.setProperty('--hdr', t.offsetHeight + 'px'); };
if (window.ResizeObserver) new ResizeObserver(fitHeader).observe(document.querySelector('.titlebar')); else addEventListener('resize', fitHeader);
if (document.fonts) document.fonts.ready.then(fitHeader);
let fontLoaded = '';
function chrome() {
  const st = D.site || {};
  $('logo').textContent = st.title || '';
  $('byline').textContent = st.byline || '';
  /* top banner strip: left, middle and right images, each optionally a link (Site > Top banners) */
  const bn = $('banner'), slots = [['topBannerLeft', 'bside bl'], ['topBanner', 'bmid'], ['topBannerRight', 'bside br']].filter(([k]) => st[k]);
  const safe = u => /^(https?:|mailto:|#|\/|\.{0,2}\/|[\w-]+\.html)/i.test(u || '') ? u : '';
  const bh = slots.map(([k, cls]) => { const img = `<img src="${esc(st[k])}" alt="${esc(st[k + 'Alt'] || '')}">`, href = safe(st[k + 'Link']);
    return href ? `<a class="bslot ${cls}" href="${esc(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : ''}${st[k + 'Alt'] ? ` title="${esc(st[k + 'Alt'])}"` : ''}>${img}</a>` : `<span class="bslot ${cls}">${img}</span>`; }).join('');
  if (bn.dataset.h !== bh) { bn.innerHTML = bh; bn.dataset.h = bh; }
  bn.hidden = !slots.length; document.querySelector('.titlebar').classList.toggle('hasbanner', !!slots.length);
  bn.style.setProperty('--bannerbg', st.topBannerBg || '#100325');
  fitHeader();
  $('foot').innerHTML = rt(st.footer);
  const fav = $('favicon'); if (fav && st.favicon && fav.getAttribute('href') !== st.favicon) fav.setAttribute('href', st.favicon);
  document.title = st.title || 'Zodiac';
  /* menu: your rounded button images when set (Site > Buttons > Menu), otherwise the text links */
  document.querySelectorAll('.top nav a').forEach(a => {
    const n = a.dataset.n, k = { '': 'navHome', test: 'navTest', allsigns: 'navAll', about: 'navAbout', credits: 'navCredits' }[n], f = { '': 'navHome', test: 'navTest', allsigns: 'navSigns', about: 'navAbout', credits: 'navCredits' }[n];
    if (!k) return;
    const label = EEZ.text(D, k), off = st[f + 'Off'], on = st[f + 'On'] || off;
    if (off) {
      if (a.dataset.ioff !== off || a.dataset.ion !== on) {
        a.className = 'ibtn nb'; a.textContent = ''; a.setAttribute('aria-label', label); a.dataset.ioff = off; a.dataset.ion = on; delete a.dataset.fit;
        a.style.setProperty('--off', cssUrl(off)); a.style.setProperty('--on', cssUrl(on));
      } else a.setAttribute('aria-label', label);
    } else {
      if (a.classList.contains('ibtn')) { a.className = ''; a.removeAttribute('style'); a.removeAttribute('aria-label'); delete a.dataset.ioff; delete a.dataset.ion; delete a.dataset.fit; }
      a.textContent = label;
    }
  });
  /* sign pop-up < > x: your rounded images when set (Site > Buttons > Sign pop-up), otherwise the plain boxes */
  [['[data-nav="-1"]', 'smPrev', '\u2039'], ['[data-nav="1"]', 'smNext', '\u203a'], ['#smx', 'smClose', '\u00d7']].forEach(([q, f, ch]) => {
    const b = document.querySelector('.smbar ' + q), off = st[f + 'Off'], on = st[f + 'On'] || off;
    if (!b) return;
    if (off) {
      if (b.dataset.ioff !== off || b.dataset.ion !== on) {
        b.classList.add('ibtn', 'nb'); b.textContent = ''; b.dataset.ioff = off; b.dataset.ion = on; delete b.dataset.fit;
        b.style.setProperty('--off', cssUrl(off)); b.style.setProperty('--on', cssUrl(on));
      }
    } else if (b.classList.contains('ibtn')) {
      b.classList.remove('ibtn', 'nb'); b.removeAttribute('style'); delete b.dataset.ioff; delete b.dataset.ion; delete b.dataset.fit; b.textContent = ch;
    }
  });
  if (document.querySelector('.ibtn:not([data-fit])')) fitIbtns();
  document.documentElement.style.setProperty('--tglow', /^#[0-9a-f]{3,8}$/i.test(st.titleGlow || '') ? st.titleGlow : 'transparent');
  $('bg').style.backgroundImage = st.background ? `url("${String(st.background).replace(/["\\]/g, '')}")` : '';
  if ((st.titleFont || '') !== fontLoaded) {
    fontLoaded = st.titleFont || '';
    let tag = $('titlefont');
    if (!tag) { tag = document.createElement('style'); tag.id = 'titlefont'; document.head.appendChild(tag); }
    tag.textContent = fontLoaded ? `@font-face{font-family:"EEZ Title";src:url("${fontLoaded.replace(/["\\]/g, '')}");font-display:swap}` : '';
  }
}

/* ---------- home ---------- */
function gridCells() {
  const cols = D.classes.map((c, ci) => S.filter(z => z.ci === ci)), rows = Math.max(0, ...cols.map(c => c.length));
  let h = '';
  for (let r = 0; r < rows; r++) cols.forEach(col => { h += col[r] ? bareMini(col[r]) : '<span></span>'; });
  return h;
}
function vHome() {
  const n = counts(), d = new Date(), day = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), x = S[day % S.length];
  app.innerHTML = `<div class="c">${rt(fill(D.site.intro), 'lead')}
  ${tl('homeTestLink') ? `<p><a href="#test"><b>${tl('homeTestLink')}</b></a></p>` : ''}
  <div class="fg" style="grid-template-columns:repeat(${Math.max(1, n.c)},minmax(0,1fr))">${gridCells()}</div>
  <p>${tl('homeListLink') ? `<a href="#allsigns"><b>${tl('homeListLink')}</b></a>` : ''}${x && tl('homeSignOfDay') ? `${tl('homeListLink') ? ' · ' : ''}<span class="muted">${tl('homeSignOfDay')} <a href="#sign-${x.slug}">${esc(x.name)}</a></span>` : ''}</p>
  ${tr('homeBelowList', {}, 'below')}
  ${tl('homeDots') ? `<p class="dots">${tl('homeDots')}</p>` : ''}${tr('homeOutro')}${D.site.btnBeginOff ? `<p class="row"><a class="imgbtn" href="#test" aria-label="${tl('homeBegin') || 'Begin the test'}" title="${tl('homeBegin') || 'Begin the test'}" style="--off:${cssUrl(D.site.btnBeginOff)};--on:${cssUrl(D.site.btnBeginOn || D.site.btnBeginOff)}"></a></p>` : tl('homeBegin') ? `<p class="row"><a class="btn" href="#test">${tl('homeBegin')}</a></p>` : ''}</div>`;
}

/* ---------- test ----------
   Laid out like the official test: pick a sign class, answer the lunar sway questions, then the aspect
   questions, one page each with a SUBMIT button. Every question is a five-step scale between two sides:
   options 1-2 score for the first side, 4-5 for the second (D.quiz.weights). An aspect's score is the share
   of the points it could have won, so aspects with one question and aspects with two compete fairly.
   Ties go to Special Questions: one statement per tied sway or aspect (from their special statements),
   up to six at a time, until one is left. */
let T = null;
const QZ = () => D.quiz || {};
function newTest() { T = { step: 'class' }; }
function trueSign(ci) {
  const c = D.classes[ci], si = Math.max(0, D.sways.findIndex(s => s.id === c.trueSway)), ai = D.aspects.findIndex(a => a.name === c.trueAspect);
  return ai >= 0 ? find(ci, si, ai) : S.find(x => x.ci === ci && x.nn === 1);
}
/* quiz class picker: the symbol by itself, with no lunar sway backing and no aspect icon */
const art = x => `<span class="qsym"><span class="sym plainbg">${sg(x, { size: 100, bare: true })}</span></span>`;
const firstSentence = t => (String(t || '').match(/^[^.!?]*[.!?]/) || [String(t || '')])[0];
const statement = it => { const L = (it.qs || []).filter(Boolean); return L.length ? L[Math.floor(Math.random() * L.length)] : firstSentence(EEZ.plain(it.desc)); };
function radio(name, i, label, extra = '') { return `<label class="qo"><input type="radio" name="${name}" value="${i}"${extra}><span>${label}</span></label>`; }
function questions(list, pre) {
  return list.map((x, i) => `<fieldset class="qq" data-q="${pre}${i}"><legend><b>${i + 1}.</b> ${esc(x.q)}</legend>${(x.opts || []).map((o, k) => radio(pre + i, k, esc(o))).join('')}</fieldset>`).join('');
}
const submitRow = (start = false) => `<p class="qerr" role="alert" hidden>${esc(QZ().missing || 'Please answer every question.')}</p><p class="row">${start && D.site.btnStartOff ? ibtn('button', D.site.btnStartOff, D.site.btnStartOn, esc(QZ().submit || 'Start test'), 'type="submit"') : `<button class="btn qsub" type="submit">${esc(QZ().submit || 'SUBMIT')}</button>`}</p>`;
function vTest() {
  if (!T) newTest();
  const z = QZ(); let h = '';
  if (T.step === 'class') {
    h = `<h2 class="qh">${esc(z.classTitle || 'First, select your Sign Class.')}</h2>
    <div class="qart">${D.classes.map((c, i) => trueSign(i)).filter(Boolean).map(art).join('')}</div>
    ${rt(z.classIntro)}<p><b>${esc(z.classPrompt || 'Choose your Sign Class to begin:')}</b></p>
    <form class="qform" data-step="class"><fieldset class="qq qcl" data-q="c"><legend class="sr">Sign class</legend>${D.classes.map((c, i) => radio('c', i, `${c.trad ? esc(c.trad) + ' ' : ''}<b style="color:${esc(c.color)}">(${esc(c.name)})</b>`, T.c === i ? ' checked' : '')).join('')}</fieldset>${submitRow(true)}</form>`;
  } else if (T.step === 'sway') {
    h = `<h2 class="qh">${esc(z.swayTitle || 'Second, determine your Lunar Sway.')}</h2>
    <div class="qart">${D.sways.filter(s => s.image).map(s => `<img class="qmoon" src="${esc(s.image)}" alt="${esc(s.name)}">`).join('')}</div>
    ${rt(z.swayIntro)}
    <form class="qform" data-step="sway">${questions(z.sway || [], 's')}${submitRow()}</form>`;
  } else if (T.step === 'aspect') {
    h = `<h2 class="qh">${esc(z.aspectTitle || 'Lastly, determine your Aspect.')}</h2>
    <div class="qart qasp">${D.aspects.filter(a => a.icon).map(a => `<img src="${esc(a.icon)}" alt="${esc(a.name)}" title="${esc(a.name)}">`).join('')}</div>
    ${rt(z.aspectIntro)}
    <form class="qform" data-step="aspect">${questions(z.aspect || [], 'a')}${submitRow()}</form>`;
  } else if (T.step === 'special') {
    const sp = T.sp, items = sp.kind === 'sway' ? D.sways : D.aspects, g = sp.queue[0];
    h = `<h2 class="qh">${esc(z.specialTitle || 'Special Question')}</h2>${rt(z.specialIntro)}
    <form class="qform" data-step="special"><fieldset class="qq" data-q="x"><legend class="sr">Special question</legend>${g.map(i => radio('x', i, esc(sp.text[i] || (sp.text[i] = statement(items[i]))))).join('')}</fieldset>${submitRow()}</form>`;
  }
  app.innerHTML = `<div class="c qz">${h}</div>`;
}
/* the aspects or sways with the top score; several means a tie */
const topOf = sc => { const vals = sc.filter(v => v != null), mx = Math.max(...vals); return sc.map((v, i) => v != null && Math.abs(v - mx) < 1e-9 ? i : -1).filter(i => i >= 0); };
function special(kind, tied) {
  const g = []; shuffle(tied.slice()).forEach((v, i) => { (g[Math.floor(i / 6)] = g[Math.floor(i / 6)] || []).push(v); });
  if (g.length > 1 && g[g.length - 1].length === 1) g[g.length - 2].push(g.pop()[0]);
  T.sp = { kind, queue: g, won: [], text: {} }; T.step = 'special';
}
function decided(kind, i) {
  if (kind === 'sway') { T.s = i; T.step = 'aspect'; }
  else return finish(i);
  vTest(); window.scrollTo(0, 0);
}
function submitStep(form) {
  const st = form.dataset.step, fd = new FormData(form), fs = [...form.querySelectorAll('.qq')];
  const miss = fs.filter(f => fd.get(f.querySelector('input').name) == null);
  fs.forEach(f => f.classList.toggle('miss', miss.includes(f)));
  if (miss.length) { form.querySelector('.qerr').hidden = false; miss[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); miss[0].querySelector('input').focus({ preventScroll: true }); return; }
  const W = QZ().weights || [2, 1, 0, 1, 2], pts = k => [k < 2 ? W[k] : 0, k > 2 ? W[k] : 0];
  if (st === 'class') {
    T.c = +fd.get('c');
    if (D.sways.length < 2) return decided('sway', 0);
    if ((QZ().sway || []).length) T.step = 'sway'; else special('sway', D.sways.map((_, i) => i));
  } else if (st === 'sway') {
    const sv = D.sways.map(() => 0);
    (QZ().sway || []).forEach((q, i) => { const [p, d] = pts(+fd.get('s' + i)); sv[0] += p; sv[1] += d; });
    const tied = topOf(sv);
    if (tied.length === 1) return decided('sway', tied[0]);
    special('sway', tied);
  } else if (st === 'aspect') {
    const got = D.aspects.map(() => 0), max = D.aspects.map(() => 0), ix = n => D.aspects.findIndex(a => a.name === n), top = Math.max(...W);
    (QZ().aspect || []).forEach((q, i) => {
      const a = ix(q.a), b = ix(q.b), [pa, pb] = pts(+fd.get('a' + i));
      if (a >= 0) { got[a] += pa; max[a] += top; } if (b >= 0) { got[b] += pb; max[b] += top; }
    });
    const tied = topOf(got.map((v, i) => max[i] ? v / max[i] : null));
    if (!tied.length) return finish(0);
    if (tied.length === 1) return finish(tied[0]);
    special('aspect', tied);
  } else if (st === 'special') {
    const sp = T.sp; sp.won.push(+fd.get('x')); sp.queue.shift();
    if (!sp.queue.length) {
      if (sp.won.length === 1) return decided(sp.kind, sp.won[0]);
      special(sp.kind, sp.won);
    }
  }
  vTest(); window.scrollTo(0, 0);
}
function finish(ai) {
  const x = find(T.c, T.s ?? 0, ai); T = null; if (!x) return;
  location.hash = 'yoursign-' + x.slug;   // the result gets its own page (shareable with Copy link)
}

/* ---------- sign pop-up ---------- */
/* An image button (your normal and glowing artwork), or a plain text button when no images are set. */
const cssUrl = p => { let u = String(p); try { u = new URL(u, document.baseURI).href; } catch (e) {} return `url('${esc(u.replace(/['"\\()]/g, encodeURIComponent))}')`; };
const copyBtn = (act, label, off, on) => off
  ? `<button class="imgbtn" data-act="${act}" aria-label="${esc(label)}" title="${esc(label)}" style="--off:${cssUrl(off)};--on:${cssUrl(on || off)}"></button>`
  : `<button class="btn ghost sm" data-act="${act}">${esc(label)}</button>`;
let SYM = 'plain', SIGN = null, keepY = 0;
const more = k => tl('signLearnMore') ? `<p><a href="#about-${k}">${tl('signLearnMore')}</a></p>` : '';
const fanTag = a => a.fan && tl('fanTag') ? `<span class="fan">${tl('fanTag')}</span>` : '';
const constel = (a, cls) => { const p = [a.constellation ? `${tl('constellation')} ${esc(a.constellation)}` : '', a.opposite ? `${tl('opposite')} ${esc(a.opposite)}` : ''].filter(Boolean); return p.length ? `<p class="${cls}">${p.join(' · ')}</p>` : ''; };
function signHTML(x) {
  const { c, s, a } = x, notes = EEZ.info(D, x).notes, V = { name: x.name, stem: x.stemShown.toUpperCase(), end: x.end.toUpperCase(), class: c.name, sway: s.name, aspect: a.name };
  return `<div class="sbody" data-sign="${x.slug}"><h1>${esc(x.name)}</h1><p class="epi">${esc(epithet(x))}</p>
  <div class="sig">${symTile(x, { style: SYM })}</div>
  ${tl('signBreakdown', V) ? `<p class="brk">${tl('signBreakdown', V).replace(/ {2}/g, ' &nbsp;')}</p>` : ''}
  ${tr('signTraits', V)}
  <div class="row">${copyBtn('csvg', EEZ.text(D, 'signCopySvg'), D.site.btnSvgOff, D.site.btnSvgOn)}${copyBtn('clink', EEZ.text(D, 'signCopyLink'), D.site.btnLinkOff, D.site.btnLinkOn)}</div>
  ${notes ? `<div class="sec"><h2>${tl('signNotes')}</h2>${rt(notes, 'notes')}</div>` : ''}
  <div class="sec"><h2>${tl('signClassHead')} <span style="color:${esc(c.color)}">${esc(c.name)}</span></h2><div class="strip">${S.filter(z => z.ci === x.ci).map(z => stripMini(z, z === x)).join('')}</div>${rt(c.desc)}${more('classes')}</div>
  <div class="sec"><h2>${s.image ? `<img class="moon" src="${esc(s.image)}" alt=""> ` : ''}${tl('signSwayHead')} ${esc(s.name)}</h2>${rt(s.desc)}${more('sways')}</div>
  <div class="sec"><h2>${a.icon ? `<img class="aic" src="${esc(a.icon)}" alt=""> ` : a.markImage ? markSvg(a, 34) + ' ' : ''}${tl('signAspectHead')} ${esc(a.name)} ${fanTag(a)}</h2>${constel(a, 'muted small')}${rt(a.desc)}${more('aspects')}</div>
  ${D.site.btnRestartOff ? `<p class="row">${ibtn('a', D.site.btnRestartOff, D.site.btnRestartOn, tl('signRetake') || 'Retake the test', 'href="#test" data-act="restart"')}</p>` : tl('signRetake') ? `<p class="row"><a class="btn" href="#test" data-act="restart">${tl('signRetake')}</a></p>` : ''}</div>`;
}
function openSign(sl) {
  const x = BY[sl]; SIGN = x ? sl : null;
  smc.innerHTML = x ? signHTML(x) : `<div class="sbody"><h1>${tl('signMissingTitle')}</h1>${tr('signMissing')}</div>`;
  if (sm.hidden) { keepY = window.scrollY; sm.hidden = false; document.body.style.overflow = 'hidden'; if (window.parent === window) $('smx').focus({ preventScroll: true }); }
  smbox.scrollTop = 0;
}
function hideSign() { if (!sm.hidden) { sm.hidden = true; document.body.style.overflow = ''; SIGN = null; window.scrollTo(0, keepY); } }
/* close without letting the browser jump: an empty "#" makes it scroll to the top */
function closeSign() { const h = baseHash || ''; history.pushState(null, '', h ? '#' + h : location.pathname + location.search); route(); }
function step(d) { if (!SIGN) return; const i = S.indexOf(BY[SIGN]), n = S[(i + d + S.length) % S.length]; location.replace('#sign-' + n.slug); }

/* ---------- all signs ---------- */
const F = { s: '', a: '', fan: true, q: '' };
function vAll() {
  app.innerHTML = `<div class="c"><h2>${tl('allTitle')}</h2>
  <div class="filters"><label>${tl('allSearch')}<input id="fq" type="search" placeholder="${tl('allSearchPh')}" value="${esc(F.q)}"></label>
  <label>${tl('allSway')}<select id="fs"><option value="">${tl('allSwayAny')}</option>${D.sways.map((s, i) => `<option value="${i}"${F.s === String(i) ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
  <label>${tl('allAspect')}<select id="fa"><option value="">${tl('allAspectAny')}</option>${D.aspects.map((a, i) => `<option value="${i}"${F.a === String(i) ? ' selected' : ''}>${esc(a.name)}${a.fan && tl('allFanSuffix') ? ' ' + tl('allFanSuffix') : ''}</option>`).join('')}</select></label>
  <label class="chk"><input type="checkbox" id="ffan"${F.fan ? ' checked' : ''}> ${tl('allFanToggle')}</label></div><div id="list"></div></div>`;
  list();
}
function list() {
  const q = slug(F.q), L = S.filter(x => (F.s === '' || x.si == F.s) && (F.a === '' || x.ai == F.a) && (F.fan || !x.a.fan) && (!q || slug(x.name).includes(q) || slug(x.c.trad).includes(q) || slug(x.c.name).includes(q)));
  $('list').innerHTML = L.length ? D.classes.map((c, ci) => {
    const r = L.filter(x => x.ci === ci);
    return r.length ? `<h3 style="margin-top:26px">${EEZ.classGlyph(D, S, ci, { size: 28 })} <span style="color:${esc(c.color)}">${esc(c.name)}</span> <span class="muted small">${esc(c.trad || '')}</span></h3><div class="tiles">${r.map(tile).join('')}</div>` : '';
  }).join('') : tr('allNone');
}

/* ---------- about ---------- */
function mmdd(f) { const m = /^(\d\d)-(\d\d)$/.exec(f || ''); return m ? new Date(2000, m[1] - 1, m[2]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''; }
/* ---------- your sign: the test's result, as a page of its own (the pop-up's contents laid out on the page) ---------- */
function vResult(sl) {
  const x = BY[sl];
  app.innerHTML = x ? `<div class="rpage">${tl('resultKicker') ? `<p class="rkick">${tl('resultKicker')}</p>` : ''}${signHTML(x).replace('<div class="sbody"', `<div class="sbody rbody"`).replace(/<\/h1>/, `</h1>${tr('resultIntro', { name: x.name }, 'rintro')}`)}</div>`
    : `<div class="rpage"><div class="sbody"><h1>${tl('signMissingTitle')}</h1>${tr('signMissing')}</div></div>`;
}

/* ---------- credits ---------- */
/* laid out like a classic fan-site credits page: roles with names under them, special thanks, then the fine print */
function vCredits() {
  const C = D.credits || {}, roles = (C.roles || []).filter(r => r.role || r.names), thanks = (C.thanks || []).filter(Boolean);
  app.innerHTML = `<div class="cred"><h2 class="credh">${esc(C.title || 'Credits')}</h2>${C.intro ? rt(C.intro, 'credintro') : ''}
  ${roles.map(r => `<section class="crole">${r.role ? `<h3>${esc(r.role)}</h3>` : ''}${rt(r.names)}</section>`).join('')}
  ${thanks.length ? `<h2 class="credh credh2">${esc(C.thanksTitle || 'Special Thanks')}</h2><div class="cthanks">${thanks.map(t => rt(t)).join('')}</div>` : ''}
  ${C.notice ? `<hr class="credhr">${rt(C.notice, 'cnotice')}` : ''}${C.sign ? rt(C.sign, 'csign') : ''}</div>`;
}

function vAbout(k) {
  const titles = { classes: tl('aboutClassesTitle'), sways: tl('aboutSwaysTitle'), aspects: tl('aboutAspectsTitle'), godclasses: tl('aboutGodTitle') };
  const TI = { classes: ['tabClassesOff', 'tabClassesOn'], sways: ['tabSwaysOff', 'tabSwaysOn'], aspects: ['tabAspectsOff', 'tabAspectsOn'], godclasses: ['tabGodOff', 'tabGodOn'] };
  const tabs = `<div class="etabs">${[['classes', tl('aboutTabClasses')], ['sways', tl('aboutTabSways')], ['aspects', tl('aboutTabAspects')], ['godclasses', tl('aboutTabGod')]].map(([id, l]) => { const [f0, f1] = TI[id], cur = k === id || (!TI[k] && id === 'classes');
    return D.site[f0] ? ibtn('a', D.site[f0], D.site[f1], l, `href="#about-${id}"${cur ? ' aria-current="page"' : ''}`, cur) : `<a href="#about-${id}"${k === id ? ' aria-current="page"' : ''}>${l}</a>`; }).join('')}</div>`;
  let b = '';
  if (k === 'sways') b = `${tr('aboutSwaysIntro')}<div class="cards">${D.sways.map((s, si) => `<div class="card">${s.image ? `<img class="moonbig" src="${esc(s.image)}" alt="">` : `<span class="gl">${glyph(D.classes[0] || {}, si, D.aspects[0] || null, { size: 72 })}</span>`}<h3 style="margin-top:10px">${esc(s.name)}</h3>${rt(s.desc)}${tl('aboutMarkPos', { pos: POS[si] || 'corner', n: S.filter(x => x.si === si).length }) ? `<p class="small muted">${tl('aboutMarkPos', { pos: POS[si] || 'corner', n: S.filter(x => x.si === si).length })}</p>` : ''}</div>`).join('')}</div>`;
  else if (k === 'godclasses') {
    /* the official player classes, laid out like the About Aspects page: intro, the breakdown chart, then one row per class */
    const G = (D.godClasses || []).filter(g => g.name), dark = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return true; const n = parseInt(m[1], 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 90; };
    const row = g => { const v = Number(g.value) || 0, col = g.color || '#8B9CC9', ring = dark(col) ? '#9a9aa8' : col, tagInk = dark(col) || (((parseInt((col.match(/[0-9a-f]{6}/i) || ['888888'])[0], 16) >> 8) & 255) < 120) ? '#fff' : '#111';
      return `<section class="arow gcrow" id="class-${slug(g.name)}" style="--ring:${esc(ring)};--fill:${esc(col)}"><div class="aico">${g.icon ? `<img src="${esc(g.icon)}" alt="">` : ''}</div>
      <div class="atx"><h3>${esc(g.name)} <span class="gtag" style="background:${esc(col)};color:${tagInk}">${v > 0 ? '+' : ''}${v} · ${v >= 0 ? tl('godActive') : tl('godPassive')}</span></h3>
      ${g.pair || g.examples ? `<p class="small muted">${[g.pair ? `${tl('godPair')} <a href="#about-godclasses" data-gojump="class-${slug(g.pair)}">${esc(g.pair)}</a>` : '', g.examples ? `${tl('godExamples')} ${esc(g.examples)}` : ''].filter(Boolean).join(' · ')}</p>` : ''}${rt(g.desc)}</div></section>`; };
    const act = G.filter(g => Number(g.value) >= 0), pas = G.filter(g => Number(g.value) < 0);
    b = `${tr('aboutGodIntro', { n: G.length }, 'aintro')}${D.site.godChart ? `<div class="wheel gchart"><img src="${esc(D.site.godChart)}" alt="The classes, from most active to most passive"></div>` : ''}
    <div class="alist">${act.length && tl('aboutGodActiveHead') ? `<h3 class="agrp">${tl('aboutGodActiveHead', { n: act.length })}</h3>` : ''}${act.map(row).join('')}
    ${pas.length && tl('aboutGodPassiveHead') ? `<h3 class="agrp">${tl('aboutGodPassiveHead', { n: pas.length })}</h3>` : ''}${pas.map(row).join('')}</div>`;
  }
  else if (k === 'aspects') {
    /* laid out like the official About Aspects page: intro, the aspect wheel, then one row per aspect */
    const row = a => { const ring = a.ring || (a.special ? D.site.aspectRingSpecial || D.site.aspectRingFan : a.fan ? D.site.aspectRingFan : D.site.aspectRingCanon) || ''; return `<section class="arow${a.fan ? ' afan' : ''}" id="aspect-${slug(a.name)}"${ring ? ` style="--ring:${esc(ring)}"` : ''}><div class="aico">${a.icon ? `<img src="${esc(a.icon)}" alt="">` : markSvg(a, 64)}</div>
      <div class="atx"><h3>${esc(a.name)} ${fanTag(a)}</h3>${constel(a, 'small muted')}${rt(a.desc)}<p class="small muted">${D.sways.map(s => `*${esc(endOf(a, s))} (${esc(s.name)})`).join(' · ')}</p></div></section>`; };
    /* groups: True (the 12 originals), Inner and Outer (the fan-made ones), Pure (Truth and Lies) */
    const canon = D.aspects.filter(a => !a.fan && !a.special), fan = D.aspects.filter(a => a.fan && !a.special && !a.outer), outer = D.aspects.filter(a => a.fan && !a.special && a.outer), special = D.aspects.filter(a => a.special);
    b = `${tr('aboutAspectsIntro', {}, 'aintro')}${D.site.aspectWheel ? `<div class="wheel"><img src="${esc(D.site.aspectWheel)}" alt="The aspect wheel"></div>` : ''}
    <div class="alist">${canon.length && tl('aboutAspectsCanonHead') ? `<h3 class="agrp">${tl('aboutAspectsCanonHead', { n: canon.length })}</h3>` : ''}${canon.map(row).join('')}
    ${fan.length && tl('aboutAspectsFanHead') ? `<h3 class="agrp">${tl('aboutAspectsFanHead', { n: fan.length })}</h3>` : ''}${fan.map(row).join('')}
    ${outer.length && tl('aboutAspectsOuterHead') ? `<h3 class="agrp">${tl('aboutAspectsOuterHead', { n: outer.length })}</h3>` : ''}${outer.map(row).join('')}
    ${special.length && tl('aboutAspectsSpecialHead') ? `<h3 class="agrp">${tl('aboutAspectsSpecialHead', { n: special.length })}</h3>` : ''}${special.map(row).join('')}</div>`;
  }
  else {
    const per = D.sways.length * D.aspects.length, nCanon = D.sways.length * D.aspects.filter(a => !a.fan).length;
    b = `${tr('aboutClassesIntro', { perClass: per, canonPerClass: nCanon, fanPerClass: per - nCanon }, 'cintro')}
    ${D.classes.map((c, ci) => { const all = S.filter(x => x.ci === ci), canon = all.filter(x => !x.a.fan), fan = all.filter(x => x.a.fan);
      return `<section class="csec"><div class="cblk"><h2>${tl('aboutClassHead', { class: c.name, n: all.length }) || esc(c.name)}</h2><div class="crow">${canon.concat(fan).map(showMini).join('')}</div></div>${rt(c.desc)}<p class="small muted">${[c.trad ? esc(c.trad) : '', c.from && tl('aboutBirthdays') ? tl('aboutBirthdays', { date: mmdd(c.from) }) : '', tl('aboutNames', { stem: c.stem })].filter(Boolean).join(' · ')}</p></section>`; }).join('')}`;
  }
  app.innerHTML = `<div class="c"><h2>${titles[k] || titles.classes}</h2>${tabs}${b}</div>`;
}

/* ---------- copy ---------- */
const out = $('out'), outt = $('outt');
$('outx').onclick = () => out.classList.remove('show');
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); if (btn.classList.contains('imgbtn')) { btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400); } else { const o = btn.textContent; btn.textContent = EEZ.text(D, 'signCopied'); setTimeout(() => btn.textContent = o, 1400); } }
  catch (e) { outt.value = text; out.classList.add('show'); outt.focus(); outt.select(); }
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,a');
  if (e.target === sm || (t && t.id === 'smx')) { closeSign(); return; }
  if (!t) return;
  const ds = t.dataset;
  if (ds.nav) step(+ds.nav);
  else if (ds.sym) { SYM = ds.sym; openSign(SIGN); }
  else if (ds.act) {
    const a = ds.act;
    if (a === 'restart') { T = null; baseHash = null; if (location.hash === '#test') { e.preventDefault(); route(); } }
    else if (a === 'csvg') { const x = BY[(t.closest('[data-sign]') || {}).dataset?.sign || SIGN]; copy(sg(x, { size: 512, style: SYM, xmlns: true }), t); }
    else if (a === 'clink') copy(location.href, t);
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.type === 'radio' && t.closest('.qq')) { t.closest('.qq').classList.remove('miss'); const f = t.closest('form'); if (f && !f.querySelector('.qq.miss')) f.querySelector('.qerr').hidden = true; }
  else if (['fq', 'fs', 'fa', 'ffan'].includes(t.id)) {
    F.q = $('fq').value; F.s = $('fs').value; F.a = $('fa').value; F.fan = $('ffan').checked; list();
  }
});
document.addEventListener('click', e => { const j = e.target.closest('[data-gojump]'); if (!j) return; const el = document.getElementById(j.dataset.gojump); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
document.addEventListener('submit', e => { const f = e.target.closest('.qform'); if (f) { e.preventDefault(); submitStep(f); } });
document.addEventListener('keydown', e => {
  if (sm.hidden) return;
  if (e.key === 'Escape') closeSign();
  else if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) step(e.key === 'ArrowLeft' ? -1 : 1);
});

/* ---------- routing: base page + sign pop-up ---------- */
let baseHash = null;
function renderBase(h) {
  if (h == null) return;
  if (h === 'test') vTest(); else if (h === 'allsigns') vAll(); else if (h === 'credits') vCredits(); else if (h.startsWith('yoursign-')) vResult(h.slice(9)); else if (h.startsWith('about-')) vAbout(h.slice(6)); else vHome();
}
function navMark() {
  const n = (baseHash || '').startsWith('about') ? 'about' : (baseHash || '').startsWith('yoursign-') ? 'test' : (baseHash || '');
  document.querySelectorAll('.top nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.n === n));
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('sign-')) { if (baseHash == null) { baseHash = ''; renderBase(''); } navMark(); openSign(h.slice(5)); return; }
  hideSign();
  if (h !== baseHash) { baseHash = h; renderBase(h); window.scrollTo(0, 0); }
  navMark();
}

/* ---------- live preview from the editor ---------- */
window.addEventListener('message', e => {
  if (e.source !== window.parent || !e.data || e.data.type !== 'eez-preview') return;
  D = e.data.data; build(); chrome(); T = null;
  renderBase(baseHash);
  if (SIGN) openSign(SIGN);
  if (e.data.hash != null && e.data.hash !== location.hash.slice(1)) location.hash = e.data.hash;
});

build(); chrome();
addEventListener('hashchange', route);
route();
if (window.parent !== window) window.parent.postMessage({ type: 'eez-ready' }, '*');
})();
