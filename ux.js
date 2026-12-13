/* Semaname — kullanım katmanı: alt çubuk (mobil), görünüm paneli (yazı boyutu, tema), klavye gezinmesi,
 * odak yönetimi, kart paylaşımı, ana ekrana ekleme / çevrimdışı. Yalnızca DOM ile çalışır; hesap koduna dokunmaz. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const ROOT = document.documentElement;

  // ---- tema ve yazı boyutu
  const ZOOMS = [0.9, 1, 1.12, 1.25, 1.4];
  let theme = LS.get('semaname.tema') || 'light', zi = Math.max(0, Math.min(ZOOMS.length - 1, parseInt(LS.get('semaname.yazi') || '1', 10)));
  if (isNaN(zi)) zi = 1;
  function applyTheme() {
    const dark = theme === 'dark' || (theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) ROOT.dataset.theme = 'dark'; else delete ROOT.dataset.theme;
    const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#151613' : '#FBFBF9';
  }
  function applyZoom() { ROOT.style.setProperty('--zoom', ZOOMS[zi]); }
  applyTheme(); applyZoom();
  // Slogan yalnızca ilk ziyarette görünür (mobilde yer açar)
  if (LS.get('semaname.gordu')) ROOT.classList.add('seen'); else LS.set('semaname.gordu', '1');
  if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (theme === 'auto') applyTheme(); }); } catch (e) {}

  // ---- ana ekrana ekle
  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; syncSheet(); });
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

  // ---- görünüm paneli
  const sheet = document.createElement('div');
  sheet.className = 'vsheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Görünüm ve ayarlar');
  const FB = 'https://github.com/lilithtunnel/semaname/issues/new?title=' + encodeURIComponent('Geri bildirim: ') + '&body=' + encodeURIComponent('Ne yapmaya çalışıyordun?\n\nNe oldu?\n\nNe olmasını beklerdin?\n\n(Cihaz ve tarayıcı: )');
  sheet.innerHTML = `<div class="vsheet-in">
    <h2>Ayarlar ve görünüm</h2>
    <div class="vrow" role="group" aria-label="Sayfalar"><span>Hesabım</span><a class="btn" href="#hesapla" data-go>Doğum bilgilerim</a><a class="btn" href="#ayarlar" data-go>Yedek</a></div>
    <div class="vrow" role="group" aria-label="Yazı boyutu"><span>Yazı boyutu</span><button class="btn" type="button" data-z="-1" aria-label="Yazıyı küçült">A−</button><button class="btn" type="button" data-z="1" aria-label="Yazıyı büyüt">A+</button><b id="v-zpct"></b></div>
    <div class="vrow" role="group" aria-label="Tema"><span>Tema</span><button class="btn" type="button" data-t="light">Açık</button><button class="btn" type="button" data-t="dark">Koyu</button><button class="btn" type="button" data-t="auto">Cihaz</button></div>
    <div class="vrow" role="group" aria-label="Uzman"><span>Uzman</span><button class="btn" type="button" data-x="1">Teknik sekmeleri göster</button></div>
    <div class="vrow" id="v-install" hidden><span>Uygulama</span><button class="btn" type="button" id="v-add">Ana ekrana ekle</button><p class="muted" id="v-ios" hidden>Paylaş menüsünden “Ana Ekrana Ekle”yi seç.</p></div>
    <div class="vrow"><span>Bir sorun mu var?</span><a class="btn" href="${FB}" target="_blank" rel="noopener">Geri bildirim</a></div>
    <div class="vrow"><button class="btn solid" type="button" id="v-close">Kapat</button></div>
  </div>`;
  document.body.appendChild(sheet);
  let lastFocus = null;
  function syncSheet() {
    $('#v-zpct').textContent = Math.round(ZOOMS[zi] * 100) + '%';
    for (const b of $$('[data-t]', sheet)) b.setAttribute('aria-pressed', String(b.dataset.t === theme));
    const rb = $('#read-btn'), card = !rb || rb.getAttribute('aria-pressed') === 'true';
    for (const b of $$('[data-r]', sheet)) b.setAttribute('aria-pressed', String((b.dataset.r === 'card') === card));
    const eb = $('#expert-btn'); const xb = $('[data-x]', sheet); if (eb && xb) { const on = eb.getAttribute('aria-pressed') === 'true'; xb.setAttribute('aria-pressed', String(on)); xb.textContent = on ? 'Teknik sekmeler açık' : 'Teknik sekmeleri göster'; }
    const inst = $('#v-install'); const can = !!deferred, ios = isIOS && !standalone();
    inst.hidden = !(can || ios) || !!standalone(); $('#v-add').hidden = !can; $('#v-ios').hidden = can || !ios;
    $('[data-z="-1"]', sheet).disabled = zi === 0; $('[data-z="1"]', sheet).disabled = zi === ZOOMS.length - 1;
  }
  function openSheet() { lastFocus = document.activeElement; syncSheet(); sheet.hidden = false; const b = $('#v-close'); if (b) b.focus(); }
  function closeSheet() { sheet.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  sheet.addEventListener('click', e => {
    if (e.target === sheet || e.target.id === 'v-close') return closeSheet();
    if (e.target.closest('a[data-go]')) { lastFocus = null; sheet.hidden = true; return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z) { zi = Math.max(0, Math.min(ZOOMS.length - 1, zi + (+b.dataset.z))); LS.set('semaname.yazi', String(zi)); applyZoom(); }
    if (b.dataset.t) { theme = b.dataset.t; LS.set('semaname.tema', theme); applyTheme(); }
    if (b.dataset.r) { const rb = $('#read-btn'); if (rb && (rb.getAttribute('aria-pressed') === 'true') !== (b.dataset.r === 'card')) rb.click(); }
    if (b.dataset.x) { const eb = $('#expert-btn'); if (eb) eb.click(); }
    if (b.id === 'v-add' && deferred) { deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; syncSheet(); }); }
    setTimeout(syncSheet, 30);
  });
  sheet.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('button:not([disabled]):not([hidden]), a[href]', sheet).filter(x => x.offsetParent); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
  const dbtn = $('#view-btn-d'); if (dbtn) dbtn.addEventListener('click', openSheet);
  const mbtn = $('#view-btn-m'); if (mbtn) mbtn.addEventListener('click', openSheet);

  // ---- alt çubuk (mobil)
  const ICON = {
    dunya: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    kisisel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    detay: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/></svg>',
    sec: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/></svg>',
    kutu: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9" width="16" height="11"/><path d="M3 9h18V6H3zM12 6v14"/></svg>',
    an: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5"/><rect x="13.5" y="4" width="6.5" height="6.5"/><rect x="4" y="13.5" width="6.5" height="6.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5"/></svg>',
    ayar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
    aa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>'
  };
  const bn = document.createElement('nav'); bn.className = 'bnav'; bn.setAttribute('aria-label', 'Ana bölümler');
  const ITEMS = [['dunya', 'Genel'], ['kisisel', 'Kişisel'], ['sec', 'Seç'], ['detay', 'Detay'], ['kutu', 'Sorular'], ['more', 'Daha fazla']];
  bn.innerHTML = ITEMS.map(([g, l]) => `<button type="button" data-bg="${g}" aria-pressed="false">${ICON[g]}<span>${l}</span></button>`).join('');
  document.body.appendChild(bn);
  const MORE = [['kartlar', 'Kartlar'], ['deneysel', 'Deneysel'], ['zodyak', 'Zodyak'], ['sonuc', 'Sonuç'], ['sinama', 'Sınama'], ['mitoloji', 'Mitoloji'], ['dekan', 'Dekan'], ['satranc', 'Menzil'], ['diger', 'Diğer']];
  const mm = document.createElement('div'); mm.className = 'bmore'; mm.hidden = true;
  mm.innerHTML = MORE.map(([g, l]) => `<button type="button" data-mg="${g}">${l}</button>`).join('');
  document.body.appendChild(mm);
  const mc = document.createElement('style');
  mc.textContent = '.bmore{position:fixed;left:8px;right:8px;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;gap:4px;background:var(--paper);border:1px solid var(--hair);padding:6px}.bmore[hidden]{display:none}.bmore button{flex:1;background:none;border:0;padding:12px 4px;font:500 15px var(--font-body);color:var(--ink);cursor:pointer}.bmore button[aria-pressed="true"]{color:var(--rubric);text-decoration:underline;text-underline-offset:4px}@media(min-width:761px){.bmore{display:none!important}}';
  document.head.appendChild(mc);
  mm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const g = $(`.groups [data-group="${b.dataset.mg}"]`); mm.hidden = true; if (g) g.click(); });
  document.addEventListener('click', e => { if (!mm.hidden && !e.target.closest('.bmore, [data-bg="more"]')) mm.hidden = true; });
  bn.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.bg === 'aa') return openSheet();
    if (b.dataset.bg === 'more') { for (const m of $$('[data-mg]', mm)) { const x = $(`.groups [data-group="${m.dataset.mg}"]`); m.hidden = !x || x.hidden; } mm.hidden = !mm.hidden; return; }
    mm.hidden = true;
    const g = $(`.groups [data-group="${b.dataset.bg}"]`); if (g) g.click();
  });
  function syncBn() {
    const on = MORE.some(([g]) => { const x = $(`.groups [data-group="${g}"]`); return x && x.getAttribute('aria-pressed') === 'true'; });
    for (const b of $$('[data-bg]', bn)) {
      if (b.dataset.bg === 'more') { b.setAttribute('aria-pressed', String(on)); continue; }
      for (const m of $$('[data-mg]', mm)) { const x = $(`.groups [data-group="${m.dataset.mg}"]`); m.setAttribute('aria-pressed', x ? x.getAttribute('aria-pressed') || 'false' : 'false'); }
      const g = $(`.groups [data-group="${b.dataset.bg}"]`); if (!g) continue;
      b.setAttribute('aria-pressed', g.getAttribute('aria-pressed') || 'false');
      if (g.dataset.new) b.dataset.new = g.dataset.new; else b.removeAttribute('data-new');
    }
  }
  const gn = $('.groups'); if (gn) new MutationObserver(syncBn).observe(gn, { attributes: true, subtree: true, attributeFilter: ['aria-pressed', 'data-new'] });
  syncBn();

  // ---- klavye: sekme listesinde ok tuşları
  document.addEventListener('keydown', e => {
    const t = e.target.closest && e.target.closest('[role=tab]'); if (!t || e.altKey || e.ctrlKey || e.metaKey) return;
    const tabs = $$('[role=tab]').filter(b => !b.hidden); const i = tabs.indexOf(t); if (i < 0) return;
    let j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
    if (j < 0) return; e.preventDefault(); tabs[j].click(); setTimeout(() => { const nb = $$('[role=tab]').find(b => b.getAttribute('aria-selected') === 'true'); if (nb) nb.focus(); }, 30);
  });

  // ---- odak ve sayfa başlığı: sekme değişince panel duyurulur
  let first = true;
  function announce() {
    const p = $('.panel:not([hidden])'), tb = $('[role=tab][aria-selected=true]'); if (!p) return;
    document.title = (tb ? tb.textContent.trim() + ' · ' : '') + 'Semaname';
    if (first) { first = false; return; }
    p.setAttribute('tabindex', '-1'); try { p.focus({ preventScroll: true }); } catch (e) {}
  }
  window.addEventListener('hashchange', () => setTimeout(announce, 60));
  setTimeout(announce, 400);

  // ---- kart paylaşımı (yalnızca genel sekmeler: kişisel veri içermez)
  const SHARE_PANELS = ['tab-dunya', 'tab-dunyayil'];
  function textOfCard(host) {
    const els = $$('.dk-on', host); if (!els.length) return null;
    const clean = el => { const c = el.cloneNode(true); c.querySelectorAll('summary, button, .entry-tech, .entry-n, .meta, svg, .dk-nav, .dk-bar').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
    const hd = els[0].querySelector('.entry-t, h3, h4, strong, b'); let title = hd ? hd.textContent.replace(/\s+/g, ' ').trim() : '';
    const raw = els.map(clean).join(' ');
    if (!title) { const m = raw.match(/^.{10,100}?[.!?](\s|$)/); title = m ? m[0].trim() : raw.slice(0, 70); }
    let body = raw.startsWith(title) ? raw.slice(title.length).trim() : raw;
    return { title, body };
  }
  function wrap(ctx, text, maxW) {
    const out = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line); return out;
  }
  async function shareCard(host, btn) {
    const c = textOfCard(host); if (!c) return;
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const F = "'Newsreader',Georgia,'Times New Roman',serif";
    x.fillStyle = '#FBFBF9'; x.fillRect(0, 0, W, H); x.strokeStyle = '#151515'; x.lineWidth = 3; x.strokeRect(40, 40, W - 80, H - 80);
    x.fillStyle = '#A8241A'; x.font = `600 28px ${F}`; x.fillText('SEMANAME · GÖKYÜZÜNDE GÖRÜNEN ANLAM', 90, 120);
    x.fillStyle = '#72726C'; x.font = `400 28px ${F}`; x.fillText(new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' }).format(new Date()), 90, 165);
    x.fillStyle = '#151515'; x.font = `600 62px ${F}`; let y = 270;
    for (const l of wrap(x, c.title, W - 180).slice(0, 4)) { x.fillText(l, 90, y); y += 76; }
    y += 20; x.fillStyle = '#3D3D3A'; x.font = `400 40px ${F}`;
    let lines = wrap(x, c.body, W - 180); const max = Math.floor((H - 200 - y) / 58);
    if (lines.length > max) { lines = lines.slice(0, max); lines[max - 1] = lines[max - 1].replace(/[\s.,;:]*$/, '') + '…'; }
    for (const l of lines) { x.fillText(l, 90, y); y += 58; }
    x.fillStyle = '#72726C'; x.font = `400 26px ${F}`; x.fillText('Yorum, kişisel doğum verisi içermez.', 90, H - 90);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) return;
    const file = new File([blob], 'semaname-kart.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: c.title }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'semaname-kart.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    if (btn) { const o = btn.textContent; btn.textContent = 'İndirildi'; setTimeout(() => { btn.textContent = o; }, 1800); }
  }
  function addShare() {
    for (const bar of $$('.dk-bar')) {
      if (bar.querySelector('.dk-share')) continue;
      const pn = bar.closest('.panel'); if (!pn || !SHARE_PANELS.includes(pn.id)) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'dk-share'; b.textContent = 'Paylaş'; b.setAttribute('aria-label', 'Bu kartı görsel olarak paylaş');
      b.addEventListener('click', () => shareCard(bar.nextElementSibling, b)); bar.appendChild(b);
    }
  }
  let shT = 0; new MutationObserver(() => { clearTimeout(shT); shT = setTimeout(addShare, 150); }).observe(document.body, { childList: true, subtree: true });
  addShare();

  // ---- çevrimdışı / ana ekran (yalnızca kendi alan adında, manifest varsa)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && $('link[rel=manifest]')) {
    window.addEventListener('load', () => { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} });
  }
})();

/* çember ve kadranlar: tıklayınca tam ekran */
(function () {
  const SEL = 'svg.wheel-svg, svg.dial-svg';
  let ov = null;
  function close() { if (ov) { ov.remove(); ov = null; document.body.style.overflow = ''; } }
  function open(svg) {
    close();
    ov = document.createElement('div'); ov.className = 'zoom-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Tam ekran görünüm');
    const c = svg.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); c.removeAttribute('tabindex'); c.classList.add('zoom-svg');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'zoom-x'; b.setAttribute('aria-label', 'Kapat'); b.textContent = '×';
    const today = !!svg.closest('#dw-wheel'), q = id => { const e = document.getElementById(id); return e ? e.innerHTML : ''; };
    const T = !today && svg.dataset.wid && window.SemWheelTables ? window.SemWheelTables(svg.dataset.wid) : null;
    if (T) {
      ov.classList.add('zoom-3');
      const g = document.createElement('div'); g.className = 'zoom-g';
      const l = document.createElement('div'); l.className = 'zoom-l'; l.innerHTML = '<span class="kicker">Liste</span><h3>Açılar</h3>' + T.asp;
      const r = document.createElement('div'); r.className = 'zoom-r'; r.innerHTML = '<span class="kicker">Cetvel</span><h3>Konumlar</h3>' + T.pos;
      g.appendChild(l); g.appendChild(c); g.appendChild(r); ov.appendChild(g);
    } else if (today) {
      ov.classList.add('zoom-3');
      const g = document.createElement('div'); g.className = 'zoom-g';
      const l = document.createElement('div'); l.className = 'zoom-l'; l.innerHTML = '<span class="kicker">Liste</span><h3>Açılar</h3>' + q('dw-asp') + '<div class="zoom-par">' + q('dw-par') + '</div>';
      const r = document.createElement('div'); r.className = 'zoom-r'; r.innerHTML = '<span class="kicker">Cetvel</span><h3>Konumlar</h3>' + q('dw-pos');
      g.appendChild(l); g.appendChild(c); g.appendChild(r); ov.appendChild(g);
    } else ov.appendChild(c);
    ov.appendChild(b);
    ov.addEventListener('click', e => {
      if (e.target.closest('.zoom-l, .zoom-r')) {
        const tr = e.target.closest('tr.asp-go');
        if (tr && window.SemDeckGo && document.getElementById('dw-read')) { const i = +tr.dataset.i; close(); window.SemDeckGo(document.getElementById('dw-read'), i); }
        return;
      }
      close();
    });
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  }
  document.addEventListener('click', e => {
    const svg = e.target.closest && e.target.closest(SEL);
    if (!svg || svg.closest('.zoom-ov')) return;
    if (e.target.closest('[data-ura], a, button')) return;
    open(svg);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && ov) { close(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches(SEL) && !e.target.closest('.zoom-ov')) { e.preventDefault(); open(e.target); }
  });
  const st = document.createElement('style');
  st.textContent = 'svg.wheel-svg,svg.dial-svg{cursor:zoom-in}' +
    '.zoom-ov{position:fixed;inset:0;z-index:9999;background:var(--paper,#fafaf8);display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out}' +
    '.zoom-svg{width:min(96vw,96vh)!important;height:min(96vw,96vh)!important;max-width:none!important;max-height:none!important;margin:0!important}' +
    '.zoom-3{overflow:auto;align-items:flex-start;cursor:default;padding:56px 32px 32px}' +
    '.zoom-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;width:100%;max-width:1700px;margin:0 auto}' +
    '.zoom-3 .zoom-svg{width:100%!important;height:auto!important;padding:0 26px;box-sizing:border-box;cursor:zoom-out}' +
    '.zoom-l,.zoom-r{font-size:14px;color:var(--ink,#111)}.zoom-l{padding-right:26px;border-right:1px solid var(--hair,#ddd)}.zoom-r{padding-left:26px;border-left:1px solid var(--hair,#ddd)}' +
    '.zoom-g td,.zoom-g th{white-space:nowrap}.zoom-g .asp-list{table-layout:fixed}.zoom-r td,.zoom-r th{white-space:normal}.zoom-r table{width:100%}.zoom-g h3{font:500 24px/1.18 var(--font-serif,serif);margin:4px 0 12px}.zoom-par{margin-top:18px}' +
    '@media(max-width:1100px){.zoom-g{grid-template-columns:minmax(0,1fr)}.zoom-3 .zoom-svg{order:-1;padding:0;margin-bottom:22px!important}.zoom-l,.zoom-r{padding:0;border:0;margin-bottom:22px}.zoom-3{padding:52px 16px 24px}}' +
    '.zoom-x{position:absolute;top:10px;right:14px;font-size:30px;line-height:1;background:none;border:0;color:var(--ink,#111);cursor:pointer;padding:6px 10px}';
  document.head.appendChild(st);
})();
