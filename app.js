/* Semaname — arayüz katmanı (v0.2, basılı almanak) */
(function () {
  'use strict';
  const C = window.AstroCore, Y = window.Yorum;
  const boot = document.getElementById('boot');
  if (!window.Astronomy || !C || !Y) { if (boot) boot.textContent = 'Hesap kütüphanesi yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; return; }

  // ------------------------------------------------------------ yardımcılar
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GL = t => `<span class="gl">${t}</span>`;
  const G = k => (C.GLYPH[k] && k !== 'ASC' && k !== 'MC' ? GL(C.GLYPH[k]) + ' ' : '');
  const SG = s => GL(C.SIGN_GLYPH[s]);
  const NM = k => C.NAMES[k] || k;
  const SH = k => C.SHORT[k] || k;
  const LOT = { Spirit: 'Ruh', Fortune: 'Talih' };
  const n1 = (x, d) => x.toFixed(d == null ? 1 : d).replace('.', ',');
  function dms(lon) {
    const x = C.norm(lon), s = Math.floor(x / 30), r = x - s * 30;
    const d = Math.floor(r), m = Math.min(59, Math.floor((r - d) * 60 + 1e-7));
    return { s, d, m, t: d + '°' + String(m).padStart(2, '0') + '′' };
  }
  const pos = lon => { const p = dms(lon); return `${SG(p.s)}&#8239;<span class="lnum">${p.t}</span>`; };
  const posL = lon => { const p = dms(lon); return `${SG(p.s)} ${C.SIGNS[p.s]} <span class="lnum">${p.t}</span>`; };
  const aspG = k => { const a = C.ASP[k]; return `<span class="asp${a.kind === 'hard' ? ' a-hard' : ''}" title="${a.name}">${a.glyph}</span>`; };
  const aspN = k => C.ASP[k].name.toLocaleLowerCase('tr-TR');
  const F = {
    d: new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }),
    dm: new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }),
    dml: new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' }),
    dl: new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
    dt: new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    my: new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' }),
    wd: new Intl.DateTimeFormat('tr-TR', { weekday: 'long' }),
    long: new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })
  };
  const D = ut => C.dateFromUt(ut);
  const fd = ut => F.d.format(D(ut));
  const fdl = ut => F.dl.format(D(ut));
  const fdt = ut => F.dt.format(D(ut));
  const sameYear = ut => D(ut).getFullYear() === new Date().getFullYear();
  const fdx = ut => sameYear(ut) ? F.dm.format(D(ut)) : fd(ut);
  const fdxl = ut => sameYear(ut) ? F.dml.format(D(ut)) : fdl(ut);
  const yrs = days => days / 365.2422;
  const store = {
    get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama yok */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* depolama yok */ } }
  };

  function parseCoord(str, isLat) {
    const s = String(str || '').trim().toUpperCase().replace(/,/g, '.');
    if (!s) return NaN;
    let neg = s.charAt(0) === '-';
    const L = (s.match(/[NSEWKGDB]/) || [])[0];
    if (L && (isLat ? 'SG' : 'WB').includes(L)) neg = !neg;
    const n = s.match(/\d+(?:\.\d+)?/g);
    if (!n) return NaN;
    const v = +n[0] + (n[1] ? +n[1] / 60 : 0) + (n[2] ? +n[2] / 3600 : 0);
    return neg ? -v : v;
  }
  function fmtCoord(v, isLat) {
    const a = Math.abs(v); let d = Math.floor(a), m = Math.round((a - d) * 60);
    if (m === 60) { d++; m = 0; }
    return `${d}°${String(m).padStart(2, '0')}′${isLat ? (v >= 0 ? 'K' : 'G') : (v >= 0 ? 'D' : 'B')}`;
  }
  const PEAK_TXT = { 10: "zirve · Talih’ten 10.", 1: "Talih’in burcu", 7: "Talih’ten 7.", 4: "Talih’ten 4." };
  const peak = p => p ? ` <span class="pk${p === 10 ? ' p10' : ''}">${PEAK_TXT[p]}</span>` : '';
  const lbB = lb => lb ? ' <span class="lb">bağın çözülmesi</span>' : '';

  // ------------------------------------------------------------ durum
  const NOWP = (() => { const n = new Date(), z = x => String(x).padStart(2, '0'); return { d: `${n.getFullYear()}-${z(n.getMonth() + 1)}-${z(n.getDate())}`, t: `${z(n.getHours())}:${z(n.getMinutes())}`, z: String(-n.getTimezoneOffset() / 60) }; })();
  const DEFAULTS = {
    name: '', date: '', time: '', noTime: '', tz: '3', place: '', lat: '', lon: '',
    srPlace: 'İstanbul', srLat: '41°01′K', srLon: '28°58′D', hsys: 'P', node: 'true', zrYear: '360', orb: '1'
  };
  const KEY = 'ongoru-makinesi-v1';
  // Sayfa boş açılır. Okur "Hesapla" ile doğum bilgisini girince bu tarayıcıda saklanır (başka hiçbir yere gitmez).
  // Doğum verisi yokken hesaplar anın haritasıyla (İstanbul) yapılır, kişisel sekmeler kapalı kalır.
  const PREF_KEYS = ['hsys', 'node', 'zrYear', 'orb'];
  const BIRTH_KEYS = ['name', 'date', 'time', 'noTime', 'tz', 'place', 'lat', 'lon', 'srPlace', 'srLat', 'srLon'];
  const prefsOf = o => Object.fromEntries(PREF_KEYS.filter(k => o && o[k] != null).map(k => [k, o[k]]));
  const birthOf = o => Object.fromEntries(BIRTH_KEYS.filter(k => o && o[k] != null).map(k => [k, o[k]]));
  // doğum bilgisi geçmişi: önceki / sonraki
  const HKEY = 'sem-hist';
  const histGet = () => { const h = store.get(HKEY); return h && Array.isArray(h.list) ? h : { list: [], i: -1 }; };
  const histSig = o => [o.name, o.date, o.time, o.noTime, o.tz, o.place, o.lat, o.lon].join('|');
  function histPush(o) {
    const h = histGet(), b = birthOf(o), cur = h.list[h.i];
    if (cur && histSig(cur) === histSig(b)) { h.list[h.i] = b; }
    else { h.list = h.list.slice(0, h.i + 1); h.list.push(b); if (h.list.length > 30) h.list.shift(); h.i = h.list.length - 1; }
    store.set(HKEY, h);
  }
  const histNav = (d, el) => {
    const h = histGet(), j = h.i + d, e = h.list[j];
    if (!e) {
      if (d > 0 && HAS) { randomChart(true); return; }
      if (el) { const t = el.textContent; el.textContent = d < 0 ? 'önceki yok' : 'sonraki yok'; setTimeout(() => { el.textContent = t; }, 1400); }
      return;
    }
    h.i = j; store.set(HKEY, h);
    S = Object.assign({}, S, e); HAS = true;
    store.set(KEY, Object.assign(prefsOf(S), birthOf(S)));
    Q_UT = null; compute(); renderAll(); applyGate(); fillForm();
  };
  const histLinks = () => {
    return ['<a href="#" class="calc-link" data-hist="-1">önceki</a>', '<a href="#" class="calc-link" data-hist="1">sonraki</a>'];
  };
  function momentS() {
    const d = new Date(Date.now() + 3 * 3600000), p = n => String(n).padStart(2, '0');
    return { name: 'Anlık harita', date: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`, time: `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`, tz: '3', place: 'İstanbul', lat: '41°01′K', lon: '28°58′D' };
  }
  const STORED = store.get(KEY);
  let HAS = !!(STORED && STORED.date && STORED.time && STORED.lat && STORED.lon);
  let S = Object.assign({}, DEFAULTS, prefsOf(STORED), HAS ? birthOf(STORED) : momentS());
  let N = null, NOW = 0, SNAP = null, EV = null, NEXT_SR = null, Q_UT = null, Q_SNAP = null, YEAR_TH = null;

  function birthUt(s) {
    const [y, m, d] = s.date.split('-').map(Number);
    const [hh, mm] = s.time.split(':').map(Number);
    return C.utFromDate(new Date(Date.UTC(y, m - 1, d, hh, mm) - parseFloat(String(s.tz).replace(',', '.')) * 3600000));
  }
  const srOpts = () => ({ srLat: parseCoord(S.srLat, true), srLon: parseCoord(S.srLon, false), hsys: S.hsys });
  const chartSig = () => [S.date, S.time, S.tz, S.lat, S.lon, S.hsys, S.node, S.zrYear, S.orb].join('|');

  function compute() {
    C.configure({ node: S.node, zrYear: parseFloat(S.zrYear), hsys: S.hsys, transitOrb: parseFloat(S.orb) });
    N = C.chart({ ut: birthUt(S), lat: parseCoord(S.lat, true), lon: parseCoord(S.lon, false), hsys: S.hsys });
    NOW = C.utFromDate(new Date());
    SNAP = C.snapshot(N, NOW, srOpts());
    const o = srOpts(), y = new Date().getUTCFullYear();
    NEXT_SR = C.solarReturn(N, y, o.srLat, o.srLon, S.hsys);
    if (NEXT_SR && NEXT_SR.ut < NOW - 1) NEXT_SR = C.solarReturn(N, y + 1, o.srLat, o.srLon, S.hsys);
    EV = null; YEAR_TH = null; REP_EV = {}; REP_SN = {};
  }

  // ------------------------------------------------------------ levha (çark)
  function spread(items, minSep) {
    const a = items.map(o => Object.assign({}, o, { d: o.lon }));
    const n = a.length;
    for (let it = 0; it < 150 && n > 1; it++) {
      a.sort((x, y) => x.d - y.d);
      let moved = false;
      for (let i = 0; i < n; i++) {
        const p = a[i], q = a[(i + 1) % n];
        const gap = i === n - 1 ? q.d + 360 - p.d : q.d - p.d;
        if (gap < minSep - 1e-6) { const push = (minSep - gap) / 2; p.d = C.norm(p.d - push); q.d = C.norm(q.d + push); moved = true; }
      }
      if (!moved) break;
    }
    return a;
  }
  // Tam ekran çarkta solda açılar, sağda konumlar: çarkın verisi kayıt altında tutulur, tabloları buradan kurulur.
  const WHEELS = new Map(); let WHEEL_N = 0;
  window.SemWheelTables = (wid, lim) => {
    const c = WHEELS.get(+wid); if (!c || !c.pts) return null;
    const ord = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'Earth', 'Fortune'].filter(k => c.pts[k]);
    const pos_ = `<table><thead><tr><th>Nokta</th><th>Konum</th><th class="r">Ev</th></tr></thead><tbody>${ord.map(k => `<tr><td>${G(k)}${NM(k)}${c.pts[k].retro ? ' <span class="muted">R</span>' : ''}</td><td>${pos(c.pts[k].lon)}</td><td class="r">${c.pts[k].house || ''}</td></tr>`).join('')}</tbody></table>`;
    const ak = (c.aspects || []).filter(a => c.pts[a.a] && c.pts[a.b] && C.ASP[a.asp]).slice().sort((x, y) => x.dev - y.dev).slice(0, lim || 999);
    const asp_ = ak.length ? `<table class="asp-list"><thead><tr><th>Açı</th><th class="r">Orb</th></tr></thead><tbody>${ak.map(a => `<tr><td style="white-space:nowrap">${G(a.a)}${SH(a.a)} ${aspG(a.asp)} ${G(a.b)}${SH(a.b)}</td><td class="r">${n1(a.dev)}°</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Açı yok.</p>';
    return { asp: asp_, pos: pos_ };
  };
  function wheel(c, outer, label) {
    const W = 660, cx = 330, cy = 330, has = !!outer;
    const R0 = 300, R1 = 262, RT = has ? 220 : R1, RH2 = RT - 28, RP = RH2 - 22, RD = RP - 21, RA = has ? 118 : 150;
    const asc = c.houses.asc;
    const ang = lon => Math.PI + (lon - asc) * Math.PI / 180;
    const P = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
    const f = v => v.toFixed(1);
    const line = (l, r1, r2, cls) => { const [a, b] = P(l, r1), [x, y] = P(l, r2); return `<line x1="${f(a)}" y1="${f(b)}" x2="${f(x)}" y2="${f(y)}" class="${cls}"/>`; };
    const circ = (r, cls) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}"/>`;
    const wid = ++WHEEL_N; WHEELS.set(wid, c); if (WHEELS.size > 80) WHEELS.delete(WHEELS.keys().next().value);
    let s = `<svg viewBox="0 0 ${W} ${W}" class="wheel-svg" data-wid="${wid}" role="img" aria-label="${esc(label || 'Doğum haritası çarkı')}">`;
    s += circ(R0 + 4, 'w-bg') + circ(R0 + 4, 'w-line fine') + circ(R0, 'w-line') + circ(R1, 'w-line');
    for (let i = 0; i < 12; i++) {
      s += line(i * 30, R0, R1, 'w-sep');
      const [gx, gy] = P(i * 30 + 15, (R0 + R1) / 2);
      s += `<text x="${f(gx)}" y="${f(gy)}" class="w-sg"><title>${C.SIGNS[i]}</title>${C.SIGN_GLYPH[i]}</text>`;
    }
    for (let d = 0; d < 360; d++) s += line(d, R1, R1 - (d % 10 === 0 ? 8 : d % 5 === 0 ? 5 : 2.5), 'w-tick');
    if (has) s += circ(RT, 'w-line');
    s += circ(RH2, 'w-line fine') + circ(RA, 'w-line hair');
    const cu = c.houses.cusps;
    for (let h = 1; h <= 12; h++) {
      const axis = h === 1 || h === 4 || h === 7 || h === 10;
      s += axis ? line(cu[h], R0, RA, 'w-axis') : line(cu[h], RT, RA, 'w-cusp');
      const next = cu[h === 12 ? 1 : h + 1];
      const mid = cu[h] + C.norm(next - cu[h]) / 2;
      const [hx, hy] = P(mid, (RT + RH2) / 2);
      s += `<text x="${f(hx)}" y="${f(hy)}" class="w-hn">${h}</text>`;
    }
    for (const [t, l] of [['Asc', cu[1]], ['Ic', cu[4]], ['Dsc', cu[7]], ['Mc', cu[10]]]) { const [x, y] = P(l, R0 + 17); s += `<text x="${f(x)}" y="${f(y)}" class="w-ax-l">${t}</text>`; }
    for (const a of c.aspects) {
      const A = C.ASP[a.asp];
      if (A.kind === 'conj' || a.a === 'NorthNode' || a.b === 'NorthNode' || !c.pts[a.a] || !c.pts[a.b]) continue;
      const [x1, y1] = P(c.pts[a.a].lon, RA), [x2, y2] = P(c.pts[a.b].lon, RA);
      const op = Math.max(0.35, 1 - a.dev / A.orb * 0.7).toFixed(2);
      s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="asp-l asp-${A.kind}" opacity="${op}"><title>${NM(a.a)} ${A.name} ${NM(a.b)} (${n1(a.dev)}°)</title></line>`;
    }
    const keys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'Earth', 'Fortune'].filter(k => c.pts[k]);
    for (const it of spread(keys.map(k => ({ k, lon: c.pts[k].lon })), has ? 8 : 7.2)) {
      const p = c.pts[it.k];
      s += line(p.lon, RH2, RH2 - 5, 'w-lead');
      const [x, y] = P(it.d, RP), [dx, dy] = P(it.d, RD);
      const dd = dms(p.lon);
      s += `<g><title>${NM(it.k)} · ${C.SIGNS[dd.s]} ${dd.t}${p.retro ? ' · geri' : ''} · ${p.house}. ev</title><text x="${f(x)}" y="${f(y)}" class="w-pl${it.k === 'Fortune' ? ' lot' : ''}">${C.GLYPH[it.k]}</text><text x="${f(dx)}" y="${f(dy)}" class="w-deg">${dd.d}°${p.retro ? 'r' : ''}</text></g>`;
    }
    if (has) {
      const tk = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].filter(k => outer[k]);
      for (const it of spread(tk.map(k => ({ k, lon: outer[k].lon })), 6.6)) {
        const p = outer[it.k];
        s += line(p.lon, R1, R1 - 6, 'w-lead tr');
        const [x, y] = P(it.d, (R1 + RT) / 2 + 5), [dx, dy] = P(it.d, RT + 7);
        const dd = dms(p.lon);
        s += `<g><title>Transit ${NM(it.k)} · ${C.SIGNS[dd.s]} ${dd.t}${p.retro ? ' · geri' : ''} · haritanın ${p.house}. evi</title><text x="${f(x)}" y="${f(y)}" class="w-pl w-tr">${C.GLYPH[it.k]}</text><text x="${f(dx)}" y="${f(dy)}" class="w-deg w-trdeg">${dd.d}°${p.retro ? 'r' : ''}</text></g>`;
      }
    }
    return s + '</svg>';
  }

  // ------------------------------------------------------------ tetikleyici kayıtları
  const GROUPS = [
    ['transit', 'Transit'], ['fast', 'Hızlı transit'], ['ingress', 'Giriş'], ['station', 'İstasyon'], ['eclipse', 'Tutulma'],
    ['prog', 'Progresyon'], ['sa', 'Güneş arkı'], ['zr', 'Salınım'], ['prof', 'Profeksiyon'], ['firdar', 'Firdar']
  ];
  const GLABEL = Object.fromEntries(GROUPS);
  function group(e) {
    if (e.tech === 'transit') return e.fast ? 'fast' : 'transit';
    if (e.tech === 'ingress' || e.tech === 'house') return 'ingress';
    if (e.tech.indexOf('prog') === 0) return 'prog';
    if (e.tech.indexOf('prof') === 0) return 'prof';
    return e.tech;
  }
  const ECL = { total: 'Tam', annular: 'Halkalı', partial: 'Parçalı', penumbral: 'Yarıgölge' };
  function describe(e) {
    const m = [];
    let t = '';
    switch (e.tech) {
      case 'transit': {
        t = `${G(e.body)}${SH(e.body)} ${aspG(e.asp)} haritandaki ${G(e.target)}${NM(e.target)}`;
        if (e.pass) m.push(e.passes > 1 ? `geçiş ${e.pass}/${e.passes}` : 'tek geçiş');
        else if (e.pass === 0) m.push(`kesinleşmeden döner, en yakın ${n1(e.near)}°`);
        if (e.retro) m.push('geri harekette');
        const w = (e.wins || []).find(x => e.ut >= x[0] - 1e-3 && e.ut <= x[1] + 1e-3);
        if (w) m.push(`${String(S.orb).replace('.', ',')}° etki ${fdx(w[0])} – ${fdx(w[1])}`);
        if (e.passes > 1) m.push('geçişler ' + e.hits.map(fdx).join(', '));
        break;
      }
      case 'ingress': t = `${G(e.body)}${SH(e.body)} ${SG(e.sign)} ${C.SIGNS[e.sign]} burcuna ${e.retro ? 'döner' : 'girer'}`; break;
      case 'house': t = `${G(e.body)}${SH(e.body)} haritanın ${e.house}. evine ${e.retro ? 'döner' : 'girer'}`; break;
      case 'station': t = `${G(e.body)}${SH(e.body)} ${e.dir === 'R' ? 'geri' : 'ileri'} istasyon · ${pos(e.lon)}`; break;
      case 'eclipse': t = `${ECL[e.kind] || ''} ${e.solar ? 'Güneş' : 'Ay'} tutulması · ${pos(e.lon)}`; m.push(`haritanın ${e.house}. evi`); break;
      case 'prog': t = `İlerletilmiş ${G(e.body)}${SH(e.body)} ${aspG(e.asp)} haritandaki ${G(e.target)}${NM(e.target)}`; break;
      case 'progAngle': t = `İlerletilmiş ${e.body === 'ASC' ? 'Yükselen' : 'MC'} ${aspG(e.asp)} haritandaki ${G(e.target)}${NM(e.target)}`; break;
      case 'progIngress': t = `İlerletilmiş ${e.body === 'Moon' ? G('Moon') + 'Ay' : e.body === 'ASC' ? 'Yükselen' : 'MC'} ${SG(e.sign)} ${C.SIGNS[e.sign]} burcuna girer`; break;
      case 'progHouse': t = `İlerletilmiş ${G('Moon')}Ay haritanın ${e.house}. evine girer`; break;
      case 'progPhase': t = `İlerletilmiş ${e.phase} · ${pos(e.lon)}`; break;
      case 'sa': t = `Güneş arkı ${G(e.body)}${e.body === 'ASC' ? 'Yükselen' : SH(e.body)} ${aspG(e.asp)} haritandaki ${G(e.target)}${NM(e.target)}`; break;
      case 'profYear': t = `Yeni profeksiyon yılı · ${e.house}. ev · ${SG(e.sign)} ${C.SIGNS[e.sign]}`; m.push(`${e.age} yaş, yılın lordu ${G(e.lord)}${SH(e.lord)}`); break;
      case 'profMonth': t = `Aylık profeksiyon · ${SG(e.sign)} ${C.SIGNS[e.sign]} · ${e.house}. ev`; m.push(`ay lordu ${SH(e.lord)}`); break;
      case 'firdar': t = (e.sub && e.sub !== e.major) ? `Firdar alt dönemi · ${G(e.major)}${SH(e.major)} / ${G(e.sub)}${SH(e.sub)}` : `Firdar ana dönemi · ${G(e.major)}${SH(e.major)}`; break;
      case 'zr':
        t = `${LOT[e.lot]} L${e.level} · ${SG(e.sign)} ${C.SIGNS[e.sign]} · ${G(e.lord)}${SH(e.lord)}`;
        m.push(`${fdx(e.ut)} – ${fd(e.end)}`);
        if (e.peak) m.push(peak(e.peak).trim());
        if (e.lb) m.push(lbB(true).trim());
        break;
    }
    return { g: group(e), t, m };
  }
  const priOf = e => e.w >= 5 ? 3 : e.w >= 3 ? 2 : 1;
  const dots = p => `<span class="pr" title="Öncelik ${['', 'düşük', 'orta', 'yüksek'][p]}" aria-label="Öncelik ${['', 'düşük', 'orta', 'yüksek'][p]}">${'◆'.repeat(p)}<span class="off">${'◇'.repeat(3 - p)}</span></span>`;
  // Önceki | Sonraki açılar: üç kişisel sekmede (Bugün sen, Bu ay sen, Bu yıl sen) aynı düzen, ölçek sekmeye göre.
  const PNC = [
    { id: 'bg', days: 30, pad: 40, fmt: 'g' },
    { id: 'ba', days: 90, pad: 60, fmt: 'a' },
    { id: 'ov', days: 800, pad: 420, fmt: 'y' }
  ];
  function pnRender(n) {
    const tok = (pnRender._tok = (pnRender._tok || 0) + 1);
    for (const c of PNC) {
      const el = $('#' + c.id + 'p-list'), el2 = $('#' + c.id + 'n-list');
      if (!el) continue;
      el.innerHTML = '<p class="muted">Hesaplanıyor…</p>'; if (el2) el2.innerHTML = '<p class="muted">Hesaplanıyor…</p>';
      const finish = evs0 => {
        if (tok !== pnRender._tok) return;
        const evs = evs0.filter(e => e.pass > 0);
        const prev = evs.filter(e => e.ut < NOW).sort((x, y) => y.ut - x.ut).slice(0, 10), next = evs.filter(e => e.ut >= NOW).sort((x, y) => x.ut - y.ut).slice(0, 10);
        const o = e => { const dt = D(e.ut); return c.fmt === 'g' ? { when: `${F.dml.format(dt)}, ${F.wd.format(dt)} · ${hm(dt)}`, nopri: true, nojadd: true, nopast: true } : { year: c.fmt === 'y', nopri: true, nojadd: true, nopast: true }; };
        el.innerHTML = prev.map(e => entry(e, o(e))).join('') || '<p class="muted">Bu aralıkta tam açı yok.</p>';
        if (el2) el2.innerHTML = next.map(e => entry(e, o(e))).join('') || '<p class="muted">Bu aralıkta tam açı yok.</p>';
        tdSync('#' + c.id + 'p-list', '#' + c.id + 'p-tbl', tdHeadsD, tdEntry); tdSync('#' + c.id + 'n-list', '#' + c.id + 'n-tbl', tdHeadsD, tdEntry);
      };
      const bodies = ['Pluto', 'Neptune', 'Uranus', 'Saturn', 'Jupiter', 'NorthNode', 'Mars']; let acc = [], bi = 0;
      const step = () => { if (tok !== pnRender._tok) return;
        try { acc = acc.concat(C.transitEvents(n, NOW - c.days, NOW + c.days, { only: [bodies[bi]], pad: c.pad })); } catch (err) { console.error(err); }
        if (++bi < bodies.length) setTimeout(step, 60); else finish(acc); };
      // Bölüm görünür olana kadar hesaplanmaz: çoğu ziyaretçi bu sekmeyi hiç açmaz.
      let started = false; const go = () => { if (started) return; started = true; setTimeout(step, 50); };
      if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '600px' }); io.observe(el); } else go();
    }
  }
  function entry(e, opt) {
    opt = opt || {};
    const d = describe(e), x = Y.explain(N, e), p = priOf(e), dt = D(e.ut);
    const when = opt.when != null ? opt.when : (opt.year ? fdxl(e.ut) : F.dml.format(dt) + ', ' + F.wd.format(dt));
    const ak = (C.ASP[e.asp] || {}).kind, tone = ak === 'hard' ? 'zorlayıcı' : ak === 'soft' ? 'destekleyici' : ak === 'conj' ? 'yoğun' : '';
    const dk = [e.tech, e.body || e.lot || e.major || '', e.target || e.sign || e.sub || '', e.asp || '', e.nopass ? '' : Math.round(e.ut)].join('|');
    return `<article class="entry pr-${p}${!opt.nopast && e.ut < NOW - 1 ? ' past' : ''}" data-dk="${esc(dk)}" data-tg="${e.target || ''}" data-bd="${e.body || e.lord || ''}" data-hs="${e.house || ''}"${tone ? ` data-tone="${tone}"` : ''}${opt.when == null ? ` data-ut="${e.ut}"` : ''}>` +
      `<header class="entry-h"><span class="entry-t">${plainHead(e) || d.t}</span>${plainHead(e) ? `<span class="entry-tech">${d.t}</span>` : ''}<span class="leader" aria-hidden="true"></span><time${opt.when == null ? ` datetime="${dt.toISOString()}"` : ''}>${when}</time></header>` +
      (x.text ? `<p class="entry-p">${x.text}</p>` : '') +
      (opt.note !== false && x.note ? `<p class="entry-c">${x.note}</p>` : '') +
      `<p class="entry-n"><span class="sc">${GLABEL[d.g]}</span>${d.m.map(t => `<span>${t}</span>`).join('')}${e.lordHit ? '<span class="chip-lord">yılın lordu</span>' : ''}${opt.nopri ? '' : dots(p)}${opt.nojadd || (e.ut < NOW - 1 && !opt.nopast) ? '' : jaddBtn(e, d.t, d.g)}</p></article>`;
  }
  // anlık temaslardan sanal olay
  function contactEvents(sn, kinds) {
    const lord = sn.profection.lord, out = [];
    if (kinds.includes('transit')) for (const a of sn.transitAspects) {
      if (['Sun', 'Moon', 'Mercury', 'Venus'].includes(a.body) && kinds.includes('slow')) continue;
      if (a.body === 'Moon') continue;
      const e = { tech: 'transit', body: a.body, target: a.target, asp: a.asp, fast: !['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].includes(a.body), nopass: true, ut: sn.ut, w: 3, yearLord: lord };
      if (a.body === lord || a.target === lord) e.lordHit = true;
      out.push({ e, when: `${n1(a.dev)}° · ${a.applying ? 'yaklaşıyor' : 'uzaklaşıyor'}` });
    }
    if (kinds.includes('prog')) for (const a of sn.progAspects) out.push({ e: { tech: a.body === 'ASC' || a.body === 'MC' ? 'progAngle' : 'prog', body: a.body, target: a.target, asp: a.asp, ut: sn.ut, w: 3, yearLord: lord }, when: `${n1(a.dev, 2)}° orb` });
    if (kinds.includes('sa')) for (const a of sn.saAspects) out.push({ e: { tech: 'sa', body: a.body, target: a.target, asp: a.asp, ut: sn.ut, w: 3, yearLord: lord }, when: `${n1(a.dev, 2)}° orb` });
    return out;
  }


  // ------------------------------------------------------------ başlıklar: iş arkadaşına aynen aktarılabilecek konuşma dili
  // Ölçüt: bir kişi bu satırı okuyunca masada aynı kelimelerle anlatabilmeli. Okura hitap eder ("Moralin…"), kesin hüküm vermez ("-ebilir").
  // Fiil gezegenden değil öznenin kendisinden seçilir (heves kaçar, güven sarsılır, hedef uzaklaşır); gezegenin ayrıntısı teknik satırda kalır.
  const STHEME = { Sun: 'Özgüvenin', Moon: 'Duyguların', Mercury: 'Kafan', Venus: 'İlişkilerin', Mars: 'Hevesin', Jupiter: 'Umutların', Saturn: 'Sorumlulukların', Uranus: 'Değişim isteğin', Neptune: 'Hayallerin', Pluto: 'İçindeki değişim isteği', Chiron: 'Hassas yerlerin', ASC: 'Dışarıya verdiğin imaj', MC: 'İş hayatın', NorthNode: 'Gideceğin yön', Fortune: 'Şansın', Spirit: 'Hedeflerin' };
  // Her özne için [kavuşum, sert açı, yumuşak açı] x iki varyant
  const VERBS = {
    Sun: [['öne çıkabilir', 'belirginleşebilir'], ['sarsılabilir', 'sınanabilir'], ['güçlenebilir', 'toparlanabilir']],
    Moon: [['yüzeye çıkabilir', 'daha belirgin olabilir'], ['karışabilir', 'dalgalanabilir'], ['yatışabilir', 'yumuşayabilir']],
    Mercury: [['daha meşgul olabilir', 'daha hızlı çalışabilir'], ['karışabilir', 'dağılabilir'], ['berraklaşabilir', 'toparlanabilir']],
    Venus: [['ısınabilir', 'öne çıkabilir'], ['gerilebilir', 'biraz sürtüşmeli geçebilir'], ['yumuşayabilir', 'yoluna girebilir']],
    Mars: [['kabarabilir', 'artabilir'], ['kırılabilir', 'sabırsızlığa dönüşebilir'], ['canlanabilir', 'doğru yöne akabilir']],
    Jupiter: [['büyüyebilir', 'artabilir'], ['abartıya kayabilir', 'fazla kabarabilir'], ['yeşerebilir', 'güç bulabilir']],
    Saturn: [['artabilir', 'ağırlaşabilir'], ['üstüne binebilir', 'seni zorlayabilir'], ['hafifleyebilir', 'yerine oturabilir']],
    Uranus: [['aniden kabarabilir', 'yükselebilir'], ['sabırsızlığa dönüşebilir', 'seni sarsabilir'], ['yeni bir kapı açabilir', 'yol bulabilir']],
    Neptune: [['ağır basabilir', 'belirginleşebilir'], ['gerçeklikten uzaklaşabilir', 'bulanıklaşabilir'], ['ilham verebilir', 'sana yön gösterebilir']],
    Pluto: [['derinleşebilir', 'iyice büyüyebilir'], ['bastırılamaz hâle gelebilir', 'seni zorlayabilir'], ['sessizce olgunlaşabilir', 'yol bulabilir']],
    Chiron: [['öne çıkabilir', 'daha çok hissedilebilir'], ['sızlayabilir', 'canını yakabilir'], ['hafifleyebilir', 'yatışabilir']],
    ASC: [['daha çok dikkat çekebilir', 'belirginleşebilir'], ['yıpranabilir', 'yanlış anlaşılabilir'], ['iyi karşılanabilir', 'daha rahat okunabilir']],
    MC: [['öne çıkabilir', 'hareketlenebilir'], ['sıkışabilir', 'seni daha çok yorabilir'], ['rahatlayabilir', 'hareketlenebilir']],
    NorthNode: [['belirginleşebilir', 'gündeme gelebilir'], ['sorgulanabilir', 'bulanıklaşabilir'], ['netleşebilir', 'kendini gösterebilir']],
    Fortune: [['artabilir', 'açılabilir'], ['biraz zayıflayabilir', 'dalgalanabilir'], ['açılabilir', 'yüzüne gülebilir']],
    Spirit: [['belirginleşebilir', 'gündeme gelebilir'], ['uzaklaşabilir', 'bulanıklaşabilir'], ['netleşebilir', 'yaklaşabilir']]
  };
  const hashS = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const capF = s => s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s;
  function headTransit(body, target, asp) {
    const k = (C.ASP[asp] || {}).kind, i = k === 'conj' ? 0 : k === 'hard' ? 1 : k === 'soft' ? 2 : -1;
    const subj = STHEME[target] || `${Y.NAME[target]} konusu`, v = VERBS[target];
    if (!v) return `${subj} gündemde`;
    if (i < 0) return `${subj} biraz ince ayar isteyebilir`;
    return `${subj} ${v[i][hashS(body + target + asp) % v[i].length]}`;
  }
  // Aynı konuya hem sert hem akışlı açı geliyorsa iki yönü tek cümlede söyleyen başlık.
  const MIXED = {
    Sun: 'Özgüvenin güçlenebilir ama arada sınanabilir',
    Moon: 'Duyguların yatışabilir ama yer yer dalgalanabilir',
    Mercury: 'Kafan hızlanabilir ama yer yer dağılabilir',
    Venus: 'İlişkilerin yumuşayabilir ama yer yer gerilebilir',
    Mars: 'Hevesin canlanabilir ama sabırsızlığa da dönüşebilir',
    Jupiter: 'Umutların yeşerebilir ama abartıya da kayabilir',
    Saturn: 'Sorumlulukların yerine oturabilir ama seni yine zorlayabilir',
    Uranus: 'Değişim isteğin yol bulabilir ama seni sarsabilir',
    Neptune: 'Hayallerin ilham verebilir ama bulanık da kalabilir',
    Pluto: 'İçindeki değişim isteği yol bulabilir ama zorlayabilir',
    Chiron: 'Hassas yerlerin yatışabilir ama yine sızlayabilir',
    ASC: 'Dışarıya verdiğin imaj beğenilebilir ama yanlış da anlaşılabilir',
    MC: 'İş hayatın hareketlenebilir ama seni yorabilir de',
    NorthNode: 'Gideceğin yön netleşebilir ama yine sorgulanabilir',
    Fortune: 'Şansın açılabilir ama inişli çıkışlı olabilir',
    Spirit: 'Hedeflerin yaklaşabilir ama arada bulanıklaşabilir'
  };
  // Bir konunun bütün temasları için tek başlık. Liste sıkıdan gevşeğe sıralı gelir: [{ body, target, asp }].
  function headGroup(list) {
    const kind = a => (C.ASP[a.asp] || {}).kind;
    const hard = list.find(a => kind(a) === 'hard'), soft = list.find(a => kind(a) === 'soft');
    const target = list[0].target;
    if (hard && soft && MIXED[target]) return { text: MIXED[target], tone: 'yoğun' };
    const a = hard || soft || list.find(x => kind(x) === 'conj') || list[0];
    return { text: headTransit(a.body, target, a.asp), tone: hard ? 'zorlayıcı' : soft ? 'destekleyici' : kind(a) === 'conj' ? 'yoğun' : '' };
  }
  const houseShort = h => (Y.HOUSE[h] || {}).short || `${h}. ev`;
  // "… yeni bir sayfa açılıyor" gibi cümlelerin başına gelen, konuşma dilindeki yer ifadesi
  const HLOC = [null, 'Kendine dair', 'Para konusunda', 'Yakın çevrende ve yazışmalarda', 'Evde ve ailede', 'Aşk ve keyif işlerinde', 'Günlük işlerde ve sağlıkta', 'İlişkilerde ve ortaklıklarda', 'Ortak para ve borç konularında', 'Eğitim, yolculuk ve hukukta', 'İş hayatında', 'Arkadaş çevrende', 'İç dünyanda'];
  const hLoc = h => HLOC[h] || `${h}. ev konusunda`;
  function lunHead(l) {
    const s = hLoc(l.house);
    return l.eclipse ? `${s} büyük bir dönüm noktası var` : l.type === 'new' ? `${s} yeni bir sayfa açılıyor` : `${s} bir mesele kapanıyor`;
  }
  function skyMoonHead(body, asp) {
    const v = ({ conj: ['duyguların biraz belirginleşebilir', 'duyguların daha çok sezilebilir'], sext: ['moralin düzelebilir', 'moralin biraz açılabilir'], tri: ['moralin düzelebilir', 'moralin biraz açılabilir'], sq: ['moralin biraz bozulabilir', 'sabrın biraz zorlanabilir'], opp: ['moralin biraz bozulabilir', 'sabrın biraz zorlanabilir'] })[asp] || ['ruh hâlin biraz değişebilir'];
    return `Gün içinde ${v[hashS(body + asp) % v.length]}`;
  }
  function plainHead(e) {
    switch (e.tech) {
      case 'transit': case 'prog': case 'progAngle': case 'sa': return headTransit(e.body, e.target, e.asp);
      case 'station': return e.body === 'Mercury' ? (e.dir === 'R' ? 'Yazışmalarda ve planlarda bir süre aksama olabilir' : 'Yazışmalar ve planlardaki aksama dönemi sona eriyor') : `${STHEME[e.body] || 'Bir konu'} ${e.dir === 'R' ? 'gözden geçirme dönemine giriyor' : 'gözden geçirme dönemini geride bırakıyor'}`;
      case 'ingress': return `${e.body === 'Mercury' ? 'Düşünme ve konuşma biçimin' : (STHEME[e.body] || 'Bir konu')} yeni bir döneme giriyor`;
      case 'house': return `${STHEME[e.body] || 'Bir konu'} ${houseShort(e.house)} tarafına ${e.retro ? 'geri dönüyor' : 'kayıyor'}`;
      case 'eclipse': return `${hLoc(e.house)} büyük bir dönüm noktası var`;
      default: return null;
    }
  }

  // ------------------------------------------------------------ künye ve cetvel
  function renderHeader() {
    if (HAS && histGet().i < 0) histPush(S);
    { const th = $('#t-hesapla'); if (th) th.textContent = HAS ? 'Bilgilerin' : 'Hesapla'; }
    if (!HAS) { $('#mast-date').textContent = F.long.format(new Date()); $('#who').innerHTML = 'Genel yorumlar herkes için · kişisel için <a href="#hesapla" class="calc-link">hesapla</a> · <a href="#hesapla" class="calc-link" data-random>rastgele</a>'; return; }
    const hs = { P: 'Placidus', K: 'Koch', W: 'burç evleri', O: 'Porphyry', E: 'eşit ev', R: 'Regiomontanus' }[N.houses.hsys];
    const tz = String(S.tz).replace('.', ',');
    $('#mast-date').textContent = F.long.format(new Date());
    $('#who').innerHTML = `${esc(S.name || 'İsimsiz harita')} · ${esc(F.dl.format(new Date(S.date + 'T12:00:00')))}${S.place ? ' · ' + esc(String(S.place).split(',')[0]) : ''}<span class="who-x"> · ${S.noTime === '1' ? 'saat bilinmiyor' : esc(S.time.replace(':', '.'))} (UTC${parseFloat(S.tz) >= 0 ? '+' : ''}${esc(tz)}) · ${fmtCoord(N.lat, true)} ${fmtCoord(N.lon, false)} · ${hs}${N.houses.fallback ? ' (kutup enlemi: Porphyry)' : ''}${S.node === 'mean' ? ' · ortalama düğüm' : ''}</span><br>${histLinks()[0]} &nbsp; <a href="#hesapla" class="calc-link">değiştir</a> · <a href="#hesapla" class="calc-link" data-random>rastgele</a> &nbsp; ${histLinks()[1]}${S.noTime === '1' ? '<br><b>Doğum saati bilinmiyor: yükselen, evler ve Ay yaklaşıktır.</b>' : ''}`;
  }
  const zrShort = ch => ch.slice(0, 2).map(p => `L${p.level} ${SG(p.sign)} ${C.SIGNS[p.sign]} <span class="muted">(${SH(p.lord)})</span>${peak(p.peak)}${lbB(p.lb)}`).join('<br>');
  function renderLords() {
    const p = SNAP.profection;
    const nextU = C.anniversaryUt(N, p.age + 1), pn = C.profectionAt(N, nextU + 0.01);
    const items = [];
    items.push({ soon: nextU - NOW < 45, lab: 'Profeksiyon', main: `${p.house}. ev · ${SG(p.sign)} ${C.SIGNS[p.sign]}`, sub: `${p.age} yaş · yılın lordu ${SH(p.lord)} · ay ${SH(p.month.lord)}`, next: `→ <b>${fdx(nextU)}</b>: ${pn.house}. ev, ${C.SIGNS[pn.sign]}, lord ${G(pn.lord)}${SH(pn.lord)}` });
    for (const lot of ['Spirit', 'Fortune']) {
      const ch = SNAP.zr[lot], l1 = ch[0], l2 = ch[1];
      let nx = '', soon = false;
      if (l2) {
        soon = l2.end - NOW < 45;
        if (Math.abs(l1.end - l2.end) < 1e-6) { const l1n = C.zrL1(N, lot).find(x => x.start >= l1.end - 1e-6); nx = `→ <b>${fdx(l2.end)}</b>: yeni L1 ${SG(l1n.sign)} ${C.SIGNS[l1n.sign]}${peak(C.zrPeak(N, l1n.sign))}`; }
        else { const nx2 = C.zrSubs(l1, 2).find(x => x.start >= l2.end - 1e-6); if (nx2) nx = `→ <b>${fdx(l2.end)}</b>: L2 ${SG(nx2.sign)} ${C.SIGNS[nx2.sign]}${peak(C.zrPeak(N, nx2.sign))}${lbB(nx2.lb)}`; }
      }
      items.push({ soon, lab: `Salınım · ${LOT[lot]}`, main: zrShort(ch), sub: l1 ? `L1 ${D(l1.start).getFullYear()}–${D(l1.end).getFullYear()}` : '', next: nx });
    }
    const fr = SNAP.firdar;
    if (fr) {
      const all = C.firdaria(N);
      const mi = all.findIndex(x => Math.abs(x.start - fr.major.start) < 1e-6);
      let nx = '', end = fr.major.end;
      if (fr.sub) {
        const i = fr.major.subs.findIndex(x => Math.abs(x.start - fr.sub.start) < 1e-6), ns = fr.major.subs[i + 1];
        end = fr.sub.end;
        nx = ns ? `→ <b>${fdx(fr.sub.end)}</b>: ${SH(fr.major.lord)} / ${G(ns.lord)}${SH(ns.lord)}` : (all[mi + 1] ? `→ <b>${fdx(fr.major.end)}</b>: ana dönem ${SH(all[mi + 1].lord)}` : '');
      } else if (all[mi + 1]) nx = `→ <b>${fdx(fr.major.end)}</b>: ana dönem ${SH(all[mi + 1].lord)}`;
      items.push({ soon: end - NOW < 45, lab: 'Firdar', main: `${G(fr.major.lord)}${SH(fr.major.lord)}${fr.sub ? ` / ${G(fr.sub.lord)}${SH(fr.sub.lord)}` : ''}`, sub: `ana dönem ${Math.round(yrs(fr.major.start - N.ut))}–${Math.round(yrs(fr.major.end - N.ut))} yaş · ${N.isDay ? 'gündüz' : 'gece'} sırası`, next: nx });
    }
    if (NEXT_SR) {
      const sr = NEXT_SR;
      items.push({ soon: sr.ut - NOW < 45, lab: 'Güneş dönüşü', main: fdt(sr.ut), sub: `${esc(S.srPlace || '')} · Asc ${pos(sr.houses.asc)}, haritanın ${sr.natalHouseOfAsc}. evinde`, next: `Mc ${pos(sr.houses.mc)} · dönüş Ay’ı ${pos(sr.pts.Moon.lon)}` });
    }
    $('#lords').innerHTML = items.map(i => `<div class="lord${i.soon ? ' soon' : ''}"><span class="lab">${i.lab}</span><span class="main">${i.main}</span><span class="sub">${i.sub}</span>${i.next ? `<span class="next">${i.next}</span>` : ''}</div>`).join('');
    { const fb = fr ? ` · ${SH(fr.major.lord)}${fr.sub ? ' / ' + SH(fr.sub.lord) : ''} dönemi` : ''; $('#lords-sum').innerHTML = `${p.house}. ev yılı · yılın lordu ${SH(p.lord)}${fb}`; }
    const soonN = items.filter(i => i.soon).length;
    $('#lords-note').textContent = soonN >= 2 ? `${soonN} zaman lordu önümüzdeki haftalarda değişiyor` : '';
  }


  // Sayfanın en üstünde tek cümlelik günün manşeti
  function manset(panelId, html) {
    const p = $('#tab-' + panelId); if (!p) return;
    let m = p.querySelector(':scope > .manset, .dw-top + .manset');
    if (!m) { m = document.createElement('p'); m.className = 'manset'; const first = p.querySelector('.dw-top') || p.querySelector(':scope > div:not(.gate)'); if (first) first.after(m); else p.prepend(m); }
    m.innerHTML = html;
  }

  // ------------------------------------------------------------ okunabilirlik: katlama, terim ipuçları, karşılama
  let POLISH_T = null;
  function foldTxt(t) {
    const m = String(t).match(/^(.+?[a-zçğıöşü)°’][.!?])\s+([A-ZÇĞİÖŞÜ].*)$/s);
    return t; // “devamı” katlaması kullanılmıyor
  }
  const TERMS = [
    ['profeksiyon', 'Her yıl doğum evinden bir ev ilerleyen yıllık sistem: yılın temasını ve “yılın lordu”nu belirler.'],
    ['salınım', 'Zodiacal releasing: Talih ve Ruh noktalarından burç burç ilerleyen, hayatın yoğun ve sakin dönemlerini gösteren zaman sistemi.'],
    ['firdar', 'Doğumdan itibaren gezegenlere sırayla verilen, yıllara bölünmüş klasik dönem sistemi.'],
    ['lord', 'O dönemi, evi ya da burcu yöneten gezegen.'],
    ['dignity', 'Burç gücü (dignity): gezegenin bulunduğu burçta ne kadar güçlü ya da zayıf olduğu.'],
    ['peregrin', 'Gezgin (peregrin): bulunduğu burçta hiçbir güç kaynağı olmayan gezegen.'],
    ['sekt', 'Gündüz ve gece haritası ayrımı; hangi gezegenin rahat çalıştığını belirler.'],
    ['orb', 'Bir açının tam değerinden kabul edilen sapma, derece olarak.'],
    ['kuinkunks', '150° açı: iki nokta birbirini görmez, ince ayar ister.'],
    ['talih noktası', 'Güneş, Ay ve Yükselen’den türeyen; beden ve maddi koşulları gösteren hesaplanmış nokta.'],
    ['güneş dönüşü', 'Güneş’in doğum konumuna döndüğü an; o yılın haritası.'],
    ['transit', 'Gökyüzündeki gezegenin şu anki konumunun doğum haritana değmesi.'],
    ['sinastri', 'İki doğum haritasının üst üste konup karşılaştırılması.'],
    ['kompozit', 'İki haritanın orta noktalarından kurulan ilişki haritası.'],
    ['kavuşum', 'Aynı noktada buluşan iki gezegen: ikisinin konusu iç içe geçer.'],
    ['kare', '90° açı: iki konu arasında sürtünme; seni harekete zorlayan bir gerilim.'],
    ['üçgen', '120° açı: iki konu arasında akıcı, kolay bir destek.'],
    ['karşıt', '180° açı: iki konu karşı kutuplarda; denge kurmak gerekir.'],
    ['sekstil', '60° açı: hafif bir fırsat; küçük bir çabayla açılır.'],
    ['retro', 'Gezegenin gökyüzünde geriye gidiyormuş gibi görünmesi: konusu içe döner, gözden geçirilir.'],
    ['tutulma', 'Güneş ya da Ay tutulması: hayatta eşik ve dönüm noktası teması getirir.'],
    ['Ay boşluğu', 'Ay’ın burç değiştirene kadar başka gezegenle açı yapmadığı aralık; yeni işlere başlamak için zayıf sayılır.'],
    ['yükselen', 'Doğum anında doğu ufkundan yükselen burç: dış görünüşün ve ilk izlenimin.'],
    ['düğüm', 'Ay yörüngesinin güneş yolunu kestiği noktalar; gidilecek yönü ve bırakılacak alışkanlığı gösterir.'],
    ['Kiron', 'Yaralı şifacı: hassas noktayı ve iyileşme temasını gösteren küçük gök cismi.']
  ].map(([k, tip]) => [k, tip, new RegExp('(?<![\\p{L}\\p{N}])(' + k.replace(/ /g, '\\s') + ')(?=[\\p{L}\\p{N}]*)', 'iu')]);
  function annotateTerms(root) {
    for (const [k, tip, re] of TERMS) {
      if (root.querySelector(`.term[data-k="${k}"]`)) continue;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.length > 3 && !n.parentElement.closest('button, a, summary, textarea, input, select, option, script, style, .term, svg, h1, [role=tab]') && re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
      const n = w.nextNode(); if (!n) continue;
      const m = re.exec(n.nodeValue), ab = document.createElement('span');
      ab.className = 'term'; ab.tabIndex = 0; ab.dataset.k = k; ab.dataset.tip = tip; ab.textContent = m[1];
      const after = n.splitText(m.index); after.nodeValue = after.nodeValue.slice(m[1].length);
      n.parentNode.insertBefore(ab, after);
    }
  }
  function foldProse(root) {
    for (const pr of $$('.prose', root)) {
      if (pr.dataset.folded) continue;
      const ps = [...pr.children].filter(c => c.tagName === 'P');
      pr.dataset.folded = '1';
      continue; // “Devamını göster” kullanılmıyor: uzun metinler kart kart okunur
      const d = document.createElement('details'); d.className = 'more';
      d.innerHTML = '<summary>Devamını göster</summary>'; ps.slice(3).forEach(p => d.appendChild(p)); pr.appendChild(d);
    }
  }
  function polish() {
    try { foldProse(document); for (const r of [$('#lords-d'), ...$$('.panel:not([hidden])')]) if (r) annotateTerms(r); } catch (err) { console.error(err); }
  }
  function renderWelcome() {
    const w = $('#welcome'); if (!w) return;
    const show = /^(Örnek|Anlık) harita$/.test(S.name) && !store.get('semaname-hos');
    w.hidden = !show; if (!show) { w.innerHTML = ''; return; }
    w.innerHTML = '<div class="welcome"><p><b>Merhaba.</b> Şu an bu anın gökyüzünün haritasına bakıyorsun (İstanbul için kuruldu). Kendi doğum haritanı görmek için doğum tarihini, saatini ve yerini gir; veriler yalnızca bu tarayıcıda kalır.</p><div class="row"><button class="btn solid" type="button" id="wl-go">Kendi haritamı kur</button><button class="btn" type="button" id="wl-skip">Anlık haritayla gez</button></div></div>';
    $('#wl-go').addEventListener('click', () => { location.hash = 'hesapla'; setTimeout(() => { const f = $('#f-date'); if (f) f.focus(); }, 80); });
    $('#wl-skip').addEventListener('click', () => { store.set('semaname-hos', 1); renderWelcome(); });
  }


  // ------------------------------------------------------------ haber dili: manşet, şerit, etiketler
  let TODAY_ITEMS = [], TODAY_CTX = null, TODAY_TR = null;
  const TAGS = { natal: ['Haritana temas', 'tag-ink'], sky: ['Gökyüzü', 'tag-sky'], ev: ['Dönem', 'tag-ink'], eclipse: ['Tutulma', 'tag-eclipse'], phase: ['Ay evresi', 'tag-ink'] };
  const tagHtml = k => `<span class="tag ${TAGS[k][1]}">${TAGS[k][0]}</span> `;
  function renderNews(nx) {
    const c = TODAY_CTX; if (!c) return;
    const trTop = TODAY_TR && (TODAY_TR.prio || TODAY_TR.dev <= 1) ? TODAY_TR : null;
    const pick = trTop || TODAY_ITEMS.find(x => x.k === 'ev') || TODAY_ITEMS.find(x => x.k === 'natal') || TODAY_ITEMS[0];
    const up = s => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
    $('#bg-title').textContent = pick ? up(pick.h || pick.t) : `Ay ${C.SIGNS[c.ms]} burcunda, ${c.pn.toLocaleLowerCase('tr-TR')}`;
    $('#bg-spot').textContent = pick ? (pick === trTop ? '' : hmU(pick.ut) + ' · ') + up(pick.t) + '.' : `Ay haritanın ${c.mh}. evinde (${Y.HOUSE[c.mh].short}).`;
  }

  // ------------------------------------------------------------ genel bakış
  function yearProfection() {
    const p = SNAP.profection, nextU = C.anniversaryUt(N, p.age + 1);
    if (nextU - NOW < 75) { const q = C.profectionAt(N, nextU + 0.01); return { pr: q, start: nextU, upcoming: true }; }
    return { pr: p, start: p.start, upcoming: false };
  }
  function renderOverview() {
    const yp = yearProfection(), pr = yp.pr;
    const end = C.anniversaryUt(N, pr.age + 1);
    if ($('#ov-title')) $('#ov-title').textContent = `Bu yıl ${pr.house}. ev: ${Y.HOUSE[pr.house].short}`;
    $('#ov-deck').innerHTML = `${yp.upcoming ? `${fdxl(yp.start)} itibarıyla` : 'Bu yıl'} profeksiyon ${pr.house}. evde, yılın lordu ${SH(pr.lord)}. Aşağıdaki metin zaman lordlarının birlikte çizdiği çerçevedir.`;
    const pe = { tech: 'profYear', house: pr.house, sign: pr.sign, lord: pr.lord, age: pr.age, ut: yp.start, w: 5 };
    const px = Y.explain(N, pe);
    const paras = [];
    paras.push(`<p class="dropcap"><span class="sc red">Profeksiyon, ${fdxl(yp.start)} – ${fdxl(end)}.</span> ${px.text}</p>`);
    paras.push(`<p class="note">${px.note}</p>`);
    for (const lot of ['Spirit', 'Fortune']) {
      const ch = SNAP.zr[lot], l1 = ch[0], l2 = ch[1];
      if (!l2) continue;
      let txt = `<span class="sc red">${LOT[lot]} salınımı.</span> ${C.SIGNS[l1.sign]} ana bölümü ${D(l1.start).getFullYear()}–${D(l1.end).getFullYear()} arasında sürüyor; şu an ${C.SIGNS[l2.sign]} alt bölümündesin (${fdxl(l2.end)} tarihine kadar). ${Y.zrPeriodText(N, lot, l2)}`;
      const l1n = C.zrL1(N, lot).find(x => x.start >= l1.end - 1e-6);
      if (l1n && l1.end - NOW < 366) txt += ` ${fdxl(l1.end)} tarihinde yeni ana bölüm başlıyor. ${Y.zrPeriodText(N, lot, l1n, false)}`;
      paras.push(`<p>${txt}</p>`);
    }
    const fr = SNAP.firdar;
    if (fr) {
      let fsub = fr.sub, fstart = fr.sub ? fr.sub.start : fr.major.start;
      if (fr.sub && fr.sub.end - NOW < 75) { const i = fr.major.subs.findIndex(x => Math.abs(x.start - fr.sub.start) < 1e-6); if (fr.major.subs[i + 1]) { fsub = fr.major.subs[i + 1]; fstart = fsub.start; } }
      const fe = { tech: 'firdar', major: fr.major.lord, sub: fsub ? fsub.lord : null, ut: fstart, w: 3 };
      const fx = Y.explain(N, fe);
      paras.push(`<p><span class="sc red">Firdar${fstart > NOW ? `, ${fdxl(fstart)} itibarıyla` : ''}.</span> ${fx.text}</p>`);
    }
    $('#ov-frame').innerHTML = lunSplitHtml('Yılın anlatısı', 'Zaman lordlarının çerçevesi', ['Başlık', 'Özet'], frameItems('ov', paras.filter(p => !/^<p class="note"/.test(p)), 'Bu yıl'), 'Okuma', 'Yılın okuması'); lunWire($('#ov-frame'));
    $('#ov-wheel').innerHTML = wheel(N, null, 'Doğum haritası çarkı');
    $('#ov-cap').textContent = `Levha I. ${N.isDay ? 'Gündüz' : 'Gece'} haritası; Yükselen ${C.SIGNS[N.pts.ASC.sign]}, harita yöneticisi ${SH(N.chartRuler)}. Kırmızı çizgiler kare ve karşıt, kesikli çizgiler üçgen ve sekstil.`;
    const act = contactEvents(SNAP, ['transit', 'slow', 'prog', 'sa']);
    $('#ov-active').innerHTML = act.length ? act.slice(0, 12).map(a => entry(a.e, { when: a.when, note: false, nopri: true, nopast: true })).join('') : '<p class="muted">Bugün orb içinde temas yok.</p>';
    tdSync('#ov-active', '#oa-tbl', tdHeadsO, tdEntry);
    renderYearBlocks();
  }
  function themesHTML(th, limit) {
    if (!th.length) return '<p class="muted">Belirgin bir yoğunlaşma yok.</p>';
    const top = th.slice(0, limit || 4), max = top[0].score || 1;
    const gl = g => (GLABEL[g] || g).toLocaleLowerCase('tr-TR');
    return `<div class="tbl-wrap"><table><thead><tr><th>Ev</th><th>Alan</th><th>Teknikler</th><th class="r">Puan</th></tr></thead><tbody>${top.map(x => `<tr><td>${x.house}.</td><td>${x.topic}</td><td class="muted">${[...x.techs].map(gl).join(', ')}</td><td class="r"><span class="lnum">${n1(x.score)}</span> <span class="dens" style="display:inline-block;vertical-align:middle;width:60px"><span style="width:${(x.score / max * 100).toFixed(0)}%"></span></span></td></tr>`).join('')}</tbody></table></div>`;
  }
  function renderYearBlocks() {
    const up = $('#ov-up'), th = $('#ov-themes');
    if (!EV) { up.innerHTML = '<p class="wait">Önümüzdeki on iki ay hesaplanıyor…</p>'; th.innerHTML = '<p class="wait">Hesaplanıyor…</p>'; return; }
    YEAR_TH = Y.themes(N, EV.filter(e => e.ut >= NOW));
    th.innerHTML = themesHTML(YEAR_TH, 5);
    const list = EV.filter(e => e.ut >= NOW && e.w >= 5 && !e.fast).slice(0, 8);
    up.innerHTML = list.length ? list.map(e => entry(e, { year: true, note: false })).join('') : '<p class="muted">Önümüzdeki on iki ayda yüksek öncelikli tetikleyici yok.</p>';
    tdSync('#ov-up', '#ov-tbl', tdHeadsD, tdEntry);
    updateSynthUI();
  }

  // ------------------------------------------------------------ natal
  const natalCardHtml = (n, k) => {
    const p = n.pts[k], d = n.dig[k];
    const dg = d ? ` · burç gücü ${d.score > 0 ? '+' : ''}${d.score}` : '';
    const head = `<h3>${G(k)}${NM(k)}</h3><p class="meta">${C.SIGNS[p.sign]} ${dms(p.lon).t}${p.retro ? ', geri' : ''} · ${p.house}. ev${dg}${k === n.chartRuler ? ' · harita yöneticisi' : ''}${Y.rankSignals && Y.rankSignals(n).cls[k] === 'main' ? ' · ana tema' : ''}</p>`;
    const pr = Y.natalPlanetParts ? Y.natalPlanetParts(n, k, true) : null;
    if (!pr) return `<div class="block pl-card" data-pl="${k}">${head}<div class="prose"><p>${Y.natalPlanet(n, k)}</p></div></div>`;
    const paras = [pr.lead, ...pr.body, pr.pair, pr.cond].filter(Boolean).map(t => `<p>${t}</p>`).join('');
    const ask = pr.ask ? `<p><b>Gözlem sorusu.</b> ${pr.ask}</p>` : '';
    const why = ''; // Gerekçe hesaplanır ama okura gösterilmez (YORUM-BIBLE: gerekçe sunma kuralı)
    return `<div class="block pl-card" data-pl="${k}" data-ask="${esc(pr.ask || '')}">${head}<div class="prose">${paras}${ask}${why}</div></div>`;
  };
  // Doğum haritası kartlarındaki “Gerekçeyi göster” düğmesi (Sentez’in kendi dinleyicisi var; yalnız .pl-card içi)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.pl-card .stz-btn'); if (!b) return;
    const w = b.nextElementSibling; if (!w) return;
    const open = w.hidden; w.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Gerekçeyi gizle' : 'Gerekçeyi göster';
  });
  function renderNatal() {
    const n = N;
    { const lp = $('#nat-lp'); if (lp) lp.innerHTML = lpHtml(true); const sq = $('#nat-seq'); if (sq) sq.innerHTML = dekSeq(k => n.pts[k].lon, true); }
    const sum = Y.natalSummary(n);
    $('#nat-sum').innerHTML = `<p class="dropcap">${sum[0]}</p><p class="nat-links">Aşağıda sırayla <a href="#nat-gez">gezegenlerin</a>, <a href="#nat-ev">evlerin</a>, <a href="#nat-rulers">ev yöneticilerinin</a>, <a href="#nat-acilar">açıların</a>, <a href="#nat-dekan">dekanların</a>, <a href="#nat-sinir">sınırların</a> ve <a href="#nat-lotsec">Arap noktalarının</a> listeleri var; satıra tıklayınca okuması yanında açılır. Konumların ve burç gücü puanlarının tam cetveli <a href="#nat-pts">en altta</a>.</p>`;
    const ord = Y.rankSignals(n).order, STD = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'SouthNode', 'Lilith', 'Chiron', 'ASC', 'MC', 'Fortune', 'Spirit'];
    const keys = STD.filter(k => ord.includes(k)).concat(ord.filter(k => !STD.includes(k)));
    $('#nat-planets').innerHTML = keys.map(k => natalCardHtml(n, k)).join('');
    tdSync('#nat-planets', '#np-tbl', ['Gezegen', 'Burç ve derece', 'Ev'], (u, q) => { const m = q('.meta').split(' · '); return [q('h3'), m[0] || '', m[1] || '']; });
    { const el = $('#sen-strip'); if (el) { const cell = (k, v, s) => `<div><span class="k">${k}</span><span class="v">${v}</span><span class="s">${s}</span></div>`, P = n.pts; el.innerHTML = cell('Güneş', `${G('Sun')}${SG(P.Sun.sign)} ${C.SIGNS[P.Sun.sign]}`, `${dms(P.Sun.lon).t} · ${P.Sun.house}. ev`) + cell('Ay', `${G('Moon')}${SG(P.Moon.sign)} ${C.SIGNS[P.Moon.sign]}`, `${dms(P.Moon.lon).t} · ${P.Moon.house}. ev`) + cell('Yükselen', `${SG(P.ASC.sign)} ${C.SIGNS[P.ASC.sign]}`, dms(P.ASC.lon).t) + cell('Harita yöneticisi', `${G(n.chartRuler)}${NM(n.chartRuler)}`, `${n.isDay ? 'gündüz' : 'gece'} haritası`); } }
    {
      const hra = Y.houseRulerAspects(n), hrr = Y.houseRulers(n);
      $('#nat-rulers-d').innerHTML = `<div class="hr-grid">${hrr.map(r => { const ra = hra.find(x => x.house === r.house); return `<details class="hr-item"><summary>${r.head}${ra && ra.aspects.length ? ` · ${ra.aspects.length} açı` : ''}</summary><p>${foldTxt(r.text)}</p>` + (ra && ra.aspects.length ? `<ul class="hr-asp">${ra.aspects.map(x => `<li><b>${x.head}.</b> ${foldTxt(x.text)}</li>`).join('')}</ul>` : '<p class="muted">Bu yöneticiye gelen sıkı bir açı yok.</p>') + '</details>'; }).join('')}</div>`;
      tdSync('#nat-rulers-d .hr-grid', '#nr-tbl', ['Ev', 'Yönetici ve yeri', 'Açı'], (u, q) => { const s = q('summary').split(' · '); const m = (s[0] || '').match(/^(\d+\.\s*ev)(?:in)?\s*(?:yöneticisi)?\s*[:·-]?\s*(.*)$/); return [m ? m[1] : (s[0] || ''), m ? m[2] : '', s[1] || '']; });
    }
    $('#nat-wheel').innerHTML = wheel(n, null, 'Doğum haritası çarkı');
    { const box = $('#nat-gs'); let html = '';
      if (box && !noTime()) try {
        const A_ = C.A, bd = D(n.ut), obs = new A_.Observer(n.lat, n.lon, 0), CH = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'], WD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
        let r = A_.SearchRiseSet('Sun', obs, +1, new Date(bd.getTime() - 30 * 3600e3), 2), nr = null;
        while (r) { const n2 = A_.SearchRiseSet('Sun', obs, +1, new Date(r.date.getTime() + 60e3), 2); if (n2 && n2.date <= bd) r = n2; else { nr = n2; break; } }
        const st = r && A_.SearchRiseSet('Sun', obs, -1, new Date(r.date.getTime() + 60e3), 2);
        if (r && st && nr) {
          const wd = new Date(r.date.getTime() + n.lon / 15 * 3600e3).getUTCDay(), dayP = WD[wd], base = CH.indexOf(dayP), t0 = r.date.getTime(), t1 = st.date.getTime(), t2 = nr.date.getTime();
          let hp = null, ha_ = 0, hb_ = 0;
          for (let i = 0; i < 24; i++) { const x = i < 12 ? t0 + (t1 - t0) / 12 * i : t1 + (t2 - t1) / 12 * (i - 12), y = i < 12 ? t0 + (t1 - t0) / 12 * (i + 1) : t1 + (t2 - t1) / 12 * (i - 11); if (bd.getTime() >= x && bd.getTime() < y) { hp = CH[(base + i) % 7]; ha_ = x; hb_ = y; } }
          const WN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'], civil = new Date(S.date + 'T12:00:00').getDay();
          const at = k => n.pts[k] ? `${C.SIGNS[n.pts[k].sign]} burcunda, ${n.pts[k].house}. evde` : '';
          if (hp) html = `<span class="kicker">Doğum anın</span><h3>${WN[wd]} günü · ${NM(hp)} saati</h3>`
            + `<p><b>Gezegen günü.</b> ${NM(dayP)} günüdür${wd !== civil ? ` (gezegen günü gün doğumunda başlar; takvimde ${WN[civil]} olsa da doğum anın ${WN[wd]} gününe düşer)` : ''}; ${Y.KEY[dayP]} konusunu öne çıkarabilir. ${NM(dayP)} senin haritanda ${at(dayP)}.</p>`
            + `<p><b>Gezegen saati.</b> ${hm(new Date(ha_))}–${hm(new Date(hb_))} arasındaki ${NM(hp)} saatinde doğdun; gelenekte bu saat ${Y.HOUR_TXT[hp]} için uygun sayılır. ${NM(hp)} senin haritanda ${at(hp)}.</p>`;
        }
      } catch (err) { html = ''; }
      if (box) { box.innerHTML = html; box.hidden = !html; } }
    {
      // Arap noktaları (yalnızca 7 Hermetik nokta): gündüz/gece formülleri; Talih ve Ruh motordan, kalanı burada türetilir.
      const box = $('#nat-lots');
      if (box) try {
        const asc = n.pts.ASC && n.pts.ASC.lon, day = n.isDay !== false, P = k => n.pts[k] && n.pts[k].lon;
        const mk = (a, b) => asc == null || a == null || b == null ? null : C.norm(day ? asc + a - b : asc + b - a);
        const L = {};
        L.Fortune = P('Fortune'); L.Spirit = P('Spirit');
        if (L.Fortune == null) L.Fortune = mk(P('Moon'), P('Sun'));
        if (L.Spirit == null) L.Spirit = mk(P('Sun'), P('Moon'));
        const fo = L.Fortune, sp = L.Spirit, ven = P('Venus'), jup = P('Jupiter'), mer = P('Mercury'), mar = P('Mars'), sat = P('Saturn');
        const mk2 = (x, y) => asc == null || x == null || y == null ? null : C.norm(day ? asc + x - y : asc + y - x);
        L.Eros = mk2(ven, sp); L.Victory = mk2(jup, sp); L.Necessity = mk2(fo, mer); L.Courage = mk2(fo, mar); L.Nemesis = mk2(fo, sat);
        const DEF = [
          ['Fortune', 'Talih', 'beden, maddi koşullar ve hayatın genel akışı'],
          ['Spirit', 'Ruh', 'bilinç, niyet ve yön duygusu'],
          ['Eros', 'Arzu', 'arzu, çekim ve istenen şeye uzanma biçimi'],
          ['Necessity', 'Zorunluluk', 'mecburiyetler ve kaçınılması zor olan konular'],
          ['Courage', 'Cesaret', 'atılganlık, risk alma ve harekete geçme biçimi'],
          ['Victory', 'Zafer', 'başarı, kazanım ve elde edilen destek'],
          ['Nemesis', 'Yemin', 'hesaplaşma, gizli kalan ya da bastırılan konular']
        ];
        const planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].filter(k => n.pts[k]);
        const AS = C.ASPECTS.filter(a => ['conj', 'sext', 'sq', 'tri', 'opp'].includes(a.key)), ORB = 3;
        const cards = DEF.filter(d => L[d[0]] != null).map(([k, tr, mean]) => {
          const lon = L[k], sg = C.signOf(lon), hs = C.houseOf(lon, n.houses.cusps), sgN = C.SIGNS[sg];
          const found = [];
          for (const pk of planets) { const df = C.sdiff(lon, n.pts[pk].lon); for (const a of AS) { const dv = Math.abs(df - a.angle); if (dv <= ORB) found.push({ pk, a, dv }); } }
          found.sort((x, y) => x.dv - y.dv);
          const lines = found.map(f => `<p><b>${NM(f.pk)} ${esc(f.a.name.toLowerCase())}</b> (orb ${n1(f.dv)}°): ${Y.ASPECT[f.a.key].rel}; ${Y.KEY[f.pk]} konusu bu noktanın temasına karışabilir.</p>`);
          return `<div class="block pl-card" data-a="${esc(sgN + ' ' + dms(lon).t)}" data-b="${found.length ? found.length + ' açı' : 'açı yok'}"><h3>${tr}</h3><p class="meta">${sgN} ${dms(lon).t} · ${hs}. ev · ${found.length ? found.length + ' açı' : 'sıkı açı yok'}</p><div class="prose"><p>${tr} noktası ${mean} ile ilgilidir. Senin haritanda ${sgN} burcunda, ${hs}. evde (${Y.HOUSE[hs].short}); bu konu o alanın diliyle çalışabilir.</p>${lines.length ? lines.join('') : `<p>${orbTxt(ORB)} içinde gezegenlerle sıkı bir açısı yok; bu nokta daha çok bulunduğu burç ve ev üzerinden okunur.</p>`}</div></div>`;
        });
        function orbTxt(o) { return o + '° orb'; }
        box.innerHTML = cards.join('');
        tdSync('#nat-lots', '#nl-tbl', ['Nokta', 'Konum', 'Açı'], (u, q) => [q('h3'), u.dataset.a, u.dataset.b]);
      } catch (err) { console.error(err); }
    }
    const dgChips = d => {
      const c = [];
      if (d.domicile) c.push(['plus', 'ev sahibi']); if (d.exalt) c.push(['plus', 'yücelim']); if (d.trip) c.push(['plus', 'üçlük']);
      if (d.term) c.push(['plus', 'sınır']); if (d.face) c.push(['plus', 'dekan']); if (d.detriment) c.push(['minus', 'zarar']);
      if (d.fall) c.push(['minus', 'düşüş']); if (d.peregrine) c.push(['minus', 'gezgin']);
      return c.map(([k, t]) => `<span class="dg ${k}">${t}</span>`).join('');
    };
    const hsName = { P: 'Placidus', K: 'Koch', W: 'Burç evi', O: 'Porphyry', E: 'Eşit ev', R: 'Regiomontanus' }[n.houses.hsys];
    const all = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].filter(k => n.pts[k]);
    let h = `<table><thead><tr><th>Nokta</th><th>Konum</th><th class="r">${hsName}</th><th class="r">Burç evi</th><th class="r">Hız °/gün</th><th>Burç gücü</th><th class="r">Puan</th><th>Sınır · dekan</th></tr></thead><tbody>`;
    for (const k of all) {
      const p = n.pts[k], d = n.dig[k];
      const tr = C.TERMS[p.sign].find(t => p.deg < t[1])[0], fc = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'][Math.floor(C.norm(p.lon) / 10) % 7];
      h += `<tr><td>${G(k)}${NM(k)}</td><td>${posL(p.lon)}${p.retro ? ' <span class="muted">geri</span>' : ''}</td><td class="r">${p.house}</td><td class="r">${p.ws}</td><td class="r">${p.speed != null ? n1(p.speed, 3) : '–'}</td><td>${d ? dgChips(d) : ''}</td><td class="r">${d ? `<span class="score ${d.score > 0 ? 'plus' : d.score < 0 ? 'minus' : ''}">${d.score > 0 ? '+' : ''}${d.score}</span>` : ''}</td><td class="muted">${SH(tr)} · ${SH(fc)}</td></tr>`;
    }
    $('#nat-pts').innerHTML = h + '</tbody></table>';
    {
      const rows = [];
      for (let i = 1; i <= 12; i++) {
        const l = n.houses.cusps[i], s = C.signOf(l), r = C.RULER[s], rp = n.pts[r];
        const inside = Object.keys(n.pts).filter(k => n.pts[k].house === i && !['ASC', 'MC', 'SouthNode', 'Fortune', 'Spirit'].includes(k));
        const nm = k => Y.NAME ? Y.NAME[k] : k;
        const txt = [Y.HOUSE[i].long, `Eşiği ${C.SIGNS[s]} burcunda; yöneticisi ${nm(r)} ${rp.house}. evde (${Y.HOUSE[rp.house].short}), bu yüzden bu evin konusu o alana akabilir.`, inside.length ? `Bu evde ${inside.map(nm).join(', ')} var; evin konusu onların tonuyla çalışır.` : 'Bu evde gezegen yok; konu daha çok yöneticisi üzerinden okunur.'];
        rows.push(`<div class="block pl-card" data-a="${esc(dms(l).t + ' ' + C.SIGNS[s])}" data-b="${esc(nm(r) + ', ' + rp.house + '. evde')}" data-c="${inside.length}"><h3>${i}. ev · ${esc(Y.HOUSE[i].short)}</h3><p class="meta">${C.SIGNS[s]} ${dms(l).t} · yönetici ${esc(nm(r))}, ${rp.house}. ev${inside.length ? ' · içinde ' + inside.length + ' nokta' : ''}</p><div class="prose">${txt.map(t => `<p>${t}</p>`).join('')}</div></div>`);
      }
      $('#nat-hdeck').innerHTML = rows.join('');
      tdSync('#nat-hdeck', '#nh-tbl', ['Ev', 'Başlangıç', 'Yönetici'], (u, q) => [q('h3').split(' · ')[0], u.dataset.a, u.dataset.b]);
    }
    try { pnRender(n); } catch (err) { console.error(err); }
    {
      const cards = [...n.aspects].sort((p, q) => p.dev - q.dev).slice(0, 12).map(x => `<div class="block pl-card" data-a="${x.dev.toFixed(1).replace('.', ',')}°" data-b="${x.applying == null ? '' : x.applying ? 'yaklaşan' : 'ayrılan'}"><h3>${G(x.a)}${NM(x.a)} ${aspG(x.asp)} ${G(x.b)}${NM(x.b)}</h3><p class="meta">orb ${n1(x.dev)}°${x.applying == null ? '' : x.applying ? ' · yaklaşan' : ' · ayrılan'}</p><div class="prose"><p>${cap(Y.KEY[x.a])} ile ${Y.KEY[x.b]} arasında ${Y.ASPECT[x.asp].rel}.</p>${Y.dynamicLine ? `<p>${Y.dynamicLine(n, x)}</p>` : ''}</div></div>`);
      $('#nat-adeck').innerHTML = cards.join('');
      tdSync('#nat-adeck', '#na-tbl', ['Açı', 'Orb', 'Durum'], (u, q) => [q('h3'), u.dataset.a, u.dataset.b]);
      const nmk = k => Y.NAME[k] || k, hs = k => `${C.SIGNS[n.pts[k].sign]} burcunda, ${n.pts[k].house}. evde (${Y.HOUSE[n.pts[k].house].short})`;
      const dk = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].filter(k => n.dig[k] && n.pts[k] && Y.KEY[k]);
      const dc = [], tc = [];
      for (const k of dk) {
        const p = n.pts[k], d = n.dig[k], sg = C.SIGNS[p.sign], dn = Math.floor(p.deg / 10) + 1, fr = d.faceRuler, tr = d.termRuler;
        if (fr && n.pts[fr]) dc.push(`<div class="block pl-card" data-a="${esc(sg + ' ' + dms(p.lon).t)}" data-b="${esc(nmk(fr))}"><h3>${G(k)}${NM(k)} · ${dn}. dekan</h3><p class="meta">${sg} ${dms(p.lon).t} · dekan yöneticisi ${esc(nmk(fr))}</p><div class="prose"><p>${nmk(k)} ${sg} burcunun ${dn}. dekanında (${(dn - 1) * 10}–${dn * 10}°).</p><p>${fr === k ? `${nmk(k)} kendi dekanında: konusu (${Y.KEY[k]}) burç içinde ek bir destek bulur.` : `Dekan yöneticisi ${nmk(fr)}: ${nmk(k)} gezegeninin konusuna (${Y.KEY[k]}) ${Y.KEY[fr]} tonu karışabilir.`}</p>${fr === k ? '' : `<p>${nmk(fr)} senin haritanda ${hs(fr)}; dekanın rengi bu yerden okunabilir.</p>`}</div></div>`);
        const T = C.TERMS[p.sign]; let lo = 0, hi = 30; for (const t of T) { if (p.deg < t[1]) { hi = t[1]; break; } lo = t[1]; }
        if (tr && n.pts[tr]) tc.push(`<div class="block pl-card" data-a="${esc(sg + ' ' + lo + '–' + hi + '°')}" data-b="${esc(nmk(tr))}"><h3>${G(k)}${NM(k)} · ${nmk(tr)} sınırı</h3><p class="meta">${sg} ${dms(p.lon).t} · sınır ${lo}–${hi}° · yönetici ${esc(nmk(tr))}</p><div class="prose"><p>${nmk(k)} ${sg} burcunda, ${lo}–${hi}° arasındaki sınırda; bu dilimin yöneticisi ${nmk(tr)}.</p><p>${tr === k ? `${nmk(k)} kendi sınırında: konusu (${Y.KEY[k]}) kısmi bir güç ve destek alır.` : `Sınır, burcun ince bir ayarıdır: ${nmk(k)} gezegeninin konusuna (${Y.KEY[k]}) ${nmk(tr)} gezegeninin konusu (${Y.KEY[tr]}) küçük bir pay olarak katılabilir.`}</p>${tr === k ? '' : `<p>${nmk(tr)} senin haritanda ${hs(tr)}; sınırın payı bu yerden okunabilir.</p>`}</div></div>`);
      }
      $('#nat-ddeck').innerHTML = dc.join(''); $('#nat-tdeck').innerHTML = tc.join('');
      tdSync('#nat-ddeck', '#nd-tbl', ['Gezegen', 'Konum', 'Dekan yöneticisi'], (u, q) => [q('h3').split(' · ')[0], u.dataset.a, u.dataset.b]);
      tdSync('#nat-tdeck', '#nt-tbl', ['Gezegen', 'Sınır', 'Sınır yöneticisi'], (u, q) => [q('h3').split(' · ')[0], u.dataset.a, u.dataset.b]);
    }
  }

  // ------------------------------------------------------------ on iki ay
  const CAL = { on: new Set(['transit', 'ingress', 'station', 'eclipse', 'prog', 'sa', 'zr', 'prof', 'firdar']), min: 0 };
  const monthKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  let RD2 = null;
  function renderCalendar() {
    const host = $('#al-root'), chips = $('#cal-chips');
    if (!EV) { host.innerHTML = '<p class="wait">Almanak hesaplanıyor…</p>'; chips.innerHTML = ''; return; }
    const cnt = {};
    for (const e of EV) if (e.w >= CAL.min) { const g = group(e); cnt[g] = (cnt[g] || 0) + 1; }
    chips.innerHTML = GROUPS.map(([g, l]) => `<button type="button" class="chip" data-g="${g}" aria-pressed="${CAL.on.has(g)}">${l} <span class="c">${cnt[g] || 0}</span></button>`).join('');
    const start = new Date(), months = [];
    for (let i = 0; i < 12; i++) months.push(new Date(start.getFullYear(), start.getMonth() + i, 1));
    const allBy = new Map(months.map(d => [monthKey(d), []]));
    for (const e of EV) { const k = monthKey(D(e.ut)); if (allBy.has(k)) allBy.get(k).push(e); }
    const score = list => list.filter(e => !e.fast).reduce((s, e) => s + Math.max(0, e.w - 2), 0);
    const max = Math.max(1, ...Array.from(allBy.values()).map(score));
    const top3 = months.map((d, i) => [score(allBy.get(monthKey(d))), i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    const lunAll = C.lunations(N, NOW - 40, NOW + 400);
    const SEAS = m => m === 11 || m < 2 ? 'Kış' : m < 5 ? 'İlkbahar' : m < 8 ? 'Yaz' : 'Sonbahar';
    const WD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const today = new Date();
    const pages = months.map((d, i) => {
      const k = monthKey(d), all = allBy.get(k), list = all.filter(e => CAL.on.has(group(e)) && e.w >= CAL.min);
      const th = Y.themes(N, all), sent = Y.themeSentence(th), sc = score(all);
      const y = d.getFullYear(), m = d.getMonth(), nd = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
      const byDay = {}; for (const e of list) { const dd = D(e.ut).getDate(); (byDay[dd] = byDay[dd] || []).push(e); }
      const lunD = {}; for (const l of lunAll) { const dt = D(l.ut); if (dt.getFullYear() === y && dt.getMonth() === m) lunD[dt.getDate()] = l; }
      let cells = WD.map(w => `<div class="al-wd">${w}</div>`).join('');
      for (let q = 0; q < lead; q++) cells += '<div class="al-d o"></div>';
      for (let dd = 1; dd <= nd; dd++) {
        const es = byDay[dd] || [], l = lunD[dd], isT = today.getFullYear() === y && today.getMonth() === m && today.getDate() === dd;
        const mk = l ? (l.eclipse ? (l.type === 'new' ? '◐' : '◑') : l.type === 'new' ? '●' : '○') : '';
        const tt = l ? (l.eclipse ? (l.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması') : l.type === 'new' ? 'Yeni Ay' : 'Dolunay') : '';
        cells += `<div class="al-d${isT ? ' t' : ''}${l && l.eclipse ? ' ec' : ''}"${tt ? ` title="${tt}"` : ''}><span class="n">${dd}</span><span class="m">${mk}</span><span class="p">${es.slice(0, 4).map(e => `<i${e.w >= 5 ? ' class="h"' : ''}></i>`).join('')}</span></div>`;
      }
      const pick = list.slice().sort((a, b) => b.w - a.w || a.ut - b.ut).slice(0, 9).sort((a, b) => a.ut - b.ut);
      const li = e => {
        const ds = describe(e), x = Y.explain(N, e), ph = plainHead(e), ak = (C.ASP[e.asp] || {}).kind, tone = ak === 'hard' ? 'zor' : ak === 'soft' ? 'destek' : '';
        return `<li><b>${F.dml.format(D(e.ut))}</b> · ${ph || ds.t}${tone ? ` <span class="rp-tone ${tone}">${tone === 'zor' ? 'zorlayıcı' : 'destekleyici'}</span>` : ''}${e.lordHit ? ' <span class="rp-tone">yılın lordu</span>' : ''}${ph ? `<br><span class="tech">${ds.t}</span>` : ''}${x.text ? `<br><span class="al-tx">${x.text}</span>` : ''}</li>`;
      };
      const yk = top3.includes(i) ? 'yoğun ay' : sc / max < 0.25 ? 'sakin ay' : 'orta tempo';
      const attrs = ` data-heat="${(sc / max).toFixed(2)}"${top3.includes(i) ? ' data-hot="1"' : ''} data-tease="${esc(sent ? sent : 'Sakin bir ay')}"`;
      const body = `<div class="rp-card red"><span class="k">Ayın teması</span><p>${sent ? `<b>${sent}</b>` : 'Bu ay sakin: öne çıkan bir yoğunlaşma yok.'}</p><span class="rp-hbar" style="grid-template-columns:70px 1fr;margin:2px 0 0"><span class="k" style="margin:0">yoğunluk</span><span class="t"><span style="width:${(sc / max * 100).toFixed(0)}%"></span></span></span></div>`
        + `<div><div class="al-cal">${cells}</div><p class="al-leg">● Yeni Ay · ○ Dolunay · ◐ ◑ tutulma · noktalar o günün kayıtları (büyük nokta: yüksek öncelik)</p></div>`
        + `<div class="rp-card"><span class="k">${list.length} kayıt · en önemli ${pick.length}</span>${pick.length ? `<ul class="rp-list">${pick.map(li).join('')}</ul>` : '<p class="muted">Bu filtrelerle kayıt yok.</p>'}</div>`;
      return `<section data-ch="${SEAS(m)}" class="rp-slide"${attrs}><header><h2>${F.my.format(d)}</h2><span>${SEAS(m)} · ${yk}</span></header><div class="rp-body">${body}</div><footer><span>Semaname · Almanak</span><span>${i + 1}</span></footer></section>`;
    });
    host.innerHTML = pages.join('');
    trimPages(host);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => trimPages(host));
    if (!RD2) RD2 = semReader(host, {});
    RD2.refresh();
  }

  // ------------------------------------------------------------ tarih sorgula
  function renderPSR(ut) {
    if (!$('#sd-psr')) return;
    const so = srOpts(), psr = C.progressedSR(N, ut, so.srLat, so.srLon, S.hsys);
    if (psr) {
      const pc = C.psrContacts(N, ut - 7, ut + 21, so.srLat, so.srLon, S.hsys);
      const pTxt = x => `İlerletilmiş dönüş ${x.angle === 'ASC' ? 'Yükselen’i' : 'MC’si'}, ${x.src === 'natal' ? 'doğum haritasındaki' : 'dönüş haritasındaki'} ${x.asp === 'conj' ? NM(x.target) + ' üzerinden geçer' : Y.GEN[x.target] + ' karşısından geçer'}`;
      $('#sd-psr').innerHTML = `<p>Bugün ilerletilmiş dönüş Yükselen’i ${posL(psr.houses.asc)} (haritanın ${C.houseOf(psr.houses.asc, N.houses.cusps)}. evi),<br>MC’si ${posL(psr.houses.mc)} (haritanın ${C.houseOf(psr.houses.mc, N.houses.cusps)}. evi).<br>İlerletilmiş dönüş Ay’ı ${posL(psr.pts.Moon.lon)}.</p>` +
        (pc.length ? `<div class="today-list" style="margin-top:8px">${pc.map(x => `<div class="t"><time>${F.dm.format(D(x.ut))}</time><span${x.ut < ut ? ' class="muted"' : ''}>${pTxt(x)}</span></div>`).join('')}</div><p class="meta" style="margin-top:6px">Seçilen tarihin bir hafta öncesinden üç hafta sonrasına kadar. Bu temaslar birkaç günlük kısa vurgulardır.</p>` : '<p class="muted">Seçilen tarihin çevresinde açı teması yok.</p>');
    } else $('#sd-psr').innerHTML = '<p class="muted">İlerletilmiş dönüş hesaplanamadı.</p>';
  }
  function renderQuery(ut) {
    Q_UT = ut;
    const sn = C.snapshot(N, ut, srOpts());
    Q_SNAP = sn;
    $('#q-title').textContent = F.long.format(D(ut));
    $('#q-wheel').innerHTML = wheel(N, sn.transit, 'Doğum haritası ve seçilen tarihin transitleri');
    const p = sn.profection, fr = sn.firdar;
    const rows = [];
    const px = Y.explain(N, { tech: 'profYear', house: p.house, sign: p.sign, lord: p.lord, age: p.age, ut, w: 5 });
    rows.push(`<div class="lord-row"><span class="sc">Profeksiyon</span><div class="txt"><span class="head">${p.age} yaş · ${p.house}. ev · ${SG(p.sign)} ${C.SIGNS[p.sign]} · yılın lordu ${G(p.lord)}${SH(p.lord)}</span><p>${px.text}</p><p class="entry-c">Ay: ${p.month.house}. ev, ${C.SIGNS[p.month.sign]}, ay lordu ${SH(p.month.lord)} (${fdx(p.month.start)} – ${fdx(p.month.end)}). ${Y.planetCondition(N, p.lord)}</p></div></div>`);
    for (const lot of ['Spirit', 'Fortune']) {
      const ch = sn.zr[lot];
      if (!ch.length) continue;
      const head = ch.slice(0, 3).map(x => `L${x.level} ${SG(x.sign)} ${C.SIGNS[x.sign]}${peak(x.peak)}${lbB(x.lb)}`).join(' · ');
      const l2 = ch[1] || ch[0];
      const l3 = ch[2] ? `<p class="entry-c">L3 ${C.SIGNS[ch[2].sign]} (${SH(ch[2].lord)}), ${fdx(ch[2].start)} – ${fdx(ch[2].end)}: ${Y.SIGN[ch[2].sign].zr}.</p>` : '';
      rows.push(`<div class="lord-row"><span class="sc">Salınım · ${LOT[lot]}</span><div class="txt"><span class="head">${head}</span><p>${Y.zrPeriodText(N, lot, l2)}</p>${l3}</div></div>`);
    }
    if (fr) {
      const fx = Y.explain(N, { tech: 'firdar', major: fr.major.lord, sub: fr.sub ? fr.sub.lord : null, ut, w: 3 });
      rows.push(`<div class="lord-row"><span class="sc">Firdar</span><div class="txt"><span class="head">${G(fr.major.lord)}${SH(fr.major.lord)}${fr.sub ? ` / ${G(fr.sub.lord)}${SH(fr.sub.lord)}` : ''} <span class="muted">${fr.sub ? `${fdx(fr.sub.start)} – ${fdx(fr.sub.end)}` : ''}</span></span><p>${fx.text}</p></div></div>`);
    }
    { const tmp = document.createElement('div'); tmp.innerHTML = rows.join('');
      const its = [...tmp.querySelectorAll('.lord-row')].map((r, i) => { const t = r.querySelector('.sc').textContent, hd = r.querySelector('.head'), head = hd ? hd.textContent.replace(/\s+/g, ' ').trim() : '', ps = [...r.querySelectorAll('.txt > p')].map(x => x.innerHTML); return { row: [esc(t), esc(head.length > 60 ? head.slice(0, 58).replace(/\s\S*$/, '') + '…' : head)], card: zqCard('q', i, esc(t), esc(head), ps.join('\n')) }; });
      const fr0 = $('#q-frame'); if (fr0) { fr0.innerHTML = lunSplitHtml('Zaman lordları', 'O anın çerçevesi', ['Teknik', 'Dönem'], its, 'Okuma', 'Çerçevenin okuması'); lunWire(fr0); }
      const dq = D(ut), dss = `${dq.getUTCFullYear()}-${String(dq.getUTCMonth() + 1).padStart(2, '0')}-${String(dq.getUTCDate()).padStart(2, '0')}`, dts = dss.split('-').reverse().join('.');
      const qs = $('#q-seq'); if (qs) qs.innerHTML = dekSeq(k => C.bodyLon(k, ut), false, { kicker: 'Seçilen an · sıra', title: 'Gezegen sıralaması' });
      const ql = $('#q-lp'); if (ql) ql.innerHTML = lpHtml(false, { ds: dss, lonOf: k => C.bodyLon(k, ut), kicker: 'Yaşam yolu · seçilen tarih ' + dts, title: 'Seçilen tarihin yaşam yolu sayısı' }); }
    const tr = contactEvents(sn, ['transit']);
    $('#q-tr').innerHTML = tr.length ? tr.map(a => entry(a.e, { when: a.when, nopri: true, nopast: true })).join('') : '<p class="muted">Orb içinde transit teması yok.</p>';
    const pr = contactEvents(sn, ['prog', 'sa']);
    $('#q-prog').innerHTML = `<p class="meta">İlerletilmiş tarih ${fdt(sn.prog.pu)} · güneş arkı ${n1(sn.prog.sa, 2)}° · ilerletilmiş Ay evresi ${Math.round(sn.prog.phase)}°</p>` + (pr.length ? pr.map(a => entry(a.e, { when: a.when, nopri: true, nopast: true })).join('') : '<p class="muted">1° içinde progresyon ya da güneş arkı teması yok.</p>');

    let T = `<table><thead><tr><th>Nokta</th><th>Transit</th><th class="r">Doğum evi</th><th>İlerletilmiş</th></tr></thead><tbody>`;
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'ASC', 'MC']) {
      const t = sn.transit[k], q = sn.prog.pts[k];
      T += `<tr><td>${G(k)}${SH(k)}</td><td>${t ? posL(t.lon) + (t.retro ? ' <span class="muted">geri</span>' : '') : '–'}</td><td class="r">${t ? t.house : ''}</td><td>${q ? posL(q.lon) : '–'}</td></tr>`;
    }
    $('#q-pos').innerHTML = T + '</tbody></table>';
    restoreSynth('d:' + dayKey(ut), $('#synth-date'));
  }
  const dayKey = ut => { const d = D(ut); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function qDateToUt() {
    const v = $('#qdate').value, t = $('#qtime').value || '12:00';
    if (!v) return NOW;
    const [y, m, d] = v.split('-').map(Number), [hh, mm] = t.split(':').map(Number);
    return C.utFromDate(new Date(y, m - 1, d, hh, mm));
  }
  function setQInputs(ut) {
    const d = D(ut), p = n => String(n).padStart(2, '0');
    $('#qdate').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    $('#qtime').value = `${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  // ------------------------------------------------------------ uzun dönemler
  let ZR_IDX = {}, ZR_WIRED = false;
  function zrGo(seg) {
    const k = seg && seg.dataset.zr, host = $('#zr-texts'); if (!k || ZR_IDX[k] == null || !host || !window.SemDeckGo) return;
    for (const x of $$('#zr-life .seg-b.sel')) x.classList.remove('sel');
    seg.classList.add('sel'); window.SemDeckGo(host, ZR_IDX[k]);
    const r = host.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.7) host.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function renderPeriods() {
    const span = 90 * 365.2422, t0 = N.ut, t1 = t0 + span, pct = u => (u - t0) / span * 100;
    let h = '';
    for (const lot of ['Spirit', 'Fortune']) {
      const l1 = C.zrL1(N, lot).filter(p => p.start < t1);
      h += `<div><div class="track-h"><strong>${LOT[lot]} Noktası · ${posL(N.pts[lot].lon)}</strong><span class="muted" >ana bölümler, 0–90 yaş</span></div><div class="track">`;
      for (const p of l1) {
        const pk = C.zrPeak(N, p.sign), w = pct(Math.min(p.end, t1)) - pct(p.start), cur = NOW >= p.start && NOW < p.end;
        h += `<div class="seg-b${pk ? ' pk-' + pk : ''}${cur ? ' cur' : ''}" data-zr="${lot}|${Math.round(p.start)}" tabindex="0" role="button" style="left:${pct(p.start).toFixed(2)}%;width:${w.toFixed(2)}%" title="${C.SIGNS[p.sign]} (${NM(p.lord)}) · ${fd(p.start)} – ${fd(p.end)}">${w > 4 ? SG(p.sign) + (w > 7 ? `&#8239;${Math.round((p.end - p.start) / C.settings.zrYear)}` : '') : ''}</div>`;
      }
      h += `<div class="nowline" style="left:${pct(NOW).toFixed(2)}%" title="Bugün"></div></div><div class="axis">${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map(a => `<span style="left:${(a / 90 * 100).toFixed(2)}%">${a}</span>`).join('')}</div></div>`;
    }
    $('#zr-life').innerHTML = h;
    // Dikey liste-deste: yukarıdaki çubuklar liste, aşağıdaki deste seçilen bölümün okuması. Çubuğa tıklayınca deste o karta gider.
    let tx = ''; const zrIdx = {}; let zn = 0;
    const zc = (lot, kick, sg, lord, a, b, body, extra) => `<div class="block pl-card" data-dk="zr|${lot}|${kick}|${sg}|${Math.round(a)}"><span class="kicker">${kick}</span><h3>${LOT[lot]} · ${SG(sg)} ${C.SIGNS[sg]} <span class="muted">(${SH(lord)})</span></h3><p class="meta">${kick.split(' · ')[1] ? '' : ''}${fd(a)} – ${fd(b)}${extra || ''}</p><div class="prose"><p>${body}</p></div></div>`;
    for (const lot of ['Spirit', 'Fortune']) {
      for (const p of C.zrL1(N, lot).filter(q => q.start < t1)) {
        const cur = NOW >= p.start && NOW < p.end, pk = C.zrPeak(N, p.sign);
        zrIdx[lot + '|' + Math.round(p.start)] = zn++;
        tx += zc(lot, `${LOT[lot]} · ana bölüm`, p.sign, p.lord, p.start, p.end, Y.zrPeriodText(N, lot, p), (cur ? ' · şu an' : p.end < NOW ? ' · geçti' : '') + (pk ? ` · ${PEAK_TXT[pk]}` : ''));
      }
    }
    for (const lot of ['Spirit', 'Fortune']) {
      const l1 = SNAP.zr[lot] && SNAP.zr[lot][0]; if (!l1) continue;
      for (const sb of C.zrSubs(l1, 2)) {
        const cur = NOW >= sb.start && NOW < sb.end, pk = C.zrPeak(N, sb.sign);
        tx += zc(lot, `${LOT[lot]} · alt dönem`, sb.sign, sb.lord, sb.start, sb.end, Y.zrPeriodText(N, lot, sb, false), (cur ? ' · şu an' : sb.end < NOW ? ' · geçti' : '') + (pk ? ` · ${PEAK_TXT[pk]}` : ''));
        zn++;
      }
    }
    ZR_IDX = zrIdx;
    $('#zr-texts').innerHTML = tx;
    if (!ZR_WIRED) { ZR_WIRED = true; const lf = $('#zr-life'); lf.addEventListener('click', e => zrGo(e.target.closest('.seg-b[data-zr]'))); lf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.seg-b[data-zr]'); if (g) { e.preventDefault(); zrGo(g); } } }); }
    const cur = SNAP.firdar;
    {
      const fr = [];
      for (const p of C.firdaria(N, 80).filter(q => q.start < t0 + 80 * 365.2422)) {
        const isCur = !!(cur && Math.abs(cur.major.start - p.start) < 1e-6), fx = Y.explain(N, { tech: 'firdar', major: p.lord, sub: null, ut: p.start, w: 3 });
        fr.push({ row: [`${G(p.lord)}${NM(p.lord)}${isCur ? ' <b class="red">· şu an</b>' : ''}`, `${yrs(p.start - t0).toFixed(0)}–${yrs(p.end - t0).toFixed(0)} yaş`, fd(p.start)], card: zqCard('fird', 'm' + Math.round(p.start), `${G(p.lord)}${NM(p.lord)} dönemi`, `${p.years} yıl · ${fd(p.start)} – ${fd(p.end)}${isCur ? ' · şu an' : p.end < NOW ? ' · geçti' : ''}`, fx.text) });
        if (isCur) for (const sb of p.subs) {
          const sx = Y.explain(N, { tech: 'firdar', major: p.lord, sub: sb.lord, ut: sb.start, w: 3 }), sc = cur.sub && Math.abs(cur.sub.start - sb.start) < 1e-6;
          fr.push({ row: [`<span class="fd-sub">↳ ${G(sb.lord)}${SH(sb.lord)}${sc ? ' <b class="red">· şu an</b>' : ''}</span>`, `${n1(yrs(sb.start - t0))} yaş`, fd(sb.start)], card: zqCard('fird', 's' + Math.round(sb.start), `${NM(p.lord)} / ${NM(sb.lord)} alt dönemi`, `${fd(sb.start)} – ${fd(sb.end)}${sc ? ' · şu an' : sb.end < NOW ? ' · geçti' : ''}`, sx.text + (sx.note ? `\n${sx.note}` : '')) });
        }
      }
      $('#fird-frame').innerHTML = lunSplitHtml('Firdar', 'Pers dönemleri', ['Ana dönem', 'Yaş', 'Başlangıç'], fr, 'Okuma', 'Dönemin okuması'); lunWire($('#fird-frame'));
    }
    {
      const as = C.signOf(N.houses.asc), age = SNAP.profection.age, pf = [];
      for (let a = 0; a <= 95; a++) {
        const hs = a % 12 + 1, sg = (as + a) % 12, lord = C.RULER[sg], hy = Y.HOUSE[hs];
        pf.push({ row: [`${a}${a === age ? ' <b class="red">· şu an</b>' : ''}`, `${hs}. ev <span class="muted">${esc(hy.short)}</span>`, `${SG(sg)} ${C.SIGNS[sg]} · ${G(lord)}${NM(lord)}`], card: zqCard('prof', a, `${a}. yaş · ${hs}. ev`, `${SG(sg)} ${C.SIGNS[sg]} · yılın lordu ${NM(lord)}${a === age ? ' · şu an' : a < age ? ' · geçti' : ''}`, `${hy.year}${Y.P[lord] && Y.P[lord].lord ? `\n${NM(lord)} yılın lordudur: ${Y.P[lord].lord}` : ''}`) });
      }
      $('#prof-frame').innerHTML = lunSplitHtml('Profeksiyon', 'Yaşların evleri', ['Yaş', 'Ev', 'Burç ve yılın lordu'], pf, 'Okuma', 'Yılın okuması', 10, age); lunWire($('#prof-frame'));
    }
  }

  // Kişisel sekmeler: soldaki tıklanabilir tablo, sağdaki deste. Tablo, destenin kartlarından okunur; satır tıklanınca deste o karta gider.
  function tdSync(hostSel, tblSel, heads, rowFn) {
    const host = $(hostSel), t = $(tblSel); if (!host || !t) return;
    const us = [...host.children].filter(c => c.classList.contains('entry') || c.classList.contains('pl-card') || c.classList.contains('hr-item'));
    host._tbl = t;
    if (!us.length) { t.innerHTML = ''; return; }
    const tx = (u, s) => { const el = u.querySelector(s); return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
    t.innerHTML = `<table class="asp-list lun-t td-t"><thead><tr>${heads.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${us.map((u, i) => `<tr class="asp-go${u.classList.contains('past') ? ' past' : ''}"${u.dataset.tone ? ` data-tone="${esc(u.dataset.tone)}"` : ''} data-i="${i}" tabindex="0" role="button" title="Okumaya git">${rowFn(u, s => tx(u, s)).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (t._w) return; t._w = 1;
    const go = tr => { if (tr && window.SemDeckGo) window.SemDeckGo($(hostSel), +tr.dataset.i); };
    t.addEventListener('click', e => go(e.target.closest('tr.asp-go')));
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr.asp-go'); if (tr) { e.preventDefault(); go(tr); } } });
  }
  const tdEntry = (u, q) => [q('time'), q('.entry-t'), q('.entry-tech') || ''];
  const tdHeadsD = ['Tarih', 'Olay', 'Teknik'], tdHeadsO = ['Orb ve durum', 'Açı', 'Teknik'];
  function lunWire(host) {
    if (!host) return;
    const go = tr => { const sp = tr && tr.closest('.lun-split') || host, dk = sp.querySelector('.zq-deck, #cv-deck-g, #cv-deck-k'); if (tr && dk && window.SemDeckGo) window.SemDeckGo(dk, +tr.dataset.i); };
    for (const pg of host.querySelectorAll('.lun-pg')) lunPage(pg, 0);
    host.onclick = e => { const b = e.target.closest('.lun-pg [data-pg]'); if (b) { lunPage(b.closest('.lun-pg'), +b.dataset.pg); return; } go(e.target.closest('tr.asp-go')); };
    host.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr.asp-go'); if (tr) { e.preventDefault(); go(tr); } } };
  }
  function renderLunations() {
    const all = C.lunations(N, NOW - 0.5, NOW + 366);
    const list = all.filter(e => e.contacts && e.contacts.length); // yalnız natal temas taşıyan olaylar
    const ECLT = { total: 'tam', annular: 'halkalı', partial: 'parçalı', penumbral: 'yarıgölge' };
    const mk = e => e.eclipse ? (e.type === 'new' ? '◐' : '◑') : e.type === 'new' ? '●' : '○';
    const nmE = e => e.eclipse ? `${e.type === 'new' ? 'Güneş' : 'Ay'} tutulması (${ECLT[e.eclipse]})` : e.type === 'new' ? 'Yeni Ay' : 'Dolunay';
    const tn = k => k === 'ASC' ? 'Yükselen' : k === 'MC' ? 'MC' : NM(k);
    const cs = e => e.contacts.slice(0, 2).map(c => { const a = C.ASPECTS.find(x => x.key === c.asp); return `${tn(c.target)} ${a ? a.name.toLowerCase() : ''}`; }).join(', ');
    const dstr = e => { const dt = D(e.ut); return `${F.dml.format(dt)}, ${F.dt.format(dt).split(' ').pop()}`; };
    const rows = list.map((e, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git"><td>${dstr(e)}</td><td>${mk(e)} ${e.eclipse ? `<b>${nmE(e)}</b>` : nmE(e)}</td><td>${pos(e.lon)}</td><td>${e.house}. ev <span class="muted">${Y.HOUSE[e.house].topic}</span></td><td>${cs(e) || '<span class="muted">—</span>'}</td></tr>`).join('');
    const cards = list.map(e => {
      const pr = C.profectionAt(N, e.ut), txt = Y.lunationText(N, e, { yearSign: pr.sign, yearLord: pr.lord });
      return zqCard('lun', e.ut.toFixed(2), `${mk(e)} ${nmE(e)}`, `${dstr(e)} · ${pos(e.lon)} · ${e.house}. ev`, txt);
    }).join('');
    $('#lun-list').innerHTML = `<div class="lun-split"><div class="block lun-l"><span class="kicker">Önümüzdeki on iki ay</span><h3>Yeni Ay, Dolunay ve tutulmalar</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr><th>Tarih</th><th>Olay</th><th>Konum</th><th>Ev</th><th>Haritana temas</th></tr></thead><tbody>${rows}</tbody></table></div><p class="al-leg">● Yeni Ay · ○ Dolunay · ◐ ◑ tutulma</p></div><div class="block lun-r"><span class="kicker">Okuma</span><h3>Olayların okuması</h3><div class="zq-deck" id="lun-deck">${cards}</div></div></div>`;
    lunWire($('#lun-list'));
  }

  // genel Ay döngüsü: Almanak gibi aylık sayfalar, kişisel veri gerektirmez
  let RD3 = null;
  function renderGenelAy() {
    const host = $('#gay-root'); if (!host) return;
    const ECLT = { total: 'tam', annular: 'halkalı', partial: 'parçalı', penumbral: 'yarıgölge' };
    const SEAS = m => m === 11 || m < 2 ? 'Kış' : m < 5 ? 'İlkbahar' : m < 8 ? 'Yaz' : 'Sonbahar';
    const WD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const lun = C.lunations(N, NOW - 40, NOW + 400);
    const today = new Date();
    const nm = l => l.eclipse ? `${l.type === 'new' ? 'Güneş' : 'Ay'} tutulması (${ECLT[l.eclipse] || ''})` : l.type === 'new' ? 'Yeni Ay' : 'Dolunay';
    const mk = l => l.eclipse ? (l.type === 'new' ? '◐' : '◑') : l.type === 'new' ? '●' : '○';
    const evs = lun.filter(l => l.ut >= NOW - 0.5 && l.ut <= NOW + 366);
    const dstr = l => { const dt = D(l.ut); return `${F.dml.format(dt)}, ${F.dt.format(dt).split(' ').pop()}`; };
    const rows = evs.map((l, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git"><td>${dstr(l)}</td><td>${mk(l)} ${l.eclipse ? `<b>${nm(l)}</b>` : nm(l)}</td><td>${pos(l.lon)}</td></tr>`).join('');
    const cards = evs.map(l => {
      const sg = Y.SIGN[l.sign], base = l.eclipse ? 'Etkisi aylarca sürer; büyük kararları birkaç gün ertelemek gelenekte önerilir.' : l.type === 'new' ? 'Bir niyet yaz, küçük bir adım at.' : 'Neyin tamamlandığına bak, gereksizi bırak.';
      return zqCard('gay', l.ut.toFixed(2), `${mk(l)} ${nm(l)}`, `${dstr(l)} · ${pos(l.lon)}`, `${base}\n${C.SIGNS[l.sign]} burcunda gerçekleştiği için ${sg.zr} alanı gündemde; ${sg.light} bir ton taşıyor, gölgede ${sg.shadow} olabilir.`);
    }).join('');
    host.innerHTML = `<div class="lun-split"><div class="block lun-l"><span class="kicker">Önümüzdeki on iki ay</span><h3>Yeni Ay, Dolunay ve tutulmalar</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr><th>Tarih</th><th>Olay</th><th>Konum</th></tr></thead><tbody>${rows}</tbody></table></div><p class="al-leg">● Yeni Ay · ○ Dolunay · ◐ ◑ tutulma</p></div><div class="block lun-r"><span class="kicker">Okuma</span><h3>Olayların okuması</h3><div class="zq-deck" id="gay-deck">${cards}</div></div></div>`;
    lunWire(host);
  }


  // ------------------------------------------------------------ coğrafi astroloji (sade harita, çizgiler, açı hatları, kesişim ve parans)
  const GEO = { w: 360, cx: 0, cy: -8, sel: null, off: new Set(), on: new Set(['main']), sig: null, lines: null, cross: null, drag: null, moved: false, wired: false };
  const GEO_PL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const GEO_COL = { Sun: '#C28A1B', Moon: '#6B7B8C', Mercury: '#5E8C7B', Venus: '#C2607A', Mars: '#C2301F', Jupiter: '#3F6FB5', Saturn: '#55554F', Uranus: '#1F9BA6', Neptune: '#6A5BB5', Pluto: '#7A3E2E' };
  const GEO_ANG = { ASC: 'Yükselen', MC: 'MC', DSC: 'Alçalan', IC: 'IC' };
  const GEO_ABR = { ASC: 'As', MC: 'MC', DSC: 'Ds', IC: 'IC' };
  const GEO_ASPS = [[60, 'sext'], [90, 'sq'], [120, 'tri']];
  const GEO_TONE = { Sun: 'canlandırır ve görünür kılar', Moon: 'duyarlılığı ve bağlılığı artırır', Mercury: 'zihni ve konuşmayı hareketlendirir', Venus: 'yumuşatır, çeker ve keyif katar', Mars: 'hız, rekabet ve gerilim getirir', Jupiter: 'genişletir, fırsat ve cömertlik açar', Saturn: 'ciddiyet, sınır ve sınav getirir', Uranus: 'beklenmedik değişim ve özgürlük getirir', Neptune: 'sınırları bulanıklaştırır; ilham da yanılsama da getirebilir', Pluto: 'yoğunlaştırır ve dönüştürür' };
  const GEO_ANGSUBJ = { ASC: 'kişiliğin ve görünüşün', MC: 'iş hayatın ve toplumsal yerin', DSC: 'ilişkilerin ve ortaklıkların', IC: 'evin, ailen ve iç dünyan' };
  const geoText = (k, a) => {
    const ar = AREA[k] || '';
    const s = a === 'ASC' ? `${ar} konusu kişiliğinin önüne geçer; insanlar seni bu renkle tanır.` : a === 'MC' ? `${ar} konusu iş hayatında ve toplumsal görünürlükte belirginleşir.` : a === 'DSC' ? `${ar} konusu karşılaştığın insanlar ve ortaklıklar üzerinden gelir.` : `${ar} konusu ev, aile ve iç dünyanda köklenir.`;
    return `${cap(s)} Etkisi genelde ${GEO_TONE[k]}.`;
  };
  const geoAspText = L => {
    const A = C.ASP[L.asp], hard = A.kind === 'hard';
    return `${cap(AREA[L.k] || '')} konusu ${GEO_ANGSUBJ[L.a]} ile ${hard ? 'gerilimli bir açı kurar: hareket ve zorlanma getirir, emekle verim alınır' : 'uyumlu bir açı kurar: akışı kolaylaştırır'}. Doğrudan çizgiden daha hafif, daha dolaylı bir etkidir.`;
  };
  const wrap180 = x => ((x + 180) % 360 + 360) % 360 - 180;
  function geoMake(k, lonE, asp, which, ctx) {
    const R = Math.PI / 180, E = ctx.eps * R;
    const ra = C.raFromEcl(lonE, ctx.eps), dec = Math.asin(Math.sin(E) * Math.sin(lonE * R)) / R;
    const lm = wrap180(ra - ctx.g15), out = [];
    if (which.includes('MC')) out.push({ k, a: 'MC', asp, segs: [[[lm, -85], [lm, 85]]], lon: lm });
    if (which.includes('IC')) out.push({ k, a: 'IC', asp, segs: [[[wrap180(lm + 180), -85], [wrap180(lm + 180), 85]]], lon: wrap180(lm + 180) });
    for (const [a, sgn] of [['ASC', -1], ['DSC', 1]]) {
      if (!which.includes(a)) continue;
      const segs = []; let cur = [], prev = null;
      for (let lat = -84; lat <= 84; lat += 1) {
        const x = -Math.tan(lat * R) * Math.tan(dec * R);
        if (Math.abs(x) > 1) { if (cur.length > 1) segs.push(cur); cur = []; prev = null; continue; }
        const lon = wrap180(ra + sgn * Math.acos(x) / R - ctx.g15);
        if (prev != null && Math.abs(lon - prev) > 180) { if (cur.length > 1) segs.push(cur); cur = []; }
        cur.push([lon, lat]); prev = lon;
      }
      if (cur.length > 1) segs.push(cur);
      out.push({ k, a, asp, segs, ra, dec, sgn, g15: ctx.g15 });
    }
    return out;
  }
  function geoLines() {
    const h0 = C.houses(N.ut, 0, 0, 'O'), ctx = { g15: h0.ramc, eps: h0.eps }, main = [], asps = [];
    for (const k of GEO_PL) {
      const p = N.pts[k]; if (!p) continue;
      main.push(...geoMake(k, p.lon, 0, ['MC', 'IC', 'ASC', 'DSC'], ctx));
      for (const [ang, key] of GEO_ASPS) for (const sg of [1, -1]) asps.push(...geoMake(k, C.norm(p.lon + sg * ang), key, ['MC', 'ASC'], ctx).map(L => Object.assign(L, { ang: sg * ang })));
    }
    return { main, asps };
  }
  // çizginin verilen enlemdeki boylamı (dikey çizgilerde sabit)
  function geoLonAt(L, lat) {
    if (L.a === 'MC' || L.a === 'IC') return L.lon;
    const R = Math.PI / 180, x = -Math.tan(lat * R) * Math.tan(L.dec * R);
    if (Math.abs(x) > 1) return NaN;
    return wrap180(L.ra + L.sgn * Math.acos(x) / R - L.g15);
  }
  function geoDist(L, lat, lon) {
    const c = Math.max(0.2, Math.cos(lat * Math.PI / 180)), lo = geoLonAt(L, lat);
    return Number.isNaN(lo) ? 99 : Math.abs(wrap180(lon - lo)) * c;
  }
  // iki gezegenin çizgilerinin kesiştiği noktalar (aynı anda iki açıda: parans enlemleri de bunlardır)
  function geoCross(lines) {
    const out = [];
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
      const A = lines[i], B = lines[j]; if (A.k === B.k) continue;
      const va = A.a === 'MC' || A.a === 'IC', vb = B.a === 'MC' || B.a === 'IC';
      if (va && vb) continue;
      let prev = null;
      for (let lat = -80; lat <= 80; lat += 0.5) {
        const la = geoLonAt(A, lat), lb = geoLonAt(B, lat);
        if (Number.isNaN(la) || Number.isNaN(lb)) { prev = null; continue; }
        const d = wrap180(la - lb);
        if (prev && Math.abs(d) < 60 && Math.abs(prev.d) < 60 && (d === 0 || prev.d * d < 0)) {
          const t = Math.abs(prev.d) / (Math.abs(prev.d) + Math.abs(d)), ll = prev.lat + t * 0.5;
          out.push({ A, B, lat: ll, lon: wrap180(geoLonAt(A, ll)) });
        }
        prev = { d, lat };
      }
    }
    return out;
  }
  const geoPlace = () => GEO.sel || { name: 'Doğum yerin', lat: N.lat, lon: N.lon, birth: true };
  const GEO_NAME = L => `${NM(L.k)} · ${L.asp ? C.ASP[L.asp].name + ' ' : ''}${GEO_ANG[L.a]}`;
  function geoSelect(lat, lon, name) {
    if (!name) { let best = null, bd = 99; for (const c of CITIES) { const d = Math.hypot((c[1] - lat), (c[2] - lon) * Math.cos(lat * Math.PI / 180)); if (d < bd) { bd = d; best = c; } } if (best && bd < Math.max(0.6, GEO.w / 90)) { lat = best[1]; lon = best[2]; name = best[0]; } }
    GEO.sel = { name: name || `${n1(lat, 1)}°, ${n1(lon, 1)}°`, lat, lon };
    const sel = $('#geo-city'); if (sel) sel.value = name || 'Haritada seçilen nokta';
    geoDraw(); geoInfo();
  }
  function geoInfo() {
    const P = geoPlace();
    const M = C.chart({ ut: N.ut, lat: P.lat, lon: P.lon, hsys: S.hsys });
    $('#geo-kick').textContent = P.birth ? 'Doğum yerin' : 'Seçilen yer';
    $('#geo-h').textContent = P.name;
    const rows = GEO_PL.filter(k => M.pts[k]).map(k => { const nh = N.pts[k].house, mh = M.pts[k].house; return `<tr><td>${G(k)}${SH(k)}</td><td class="r">${nh}</td><td class="r">${mh}${nh !== mh ? ' <span class="muted">değişti</span>' : ''}</td></tr>`; }).join('');
    $('#geo-now').innerHTML = `<p>${P.birth ? 'Burada harita senin doğum haritanla aynı.' : `Burada Yükselen <b>${C.SIGNS[C.signOf(M.houses.asc)]}</b>, MC <b>${C.SIGNS[C.signOf(M.houses.mc)]}</b> olur (doğumda Yükselen ${C.SIGNS[C.signOf(N.houses.asc)]}, MC ${C.SIGNS[C.signOf(N.houses.mc)]}).`}</p><div class="tbl-wrap"><table><thead><tr><th>Gezegen</th><th class="r">Doğum evi</th><th class="r">Bu yerde</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    const km = d => d < 0.3 ? 'çok yakın' : '~' + Math.max(10, Math.round(d * 111 / 10) * 10) + ' km';
    const more = (arr, n) => arr.length > n ? `<p class="muted">+${arr.length - n} çizgi daha (haritadaki filtrelerle daralt).</p>` : '';
    const vis = L => !GEO.off.has(L.k);
    const near = GEO.lines.main.filter(vis).map(L => ({ L, d: geoDist(L, P.lat, P.lon) })).filter(x => x.d <= 4).sort((x, y) => x.d - y.d);
    let h = near.length ? near.slice(0, 8).map(({ L, d }) => `<div class="geo-near-i"><span><span class="geo-sw" style="background:${GEO_COL[L.k]}"></span><b>${GEO_NAME(L)}</b> <span class="muted">${km(d)}</span></span><span>${geoText(L.k, L.a)}</span></div>`).join('') + more(near, 8) : '<p class="muted">Bu yerin 4° (yaklaşık 450 km) çevresinde ana çizgi geçmiyor; harita doğum haritanla aynı karakterde okunur.</p>';
    const an = GEO.lines.asps.filter(vis).map(L => ({ L, d: geoDist(L, P.lat, P.lon) })).filter(x => x.d <= 2).sort((x, y) => x.d - y.d);
    h += `<h4 class="geo-sub">Açı hatları <span class="muted">(2° içinde)</span></h4>` + (an.length ? an.slice(0, 6).map(({ L, d }) => `<div class="geo-near-i"><span><span class="geo-sw" style="background:${GEO_COL[L.k]}"></span><b>${GEO_NAME(L)}</b> <span class="muted">${km(d)}</span></span><span>${geoAspText(L)}</span></div>`).join('') + more(an, 6) : '<p class="muted">Yakında açı hattı yok.</p>');
    const cr = GEO.cross.filter(x => vis(x.A) && vis(x.B)).map(x => ({ x, d: Math.hypot(x.lat - P.lat, wrap180(x.lon - P.lon) * Math.cos(P.lat * Math.PI / 180)) })).filter(o => o.d <= 4).sort((p, q) => p.d - q.d);
    h += `<h4 class="geo-sub">Kesişimler <span class="muted">(4° içinde)</span></h4>` + (cr.length ? cr.slice(0, 6).map(({ x, d }) => `<div class="geo-near-i"><span><span class="geo-sw" style="background:${GEO_COL[x.A.k]}"></span><span class="geo-sw" style="background:${GEO_COL[x.B.k]}"></span><b>${NM(x.A.k)} ${GEO_ABR[x.A.a]} × ${NM(x.B.k)} ${GEO_ABR[x.B.a]}</b> <span class="muted">${km(d)}</span></span><span>${cap(AREA[x.A.k])} ile ${AREA[x.B.k]} konuları bu noktada iç içe geçer; iki çizginin renkleri birbirine karışır.</span></div>`).join('') + more(cr, 6) : '<p class="muted">Yakında kesişim yok.</p>');
    const pr = GEO.cross.filter(x => vis(x.A) && vis(x.B)).map(x => ({ x, d: Math.abs(x.lat - P.lat) })).filter(o => o.d <= 1).sort((p, q) => p.d - q.d);
    h += `<h4 class="geo-sub">Parans <span class="muted">(enlem ±1° içinde)</span></h4><p class="muted" style="margin:0 0 4px">Parans: iki gezegenin gün içinde aynı anda açılarda olduğu enlem. Bu enlemde yaşayan herkes, boylamdan bağımsız olarak, bu çiftin birleşik etkisini gün içinde bir an yaşar.</p>` + (pr.length ? pr.slice(0, 6).map(({ x, d }) => `<div class="geo-near-i"><span><span class="geo-sw" style="background:${GEO_COL[x.A.k]}"></span><span class="geo-sw" style="background:${GEO_COL[x.B.k]}"></span><b>${NM(x.A.k)} ${GEO_ABR[x.A.a]} · ${NM(x.B.k)} ${GEO_ABR[x.B.a]}</b> <span class="muted">${n1(Math.abs(x.lat), 1)}°${x.lat >= 0 ? 'K' : 'G'}</span></span></div>`).join('') + more(pr, 6) : '<p class="muted">Bu enlemde parans yok.</p>');
    $('#geo-near').innerHTML = h;
  }
  function geoDraw() {
    const svg = $('#geo-map'); if (!svg || !window.SEM_GEO || !GEO.lines) return;
    const w = GEO.w, h = w / 2; GEO.cx = Math.max(-180 + w / 2, Math.min(180 - w / 2, GEO.cx)); GEO.cy = Math.max(-90 + h / 2, Math.min(90 - h / 2, GEO.cy));
    svg.setAttribute('viewBox', `${GEO.cx - w / 2} ${GEO.cy - h / 2} ${w} ${h}`);
    const px = (svg.clientWidth || 600), u = w / px;
    let s = `<path class="g-land" d="${window.SEM_GEO.land}"/><path class="g-bord" d="${window.SEM_GEO.borders}"/>`;
    for (let lo = -180; lo <= 180; lo += 30) s += `<line class="g-grid" x1="${lo}" x2="${lo}" y1="-90" y2="90"/>`;
    for (let la = -60; la <= 60; la += 30) s += `<line class="g-grid" x1="-180" x2="180" y1="${-la}" y2="${-la}"/>`;
    const fs = (11 * u).toFixed(2), vis = L => !GEO.off.has(L.k);
    if (GEO.on.has('parans')) {
      const seen = new Set();
      for (const x of GEO.cross) { if (!vis(x.A) || !vis(x.B)) continue; const key = Math.round(x.lat * 4); if (seen.has(key)) continue; seen.add(key); s += `<line class="g-par" x1="-180" x2="180" y1="${(-x.lat).toFixed(2)}" y2="${(-x.lat).toFixed(2)}"><title>Parans ${n1(Math.abs(x.lat), 1)}°${x.lat >= 0 ? 'K' : 'G'}: ${NM(x.A.k)} ${GEO_ABR[x.A.a]} · ${NM(x.B.k)} ${GEO_ABR[x.B.a]}</title></line>`; }
    }
    const drawL = (L, cls, label) => {
      const d = L.segs.map(sg => 'M' + sg.map(p => p[0].toFixed(2) + ' ' + (-p[1]).toFixed(2)).join('L')).join('');
      s += `<path class="g-l${L.a === 'IC' || L.a === 'DSC' ? ' d' : ''}${cls}" stroke="${GEO_COL[L.k]}" d="${d}"><title>${GEO_NAME(L)}</title></path>`;
      if (!label) return;
      const lab = L.a === 'MC' || L.a === 'IC' ? [L.lon, GEO.cy > 0 ? 70 : 74] : (() => { const sg = L.segs[0]; return sg ? sg[Math.floor(sg.length * 0.6)] : null; })();
      if (lab && Math.abs(lab[0] - GEO.cx) < w / 2 + 5) s += `<text class="g-t" x="${lab[0].toFixed(2)}" y="${(-lab[1]).toFixed(2)}" font-size="${fs}" text-anchor="middle">${GEO_GL(L.k).trim()}${L.asp ? C.ASP[L.asp].glyph : ''}${GEO_ABR[L.a]}</text>`;
    };
    if (GEO.on.has('asp')) for (const L of GEO.lines.asps) if (vis(L)) drawL(L, ' a', w < 120);
    if (GEO.on.has('main')) for (const L of GEO.lines.main) if (vis(L)) drawL(L, '', w < 200 || L.a === 'MC' || L.a === 'IC');
    if (GEO.on.has('cross')) for (const x of GEO.cross) if (vis(x.A) && vis(x.B)) s += `<circle class="g-x" cx="${x.lon.toFixed(2)}" cy="${(-x.lat).toFixed(2)}" r="${(3 * u).toFixed(3)}" fill="${GEO_COL[x.A.k]}" stroke="${GEO_COL[x.B.k]}"><title>${NM(x.A.k)} ${GEO_ABR[x.A.a]} × ${NM(x.B.k)} ${GEO_ABR[x.B.a]} · ${n1(Math.abs(x.lat), 1)}°${x.lat >= 0 ? 'K' : 'G'}</title></circle>`;
    const big = w < 140;
    for (const c of CITIES) {
      if (!(c[3] ? big : (w < 260 || ['İstanbul', 'Londra', 'New York', 'Tokyo', 'Los Angeles', 'Moskova', 'Dubai', 'Pekin', 'Paris'].includes(c[0])))) continue;
      if (c[3] && w > 60 && !['İstanbul', 'Ankara', 'İzmir'].includes(c[0])) continue;
      s += `<circle class="g-city" cx="${c[2]}" cy="${-c[1]}" r="${(2.6 * u).toFixed(3)}"/><text class="g-t" x="${c[2] + 4 * u}" y="${-c[1] + 3.5 * u}" font-size="${(10 * u).toFixed(2)}">${esc(c[0])}</text>`;
    }
    const P = geoPlace(); s += `<circle class="g-sel" cx="${P.lon}" cy="${-P.lat}" r="${(6 * u).toFixed(3)}"/>`;
    svg.innerHTML = s;
  }
  const GEO_GL = k => (C.GLYPH[k] ? C.GLYPH[k] + ' ' : '');
  function geoZoom(f, cx, cy) {
    const nw = Math.max(18, Math.min(360, GEO.w / f)), r = nw / GEO.w;
    if (cx != null) { GEO.cx = cx + (GEO.cx - cx) * r; GEO.cy = cy + (GEO.cy - cy) * r; }
    GEO.w = nw; geoDraw();
  }
  function geoClient(ev) { const svg = $('#geo-map'), r = svg.getBoundingClientRect(), w = GEO.w, h = w / 2; return [GEO.cx - w / 2 + (ev.clientX - r.left) / r.width * w, GEO.cy - h / 2 + (ev.clientY - r.top) / r.height * h]; }
  function geoWire() {
    if (GEO.wired) return; GEO.wired = true;
    const svg = $('#geo-map'), ptrs = new Map(); let pinch = null;
    svg.addEventListener('wheel', ev => { ev.preventDefault(); const [x, y] = geoClient(ev); geoZoom(ev.deltaY < 0 ? 1.25 : 0.8, x, y); }, { passive: false });
    svg.addEventListener('pointerdown', ev => { svg.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]); GEO.moved = false; GEO.drag = { x: ev.clientX, y: ev.clientY, cx: GEO.cx, cy: GEO.cy }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), w: GEO.w }; } });
    svg.addEventListener('pointermove', ev => {
      if (!ptrs.has(ev.pointerId)) return; ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); GEO.w = Math.max(18, Math.min(360, pinch.w * pinch.d / Math.max(10, d))); GEO.moved = true; geoDraw(); return; }
      const r = svg.getBoundingClientRect(), dx = ev.clientX - GEO.drag.x, dy = ev.clientY - GEO.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) GEO.moved = true;
      if (GEO.moved) { GEO.cx = GEO.drag.cx - dx / r.width * GEO.w; GEO.cy = GEO.drag.cy - dy / r.width * GEO.w; geoDraw(); }
    });
    const up = ev => { const was = ptrs.size; ptrs.delete(ev.pointerId); pinch = null; if (was === 1 && !GEO.moved) { const [x, y] = geoClient(ev); if (y > -85 && y < 85) geoSelect(-y, wrap180(x)); } GEO.drag = null; };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', ev => { ptrs.delete(ev.pointerId); pinch = null; });
    svg.addEventListener('dblclick', ev => { const [x, y] = geoClient(ev); geoZoom(2, x, y); });
    $('#geo-in').addEventListener('click', () => geoZoom(1.6, GEO.cx, GEO.cy));
    $('#geo-out').addEventListener('click', () => geoZoom(1 / 1.6, GEO.cx, GEO.cy));
    $('#geo-reset').addEventListener('click', () => { GEO.w = 360; GEO.cx = 0; GEO.cy = -8; geoDraw(); });
    window.addEventListener('resize', () => { if (!$('#tab-cografya').hidden) geoDraw(); });
    { const el = $('#geo-city'), ul = $('#sug-geo'), PL = window.SemPlaces; let cur = [], act = -1;
      const hide = () => { ul.hidden = true; el.setAttribute('aria-expanded', 'false'); act = -1; };
      const pick = c => { el.value = c.name; hide(); GEO.cx = c.lon; GEO.cy = -c.lat; if (GEO.w > 120) GEO.w = 120; geoSelect(c.lat, c.lon, c.name); };
      const show = () => { cur = PL ? PL.suggest(el.value, 8) : []; if (!cur.length) { hide(); return; } ul.innerHTML = cur.map((c, i) => `<li role="option" id="sug-geo-${i}" data-i="${i}" aria-selected="false">${esc(c.name)}<small>${c.tr ? 'Türkiye' : ''}</small></li>`).join(''); ul.hidden = false; el.setAttribute('aria-expanded', 'true'); act = -1; };
      const mark = () => { [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === act))); if (act >= 0) ul.children[act].scrollIntoView({ block: 'nearest' }); };
      el.addEventListener('input', show); el.addEventListener('focus', () => { if (el.value) { el.select(); show(); } });
      el.addEventListener('keydown', ev => {
        if (ul.hidden && ev.key === 'ArrowDown') { show(); ev.preventDefault(); return; }
        if (ul.hidden) return;
        if (ev.key === 'ArrowDown') { act = (act + 1) % cur.length; mark(); ev.preventDefault(); }
        else if (ev.key === 'ArrowUp') { act = (act - 1 + cur.length) % cur.length; mark(); ev.preventDefault(); }
        else if (ev.key === 'Enter') { if (act >= 0) pick(cur[act]); else if (cur.length) pick(cur[0]); ev.preventDefault(); }
        else if (ev.key === 'Escape') hide();
      });
      ul.addEventListener('pointerdown', ev => { const li = ev.target.closest('li'); if (!li) return; ev.preventDefault(); pick(cur[+li.dataset.i]); });
      el.addEventListener('blur', () => { setTimeout(hide, 120); const t = el.value.trim(); if (!t || !PL) return; const c = PL.find(t); if (c && (!GEO.sel || GEO.sel.name !== c.name)) pick(c); });
      $('#geo-birth').addEventListener('click', () => { GEO.sel = null; el.value = ''; geoDraw(); geoInfo(); }); }
    $('#geo-chips').addEventListener('click', ev => { const b = ev.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k; if (GEO.off.has(k)) GEO.off.delete(k); else GEO.off.add(k); b.setAttribute('aria-pressed', String(!GEO.off.has(k))); geoDraw(); geoInfo(); });
    $('#geo-layers').addEventListener('click', ev => { const b = ev.target.closest('button[data-l]'); if (!b) return; const l = b.dataset.l; if (GEO.on.has(l)) GEO.on.delete(l); else GEO.on.add(l); b.setAttribute('aria-pressed', String(GEO.on.has(l))); geoDraw(); });
  }
  function renderCografya() {
    if (!window.SEM_GEO) return;
    const sig = chartSig();
    geoWire();
    if (GEO.sig !== sig) {
      GEO.sig = sig; GEO.sel = null; GEO.lines = geoLines(); GEO.cross = geoCross(GEO.lines.main);
      $('#geo-chips').innerHTML = GEO_PL.map(k => `<button type="button" class="geo-chip" data-k="${k}" aria-pressed="${!GEO.off.has(k)}"><span class="geo-sw" style="background:${GEO_COL[k]}"></span>${NM(k)}</button>`).join('');
      $('#geo-layers').innerHTML = [['main', 'Ana hatlar'], ['asp', 'Açı hatları'], ['cross', 'Kesişimler'], ['parans', 'Parans enlemleri']].map(([l, t]) => `<button type="button" class="geo-chip lay" data-l="${l}" aria-pressed="${GEO.on.has(l)}">${t}</button>`).join('');
      $('#geo-city').value = '';
    }
    geoDraw(); geoInfo();
  }

  // ------------------------------------------------------------ rapor (paylaşılabilir, terimsiz)
  const AREA = { Sun: 'kimlik ve özgüven', Moon: 'duygular, ev ve aile', Mercury: 'iletişim ve kararlar', Venus: 'ilişkiler ve para', Mars: 'motivasyon ve cesaret', Jupiter: 'fırsatlar ve inançlar', Saturn: 'sorumluluklar', Uranus: 'özgürlük ihtiyacı', Neptune: 'hayaller ve sezgiler', Pluto: 'güç ve kontrol', ASC: 'kişisel yön ve beden', MC: 'kariyer ve itibar', NorthNode: 'hayat yönü', Fortune: 'genel koşullar', Spirit: 'meslek ve hedefler' };
  // n: eski dönem adı (yedek); h: başlık, okura hitap eden ve açı türüyle aynı yöne bakan biçimde (bible 2.5, karar defteri)
  const BODYP = {
    Saturn: { n: 'Sınanıyor olabilirsin', h: { hard: 'Sınanıyor olabilirsin', soft: 'Emeğinin karşılığını görebilirsin', conj: 'Yeniden yapılanma dönemine giriyor olabilirsin' }, hard: 'yük, gecikme ve ciddi kararlar; sabırla kurulan şey kalıcı olur', soft: 'istikrar ve emeğin karşılığı', conj: 'yeniden yapılanma ve sorumluluk' },
    Jupiter: { n: 'Destek görebilirsin', h: { hard: 'Fırsat var, ölçüyü kaçırma', soft: 'Destek görebilirsin', conj: 'Yeni kapılar açılıyor olabilir' }, hard: 'fırsat var ama aşırılık ve fazla vaat riski', soft: 'destek, şans ve açılan kapılar', conj: 'genişleme ve yeni kapılar' },
    Uranus: { n: 'Ani bir değişim gelebilir', h: { hard: 'Ani bir değişim gelebilir', soft: 'Yeniliğe açık olabilirsin', conj: 'Beklenmedik bir uyanış yaşayabilirsin' }, hard: 'ani gelişmeler ve kopuşlar; esneklik kazandırır', soft: 'yeniliğe uygun bir rüzgâr', conj: 'beklenmedik bir uyanış' },
    Neptune: { n: 'Kafan karışabilir', h: { hard: 'Kafan karışabilir', soft: 'İlhamın artabilir', conj: 'Sınırların incelebilir' }, hard: 'kafa karışıklığı; vaatleri ve belgeleri iki kez kontrol et', soft: 'ilham, sezgi ve şefkat', conj: 'sınırların incelmesi, ilham ve dağınıklık' },
    Pluto: { n: 'Derin bir dönüşüm yaşıyor olabilirsin', h: { hard: 'Bir güç sınavından geçiyor olabilirsin', soft: 'Derinden güçleniyor olabilirsin', conj: 'Köklü bir dönüşüm yaşıyor olabilirsin' }, hard: 'güç mücadelesi ve zorunlu değişim', soft: 'derinden güçlenme', conj: 'köklü bir dönüşüm' },
    NorthNode: { n: 'Yolunu bulabilirsin', h: { hard: 'Bırakman gereken bir şey olabilir', soft: 'Yolun açılabilir', conj: 'Anlamlı bir karşılaşma yaşayabilirsin' }, hard: 'bırakma ve sadeleşme', soft: 'yolun açılması ve doğru insanlarla karşılaşma', conj: 'büyüme ve anlamlı karşılaşmalar' }
  };
  const ELEM = [['Ateş', 'cesaret, atılganlık'], ['Toprak', 'pratiklik, sabır'], ['Hava', 'düşünce, iletişim'], ['Su', 'duygu, sezgi']];
  function plainEvent(e) {
    const k = e.asp === 'conj' ? 'conj' : (e.asp === 'sq' || e.asp === 'opp') ? 'hard' : 'soft';
    switch (e.tech) {
      case 'transit': { const b = BODYP[e.body]; if (!b || e.fast) return null; return { t: `${(b.h && b.h[k]) || b.n}: ${AREA[e.target]}`, d: cap(b[k] || b.conj) + '.', tone: k === 'hard' ? 'zor' : k === 'soft' ? 'destek' : 'yogun' }; }
      case 'eclipse': return { t: e.solar ? `Yeni bir sayfa açılabilir: ${Y.HOUSE[e.house].topic}` : `Bir konu kapanıyor olabilir: ${Y.HOUSE[e.house].topic}`, d: e.solar ? 'Bu alanda yeni bir sayfa açılabilir; etkisi aylarca sürebilir.' : 'Bu alanda bir konu sonuçlanabilir ya da kapanabilir.', tone: 'yogun' };
      case 'house': if (!['Jupiter', 'Saturn'].includes(e.body) || e.retro) return null; return e.body === 'Jupiter' ? { t: `Şans ${Y.HOUSE[e.house].short} alanına geçiyor`, d: `Yaklaşık bir yıl boyunca ${Y.HOUSE[e.house].topic} alanında büyüme ve destek.`, tone: 'destek' } : { t: `Sorumluluk ${Y.HOUSE[e.house].short} alanına geçiyor`, d: `Yaklaşık iki buçuk yıl ${Y.HOUSE[e.house].topic} alanında ciddiyet ve yapı kurma.`, tone: 'zor' };
      case 'profYear': return { t: `Yeni yaş yılı: ${Y.HOUSE[e.house].short}`, d: `Yılın ana konusu ${Y.HOUSE[e.house].topic}.`, tone: 'yogun' };
      case 'zr': if (e.level > 2) return null; return { t: e.level === 1 ? 'Hayatta yeni bir uzun bölüm' : e.peak === 10 ? 'Görünürlük dönemi başlıyor' : 'Yeni bir hayat evresi', d: `Önümüzdeki ${e.level === 1 ? 'yıllar' : 'aylar'}: ${Y.SIGN[e.sign].zr}.`, tone: e.peak === 10 ? 'destek' : 'yogun' };
      case 'firdar': if (e.sub && e.sub !== e.major) return null; return { t: 'Yeni bir yaşam dönemi', d: Y.FIRDAR[e.major], tone: 'yogun' };
      case 'station': { const b = BODYP[e.body]; if (!b || !e.contacts.length) return null; return { t: `${Y.NAME[e.body]} yön değiştiriyor: ${AREA[e.contacts[0].target]} öne çıkıyor olabilir`, d: 'Gezegen yön değiştirirken etkisi birkaç gün boyunca yoğunlaşır.', tone: 'yogun' }; }
      case 'sa': return { t: `Uzun vadeli olgunlaşma: ${AREA[e.body]} ve ${AREA[e.target]}`, d: 'Yaklaşık bir yıl hissedilen yavaş ve kalıcı bir tema.', tone: k === 'hard' ? 'zor' : k === 'soft' ? 'destek' : 'yogun' };
      case 'prog': return e.body === 'Moon' ? { t: `Duygusal odak: ${AREA[e.target]}`, d: 'Birkaç hafta süren bir iç vurgu.', tone: k === 'hard' ? 'zor' : k === 'soft' ? 'destek' : 'yogun' } : { t: `İçsel dönüm noktası: ${AREA[e.target]}`, d: 'Yıllara yayılan bir değişimin kesinleştiği an.', tone: 'yogun' };
      case 'progAngle': return { t: `Hayat yönünde olgunlaşma: ${AREA[e.target]}`, d: 'Yaklaşık bir yıl hissedilen kişisel bir değişim.', tone: 'yogun' };
      case 'progHouse': return { t: `Yeni duygusal dönem: ${Y.HOUSE[e.house].short}`, d: 'Yaklaşık iki buçuk yıl ilgin bu alana akar.', tone: 'yogun' };
      case 'progPhase': return { t: 'İç dünyada bir dönüm noktası', d: 'Uzun bir iç döngünün yeni evresi başlıyor.', tone: 'yogun' };
    }
    return null;
  }
  const cap = t => t ? t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1) : t;
  const TONE_TXT = { zor: 'zorlayıcı', destek: 'destekleyici', yogun: 'yoğun' };
  const DOMAINS = [['İş ve kariyer', [10, 6]], ['Para ve kaynaklar', [2, 8]], ['İlişkiler ve sosyal hayat', [7, 5, 11]], ['Ev, aile ve iç dünya', [4, 12]], ['Kişisel gelişim ve yolculuk', [1, 3, 9]]];
  function plainFull(e) {
    const p = plainEvent(e); if (!p) return null;
    const extra = [];
    if (e.tech === 'transit' && e.passes > 1) extra.push(e.pass === e.passes ? `Bu konu yıl içinde ${e.passes} kez gündeme geliyor; bu, son ve kapanış niteliğindeki geçiş.` : e.pass === 1 ? `Bu konu yıl içinde ${e.passes} kez gündeme gelecek; bu, ilk işaret.` : `Bu konu yıl içinde ${e.passes} kez gündeme geliyor; bu, gözden geçirme niteliğindeki ara geçiş.`);
    const w = (e.wins || []).find(x => e.ut >= x[0] - 1e-3 && e.ut <= x[1] + 1e-3);
    if (w) extra.push(`Etkisi yaklaşık ${fdx(w[0])} – ${fdx(w[1])} arasında hissedilir.`);
    const tg = e.target || (e.contacts && e.contacts[0] && e.contacts[0].target);
    if (tg && N.pts[tg] && N.pts[tg].house) extra.push(`Haritanda bu konu ${Y.HOUSE[N.pts[tg].house].topic} alanıyla da bağlantılı.`);
    if (e.lordHit) extra.push('Yılın ana temasına doğrudan değdiği için önemi artar.');
    return Object.assign({}, p, { d2: extra.join(' ') });
  }
  const domOf = e => { const t = Y.tags(N, e).sort((a, b) => b[1] - a[1]); const h0 = t.length ? t[0][0] : 0; return DOMAINS.map(([, h]) => h.includes(h0)); };
  function reportName() { return ($('#rp-name').value || S.name || 'İsimsiz').trim(); }
  function renderReport() {
    const root = $('#rp-root');
    const RY = RP_YEAR;
    const W0 = RY == null ? NOW : C.utFromDate(new Date(RY, 0, 1)), W1 = RY == null ? NOW + 365 : C.utFromDate(new Date(RY + 1, 0, 1));
    const EVr = RY == null ? EV : REP_EV[RY];
    if (!EV || !EVr) {
      root.innerHTML = '<p class="wait">Rapor hazırlanıyor…</p>';
      if (EV && RY != null && !REP_BUSY) { REP_BUSY = true; setTimeout(() => { try { REP_EV[RY] = C.allEvents(N, W0 - 0.5, W1 + 1); } catch (err) { REP_EV[RY] = []; console.error(err); } REP_BUSY = false; renderReport(); }, 30); }
      return;
    }
    const SNr = RY == null ? SNAP : (REP_SN[RY] = REP_SN[RY] || C.snapshot(N, W0 + 182, srOpts()));
    const R = window.SemRapor, n = N, name = esc(reportName());
    const range = `${fdl(W0)} – ${fdl(W1 - (RY == null ? 0 : 1))}`;
    const PG = '%%P%%';
    const pages = [];
    const page = (ch, kick, title, body, attrs) => pages.push(`<section data-ch="${ch}" class="rp-slide"${attrs || ''}><header><h2>${title}</h2><span>${kick}</span></header><div class="rp-body">${body}</div><footer><span>Semaname · ${name}</span><span>${PG}</span></footer></section>`);
    const card = (k, html, cls) => `<div class="rp-card${cls ? ' ' + cls : ''}">${k ? `<span class="k">${k}</span>` : ''}${html}</div>`;
    const tz = t => `<span class="rp-tone ${t}">${TONE_TXT[t]}</span>`;
    const SGN = s => `${SG(s)} ${C.SIGNS[s]}`;
    const mon = d => d.toLocaleDateString('tr-TR', { month: 'long' });

    // ---------- veri
    const yp = RY == null ? yearProfection() : (q => ({ pr: q, start: q.start, upcoming: false }))(C.profectionAt(N, W0 + 182)), pr = yp.pr;
    const months = []; const st0 = RY == null ? new Date() : new Date(RY, 0, 1); for (let i = 0; i < 12; i++) months.push(new Date(st0.getFullYear(), st0.getMonth() + i, 1));
    const inMonth = (e, d) => D(e.ut).getFullYear() === d.getFullYear() && D(e.ut).getMonth() === d.getMonth();
    const tsign = p => p.tone === 'destek' ? 1 : p.tone === 'zor' ? -1 : 0;
    const yEv = EVr.filter(e => e.ut >= W0 && e.ut < W1 && !e.fast && e.w >= 3).map(e => ({ e, p: plainFull(e), dm: domOf(e) })).filter(x => x.p);
    const sc2 = months.map(d => EVr.filter(e => !e.fast && e.w >= 3 && inMonth(e, d)).reduce((a, e) => a + (e.w - 2), 0));
    const mx = Math.max(1, ...sc2), top3 = sc2.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    const sg = months.map(d => yEv.filter(x => inMonth(x.e, d)).reduce((a, x) => a + (x.e.w - 2) * tsign(x.p), 0));
    const sgMax = Math.max(1, ...sg.map(Math.abs));
    const mixC = (c1, c2, t) => c1.map((v, k) => Math.round(v + (c2[k] - v) * t));
    const HC = { r: [238, 107, 94], y: [246, 211, 101], g: [107, 196, 138] };
    const heatOf = (v, m) => { const t = Math.max(-1, Math.min(1, v / m)); const c = t < 0 ? mixC(HC.y, HC.r, -t) : mixC(HC.y, HC.g, t); return `rgb(${c.join(',')})`; };
    const heatCol = v => heatOf(v, sgMax);
    const toneKey = (v, m) => { const t = v / m; return t < -0.25 ? 'zorlayici' : t > 0.25 ? 'destekleyici' : 'dengeli'; };
    const heatWord = v => ({ zorlayici: 'zorlayıcı', destekleyici: 'destekleyici', dengeli: 'dengeli' })[toneKey(v, sgMax)];
    const lunAll = C.lunations(n, W0 - 0.5, W1 + 35);
    const eclY = lunAll.filter(e => e.eclipse && e.ut >= W0 - 0.5 && e.ut <= W1);
    const bestM = sg.indexOf(Math.max(...sg)), worstM = sg.indexOf(Math.min(...sg));
    const distinct = (xs, k) => { const s = new Set(), o = []; for (const x of xs) { if (s.has(x.p.t)) continue; s.add(x.p.t); o.push(x); if (o.length >= k) break; } return o; };
    const winOf = x => { const m = /Etkisi yaklaşık [^.]*\./.exec(x.p.d2 || ''); return m ? m[0] : ''; };

    // ---------- 1 kapak
    pages.push(`<section data-ch="Kapak" data-tease="Sen kimsin?" class="rp-slide rp-cover"><header><span>Kişisel yıllık rapor</span><span>${range}</span></header><div class="cv"><div class="big">${name}</div><p class="lede">${esc(F.dl.format(new Date(S.date + 'T12:00:00')))}, ${esc(S.time.replace(':', '.'))}${S.place ? ' · ' + esc(S.place) : ''}</p><div class="w">${wheel(n, null, 'Doğum haritası').replace(/<title>[^<]*<\/title>/g, '')}</div><p class="lede">Doğduğun anın gökyüzü, karakterinin ana hatları ve önümüzdeki on iki ayın ay ay okunuşu.</p></div><footer><span>Semaname</span><span>${PG}</span></footer></section>`);

    // ---------- Sen
    const sSun = n.pts.Sun.sign, sMoon = n.pts.Moon.sign, sAsc = n.pts.ASC.sign;
    const X = R.SX;
    page('Sen', 'Doğduğun andaki gökyüzü', 'Sen kimsin?', `<p class="rp-lead">Üç temel işaret, karakterinin ana hatlarını çizer: özün, duygusal dünyan ve insanların seni ilk gördüğü hâl. Aşağıdakiler birer eğilimdir; seni tanımlamaz, bir yönünü aydınlatır.</p>`
      + card(`Özün · Güneş ${SGN(sSun)}`, `<p>${cap(X[sSun].core)}.</p><p><b>İş ve üretimde:</b> ${X[sSun].work}.</p><p><b>Zorlandığında:</b> ${X[sSun].stress}.</p><p><b>Gelişim yönün:</b> ${X[sSun].grow}.</p>`, 'red')
      + card(`Duygusal dünyan · Ay ${SGN(sMoon)}`, `<p>İçten içe ${X[sMoon].need} ihtiyaç duyabilirsin.</p><p><b>Yakın ilişkide:</b> ${X[sMoon].love}.</p><p><b>Yoruldukça:</b> ${X[sMoon].stress}.</p>`)
      + card(`Dışarıdan görünüşün · Yükselen ${SGN(sAsc)}`, `<p>Dünyaya ${X[sAsc].first} görünebilirsin; ilk izlenimin bu yönde olabilir.</p><p>${cap(X[sAsc].core)}.</p>`), ' data-tease="Güneş, Ay ve yükselen"');

    const ELEMS = [0, 0, 0, 0], MODES = [0, 0, 0];
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'ASC']) { const s = n.pts[k].sign; ELEMS[s % 4]++; MODES[s % 3]++; }
    const eHi = ELEMS.indexOf(Math.max(...ELEMS)), eLo = ELEMS.indexOf(Math.min(...ELEMS)), mHi = MODES.indexOf(Math.max(...MODES));
    const bar = (lab, v, tot) => `<div class="rp-hbar" style="grid-template-columns:96px 1fr 20px;margin:4px 0"><span style="font-size:12.5px">${lab}</span><span class="t"><span style="width:${(v / tot * 100).toFixed(0)}%"></span></span><b style="font-size:12.5px">${v}</b></div>`;
    const scl = C.CLASSICAL.map(p => ({ p, s: n.dig[p].score })).sort((a, b) => b.s - a.s);
    const hc0 = {}; for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) { const h = n.pts[k].house; hc0[h] = (hc0[h] || 0) + 1; }
    const topH = +Object.entries(hc0).sort((a, b) => b[1] - a[1])[0][0];
    page('Sen', 'Güçlü ve emek isteyen yanlar', 'Dengen', `<div class="rp-cols"><div>${card('Doğa dengen', ELEMS.map((v, i) => bar(R.ELEM_NAME[i], v, 11)).join('') + `<p>${R.ELEM_HI[eHi]}</p>` + (ELEMS[eLo] < ELEMS[eHi] ? `<p class="muted" style="margin-top:6px">${R.ELEM_LO[eLo]}</p>` : ''))}${card('Hayatının ağırlık merkezi', `<p>${cap(Y.HOUSE[topH].topic)}. İlginin ve çabanın en çok toplandığı yaşam alanı burası.</p>`, 'red')}</div><div>${card('Çalışma tarzın', MODES.map((v, i) => bar(R.MODE_NAME[i], v, 11)).join('') + `<p>${R.MODE_HI[mHi]}</p>`)}${card('Doğal kolaylık', `<p>${scl.slice(0, 2).map(x => cap(AREA[x.p])).join(' · ')}</p><p class="muted">Bu alanlarda işler daha az çabayla yürür.</p>`)}${card('Emek isteyen', `<p>${scl.slice(-2).reverse().map(x => cap(AREA[x.p])).join(' · ')}</p><p class="muted">Burada sabır ve bilinçli çaba karşılığını verir.</p>`)}</div></div>`, ' data-tease="Doğa ve çalışma dengen"');

    page('Sen', 'Yedi temel alan', 'Karakterinin yapı taşları', `<p class="rp-lead">Gökyüzünün yedi klasik “aktörü”, hayatının yedi temel alanını yönetir: her biri nasıl çalıştığını ve hayatın hangi bölgesinde görüldüğünü anlatır.</p><div class="tbl-wrap"><table><thead><tr><th>Alan</th><th>Nasıl işler</th><th>Nerede görünür</th></tr></thead><tbody>${C.CLASSICAL.map(k => { const p = n.pts[k], d = n.dig[k]; return `<tr><td><b>${cap(AREA[k])}</b><br><span class="muted">${d.score > 0 ? 'güçlü' : d.score < -4 ? 'emek isteyen' : 'dengeli'}</span></td><td>${cap(Y.SIGN[p.sign].light)}</td><td>${cap(Y.HOUSE[p.house].topic)}</td></tr>`; }).join('')}</tbody></table></div>`, ' data-tease="Yedi alan, tek tablo"');

    const zS = SNr.zr.Spirit[0], zF = SNr.zr.Fortune[0], fr = SNr.firdar;
    const nF = C.zrL1(n, 'Fortune').find(x => x.start >= zF.end - 1e-6), nS = C.zrL1(n, 'Spirit').find(x => x.start >= zS.end - 1e-6);
    const yr = u => D(u).getFullYear();
    page('Sen', 'Yıllara yayılan temalar', 'Hayatının uzun bölümleri', `<p class="rp-lead">Bazı temalar tek bir yıla sığmaz; yıllarca arka planda sürer. Bunlar hayatının uzun bölümleridir.</p>`
      + card('Meslek ve hedefler hikâyesi', `<p><b>${yr(zS.start)}–${yr(zS.end)}:</b> ${cap(Y.SIGN[zS.sign].zr)}.</p><p class="muted"><b>${yr(nS.start)} sonrasında:</b> ${Y.SIGN[nS.sign].zr}.</p>`, 'red')
      + card('Yaşam koşulları hikâyesi', `<p><b>${yr(zF.start)}–${yr(zF.end)}:</b> ${cap(Y.SIGN[zF.sign].zr)}.</p><p class="muted"><b>${yr(nF.start)} sonrasında:</b> ${Y.SIGN[nF.sign].zr}.</p>`)
      + (fr ? card('Şu anki yaşam dönemin', `<p>${R.DONEM[fr.major.lord] || ''}</p><p class="muted">${Math.round(yrs(fr.major.start - n.ut))}–${Math.round(yrs(fr.major.end - n.ut))} yaşları arasında sürer.</p>`) : '')
      + card('Nasıl okunmalı', `<p class="muted">Bu bölümler tek tek olaylardan çok yönü ve atmosferi anlatır. Hangi yılda hangi temanın öne çıktığını sonraki sayfalarda ay ay göreceksin.</p>`, 'soft'), ' data-tease="Yıllara yayılan temalar"');

    // ---------- Yıl
    const key3 = distinct(yEv.slice().sort((a, b) => b.e.w - a.e.w), 3).sort((a, b) => a.e.ut - b.e.ut);
    page('Yıl', `${fdxl(yp.start)} itibarıyla`, 'Yılın özeti', `<p class="rp-quote">Bu yılın konusu <b>${Y.HOUSE[pr.house].topic}</b>.</p><p class="rp-lead">${R.YEAR_TXT[pr.house]}</p>`
      + `<div class="rp-cols"><div>${card('Yılın yönünü belirleyen', `<p>Yılın akışını en çok <b>${AREA[pr.lord]}</b> alanındaki gelişmeler belirler.</p>`)}${card('Bu yıl için öneri', `<p>${R.YEAR_TIP[pr.house]}</p>`, 'red')}</div><div>${card('En destekleyici ay', `<span class="v">${mon(months[bestM])}</span><p class="muted">${heatWord(sg[bestM]) === 'destekleyici' ? 'Kapıların açıldığı, destek bulduğun ay.' : 'Göreceli olarak en rahat ay.'}</p>`)}${card('En zorlayıcı ay', `<span class="v">${mon(months[worstM])}</span><p class="muted">${heatWord(sg[worstM]) === 'zorlayıcı' ? 'Daha yavaş ve temkinli ilerlemek iyi gelir.' : 'Göreceli olarak en yoğun ay.'}</p>`)}${card('En hareketli ay', `<span class="v">${mon(months[top3[0]])}</span><p class="muted">Aynı ay içinde en çok gelişme burada toplanıyor.</p>`)}</div></div>`
      + (key3.length ? card('Üç kilit tarih', `<ul class="rp-list">${key3.map(x => `<li><b>${fdx(x.e.ut)}</b> · ${esc(x.p.t)}</li>`).join('')}</ul>`, 'soft') : ''), ' data-tease="Yılın konusu ve kilit tarihler"');

    const tile = (d, i, big) => `<div class="rp-hm-t" style="--hc:${heatCol(sg[i])}"><b>${big ? mon(d) : F.my.format(d).slice(0, 3)}</b><span>${heatWord(sg[i])}</span>${big ? `<em>${(() => { const th = Y.themes(n, EVr.filter(e => !e.fast && inMonth(e, d))).slice(0, 1); return th.length ? esc(cap(th[0].topic)) : 'Sakin bir ay'; })()}</em>` : ''}${top3.includes(i) ? '<i title="en hareketli üç aydan biri"></i>' : ''}</div>`;
    page('Yıl', 'On iki ayın rengi', 'Yılın ısı haritası', `<div class="rp-hm big">${months.map((d, i) => tile(d, i, true)).join('')}</div><div class="rp-hm-leg"><span>zorlayıcı</span><span class="bar"></span><span>destekleyici</span></div><p class="muted" style="font-size:12px">Renk ayın genel tonunu gösterir: kırmızıya yaklaştıkça zorlayıcı, sarı dengeli, yeşile yaklaştıkça destekleyici etkiler ağır basar. Siyah nokta en hareketli üç ayı işaretler. Bu bir hüküm değil, eğilimdir.</p>`, ' data-tease="Aylar, renklerle"');

    const trend = distinct(yEv.filter(x => x.e.w >= 4).sort((a, b) => b.e.w - a.e.w), 5).sort((a, b) => a.e.ut - b.e.ut);
    page('Yıl', 'Yıla yayılan büyük akımlar', 'Yılın ana akımları', `<p class="rp-lead">Bu başlıklar tek bir güne değil, haftalara ve aylara yayılır; yılın genel havasını onlar belirler.</p>${trend.map((x, i) => card(`${fdx(x.e.ut)} civarı`, `<p><b>${esc(x.p.t)}</b> ${tz(x.p.tone)}</p><p>${esc(x.p.d)} ${esc(winOf(x))}</p>`, i === 0 ? 'red' : '')).join('') || '<p class="muted">Bu yıl öne çıkan büyük bir akım yok; yılın konusu ve ay döngüsü belirleyici.</p>'}`, ' data-tease="Haftalara yayılan etkiler" data-trim="1"');

    // ---------- Alanlar
    DOMAINS.forEach(([nm], di) => {
      const A = R.ALAN[di], xs = yEv.filter(x => x.dm[di]);
      const zW = xs.filter(x => x.p.tone === 'zor').reduce((a, x) => a + x.e.w - 2, 0), dW = xs.filter(x => x.p.tone === 'destek').reduce((a, x) => a + x.e.w - 2, 0);
      const tk = !xs.length ? 'sakin' : zW > dW * 1.3 ? 'zor' : dW > zW * 1.3 ? 'destek' : 'karma';
      const ms = months.map(d => xs.filter(x => inMonth(x.e, d)).reduce((a, x) => a + (x.e.w - 2) * tsign(x.p), 0)), mm = Math.max(1, ...ms.map(Math.abs));
      const strip = `<div class="rp-hm">${months.map((d, i) => `<div class="rp-hm-t" style="--hc:${heatOf(ms[i], mm)};min-height:44px"><b style="font-size:12px">${F.my.format(d).slice(0, 3)}</b></div>`).join('')}</div><div class="rp-hm-leg"><span>zorlayıcı</span><span class="bar"></span><span>destekleyici</span></div>`;
      const pick = t => distinct(xs.filter(x => x.p.tone === t).sort((a, b) => b.e.w - a.e.w), 3).sort((a, b) => a.e.ut - b.e.ut);
      const dst = pick('destek'), zor = pick('zor');
      const lst = l => l.length ? `<ul class="rp-list">${l.map(x => `<li><b>${fdx(x.e.ut)}</b> · ${esc(x.p.t)}</li>`).join('')}</ul>` : '<p class="muted">Belirgin bir tarih yok.</p>';
      const tl = { zor: 'zorlayıcı yıl', destek: 'destekleyici yıl', karma: 'karışık yıl', sakin: 'sakin yıl' }[tk];
      page('Alanlar', `${tl} · ${A.kapsam}`, nm, `<p class="rp-lead">${A[tk]}</p>${strip}<div class="rp-cols"><div>${card('Elverişli tarihler', lst(dst))}</div><div>${card('Dikkatli olunacak tarihler', lst(zor))}</div></div>${card('Bu alan için üç öneri', `<ul class="rp-list">${A.ipucu.map(t => `<li>${t}</li>`).join('')}</ul>`, 'red')}`, ` data-tease="${tl}"`);
    });

    // ---------- Aylar
    months.forEach((d, i) => {
      const evs = EVr.filter(e => !e.fast && inMonth(e, d));
      const th = Y.themes(n, evs).slice(0, 2);
      const items = distinct(yEv.filter(x => inMonth(x.e, d)).sort((a, b) => b.e.w - a.e.w), 4).sort((a, b) => a.e.ut - b.e.ut);
      const lun = lunAll.filter(e => inMonth(e, d));
      const tk = toneKey(sg[i], sgMax), yk = top3.includes(i) ? 'yogun' : sc2[i] / mx < 0.25 ? 'sakin' : 'orta';
      const story = `${R.AY_TON[tk]} ${R.AY_YOG[yk]}${th.length ? ` Öne çıkan konular: ${th.map(x => x.topic).join('; ')}.` : ''}`;
      const doms = DOMAINS.map(([nm], di) => [nm, yEv.filter(x => inMonth(x.e, d) && x.dm[di])]);
      const dTone = xs => { const z = xs.filter(x => x.p.tone === 'zor').length, s = xs.filter(x => x.p.tone === 'destek').length; return !xs.length ? ['sakin', 'yogun'] : z > s ? ['zorlayıcı', 'zor'] : s > z ? ['destekleyici', 'destek'] : ['hareketli', 'yogun']; };
      const busiest = doms.map((x, di) => [x[1].length, di]).sort((a, b) => b[0] - a[0])[0];
      const tips = [];
      const hardN = items.filter(x => x.p.tone === 'zor').length, softN = items.filter(x => x.p.tone === 'destek').length;
      if (hardN > softN) tips.push(R.TONE_ONERI.zor); else if (softN) tips.push(R.TONE_ONERI.destek);
      if (lun.some(l => l.eclipse)) tips.push('Tutulma günlerinde büyük kararları birkaç gün ertele; gelişmeleri izle ve not al.');
      else if (lun.some(l => l.type === 'new')) tips.push(R.AY_RITUEL.new); else tips.push(R.AY_RITUEL.full);
      if (busiest && busiest[0]) tips.push(R.ALAN[busiest[1]].ipucu[i % 3]);
      const lunItem = l => `<li><b>${fdx(l.ut)} · ${l.eclipse ? (l.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması') : l.type === 'new' ? 'Yeni Ay' : 'Dolunay'}</b><br>${l.type === 'new' ? cap(Y.NEW_HOUSE[l.house]) : cap(Y.FULL_HOUSE[l.house])}.</li>`;
      const attrs = ` style="--heat:${(sc2[i] / mx).toFixed(2)};--hc:${heatCol(sg[i])}" data-heat="${(sc2[i] / mx).toFixed(2)}" data-hc="${heatCol(sg[i])}"${top3.includes(i) ? ' data-hot="1"' : ''} data-tease="${esc(th.length ? th.map(x => cap(x.topic)).join(' · ') : 'Sakin bir ay')}"`;
      page('Aylar', `${heatWord(sg[i])} ay · ${{ yogun: 'yoğun', orta: 'orta tempo', sakin: 'sakin' }[yk]}`, `${F.my.format(d)}`,
        card('Ayın hikâyesi', `<p>${esc(story)}</p>`, 'red')
        + card('Önemli anlar', items.length ? `<ul class="rp-list">${items.map(x => `<li><b>${fdx(x.e.ut)}</b> · ${esc(x.p.t)} ${tz(x.p.tone)}<br><span class="muted">${esc(x.p.d)}</span></li>`).join('')}</ul>` : '<p class="muted">Bu ay öne çıkan büyük bir tarih yok; Ay döngüsü ve gündelik akış belirleyici.</p>')
        + `<div class="rp-cols"><div>${card('Alanlara göre', doms.map(([nm, xs]) => { const [w, c] = dTone(xs); return `<div class="rp-hbar" style="grid-template-columns:1fr auto;margin:3px 0;gap:6px"><span style="font-size:12px">${nm}</span><span class="rp-tone ${c}">${w}</span></div>`; }).join(''))}</div><div>${card('Ay döngüsü', `<ul class="rp-list soft">${lun.map(lunItem).join('')}</ul>`)}</div></div>`
        + card('Bu ay için öneriler', `<ul class="rp-list">${tips.map(t => `<li>${t}</li>`).join('')}</ul>`, 'soft'), attrs);
    });

    // ---------- Tarihler
    page('Tarihler', 'Güçlü başlangıçlar ve kapanışlar', 'Yılın tutulmaları', `<p class="rp-lead">Tutulmalar yılda birkaç kez olur ve etkisi aylarca sürer: Güneş tutulması yeni bir sayfa, Ay tutulması bir sonuç ve kapanış getirme eğilimindedir. Gelenekte tutulma günlerinde büyük kararları birkaç gün ertelemek önerilir.</p>${eclY.map(e => card(`${fdl(e.ut)} · ${e.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması'}`, `<p><b>${cap(Y.HOUSE[e.house].topic)}.</b> ${e.type === 'new' ? `Bu alanda yeni bir sayfa açılır: ${Y.NEW_HOUSE[e.house]}.` : `Bu alanda bir konu sonuçlanır: ${Y.FULL_HOUSE[e.house]}.`}${e.contacts.length ? ` Sana doğrudan değiyor: ${AREA[e.contacts[0].target]}.` : ''}${e.eclipse === 'penumbral' ? ' Etkisi hafif kabul edilir.' : ''}</p>`, e.contacts.length ? 'red' : '')).join('') || '<p class="muted">Bu dönemde tutulma yok.</p>'}`, ' data-tease="Tutulma günleri" data-trim="1"');

    const allR = [], sR = new Set();
    for (const x of yEv.slice().sort((a, b) => a.e.ut - b.e.ut)) { if (x.e.w < 4 || sR.has(x.p.t + x.e.ut.toFixed(0))) continue; sR.add(x.p.t + x.e.ut.toFixed(0)); allR.push(x); }
    for (const l of eclY) allR.push({ e: { ut: l.ut }, p: { t: l.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması', d: Y.HOUSE[l.house].topic, tone: 'yogun' } });
    allR.sort((a, b) => a.e.ut - b.e.ut);
    const PER = 12, chunks = []; for (let k = 0; k < Math.min(allR.length, PER * 3); k += PER) chunks.push(allR.slice(k, k + PER));
    chunks.forEach((ch, ci) => page('Tarihler', 'Yılın tamamı', `Önemli tarihler${chunks.length > 1 ? ` (${ci + 1}/${chunks.length})` : ''}`, `<div class="tbl-wrap"><table><thead><tr><th>Tarih</th><th>Ne oluyor</th><th>Ton</th></tr></thead><tbody>${ch.map(x => `<tr><td class="d">${fd(x.e.ut)}</td><td><b>${esc(x.p.t)}</b><br><span class="muted">${esc(x.p.d)}</span></td><td>${tz(x.p.tone)}</td></tr>`).join('')}</tbody></table></div>`, ' data-tease="Tarih tarih çizelge" data-trim="1"'));

    // ---------- Rehber
    page('Rehber', 'Yılı nasıl kullanmalı', 'Raporu nasıl okumalı', R.REHBER.map(([t, d], i) => card('', `<p><b>${i + 1}. ${t}</b></p><p class="muted">${d}</p>`)).join('') + card('Bir not', '<p>Gökyüzünün konumları kesin hesaplanır; anlamları ise yüzyıllık bir sembol dilidir. Bu rapor bir kehanet değil, düşünmek için bir çerçevedir; astrolojinin olayları öngördüğü bilimsel olarak kanıtlanmamıştır.</p>', 'red'), ' data-tease="Bir not ile kapanış" data-tight="1"');

    root.innerHTML = pages.map((s, i) => s.replace(PG, String(i + 1))).join('');
    trimPages(root);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => trimPages(root));
    if (!RD) RD = semReader(root, {});
    RD.refresh();
  }
  // Taşan sayfalarda en alttaki maddeleri çıkarır (liste öğesi, tablo satırı ya da kart) ve sayfa hâlâ taşıyorsa uyarı bırakır.
  function trimPages(root) {
    const slides = Array.prototype.slice.call(root.children).filter(e => e.classList.contains('rp-slide'));
    if (!root.getClientRects().length) { if (window.ResizeObserver && !root._trimRO) { root._trimRO = new ResizeObserver(() => { if (root.getClientRects().length) { root._trimRO.disconnect(); root._trimRO = null; trimPages(root); } }); root._trimRO.observe(root); } return; }
    slides.forEach(s => {
      const body = s.querySelector('.rp-body'); if (!body) return;
      if (s._orig == null) s._orig = body.innerHTML; else body.innerHTML = s._orig;
      s.removeAttribute('data-over');
      const keep = [s.style.display, s.style.visibility, s.style.position];
      s.style.display = 'grid'; s.style.visibility = 'hidden'; s.style.position = 'absolute'; s.classList.add('rp-measure');
      let guard = 30;
      const over = () => body.scrollHeight > body.clientHeight + 1;
      while (over() && guard--) {
        const rows = body.querySelectorAll('tbody tr'), lis = body.querySelectorAll('.rp-list li'), cards = body.querySelectorAll(':scope > .rp-card');
        if (rows.length > 3) rows[rows.length - 1].remove();
        else if (s.hasAttribute('data-trim') && cards.length > 1) cards[cards.length - 1].remove();
        else { let best = null; body.querySelectorAll('.rp-list').forEach(u => { if (u.children.length > 1 && (!best || u.children.length >= best.children.length)) best = u; }); if (best) best.lastElementChild.remove(); else break; }
      }
      if (over()) s.setAttribute('data-over', '1');
      s.classList.remove('rp-measure'); s.style.display = keep[0]; s.style.visibility = keep[1]; s.style.position = keep[2];
    });
  }
  let RD = null, RP_YEAR = null, REP_EV = {}, REP_SN = {}, REP_BUSY = false;

  // Okuma modu: slayt (kaydırma, önceki/sonraki) ya da düz kaydırma. Kendi içinde bağımsız; indirilen rapora da aynen gömülür.
  function semReader(root, opt) {
    opt = opt || {};
    var KEY = 'semaname.okuma', doc = document, cur = 0, mode = 'slide', slides = [], first = true;
    mode = 'slide'; try { localStorage.removeItem(KEY); } catch (e) {}
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function off() { var tb = doc.querySelector('.tabs-bar'); return tb ? tb.offsetHeight : 0; }
    function titleOf(s) { var h = s.querySelector('h2'); return h ? h.textContent.trim() : 'Kapak'; }
    var head = doc.createElement('div'); head.className = 'rd-head';
    head.innerHTML = '<span class="rd-ch" aria-live="polite"></span>';
    var nav = doc.createElement('nav'); nav.className = 'rd-nav'; nav.setAttribute('aria-label', 'Rapor gezinme');
    nav.innerHTML = '<div class="rd-segs"></div><div class="rd-row"><button type="button" class="rd-btn prev" aria-label="Önceki slayt">‹ <span class="rd-lab">Önceki</span></button><button type="button" class="rd-btn next"><small></small><span class="t"></span><span class="s"></span></button></div>';
    var stage = doc.createElement('div'); stage.className = 'rd-stage';
    root.parentNode.insertBefore(stage, root);
    stage.appendChild(head); stage.appendChild(root); stage.appendChild(nav);
    var fsBtn = doc.createElement('button'); fsBtn.type = 'button'; fsBtn.className = 'rd-fs-btn'; fsBtn.textContent = 'Tam ekran'; fsBtn.setAttribute('aria-pressed', 'false');
    head.appendChild(fsBtn);
    function setFs(on) {
      stage.classList.toggle('rd-fs', on); doc.documentElement.classList.toggle('rd-lock', on);
      fsBtn.textContent = on ? 'Tam ekranı kapat' : 'Tam ekran'; fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      try {
        if (on && stage.requestFullscreen) { var pr = stage.requestFullscreen(); if (pr && pr.catch) pr.catch(function () {}); }
        else if (!on && doc.fullscreenElement && doc.exitFullscreen) { var p2 = doc.exitFullscreen(); if (p2 && p2.catch) p2.catch(function () {}); }
      } catch (e) {}
      if (on) window.scrollTo(0, 0);
      fitSoon(); if (slides.length) render();
    }
    fsBtn.addEventListener('click', function () { setFs(!stage.classList.contains('rd-fs')); });
    doc.addEventListener('fullscreenchange', function () { if (!doc.fullscreenElement && stage.classList.contains('rd-fs')) setFs(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && stage.classList.contains('rd-fs')) setFs(false); else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && root.getClientRects().length) { var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return; setFs(!stage.classList.contains('rd-fs')); } });
    var segs = nav.querySelector('.rd-segs'), bPrev = nav.querySelector('.prev'), bNext = nav.querySelector('.next');
    var chEl = head.querySelector('.rd-ch');
    function go(i, quiet) {
      if (!slides.length) return;
      i = Math.max(0, Math.min(slides.length - 1, i));
      if (i === cur && !quiet) return;
      root.classList.toggle('back', i < cur); cur = i; render();
      if (!quiet) { var r = head.getBoundingClientRect(), o = off() + 8; if (r.top < o || r.top > window.innerHeight * 0.5) window.scrollTo({ top: r.top + window.pageYOffset - o, behavior: reduce ? 'auto' : 'smooth' }); }
    }
    var fitT = 0;
    function fit() {
      if (mode !== 'slide' || !slides.length) return;
      var fs = stage.classList.contains('rd-fs');
      var pn = stage.parentNode || stage, pcs = getComputedStyle(pn), aw = (fs ? stage.clientWidth : pn.clientWidth - (parseFloat(pcs.paddingLeft) || 0) - (parseFloat(pcs.paddingRight) || 0)) - (fs ? 24 : 0);
      var hh = head.offsetHeight + nav.offsetHeight + 28;
      var ah = fs ? stage.clientHeight - hh : Math.max(360, window.innerHeight - off() - hh - 24);
      var sc = Math.min(aw / 560, ah / 792); if (!(sc > 0)) return;
      sc = Math.max(0.3, Math.min(sc, fs ? 2.2 : 1.6));
      stage.style.setProperty('--rp-s', sc.toFixed(4));
    }
    function fitSoon() { if (fitT) return; fitT = requestAnimationFrame(function () { fitT = 0; try { fit(); } catch (e) {} }); }
    if (window.ResizeObserver) { try { new ResizeObserver(fitSoon).observe(stage.parentNode || stage); } catch (e) {} }
    window.addEventListener('resize', fitSoon);
    function render() {
      root.setAttribute('data-mode', mode);
      var n = slides.length;
      for (var i = 0; i < n; i++) slides[i].classList.toggle('is-on', i === cur);
      var sb = segs.children;
      for (var j = 0; j < sb.length; j++) { sb[j].classList.toggle('on', j === cur); sb[j].classList.toggle('seen', j < cur); if (j === cur) sb[j].setAttribute('aria-current', 'true'); else sb[j].removeAttribute('aria-current'); }
      var bm = head.querySelectorAll('.rd-mode button'); for (var k = 0; k < bm.length; k++) bm[k].setAttribute('aria-pressed', String(bm[k].getAttribute('data-m') === mode));
      if (mode === 'slide' && n) {
        var s = slides[cur], ch = s.getAttribute('data-ch') || '';
        chEl.innerHTML = (ch && ch !== titleOf(s) ? esc(ch) + ' · ' : '') + '<b>' + esc(titleOf(s)) + '</b> · ' + (cur + 1) + ' / ' + n;
        bPrev.disabled = cur === 0;
        var small = bNext.querySelector('small'), t = bNext.querySelector('.t'), sub = bNext.querySelector('.s');
        if (cur < n - 1) { var nx = slides[cur + 1]; small.textContent = cur === 0 ? 'Başla' : 'Sonraki'; t.textContent = titleOf(nx); sub.textContent = nx.getAttribute('data-tease') || ''; bNext.setAttribute('aria-label', 'Sonraki slayt: ' + titleOf(nx)); }
        else { small.textContent = 'Bitti'; t.textContent = 'Başa dön ↺'; sub.textContent = ''; bNext.setAttribute('aria-label', 'Başa dön'); }
        sub.hidden = !sub.textContent;
      } else chEl.textContent = n ? n + ' bölüm' : '';
      if (opt.standalone && n) { try { history.replaceState(null, '', '#s' + (cur + 1)); } catch (e) {} }
      fitSoon();
    }
    function build() {
      segs.innerHTML = '';
      var prevCh = null;
      slides.forEach(function (s, i) {
        var b = doc.createElement('button'); b.type = 'button'; b.className = 'rd-seg';
        var ch = s.getAttribute('data-ch') || ''; if (i && ch !== prevCh) b.className += ' gap'; prevCh = ch;
        var heat = parseFloat(s.getAttribute('data-heat'));
        if (!isNaN(heat)) b.style.setProperty('--h', (5 + heat * 11).toFixed(1) + 'px');
        if (s.getAttribute('data-hot')) b.className += ' hot';
        var hc = s.getAttribute('data-hc'); if (hc) { b.className += ' hc'; b.style.setProperty('--hc', hc); }
        b.setAttribute('aria-label', (i + 1) + '. ' + titleOf(s)); b.title = titleOf(s);
        b.addEventListener('click', function () { go(i); });
        segs.appendChild(b);
      });
    }
    function refresh() {
      slides = Array.prototype.slice.call(root.children).filter(function (e) { return e.classList.contains('rp-slide'); });
      slides.forEach(function (s) { s.classList.remove('is-on'); Array.prototype.forEach.call(s.querySelectorAll('.rp-card'), function (c, i) { c.style.setProperty('--i', i); }); });
      if (first && opt.standalone) { var m = /^#s(\d+)$/.exec(location.hash || ''); if (m) cur = +m[1] - 1; }
      first = false;
      cur = Math.max(0, Math.min(cur, slides.length - 1));
      build(); render();
      head.hidden = nav.hidden = !slides.length;
    }
    head.addEventListener('click', function (ev) {
      var b = ev.target.closest('.rd-mode button'); if (!b) return;
      var m = b.getAttribute('data-m'); if (m === mode) return;
      var o = off() + 40;
      if (m === 'slide') { for (var i = 0; i < slides.length; i++) { if (slides[i].getBoundingClientRect().bottom > o) { cur = i; break; } } }
      mode = m; try { localStorage.setItem(KEY, mode === 'scroll' ? 'scroll' : 'card'); } catch (e) {}
      render();
      try { doc.dispatchEvent(new CustomEvent('semaname-okuma', { detail: mode === 'scroll' ? 'scroll' : 'card' })); } catch (e) {}
      if (m === 'scroll' && slides[cur]) { var r = slides[cur].getBoundingClientRect(); window.scrollTo({ top: r.top + window.pageYOffset - off() - 12 }); }
      else { var r2 = head.getBoundingClientRect(); if (r2.top < off()) window.scrollTo({ top: r2.top + window.pageYOffset - off() - 8 }); }
    });
    
    bPrev.addEventListener('click', function () { go(cur - 1); });
    bNext.addEventListener('click', function () { if (cur >= slides.length - 1) go(0); else go(cur + 1); });
    var sx = 0, sy = 0, st = 0, track = false;
    root.addEventListener('touchstart', function (e) {
      track = false; if (mode !== 'slide' || e.touches.length !== 1) return;
      var w = e.target.closest && e.target.closest('.tbl-wrap'); if (w && w.scrollWidth > w.clientWidth + 2) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); track = true;
    }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (!track) return; track = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 800) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    doc.addEventListener('keydown', function (e) {
      if (mode !== 'slide' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !slides.length) return;
      var t = e.target, tag = t && t.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (!root.getClientRects().length) return;
      if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
    });
    refresh();
    return { refresh: refresh, go: go };
  }


  // Yorum kartları: anlatı türü yorumlar kart kart okunur (önceki/sonraki, kaydırma, ok tuşları). Başvuru listeleri (takvim, ay döngüsü, anlık temaslar) düz kalır.
  // Tek genel ayar (künyedeki "Kart" düğmesi); rapordaki slayt/scroll ile ortaktır. Okunan kartlar hatırlanır, deste ilk okunmamış karttan açılır.
  function initDecks() {
    const KEY = 'semaname.okuma', SEEN = 'semaname.okunan', EVT = 'semaname-okuma';
    const HOSTS = '#bgp-list, #bgn-list, #bap-list, #ban-list, #ovp-list, #ovn-list, #nat-hdeck, #nat-adeck, #nat-ddeck, #nat-tdeck, #nat-lots, #zod-h .prose, #zod-s .prose, #zod-t .prose, #dr-read, #dw-read, #dy-read, #ba-read, #ba-list, #ov-year, #ov-up, #bg-slow, #bg-today, #bg-next, .hr-grid, #zr-texts, #fird-text, #ap-now, #nat-planets, #ura-dials, #ura-sa, #ap-ev, #dy-list, #gs-bad, #gs-top, #ov-active, #q-prog, #q-tr, #tab-sorgu .prose, #tab-sinastri .prose, #har-list, #har-nat, #stz-plain, #cv-deck-g, #cv-deck-k, .zq-deck';
    const SKIP = '#tab-hesapla, #tab-ayarlar, #tab-test, #tab-gunluk, .synth';
    const MIN = 3;
    const mode = 'card'; // Düz liste (scroll) seçeneği yok: site kart kart, kaydırarak okunur.
    try { localStorage.removeItem(KEY); } catch (e) {}
    let seen = new Set();
    try { seen = new Set(JSON.parse(localStorage.getItem(SEEN) || '[]')); } catch (e) {}
    let saveT = null;
    const saveSeen = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(SEEN, JSON.stringify([...seen].slice(-4000))); } catch (e) {} }, 400); };
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const decks = new Map();
    const escT = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const mk = (tag, cls, html) => { const x = document.createElement(tag); x.className = cls; if (html) x.innerHTML = html; return x; };
    const off = () => { const tb = document.querySelector('.tabs-bar'); return tb ? tb.offsetHeight : 0; };
    const NAMES = Object.entries(Y.NAME || {}).filter(([k, v]) => Y.P && Y.P[k] && Y.P[k].ask && v).sort((a, b) => b[1].length - a[1].length);
    const unitsOf = host => {
      if (host.classList.contains('entries')) return [...host.children].filter(c => c.classList.contains('entry')).map(c => [c]);
      if (host.classList.contains('months')) return [...host.children].filter(c => c.classList.contains('month')).map(c => [c]);
      if (host.matches('.hr-grid, #zr-texts, #nat-planets, #nat-hdeck, #nat-adeck, #nat-ddeck, #nat-tdeck, #nat-lots, #cv-deck-g, #cv-deck-k, .zq-deck')) return [...host.children].filter(c => c.classList.contains('block') || c.classList.contains('hr-item')).map(c => [c]);
      const u = [];
      for (const c of host.children) { if (c.classList.contains('note') && u.length) u[u.length - 1].push(c); else if (c.tagName === 'P') u.push([c]); }
      return u;
    };
    // Başlık: biçimli başlık öğesi; yoksa ilk cümle (kelime sınırında kısaltılmış). "devamı" gibi düğme metinleri katılmaz.
    const clean = el => { const c = el.cloneNode(true); c.querySelectorAll('summary, button, .entry-tech, .entry-n, .meta, svg').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
    const cut = (t, n) => { t = t.replace(/[\s.,:;·–-]+$/, ''); if (t.length <= n) return t; const i = t.lastIndexOf(' ', n - 1); return t.slice(0, i > n * 0.5 ? i : n - 1).replace(/[\s.,:;·–-]+$/, '') + '…'; };
    const titleOf = u => {
      for (const s of ['.entry-t', 'summary', 'h2', 'h3', 'h4', '.sc']) { const t = u[0].querySelector(s); if (t && t.textContent.trim()) return cut(t.textContent.replace(/[▸▾]/g, '').replace(/\s+/g, ' ').trim(), 70); }
      const t = clean(u[0]); const m = t.match(/^.{12,}?[.!?](\s|$)/); return cut(m ? m[0] : t, 70);
    };
    const keyOf = u => u[0].dataset.dk || ('p|' + titleOf(u) + '|' + clean(u[0]).slice(0, 60));
    const askOf = u => {
      if (u[0].closest('#dw-read, #dy-read')) return '';
      const d = u[0].dataset;
      if (d.ask) return d.ask;
      for (const k of [d.tg, d.bd]) if (k && Y.P && Y.P[k] && Y.P[k].ask) return Y.P[k].ask;
      if (d.hs && Y.HOUSE && Y.HOUSE[d.hs] && Y.HOUSE[d.hs].ask) return Y.HOUSE[d.hs].ask;
      if (d.dk) return '';
      const t = titleOf(u);
      for (const [k, v] of NAMES) if (t.indexOf(v) >= 0) return Y.P[k].ask;
      const hm = t.match(/(\d{1,2})\.\s*ev/); if (hm && Y.HOUSE && Y.HOUSE[hm[1]] && Y.HOUSE[hm[1]].ask) return Y.HOUSE[hm[1]].ask;
      return '';
    };
    const relOf = u => {
      const ut = parseFloat(u[0].dataset.ut); if (isNaN(ut)) return '';
      const dd = Math.round(ut - C.utFromDate(new Date()));
      if (dd === 0) return 'bugün'; if (dd === 1) return 'yarın'; if (dd === -1) return 'dün';
      if (dd < 0) return -dd < 14 ? `${-dd} gün önce` : -dd < 60 ? `${Math.round(-dd / 7)} hafta önce` : `${Math.round(-dd / 30)} ay önce`;
      return dd < 14 ? `${dd} gün sonra` : dd < 60 ? `${Math.round(dd / 7)} hafta sonra` : `${Math.round(dd / 30)} ay sonra`;
    };
    const metaOf = u => [relOf(u), u[0].dataset.tone || ''].filter(Boolean).join(' · ');
    const prOf = u => { const m = u[0].className.match(/\bpr-(\d)\b/); return m ? +m[1] : 0; };
    function clear(d) { for (const u of d.units) for (const el of u) el.classList.remove('dk-u', 'dk-on', 'dk-first', 'dk-rest'); d.host.removeAttribute('data-dk-mode'); d.host.classList.remove('back'); d.host.style.minHeight = ''; }
    // Sabit çerçeve: kart destesinin yüksekliği en uzun karta göre ayarlanır, kartlar arası geçişte sayfa oynamaz.
    // Ölçüm, canlı kartlara dokunmayan gizli bir kopyada yapılır (animasyon yeniden başlamaz).
    function fit(d) {
      const host = d.host;
      if (mode !== 'card' || d.n < MIN || !host.getClientRects().length) { if (mode !== 'card') host.style.minHeight = ''; return; }
      const w = Math.round(host.getBoundingClientRect().width);
      if (!w) return;
      const key = w + '|' + d.n;
      if (d.fitKey === key && d.fitH) { host.style.minHeight = d.fitH + 'px'; return; }
      const c = host.cloneNode(true);
      c.style.cssText = `position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none;min-height:0;width:${w}px`;
      c.setAttribute('data-dk-mode', 'card'); c.classList.remove('back');
      host.parentNode.appendChild(c);
      let max = 0;
      try {
        const cu = unitsOf(c);
        cu.forEach((u, i) => {
          cu.forEach((v, j) => v.forEach((el, k) => { el.classList.add('dk-u'); el.classList.toggle('dk-on', j === i); el.classList.toggle('dk-first', k === 0); el.classList.toggle('dk-rest', k > 0); if (el.tagName === 'DETAILS') el.open = j === i; }));
          max = Math.max(max, c.getBoundingClientRect().height);
        });
      } finally { c.remove(); }
      d.fitKey = key; d.fitH = Math.ceil(max); host.style.minHeight = d.fitH + 'px';
    }
    let fitQ = new Set(), fitT = 0;
    const fitSoon = d => { fitQ.add(d); if (fitT) return; fitT = requestAnimationFrame(() => { fitT = 0; const q = [...fitQ]; fitQ = new Set(); for (const x of q) { try { fit(x); } catch (e) { console.error(e); } } }); };
    const fitRO = window.ResizeObserver ? new ResizeObserver(es => { for (const e of es) { const d = decks.get(e.target); if (d) fitSoon(d); } }) : null;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const d of decks.values()) { d.fitKey = null; fitSoon(d); } });
    // Sekmelerde ve grup düğmelerinde okunmamış kart sayısı
    let badgeT = 0;
    function badges() {
      cancelAnimationFrame(badgeT); badgeT = requestAnimationFrame(() => {
        const per = {};
        for (const d of decks.values()) {
          const pn = d.host.closest('.panel'); if (!pn || (document.body.classList.contains('nochart') && pn.classList.contains('gated'))) continue;
          if (d.n < MIN) continue; const id = pn.id.slice(4); per[id] = (per[id] || 0) + d.keys.filter(k => !seen.has(k)).length;
        }
        const grp = {};
        // Yalnızca "bugün" sekmelerinde sayısız küçük nokta; sayı destenin içinde ("1 / 17") görünür.
        const DOT = ['dunya', 'bugun'];
        for (const b of document.querySelectorAll('[role=tab]')) { const n = DOT.includes(b.dataset.tab) ? (per[b.dataset.tab] || 0) : 0; if (n) { b.dataset.new = '•'; grp[b.dataset.group] = 1; } else b.removeAttribute('data-new'); }
        for (const g of document.querySelectorAll('.groups [data-group]')) { if (grp[g.dataset.group]) g.dataset.new = '•'; else g.removeAttribute('data-new'); }
      });
    }
    function endCard(d) {
      if (!d.end) { d.end = mk('div', 'dk-end'); d.nav.appendChild(d.end); d.end.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'top') go(d, 0); }); }
      const show = mode === 'card' && d.cur === d.n - 1 && d.n >= MIN;
      d.end.hidden = !show; if (!show) return;
      const all = d.keys.every(k => seen.has(k)), tabs = [...document.querySelectorAll('[role=tab]')].filter(b => !b.hidden), i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true'), nx = tabs[i + 1];
      d.end.innerHTML = `<b>${all ? 'Bu bölümün sonu.' : 'Son karta geldin.'}</b> ${all ? 'Hepsini okudun. Gökyüzü değiştikçe yeni kartlar gelir; yarın yeniden bak.' : 'Atladığın kartlar için “Sonraki” seni okunmamışa götürür.'}<span class="dk-end-row"><button type="button" class="btn" data-act="top">Başa dön</button>${nx ? `<a class="btn solid" href="#${nx.dataset.tab}">Sonraki: ${escT(nx.textContent.trim())}</a>` : ''}</span>`;
    }
    function render(d) {
      const n = d.units.length, card = mode === 'card';
      badges(); if (d.nav) endCard(d);
      if (n < MIN || !card) { clear(d); d.bar.hidden = d.nav.hidden = true; return; }
      d.bar.hidden = d.nav.hidden = false;
      d.host.setAttribute('data-dk-mode', 'card');
      d.units.forEach((u, i) => u.forEach((el, k) => { el.classList.add('dk-u'); el.classList.toggle('dk-on', i === d.cur); el.classList.toggle('dk-first', k === 0); el.classList.toggle('dk-rest', k > 0); if (el.tagName === 'DETAILS' && i === d.cur) el.open = true; }));
      const cu = d.units[d.cur], isNew = !seen.has(d.keys[d.cur]);
      const unread = d.keys.filter(k => !seen.has(k)).length;
      const meta = metaOf(cu);
      d.bar.querySelector('.dk-ct').innerHTML = (isNew ? '<span class="dk-new">yeni</span>' : '') + '<b>' + (d.cur + 1) + ' / ' + n + '</b>' + (meta ? ' · ' + escT(meta) : '') + (unread ? '' : ' · hepsi okundu');
      const sb = d.segs.children;
      for (let j = 0; j < sb.length; j++) { sb[j].classList.toggle('on', j === d.cur); sb[j].classList.toggle('seen', seen.has(d.keys[j])); if (j === d.cur) sb[j].setAttribute('aria-current', 'true'); else sb[j].removeAttribute('aria-current'); }
      d.prev.disabled = d.cur === 0;
      const sm = d.next.querySelector('small'), t = d.next.querySelector('.t'), s = d.next.querySelector('.s');
      if (d.cur < n - 1) {
        const nx = d.units[d.cur + 1], nm = metaOf(nx), ask = askOf(nx);
        sm.textContent = ['Sonraki', nm, seen.has(d.keys[d.cur + 1]) ? '' : 'yeni'].filter(Boolean).join(' · ');
        t.textContent = titleOf(nx); s.textContent = ask;
        d.next.setAttribute('aria-label', 'Sonraki yorum: ' + titleOf(nx));
      } else {
        const fu = d.keys.findIndex(k => !seen.has(k) && k !== d.keys[d.cur]);
        sm.textContent = fu >= 0 ? 'Okunmamış kart var' : 'Bitti';
        t.textContent = fu >= 0 ? titleOf(d.units[fu]) : 'Başa dön ↺'; s.textContent = '';
        d.next.setAttribute('aria-label', fu >= 0 ? 'Okunmamış karta git' : 'Başa dön');
      }
      s.hidden = !s.textContent;
      fitSoon(d); tdMark(d);
    }
    // Her desteye soldan tıklanabilir tablo: kartlar tablo satırı olur, satır tıklanınca deste o karta gider
    const TD_SKIP = '.lun-split, .dk-nolist, .nat-grid, #tab-buay .bg-grid, #tab-genel .bg-grid, .dw-pyr, .zoom-ov, .td-blk, #tab-hesapla, #tab-ayarlar, #tab-test, #tab-gunluk';
    function tdMark(d) { const t = d.side || d.host._tbl; if (t) t.querySelectorAll('tr.asp-go').forEach((r, i) => { const at = r.dataset.n ? +r.dataset.i : i, n = +r.dataset.n || 1; r.classList.toggle('cur', d.cur >= at && d.cur < at + n); }); }
    function tdBuild(d) {
      if (!d.side) return;
      const us = d.units.map(u => u[0]); if (!us.length) { d.side.innerHTML = ''; return; }
      const q = (u, s) => { const el = u.querySelector(s); return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
      const kind = us[0].classList.contains('entry') ? 'e' : us[0].querySelector(':scope > h3') ? 'c' : 'p';
      const noTech = kind === 'e' && !us.some(u => q(u, '.entry-tech'));
      const heads = kind === 'e' ? [us.some(u => u.querySelector('time[datetime]')) || !us.some(u => /°/.test(q(u, 'time'))) ? 'Tarih' : 'Orb', 'Olay'].concat(noTech ? [] : ['Teknik']) : kind === 'c' ? ['Başlık', 'Ayrıntı'] : ['No', 'Konu'];
      const row = (u, i) => kind === 'e' ? [q(u, 'time'), q(u, '.entry-t')].concat(noTech ? [] : [q(u, '.entry-tech')]) : kind === 'c' ? [q(u, 'h3'), q(u, '.meta')] : [String(i + 1), titleOf([u])];
      d.side.innerHTML = `<div class="tbl-wrap"><table class="asp-list lun-t td-t${kind === 'e' ? '' : ' td-w'}"><thead><tr>${heads.map(x => `<th>${escT(x)}</th>`).join('')}</tr></thead><tbody>${us.map((u, i) => `<tr class="asp-go${u.classList.contains('past') ? ' past' : ''}"${u.dataset.tone ? ` data-tone="${escT(u.dataset.tone)}"` : ''} data-i="${i}" tabindex="0" role="button" title="Okumaya git">${row(u, i).map(c => `<td>${escT(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      tdMark(d);
    }
    function autoTd(d) {
      const host = d.host;
      if (d.side || d.n < MIN || host.closest(TD_SKIP)) return;
      let blk = host.parentNode; if (!blk) return;
      if (!blk.classList.contains('block')) {
        if ((blk.classList.contains('col') || blk.classList.contains('spread') || blk.closest('.col')) && !host.id) return;
        const w = mk('div', 'block'); blk.insertBefore(w, d.bar); w.append(d.bar, host, d.nav); blk = w;
      }
      const sp = blk.closest('.spread, .dw-pyr');
      if (sp) { if (!host.id) return; const top = sp.parentNode.closest('.spread, .dw-pyr') || sp, at = top._tdLast || top; at.after(blk); top._tdLast = blk; }
      else if (blk.closest('.col')) return;
      blk.classList.add('td-blk');
      const side = mk('div', 'td-side'); d.side = side; blk.insertBefore(side, d.bar);
      const kids = [...blk.children], bi = kids.indexOf(d.bar), ni = kids.indexOf(d.nav); let r = 1;
      kids.forEach((k, i) => {
        if (k === side) return;
        if (i < bi) { k.style.gridColumn = '1 / -1'; k.style.gridRow = String(r++); }
      });
      side.style.gridColumn = '1 / 4'; side.style.gridRow = `${r} / span 3`;
      d.bar.style.gridColumn = host.style.gridColumn = d.nav.style.gridColumn = '4 / 7';
      d.bar.style.gridRow = String(r); host.style.gridRow = String(r + 1); d.nav.style.gridRow = String(r + 2); r += 3;
      kids.forEach((k, i) => { if (i > ni) { k.style.gridColumn = '1 / -1'; k.style.gridRow = String(r++); } });
      side.addEventListener('click', e => { const tr = e.target.closest('tr.asp-go'); if (tr) go(d, +tr.dataset.i); });
      side.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr.asp-go'); if (tr) { e.preventDefault(); go(d, +tr.dataset.i); } } });
      tdBuild(d);
    }
    function go(d, i) {
      const n = d.units.length; i = Math.max(0, Math.min(n - 1, i)); if (i === d.cur) return;
      d.host.classList.toggle('back', i < d.cur); d.cur = i; render(d); watch(d);
      const r = d.bar.getBoundingClientRect(), o = off() + 8;
      if (r.top < o || r.top > window.innerHeight * 0.6) window.scrollTo({ top: r.top + window.pageYOffset - o, behavior: reduce ? 'auto' : 'smooth' });
    }
    window.SemDeckGo = (host, i) => { const d = decks.get(host); if (d) go(d, i); };
    // Ekranda 1,2 sn duran kart okunmuş sayılır
    const timers = new Map();
    const io = new IntersectionObserver(ents => {
      for (const en of ents) {
        const el = en.target;
        if (en.isIntersecting && en.intersectionRatio >= 0.35) {
          if (!timers.has(el)) timers.set(el, setTimeout(() => { timers.delete(el); const k = el.dataset.dkKey; if (k && !seen.has(k) && el.getClientRects().length) { seen.add(k); saveSeen(); for (const d of decks.values()) if (d.keys.includes(k)) render(d); } }, 1200));
        } else if (timers.has(el)) { clearTimeout(timers.get(el)); timers.delete(el); }
      }
    }, { threshold: [0, 0.35, 0.7] });
    function watch(d) { d.units.forEach((u, i) => { u[0].dataset.dkKey = d.keys[i]; if (mode === 'card' && i !== d.cur) { io.unobserve(u[0]); const tm = timers.get(u[0]); if (tm) { clearTimeout(tm); timers.delete(u[0]); } } else io.observe(u[0]); }); }
    const btn = document.getElementById('read-btn');
    function syncBtn() { if (btn) { btn.setAttribute('aria-pressed', String(mode === 'card')); btn.title = mode === 'card' ? 'Kart okuma açık; düz liste için dokun' : 'Düz liste (scroll); kart okuma için dokun'; } }
    syncBtn();
    function build(d) {
      const prevKey = d.keys && d.keys[d.cur];
      d.units = unitsOf(d.host); d.keys = d.units.map(keyOf); d.first = d.units[0] ? d.units[0][0] : null; d.n = d.units.length;
      const keep = prevKey ? d.keys.indexOf(prevKey) : -1;
      if (keep >= 0) d.cur = keep;
      else { const fu = d.keys.findIndex(k => !seen.has(k)); d.cur = fu >= 0 ? fu : 0; }
      d.segs.innerHTML = ''; d.segs.classList.toggle('dense', d.n > 28); d.segs.classList.toggle('many', d.n > 10);
      d.fitKey = null;
      d.units.forEach((u, i) => {
        const b = mk('button', 'rd-seg'); b.type = 'button'; b.title = titleOf(u); b.setAttribute('aria-label', (i + 1) + '. ' + titleOf(u));
        const p = prOf(u); if (p) b.style.setProperty('--h', [0, 5, 9, 14][p] + 'px');
        b.addEventListener('click', () => go(d, i)); d.segs.appendChild(b);
      });
      render(d); watch(d); tdBuild(d);
    }
    function attach(host) {
      const d = { host, units: [], keys: [], cur: 0, n: 0, first: null };
      d.bar = mk('div', 'dk-bar', '<span class="dk-ct" aria-live="polite"></span>');
      d.nav = mk('nav', 'dk-nav', '<div class="rd-segs"></div><div class="rd-row"><button type="button" class="rd-btn prev" aria-label="Önceki yorum">‹ <span class="rd-lab">Önceki</span></button><button type="button" class="rd-btn next"><small></small><span class="t"></span><span class="s"></span></button></div>');
      d.nav.setAttribute('aria-label', 'Yorum gezinme');
      d.segs = d.nav.querySelector('.rd-segs'); d.prev = d.nav.querySelector('.prev'); d.next = d.nav.querySelector('.next');
      host.parentNode.insertBefore(d.bar, host); host.parentNode.insertBefore(d.nav, host.nextSibling);
      d.prev.addEventListener('click', () => go(d, d.cur - 1));
      d.next.addEventListener('click', () => {
        if (d.cur < d.n - 1) return go(d, d.cur + 1);
        const fu = d.keys.findIndex(k => !seen.has(k) && k !== d.keys[d.cur]); go(d, fu >= 0 ? fu : 0);
      });
      let sx = 0, sy = 0, st = 0, tr = false;
      host.addEventListener('touchstart', e => {
        tr = false; if (mode !== 'card' || d.n < MIN || e.touches.length !== 1) return;
        const w = e.target.closest && e.target.closest('.tbl-wrap'); if (w && w.scrollWidth > w.clientWidth + 2) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); tr = true;
      }, { passive: true });
      host.addEventListener('touchend', e => {
        if (!tr) return; tr = false;
        const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 800) go(d, d.cur + (dx < 0 ? 1 : -1));
      }, { passive: true });
      decks.set(host, d); build(d); autoTd(d); if (fitRO) fitRO.observe(host);
    }
    function scan() {
      for (const [host, d] of decks) if (!host.isConnected) { d.bar.remove(); d.nav.remove(); decks.delete(host); if (fitRO) fitRO.unobserve(host); }
      for (const host of document.querySelectorAll(HOSTS)) {
        let d = decks.get(host);
        const bad = host.closest(SKIP) || (host.parentElement && host.parentElement.closest('[data-dk-mode], .dk-host'));
        if (bad) { if (d) { clear(d); d.bar.remove(); d.nav.remove(); decks.delete(host); host.classList.remove('dk-host'); } continue; }
        host.classList.add('dk-host');
        if (!d) { attach(host); continue; }
        const u = unitsOf(host);
        if (u.length !== d.n || (u[0] ? u[0][0] : null) !== d.first) { build(d); autoTd(d); }
      }
    }
    let q = false;
    const sched = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; try { scan(); } catch (e) { console.error(e); } }); };
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('keydown', e => {
      if (mode !== 'card' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      const t = e.target, tag = t && t.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      const mid = window.innerHeight / 2; let best = null, bd = 1e9;
      for (const d of decks.values()) { if (d.n < MIN || !d.host.getClientRects().length) continue; const r = d.host.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) continue; const dist = Math.abs((r.top + r.bottom) / 2 - mid); if (dist < bd) { bd = dist; best = d; } }
      if (!best) return;
      go(best, best.cur + (e.key === 'ArrowRight' ? 1 : -1)); e.preventDefault();
    });
    scan();
  }

  // ------------------------------------------------------------ genel: bugün dünya, bu yıl dünya
  const CITIES = [
    ['İstanbul', 41.015, 28.979, 'tr'], ['Ankara', 39.933, 32.859, 'tr'], ['İzmir', 38.423, 27.142, 'tr'], ['Bursa', 40.183, 29.067, 'tr'], ['Antalya', 36.897, 30.713, 'tr'],
    ['Adana', 37.000, 35.321, 'tr'], ['Konya', 37.871, 32.485, 'tr'], ['Gaziantep', 37.066, 37.383, 'tr'], ['Şanlıurfa', 37.159, 38.796, 'tr'], ['Kocaeli', 40.765, 29.940, 'tr'],
    ['Mersin', 36.800, 34.633, 'tr'], ['Diyarbakır', 37.914, 40.230, 'tr'], ['Kayseri', 38.731, 35.479, 'tr'], ['Eskişehir', 39.777, 30.521, 'tr'], ['Samsun', 41.287, 36.330, 'tr'],
    ['Denizli', 37.784, 29.096, 'tr'], ['Malatya', 38.355, 38.309, 'tr'], ['Trabzon', 41.003, 39.717, 'tr'], ['Erzurum', 39.904, 41.268, 'tr'], ['Van', 38.494, 43.380, 'tr'],
    ['Sakarya', 40.774, 30.394, 'tr'], ['Manisa', 38.614, 27.429, 'tr'], ['Kahramanmaraş', 37.585, 36.937, 'tr'], ['Hatay', 36.202, 36.160, 'tr'], ['Balıkesir', 39.648, 27.883, 'tr'],
    ['Tekirdağ', 40.978, 27.511, 'tr'], ['Elazığ', 38.675, 39.222, 'tr'], ['Sivas', 39.750, 37.015, 'tr'], ['Batman', 37.881, 41.135, 'tr'], ['Mardin', 37.313, 40.735, 'tr'],
    ['Aydın', 37.845, 27.845, 'tr'], ['Muğla', 37.215, 28.364, 'tr'], ['Edirne', 41.677, 26.556, 'tr'], ['Çanakkale', 40.155, 26.414, 'tr'], ['Zonguldak', 41.456, 31.799, 'tr'],
    ['Ordu', 40.984, 37.879, 'tr'], ['Rize', 41.025, 40.517, 'tr'], ['Isparta', 37.764, 30.556, 'tr'], ['Afyonkarahisar', 38.757, 30.538, 'tr'], ['Kütahya', 39.420, 29.983, 'tr'],
    ['Lefkoşa', 35.185, 33.382], ['Bakü', 40.409, 49.867], ['Londra', 51.507, -0.128], ['Paris', 48.857, 2.352], ['Berlin', 52.520, 13.405], ['Amsterdam', 52.368, 4.904],
    ['Brüksel', 50.850, 4.352], ['Viyana', 48.208, 16.374], ['Kopenhag', 55.676, 12.568], ['Stockholm', 59.329, 18.069], ['Moskova', 55.756, 37.617], ['Tahran', 35.689, 51.389],
    ['Kahire', 30.044, 31.236], ['Dubai', 25.205, 55.271], ['New York', 40.713, -74.006], ['Los Angeles', 34.052, -118.244], ['Tokyo', 35.676, 139.650], ['Pekin', 39.904, 116.407]
  ];
  const cityOf = name => CITIES.find(c => c[0].toLocaleLowerCase('tr-TR') === String(name || '').trim().toLocaleLowerCase('tr-TR'));
  // Türkiye için UTC farkı tahmini: 7 Eylül 2016'dan sonra +3; öncesinde yaz saati (Mart'ın son pazarı – Ekim'in son pazarı) +3, kışın +2.
  function trTz(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || ''); if (!m) return null;
    const y = +m[1], d = new Date(Date.UTC(y, +m[2] - 1, +m[3]));
    if (d >= new Date(Date.UTC(2016, 8, 7))) return '3';
    const lastSun = mo => { const x = new Date(Date.UTC(y, mo + 1, 0)); x.setUTCDate(x.getUTCDate() - x.getUTCDay()); return x; };
    return d >= lastSun(2) && d < lastSun(9) ? '3' : '2';
  }
  const HM = [null, 'halk, ülkenin genel havası ve kamuoyu', 'ekonomi, para, piyasalar ve kaynaklar', 'haberler, iletişim, ulaşım ve eğitim', 'toprak, konut, tarım, gelenek ve muhalefet',
    'eğlence, sanat, spor, çocuklar ve keyif', 'çalışanlar, sağlık hizmetleri ve günlük iş yükü', 'dış ilişkiler, anlaşmalar ve açık rakipler', 'borçlar, vergiler, ortak kaynaklar ve krizler',
    'hukuk, yargı, yükseköğretim, din, yayın ve dış dünya', 'hükümet, yönetim, liderler ve itibar', 'meclis, kurullar, ittifaklar ve toplumun umutları', 'kapalı kurumlar, hastaneler, gizli işler ve görünmeyen yükler'];
  const PLW = {
    Sun: 'yönetim, liderler ve günün ana gündemi', Moon: 'halkın ruh hâli ve gündelik ihtiyaçlar', Mercury: 'haberler, sözler, ticaret ve ulaşım', Venus: 'uzlaşma, sanat, keyif ve para akışı',
    Mars: 'gerilim, rekabet, güvenlik ve hız', Jupiter: 'büyüme, hukuk, inanç ve iyimserlik', Saturn: 'kurallar, kurumlar, kısıtlar ve uzun vadeli yükler', Uranus: 'teknoloji, ani değişim ve kopuşlar',
    Neptune: 'belirsizlik, söylentiler, idealler ve yanılsamalar', Pluto: 'güç mücadeleleri, derin dönüşüm ve gizli kalanlar', NorthNode: 'toplumun yöneldiği yeni konular'
  };
  const PLW_ORDER = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const capT = t => t ? t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1) : t;
  const sdf = (a, b) => { let d = ((a - b) % 360 + 540) % 360 - 180; return d; };
  function dwCity() { try { const j = JSON.parse(localStorage.getItem('semaname.dunya-yer2') || 'null'); if (j && j.n && Number.isFinite(j.lat) && Number.isFinite(j.lon)) return [j.n, j.lat, j.lon, j.tr ? 'tr' : '']; } catch (e) {} let i = 0; try { const v = localStorage.getItem('semaname.dunya-yer'); const k = CITIES.findIndex(c => c[0] === v); if (k >= 0) i = k; } catch (e) {} return CITIES[i]; }
  // Bir anın haritasını dünya için okuyan paragraflar (her biri bir kart olur)
  function mundaneParas(M, short) {
    const out = [], P = M.pts, asc = P.ASC.sign, cr = M.chartRuler, crh = P[cr].house;
    // İlk kart en kolay okunan kart olsun (Ay: günün ruh hâli); teknik "Yükselen ve yönetici" kartı sona iner.
    const ascCard = `<p><span class="sc red">Yükselen ${C.SIGNS[asc]}.</span> Anın ilk izlenimi ${Y.SIGN[asc].light}. Haritanın yöneticisi ${NM(cr)} ${P[cr].house}. evde: ağırlık ${HM[crh]} üzerinde. ${M.isDay ? 'Gündüz haritası; görünür, açık konuşulan konular öne çıkar.' : 'Gece haritası; perde arkası ve duygusal tepkiler daha belirleyici.'}</p>`;
    for (const k of (short ? ['Moon', 'Sun', 'Mars', 'Jupiter', 'Saturn'] : ['Moon', ...PLW_ORDER.filter(x => x !== 'Moon')])) {
      const p = P[k]; if (!p) continue;
      const dg = (M.dig && M.dig[k]) || {};
      let t = `<p><span class="sc red">${NM(k)} · ${C.SIGNS[p.sign]}, ${p.house}. ev.</span> ${capT(PLW[k])} ${Y.SIGN[p.sign].light} bir tonda işler; bu tarz ${HM[p.house]} alanında görünür olur.`;
      if (dg.domicile || dg.exalt) t += ' Burcunda güçlü: bu alan kendi diliyle rahat konuşur.';
      else if (dg.detriment || dg.fall) t += ` Burcunda zorlanıyor: ${Y.SIGN[p.sign].shadow} bir yan ağır basabilir.`;
      if (p.retro && !['Sun', 'Moon'].includes(k)) t += ' Geri harekette: yeniden ele alma, gecikme ve geri dönüşler bu konunun parçası.';
      out.push(t + '</p>');
    }
    const asp = (M.aspects || []).filter(a => PLW[a.a] && PLW[a.b] && a.a !== 'NorthNode' && a.b !== 'NorthNode' && C.ASP[a.asp].kind !== 'minor').slice(0, short ? 3 : 6);
    for (const a of asp) {
      const kind = C.ASP[a.asp].kind, nm = C.ASP[a.asp].name.toLocaleLowerCase('tr-TR');
      const why = kind === 'conj' ? `${PLW[a.a]} ile ${PLW[a.b]} aynı gündemde birleşir.` : kind === 'hard' ? `${PLW[a.a]} ile ${PLW[a.b]} arasında sürtünme var; bu konular baskıyla, tartışmayla gündeme gelir.` : `${PLW[a.a]} ile ${PLW[a.b]} birbirini destekler; işler bu yoldan kolaylaşır.`;
      out.push(`<p><span class="sc red">${NM(a.a)} ${kind === 'conj' ? 'ile' : '–'} ${NM(a.b)} ${nm} (${n1(a.dev)}°).</span> ${capT(why)}${a.applying == null ? '' : a.applying ? ' Açı yaklaşıyor, etkisi artıyor.' : ' Açı uzaklaşıyor, etkisi azalıyor.'}</p>`);
    }
    out.push(ascCard);
    return out;
  }
  // Bugün dünya · Okuma: yalnız gezegenler arası açılar (orb ≤ 4°), en sıkıdan gevşeğe; her kart açının iki ucunu, hız farkını, evlerini ve belirginliğini anlatır
  function dwAspectList(M) {
    return (M.aspects || []).filter(a => PLW[a.a] && PLW[a.b] && a.a !== 'NorthNode' && a.b !== 'NorthNode' && C.ASP[a.asp].kind !== 'minor' && a.dev <= 4).sort((x, y) => x.dev - y.dev);
  }
  function dwAspectCards(M) {
    const P = M.pts;
    return dwAspectList(M).map(a => {
      const A_ = C.ASP[a.asp], kind = A_.kind, nm = A_.name.toLocaleLowerCase('tr-TR');
      const fast = SPEED_ORD.indexOf(a.a) < SPEED_ORD.indexOf(a.b) ? a.a : a.b, slow = fast === a.a ? a.b : a.a;
      const why = kind === 'conj' ? `${PLW[a.a]} ile ${PLW[a.b]} aynı gündemde birleşir.` : kind === 'hard' ? `${PLW[a.a]} ile ${PLW[a.b]} arasında sürtünme var; bu konular baskıyla, tartışmayla gündeme gelir.` : `${PLW[a.a]} ile ${PLW[a.b]} birbirini destekler; işler bu yoldan kolaylaşır.`;
      const pace = fast === 'Moon' ? `Ay hızlı gittiği için bu etki gün içinde gelip geçer; konunun asıl yükünü ${NM(slow)} taşır.` : `${NM(fast)} daha hızlı ilerlediği için konuyu gündeme taşır; ${NM(slow)} yavaş olduğu için etkiyi uzatır ve kalıcı kılar.`;
      const ha = P[a.a].house, hb = P[a.b].house;
      const where = ha === hb ? `İkisi de ${ha}. evde (${HM[ha]}): konu tek bir alanda yoğunlaşır.` : `${NM(a.a)} ${ha}. evde (${HM[ha]}), ${NM(a.b)} ${hb}. evde (${HM[hb]}): açı bu iki alanı birbirine bağlar.`;
      const strength = a.dev < 1 ? 'Orb 1°’nin altında olduğundan bu açı bugünün en belirgin etkilerinden biridir.' : a.dev < 2.5 ? 'Orb dar olduğu için etkisi gün boyu hissedilebilir.' : 'Orb geniş; etki arka planda kalır, yine de bir haber ya da olayla öne çıkabilir.';
      const trend = a.applying == null ? '' : a.applying ? ' Açı yaklaşıyor, etkisi artıyor.' : ' Açı uzaklaşıyor, etkisi azalıyor.';
      const watch = kind === 'conj' ? `Gözlem: ${lcF(PLW[a.a])} ile ${lcF(PLW[a.b])} aynı haberde ya da aynı olayda buluşuyorsa açının izini görüyorsun.` : kind === 'hard' ? `Gözlem: ${lcF(PLW[fast])} konusunda bir gecikme ya da gerilim, ${lcF(PLW[slow])} tarafından zorlanıyorsa açının izini görüyorsun.` : `Gözlem: ${lcF(PLW[fast])} konusunda beklenenden kolay ilerleyen bir iş, ${lcF(PLW[slow])} tarafından destekleniyorsa açının izini görüyorsun.`;
      return `<p><span class="sc red">${NM(a.a)} ${kind === 'conj' ? 'ile' : '–'} ${NM(a.b)} ${nm} (${n1(a.dev)}°).</span> ${capT(why)} ${pace} ${where} ${strength}${trend} ${watch}</p>`;
    });
  }
  // Günün manşeti: günün en önemli üç göstergesinin sentezi. Adaylar puanlanır (Ay döngüsü, istasyon, burç geçişi,
  // sıkı açı, Ay'ın burcu ve boşluğu, Merkür geri), en yüksek üçü seçilir ve konuşma diliyle tek cümlede birleşir.
  // Teknik göstergeler altındaki küçük satırda kalır.
  const MOON_CLAUSE = ['tempo yüksek, sabırsızlık artabilir', 'yavaş ve sağlam gitmek iyi gelir', 'konuşma ve mesaj trafiği yoğun', 'duygular yüzeyde, ev ve aile öne çıkar', 'görünür olmak ve takdir görmek ön planda', 'ayrıntı ve düzen işleri iyi gider', 'anlaşmak ve uzlaşmak kolay', 'duygular yoğun ve ağır olabilir', 'hareket etmek ve geniş düşünmek iyi gelir', 'ciddiyet ve sorumluluk öne çıkar', 'arkadaş çevresi ve ortak işler öne çıkar', 'sezgiler güçlü, kesin kararlar için erken'];
  const PW = { Sun: 6, Moon: 4, Mercury: 4, Venus: 4, Mars: 5, Jupiter: 6, Saturn: 7, Uranus: 7, Neptune: 6, Pluto: 7, NorthNode: 3, Chiron: 3 };
  const SPEED_ORD = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron', 'NorthNode'];
  const lcF = s => s ? s.charAt(0).toLocaleLowerCase('tr-TR') + s.slice(1) : s;
  function dayHeadline(M, now, u0, u1, ms, pn, ph, cur, items) {
    const cand = [];
    const add = (theme, score, clause, tone, tech) => cand.push({ theme, score, clause: lcF(clause), tone, tech });
    // Ay'ın burcu: gündelik ruh hâli (temel gösterge)
    add('moon', 5, MOON_CLAUSE[ms], 0, `Ay ${C.SIGNS[ms]} burcunda`);
    // Ay evresi: büyüyen Ay başlamak ve toplamak, küçülen Ay toparlamak ve bırakmak için
    add('phase', 3.2, ph.elong < 180 ? 'yeni işlere başlama isteğin artabilir' : 'toparlama ve tamamlama zamanı', 0, `${pn}, aydınlık ${pct(ph.illum)}`);
    // Ay döngüsü: bugün Yeni Ay / Dolunay / tutulma
    for (const l of C.lunations(M, u0, u1)) add('lun', l.eclipse ? 10 : 9, lunHead(l), l.type === 'new' ? 1 : 0, l.eclipse ? (l.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması') : (l.type === 'new' ? 'Yeni Ay' : 'Dolunay') + ' ' + C.SIGNS[l.sign]);
    // Ay'ın bugün kesinleşen açıları (yalnızca ağır gezegenlerle olanlar öne çıkar)
    for (const it of items) { const m = /^Ay ile (.+?) (.+)$/.exec(it.t); if (!m) continue; const body = Object.keys(Y.NAME).find(k => Y.NAME[k] === m[1]); const asp = Object.keys(Y.AP_ASP_NAME || {}).find(k => Y.AP_ASP_NAME[k] === m[2]); if (!body || !asp) continue; const kind = (C.ASP[asp] || {}).kind; add('moon', 3 + (PW[body] || 3) / 3, skyMoonHead(body, asp), kind === 'soft' ? 1 : kind === 'hard' ? -1 : 0, `Ay ile ${m[1]} ${m[2].toLocaleLowerCase('tr-TR')}`); }
    // İstasyon (dönüş) ve burç geçişleri
    for (const k of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      const s0 = C.bodySpeed(k, u0 - 1), s1 = C.bodySpeed(k, u1 + 1);
      if ((s0 < 0) !== (s1 < 0)) { const dir = s1 < 0 ? 'R' : 'D'; add('st' + k, k === 'Mercury' ? 9 : 8, plainHead({ tech: 'station', body: k, dir }), dir === 'R' ? -1 : 1, `${NM(k)} ${dir === 'R' ? 'geri harekete geçiyor' : 'ileri harekete dönüyor'}`); }
    }
    for (const k of ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      const s0 = C.signOf(C.bodyLon(k, u0)), s1 = C.signOf(C.bodyLon(k, u1));
      if (s0 !== s1) add('in' + k, { Pluto: 9, Neptune: 9, Uranus: 9, Saturn: 8.5, Jupiter: 8, Mars: 6, Sun: 5.5, Venus: 5, Mercury: 5 }[k], plainHead({ tech: 'ingress', body: k }), 0, `${NM(k)} ${C.SIGNS[s1]} burcuna geçiyor`);
    }
    // Sıkı açılar (anın haritasındaki gezegenler arası): hızlı olan konu, yavaş olan etki
    for (const a of (M.aspects || [])) {
      const asp = C.ASP[a.asp]; if (!asp || asp.kind === 'minor' || !PW[a.a] || !PW[a.b] || a.a === 'Moon' || a.b === 'Moon' || a.dev > 1.5) continue;
      const fast = SPEED_ORD.indexOf(a.a) < SPEED_ORD.indexOf(a.b) ? a.a : a.b, slow = fast === a.a ? a.b : a.a;
      const w = (PW[a.a] + PW[a.b]) / 2 * ({ conj: 1.2, opp: 1.1, sq: 1.1, tri: 0.9, sext: 0.8 }[a.asp] || 1) * (1.15 - a.dev / 3) * (SPEED_ORD.indexOf(fast) >= SPEED_ORD.indexOf('Jupiter') ? 0.55 : 1);
      add('as' + fast, w, headTransit(slow, fast, a.asp), asp.kind === 'soft' ? 1 : asp.kind === 'hard' ? -1 : 0, `${NM(a.a)} ${asp.name.toLocaleLowerCase('tr-TR')} ${NM(a.b)}`);
    }
    // Merkür geri (sürüyor)
    if (C.bodySpeed('Mercury', now) < 0 && !cand.some(c => c.theme === 'stMercury')) add('stMercury', 6, 'yazışmalarda ve planlarda aksama olabilir', -1, 'Merkür geri');
    // Ay boşluğu: pratik uyarı, cümlenin sonuna gider
    const vocNext = items.find(x => x.ut > now && /^Ay boşluğa gi/.test(x.t));
    let tip = null;
    if (cur.voc) tip = { clause: `yeni bir işe başlamak için saat ${hmU(cur.end)} sonrasını bekle`, tech: 'Ay boşlukta' };
    else if (vocNext) tip = { clause: `saat ${hmSuf(vocNext.ut, 'abl')} sonra yeni bir işe girişme`, tech: 'Ay boşluğa giriyor' };
    // En yüksek puanlı üç gösterge (aynı temadan yalnızca biri)
    cand.sort((x, y) => y.score - x.score);
    const pick = [], used = new Set();
    for (const c of cand) { if (used.has(c.theme)) continue; used.add(c.theme); pick.push(c); if (pick.length === (tip ? 2 : 3)) break; }
    const all = tip ? [...pick, { clause: tip.clause, tone: 0, tech: tip.tech, tip: true }] : pick;
    const [c1, c2, c3] = all;
    const withToday = c => /^gün içinde/.test(c.clause) ? c.clause : 'bugün ' + c.clause;
    const link = (x, y) => (x.tone * y.tone < 0) ? ', ama ' : (x.tone && x.tone === y.tone) ? ' ve ' : '; ';
    let text = capF(withToday(c1));
    if (c2) text += (c2.tip ? '. ' + capF(c2.clause) : link(c1, c2) + c2.clause) + '.'; else text += '.';
    if (c3) text += ' ' + capF(c3.clause) + '.';
    return { text, techs: all.map(c => c.tech) };
  }
  function renderDunya() {
    if (!$('#dw-read')) return;
    const sel = $('#dw-city');
    if (!sel.dataset.ready && window.SemPlaces) {
      // Doğum yeri alanıyla aynı yer veritabanı, aynı liste ve aynı davranış (SemPlaces)
      sel.dataset.ready = '1';
      const PL = window.SemPlaces, ul = $('#sug-dw');
      let cur = [], act = -1;
      const hide = () => { ul.hidden = true; sel.setAttribute('aria-expanded', 'false'); act = -1; };
      const mark = () => { [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === act))); if (act >= 0) ul.children[act].scrollIntoView({ block: 'nearest' }); };
      const apply = c => {
        try { localStorage.setItem('semaname.dunya-yer2', JSON.stringify({ n: c.name, lat: c.lat, lon: c.lon, tr: !!c.tr })); } catch (e) {}
        sel.value = c.name; hide(); renderDunya();
      };
      const show = () => {
        cur = PL.suggest(sel.value, 8);
        if (!cur.length) { hide(); return; }
        ul.innerHTML = cur.map((c, i) => `<li role="option" id="${ul.id}-${i}" data-i="${i}" aria-selected="false">${esc(c.name)}<small>${c.tr ? 'Türkiye' : ''}</small></li>`).join('');
        ul.hidden = false; sel.setAttribute('aria-expanded', 'true'); act = -1;
      };
      sel.addEventListener('input', show);
      sel.addEventListener('focus', () => { sel.select(); });
      sel.addEventListener('keydown', ev => {
        if (ul.hidden && ev.key === 'ArrowDown') { show(); ev.preventDefault(); return; }
        if (ul.hidden) return;
        if (ev.key === 'ArrowDown') { act = (act + 1) % cur.length; mark(); ev.preventDefault(); }
        else if (ev.key === 'ArrowUp') { act = (act - 1 + cur.length) % cur.length; mark(); ev.preventDefault(); }
        else if (ev.key === 'Enter') { apply(cur[act >= 0 ? act : 0]); ev.preventDefault(); }
        else if (ev.key === 'Escape') hide();
      });
      ul.addEventListener('pointerdown', ev => { const li = ev.target.closest('li'); if (!li) return; ev.preventDefault(); apply(cur[+li.dataset.i]); });
      sel.addEventListener('blur', () => { setTimeout(hide, 120); const t = sel.value.trim(), c = t && PL.find(t); if (c && c.name !== dwCity()[0]) apply(c); else sel.value = dwCity()[0]; });
    }
    const city = dwCity(); if (document.activeElement !== sel) sel.value = city[0];
    const nowD = new Date(), now = C.utFromDate(nowD);
    const M = C.chart({ ut: now, lat: city[1], lon: city[2], hsys: S.hsys });
    $('#dw-title').textContent = 'Bugün dünya · ' + F.long.format(nowD);
    $('#dw-deck').innerHTML = `${esc(city[0])} için saat ${hm(nowD)} itibarıyla kurulan haritanın okuması.<br>Yükselen ve evler şehre göre değişir; gezegenlerin burçları herkes için aynıdır.`;
    $('#dw-read').innerHTML = dwAspectCards(M).join('');
    $('#dw-wheel').innerHTML = wheel(M, null, 'Anın haritası');
    $('#dw-cap').textContent = `Anın haritası, ${city[0]}, ${hm(nowD)}. Yükselen ${C.SIGNS[M.pts.ASC.sign]}, harita yöneticisi ${NM(M.chartRuler)}. Kırmızı çizgiler kare ve karşıt, kesikli çizgiler üçgen ve sekstil.`;
    const ml = C.bodyLon('Moon', now), ms = C.signOf(ml), ph = C.moonPhaseAt(now), pn = Y.phaseName(ph.elong), cur = C.moonVOC(now);
    const d0 = new Date(nowD); d0.setHours(0, 0, 0, 0); const u0 = C.utFromDate(d0), u1 = u0 + 1, items = [];
    for (const v of C.vocPeriods(u0 - 3, u1)) { for (const a of v.aspects) if (a.ut >= u0 && a.ut < u1 && !items.some(x => Math.abs(x.ut - a.ut) < 1e-4)) items.push({ ut: a.ut, t: `Ay ile ${Y.NAME[a.body]} ${Y.AP_ASP_NAME[a.asp]}` }); if (v.end >= u0 && v.end < u1) items.push({ ut: v.end, t: `Ay ${C.SIGNS[v.nextSign]} burcuna geçer` }); if (v.start >= u0 && v.start < u1) items.push({ ut: v.start, t: 'Ay boşluğa girer' }); }
    for (const l of C.lunations(M, u0, u1)) items.push({ ut: l.ut, t: l.type === 'new' ? 'Yeni Ay' : 'Dolunay' });
    items.sort((a, b) => a.ut - b.ut);
    { const hd = dayHeadline(M, now, u0, u1, ms, pn, ph, cur, items); manset('dunya', `<span class="sc">Günün manşeti</span>${esc(hd.text)}<small>${hd.techs.map(esc).join(' · ')}</small>`); }
    { const sq = $('#dw-seq'); if (sq) sq.innerHTML = dekSeq(k => C.bodyLon(k, NOW), false); const lp = $('#dw-lp'); if (lp) lp.innerHTML = lpHtml(false); }
    $('#dw-flow').innerHTML = items.length ? `<div class="today-list">${items.map(x => `<div class="t"${x.ut < now ? ' style="opacity:.55"' : ''}><time>${hmU(x.ut)}</time><span>${esc(x.t)}</span></div>`).join('')}</div>` : '<p class="muted">Bugün Ay’ın kesinleşen bir açısı yok.</p>';
    const ord = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'ASC', 'MC'];
    // Deklinasyon: gezegenler için ekliptik enlemi de hesaba katan gerçek değer (tarihin ekvatoru); Kuzey Düğüm enlemsiz; Kiron ve açılar yok
    const EPS = M.houses.eps, A_ = C.A, tA = A_.MakeTime(C.dateFromUt(now)), rot = A_.Rotation_EQJ_EQD(tA);
    const decOf = k => {
      try {
        if (k === 'NorthNode') return Math.asin(Math.sin(EPS * Math.PI / 180) * Math.sin(M.pts[k].lon * Math.PI / 180)) * 180 / Math.PI;
        if (!['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(k)) return null;
        const v = k === 'Moon' ? A_.GeoMoon(tA) : A_.GeoVector(k === 'Sun' ? 'Sun' : k, tA, true);
        return A_.EquatorFromVector(A_.RotateVector(rot, v)).dec;
      } catch (e) { return null; }
    };
    const DEC = {}; for (const k of ord) DEC[k] = decOf(k);
    const decT = d => { const a = Math.abs(d), g = Math.floor(a), m = Math.floor((a - g) * 60); return `${d < 0 ? '−' : '+'}${g}°${String(m).padStart(2, '0')}′`; };
    $('#dw-pos').innerHTML = `<table><thead><tr><th>Nokta</th><th>Konum</th><th class="r">Ev</th><th class="r">Deklinasyon</th></tr></thead><tbody>${ord.filter(k => M.pts[k]).map(k => { const d = DEC[k]; return `<tr><td>${G(k)}${NM(k)}${M.pts[k].retro ? ' <span class="muted">R</span>' : ''}</td><td>${pos(M.pts[k].lon)}</td><td class="r">${M.pts[k].house || ''}</td><td class="r">${d == null ? '<span class="muted">–</span>' : decT(d) + (Math.abs(d) > EPS ? '<span class="dec-oob">sınır dışı</span>' : '')}</td></tr>`; }).join('')}</tbody></table>`;
    { const ak = dwAspectList(M);
      $('#dw-asp').innerHTML = `<table class="asp-list"><colgroup><col><col class="c-o"><col class="c-d"></colgroup><thead><tr><th>Boylam</th><th class="r">Orb</th><th>Durum</th></tr></thead><tbody>${ak.map((a, n) => `<tr class="asp-go" data-i="${n}" tabindex="0" role="button" title="Karta git"><td style="white-space:nowrap">${G(a.a)}${SH(a.a)} ${aspG(a.asp)} ${G(a.b)}${SH(a.b)}</td><td class="r">${n1(a.dev)}°</td><td class="muted">${a.applying == null ? '' : a.applying ? 'yaklaşıyor' : 'uzaklaşıyor'}</td></tr>`).join('')}</tbody></table>`;
      const dk = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].filter(k => DEC[k] != null), par = [];
      for (let i = 0; i < dk.length; i++) for (let j = i + 1; j < dk.length; j++) { const d1 = DEC[dk[i]], d2 = DEC[dk[j]], p = Math.abs(d1 - d2), q = Math.abs(d1 + d2); if (p < 1) par.push({ a: dk[i], b: dk[j], t: 'paralel', o: p }); else if (q < 1) par.push({ a: dk[i], b: dk[j], t: 'kontra-paralel', o: q }); }
      { const t2 = A_.MakeTime(C.dateFromUt(now + 0.02)), rot2 = A_.Rotation_EQJ_EQD(t2), dec2 = k => { try { const v = k === 'Moon' ? A_.GeoMoon(t2) : A_.GeoVector(k, t2, true); return A_.EquatorFromVector(A_.RotateVector(rot2, v)).dec; } catch (e) { return null; } };
        for (const x of par) { const e1 = dec2(x.a), e2 = dec2(x.b); if (e1 == null || e2 == null) continue; const o2 = x.t === 'paralel' ? Math.abs(e1 - e2) : Math.abs(e1 + e2); x.applying = o2 < x.o; } }
      par.sort((x, y) => x.o - y.o);
      const parTxt = x => x.t === 'paralel' ? `${capT(PLW[x.a])} ile ${PLW[x.b]} aynı gündemde birleşir; kavuşum gibi çalışır.` : `${capT(PLW[x.a])} ile ${PLW[x.b]} karşı kutuplarda durur; karşıt açı gibi çalışır.`;
      const parCard = x => {
        const para = x.t === 'paralel', fast = SPEED_ORD.indexOf(x.a) < SPEED_ORD.indexOf(x.b) ? x.a : x.b, slow = fast === x.a ? x.b : x.a;
        const why = para ? `${PLW[x.a]} ile ${PLW[x.b]} gök ekvatorunun aynı yanında, aynı yükseklikte durur; iki konu aynı gündemde birleşir ve kavuşum gibi çalışır.` : `${PLW[x.a]} ile ${PLW[x.b]} gök ekvatorunun karşı yanlarında, aynı uzaklıkta durur; iki konu birbirine karşı çekilir ve karşıt açı gibi çalışır.`;
        const pace = fast === 'Moon' ? `Ay hızlı gittiği için bu etki gün içinde gelip geçer; konunun asıl yükünü ${NM(slow)} taşır.` : `${NM(fast)} daha hızlı ilerlediği için konuyu gündeme taşır; ${NM(slow)} yavaş olduğu için etkiyi uzatır ve kalıcı kılar.`;
        const ha = M.pts[x.a].house, hb = M.pts[x.b].house;
        const where = !ha || !hb ? '' : ha === hb ? `İkisi de ${ha}. evde (${HM[ha]}): konu tek bir alanda yoğunlaşır.` : `${NM(x.a)} ${ha}. evde (${HM[ha]}), ${NM(x.b)} ${hb}. evde (${HM[hb]}): açı bu iki alanı birbirine bağlar.`;
        const strength = x.o < .3 ? 'Orb çok dar olduğundan bu açı, burç açılarında görünmeyen bir bağı öne çıkarır.' : 'Orb dar; etkisi gün boyu arka planda hissedilebilir.';
        const trend = x.applying == null ? '' : x.applying ? ' Açı yaklaşıyor, etkisi artıyor.' : ' Açı uzaklaşıyor, etkisi azalıyor.';
        const watch = para ? `Gözlem: ${lcF(PLW[x.a])} ile ${lcF(PLW[x.b])} aynı haberde ya da aynı olayda buluşuyorsa açının izini görüyorsun.` : `Gözlem: ${lcF(PLW[x.a])} ile ${lcF(PLW[x.b])} birbirine ters yönde çekiyorsa açının izini görüyorsun.`;
        return `<p><span class="sc red">${NM(x.a)} ${para ? 'ile' : '–'} ${NM(x.b)} ${x.t} deklinasyon (${n1(x.o)}°).</span> ${capT(why)} ${pace} ${where} ${strength}${trend} ${watch}</p>`;
      };
      $('#dw-read').innerHTML = dwAspectCards(M).join('') + par.map(parCard).join('');
      $('#dw-par').innerHTML = `` + (par.length ? `<div class="tbl-wrap"><table class="asp-list"><colgroup><col><col class="c-o"><col class="c-d"></colgroup><thead><tr><th>Enlem</th><th class="r">Orb</th><th>Durum</th></tr></thead><tbody>${par.map((x, n) => `<tr class="asp-go" data-i="${ak.length + n}" tabindex="0" role="button" title="Karta git"><td style="white-space:nowrap">${G(x.a)}${SH(x.a)} ${x.t === 'paralel' ? '∥' : '⇅'} ${G(x.b)}${SH(x.b)}</td><td class="r">${n1(x.o)}°</td><td class="muted">${x.applying == null ? '' : x.applying ? 'yaklaşıyor' : 'uzaklaşıyor'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Bugün 1° orbun altında paralel ya da kontra-paralel yok.</p>');
    }
    // Gezegen günü ve saati: gün doğumundan gün batımına 12 eşit saat, batımdan ertesi doğuma 12 eşit saat; ilk saat günün gezegeninindir, sonra Kaldi sırası
    { const box = $('#dw-gs'); let html = '';
      try {
        const A_ = C.A, obs = new A_.Observer(city[1], city[2], 0), nT = A_.MakeTime(nowD), D = 86400000;
        let r = A_.SearchRiseSet('Sun', obs, +1, new Date(nowD.getTime() - 30 * 3600e3), 2), nr = null;
        while (r) { const n2 = A_.SearchRiseSet('Sun', obs, +1, new Date(r.date.getTime() + 60e3), 2); if (n2 && n2.date <= nowD) r = n2; else { nr = n2; break; } }
        const st = r && A_.SearchRiseSet('Sun', obs, -1, new Date(r.date.getTime() + 60e3), 2);
        if (r && st && nr) {
          const CH = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'], WD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
          const wd = new Date(r.date.getTime() + city[2] / 15 * 3600e3).getUTCDay(), dayP = WD[wd], base = CH.indexOf(dayP);
          const isDay = nowD < st.date, t0 = r.date.getTime(), t1 = st.date.getTime(), t2 = nr.date.getTime();
          const hrs = []; for (let i = 0; i < 24; i++) { const a = i < 12 ? t0 + (t1 - t0) / 12 * i : t1 + (t2 - t1) / 12 * (i - 12), b = i < 12 ? t0 + (t1 - t0) / 12 * (i + 1) : t1 + (t2 - t1) / 12 * (i - 11); hrs.push({ p: CH[(base + i) % 7], a, b }); }
          const cur = hrs.findIndex(h => nowD.getTime() >= h.a && nowD.getTime() < h.b), ch = hrs[cur];
          const wdN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][wd];
          const hTxt = (h, pre) => `${pre || ''}${NM(h.p)} saati · ${hm(new Date(h.a))}–${hm(new Date(h.b))}: gelenekte ${Y.HOUR_TXT[h.p]} için uygun sayılır.`;
          box._hrs = hrs; box._now = ch ? hTxt(ch, 'Şu an · ') : ''; box._txt = hTxt;
          const chip = h => `<button type="button" class="gs-h${hrs[cur] === h ? ' now' : ''}" data-i="${hrs.indexOf(h)}" aria-label="${esc(hTxt(h))}"><span class="gl">${C.GLYPH[h.p]}</span>${hm(new Date(h.a))}</button>`;
          html = `<span class="kicker">Gezegen günü ve saati</span><h3>${NM(dayP)} günü${ch ? ` · ${NM(ch.p)} saati` : ''}</h3>`
            + `<span class="gs-lab">Gündüz · gün doğumundan batımına</span><div class="gs-row">${hrs.slice(0, 12).map(chip).join('')}</div>`
            + `<span class="gs-lab">Gece · batımdan ertesi doğuma</span><div class="gs-row">${hrs.slice(12).map(chip).join('')}</div>`
            + `<p class="gs-info" id="gs-info" aria-live="polite">${esc(box._now)}</p>`;
        }
      } catch (e) { html = ''; }
      box.innerHTML = html; box.hidden = !html;
      if (!box.dataset.ready) { box.dataset.ready = '1';
        const info = h => { const el = $('#gs-info'); if (el && box._hrs) el.textContent = h ? box._txt(h) : box._now; };
        const at = e => { const b = e.target.closest('.gs-h'); return b ? box._hrs[+b.dataset.i] : null; };
        box.addEventListener('mouseover', e => { const h = at(e); if (h) info(h); });
        box.addEventListener('focusin', e => { const h = at(e); if (h) info(h); });
        box.addEventListener('click', e => { const h = at(e); if (h) info(h); });
        box.addEventListener('mouseleave', () => info(null));
        box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) info(null); }); } }
    for (const al of [$('#dw-asp'), $('#dw-par')]) { if (al && !al.dataset.ready) { al.dataset.ready = '1';
      const go = tr => { if (tr && window.SemDeckGo) window.SemDeckGo($('#dw-read'), +tr.dataset.i); };
      al.addEventListener('click', e => go(e.target.closest('tr.asp-go')));
      al.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr.asp-go'); if (tr) { e.preventDefault(); go(tr); } } }); } }
    // Geri hareket bilgi tabanı: şu an geri olan gezegenler, başlangıç ve bitiş tarihleri
    { const RK = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron'], cur = RK.filter(k => M.pts[k] && M.pts[k].retro);
      const MON = ['Ocak’ta', 'Şubat’ta', 'Mart’ta', 'Nisan’da', 'Mayıs’ta', 'Haziran’da', 'Temmuz’da', 'Ağustos’ta', 'Eylül’de', 'Ekim’de', 'Kasım’da', 'Aralık’ta'], MN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], YS = ['da', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'];
      const fmt = ut => { const d = C.dateFromUt(ut), m = d.getMonth(), y = d.getFullYear(); return y === nowD.getFullYear() ? `${d.getDate()} ${MON[m]}` : `${d.getDate()} ${MN[m]} ${y}’${YS[y % 10]}`; };
      const station = (k, dir) => { // en yakın dönüş: dir=-1 geriye (başlangıç), +1 ileriye (bitiş)
        const step = k === 'Mercury' ? 1 : 3, lim = k === 'Mercury' || k === 'Venus' || k === 'Mars' ? 400 : 700; let prev = C.bodySpeed(k, now);
        for (let i = 1; i * step <= lim; i++) { const u = now + dir * i * step, sp = C.bodySpeed(k, u); if ((sp < 0) !== (prev < 0)) { const a = dir < 0 ? u : u - step, b = dir < 0 ? u + step : u; return C.bisect(x => C.bodySpeed(k, x), a, b, C.bodySpeed(k, a)); } prev = sp; }
        return null; };
      const rows = cur.map(k => { const s0 = station(k, -1), s1 = station(k, 1); return `<div class="rt-row"><b>${G(k)}${NM(k)} · ${C.SIGNS[M.pts[k].sign]} ${M.pts[k].deg != null ? Math.floor(M.pts[k].deg) + '°' : ''}</b><span class="rt-d">${s0 ? fmt(s0) + ' geri harekete geçti' : 'geri hareket sürüyor'}${s1 ? ' · ' + fmt(s1) + ' doğrudan harekete geçer' : ''}</span><p>${esc(Y.RETRO_NOW[k] || '')}</p></div>`; }).join('');
      const rest = RK.filter(k => !cur.includes(k)).map(k => NM(k));
      $('#dw-retro').innerHTML = `<p class="rt-intro">Geri hareket, bir gezegenin Dünya’dan bakınca gökyüzünde geriye gidiyormuş gibi görünmesidir; gerçekte geri gitmez, iki yörüngenin hız farkından doğan bir görünümdür. Gelenekte bu dönem, o gezegenin konularının yavaşladığı ve yeniden ele alındığı zaman olarak okunur.</p>` + (rows || '<p class="rt-none">Şu an geri hareketli gezegen yok.</p>') + (rest.length && cur.length ? `<p class="rt-none">İleri hareketli: ${rest.join(', ')}.</p>` : '');
    }
    $('#dw-cta').innerHTML = HAS ? `<div class="gate mini"><span class="kicker">Kişisel</span><p>Bu gökyüzünün sana nasıl dokunduğu <a href="#bugun">Bugün sen</a> sekmesinde.</p></div>`
      : `<div class="gate mini"><span class="kicker">Sana nasıl temas ediyor?</span><p>Doğum bilgilerini girersen aynı gökyüzünün senin haritana etkilerini kişisel sekmelerde görürsün. Hesap bu tarayıcıda yapılır, bilgiler başka yere gitmez.</p><div class="row"><a class="btn solid" href="#hesapla">Hesapla</a><button class="btn" type="button" data-random>Rastgele</button></div></div>`;
  }
  // yıl taraması: burç geçişleri, istasyonlar, dış gezegen açıları
  let DY = null;
  function yearSky(u0, u1) {
    const ev = [];
    const bis = (f, a, b) => { let fa = f(a); for (let i = 0; i < 26; i++) { const m = (a + b) / 2, fm = f(m); if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
    // Hız: her gezegenin günlük konumu bir kez hesaplanır (eskiden gün başına 3 kez, açı taramasında yine 2 kez).
    const memo = new Map(), lonAt = (k, u) => { const key = k + ':' + (u - u0); let v = memo.get(key); if (v === undefined) { v = C.bodyLon(k, u); memo.set(key, v); } return v; };
    const dsp = (k, u) => sdf(lonAt(k, u + 1), lonAt(k, u - 1)); // günlük merkezî fark: hızın işareti
    const signs = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Mars'];
    const stations = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    for (const k of new Set([...signs, ...stations])) {
      let pl = lonAt(k, u0), ps = dsp(k, u0);
      for (let u = u0 + 1; u <= u1; u += 1) {
        const l = lonAt(k, u), s = dsp(k, u);
        if (signs.includes(k) && Math.floor(C.norm(l) / 30) !== Math.floor(C.norm(pl) / 30)) {
          const from = Math.floor(C.norm(pl) / 30), to = Math.floor(C.norm(l) / 30), edge = (s >= 0 ? to : from) * 30;
          const t = bis(x => sdf(C.bodyLon(k, x), edge), u - 1, u);
          ev.push({ kind: 'ingress', body: k, ut: t, from, sign: to, retro: k === 'NorthNode' ? false : s < 0 });
        }
        if (stations.includes(k) && k !== 'NorthNode' && (s < 0) !== (ps < 0)) {
          const sp = x => C.bodySpeed(k, x), a0 = (sp(u - 2) < 0) !== (sp(u + 1) < 0) ? u - 2 : u - 1;
          const t = bis(sp, a0, a0 === u - 2 ? u + 1 : u);
          ev.push({ kind: 'station', body: k, ut: t, dir: s < 0 ? 'R' : 'D', lon: C.bodyLon(k, t) });
        }
        pl = l; ps = s;
      }
    }
    const outer = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    for (let i = 0; i < outer.length; i++) for (let j = i + 1; j < outer.length; j++) {
      const a = outer[i], b = outer[j];
      for (const ak of ['conj', 'sext', 'sq', 'tri', 'opp']) {
        const ang = C.ASP[ak].angle, f = x => Math.abs(sdf(C.bodyLon(a, x), C.bodyLon(b, x))) - ang, fd = x => Math.abs(sdf(lonAt(a, x), lonAt(b, x))) - ang;
        let pv = fd(u0);
        for (let u = u0 + 2; u <= u1; u += 2) {
          const v = fd(u);
          if ((v < 0) !== (pv < 0) && Math.abs(v - pv) < 5) { const t = bis(f, u - 2, u); ev.push({ kind: 'outer', a, b, asp: ak, ut: t, lon: C.bodyLon(a, t) }); }
          pv = v;
        }
      }
    }
    return ev;
  }
  function ariesIngress(year) {
    const a = C.utFromDate(new Date(Date.UTC(year, 2, 17))), b = a + 7;
    let x = a, y = b; for (let i = 0; i < 30; i++) { const m = (x + y) / 2; if (sdf(C.bodyLon('Sun', m), 0) < 0) x = m; else y = m; }
    return (x + y) / 2;
  }
  const STN = { Mercury: ['Merkür geri hareketi başlıyor: haberleşme, yolculuk ve sözleşmelerde gözden geçirme dönemi.', 'Merkür ileri dönüyor: ertelenen yazışmalar ve kararlar yeniden akar.'],
    Venus: ['Venüs geri hareketi başlıyor: ilişkilerde, zevklerde ve para konularında yeniden değerlendirme.', 'Venüs ileri dönüyor: ilişki ve değer meseleleri netleşir.'],
    Mars: ['Mars geri hareketi başlıyor: çaba içe döner, çatışmalar yeniden açılabilir, acele işler takılır.', 'Mars ileri dönüyor: duraklayan girişimler hız kazanır.'] };
  const DY_T = new Map();
  function dyEntry(t, ut, p, tag) { const html = dyEntryH(t, ut, p, tag); DY_T.set(html, t); return html; }
  function dyEntryH(t, ut, p, tag) { return `<article class="entry${ut < NOW - 1 ? ' past' : ''}"><header class="entry-h"><span class="entry-t">${t}</span><span class="leader" aria-hidden="true"></span><time>${F.dml.format(D(ut))}</time></header>${p ? `<p class="entry-p">${p}</p>` : ''}<p class="entry-n"><span class="sc">${tag}</span></p></article>`; }
  function renderDunyaYil() {
    if (!$('#dy-read')) return;
    const u0 = NOW, u1 = NOW + 366, city = dwCity();
    if (!DY || Math.abs(DY.u0 - u0) > 1) {
      $('#dy-read').innerHTML = '<p class="wait">Yıl hesaplanıyor…</p>';
      setTimeout(() => { try { DY = { u0, ev: yearSky(u0, u1) }; renderDunyaYil(); } catch (e) { console.error(e); } }, 30);
      return;
    }
    const y = D(u0).getUTCFullYear(), last = ariesIngress(y), aiu = last > u0 - 180 ? last : ariesIngress(y + 1);
    const A = C.chart({ ut: aiu, lat: city[1], lon: city[2], hsys: S.hsys });
    const M0 = C.chart({ ut: u0, lat: city[1], lon: city[2], hsys: S.hsys });
    const ecl = C.lunations(M0, u0, u1).filter(l => l.eclipse);
    const ev = DY.ev.slice().sort((a, b) => a.ut - b.ut);
    $('#dy-deck').textContent = `${fdl(u0)} – ${fdl(u1)}. Yavaş gezegenlerin burç değiştirdiği, geri dönüp düzeldiği ve birbirleriyle açı yaptığı tarihler; tutulmalar ve ${D(aiu).getUTCFullYear()} Koç girişi haritası (${city[0]}).`;
    const paras = [];
    for (const k of ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      const s0 = C.signOf(C.bodyLon(k, u0)), ins = ev.filter(e => e.kind === 'ingress' && e.body === k);
      let t = `<p><span class="sc red">${NM(k)} · ${C.SIGNS[s0]}.</span> ${capT(PLW[k])} yıla ${Y.SIGN[s0].light} bir tonla giriyor.`;
      if (ins.length) t += ' ' + ins.map(e => `${fdx(e.ut)} tarihinde ${C.SIGNS[e.sign]} burcuna ${e.retro ? 'geri döner' : 'geçer'}${e.retro ? '' : `; ton ${Y.SIGN[e.sign].light} bir hâl alır`}.`).join(' ');
      else t += ' Yıl boyunca bu burçta kalıyor; tema sürekliliğini koruyor.';
      paras.push(t + '</p>');
    }
    const outs = ev.filter(e => e.kind === 'outer');
    for (const e of outs.slice(0, 4)) {
      const kind = C.ASP[e.asp].kind;
      paras.push(`<p><span class="sc red">${NM(e.a)} ${kind === 'conj' ? 'ile' : '–'} ${NM(e.b)} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} · ${fdx(e.ut)}.</span> ${capT(kind === 'conj' ? `${PLW[e.a]} ile ${PLW[e.b]} yeni bir döngü başlatıyor; etkisi yıllara yayılır.` : kind === 'hard' ? `${PLW[e.a]} ile ${PLW[e.b]} arasında yapısal bir gerilim; bu konularda düzen değişikliği gündemde.` : `${PLW[e.a]} ile ${PLW[e.b]} uyumlu çalışıyor; uzun vadeli adımlar için açık bir pencere.`)}</p>`);
    }
    if (ecl.length) { const ax = [...new Set(ecl.map(l => C.SIGNS[l.sign]))]; paras.push(`<p><span class="sc red">Tutulmalar · ${ax.join(', ')}.</span> Yılın ${ecl.length} tutulması bu burçlarda. Tutulmalar ani başlangıçlar ve kapanışların işaretidir; bu burçların konuları yıl boyunca dönüm noktaları üretir.</p>`); }
    const ar = A.pts.ASC.sign, acr = A.chartRuler;
    paras.push(`<p><span class="sc red">Koç girişi · ${fdl(aiu)}.</span> Güneş’in Koç burcuna girdiği an, gelenekte dünya yılının haritası sayılır. ${city[0]} için Yükselen ${C.SIGNS[ar]}: yılın havası ${Y.SIGN[ar].light}. Haritanın yöneticisi ${NM(acr)} ${A.pts[acr].house}. evde; yılın ağırlığı ${HM[A.pts[acr].house]} üzerinde. Güneş ${A.pts.Sun.house}. evde: yönetimin gündemi ${HM[A.pts.Sun.house]}.</p>`);
    $('#dy-read').innerHTML = paras.join('');
    $('#dy-wheel').innerHTML = wheel(A, null, 'Koç girişi haritası');
    { const lp = $('#dy-lp'); if (lp) { const yr = D(aiu).getUTCFullYear(), yd = String(yr).split('').join(' + '); lp.innerHTML = lpHtml(false, { n: lpRed(yr), lonOf: k => C.bodyLon(k, aiu), keys: ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], kicker: 'Yaşam yolu · ' + yr + ' yılı', title: yr + ' yılının yaşam yolu sayısı', lead: 'Koç girişi haritasında', none: 'Koç girişi haritasında yavaş gezegenler bu açıyı yapmıyor; yılın sayısı gökyüzünde sessiz kalıyor, teması takvimden gelir.', how: `<p class="meta">Hesap: yılın rakamları toplanır (${yd} = ${String(yr).split('').reduce((a, b) => a + +b, 0)}) ve tek basamağa (ya da 11, 22, 33 usta sayılarına) indirilir. Yavaş gezegenler arasındaki aynı açı, yılın sayısına ek anlam katar.</p>` }); } }
    { const sq = $('#dy-seq'); if (sq) sq.innerHTML = dekSeq(k => C.bodyLon(k, aiu), false, { keys: ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], kicker: 'Koç girişi · ' + fdl(aiu), title: 'Yılın gezegen sıralaması', lead: 'Yıl boyunca' }); }
    $('#dy-cap').textContent = `Koç girişi haritası, ${fdl(aiu)} ${hmU(aiu)}, ${city[0]}. Yükselen ${C.SIGNS[ar]}, harita yöneticisi ${NM(acr)}.`;
    const L = []; DY_T.clear();
    for (const e of ev) {
      if (e.kind === 'ingress') L.push({ ut: e.ut, h: dyEntry(`${NM(e.body)} ${C.SIGNS[e.sign]} burcuna ${e.retro ? 'geri döner' : 'geçer'}`, e.ut, e.body === 'Mars' ? `Gerilim ve hız ${Y.SIGN[e.sign].light} bir yöne akar.` : `${capT(PLW[e.body])} ${Y.SIGN[e.sign].light} bir tona bürünür.`, 'Burç geçişi') });
      else if (e.kind === 'station') L.push({ ut: e.ut, h: dyEntry(`${NM(e.body)} ${e.dir === 'R' ? 'geri harekete başlar' : 'ileri döner'} · ${C.SIGNS[C.signOf(e.lon)]}`, e.ut, STN[e.body] ? STN[e.body][e.dir === 'R' ? 0 : 1] : (e.dir === 'R' ? `${capT(PLW[e.body])} içe döner, gözden geçirilir.` : `${capT(PLW[e.body])} yeniden ilerler.`), 'İstasyon') });
      else L.push({ ut: e.ut, h: dyEntry(`${NM(e.a)} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} ${NM(e.b)}`, e.ut, '', 'Dış gezegen açısı') });
    }
    for (const l of ecl) L.push({ ut: l.ut, h: dyEntry(`${l.type === 'new' ? 'Güneş' : 'Ay'} tutulması · ${C.SIGNS[l.sign]}`, l.ut, l.type === 'new' ? 'Ortak gündemde yeni bir sayfa; etkisi aylarca sürer.' : 'Bir konu sonuçlanır ya da kapanır; gizli kalan ortaya çıkabilir.', 'Tutulma') });
    L.push({ ut: aiu, h: dyEntry('Koç girişi: astrolojik yeni yıl', aiu, `Güneş Koç burcuna girer; ${city[0]} için Yükselen ${C.SIGNS[ar]}.`, 'Dünya yılı') });
    L.sort((a, b) => a.ut - b.ut);
    $('#dy-list').innerHTML = L.map(x => x.h).join('');
    { const nx = L.filter(x => x.ut >= NOW - 1).slice(0, 7); $('#dy-next').innerHTML = nx.length ? `<div class="today-list">${nx.map(x => `<div class="t"><time>${F.dml.format(D(x.ut))}</time><span>${esc(DY_T.get(x.h) || '')}</span></div>`).join('')}</div>` : '<p class="muted">Önümüzdeki on iki ayda kayıtlı tarih yok.</p>'; }
    { const o0 = outs.find(e => C.ASP[e.asp].kind === 'conj') || outs[0], i0 = ev.find(e => e.kind === 'ingress' && ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(e.body) && !e.retro), t0 = ecl[0];
      let hd = '', tc = [];
      if (o0) { const kd = C.ASP[o0.asp].kind; hd = `${NM(o0.a)} ${kd === 'conj' ? 'ile' : '–'} ${NM(o0.b)} ${C.ASP[o0.asp].name.toLocaleLowerCase('tr-TR')}: ${fdx(o0.ut)} tarihinde ${kd === 'conj' ? 'yeni bir döngü başlıyor' : kd === 'hard' ? 'yapısal bir gerilim doruğa çıkıyor' : 'uzun vadeli bir destek devreye giriyor'}.`; tc = [`${NM(o0.a)} ${C.ASP[o0.asp].name.toLocaleLowerCase('tr-TR')} ${NM(o0.b)}`]; }
      else if (i0) { hd = `${NM(i0.body)} ${fdx(i0.ut)} tarihinde ${C.SIGNS[i0.sign]} burcuna geçiyor; yılın tonu değişiyor.`; tc = ['Burç geçişi']; }
      else if (t0) { hd = `${t0.type === 'new' ? 'Güneş' : 'Ay'} tutulması ${C.SIGNS[t0.sign]} burcunda: ${fdx(t0.ut)}.`; tc = ['Tutulma']; }
      if (hd) manset('dunyayil', `<span class="sc">Yılın manşeti</span>${esc(hd)}<small>${tc.map(esc).join(' · ')}</small>`); }
    $('#dy-slow').innerHTML = `<table><thead><tr><th>Gezegen</th><th>Yıl başında</th><th>Değişimler</th></tr></thead><tbody>${['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode'].map(k => { const ins = ev.filter(e => e.kind === 'ingress' && e.body === k); return `<tr><td>${G(k)}${NM(k)}</td><td>${SG(C.signOf(C.bodyLon(k, u0)))} ${C.SIGNS[C.signOf(C.bodyLon(k, u0))]}</td><td>${ins.length ? ins.map(e => `${fdx(e.ut)} → ${C.SIGNS[e.sign]}${e.retro ? ' (geri)' : ''}`).join('<br>') : '<span class="muted">aynı burçta</span>'}</td></tr>`; }).join('')}</tbody></table>`;
  }
  // ------------------------------------------------------------ kişisel: bu ay sen
  function renderBuAy() {
    if (!$('#ba-frame') || !HAS) return;
    const nowD = new Date(), m0 = new Date(nowD.getFullYear(), nowD.getMonth(), 1), m1 = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 1), m2 = new Date(nowD.getFullYear(), nowD.getMonth() + 2, 1);
    const u0 = C.utFromDate(m0), u1 = C.utFromDate(m1), u2 = C.utFromDate(m2);
    $('#ba-date').textContent = F.my.format(m0);
    const pm = SNAP.profection.month;
    $('#ba-deck').innerHTML = `Aylık profeksiyon ${pm.house}. evde, ay lordu ${NM(pm.lord)} (${fdx(pm.end)} tarihine kadar). Aşağıda bu takvim ayında doğum haritana değen her şey.`;
    $('#ba-title').textContent = 'Bu ay sen';
    if (!EV) { $('#ba-frame').innerHTML = '<p class="wait">Ay hesaplanıyor…</p>'; $('#ba-list').innerHTML = ''; return; }
    const evs = EV.filter(e => e.ut >= u0 && e.ut < u1), th = Y.themes(N, evs), sent = Y.themeSentence(th);
    const lun = C.lunations(N, u0, u1);
    const paras = [];
    paras.push(`<p><span class="sc red">Ayın konusu.</span> ${sent ? `Bu ay öne çıkan alanlar: <b>${sent}</b>.` : 'Sakin bir ay; öne çıkan bir yoğunlaşma yok, gündelik düzen belirleyici.'}</p>`);
    paras.push(`<p><span class="sc red">Aylık profeksiyon · ${pm.house}. ev.</span> Yıllık temanın içinde bu ayın odağı ${Y.HOUSE[pm.house].topic}. Ay lordu ${NM(pm.lord)}: ${Y.P[pm.lord] && Y.P[pm.lord].lord ? Y.P[pm.lord].lord : ''}</p>`);
    for (const l of lun) paras.push(`<p><span class="sc red">${l.eclipse ? (l.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması') : l.type === 'new' ? 'Yeni Ay' : 'Dolunay'} · ${fdx(l.ut)}, ${l.house}. ev.</span> ${l.type === 'new' ? capT(Y.NEW_HOUSE[l.house]) + ' için bir başlangıç zamanı.' : capT(Y.FULL_HOUSE[l.house]) + '.'}${l.contacts.length ? ` Doğrudan değiyor: haritandaki ${NM(l.contacts[0].target)}.` : ''}</p>`);
    const hard = evs.filter(e => !e.fast && e.w >= 3 && ['sq', 'opp'].includes(e.asp)).length, soft = evs.filter(e => !e.fast && e.w >= 3 && ['tri', 'sext'].includes(e.asp)).length;
    paras.push(`<p><span class="sc red">Ayın dengesi.</span> ${hard > soft ? 'Zorlayıcı temaslar ağır basıyor: acele etme, yükü paylaş, kararları sağlam bilgiye dayandır.' : soft > hard ? 'Destekleyici temaslar ağır basıyor: açılan kapıları değerlendir, görünür ol, destek iste.' : 'Karışık bir tablo: rutinini koru, Yeni Ay’da küçük bir başlangıç, Dolunay’da küçük bir değerlendirme yap.'}</p>`);
    $('#ba-title').textContent = sent ? 'Bu ay: ' + sent.replace(/\d+\. ev \(([^)]*)\)/g, '$1') : 'Sakin bir ay';
    const list = evs.filter(e => e.w >= 3);
    $('#ba-list').innerHTML = list.length ? list.map(e => entry(e)).join('') : '<p class="muted">Bu ay öne çıkan bir temas yok.</p>';
    tdSync('#ba-list', '#ba-tbl', tdHeadsD, tdEntry);
    const nx = EV.filter(e => e.ut >= u1 && e.ut < u2), nth = Y.themeSentence(Y.themes(N, nx));
    paras.push(`<p><span class="sc red">Sırada · ${F.my.format(m1)}.</span> ${nth ? `Ayın teması: <b>${nth}</b>.` : 'Sakin bir ay görünüyor.'} Önümüzdeki on iki ayın tamamı <a href="#takvim">On iki ay</a> sekmesinde.</p>`);
    $('#ba-frame').innerHTML = lunSplitHtml('Ayın anlatısı', 'Bu ayın çerçevesi', ['Başlık', 'Özet'], frameItems('ba', paras, 'Bu ay'), 'Okuma', 'Ayın okuması'); lunWire($('#ba-frame'));
  }
  // ------------------------------------------------------------ doğum verisi yokken kişisel sekmeler kapalı
  const OPEN_TABS = ['zgenel', 'mitoloji', 'dunya', 'dunyayil', 'ay', 'cevrim', 'satranc', 'hesapla', 'ayarlar', 'aciklamalar', 'hanzi', 'an', 'sinastri', 'iching', 'genekeys', 'numeroloji', 'sorukutusu', 'kartdogum', 'kartdizi', 'kartrehber', 'kartiliski','kartuyum'];
  function applyGate() {
    document.body.classList.toggle('nochart', !HAS);
    for (const p of $$('.panel')) {
      const id = p.id.slice(4); if (OPEN_TABS.includes(id)) continue;
      p.classList.add('gated');
      if (!p.querySelector(':scope > .gate')) {
        const g = document.createElement('div'); g.className = 'gate';
        g.innerHTML = '<span class="kicker">Kişisel</span><h2 class="sec-h">Bu bölüm senin doğum haritanla çalışır</h2><p class="deck">Doğum tarihini, saatini ve yerini gir; yirmi saniye sürer. Hesap bu tarayıcıda yapılır, bilgilerin başka hiçbir yere gönderilmez.</p><div class="gate-demo" aria-hidden="true"><span class="sc">Örnek, senin haritan değil</span><div class="gd-card"><b>Duygular akşama doğru yüzeye çıkıyor</b><small>Ay haritandaki Venüs’e kare açı yapıyor · bugün</small><p>Akşama doğru küçük bir şeye gereğinden fazla takılabilirsin; kararları yarına bırakmak iyi gelebilir. Bugün hangi küçük şey seni bu kadar uğraştırıyor?</p></div><div class="gd-card"><b>Ertelediğin işe başlamak için uygun bir hafta</b><small>Mars haritandaki Güneş’e üçgen açı yapıyor · bu hafta</small><p>Ertelediğin bir işe başlamak için uygun bir pencere açılıyor olabilir.</p></div></div><div class="row"><a class="btn solid" href="#hesapla">Hesapla</a><button class="btn" type="button" data-random>Rastgele</button><a class="btn" href="#dunya">Bugün dünyaya dön</a></div>';
        p.insertBefore(g, p.firstChild);
      }
    }
    renderHeader();
  }
  let RESET_ARM = 0;
  function confirmReset() {
    const b = $('#f-reset');
    if (Date.now() - RESET_ARM < 4000) { RESET_ARM = 0; b.textContent = 'Bilgilerimi sil'; return true; }
    RESET_ARM = Date.now(); b.textContent = 'Emin misin? Tekrar dokun';
    setTimeout(() => { if (RESET_ARM && Date.now() - RESET_ARM >= 3900) { RESET_ARM = 0; b.textContent = 'Bilgilerimi sil'; } }, 4100);
    return false;
  }
  const P = window.SemPlaces;
  function pickTz(c) { const g = P && c && P.tzHours(c.zone, $('#f-date').value, $('#f-notime').checked ? '12:00' : $('#f-time').value || '12:00'); if (g != null) $('#f-tz').value = String(g); else if (c && c.tr) { const t = trTz($('#f-date').value); if (t) $('#f-tz').value = t; } }
  function initCityInputs() {
    if (!P) return;
    const setup = (pid, lat, lon, isMain) => {
      const el = $('#' + pid), ul = $('#sug-' + pid.slice(2)); if (!el || !ul) return;
      let cur = [], act = -1;
      const hide = () => { ul.hidden = true; el.setAttribute('aria-expanded', 'false'); act = -1; };
      const mark = () => { [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === act))); if (act >= 0) ul.children[act].scrollIntoView({ block: 'nearest' }); };
      const apply = c => {
        el.value = c.name; $('#' + lat).value = fmtCoord(c.lat, true); $('#' + lon).value = fmtCoord(c.lon, false);
        if (isMain) { pickTz(c); placeInfo(); el.removeAttribute('aria-invalid'); }
        hide();
      };
      const show = () => {
        cur = P.suggest(el.value, 8);
        if (!cur.length) { hide(); return; }
        ul.innerHTML = cur.map((c, i) => `<li role="option" id="${ul.id}-${i}" data-i="${i}" aria-selected="false">${esc(c.name)}<small>${c.tr ? 'Türkiye' : ''}</small></li>`).join('');
        ul.hidden = false; el.setAttribute('aria-expanded', 'true'); act = -1;
      };
      el.addEventListener('input', () => { show(); const c = P.find(el.value); if (c) { $('#' + lat).value = fmtCoord(c.lat, true); $('#' + lon).value = fmtCoord(c.lon, false); if (isMain) { pickTz(c); placeInfo(); } } else if (isMain) placeInfo(); });
      el.addEventListener('focus', () => { if (el.value) show(); });
      el.addEventListener('keydown', ev => {
        if (ul.hidden && ev.key === 'ArrowDown') { show(); ev.preventDefault(); return; }
        if (ul.hidden) return;
        if (ev.key === 'ArrowDown') { act = (act + 1) % cur.length; mark(); ev.preventDefault(); }
        else if (ev.key === 'ArrowUp') { act = (act - 1 + cur.length) % cur.length; mark(); ev.preventDefault(); }
        else if (ev.key === 'Enter' && act >= 0) { apply(cur[act]); ev.preventDefault(); }
        else if (ev.key === 'Escape') hide();
      });
      ul.addEventListener('pointerdown', ev => { const li = ev.target.closest('li'); if (!li) return; ev.preventDefault(); apply(cur[+li.dataset.i]); });
      el.addEventListener('blur', () => { setTimeout(hide, 120); const t = el.value.trim(); if (!t) return; const c = P.find(t); if (c) apply(c); });
    };
    setup('f-place', 'f-lat', 'f-lon', true); setup('f-srplace', 'f-srlat', 'f-srlon', false); synPlaces();
    const redo = () => { const c = P.find($('#f-place').value); if (c) { pickTz(c); placeInfo(); } };
    $('#f-date').addEventListener('change', redo); $('#f-time').addEventListener('change', redo);
    $('#f-notime').addEventListener('change', ev => { $('#f-time').disabled = ev.target.checked; if (ev.target.checked) { $('#f-time').value = '12:00'; $('#f-time').removeAttribute('aria-invalid'); } redo(); });
    for (const id of ['f-lat', 'f-lon', 'f-tz']) $('#' + id).addEventListener('input', () => placeInfo());
  }

  // Yazdırma için her sayfanın puntosunu A4 yatay sayfaya sığacak en büyük değere ayarla
  function reportDoc() {
    const css = $('style').textContent;
    return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(reportName())} · Semaname raporu</title>${$$('link[rel=stylesheet]').map(l => l.outerHTML).join('')}<style>${css}\n.rp-doc{max-width:1100px;margin:0 auto;padding:28px 20px 60px}</style></head><body><main class="rp-doc"><div class="rp" id="rp-root">${$('#rp-root').innerHTML}</div></main><script>(${semReader.toString()})(document.getElementById('rp-root'), { standalone: true });<\/script></body></html>`;
  }
  let DL = null;
  async function downloadReport() {
    const html = reportDoc(), fn = `Semaname-Rapor-${reportName().replace(/[^\p{L}\p{N}]+/gu, '-')}${RP_YEAR == null ? '' : '-' + RP_YEAR}.html`, msg = $('#rp-msg');
    try {
      if (DL) { await DL.save({ filename: fn, data: html }); msg.textContent = 'Kaydedildi.'; return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = fn; document.body.appendChild(a); a.click(); a.remove();
      msg.textContent = `${fn} indirildi.`;
    } catch (e) { msg.textContent = 'İndirme yapılamadı: ' + (e && e.message || 'bilinmeyen hata'); }
  }

  // ------------------------------------------------------------ derin sentez (Claude)
  let SAMPLE = null, SAMPLE_STATE = 'checking';
  const RUNNING = new Map();
  async function initSample() {
    try {
      for (let i = 0; i < 6 && !(window.claude && typeof window.claude.use === 'function'); i++) await new Promise(r => setTimeout(r, 500));
      if (!(window.claude && typeof window.claude.use === 'function')) { SAMPLE_STATE = 'none'; }
      else { const s = await window.claude.use('sample'); SAMPLE = s || null; SAMPLE_STATE = s ? 'ready' : 'none'; }
    } catch (e) { SAMPLE = null; SAMPLE_STATE = 'none'; }
    updateSynthUI();
  }
  function updateSynthUI() {
    for (const b of $$('.synth-btn')) b.hidden = SAMPLE_STATE !== 'ready';
    const msg = {
      checking: 'Durum kontrol ediliyor…',
      ready: 'Hazır. Genel bakıştaki, her ayın başlığındaki ve Tarih sorgula’daki “Claude ile yorumla” düğmeleri hesaplanan verileri Claude’a gönderir ve bütünlüklü bir yorum yazdırır. İlk kullanımda izin istenir; her kullanım limitinden harcar. Yazılan metin bu tarayıcıda saklanır, yeniden açtığında hazır gelir.',
      none: 'Bu görünümde kullanılamıyor: derin sentez yalnızca sayfa Claude içinde açıldığında çalışır. Sayfa içi yorumlar her yerde çalışır.',
      denied: 'Claude’a sorma izni verilmedi, düğmeler gizlendi. İzin vermek için sayfayı yeniden aç.'
    }[SAMPLE_STATE];
    const el = $('#synth-status'); if (el) el.textContent = msg;
  }
  const inline = s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*(?!\s)([^*]+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  function md(text) {
    const lines = esc(text).split(/\r?\n/);
    let html = '', inList = false, para = [];
    const flush = () => { if (para.length) { html += `<p>${para.join(' ')}</p>`; para = []; } };
    const endList = () => { if (inList) { html += '</ul>'; inList = false; } };
    for (const raw of lines) {
      const l = raw.trim(); let m;
      if (!l) { flush(); endList(); continue; }
      if ((m = l.match(/^#{1,4}\s+(.*)$/))) { flush(); endList(); html += `<h4>${inline(m[1])}</h4>`; continue; }
      if ((m = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/))) { flush(); if (!inList) { html += '<ul>'; inList = true; } html += `<li>${inline(m[1])}</li>`; continue; }
      endList(); para.push(inline(l));
    }
    flush(); endList();
    return html;
  }
  const cacheKey = key => 'ongoru-sentez:' + chartSig() + ':' + key;
  function synthShell(box, key, kind, state) {
    box.hidden = false;
    box.dataset.key = key; box.dataset.kind = kind;
    box.innerHTML = `<div class="synth-h"><span class="sc">Derin sentez · Claude</span><span class="tools">${state === 'run' ? '<button type="button" data-act="stop">Durdur</button>' : `${SAMPLE_STATE === 'ready' ? '<button type="button" data-act="redo">Yeniden yaz</button>' : ''}<button type="button" data-act="close">Kapat</button>`}</span></div><div class="synth-b"><p class="wait">Claude yazıyor…</p></div><p class="meta synth-f"></p>`;
  }
  function restoreSynth(key, box) {
    if (!box) return;
    const c = store.get(cacheKey(key));
    if (!c || box.dataset.closed === '1') return;
    const kind = key.charAt(0) === 'm' ? 'month' : key.charAt(0) === 'd' ? 'date' : 'year';
    synthShell(box, key, kind, 'done');
    $('.synth-b', box).innerHTML = md(c.text);
    $('.synth-f', box).textContent = `Yazıldı: ${F.dt.format(new Date(c.at))}. Hesaplanan verilerden üretildi; her yazımda biraz farklı çıkar.`;
  }
  function buildPrompt(kind, key) {
    if (kind === 'year') {
      const evs = EV.filter(e => e.ut >= NOW && e.w >= 4 && !e.fast);
      return Y.synthesisPrompt(N, { title: `Önümüzdeki on iki ay (${fdl(NOW)} – ${fdl(NOW + 365)})`, sn: SNAP, events: evs, themes: YEAR_TH || Y.themes(N, evs) });
    }
    if (kind === 'month') {
      const [y, m] = key.split('-').map(Number);
      const a = C.utFromDate(new Date(y, m - 1, 1)), b = C.utFromDate(new Date(y, m, 1));
      const evs = EV.filter(e => e.ut >= a && e.ut < b && !e.fast);
      const sn = C.snapshot(N, Math.max(NOW, a), srOpts());
      return Y.synthesisPrompt(N, { title: F.my.format(new Date(y, m - 1, 1)), sn, events: evs, themes: Y.themes(N, evs) });
    }
    const ut = Q_UT, evs = C.allEvents(N, ut - 20, ut + 20).filter(e => !e.fast);
    return Y.synthesisPrompt(N, { title: `${F.long.format(D(ut))} (±20 gün)`, sn: Q_SNAP || C.snapshot(N, ut, srOpts()), events: evs, themes: Y.themes(N, evs) });
  }
  async function runSynth(kind, key, box, force) {
    const ck = cacheKey(key);
    box.dataset.closed = '';
    if (!force) { const c = store.get(ck); if (c) { restoreSynth(key, box); return; } }
    if (!SAMPLE) return;
    if (RUNNING.has(key)) RUNNING.get(key).abort();
    const ac = new AbortController(); RUNNING.set(key, ac);
    synthShell(box, key, kind, 'run');
    const body = $('.synth-b', box), foot = $('.synth-f', box);
    let last = '';
    try {
      const prompt = buildPrompt(kind, key);
      const res = await SAMPLE(prompt, { modelTier: 'default', signal: ac.signal, onText: ({ text }) => { if (text) { last = text; body.innerHTML = md(text); } } });
      const text = (res && res.text) || last;
      body.innerHTML = md(text) + (res && res.truncated ? '<p class="err">Yanıt uzunluk sınırında kesildi.</p>' : '');
      store.set(ck, { text, at: Date.now() });
      synthShell(box, key, kind, 'done');
      $('.synth-b', box).innerHTML = md(text);
      $('.synth-f', box).textContent = `Yazıldı: ${F.dt.format(new Date())}. Hesaplanan verilerden üretildi; her yazımda biraz farklı çıkar.`;
    } catch (err) {
      const code = err && err.code;
      let msg = 'Yorum alınamadı: ' + esc((err && err.message) || 'bilinmeyen hata') + '.';
      if (code === 'not_granted') { SAMPLE = null; SAMPLE_STATE = 'denied'; updateSynthUI(); msg = 'Claude’a sorma izni verilmedi.'; }
      else if (code === 'rate_limited') msg = 'Şu an çok fazla istek var; biraz sonra yeniden dene.';
      else if (ac.signal.aborted) msg = 'Durduruldu.';
      synthShell(box, key, kind, 'done');
      $('.synth-b', box).innerHTML = (last || (err && err.text) ? md(last || err.text) : '') + `<p class="err">${msg}</p>`;
      void foot;
    } finally { RUNNING.delete(key); }
  }

  // ------------------------------------------------------------ ayarlar
  const FIELDS = [['f-name', 'name'], ['f-date', 'date'], ['f-time', 'time'], ['f-tz', 'tz'], ['f-place', 'place'], ['f-lat', 'lat'], ['f-lon', 'lon'], ['f-srplace', 'srPlace'], ['f-srlat', 'srLat'], ['f-srlon', 'srLon'], ['f-hsys', 'hsys'], ['f-node', 'node'], ['f-zr', 'zrYear'], ['f-orb', 'orb']];
  function fillForm() {
    for (const [id, k] of FIELDS) $('#' + id).value = (!HAS && ['name', 'date', 'time', 'place', 'lat', 'lon'].includes(k)) ? '' : S[k];
    const nt = $('#f-notime'); if (nt) { nt.checked = HAS && S.noTime === '1'; $('#f-time').disabled = nt.checked; }
    $('#f-err').textContent = ''; for (const el of $$('#sform [aria-invalid]')) el.removeAttribute('aria-invalid');
    const pi = $('#f-pinfo'); if (pi) { pi.className = 'place-info'; pi.textContent = ''; if (HAS) placeInfo(); }
  }
  // Rastgele harita: rastgele tarih (1950–2005), saat ve listeden bir yer; formu doldurup hesaplar.
  function randomChart(noAsk) {
    if (!P || !P.all || !P.all.length) return;
    if (!noAsk && HAS && !/^Rastgele/.test(S.name || '') && !confirm('Kayıtlı doğum bilgin silinip rastgele bir harita kurulacak. Devam edilsin mi?')) return;
    const rnd = n => Math.floor(Math.random() * n), pad = x => String(x).padStart(2, '0');
    const c = P.all[rnd(P.all.length)], y = 1950 + rnd(56), m = 1 + rnd(12), d = 1 + rnd(new Date(y, m, 0).getDate());
    $('#f-name').value = 'Rastgele harita'; $('#f-date').value = `${y}-${pad(m)}-${pad(d)}`;
    const nt = $('#f-notime'); nt.checked = false; $('#f-time').disabled = false; $('#f-time').value = `${pad(rnd(24))}:${pad(rnd(60))}`;
    $('#f-place').value = c.name; $('#f-lat').value = fmtCoord(c.lat, true); $('#f-lon').value = fmtCoord(c.lon, false); pickTz(c); placeInfo();
    const f = $('#sform'); if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true }));
  }
  function readForm() {
    const o = {};
    for (const [id, k] of FIELDS) o[k] = $('#' + id).value.trim();
    const nt = $('#f-notime').checked; o.noTime = nt ? '1' : ''; if (nt) o.time = '12:00';
    const errs = []; // [alan kimliği, ileti]
    const lat = parseCoord(o.lat, true), lon = parseCoord(o.lon, false), sla = parseCoord(o.srLat, true), slo = parseCoord(o.srLon, false);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) errs.push(['f-date', 'Doğum tarihini gir (gün, ay, yıl).']);
    else if (o.date > isoOf(new Date())) errs.push(['f-date', 'Doğum tarihi bugünden sonra olamaz.']);
    else if (o.date < '1800-01-01') errs.push(['f-date', 'Hesap 1800 yılından sonraki tarihler için çalışır.']);
    if (!nt && !/^\d{1,2}:\d{2}$/.test(o.time)) errs.push(['f-time', 'Doğum saatini gir ya da “Saatimi bilmiyorum” kutusunu işaretle.']);
    if (!o.place && !o.lat) errs.push(['f-place', 'Doğum yerini yazıp listeden seç.']);
    else if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) errs.push(['f-place', 'Bu yeri listede bulamadım. Yakın bir ili seç ya da “Koordinat ve saat farkı” bölümüne koordinatı elle gir.']);
    const tz = parseFloat(String(o.tz).replace(',', '.'));
    if (!Number.isFinite(tz) || Math.abs(tz) > 14) errs.push(['f-tz', 'UTC farkı −14 ile +14 arasında bir sayı olmalı (ör. 3).']);
    if (!(Math.abs(sla) <= 90) || !(Math.abs(slo) <= 180)) errs.push(['f-srplace', 'Güneş dönüşü yeri geçersiz: bir şehir seç ya da koordinatı gir.']);
    for (const el of $$('#sform [aria-invalid]')) el.removeAttribute('aria-invalid');
    if (errs.length) { for (const [id] of errs) { const el = $('#' + id); if (el) { el.setAttribute('aria-invalid', 'true'); if (['f-tz'].includes(id)) { const d = $('#adv-coord'); if (d) d.open = true; } } } return { err: errs.map(e => e[1]).join(' '), focus: errs[0][0] }; }
    o.tz = String(tz);
    return { o };
  }
  // Doğum yeri bilgi satırı: seçilen yer, koordinat ve o tarihteki UTC farkı
  function placeInfo(bad) {
    const pi = $('#f-pinfo'); if (!pi) return;
    if (bad) { pi.className = 'place-info bad'; pi.textContent = bad; return; }
    const la = parseCoord($('#f-lat').value, true), lo = parseCoord($('#f-lon').value, false), tz = parseFloat(String($('#f-tz').value).replace(',', '.'));
    if (!(Math.abs(la) <= 90) || !(Math.abs(lo) <= 180)) { pi.className = 'place-info'; pi.textContent = ''; return; }
    pi.className = 'place-info';
    pi.textContent = `${$('#f-place').value.trim() || 'Yer'} · ${fmtCoord(la, true)} ${fmtCoord(lo, false)}${Number.isFinite(tz) ? ` · UTC${tz >= 0 ? '+' : '−'}${String(Math.abs(tz)).replace('.', ',')} (doğum tarihi için)` : ''}`;
  }

  // ------------------------------------------------------------ kişisel kayıtlar: günlük, olaylar, kişiler
  const L = window.Lab;
  const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const isoDay = ut => isoOf(D(ut));
  const todayISO = () => isoOf(new Date());
  const fdI = s => s ? F.d.format(new Date(s + 'T12:00:00')) : '';
  const daysBetween = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000) + 1;
  const hm = d => `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
  const hmU = ut => hm(D(ut));
  // Saatin okunuşuna göre bulunma/ayrılma eki: 20.53’te, 22.40’tan, 19.05’ten, 21.49’dan
  const hmSuf = (ut, kind) => {
    const d = D(ut), h = d.getHours(), m = d.getMinutes(), n = m || h, o = n % 10;
    const base = o ? ['', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'][o] : ({ 0: 'da', 1: 'da', 2: 'de', 3: 'da', 4: 'ta', 5: 'de' })[n / 10];
    return hm(d) + '’' + base + (kind === 'abl' ? 'n' : '');
  };
  const pct = x => '%' + Math.round(x * 100);
  const sgn = (x, d) => (x > 0 ? '+' : x < 0 ? '−' : '') + n1(Math.abs(x), d);
  const seeded = store.get(L.DATA_KEY);
  let DATA = L.normalize(seeded || null);
  const SYNC = { mode: 'local', ref: null, writable: true, busy: false, pending: false, note: '' };
  function saveData() { store.set(L.DATA_KEY, DATA); pushData(); renderSyncNote(); }
  async function pushData() {
    if (!SYNC.ref || !SYNC.writable) return;
    if (SYNC.busy) { SYNC.pending = true; return; }
    SYNC.busy = true;
    try { await SYNC.ref.set(JSON.parse(JSON.stringify(DATA))); SYNC.mode = 'db'; SYNC.note = ''; }
    catch (e) {
      const code = e && e.code;
      if (code === 'unavailable') setTimeout(pushData, 1200 + Math.random() * 1600);
      else { SYNC.writable = false; SYNC.mode = 'local'; SYNC.note = code === 'quota_exceeded' ? 'Claude’daki kayıt alanı doldu; değişiklikler yalnızca bu tarayıcıda tutuluyor.' : 'Kayıtlar Claude’a yazılamadı; değişiklikler yalnızca bu tarayıcıda tutuluyor.'; }
    } finally {
      SYNC.busy = false;
      if (SYNC.pending) { SYNC.pending = false; pushData(); }
      renderSyncNote();
    }
  }
  async function initDb() {
    try {
      for (let i = 0; i < 6 && !(window.claude && typeof window.claude.use === 'function'); i++) await new Promise(r => setTimeout(r, 500));
      if (!(window.claude && typeof window.claude.use === 'function')) return;
      const db = await window.claude.use('db');
      if (!db) return;
      const ref = db.doc('kayit/veri');
      SYNC.ref = ref; SYNC.mode = 'connecting'; renderSyncNote();
      const timer = setTimeout(() => { if (SYNC.mode === 'connecting') { SYNC.note = 'Claude’daki kayıtlara henüz ulaşılamadı; bu cihazdaki kopya gösteriliyor.'; renderSyncNote(); } }, 10000);
      ref.onSnapshot(snap => {
        if (!snap.metadata.fromCache) { clearTimeout(timer); SYNC.note = ''; }
        if (snap.exists) {
          if (snap.metadata.hasPendingWrites) return;
          DATA = L.normalize(JSON.parse(JSON.stringify(snap.data())));
          store.set(L.DATA_KEY, DATA);
          SYNC.mode = 'db';
          renderDataViews();
        } else if (!snap.metadata.fromCache) {
          SYNC.mode = 'db';
          if (DATA.journal.length || DATA.events.length || DATA.partners.length) pushData();
          renderDataViews();
        }
      }, () => { clearTimeout(timer); SYNC.ref = null; SYNC.mode = 'local'; SYNC.note = 'Claude’daki kayıtlara bağlanılamadı; kayıtlar bu tarayıcıda tutuluyor.'; renderSyncNote(); });
    } catch (e) { SYNC.mode = 'local'; renderSyncNote(); }
  }
  function renderSyncNote() {
    const n = DATA.journal.length + DATA.events.length + DATA.partners.length;
    const last = DATA.meta.lastBackup ? F.d.format(new Date(DATA.meta.lastBackup)) : 'hiç alınmadı';
    const old = !DATA.meta.lastBackup || Date.now() - Date.parse(DATA.meta.lastBackup) > 30 * 86400000;
    let txt;
    if (SYNC.mode === 'db') txt = 'Kayıtlar Claude’da saklanıyor: sayfayı açtığın her cihazda aynı. Son yedek: ' + last + '.';
    else if (SYNC.mode === 'connecting') txt = 'Claude’daki kayıtlara bağlanılıyor…';
    else txt = 'Kayıtlar yalnızca bu tarayıcıda. Son yedek: ' + last + '.';
    if (SYNC.note) txt = SYNC.note + ' ' + txt;
    const bk = $('#bk-last'); if (bk) bk.textContent = txt;
    const w = $('#j-warn');
    if (w) w.innerHTML = (SYNC.mode !== 'db' && n && old)
      ? `<div class="warn-box"><span>${esc(txt)} Tarayıcı verisi silinirse kayıtlar kaybolur.</span><button class="btn" type="button" data-bk="export">Yedeği indir</button></div>`
      : `<p class="muted">${esc(txt)}</p>`;
  }
  function renderDataViews() { renderJournal(); renderEvents(); renderPartners(); renderSyncNote(); }

  // ------------------------------------------------------------ öngörü günlüğü
  const ST = { acik: 'açık', tuttu: 'tuttu', kismen: 'kısmen', tutmadi: 'tutmadı' };
  const TECH_OF = { transit: 'Transit', fast: 'Transit', ingress: 'Transit', station: 'Transit', eclipse: 'Tutulma', prog: 'Progresyon', sa: 'Güneş arkı', zr: 'Salınım', prof: 'Profeksiyon', firdar: 'Firdar', lunation: 'Ay döngüsü', ap: 'Yaş noktası', psr: 'Güneş dönüşü' };
  const plain = html => String(html).replace(/<span class="asp[^"]*" title="([^"]+)">[^<]*<\/span>/g, (m, t) => t.toLocaleLowerCase('tr-TR')).replace(/<span class="gl">[^<]*<\/span>\s*/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8239;/g, ' ').replace(/\s+/g, ' ').trim();
  function jWindow(e) {
    const w = e.win || (e.wins || []).find(x => e.ut >= x[0] - 1e-3 && e.ut <= x[1] + 1e-3);
    if (w) return [w[0], w[1]];
    if (e.end && ['zr', 'firdar', 'profYear'].includes(e.tech)) return [e.ut, Math.min(e.end, e.ut + 90)];
    if (e.tech === 'eclipse') return [e.ut - 7, e.ut + 30];
    if (e.tech === 'ap') return [e.ut - 60, e.ut + 60];
    return [e.ut - 14, e.ut + 14];
  }
  function jaddBtn(e, title, g) {
    const [a, b] = jWindow(e);
    const p = { t: plain(title), tech: TECH_OF[g] || 'Birleşik okuma', w0: isoDay(a), w1: isoDay(b) };
    return `<button type="button" class="mini j-add" data-jadd="${esc(JSON.stringify(p))}" title="Bu tetikleyiciyi öngörü olarak kaydet">günlüğe ekle</button>`;
  }
  function prefillJournal(p) {
    $('#jform').reset();
    $('#j-title').value = p.t || '';
    for (const i of $$('#j-techs input')) i.checked = i.value === p.tech;
    $('#j-w0').value = p.w0 || ''; $('#j-w1').value = p.w1 || '';
    $('#j-err').textContent = 'Pencereyi gerekirse daralt ve neyin “tuttu” sayılacağını yaz.';
    setTimeout(() => { const f = $('#jform'); if (f) { f.scrollIntoView({ block: 'start' }); $('#j-crit').focus(); } }, 60);
  }
  function jCard(j) {
    const locked = L.isLocked(j);
    const rows = [
      ['Pencere', `${fdI(j.w0)} – ${fdI(j.w1)} <span class="muted">(${daysBetween(j.w0, j.w1)} gün)</span>${j.core0 && j.core1 ? ` · çekirdek ${fdI(j.core0)} – ${fdI(j.core1)}` : ''}`],
      ['Teknik', esc((j.techs || []).join(', ') || 'belirtilmemiş')],
      ['Tuttu sayılır', esc(j.criterion)],
      j.partial ? ['Kısmen', esc(j.partial)] : null,
      j.excluded ? ['Dışarıda', esc(j.excluded)] : null,
      j.status !== 'acik' ? ['Sonuç', `${esc(j.outcome || '')}${j.resolved ? ` <span class="muted">(${fdI(j.resolved)})</span>` : ''}`] : null,
      j.note ? ['Not', `<i>${esc(j.note)}</i>`] : null
    ].filter(Boolean);
    return `<article class="jcard" data-id="${esc(j.id)}"><h4><span class="st st-${esc(j.status)}">${ST[j.status] || esc(j.status)}</span>${j.retro ? '<span class="st st-retro">geriye dönük</span>' : ''}<span>${esc(j.title)}</span><span class="lock">${locked ? 'kilitli' : 'bir gün içinde düzeltilebilir'} · ${F.d.format(new Date(j.created))}</span></h4>` +
      rows.map(([k, v]) => `<div class="row"><span class="sc">${k}</span><span>${v}</span></div>`).join('') +
      `<details><summary class="mini">${j.status === 'acik' ? 'Sonucu işaretle' : 'Sonucu düzelt'}${locked ? '' : ' ya da sil'}</summary><div class="jres">` +
      `<label>Durum<select data-f="status">${Object.entries(ST).map(([k, v]) => `<option value="${k}"${k === j.status ? ' selected' : ''}>${v}</option>`).join('')}</select></label>` +
      `<label>Sonuç tarihi<input type="date" data-f="resolved" value="${esc(j.resolved || '')}"></label>` +
      `<label style="flex:1;min-width:200px">Ne oldu<input type="text" data-f="outcome" value="${esc(j.outcome || '')}"></label>` +
      `<button type="button" class="btn" data-jact="save">Kaydet</button>${locked ? '' : '<button type="button" class="btn" data-jact="del">Sil</button>'}</div></details></article>`;
  }
  function renderJournal() {
    const host = $('#j-list'); if (!host) return;
    const open = DATA.journal.filter(j => j.status === 'acik').sort((a, b) => a.w1 < b.w1 ? -1 : 1);
    const done = DATA.journal.filter(j => j.status !== 'acik').sort((a, b) => (b.resolved || b.w1) < (a.resolved || a.w1) ? -1 : 1);
    host.innerHTML = (open.length || done.length) ? open.concat(done).map(jCard).join('') : '<p class="muted">Henüz kayıt yok. Takvimdeki ya da tarih sorgusundaki bir tetikleyicinin altındaki “günlüğe ekle” bağlantısıyla ya da aşağıdaki formla başlayabilirsin.</p>';
    const rows = new Map();
    const add = (k, j) => {
      if (!rows.has(k)) rows.set(k, { n: 0, res: 0, hit: 0, part: 0, miss: 0, days: 0 });
      const r = rows.get(k); r.n++; r.days += daysBetween(j.w0, j.w1);
      if (j.status !== 'acik') { r.res++; if (j.status === 'tuttu') r.hit++; else if (j.status === 'kismen') r.part++; else r.miss++; }
    };
    const pros = DATA.journal.filter(j => !j.retro), retro = DATA.journal.length - pros.length;
    for (const j of pros) { add('Tümü', j); for (const t of (j.techs && j.techs.length ? j.techs : ['Belirtilmemiş'])) add(t, j); }
    let h = '';
    if (rows.size) {
      h = `<div class="tbl-wrap"><table><thead><tr><th>Teknik</th><th class="r">Kayıt</th><th class="r">Sonuçlanan</th><th class="r">Tuttu</th><th class="r">Kısmen</th><th class="r">Tutmadı</th><th class="r">İsabet</th><th class="r">Ort. pencere</th></tr></thead><tbody>`;
      for (const [k, r] of rows) h += `<tr${k === 'Tümü' ? ' class="cur"' : ''}><td>${esc(k)}</td><td class="r">${r.n}</td><td class="r">${r.res}</td><td class="r">${r.hit}</td><td class="r">${r.part}</td><td class="r">${r.miss}</td><td class="r">${r.res ? pct((r.hit + 0.5 * r.part) / r.res) : '–'}</td><td class="r">${Math.round(r.days / r.n)} gün</td></tr>`;
      h += '</tbody></table></div>';
    } else h = '<p class="muted">İstatistik için önceden kaydedilmiş ve sonuçlanmış öngörü gerekiyor.</p>';
    h += `<p class="meta" style="margin-top:8px">İsabet = (tuttu + yarım × kısmen) / sonuçlanan. Geniş pencereler kolay tutar: oranı ortalama pencere uzunluğuyla birlikte oku.${retro ? ` ${retro} geriye dönük kayıt hesaba katılmadı.` : ''} Anlamlı bir karşılaştırma için en az yirmi-otuz sonuçlanmış öngörü gerekir.</p>`;
    $('#j-stats').innerHTML = h;
  }
  function journalSubmit(ev) {
    ev.preventDefault();
    const v = id => $('#' + id).value.trim(), err = $('#j-err');
    const j = { id: L.uid(), created: new Date().toISOString(), title: v('j-title'), techs: $$('#j-techs input:checked').map(i => i.value), w0: v('j-w0'), w1: v('j-w1'), core0: v('j-c0'), core1: v('j-c1'), criterion: v('j-crit'), partial: v('j-part'), excluded: v('j-excl'), note: v('j-note'), retro: $('#j-retro').checked, status: 'acik', resolved: '', outcome: '' };
    if (!j.title || !j.w0 || !j.w1 || !j.criterion) { err.textContent = 'Başlık, pencere ve “tuttu” ölçütü gerekli.'; return; }
    if (j.w1 < j.w0) { err.textContent = 'Pencere sonu başından önce olamaz.'; return; }
    if ((j.core0 && !j.core1) || (!j.core0 && j.core1) || (j.core0 && (j.core0 < j.w0 || j.core1 > j.w1 || j.core1 < j.core0))) { err.textContent = 'Çekirdek pencere ana pencerenin içinde olmalı ve iki ucu da girilmeli.'; return; }
    if (!j.retro && j.w1 < todayISO()) { err.textContent = 'Pencere geçmişte kalıyor. Sonucu biliyorsan “geriye dönük kayıt” kutusunu işaretle.'; return; }
    DATA.journal.push(j); saveData(); renderJournal();
    ev.target.reset(); err.textContent = 'Kaydedildi. Bir gün sonra pencere ve ölçüt kilitlenir.';
  }
  function journalAction(ev) {
    const b = ev.target.closest('[data-jact]'); if (!b) return;
    const card = b.closest('.jcard'), j = DATA.journal.find(x => x.id === card.dataset.id); if (!j) return;
    if (b.dataset.jact === 'save') {
      j.status = $('[data-f=status]', card).value; j.resolved = $('[data-f=resolved]', card).value; j.outcome = $('[data-f=outcome]', card).value.trim();
      saveData(); renderJournal();
    } else if (b.dataset.jact === 'del') {
      if (L.isLocked(j)) return;
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Silmek için tekrar bas'; return; }
      DATA.journal = DATA.journal.filter(x => x.id !== j.id); saveData(); renderJournal();
    }
  }

  // ------------------------------------------------------------ olay arşivi, permütasyon testi, rektifikasyon
  const evDate = e => e.precision === 'ay' ? F.my.format(new Date(e.date + 'T12:00:00')) : fdI(e.date) + (e.precision === 'hafta' ? ' ±3 gün' : '');
  function renderEvents() {
    const host = $('#ev-list'); if (!host) return;
    const list = DATA.events.slice().sort((a, b) => a.date < b.date ? -1 : 1);
    host.innerHTML = list.length ? `<table><thead><tr><th>Tarih</th><th>Olay</th><th>Alan</th><th>Yön</th><th></th></tr></thead><tbody>${list.map(e => `<tr data-id="${esc(e.id)}"><td class="d">${evDate(e)}</td><td>${esc(e.title)}</td><td class="muted">${esc(L.CATS[e.cat] || e.cat || '')}</td><td class="muted">${({ '+': 'olumlu', '-': 'olumsuz', '±': 'karışık' })[e.valence] || esc(e.valence || '')}</td><td><button type="button" class="mini" data-evdel>sil</button></td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">Henüz olay yok. Tarihi kesin bilinen dönüm noktalarını ekle: iş değişikliği, taşınma, mezuniyet, evlilik, ayrılık, önemli bir kayıp ya da kazanç.</p>';
    TEST_DIRTY = true;
  }
  function eventSubmit(ev) {
    ev.preventDefault();
    const e = { id: L.uid(), date: $('#ev-date').value, precision: $('#ev-prec').value, title: $('#ev-title').value.trim(), cat: $('#ev-cat').value, valence: $('#ev-val').value, note: '' };
    if (!e.date || !e.title) { $('#ev-err').textContent = 'Tarih ve olay gerekli.'; return; }
    DATA.events.push(e); saveData(); renderEvents(); ev.target.reset(); $('#ev-err').textContent = 'Eklendi.';
  }
  function eventAction(ev) {
    const b = ev.target.closest('[data-evdel]'); if (!b) return;
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'emin misin? tekrar bas'; return; }
    const id = b.closest('tr').dataset.id; DATA.events = DATA.events.filter(x => x.id !== id); saveData(); renderEvents();
  }
  let SERIES = null, TEST_DIRTY = true, BUSY = false;
  function fmtStat(r, v) { return r.kind === 'dist' ? `${Math.round(v)} gün` : r.kind === 'cover' ? pct(v) : `${Math.round(v * 100)}. yüzdelik`; }
  async function runTest() {
    if (BUSY) return;
    const msg = $('#t-msg'), out = $('#t-out'), btn = $('#t-run');
    if (DATA.events.length < 3) { msg.textContent = 'En az üç olay gerekli.'; return; }
    BUSY = true; btn.disabled = true;
    try {
      const W = DATA.events.map(L.eventWindow);
      const S0 = Math.floor(Math.min(...W.map(w => w.u0)) - 730), S1 = Math.ceil(Math.max(NOW, ...W.map(w => w.u1)));
      const sig = chartSig() + '|' + S0 + '|' + S1;
      if (!SERIES || SERIES.sig !== sig) SERIES = Object.assign(await L.buildSeries(N, S0, S1, m => { msg.textContent = m + '…'; }), { sig });
      msg.textContent = 'Rastgele tarih kümeleri karşılaştırılıyor…';
      await new Promise(r => setTimeout(r, 0));
      const r = L.runTests(SERIES, DATA.events, 2000, DATA.events.map(e => e.date).join(','));
      const sig5 = r.results.filter(x => x.padj < 0.05), raw = r.results.filter(x => x.p < 0.05 && x.padj >= 0.05);
      let h = `<p class="verdict" style="margin:8px 0 10px">${r.wins.length} olay, ${r.m} teknik, her biri 2000 rastgele tarih kümesiyle. ${sig5.length ? `Bonferroni düzeltmesinden sonra şanstan ayrışan: ${sig5.map(x => esc(x.label)).join('; ')}.` : 'Bonferroni düzeltmesinden sonra hiçbir teknik şanstan ayrışmadı.'}${raw.length ? ` Düzeltme öncesi p < 0,05 olup düzeltmede kaybolan: ${raw.map(x => esc(x.label)).join('; ')}.` : ''}</p>`;
      h += `<div class="tbl-wrap"><table><thead><tr><th>Teknik</th><th class="r">Olaylarda</th><th class="r">Rastgele</th><th class="r">p</th><th class="r">Düzeltilmiş</th></tr></thead><tbody>`;
      for (const x of r.results) {
        const better = x.kind === 'dist' ? x.obs < x.exp : x.obs > x.exp;
        h += `<tr><td>${esc(x.label)}<br><span class="muted" style="font-size:14px">${x.kind === 'dist' ? 'en yakın tarihe ortalama uzaklık' : x.kind === 'cover' ? 'olayların bu dönemlere düşme oranı' : 'olay günlerinin yoğunluk sırası'} · ${better ? 'şanstan iyi yönde' : 'şanstan kötü yönde'}</span></td><td class="r">${fmtStat(x, x.obs)}</td><td class="r">${fmtStat(x, x.exp)}</td><td class="r"><span class="pv${x.p < 0.05 ? ' sig' : ''}">${n1(x.p, 3)}</span></td><td class="r"><span class="pv${x.padj < 0.05 ? ' sig' : ''}">${n1(x.padj, 2)}</span></td></tr>`;
      }
      h += '</tbody></table></div>';
      const evs = r.wins.map(w => w.e), keys = ['prof', 'zrS', 'zrF', 'firdar', 'transit', 'eclipse', 'prog', 'sa', 'ap'], heads = ['Prof.', 'ZR Ruh', 'ZR Talih', 'Firdar', 'Transit', 'Tutulma', 'Prog.', 'G. arkı', 'Yaş n.'];
      const byKey = Object.fromEntries(r.results.map(x => [x.key, x]));
      h += `<details style="margin-top:12px"><summary class="mini">Olay olay değerler</summary><div class="tbl-wrap" style="margin-top:8px"><table><thead><tr><th>Olay</th>${heads.map(t => `<th class="r">${t}</th>`).join('')}</tr></thead><tbody>${evs.map((e, i) => `<tr><td>${evDate(e)}<br><span class="muted" style="font-size:14px">${esc(e.title)}</span></td>${keys.map(k => { const x = byKey[k], v = x.per[i]; return `<td class="r">${x.kind === 'dist' ? Math.round(v) + ' g' : x.kind === 'cover' ? pct(v) : Math.round(v * 100)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><p class="meta" style="margin-top:6px">Gün sütunları olayın belirsizlik penceresinden o tekniğin en yakın tam tarihine uzaklıktır; Transit sütunu o günün yoğunluğunun 0–100 arası sırasıdır.</p></details>`;
      h += `<p class="note" style="margin-top:12px">Bu test küçük örneklemle çalışır: dokuz olayla gerçek ama küçük bir etkiyi yakalamak neredeyse imkânsızdır. Olaylar da geriye bakılarak seçildiği için bağımsız sayılmaz. Değeri, olay arşivi büyüdükçe ve öngörü günlüğüyle birlikte okunduğunda artar.</p>`;
      if (r.skipped.length) h += `<p class="muted">${r.skipped.length} olay hesap aralığı dışında kaldı.</p>`;
      out.innerHTML = h; msg.textContent = ''; $('#t-block').hidden = false; $('#t-block').scrollIntoView({ block: 'start' });
    } catch (e) { console.error(e); msg.textContent = 'Test çalışırken hata: ' + e.message; }
    finally { BUSY = false; btn.disabled = false; }
  }
  const SENS_NAMES = { 'Yükselen burcu': 'Yükselen burcu', 'MC burcu': 'MC burcu', 'Ay burcu': 'Ay burcu', 'Talih Noktası burcu': 'Talih Noktası burcu (Talih salınımı)', 'Ruh Noktası burcu': 'Ruh Noktası burcu (Ruh salınımı)', 'Sekt': 'Gündüz-gece haritası (sekt, firdar sırası)' };
  function birthClock(min) {
    const [hh, mm] = S.time.split(':').map(Number), t = ((hh * 60 + mm + min) % 1440 + 1440) % 1440;
    return `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`;
  }
  function renderSens() {
    const host = $('#rx-sens'); if (!host) return;
    const sv = L.sensitivity(N, 60);
    const val = (k, v) => /burcu/.test(k) ? C.SIGNS[v] : k === 'Sekt' ? (v ? 'gündüz' : 'gece') : v + '. ev';
    host.innerHTML = `<p class="meta">Kayıtlı doğum saati ${esc(S.time.replace(':', '.'))}.</p>` + (sv.length ? `<table><thead><tr><th>Değişen</th><th>Ne zaman</th><th>Kayıtlı → yeni</th></tr></thead><tbody>${sv.map(x => `<tr><td>${SENS_NAMES[x.key] || (NM(x.key) + ' evi')}</td><td class="d">${x.min} dk ${x.dir < 0 ? 'önce' : 'sonra'} (${birthClock(x.dir * x.min)})</td><td>${val(x.key, x.from)} → ${val(x.key, x.to)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">±60 dakika içinde hiçbir burç, ev ya da sekt değişmiyor.</p>') +
      `<p class="meta" style="margin-top:6px">Yükselen burcu değişirse profeksiyon evleri ve burç evleri de kayar; Talih ve Ruh noktalarının burcu değişirse zodyakal salınım dönemleri baştan değişir.</p>`;
  }
  function rectChart(r, W) {
    W = Math.max(320, Math.min(900, Math.round(W || 640)));
    const H = Math.round(Math.max(220, Math.min(300, W * 0.36))), l = 40, rr = 30, t = 18, b = 54, step = W < 520 ? 30 : 20;
    const xs = o => l + (o - r.offs[0]) / (r.offs[r.offs.length - 1] - r.offs[0]) * (W - l - rr);
    const ymax = Math.max(r.bestScore, r.nullHi) * 1.15, ys = v => t + (1 - v / ymax) * (H - t - b);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="chart-svg" role="img" aria-label="Saat adaylarının puanı">`;
    for (const v of [0, ymax / 2, ymax]) s += `<line x1="${l}" x2="${W - rr}" y1="${ys(v).toFixed(1)}" y2="${ys(v).toFixed(1)}" class="c-grid"/><text x="${l - 6}" y="${(ys(v) + 4).toFixed(1)}" class="c-lab e">${n1(v, 1)}</text>`;
    s += `<rect x="${l}" width="${W - l - rr}" y="${ys(r.nullHi).toFixed(1)}" height="${(ys(r.nullMedian) - ys(r.nullHi)).toFixed(1)}" class="c-band"><title>Rastgele tarihlerle bulunan en yüksek puanların ortancası ile %95’lik sınırı arası</title></rect>`;
    s += `<text x="${W - rr - 4}" y="${(ys(r.nullHi) - 5).toFixed(1)}" class="c-lab e">gri bant: rastgele tarihlerin tepeleri</text>`;
    for (let i = 0; i < r.offs.length; i++) {
      const o = r.offs[i];
      if (o % step === 0) {
        const a = r.ascs[i], sg = C.signOf(a);
        s += `<line x1="${xs(o).toFixed(1)}" x2="${xs(o).toFixed(1)}" y1="${t}" y2="${H - b}" class="c-grid"/><text x="${xs(o).toFixed(1)}" y="${H - b + 17}" class="c-lab m">${birthClock(o)}</text><text x="${xs(o).toFixed(1)}" y="${H - b + 33}" class="c-lab m">${C.SIGNS[sg].slice(0, 3)} ${Math.floor(a - sg * 30)}°</text>`;
      }
    }
    s += `<line x1="${xs(0).toFixed(1)}" x2="${xs(0).toFixed(1)}" y1="${t}" y2="${H - b}" class="c-zero"/>`;
    s += `<polyline class="c-line" points="${r.offs.map((o, i) => `${xs(o).toFixed(1)},${ys(r.total[i]).toFixed(1)}`).join(' ')}"/>`;
    const right = xs(r.best) > W * 0.7;
    s += `<circle cx="${xs(r.best).toFixed(1)}" cy="${ys(r.bestScore).toFixed(1)}" r="4.5" class="c-best"/><text x="${(xs(r.best) + (right ? -8 : 8)).toFixed(1)}" y="${(ys(r.bestScore) - 8).toFixed(1)}" class="c-lab r${right ? ' e' : ''}">en yüksek ${birthClock(r.best)}</text>`;
    s += `<line x1="${l}" x2="${W - rr}" y1="${H - b}" y2="${H - b}" class="c-axis"/><text x="${l}" y="${H - 3}" class="c-lab">Aday doğum saati ve o saatteki Yükselen · kırmızı kesikli çizgi kayıtlı saat</text>`;
    return s + '</svg>';
  }
  async function runRect() {
    if (BUSY) return;
    const msg = $('#rx-msg'), out = $('#rx-out'), btn = $('#rx-run');
    if (DATA.events.length < 3) { msg.textContent = 'En az üç olay gerekli.'; return; }
    BUSY = true; btn.disabled = true;
    try {
      const r = await L.rectify(N, DATA.events, { range: 60, step: 4, nullRuns: 200 }, m => { msg.textContent = m + '…'; });
      const bi = r.offs.indexOf(r.best), zi = r.offs.indexOf(0);
      const verdict = r.pMax < 0.05 ? 'tepe şanstan ayırt edilebiliyor; yine de tek başına kayıtlı saati değiştirmeye yetmez, başka kanıtla desteklenmeli.' : 'tepe, rastgele tarihlerle de sık çıkan bir yükseklikte: kayıtlı saati değiştirmek için gerekçe değil.';
      const ch = $('#rx-chart'); ch.innerHTML = rectChart(r, ch.clientWidth);
      let h = '';
      h += `<div class="prose" style="margin-top:10px"><p>En yüksek toplam puan ${r.best > 0 ? '+' : ''}${r.best} dakikada (${birthClock(r.best)}): ${n1(r.bestScore, 2)}. Kayıtlı saatte (${esc(S.time.replace(':', '.'))}) puan ${n1(r.zeroScore, 2)}. Aynı işlem rastgele tarihlerle ${r.nullRuns} kez yapıldığında en yüksek puanların ortancası ${n1(r.nullMedian, 2)}, %95’lik sınırı ${n1(r.nullHi, 2)} oldu. Gerçek olayların tepesi bu dağılımda p = ${n1(r.pMax, 2)}: ${verdict}</p></div>`;
      h += `<div class="tbl-wrap" style="margin-top:8px"><table><thead><tr><th>Bileşen</th><th class="r">Kayıtlı saat</th><th class="r">En yüksek saat</th></tr></thead><tbody>${L.RECT_PARTS.map(p => `<tr><td>${p.label}</td><td class="r">${n1(r.parts[p.key][zi], 2)}</td><td class="r">${n1(r.parts[p.key][bi], 2)}</td></tr>`).join('')}</tbody></table></div>`;
      h += `<p class="note" style="margin-top:10px">Rektifikasyon az olayla kolayca aşırı uyum yapar: 31 aday saat ve dört teknik varken herhangi bir olay kümesi bir yerde tepe üretir. Resmî kayıttaki saat güçlü bir kanıt olmadıkça değiştirilmemeli. Bu sınamanın değeri, olay arşivi büyüdükçe ve özellikle saati kesin bilinen olaylarla artar.</p>`;
      out.innerHTML = h; msg.textContent = '';
    } catch (e) { console.error(e); msg.textContent = 'Hesap sırasında hata: ' + e.message; }
    finally { BUSY = false; btn.disabled = false; }
  }
  function renderTestPanel() { if (!TEST_DIRTY) return; TEST_DIRTY = false; renderSens(); }

  // ------------------------------------------------------------ yaş noktası
  function lifeClock(n, ap) {
    const W = 560, cx = 280, cy = 280, R0 = 262, R1 = 230, R2 = 196, R3 = 120;
    const asc = n.houses.asc, ang = lon => Math.PI + (lon - asc) * Math.PI / 180;
    const P = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
    const f = v => v.toFixed(1);
    const line = (l, r1, r2, cls) => { const [a, b] = P(l, r1), [x, y] = P(l, r2); return `<line x1="${f(a)}" y1="${f(b)}" x2="${f(x)}" y2="${f(y)}" class="${cls}"/>`; };
    const K = C.kochOf(n).cusps;
    let s = `<svg viewBox="0 0 ${W} ${W}" class="ap-clock" role="img" aria-label="Huber hayat saati">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R0}" class="w-bg"/><circle cx="${cx}" cy="${cy}" r="${R0}" class="w-line"/><circle cx="${cx}" cy="${cy}" r="${R1}" class="w-line"/><circle cx="${cx}" cy="${cy}" r="${R3}" class="w-line hair"/>`;
    for (let i = 0; i < 12; i++) { s += line(i * 30, R0, R1, 'w-sep'); const [gx, gy] = P(i * 30 + 15, (R0 + R1) / 2); s += `<text x="${f(gx)}" y="${f(gy)}" class="w-sg">${C.SIGN_GLYPH[i]}</text>`; }
    for (let h = 1; h <= 12; h++) {
      const ax = [1, 4, 7, 10].includes(h);
      s += line(K[h], R1, R3, ax ? 'w-axis' : 'w-cusp');
      const [x, y] = P(K[h] + 2.4, R1 - 13); s += `<text x="${f(x)}" y="${f(y)}" class="ap-age">${(h - 1) * 6}</text>`;
      const span = C.norm(K[h === 12 ? 1 : h + 1] - K[h]);
      const [lx, ly] = P(K[h] + C.GOLD * span, R1 - 4); s += `<circle cx="${f(lx)}" cy="${f(ly)}" r="2.2" class="ap-lp"/>`;
      const [hx, hy] = P(K[h] + span / 2, R3 + 14); s += `<text x="${f(hx)}" y="${f(hy)}" class="w-hn">${h}</text>`;
    }
    const keys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].filter(k => n.pts[k]);
    for (const it of spread(keys.map(k => ({ k, lon: n.pts[k].lon })), 7.5)) {
      s += line(n.pts[it.k].lon, R1 - 22, R1 - 27, 'w-lead');
      const [x, y] = P(it.d, (R2 + R3) / 2 + 22); s += `<text x="${f(x)}" y="${f(y)}" class="w-pl"><title>${NM(it.k)}</title>${C.GLYPH[it.k]}</text>`;
    }
    if (ap) {
      const [x, y] = P(ap.lon, R1); s += `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" class="ap-hand"/><circle cx="${f(x)}" cy="${f(y)}" r="5" class="ap-dot"/>`;
      s += `<text x="${cx}" y="${cy - 8}" class="w-hn" style="font-size:20px;fill:var(--rubric)">${Math.floor(ap.age)} yaş</text><text x="${cx}" y="${cy + 14}" class="w-hn">${ap.house}. ev</text>`;
    }
    return s + '</svg>';
  }
  function apTitle(e) {
    if (e.type === 'cusp') return `Yaş noktası ${e.house}. eve girer`;
    if (e.type === 'lp') return `Yaş noktası ${e.house}. evin düşük noktasında`;
    if (e.type === 'bp') return `Yaş noktası ${e.house}. evin denge noktasında`;
    if (e.type === 'sign') return `Yaş noktası ${SG(e.sign)} ${C.SIGNS[e.sign]} burcuna geçer`;
    return e.asp === 'conj' ? `Yaş noktası haritandaki ${G(e.target)}${NM(e.target)} ile kavuşum` : `Yaş noktası ${Y.AP_ASP_NAME[e.asp]} haritandaki ${G(e.target)}${NM(e.target)}`;
  }
  let AP_AGE = null;
  function apMarker() {
    const ap0 = C.agePoint(N, NOW); if (!ap0) return;
    const now = AP_AGE == null;
    const ap = now ? ap0 : C.agePoint(N, N.ut + AP_AGE * C.TROPICAL_YEAR); if (!ap) return;
    $('#ap-kick').textContent = now ? 'Şu an' : 'İşaretçide';
    $('#ap-pt').value = String(Math.round((now ? ap0.age : AP_AGE) * 4) / 4);
    $('#ap-ptv').textContent = `${n1(ap.age, 1)} yaş · ${ap.house}. ev${now ? ' (bugün)' : ''}`;
    $('#ap-today').hidden = now;
    $('#ap-h').innerHTML = `${ap.house}. ev · ${SG(ap.sign)} ${C.SIGNS[ap.sign]} ${dms(ap.lon).t} · ${n1(ap.age, 1)} yaş`;
    $('#ap-now').innerHTML = Y.apNow(N, ap).map(t => `<p>${t}</p>`).join('') + `<p class="meta">Nokta bu evde yılda ${n1(ap.speed, 1)}° ilerliyor. Denge noktası ${fdl(ap.bpUt)}, düşük nokta ${fdl(ap.lpUt)}, sonraki ev başlangıcı ${fdl(ap.end)}.${ap.hsys !== 'K' ? ' Koch evleri bu enlemde kurulamadığı için Porphyry kullanıldı.' : ''}</p>`;
    $('#ap-clock').innerHTML = lifeClock(N, ap);
    $$('#ap-tbl tbody tr').forEach((tr, i) => tr.classList.toggle('ap-cur', i + 1 === ap.house));
  }
  function renderHuber() {
    const ap = C.agePoint(N, NOW); if (!ap) return;
    $('#ap-h').innerHTML = `${ap.house}. ev · ${SG(ap.sign)} ${C.SIGNS[ap.sign]} ${dms(ap.lon).t} · ${n1(ap.age, 1)} yaş`;
    $('#ap-now').innerHTML = Y.apNow(N, ap).map(t => `<p>${t}</p>`).join('') + `<p class="meta">Nokta bu evde yılda ${n1(ap.speed, 1)}° ilerliyor. Denge noktası ${fdl(ap.bpUt)}, düşük nokta ${fdl(ap.lpUt)}, sonraki ev başlangıcı ${fdl(ap.end)}.${ap.hsys !== 'K' ? ' Koch evleri bu enlemde kurulamadığı için Porphyry kullanıldı.' : ''}</p>`;
    const evs = C.apEvents(N, NOW - 3 * 365.25, NOW + 6 * 365.25);
    $('#ap-ev').innerHTML = evs.map(e => {
      const p = e.w >= 3 ? 3 : e.w >= 2 ? 2 : 1, t = apTitle(e);
      return `<article class="entry pr-${p}${e.ut < NOW - 1 ? ' past' : ''}"><header class="entry-h"><span class="entry-t">${t}</span><span class="leader" aria-hidden="true"></span><time>${fdl(e.ut)}</time></header><p class="entry-p">${Y.apEventText(N, e)}</p><p class="entry-n"><span class="sc">Yaş noktası</span><span>${n1((e.ut - N.ut) / C.TROPICAL_YEAR, 1)} yaş</span>${e.ut >= NOW - 1 ? jaddBtn(e, t, 'ap') : ''}</p></article>`;
    }).join('');
    $('#ap-clock').innerHTML = lifeClock(N, ap);
    let h = `<table><thead><tr><th>Ev</th><th>Yaş</th><th>Dönem</th><th>Başlangıç</th><th>Düşük nokta</th></tr></thead><tbody>`;
    const cyc = Math.floor(ap.age / 72);
    for (let i = 1; i <= 12; i++) {
      const a = C.agePoint(N, N.ut + ((cyc * 72) + (i - 1) * 6 + 0.01) * C.TROPICAL_YEAR);
      h += `<tr${i === ap.house ? ' class="ap-cur"' : ''}><td>${i}. <span class="muted">${Y.HUBER[i].t}</span></td><td class="d">${(cyc * 72) + (i - 1) * 6}–${(cyc * 72) + i * 6}</td><td class="d">${D(a.start).getFullYear()}–${D(a.end).getFullYear()}</td><td>${posL(a.c0)}</td><td class="d">${fd(a.lpUt)}</td></tr>`;
    }
    $('#ap-tbl').innerHTML = h + '</tbody></table>';
    apMarker();
  }

  // ------------------------------------------------------------ sinastri ve kompozit
  let SYN_SEL = null;
  const PN = k => k === 'ASC' ? 'Yükselen' : SH(k);
  // Sinastri: iki kişi de forma girilir, hiçbir şey kaydedilmez. Yalnızca kendi haritan kayıtlıdır; "Kendimi koy" onu forma doldurur.
  function renderPartners() {}
  const SYN_FIELDS = { a: ['a-name', 'a-date', 'a-time', 'a-tz', 'a-place', 'a-lat', 'a-lon', 'a-notime'], b: ['p-name', 'p-date', 'p-time', 'p-tz', 'p-place', 'p-lat', 'p-lon', 'p-notime'] };
  function synFillSelf(pre) {
    if (!HAS) return false;
    const f = SYN_FIELDS[pre];
    $('#' + f[0]).value = S.name || ''; $('#' + f[1]).value = S.date || ''; $('#' + f[2]).value = S.noTime === '1' ? '12:00' : (S.time || '12:00');
    $('#' + f[3]).value = String(S.tz || '3'); $('#' + f[4]).value = S.place || ''; $('#' + f[5]).value = S.lat || ''; $('#' + f[6]).value = S.lon || ''; $('#' + f[7]).checked = S.noTime === '1';
    return true;
  }
  function synRead(pre, label, dflt) {
    const f = SYN_FIELDS[pre], v = id => $('#' + id).value.trim();
    const p = { name: v(f[0]) || dflt, date: v(f[1]), time: v(f[2]) || '12:00', tz: v(f[3]) || '3', place: v(f[4]), lat: v(f[5]), lon: v(f[6]), notime: $('#' + f[7]).checked };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) return { err: `${label}: doğum tarihini gir.` };
    const la = parseCoord(p.lat, true), lo = parseCoord(p.lon, false), tz = parseFloat(String(p.tz).replace(',', '.'));
    if (!(Math.abs(la) <= 90) || !(Math.abs(lo) <= 180)) return { err: `${label}: doğum yerini listeden seç ya da enlem ve boylamı gir (ör. 41°01′K, 28°58′D).` };
    if (!Number.isFinite(tz) || Math.abs(tz) > 14) return { err: `${label}: UTC farkını kontrol et.` };
    p.tz = String(tz); p.la = la; p.lo = lo;
    return { p };
  }
  function partnerSubmit(ev) {
    ev.preventDefault();
    const err = $('#p-err'), ra = synRead('a', 'Birinci kişi', 'Sen'), rb = synRead('b', 'İkinci kişi', 'Karşındaki kişi');
    if (ra.err || rb.err) { err.textContent = ra.err || rb.err; return; }
    err.textContent = ''; showSyn(ra.p, rb.p);
  }
  function synPlaces() {
    if (!P) return;
    const dl = document.createElement('datalist'); dl.id = 'syn-places'; document.body.appendChild(dl);
    for (const [pre, ids] of [['a', SYN_FIELDS.a], ['b', SYN_FIELDS.b]]) {
      const el = $('#' + ids[4]); if (!el) continue; el.setAttribute('list', 'syn-places'); el.setAttribute('autocomplete', 'off');
      const fill = () => {
        dl.innerHTML = P.suggest(el.value, 8).map(c => `<option value="${esc(c.name)}"></option>`).join('');
        const c = P.find(el.value); if (!c) return;
        $('#' + ids[5]).value = fmtCoord(c.lat, true); $('#' + ids[6]).value = fmtCoord(c.lon, false);
        const g = P.tzHours(c.zone, $('#' + ids[1]).value, $('#' + ids[7]).checked ? '12:00' : $('#' + ids[2]).value || '12:00');
        if (g != null) $('#' + ids[3]).value = String(g); else if (c.tr) { const t = trTz($('#' + ids[1]).value); if (t) $('#' + ids[3]).value = String(t); }
      };
      el.addEventListener('input', fill); el.addEventListener('change', fill);
      for (const k of [1, 2]) $('#' + ids[k]).addEventListener('change', fill);
    }
    $('#syn-self-a').addEventListener('click', () => { if (!synFillSelf('a')) $('#p-err').textContent = 'Önce Bilgilerim’e kendi doğum bilgini gir.'; else $('#p-err').textContent = ''; });
    $('#syn-self-b').addEventListener('click', () => { if (!synFillSelf('b')) $('#p-err').textContent = 'Önce Bilgilerim’e kendi doğum bilgini gir.'; else $('#p-err').textContent = ''; });
  }
  function showSyn(pa, p) {
    const mk = q => C.chart({ ut: birthUt({ date: q.date, time: q.notime ? '12:00' : q.time, tz: q.tz }), lat: q.la, lon: q.lo, hsys: S.hsys || 'P' });
    const A = mk(pa), B = mk(p);
    const sy = C.synastry(A, B, { aNoTime: pa.notime, bNoTime: p.notime }), co = (p.notime || pa.notime) ? null : C.composite(A, B, S.hsys || 'P');
    const who = esc(p.name), whoA = esc(pa.name);
    const mkSplit = (kick, h3, heads, items, rkick, rh3) => {
      const rows = items.map((it, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git">${it.row.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
      return `<div class="lun-split"><div class="block lun-l"><span class="kicker">${kick}</span><h3>${h3}</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr>${heads.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></div><div class="block lun-r"><span class="kicker">${rkick}</span><h3>${rh3}</h3><div class="zq-deck">${items.map(it => it.card).join('')}</div></div></div>`;
    };
    const aspItems = sy.aspects.slice(0, 12).map((x, i) => {
      const l = Y.synLine(x), t = `${G(x.a)}${PN(x.a)} ${aspG(x.asp)} ${G(x.b)}${PN(x.b)}`;
      return { row: [t, `${AN_TR[x.asp] || aspN(x.asp)} <span class="muted">${n1(x.dev)}°</span>`], card: zqCard('syn', 'a' + i, t, `${esc(l.head)} · orb ${n1(x.dev)}°`, l.text) };
    });
    const ovKeys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'], ovItems = [];
    if (!p.notime) for (const k of ovKeys) { const h = sy.aInB[k]; ovItems.push({ row: [`${whoA} · ${G(k)}${NM(k)}`, `${who}: ${h}. ev`], card: zqCard('syn', 'o' + k, `${whoA} · ${G(k)}${NM(k)}`, `${who} haritasında ${h}. ev`, Y.overlayText(k, h, 'me')) }); }
    if (!pa.notime) for (const k of ovKeys.filter(k => !(p.notime && k === 'Moon'))) { const h = sy.bInA[k]; ovItems.push({ row: [`${who} · ${G(k)}${NM(k)}`, `${whoA}: ${h}. ev`], card: zqCard('syn', 'p' + k, `${who} · ${G(k)}${NM(k)}`, `${whoA} haritasında ${h}. ev`, Y.overlayText(k, h, 'other')) }); }
    const synAsp = aspItems.length ? mkSplit('Sinastri', 'Öne çıkan açılar', ['Çift', 'Açı'], aspItems, 'Okuma', 'Açıların okuması') : '<p class="muted">Orb içinde açı yok.</p>';
    const synOv = ovItems.length ? mkSplit('Ev yerleşimleri', 'Gezegenler karşı haritanın evlerinde', ['Gezegen', 'Ev'], ovItems, 'Okuma', 'Ev yerleşimlerinin okuması') : '<p class="muted">Doğum saati bilinmediği için ev yerleşimleri hesaplanamıyor.</p>';
    const dv = co ? C.davison(A, B, S.hsys || 'P') : null;
    const compBlock = co ? `<div class="syn-two"><div class="syn-c dk-nolist"><span class="kicker">Kompozit</span><h3>İlişkinin kendi haritası</h3><figure class="plate"><div>${wheel(co, null, 'Kompozit harita')}</div><figcaption>Kompozit harita: iki haritanın orta noktaları; evler iki MC’nin orta noktasından ve ortalama enlemden.</figcaption></figure><div class="prose">${Y.compositeText(co).map(t => `<p>${t}</p>`).join('')}</div></div>` +
      `<div class="syn-c dk-nolist"><span class="kicker">Davison</span><h3>İlişkinin doğum anı</h3><figure class="plate"><div>${wheel(dv, null, 'Davison haritası')}</div><figcaption>Davison haritası: iki doğum anının ortası (${fdt(dv.ut)}) ve iki doğum yerinin orta noktası için kurulmuş gerçek bir harita; evler bu yer ve zamandan hesaplanır.</figcaption></figure><div class="prose">${Y.compositeText(dv).map(t => `<p>${t}</p>`).join('')}</div></div></div>` +
      `<p class="meta">Kompozit ile Davison aynı soruya iki yoldan bakar: kompozit noktaların matematiksel ortasıdır, Davison gerçekten var olan bir gökyüzüdür (gezegenler birbirine gerçek açılar yapar, geri hareket görünür). İkisi çoğu zaman benzer çıkar; ayrıştıklarında hangisinin sana daha çok şey söylediğine bakabilirsin.</p>` : '';
    $('#syn-out').innerHTML = `<div><span class="kicker">Karşılaştırma</span><h2 class="sec-h">${whoA} ve ${who}</h2><p class="deck">Metinler birinci kişinin gözünden yazılır: “senin” birinci kişiyi (${whoA}), “onun” ikinci kişiyi (${who}) anlatır. Ağırlık, iki gezegenin ilişki açısından önemi ve açının sıkılığıyla hesaplanır; dış gezegenlerin birbiriyle açıları nesil açısı olduğu için atlanır.</p>${(p.notime || pa.notime) ? '<p class="deck">Bir kişinin doğum saati bilinmediği için Ay birkaç derece oynayabilir; Yükselen, MC ve evler hesaba katılmadı, kompozit harita kurulmadı.</p>' : ''}</div>` +
      synAsp + synOv + (co ? `<div class="block syn-komp">${compBlock}</div>` : '');
    for (const sp of $$('#syn-out .lun-split')) lunWire(sp);
    $('#syn-out').scrollIntoView({ block: 'start' });
  }

  // ------------------------------------------------------------ gün seç
  function initElect() {
    const sel = $('#gs-p'); if (!sel || sel.options.length) return;
    sel.innerHTML = Object.entries(L.PURPOSES).map(([k, p]) => `<option value="${k}">${p.ad}</option>`).join('');
    $('#gs-start').value = todayISO();
    GS_DONE = false;
    for (const id of ['gs-start', 'gs-days']) $('#' + id).addEventListener('change', gsBase);
    gsBase();
  }
  // Arama yapılmadan önce de aynı ısı haritası tabanı: boş, nötr kutular
  let GS_DONE = false;
  function gsBase() {
    if (GS_DONE) return;
    const el = $('#gs-heat'); if (!el) return;
    const s = $('#gs-start').value || todayISO(), n = +$('#gs-days').value || 60, first = new Date(s + 'T12:00:00'), lead = (first.getDay() + 6) % 7;
    let h = '<div class="heat">' + ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(x => `<span class="hd">${x}</span>`).join('') + '<span class="c blank"></span>'.repeat(lead);
    for (let i = 0; i < n; i++) { const dt = new Date(first.getTime() + i * 864e5); h += `<span class="c" style="background:rgba(21,21,21,.04)" title="${F.dml.format(dt)}: henüz hesaplanmadı">${dt.getDate()}<small>·</small></span>`; }
    el.innerHTML = h + '</div><div class="legend-h"><span><i style="background:rgba(21,21,21,.75)"></i> uygun</span><span><i style="background:rgba(168,36,26,.7)"></i> kaçınılacak</span><span>çerçeveli: ilk yedi</span></div>';
  }
  async function runElect(ev) {
    ev.preventDefault();
    if (BUSY) return;
    const msg = $('#gs-msg'), o = srOpts(), [h0, h1] = $('#gs-hours').value.split('-').map(Number);
    const opt = { purpose: $('#gs-p').value, start: $('#gs-start').value || todayISO(), days: +$('#gs-days').value, lat: o.srLat, lon: o.srLon, tz: +$('#gs-tz').value, h0, h1, hsys: S.hsys };
    BUSY = true;
    try {
      const days = await L.electDays(N, opt, m => { msg.textContent = m + '…'; });
      msg.textContent = '';
      const pur = L.PURPOSES[opt.purpose];
      const best = days.slice().sort((a, b) => b.score - a.score).slice(0, 7), worst = days.slice().sort((a, b) => a.score - b.score).slice(0, 3);
      const topSet = new Set(best.map(d => d.date));
      const card = d => {
        const dt = new Date(d.date + 'T12:00:00');
        return `<article class="entry pr-${d.score >= 6 ? 3 : d.score >= 3 ? 2 : 1}"><header class="entry-h"><span class="entry-t">${F.dml.format(dt)}, ${F.wd.format(dt)} · saat ${String(d.hour).padStart(2, '0')}.00 civarı</span><span class="leader" aria-hidden="true"></span><time>${sgn(d.score, 1)}</time></header>` +
          `<div class="why">${d.plus.map(t => `<span class="p">${esc(t)}</span>`).join('')}${d.minus.map(t => `<span class="m">${esc(t)}</span>`).join('')}</div>` +
          `<p class="entry-n"><span>Ay ${C.SIGNS[d.moonSign]}, ${Y.phaseName(d.el).toLocaleLowerCase('tr-TR')}</span><span>seçim Yükseleni ${C.SIGNS[C.signOf(d.asc)]}</span></p></article>`;
      };
      $('#gs-h').textContent = `${pur.ad}: ${F.dml.format(new Date(opt.start + 'T12:00:00'))} sonrası ${opt.days} gün`;
      $('#gs-top').innerHTML = best.map(card).join('');
      $('#gs-bad').innerHTML = worst.map(card).join('');
      const mx = Math.max(1, ...days.map(d => Math.abs(d.score)));
      const first = new Date(days[0].date + 'T12:00:00'), lead = (first.getDay() + 6) % 7;
      let h = '<div class="heat">' + ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(x => `<span class="hd">${x}</span>`).join('') + '<span class="c blank"></span>'.repeat(lead);
      for (const d of days) {
        const a = Math.min(1, Math.abs(d.score) / mx), bg = d.score >= 0 ? `rgba(21,21,21,${(0.08 + 0.8 * a).toFixed(2)})` : `rgba(168,36,26,${(0.1 + 0.75 * a).toFixed(2)})`;
        const dt = new Date(d.date + 'T12:00:00');
        h += `<span class="c${topSet.has(d.date) ? ' top' : ''}" style="background:${bg};color:${a > 0.45 ? 'var(--paper)' : 'var(--ink)'}" title="${F.dml.format(dt)}: ${sgn(d.score, 1)}">${dt.getDate()}<small>${sgn(Math.round(d.score), 0)}</small></span>`;
      }
      h += '</div><div class="legend-h"><span><i style="background:rgba(21,21,21,.75)"></i> uygun</span><span><i style="background:rgba(168,36,26,.7)"></i> kaçınılacak</span><span>çerçeveli: ilk yedi</span></div>';
      $('#gs-heat').innerHTML = h; GS_DONE = true;
    } catch (e) { console.error(e); msg.textContent = 'Hesap sırasında hata: ' + e.message; }
    finally { BUSY = false; }
  }

  // ------------------------------------------------------------ bugün
  let BG_TEXT = '';
  function renderBugun() {
    if (!$('#bg-today')) return;
    const setH = (sel, v) => { const e = $(sel); if (e) e.innerHTML = v; };
    const nowD = new Date(), now = C.utFromDate(nowD);
    const d0 = new Date(nowD); d0.setHours(0, 0, 0, 0);
    const u0 = C.utFromDate(d0), u1 = u0 + 1;
    $('#bg-date').textContent = F.long.format(nowD) + ' · ' + String(nowD.getHours()).padStart(2, '0') + '.' + String(nowD.getMinutes()).padStart(2, '0');
    const ml = C.bodyLon('Moon', now), ms = C.signOf(ml), ph = C.moonPhaseAt(now), pn = Y.phaseName(ph.elong), mh = C.houseOf(ml, N.houses.cusps);
    const voc = C.vocPeriods(u0 - 3, u1).filter(v => v.end > u0 && v.start < u1);
    const cur = C.moonVOC(now);
    const vocTxt = cur.voc
      ? `Ay şu an boşlukta (son açı: ${cur.last ? `${Y.NAME[cur.last.body]} ile ${Y.AP_ASP_NAME[cur.last.asp]}, saat ${hmU(cur.last.ut)}` : 'bu burçta açı yok'}). Boşluk, Ay ${C.SIGNS[(cur.sign + 1) % 12]} burcuna geçince biter: saat ${hmU(cur.end)}. Gelenekte bu saatlerde yeni işe başlamak önerilmez.`
      : (voc.length ? `Boşlukta Ay: ${voc.map(v => `${D(v.start) < d0 ? 'dünden' : hmU(v.start)} – ${D(v.end).getDate() !== d0.getDate() ? 'yarın ' : ''}${hmU(v.end)}`).join(', ')}. Bu aralık dışında Ay açı yapıyor; başlangıçlar için daha uygun.` : 'Bugün Ay boşluğa girmiyor.');
    setH('#bg-moon-h', `${SG(ms)} ${C.SIGNS[ms]} ${dms(ml).t} · ${pn}`);
    setH('#bg-moon', `<p>Ay ${C.SIGNS[ms]} burcunda, haritanın ${mh}. evinde (${Y.HOUSE[mh].short}); ${pn.toLocaleLowerCase('tr-TR')}, aydınlık ${pct(ph.illum)}. ${C.SIGNS[ms]} burcundaki Ay günlük ruh hâline ${Y.SIGN[ms].light} bir ton verir.</p><p>${vocTxt}</p>`);
    const items = [];
    for (const c of L.moonContacts(N, u0, u1)) items.push({ ut: c.ut, e: { tech: 'transit', body: 'Moon', target: c.target, asp: c.asp, ut: c.ut, w: 3, nopass: true }, h: headTransit('Moon', c.target, c.asp), t: `Ay haritandaki ${Y.DAT[c.target]} ${c.asp === 'conj' ? 'kavuşur' : C.ASP[c.asp].name.toLocaleLowerCase('tr-TR') + ' açı yapar'}`, k: 'natal' });
    const sky = [];
    for (const v of C.vocPeriods(u0 - 3, u1)) for (const a of v.aspects) if (a.ut >= u0 && a.ut < u1 && !sky.some(x => Math.abs(x.ut - a.ut) < 1e-4)) sky.push(a);
    for (const a of sky) items.push({ ut: a.ut, p: esc(skyMoonHead(a.body, a.asp)) + '.', h: skyMoonHead(a.body, a.asp), t: `Gökyüzü: Ay ile ${Y.NAME[a.body]} ${Y.AP_ASP_NAME[a.asp]}`, k: 'sky' });
    if (cur.end >= u0 && cur.end < u1) items.push({ ut: cur.end, p: `Ay ${C.SIGNS[(cur.sign + 1) % 12]} burcuna geçince günün tonu ${Y.SIGN[(cur.sign + 1) % 12].light} bir yöne kayabilir.`, h: 'Günün havası değişiyor', t: `Ay ${C.SIGNS[(cur.sign + 1) % 12]} burcuna geçer`, k: 'sky' });
    if (EV) for (const e of EV) if (e.ut >= u0 && e.ut < u1 && !['profMonth'].includes(e.tech)) items.push({ ut: e.ut, e, h: plainHead(e), t: plain(describe(e).t), k: 'ev' });
    items.sort((a, b) => a.ut - b.ut);
    TODAY_ITEMS = items; TODAY_CTX = { ms, pn, mh, nowD };
    const bgE = (x, when, p) => x.e ? entry(x.e, { when, nopri: true, nopast: true, nojadd: true }) : `<article class="entry pr-2"><header class="entry-h"><span class="entry-t">${esc(x.h || x.t)}</span>${x.h ? `<span class="entry-tech">${esc(x.t)}</span>` : ''}<span class="leader" aria-hidden="true"></span><time>${when}</time></header>${p ? `<p class="entry-p">${p}</p>` : ''}</article>`;
    $('#bg-today').innerHTML = items.length ? items.map(x => bgE(x, hmU(x.ut), x.p)).join('') : '<p class="muted">Bugün kesinleşen temas yok.</p>';
    const sn = C.snapshot(N, now, srOpts());
    const slow = contactEvents(sn, ['transit']);
    // Manşet önceliği: yılın lordu ya da yavaş gezegen (Jüpiter ve ötesi) 2° içinde temas ediyorsa o; yoksa en sıkı temas.
    const SLOWB = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron'], yl = sn.profection && sn.profection.lord;
    const trAll = sn.transitAspects.filter(x => x.body !== 'Moon');
    const trPick = trAll.find(x => x.dev <= 2 && (SLOWB.includes(x.body) || x.body === yl || x.target === yl)) || trAll[0];
    TODAY_TR = [trPick].filter(Boolean).map(x => ({ prio: x.dev <= 2 && (SLOWB.includes(x.body) || x.body === yl || x.target === yl), dev: x.dev, ut: now, h: headGroup(trAll.filter(y => y.target === x.target)).text, t: `${Y.NAME[x.body]} haritandaki ${Y.DAT[x.target]} ${x.asp === 'conj' ? 'kavuşuyor' : C.ASP[x.asp].name.toLocaleLowerCase('tr-TR') + ' açı yapıyor'} · ${n1(x.dev)}° · ${x.applying ? 'yaklaşıyor' : 'uzaklaşıyor'}` }))[0] || null;
    { const sk = sn.transit, skEl = $('#bg-sky'), order = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']; if (skEl) skEl.innerHTML = order.filter(k => sk[k]).map(k => `<div><span>${G(k)}${NM(k)}${sk[k].retro ? '<span class="r">R</span>' : ''}</span><span class="h">${SG(sk[k].sign)} ${C.SIGNS[sk[k].sign]} ${Math.floor(sk[k].deg)}° · ${sk[k].house}. ev</span></div>`).join(''); }
    // Konuya göre birleştirme: tabloda her konu bir satır; kartlar konu konu, sıkıdan gevşeğe dizilir.
    const groups = new Map();
    for (const a of slow) { if (!groups.has(a.e.target)) groups.set(a.e.target, []); groups.get(a.e.target).push(a); }
    const grouped = [...groups.values()];
    $('#bg-slow').innerHTML = slow.length ? grouped.flatMap(g => g.map(a => entry(a.e, { when: a.when, nopri: true, nopast: true }))).join('') : '<p class="muted">Şu an orb içinde transit açı yok.</p>';
    tdSync('#bg-slow', '#bg-tbl', ['Orb ve durum', 'Konu', 'Teknik'], tdEntry);
    {
      const rows = $$('#bg-tbl tbody tr');
      let i = 0;
      for (const g of grouped) {
        const row = rows[i], h = headGroup(g.map(a => a.e));
        if (row) {
          row.cells[1].textContent = h.text;
          if (g.length > 1) row.cells[0].textContent += ` · ${g.length} açı`;
          if (h.tone) row.dataset.tone = h.tone; else row.removeAttribute('data-tone');
          row.dataset.n = g.length;
        }
        for (let j = 1; j < g.length; j++) if (rows[i + j]) rows[i + j].remove();
        i += g.length;
      }
    }
    const p = sn.profection, fr = sn.firdar, ap = C.agePoint(N, now);
    const zrl = lot => (sn.zr[lot] || []).slice(0, 3).map(x => `L${x.level} ${C.SIGNS[x.sign]}${x.peak ? (x.peak === 10 ? ' (zirve)' : ' (köşe)') : ''}${x.lb ? ' (bağın çözülmesi)' : ''}`).join(' · ');
    const lords = [
      ['Profeksiyon', `${p.age} yaş, ${p.house}. ev ${C.SIGNS[p.sign]}; yılın lordu ${NM(p.lord)}. Ay: ${p.month.house}. ev, ay lordu ${NM(p.month.lord)} (bitiş ${fdx(p.month.end)}).`],
      ['Salınım · Ruh', zrl('Spirit')], ['Salınım · Talih', zrl('Fortune')],
      ['Firdar', fr ? `${NM(fr.major.lord)}${fr.sub ? ' / ' + NM(fr.sub.lord) + ` (bitiş ${fdx(fr.sub.end)})` : ''}` : '–'],
      ['Yaş noktası', ap ? `${ap.house}. ev, ${C.SIGNS[ap.sign]} ${Math.floor(ap.deg)}°; ${({ cusp: 'ev başı bölgesi', mid: 'denge ile düşük nokta arası', low: 'düşük noktadan sonra' })[ap.zone]}` : '–']
    ];
    if ($('#bg-lords')) $('#bg-lords').innerHTML = `<div class="kv">${lords.map(([k, v]) => `<span class="sc">${k}</span><span>${v}</span>`).join('')}</div>`;
    const nx = [];
    for (const l of C.lunations(N, now, now + 7)) nx.push({ ut: l.ut, p: Y.lunationText(N, l, (() => { const pr = C.profectionAt(N, l.ut); return { yearSign: pr.sign, yearLord: pr.lord }; })()), h: lunHead(l), t: `${l.eclipse ? (l.type === 'new' ? 'Güneş tutulması' : 'Ay tutulması') : (l.type === 'new' ? 'Yeni Ay' : 'Dolunay')} ${C.SIGNS[l.sign]} ${dms(l.lon).t}, haritanın ${l.house}. evi${l.contacts.length ? `; haritandaki ${NM(l.contacts[0].target)} ile ${C.ASP[l.contacts[0].asp].name.toLocaleLowerCase('tr-TR')}` : ''}` });
    if (EV) for (const e of EV) if (e.ut >= u1 && e.ut < now + 7 && e.w >= 4 && !['profMonth', 'lunation'].includes(e.tech)) nx.push({ ut: e.ut, e, h: plainHead(e), t: plain(describe(e).t) });
    nx.sort((a, b) => a.ut - b.ut);
    $('#bg-next').innerHTML = nx.length ? nx.map(x => bgE(x, F.dm.format(D(x.ut)), x.p)).join('') : '<p class="muted">Önümüzdeki yedi günde öne çıkan tarih yok.</p>';
    tdSync('#bg-today', '#bg-today-tbl', ['Saat', 'Olay', 'Teknik'], tdEntry); tdSync('#bg-next', '#bg-next-tbl', ['Tarih', 'Olay', 'Teknik'], tdEntry);
    renderNews(nx);
    const L1 = [`Semaname · ${F.long.format(nowD)}`, '', `Ay: ${C.SIGNS[ms]} ${dms(ml).t}, ${pn.toLocaleLowerCase('tr-TR')} (${pct(ph.illum)}), haritanın ${mh}. evi.`, plain(vocTxt)];
    if (items.length) { L1.push('', 'Gün içinde:'); for (const x of items) L1.push(`  ${hmU(x.ut)}  ${x.t}`); }
    if (slow.length) { L1.push('', 'Sürmekte olan:'); for (const a of slow) L1.push(`  ${plain(describe(a.e).t)} (${plain(a.when)})`); }
    L1.push('', 'Zaman lordları:'); for (const [k, v] of lords) L1.push(`  ${k}: ${plain(v)}`);
    if (nx.length) { L1.push('', 'Yedi gün içinde:'); for (const x of nx) L1.push(`  ${F.dm.format(D(x.ut))}  ${x.t}`); }
    BG_TEXT = L1.join('\n');
    { const tx = $('#bg-text'); if (tx) tx.value = BG_TEXT; }
  }
  async function copyBulletin() {
    const msg = $('#bg-msg');
    try { await navigator.clipboard.writeText(BG_TEXT); msg.textContent = 'Kopyalandı.'; return; } catch (e) { /* yedek yol */ }
    try { const t = $('#bg-text'); t.focus(); t.select(); const ok = document.execCommand && document.execCommand('copy'); msg.textContent = ok ? 'Kopyalandı.' : 'Metin seçildi; kopyalamak için paylaş menüsünü kullan.'; }
    catch (e) { msg.textContent = 'Metin seçildi; kopyalamak için paylaş menüsünü kullan.'; }
  }

  // ------------------------------------------------------------ yedek
  async function exportBackup() {
    const txt = L.exportJSON(DATA, prefsOf(S)), fn = `Semaname-yedek-${todayISO()}.json`, msg = $('#bk-msg');
    try {
      if (DL) await DL.save({ filename: fn, data: txt });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); }
      DATA.meta.lastBackup = new Date().toISOString(); saveData();
      if (msg) msg.textContent = `${fn} hazırlandı. Dosya kişisel kayıtlarını içerir; paylaşma.`;
    } catch (e) { if (msg) msg.textContent = 'Yedek indirilemedi: ' + (e && e.message || 'bilinmeyen hata'); }
  }
  async function importBackup(ev) {
    const f = ev.target.files && ev.target.files[0], msg = $('#bk-msg'); if (!f) return;
    try {
      const r = L.parseBackup(await f.text());
      if (r.err) { msg.textContent = r.err; return; }
      DATA = $('#bk-mode').value === 'replace' ? r.data : L.merge(DATA, r.data);
      saveData(); renderDataViews(); TEST_DIRTY = true;
      msg.textContent = `Yüklendi: ${DATA.journal.length} öngörü, ${DATA.events.length} olay, ${DATA.partners.length} kişi.`;
    } catch (e) { msg.textContent = 'Dosya okunamadı: ' + e.message; }
    finally { ev.target.value = ''; }
  }
  function initDataForms() {
    $('#j-techs').innerHTML = L.TECHS.map(t => `<label><input type="checkbox" value="${esc(t)}"> ${esc(t)}</label>`).join('');
    $('#ev-cat').innerHTML = Object.entries(L.CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    initElect();
  }

  // ------------------------------------------------------------ uranyen kadran
  const URA_AB = { Cupido: 'KU', Hades: 'HA', Zeus: 'ZE', Kronos: 'KR', Apollon: 'AP', Admetos: 'AD', Vulkanus: 'VU', Poseidon: 'PO', MC: 'MC', ASC: 'AS' };
  const URA_ST = { tnp: true, orb: 1, dial: 90, ptr: null, key: 'MC', F: null };
  const uN = k => Y.URA[k] ? Y.URA[k].n : NM(k);
  const uG = k => k === 'MC' || k === 'ASC' ? '' : (k === 'AriesPoint' ? GL(C.SIGN_GLYPH[0]) : URA_AB[k] ? `<span class="sc">${URA_AB[k]}</span>` : GL(C.GLYPH[k])) + ' ';
  const dialPos = lon => { const x = C.norm(lon) % URA_ST.dial, d = Math.floor(x), m = Math.min(59, Math.floor((x - d) * 60 + 1e-7)); return `${d}°${String(m).padStart(2, '0')}′`; };
  const modName = lon => URA_ST.dial === 90 ? ['öncü', 'sabit', 'değişken'][Math.floor((C.norm(lon) % 90) / 30)] : URA_ST.dial === 360 ? C.SIGNS[Math.floor(C.norm(lon) / 30)] : 'kadran';
  const devTxt = d => `${d < 0 ? '−' : '+'}${Math.floor(Math.abs(d))}°${String(Math.round((Math.abs(d) % 1) * 60)).padStart(2, '0')}′`;
  const ASP8 = d => ({ 0: 'kavuşum', 45: 'yarım kare', 90: 'kare', 135: 'bir buçuk kare', 180: 'karşıt' })[Math.round(Math.abs(C.sdiff(d, 0)) / 45) * 45];
  function dialSvg(F, ptr, orb) {
    const D = URA_ST.dial, K = 360 / D, STEP = D === 360 ? 1 : D === 90 ? 0.5 : 0.25, LAB = D === 360 ? 30 : 5, UNIT = D === 360 ? 10 : 1;
    const W = 560, cx = 280, cy = 280, R0 = 262, R1 = 238, R2 = 205, R3 = 120;
    const ang = v => (90 + v * K) * Math.PI / 180, P = (v, r) => [cx + r * Math.cos(ang(v)), cy - r * Math.sin(ang(v))], f = x => x.toFixed(1);
    let s = `<svg viewBox="0 0 ${W} ${W}" class="dial-svg" role="img" aria-label="${D} derecelik kadran">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R0 + 4}" class="w-bg"/><circle cx="${cx}" cy="${cy}" r="${R0}" class="d-ring"/><circle cx="${cx}" cy="${cy}" r="${R1}" class="d-ring"/><circle cx="${cx}" cy="${cy}" r="${R3}" class="d-hair"/>`;
    for (let d = 0; d < D - 1e-9; d += STEP) {
      const len = d % LAB === 0 ? 10 : d % UNIT === 0 ? 5 : 2.5, [a, b] = P(d, R1), [x, y] = P(d, R1 + len);
      s += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(x)}" y2="${f(y)}" class="d-tick"/>`;
      if (d % LAB === 0) { const [tx, ty] = P(d, R0 - 7); s += `<text x="${f(tx)}" y="${f(ty)}" class="d-num">${d}</text>`; }
    }
    if (D === 90) for (const [v, t] of [[15, 'öncü'], [45, 'sabit'], [75, 'değişken']]) { const [x, y] = P(v, R3 - 16); s += `<text x="${f(x)}" y="${f(y)}" class="d-mod">${t}</text>`; }
    const hair = D === 90 ? [0, 30, 60] : D === 360 ? [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] : [0, 22.5];
    for (const v of hair) { const [a, b] = P(v, R3), [x, y] = P(v, R1); s += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(x)}" y2="${f(y)}" class="d-hair"/>`; }
    if (ptr != null) {
      const [a, b] = P(ptr, R1 + 2), [x, y] = P(ptr + D / 2, R1 + 2), [c1, c2] = P(ptr + D / 4, R1 - 4), [d1, d2] = P(ptr + D * 0.75, R1 - 4);
      s += `<line x1="${f(c1)}" y1="${f(c2)}" x2="${f(d1)}" y2="${f(d2)}" class="d-ptr2"/><line x1="${f(a)}" y1="${f(b)}" x2="${f(x)}" y2="${f(y)}" class="d-ptr"/><circle cx="${f(a)}" cy="${f(b)}" r="4" class="d-dot"/>`;
    }
    const items = F.map(x => ({ k: x.key, lon: (C.norm(x.lon) % D) * K, v: C.norm(x.lon) % D }));
    for (const it of spread(items, D === 360 ? 5 : 9)) {
      const v = it.v, hit = ptr != null && Math.abs(C.dmod(v, ptr, D / 2)) <= orb;
      const [a, b] = P(v, R1), [c, d] = P(v, R1 - 7), [x, y] = P(it.d / 4, R2);
      const ab = URA_AB[it.k] || (it.k === 'AriesPoint' ? null : null);
      const lab = it.k === 'AriesPoint' ? C.SIGN_GLYPH[0] : URA_AB[it.k] || C.GLYPH[it.k];
      s += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" class="d-lead"/>`;
      s += `<g class="d-f${hit ? ' hit' : ''}" data-ura="${it.k}" tabindex="0" role="button" aria-label="${uN(it.k)} ${dialPos(it.v)}"><title>${uN(it.k)} · kadranda ${dialPos(it.v)}</title><circle cx="${f(x)}" cy="${f(y)}" r="13" fill="transparent"/><text x="${f(x)}" y="${f(y)}" class="${ab ? 'ab' : ''}${C.URA_PERSONAL.includes(it.k) ? ' pers' : ''}">${lab}</text></g>`;
    }
    return s + '</svg>';
  }
  // Kadrana göre orb seçenekleri ve açıklama: kadran inceldikçe temas sayısı katlanır, orb daralır
  const URA_DIALS = {
    360: { orbs: [1, 1.5, 2], def: 1.5, h: 'Zodyakın kendisi', p: 'Katlama yok: yalnız kavuşum ve karşıt (0° ve 180°) sayılır. Haritadaki gerçek konumları sade görürsün; az sayıda ama seçici resim çıkar. Ana yapıyı doğrulamak ve gürültüsüz bakmak için uygundur.' },
    90: { orbs: [0.5, 1, 1.5], def: 1, h: 'Hamburg Okulu’nun ana kadranı', p: 'Zodyak dörde katlanır: kavuşum, yarım kare, kare, bir buçuk kare ve karşıt aynı eksene düşer, yani sert açıların tamamı tek bakışta görünür. Resimlerin okunması, güneş arkı ve transit zamanlaması için esas kadran budur; günlük kullanımda buradan başla.' },
    45: { orbs: [0.25, 0.5, 0.75], def: 0.5, h: 'İnce ayar kadranı', p: 'Zodyak sekize katlanır; 22,5°’lik ara noktalar da sayılır. Temas sayısı hızla artar, bu yüzden orb dar tutulur. Ayrıntı ve ince zamanlama aramak için kullanılır; seçici değildir, tek başına büyük bir şey söylemez, 90° kadranda görüneni destekleyen ek bir katman olarak oku.' }
  };
  function uraDialSetup() {
    const c = URA_DIALS[URA_ST.dial], sel = $('#ura-orb');
    sel.innerHTML = c.orbs.map(o => `<option value="${o}"${o === c.def ? ' selected' : ''}>${String(o).replace('.', ',')}°</option>`).join('');
    const n = $('#ura-dnote'); if (n) n.innerHTML = `<b>${URA_ST.dial}° · ${c.h}.</b> ${c.p} <span class="muted">Orb: ${c.orbs.map(o => String(o).replace('.', ',') + '°').join(' / ')}.</span>`;
    return c.def;
  }
  // ------------------------------------------------------------ harmonikler
  const HAR_ST = { n: 5, orb: 5 };
  function renderHarmonik() {
    const el = $('#har-read'); if (!el || !HAS) return;
    const noT = S.noTime === '1';
    const H = C.harmonicChart(N, HAR_ST.n, HAR_ST.orb, noT), m = Y.HARM[H.n];
    $('#har-h').textContent = `${H.n}. harmonik · ${m.t}`;
    el.innerHTML = Y.harmonicIntro(H).map(t => `<p>${t}</p>`).join('') + (noT ? '<p class="note">Doğum saatini bilmediğin için Yükselen ve MC bu harmonikte hesaba katılmadı.</p>' : '');
    const rows = H.contacts.slice(0, 40).map(x => {
      const pr = x.dev <= H.orb * 0.2 ? 3 : x.dev <= H.orb * 0.5 ? 2 : 1;
      return `<article class="entry pr-${pr}" data-dk="har|${H.n}|${x.a}|${x.b}|${x.kind}"><header class="entry-h"><span class="entry-t">${G(x.a)}${NM(x.a)} ${x.kind === 'conj' ? 'kavuşum' : 'karşıt'} ${G(x.b)}${NM(x.b)}</span><span class="leader" aria-hidden="true"></span><time>orb ${n1(x.dev, 1)}°</time></header><p class="entry-p">${Y.harmonicPair(H, x)}</p><p class="entry-q">Gözlem sorusu: ${m.q}</p></article>`;
    });
    $('#har-list').innerHTML = rows.length ? rows.join('') : '<p class="muted">Bu orbda temas yok. Orbu genişletmeyi dene.</p>';
    const hnAll = C.harmonicNatalAspects(N, H, 3, noT), hnEx = H.keys.length * (noT ? 11 : 13) * 24 / 360;
    $('#har-nat-m').textContent = `Bu harmonikteki noktaların doğum haritandaki noktalara kavuşum, karşıt ya da kare yaptığı yerler (3° orb, en sıkısı başta). ${hnAll.length} temas çıktı; yalnızca rastlantıyla yaklaşık ${n1(hnEx, 0)} temas beklenir, bu yüzden en sıkı olanlara öncelik ver.`;
    const hn = hnAll.slice(0, 14), AN = { conj: 'kavuşum', opp: 'karşıt', sq: 'kare' };
    $('#har-nat').innerHTML = hn.length ? hn.map(x => `<article class="entry pr-${x.dev <= 0.75 ? 3 : x.dev <= 1.5 ? 2 : 1}" data-dk="harn|${H.n}|${x.a}|${x.b}|${x.asp}"><header class="entry-h"><span class="entry-t">${G(x.a)}${NM(x.a)} (${H.n}. harmonik) ${AN[x.asp]} ${G(x.b)}${NM(x.b)} (doğum)</span><span class="leader" aria-hidden="true"></span><time>orb ${n1(x.dev, 1)}°</time></header><p class="entry-p">${Y.harmonicNatalText(H, x)}</p></article>`).join('') : '<p class="muted">Bu harmonikte doğum haritandaki noktalarla 3° orb içinde kavuşum, karşıt ya da kare yok.</p>';
    // çark: harmonik Yükselen'in burcundan başlayan burç evleri
    const base = H.pts.ASC ? Math.floor(H.pts.ASC.lon / 30) * 30 : 0, cusps = [0];
    for (let i = 1; i <= 12; i++) cusps.push(C.norm(base + (i - 1) * 30));
    const pts = {};
    for (const k of H.keys) if (k !== 'ASC' && k !== 'MC') { const p = H.pts[k]; pts[k] = { lon: p.lon, retro: false, house: ((C.signOf(p.lon) - C.signOf(base) + 12) % 12) + 1 }; }
    const wc = { houses: { asc: base, cusps }, pts, aspects: H.contacts.filter(x => x.kind === 'opp' && pts[x.a] && pts[x.b]).map(x => ({ a: x.a, b: x.b, asp: 'opp', dev: x.dev })) };
    $('#har-wheel').innerHTML = wheel(wc, null, `${H.n}. harmonik çarkı`);
    const cap = $('#har-cap'); if (cap) cap.textContent = `${H.n}. harmonik haritası. Her nokta doğum boylamının ${H.n} katı olarak yerleşir. ${noT ? 'Doğum saati bilinmediği için evler gösterilmiyor.' : 'Evler, harmonik Yükselen’in burcundan başlayan burç evleridir.'}`;
    let h = `<table><thead><tr><th>Nokta</th><th>Doğum haritası</th><th>${H.n}. harmonik</th></tr></thead><tbody>`;
    for (const k of H.keys) h += `<tr><td>${G(k)}${NM(k)}</td><td>${posL(H.pts[k].nat)}</td><td>${posL(H.pts[k].lon)}</td></tr>`;
    $('#har-tbl').innerHTML = h + '</tbody></table>';
  }

  // ------------------------------------------------------------ persona haritaları
  const PER_ST = { k: 'Moon' };
  let PER = null, PER_SIG = '';
  function renderPersona() {
    const el = $('#per-read'); if (!el || !HAS) return;
    const sig = chartSig();
    if (!PER || PER_SIG !== sig) { PER = C.personaCharts(N, N.lat, N.lon, N.houses.hsys); PER_SIG = sig; }
    if (!PER.length) { el.innerHTML = '<p class="muted">Persona haritaları hesaplanamadı.</p>'; return; }
    if (!PER.some(c => c.persona === PER_ST.k)) PER_ST.k = PER[0].persona;
    const sel = $('#per-sel');
    sel.innerHTML = PER.map(c => `<option value="${c.persona}"${c.persona === PER_ST.k ? ' selected' : ''}>${Y.PERSONA[c.persona].n} · ${fdl(c.ut)}</option>`).join('');
    const c = PER.find(x => x.persona === PER_ST.k);
    $('#per-h').textContent = `${Y.PERSONA[c.persona].n} · ${fdl(c.ut)}`;
    const pa = C.personaNatalAspects(N, c, 3, S.noTime === '1').slice(0, 14);
    const paHead = pa.length ? `<b>Doğum haritanla temaslar.</b> ${Y.PERSONA[c.persona].n} haritasındaki noktalar, doğum haritandaki noktalarla 3° orb içinde kavuşum, karşıt ya da kare yapıyor: ${pa.length} temas, en sıkısı başta. Bunlar bu iç sesin, senin geri kalanınla nerede birleştiğini, nerede karşı durduğunu ve nerede sürtündüğünü gösterebilir.` : `<b>Doğum haritanla temaslar.</b> Bu persona haritasında doğum haritandaki noktalarla 3° orb içinde kavuşum, karşıt ya da kare yapan nokta yok; bu iç ses doğum haritandan görece bağımsız çalışıyor olabilir.`;
    el.innerHTML = Y.personaText(c, c.persona, fdl(c.ut)).concat([paHead], pa.map(x => Y.personaAspectText(c, x))).map(t => `<p>${t}</p>`).join('');
    const slow = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(c.persona);
    $('#per-note').textContent = `Persona haritasının Yükselen’i ve evleri doğum saatine çok duyarlıdır: Güneş’in bir gezegenin konumuna geldiği an, o gezegenin doğum konumundaki küçük bir farkla saatlerce kayar. ${slow ? 'Bu persona yavaş bir gezegene dayandığı için kayma küçüktür.' : 'Bu persona hızlı bir gezegene dayandığı için doğum saatin dakikasına kadar doğru değilse Yükselen ve evler değişebilir.'}${S.noTime === '1' ? ' Doğum saatini bilmediğin için Yükselen ve evleri okuma.' : ''}`;
    $('#per-wheel').innerHTML = wheel(c, null, `${Y.PERSONA[c.persona].n} çarkı`);
    $('#per-cap').textContent = `${Y.PERSONA[c.persona].n}: doğumdan ${Math.round(c.days)} gün sonra, Güneş doğum haritandaki ${NM(c.persona)} konumunda.`;
    let h = `<table><thead><tr><th>Persona</th><th>Tarih</th><th class="r">Gün</th><th>Yükselen</th><th class="r">Güneş</th></tr></thead><tbody>`;
    for (const x of PER) h += `<tr${x.persona === PER_ST.k ? ' class="ap-cur"' : ''}><td>${G(x.persona)}${NM(x.persona)}</td><td class="d">${fdl(x.ut)}</td><td class="r">${Math.round(x.days)}</td><td>${SG(x.pts.ASC.sign)} ${C.SIGNS[x.pts.ASC.sign]}</td><td class="r">${x.pts.Sun.house}. ev</td></tr>`;
    $('#per-tbl').innerHTML = h + '</tbody></table>';
  }

  // ------------------------------------------------------------ human design
  let HD_SIG = '', HD_R = null;
  function renderHD() {
    const box = $('#hd-main'); if (!box || !HAS || !window.HD || $('#tab-humandesign').hidden) return;
    const H = window.HD, sig = chartSig();
    if (!HD_R || HD_SIG !== sig) { HD_R = H.compute(C, N.ut); HD_SIG = sig; }
    const h = HD_R, T = H.TYPE[h.type], A = H.AUTH[h.auth], DF = H.DEFN[h.defn], noT = S.noTime === '1';
    const gl = g => `${g.gate}.${g.line}`;
    const sum = [['Tip', T.n, T.tr + ' · nüfusun ' + T.pct], ['Strateji', T.strat, ''], ['Otorite', A.n, ''], ['Profil', h.prof.join('/'), H.LINE[h.prof[0]] + ' / ' + H.LINE[h.prof[1]]], ['Tanım', DF[0], h.defCenters.length + ' merkez, ' + h.defined.length + ' kanal']]
      .map(([k, v, s]) => `<div><span class="k">${k}</span><span class="v">${esc(v)}${s ? `<small>${esc(s)}</small>` : ''}</span></div>`).join('');
    const defN = Object.keys(H.CENTERS).filter(k => h.defCenters.includes(k)), openN = Object.keys(H.CENTERS).filter(k => !h.defCenters.includes(k));
    const list = (ks, defd) => ks.length ? `<ul class="plain">${ks.map(k => `<li data-hd="center:${k}" class="hd-ref"><b>${H.CENTERS[k].n}</b>: ${esc(defd ? H.CENT_T[k][0] : H.CENT_T[k][1])}</li>`).join('')}</ul>` : '<p class="muted">Yok.</p>';
    const chs = h.defined.length ? h.defined.map(c => `<span data-hd="ch:${c.a}-${c.b}" class="hd-ref">${c.a}–${c.b}${H.CH && H.CH[c.a + '-' + c.b] ? ' ' + esc(H.CH[c.a + '-' + c.b][0]) : ''}</span>`).join(', ') : 'Tanımlı kanal yok';
    const cross = h.cross.join(' · ');
    box.innerHTML = `<div class="hd-sum">${sum}</div>`
      + (noT ? '<p class="note">Doğum saatini bilmediğin için bu sayfadaki sonuçlar güvenilir değil: Ay günde yaklaşık iki kapı, Tasarım anı ve çizgiler saat içinde değişir. Saati öğrenince yeniden bak.</p>' : '');
    $('#hd-l').innerHTML = `<div class="block"><span class="kicker">Tip</span><h3>${esc(T.n)} (${esc(T.tr)})</h3><div class="prose"><p>${esc(T.txt)}</p><p><b>Strateji:</b> ${esc(T.strat)}. <b>Sistemin “yanlış yol” işareti:</b> ${esc(T.notself.toLowerCase())}; <b>doğru yolda olduğunun işareti:</b> ${esc(T.sig.toLowerCase())}.</p><p class="hd-q">${esc(T.q)}</p></div></div>`
      + `<div class="block"><span class="kicker">Karar</span><h3>${esc(A.n)}</h3><div class="prose"><p>${esc(A.t)}</p></div></div>`
      + `<div class="block"><span class="kicker">Profil</span><h3>${h.prof.join('/')} · ${esc(H.LINE[h.prof[0]])} / ${esc(H.LINE[h.prof[1]])}</h3><div class="prose"><p>${esc(H.profileText(h.prof))}</p><p>${esc(DF[1])}</p></div></div>`;
    $('#hd-r').innerHTML = `<div class="block"><span class="kicker">Merkezler</span><h3>${h.defCenters.length} tanımlı, ${openN.length} açık</h3><div class="prose"><p><b>Tanımlı:</b> bu alanlar sabit çalışır; güvenilir ama değişmesi zor bir yanı olabilir.</p>${list(defN, true)}<p><b>Açık:</b> bu alanlar çevreden etkilenmeye açıktır; öğrenme alanı olabilir ve ortama göre kayabilir.</p>${list(openN, false)}</div></div>`
      + `<div class="block"><span class="kicker">Kanallar</span><h3>${h.defined.length} tanımlı kanal</h3><div class="prose"><p>${chs}</p><p>Enkarnasyon haçının dört kapısı (Bilinçli Güneş, Dünya, Tasarım Güneş, Dünya): ${esc(cross)}.</p></div></div>`;
    $('#hd-svg').innerHTML = H.bodygraph(h) + '<div class="hd-key"><span><i style="background:var(--ink)"></i>Doğum</span><span><i style="background:var(--rubric)"></i>Tasarım</span><span><i style="background:repeating-linear-gradient(90deg,var(--rubric) 0 3px,transparent 3px 6px)"></i>İkisi birden</span></div>';
    $('#hd-cap').textContent = `Tasarım anı: ${fdl(h.designUt)} (Güneş doğumdan 88° geride).`;
    let t = '<table><thead><tr><th>Nokta</th><th class="r">Doğum</th><th class="r">Tasarım</th></tr></thead><tbody>';
    for (const b of H.BODIES) t += `<tr><td>${esc(H.BODY_TR[b])}</td><td class="r"><span class="hd-ref" data-hd="gate:${h.pers[b].gate}">${gl(h.pers[b])}</span></td><td class="r pd"><span class="hd-ref" data-hd="gate:${h.des[b].gate}">${gl(h.des[b])}</span></td></tr>`;
    $('#hd-tbl').innerHTML = t + '</tbody></table>';
    $('#hd-note').textContent = H.NOTE;
  }

  // ------------------------------------------------------------ ipucu (Human Design: merkez, kanal, kapı)
  (function hdTip() {
    const tip = document.createElement('div'); tip.id = 'hd-tip'; tip.hidden = true; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
    let cur = null;
    const place = (x, y) => {
      const w = tip.offsetWidth, h = tip.offsetHeight;
      let l = x + 14, t = y + 18;
      if (l + w > innerWidth - 8) l = Math.max(8, x - w - 14);
      if (t + h > innerHeight - 8) t = Math.max(8, y - h - 14);
      tip.style.left = l + 'px'; tip.style.top = t + 'px';
    };
    const show = (el, x, y) => {
      if (!window.HD || !HD.tip || !HD_R) return;
      const [k, id] = el.dataset.hd.split(':'), html = HD.tip(k, id, HD_R);
      if (!html) return;
      cur = el; tip.innerHTML = html; tip.hidden = false; place(x, y);
    };
    const hide = () => { cur = null; tip.hidden = true; };
    const tgt = ev => ev.target.closest && ev.target.closest('#tab-humandesign [data-hd]');
    document.addEventListener('pointerover', ev => { if (ev.pointerType === 'touch') return; const el = tgt(ev); if (el && el !== cur) show(el, ev.clientX, ev.clientY); });
    document.addEventListener('pointermove', ev => { if (cur && !tip.hidden && ev.pointerType !== 'touch') place(ev.clientX, ev.clientY); });
    document.addEventListener('pointerout', ev => { if (ev.pointerType === 'touch') return; const el = tgt(ev); if (el && el === cur && !(ev.relatedTarget && el.contains(ev.relatedTarget))) hide(); });
    document.addEventListener('click', ev => {
      const el = tgt(ev);
      if (el && ev.pointerType !== 'mouse' && (ev.pointerType === 'touch' || ev.pointerType === 'pen' || ev.detail === 0)) { if (cur === el) hide(); else show(el, ev.clientX || el.getBoundingClientRect().left, ev.clientY || el.getBoundingClientRect().bottom); }
      else if (!el) hide();
    });
    document.addEventListener('focusin', ev => { const el = tgt(ev); if (el) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.bottom - 6); } });
    document.addEventListener('focusout', ev => { if (tgt(ev)) hide(); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') hide(); });
    window.addEventListener('scroll', hide, { passive: true });
  })();

  // ------------------------------------------------------------ i ching
  let IC_SEL = 0;
  function renderIChing() {
    const IC = window.IChing, H = window.HD; if (!IC || !H || $('#tab-iching').hidden) return;
    const hx = n => IC.HEX[n - 1];
    const row = (g, lab, sub) => { const x = hx(g.gate); return `<div class="ic-row">${IC.figure(x)}<div><b>${lab}</b>: ${x.n}. ${esc(x.ad)} <span class="muted">· ${x.zh} · ${g.line}. çizgi</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`; };
    // şimdi
    const now = C.utFromDate(new Date()), sunG = H.gateOf(C.bodyLon('Sun', now)), moonG = H.gateOf(C.bodyLon('Moon', now));
    $('#ic-today').innerHTML = row(sunG, 'Güneş', hx(sunG.gate).txt) + row(moonG, 'Ay', 'Ay yaklaşık günde bir hekzagram değiştirir; Güneş yaklaşık altı günde.');
    // doğum
    const bb = $('#ic-birth-b');
    if (!HAS) bb.hidden = true;
    else {
      bb.hidden = false;
      const sig = chartSig(); if (!HD_R || HD_SIG !== sig) { HD_R = H.compute(C, N.ut); HD_SIG = sig; }
      const h = HD_R;
      $('#ic-birth').innerHTML = row(h.pers.Sun, 'Güneş (doğum)', hx(h.pers.Sun.gate).txt) + row(h.pers.Earth, 'Dünya (doğum)') + row(h.des.Sun, 'Güneş (Tasarım)') + row(h.des.Earth, 'Dünya (Tasarım)') + row(h.pers.Moon, 'Ay (doğum)')
        + (S.noTime === '1' ? '<p class="note">Doğum saatini bilmediğin için Ay ve Tasarım hekzagramları güvenilir değil.</p>' : '');
    }
    // ızgara
    const grid = $('#ic-grid');
    if (!grid.dataset.on) {
      grid.dataset.on = '1'; IC_SEL = sunG.gate;
      grid.innerHTML = IC.HEX.map(x => `<button type="button" data-ic="${x.n}" aria-pressed="false" title="${x.n}. ${esc(x.ad)}" aria-label="${x.n}. ${esc(x.ad)}">${IC.figure(x)}<span>${x.n}</span></button>`).join('');
      grid.addEventListener('click', ev => { const b = ev.target.closest('[data-ic]'); if (b) { IC_SEL = +b.dataset.ic; icDetail(); } });
      $('#ic-cast').addEventListener('click', icCast);
    }
    icDetail();
  }
  function icDetail() {
    const IC = window.IChing, H = window.HD, x = IC.HEX[IC_SEL - 1]; if (!x) return;
    for (const b of $$('#ic-grid [data-ic]')) b.setAttribute('aria-pressed', String(+b.dataset.ic === IC_SEL));
    const gate = H && H.GATE ? `Human Design’da bu hekzagram ${x.n}. kapıdır: ${esc(H.GATE[x.n])} (${esc(H.CENTERS[H.CENTER_OF[x.n]].n)} merkezi).` : '';
    $('#ic-detail').innerHTML = `${IC.figure(x)}<div><h4>${x.n}. ${esc(x.ad)} <span class="muted">${x.zh} · ${esc(x.py)}</span></h4><p class="muted">Üst: ${esc(x.upN)} · Alt: ${esc(x.loN)}</p><p>${esc(x.txt)}</p><p class="muted">${gate}</p></div>`;
  }
  function icCast() {
    const IC = window.IChing, buf = new Uint32Array(1), rnd = () => { crypto.getRandomValues(buf); return buf[0] / 4294967296; };
    const r = IC.cast(rnd), P = r.prim, Rl = r.rel;
    const card = (x, mv, lab) => `<div>${IC.figure(x, { moving: mv })}<p><b>${lab}</b><br>${x.n}. ${esc(x.ad)} <span class="muted">${x.zh}</span></p></div>`;
    const mv = r.moving.length ? `Değişen çizgiler (alttan sayılır): ${r.moving.map(i => i + 1).join(', ')}.` : 'Değişen çizgi yok.';
    $('#ic-cast-out').innerHTML = `<div class="ic-cast"><div class="ic-pair">${card(P, r.moving, 'Ana hekzagram')}${Rl ? card(Rl, [], 'Değişim sonrası') : ''}</div><p>${esc(P.txt)}</p>${Rl ? `<p class="muted">Değişen çizgiler ikinci bir hekzagrama işaret eder: ${esc(Rl.ad)}. ${esc(Rl.txt)}</p>` : ''}<p class="muted">${mv} Çizgi çizgi yorum bu sayfada yok; ana ve değişim sonrası hekzagram birlikte okunur. Atış rastgeledir; sonuç, soruyu düşünmek için bir ayna olarak ele alınır.</p></div>`;
    IC_SEL = P.n; icDetail();
  }

  // ------------------------------------------------------------ gene keys
  let GK_SEL = 0;
  function renderGK() {
    const GK = window.GeneKeys, H = window.HD; if (!GK || !H || $('#tab-genekeys').hidden) return;
    const k = n => GK.KEYS[n - 1];
    const ladder = x => `<div class="gk-ladder"><div class="gk-sh"><span class="k">Gölge</span><span class="v">${esc(x.shadow)}</span></div><div class="gk-gf"><span class="k">Hediye</span><span class="v">${esc(x.gift)}</span></div><div class="gk-si"><span class="k">Siddhi</span><span class="v">${esc(x.siddhi)}</span></div></div>`;
    const now = C.utFromDate(new Date()), sg = H.gateOf(C.bodyLon('Sun', now));
    $('#gk-today').innerHTML = `<p><b>${sg.gate}. anahtar</b> <span class="muted">· Güneş şu an burada</span></p>${ladder(k(sg.gate))}<p>${esc(k(sg.gate).txt)}</p>`;
    const bb = $('#gk-birth-b'), mine = new Set();
    if (!HAS) bb.hidden = true;
    else {
      bb.hidden = false;
      const sig = chartSig(); if (!HD_R || HD_SIG !== sig) { HD_R = H.compute(C, N.ut); HD_SIG = sig; }
      $('#gk-birth').innerHTML = GK.SPHERES.map(([id, nm, set, body, tx]) => { const g = HD_R[set][body].gate, x = k(g); mine.add(g); return `<div class="gk-sp"><b>${nm}</b>: <button type="button" data-gk="${g}">${g}. anahtar</button> · ${esc(x.shadow)} → ${esc(x.gift)} → ${esc(x.siddhi)}<small>${esc(tx)}</small></div>`; }).join('')
        + (S.noTime === '1' ? '<p class="note">Doğum saatini bilmediğin için Tasarım küreleri (Işıma ve Amaç) güvenilir değil.</p>' : '');
    }
    const grid = $('#gk-grid');
    if (!grid.dataset.on) {
      grid.dataset.on = '1'; GK_SEL = sg.gate;
      grid.innerHTML = GK.KEYS.map(x => `<button type="button" data-gk="${x.n}" aria-pressed="false" title="${x.n}. ${esc(x.shadow)} → ${esc(x.gift)} → ${esc(x.siddhi)}">${x.n}</button>`).join('');
      $('#tab-genekeys').addEventListener('click', ev => { const b = ev.target.closest('[data-gk]'); if (b) { GK_SEL = +b.dataset.gk; gkDetail(); } });
    }
    for (const b of $$('#gk-grid [data-gk]')) b.classList.toggle('mine', mine.has(+b.dataset.gk));
    gkDetail();
  }
  function gkDetail() {
    const GK = window.GeneKeys, H = window.HD, IC = window.IChing, x = GK.KEYS[GK_SEL - 1]; if (!x) return;
    for (const b of $$('#gk-grid [data-gk]')) b.setAttribute('aria-pressed', String(+b.dataset.gk === GK_SEL));
    $('#gk-h').textContent = `${x.n}. anahtar`;
    const hx = IC && IC.HEX[x.n - 1];
    $('#gk-detail').innerHTML = `<div class="gk-ladder"><div class="gk-sh"><span class="k">Gölge</span><span class="v">${esc(x.shadow)}</span></div><div class="gk-gf"><span class="k">Hediye</span><span class="v">${esc(x.gift)}</span></div><div class="gk-si"><span class="k">Siddhi</span><span class="v">${esc(x.siddhi)}</span></div></div><p>${esc(x.txt)}</p><p class="muted">Aynı numara: Human Design ${x.n}. kapı${H && H.GATE ? ' (' + esc(H.GATE[x.n]) + ')' : ''}${hx ? ', I Ching ' + x.n + '. hekzagram (' + esc(hx.ad) + ')' : ''}.</p><p class="hd-q">Bu hafta hangi basamakta davrandığını fark ettiğin bir an var mı? Gölgeden hediyeye geçişte seni ne yavaşlattı ya da hızlandırdı?</p>`;
  }

  // ------------------------------------------------------------ numeroloji
  const NKEY = 'semaname-num';
  function numInputs() {
    const sv = store.get(NKEY) || {};
    const nm = sv.name != null ? sv.name : (HAS && S.name && S.name !== 'Anlık harita' ? S.name : '');
    return { name: nm, date: sv.date || (HAS ? S.date : ''), sys: sv.sys || 'pisagor' };
  }

  // ------------------------------------------------------------ Soru Kutusu
  const SK_KEY = 'semaname.sk';
  let SK_OPEN = null;
  const skLoad = () => { try { return JSON.parse(localStorage.getItem(SK_KEY) || '{}') || {}; } catch (e) { return {}; } };
  const skSave = s => { try { localStorage.setItem(SK_KEY, JSON.stringify(s)); } catch (e) {} };
  function skDeal(S) {
    const L = window.SoruKutusu.LIST, seen = new Set(S.seen || []);
    let pool = L.filter(x => !seen.has(x.id));
    if (pool.length < 12) { S.seen = []; pool = L.slice(); }
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const per = {}, pick = [];
    for (const x of pool) if (pick.length < 12 && (per[x.c] || 0) < 2) { per[x.c] = (per[x.c] || 0) + 1; pick.push(x.id); }
    for (const x of pool) if (pick.length < 12 && !pick.includes(x.id)) pick.push(x.id);
    S.deal = pick; S.opened = []; skSave(S); return S;
  }
  // Haritadan nokta atışı cümle + yalnızca adres (gerekçe açıklanmaz); doğum bilgisi yoksa null
  function skPers(t) {
    if (!t || !HAS || !N) return null;
    const nm = k => Y.NAME[k] || k, sg = i => C.SIGNS[i];
    const first = s => { const m = /^.+?[.!?](?=\s|$)/.exec(s || ''); return m ? m[0] : (s || ''); };
    const at = k => `${nm(k)} · ${sg(N.pts[k].sign)} · ${N.pts[k].house}. ev`;
    try {
      if (t === 'ASC') { const i = N.pts.ASC.sign; return { line: `İlk izlenimin: ${Y.SIGN[i].light}.`, addr: `Yükselen · ${sg(i)}` }; }
      if (t === 'MC') { const i = N.pts.MC.sign; return { line: `Kariyerde öne çıkan niteliğin: ${Y.SIGN[i].light}.`, addr: `MC · ${sg(i)}` }; }
      let m = /^H(\d+)$/.exec(t);
      if (m) { const h = +m[1], cs = C.signOf(N.houses.cusps[h]); return { line: Y.HOUSE[h].ask, addr: `${h}. ev · ${sg(cs)}` }; }
      if (t === 'SR') {
        const bd = new Date(S.date + 'T12:00:00'), yr = 365.25 * 864e5, age = (Date.now() - bd) / yr;
        const y1 = new Date(+bd + 29.46 * yr).getFullYear(), y2 = new Date(+bd + 58.9 * yr).getFullYear();
        const line = age < 28 ? `İlk Satürn dönüşün yaklaşık ${y1}.` : age < 31 ? `İlk Satürn dönüşünün içinde olabilirsin (yaklaşık ${y1}).` : age < 57 ? `İlk Satürn dönüşün yaklaşık ${y1}, ikincisi yaklaşık ${y2}.` : `Satürn dönüşlerin yaklaşık ${y1} ve ${y2}.`;
        return { line, addr: at('Saturn') };
      }
      if (t === 'RX') {
        const tr = SNAP && SNAP.transit && SNAP.transit.Mercury;
        return { line: tr ? (tr.retro ? 'Şu an Merkür geri harekette.' : 'Şu an Merkür ileri harekette.') : '', addr: at('Mercury') };
      }
      if (N.pts[t]) {
        const p = N.pts[t], ps = Y.PS && Y.PS[t] && Y.PS[t][p.sign];
        const line = ps && !['Uranus', 'Neptune', 'Pluto'].includes(t) ? first(ps) : ['Uranus', 'Neptune', 'Pluto'].includes(t) ? `Bu temanın senin hayatındaki alanı: ${Y.HOUSE[p.house].short}.` : t === 'NorthNode' ? `Büyüme yönün: ${Y.HOUSE[p.house].short}.` : `Hassas alanın: ${Y.HOUSE[p.house].short}.`;
        return { line, addr: at(t) + (p.retro ? ' · geri' : '') };
      }
    } catch (e) { console.error(e); }
    return null;
  }
  function skClose() {
    const ov = $('#sk-ov'); if (ov.hidden) return;
    ov.hidden = true; const id = SK_OPEN && SK_OPEN.id; SK_OPEN = null;
    const b = id != null && $(`#sk-grid [data-id="${id}"]`); if (b) b.focus();
  }
  function skShow(stage) {
    const L = window.SoruKutusu, x = L.LIST[SK_OPEN.id], card = $('#sk-card'), n = SK_OPEN.n;
    if (stage === 1) card.innerHTML = `<span class="kicker">${esc(L.CAT[x.c])} · Kutu ${n}</span><h3>${esc(x.q)}</h3><p class="muted">Bu sorunun cevabını görmek ister misin?</p><div class="sk-acts"><button type="button" class="btn" data-sk="yes">Evet, cevabı göster</button><button type="button" class="btn" data-sk="no">Şimdi değil</button></div>`;
    else {
      const ps = skPers(x.t);
      card.innerHTML = `<span class="kicker">${esc(L.CAT[x.c])} · Kutu ${n}</span><h3>${esc(x.q)}</h3><p class="sk-a">${esc(x.a)}</p>${ps ? `<p class="sk-pers">${ps.line ? esc(ps.line) + '<br>' : ''}<button type="button" class="sk-addr" data-sk="go">Adres: Doğum haritan › ${esc(ps.addr)}</button></p>` : `<p class="sk-pers muted">Doğum bilgini girersen buraya haritandan bir cümle ve adres gelir.</p>`}<div class="sk-acts"><button type="button" class="btn" data-sk="no">Kutulara dön</button></div>`;
    }
    const f = card.querySelector('[data-sk]'); if (f) f.focus({ preventScroll: true });
  }
  function skOpen(btn) {
    const r = btn.getBoundingClientRect(), card = $('#sk-card');
    SK_OPEN = { id: +btn.dataset.id, n: +btn.dataset.i + 1 };
    card.style.setProperty('--dx', (r.left + r.width / 2 - innerWidth / 2) + 'px'); card.style.setProperty('--dy', (r.top + r.height / 2 - innerHeight / 2) + 'px');
    $('#sk-ov').hidden = false; skShow(1);
    card.classList.remove('go'); void card.offsetWidth; card.classList.add('go');
  }
  function renderSK() {
    const SKm = window.SoruKutusu; if (!SKm || $('#tab-sorukutusu').hidden) return;
    const g = $('#sk-grid');
    if (!g.dataset.on) {
      g.dataset.on = '1';
      g.addEventListener('click', ev => { const b = ev.target.closest('.sk-box'); if (b) skOpen(b); });
      $('#sk-new').addEventListener('click', () => { skDeal(skLoad()); renderSK(); });
      $('#sk-ov').addEventListener('click', ev => { if (ev.target === ev.currentTarget) skClose(); });
      $('#sk-card').addEventListener('click', ev => {
        const b = ev.target.closest('[data-sk]'); if (!b || !SK_OPEN) return;
        if (b.dataset.sk === 'no') return skClose();
        if (b.dataset.sk === 'go') { skClose(); return showTab('natal'); }
        const S = skLoad(), id = SK_OPEN.id;
        S.opened = [...new Set([...(S.opened || []), id])]; S.seen = [...new Set([...(S.seen || []), id])]; skSave(S);
        renderSK(); skShow(2);
      });
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && SK_OPEN) skClose(); });
    }
    let S = skLoad(); if (!S.deal || S.deal.length !== 12) S = skDeal(S);
    const op = new Set(S.opened || []), L = SKm.LIST;
    g.innerHTML = S.deal.map((id, i) => `<button type="button" class="sk-box${op.has(id) ? ' done' : ''}" data-i="${i}" data-id="${id}" style="--d:${(i * 0.37 % 3.4).toFixed(2)}s" aria-label="Kutu ${i + 1}${op.has(id) ? ', açıldı' : ''}"><span class="sk-lid"></span><span class="sk-body"><b>${i + 1}</b><small>${op.has(id) ? esc(SKm.CAT[L[id].c]) : '?'}</small></span></button>`).join('');
    $('#sk-count').textContent = `Bu 12 kutuda ${op.size} açıldı · ${L.length} sorudan ${new Set(S.seen || []).size}’si görüldü`;
  }

  // ------------------------------------------------------------ Kartlar (doğum günü kartları)
  const KKEY = 'semaname.kart';
  const KC = () => window.Kartlar;
  const kst = () => store.get(KKEY) || {};
  const ksave = o => store.set(KKEY, Object.assign(kst(), o));
  const kParse = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
  const kMD = p => String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0');
  function kCard(id, cls) {
    const K = KC(); cls = cls || '';
    if (id === 'JK') return `<span class="pc jk ${cls}"><i class="pc-c">JOKER</i></span>`;
    const r = K.rank(id), s = K.SUIT[K.suit(id)], court = r === 'J' || r === 'Q' || r === 'K';
    return `<span class="pc ${s.red ? 'r' : ''} ${court ? 'court' : ''} ${cls}"><i class="pc-tl"><b>${r}</b><s>${s.sym}</s></i><i class="pc-c">${court ? `${r}<s>${s.sym}</s>` : s.sym}</i><i class="pc-br"><b>${r}</b><s>${s.sym}</s></i></span>`;
  }
  const kTxt = id => (KC().TXT && KC().TXT[id]) || {};
  const kWhere = (K, p) => p.crown ? `Taç satırında, ${p.ci + 1}. kart` : `${K.PLANETS[p.line].ad} satırında, ${K.PLANETS[p.col].ad} kartı`;
  function kDates(id, mark) {
    const K = KC(), T = kTxt(id), ds = K.datesOf(id);
    return `<div class="kd-dates">${ds.map(([m, d]) => { const key = String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'), x = (T.dates || {})[key]; return `<article${mark === key ? ' class="me"' : ''}><h4>${d} ${K.AYLAR[m - 1]} <small>· ${K.sign(m, d)}${x && x.ruler ? ' · yönetici: ' + esc(x.ruler) : ''}</small></h4>${x && x.t ? `<p>${esc(x.t)}</p>` : ''}</article>`; }).join('')}</div>`;
  }
  function kDetail(id, o) {
    const K = KC(); o = o || {}; const T = kTxt(id);
    if (id === 'JK') {
      return `<div class="block"><span class="kicker">Joker</span><div class="kd-hero">${kCard('JK', 'lg')}<div><h3>Joker</h3><p class="kd-meta">31 Aralık · tek başına bir doğum kartı</p>${T.intro ? `<p>${esc(T.intro)}</p>` : '<p class="muted">Joker, kırk iki kartın üstündeki “gün artığı”dır: 52 haftanın dışında kalan gün.</p>'}</div></div></div>${kDates('JK', o.md)}`;
    }
    const su = K.SUIT[K.suit(id)], r = K.rank(id), nm = K.NUM[r], pm = K.pos(id), pn = K.pos(id, 'nat'), dp = K.displaced(id), sq = K.seq(id);
    const dx = o.md && T.dates ? T.dates[o.md] : null;
    let h = `<div class="block"><span class="kicker">${su.ad} · ${su.el} · ${su.mevsim}</span><div class="kd-hero">${kCard(id, 'lg')}<div><h3>${K.nameLong(id)}</h3>`;
    if (o.md) { const [mm, dd] = o.md.split('-').map(Number); h += `<p class="kd-meta">${dd} ${K.AYLAR[mm - 1]} · ${K.sign(mm, dd)}${dx && dx.ruler ? ' · yönetici: ' + esc(dx.ruler) : ''}</p>`; }
    h += `<div class="kd-chips"><span>${su.ad}: ${su.ister} arar</span><span>${r === 'A' || r === 'J' || r === 'Q' || r === 'K' ? K.RANK_TR[K.RANKS.indexOf(r)] : r}: ${nm[0].toLowerCase()}</span></div>`;
    h += T.intro ? `<p>${esc(T.intro)}</p>` : `<p class="muted">${esc(su.t)}</p>`;
    h += `<p class="muted">Olumlu yanı: ${nm[1]}. Gölgesi: ${nm[2]}.</p></div></div></div>`;
    h += `<div class="block"><span class="kicker">Dizilimdeki yerin</span><p>Dünyevi dizilimde ${kWhere(K, pm)}. Doğal dizilimdeki gerçek yeri ise ${kWhere(K, pn)}; bu yüzden dünyevi dizilimde ${K.nameLong(dp)} kartının yerini almış durumda.</p>${T.natural ? `<p>${esc(T.natural)}</p>` : ''}<div class="kd-rel">${kCard(id, 'hl')}<span aria-hidden="true">yerine geçer →</span>${kCard(dp, 'dp')}</div></div>`;
    h += `<div class="block"><span class="kicker">Gezegen dizisi</span><h3>Yedi gezegen kartın</h3><p class="meta">Doğum kartından sonra gelen yedi kart sırayla Merkür’den Neptün’e her gezegenin senin hayatındaki tonunu verir.</p><div class="kd-seq">${sq.map((sid, i) => { const p = K.pos(sid), line = p.crown ? 'Taç' : K.PLANETS[p.line].ad, x = (T.seq || [])[i]; return `<div>${kCard(sid, 'sm')}<div><h4>${K.PLANETS[i].ad} kartı: ${K.nameLong(sid)} <small>· ${line} satırı</small></h4><p>${esc(x && x.t ? x.t : K.PLANETS[i].ay)}</p></div></div>`; }).join('')}</div></div>`;
    if (T.challenge && T.challenge.t) h += `<div class="block"><span class="kicker">Meydan okuma</span><h3>${esc(T.challenge.k || '')}</h3><p>${esc(T.challenge.t)}</p></div>`;
    if (o.md && dx && dx.t) h += `<div class="block"><span class="kicker">Doğum gününe özel</span><p>${esc(dx.t)}</p></div>`;
    if (o.all) h += `<div class="block"><span class="kicker">Bu kartın doğum günleri</span><h3>${K.datesOf(id).length} tarih</h3>${kDates(id)}</div>`;
    if (o.alt) { const sf = K.suit(id); h += `<div class="block"><span class="kicker">Alternatif kartlar</span><p>Aynı takımın saray kartları rol kartı olarak da okunabilir: ${K.nameLong('J' + sf)}, ${K.nameLong('Q' + sf)} (kişilik kartı) ve ${K.nameLong('K' + sf)}. Hangisinin sana daha uyumlu geldiğini kendi gözleminle sına. Takımlar arasında Kupa ile Sinek, Karo ile Maça birbirine yakın kabul edilir.</p></div>`; }
    return h;
  }
  function kDateField(inp) { const v = inp.value; const p = kParse(v); return p; }
  function renderKD() {
    const K = KC(); if (!K || $('#tab-kartdogum').hidden) return;
    const f = $('#kd-form'), inp = $('#kd-date');
    if (!f.dataset.on) { f.dataset.on = '1'; inp.value = kst().a || (HAS && S.date) || ''; f.addEventListener('submit', ev => { ev.preventDefault(); ksave({ a: inp.value }); renderKD(); }); inp.addEventListener('change', () => { ksave({ a: inp.value }); renderKD(); }); }
    const p = kParse(inp.value), out = $('#kd-out');
    if (!p) { out.innerHTML = '<p class="muted">Doğum tarihini seç; kartın hemen açılır.</p>'; return; }
    const id = K.birth(p.m, p.d); out.innerHTML = kDetail(id, { md: kMD(p), alt: true });
  }
  function kSpread(el, spread, card) {
    const K = KC(), arr = spread === 'nat' ? K.NAT : K.MUND, sq = card ? K.seq(card) : [], dp = card ? K.displaced(card) : null;
    const planetHead = `<span></span>${K.PLANETS.map(p => `<span class="kd-pg" title="${p.ad}">${p.gly}</span>`).join('')}`;
    const cell = id => {
      let c = '', bd = '';
      if (card) {
        if (spread === 'mun') { if (id === card) c = 'hl'; else if (sq.includes(id)) { c = 'pl'; bd = `<b class="pc-bd">${K.PLANETS[sq.indexOf(id)].gly}</b>`; } else c = 'dim'; }
        else { if (id === dp) c = 'dp'; else if (id === card) c = 'hl'; else c = 'dim'; }
      }
      return `<span class="kd-sp"><button type="button" class="pc-b" data-c="${id}" data-s="${spread}" aria-label="${K.nameLong(id)}" title="${K.nameLong(id)}">${kCard(id, 'sm ' + c)}${bd}</button></span>`;
    };
    let h = planetHead;
    h += '<span></span>' + [0, 1, 2, 3, 4, 5, 6].map(c => c >= 2 && c <= 4 ? cell(arr[49 + c - 2]) : '<span></span>').join('');
    for (let r = 0; r < 7; r++) h += `<span class="kd-pg" title="${K.PLANETS[r].ad}">${K.PLANETS[r].gly}</span>` + arr.slice(r * 7, r * 7 + 7).map(cell).join('');
    el.innerHTML = h;
  }
  function kInfo(id, spread, card) {
    const K = KC(), T = kTxt(id), pm = K.pos(id), pn = K.pos(id, 'nat');
    let h = `<div class="kd-hero">${kCard(id, 'lg')}<div><h3>${K.nameLong(id)}</h3><p class="kd-meta">Dünyevi dizilim: ${kWhere(K, pm)} · Doğal dizilim: ${kWhere(K, pn)}</p>`;
    if (card && id !== card) { const i = K.seq(card).indexOf(id); if (i >= 0) h += `<p><b>Senin dizinde:</b> ${K.PLANETS[i].ad} kartı. ${esc(K.REL_TXT[i].charAt(0).toUpperCase() + K.REL_TXT[i].slice(1))}</p>`; if (id === K.displaced(card)) h += `<p><b>Doğum kartının yerine geçtiği kart.</b></p>`; }
    if (card && id === card) h += `<p><b>Senin doğum kartın.</b></p>`;
    h += (T.intro ? `<p>${esc(T.intro)}</p>` : '') + `<p><button type="button" class="btn" data-go="${id}" style="width:auto">Kart rehberinde aç</button></p></div></div>`;
    return h;
  }
  function renderKZ() {
    const K = KC(); if (!K || $('#tab-kartdizi').hidden) return;
    const f = $('#kz-form'), inp = $('#kz-date');
    if (!f.dataset.on) {
      f.dataset.on = '1'; inp.value = kst().a || (HAS && S.date) || '';
      const re = () => { ksave({ a: inp.value }); renderKZ(); };
      f.addEventListener('submit', ev => { ev.preventDefault(); re(); }); inp.addEventListener('change', re);
      const click = ev => { const b = ev.target.closest('.pc-b'); if (b) { const p = kParse($('#kz-date').value); $('#kz-info').innerHTML = kInfo(b.dataset.c, b.dataset.s, p ? K.birth(p.m, p.d) : null); } };
      $('#tab-kartdizi').addEventListener('click', click);
      $('#kz-info').addEventListener('click', ev => { const g = ev.target.closest('[data-go]'); if (g) { ksave({ kr: g.dataset.go }); showTab('kartrehber'); } });
    }
    const p = kParse(inp.value), card = p ? K.birth(p.m, p.d) : null;
    if (card === 'JK') { $('#kz-nat').innerHTML = ''; $('#kz-mun').innerHTML = ''; }
    kSpread($('#kz-nat'), 'nat', card); kSpread($('#kz-mun'), 'mun', card);
    $('#kz-info').innerHTML = card ? kInfo(card, 'mun', card) : '<p class="muted">Doğum tarihini seç; kartın ve gezegen kartların renklenir. Herhangi bir karta dokunarak bilgisini görebilirsin.</p>';
  }
  function renderKR() {
    const K = KC(); if (!K || $('#tab-kartrehber').hidden) return;
    const g = $('#kr-grid'), cur = kst().kr || null;
    if (!g.dataset.on) {
      g.dataset.on = '1';
      g.addEventListener('click', ev => { const b = ev.target.closest('.pc-b'); if (!b) return; ksave({ kr: b.dataset.c }); renderKR(); const d = $('#kr-detail'); if (d && d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    }
    const ids = []; for (const s of K.SUITS) for (const r of K.RANKS) ids.push(r + s); ids.push('JK');
    g.innerHTML = ids.map(id => `<button type="button" class="pc-b" data-c="${id}" aria-pressed="${id === cur}" aria-label="${K.nameLong(id)}" title="${K.nameLong(id)}">${kCard(id, 'sm')}</button>`).join('');
    $('#kr-detail').innerHTML = cur ? kDetail(cur, { all: true }) : '<p class="muted">Bir karta dokun; yorumu burada açılır.</p>';
  }
  function renderKI() {
    const K = KC(); if (!K || $('#tab-kartiliski').hidden) return;
    const f = $('#ki-form'), ia = $('#ki-a'), ib = $('#ki-b');
    if (!f.dataset.on) {
      f.dataset.on = '1'; ia.value = kst().a || (HAS && S.date) || ''; ib.value = kst().b || '';
      const re = () => { ksave({ a: ia.value, b: ib.value }); renderKI(); };
      f.addEventListener('submit', ev => { ev.preventDefault(); re(); }); ia.addEventListener('change', re); ib.addEventListener('change', re);
    }
    const pa = kParse(ia.value), pb = kParse(ib.value), out = $('#ki-out');
    if (!pa || !pb) { out.innerHTML = '<p class="muted">İki doğum tarihini de seç.</p>'; return; }
    const a = K.birth(pa.m, pa.d), b = K.birth(pb.m, pb.d), rel = K.relation(a, b), up = s => s.charAt(0).toUpperCase() + s.slice(1);
    let h = `<div class="block"><span class="kicker">İki kart</span><div class="kd-rel">${kCard(a, 'lg')}<span aria-hidden="true">↔</span>${kCard(b, 'lg')}</div><h3>${K.nameLong(a)} ve ${K.nameLong(b)}</h3>`;
    if (a === 'JK' || b === 'JK') h += '<p>Joker’in gezegen dizisi yoktur; ilişkiyi Joker’in tek başına kendi anlamı üzerinden okumak gerekir.</p>';
    else if (rel.same) h += '<p>İkiniz de aynı doğum kartını taşıyorsunuz. Aynı güçlü yanları ve aynı sınavları paylaşıyor olabilirsiniz; birbirinizi iyi ya da fazla iyi tanıyor olabilirsiniz.</p>';
    else {
      const lines = [];
      if (rel.ab >= 0) lines.push(`Onun kartı senin dizinde ${K.PLANETS[rel.ab].ad} kartı: ${K.REL_TXT[rel.ab]}`);
      if (rel.ba >= 0) lines.push(`Senin kartın onun dizisinde ${K.PLANETS[rel.ba].ad} kartı: ${K.REL_TXT[rel.ba]}`);
      h += lines.length ? lines.map(l => `<p>${esc(up(l))}</p>`).join('') : '<p>Kartlarınız birbirinin gezegen dizisinde yer almıyor; bağ daha çok takım ve tarih üzerinden kurulur, kitabın dilinde daha az doğrudan bir ilişki olarak okunur.</p>';
      const sa = K.suit(a), sb = K.suit(b), pair = (x, y) => (sa === x && sb === y) || (sa === y && sb === x);
      h += sa === sb ? `<p>İkiniz de ${K.SUIT[sa].ad} takımındasınız: ${K.SUIT[sa].ister} aramak ortak noktanız olabilir.</p>` : pair('H', 'C') || pair('D', 'S') ? '<p>Takımlarınız birbirine yakın kabul edilen bir çiftte (Kupa ile Sinek ya da Karo ile Maça); bu, anlaşmayı kolaylaştırabilir.</p>' : '<p>Takımlarınız farklı kutuplarda; birbirinizi tamamlayabilir ya da zorlayabilirsiniz.</p>';
    }
    h += '</div>'; out.innerHTML = h;
  }

  function renderKU() {
    const K = KC(); if (!K || $('#tab-kartuyum').hidden) return;
    const f = $('#ku-form'), id = $('#ku-date');
    if (!f.dataset.on) {
      f.dataset.on = '1'; id.value = kst().u || (HAS && S.date) || '';
      const re = () => { ksave({ u: id.value }); renderKU(); };
      f.addEventListener('submit', ev => { ev.preventDefault(); re(); }); id.addEventListener('change', re);
    }
    const p = kParse(id.value), out = $('#ku-out');
    if (!p) { out.innerHTML = '<p class="muted">Doğum tarihini seç.</p>'; return; }
    const a = K.birth(p.m, p.d);
    if (a === 'JK') { out.innerHTML = '<p>Joker’in gezegen dizisi yoktur; uyum Joker’in tek başına kendi anlamı üzerinden okunur.</p>'; return; }
    const P = K.PLANETS, up = s => s.charAt(0).toUpperCase() + s.slice(1);
    const G = { good: [], live: [], lesson: [] }, goodP = [1, 3], liveP = [0, 2, 5];
    for (const b of K.MUND) {
      if (b === a) continue;
      const r = K.relation(a, b), ps = [r.ab, r.ba].filter(x => x >= 0);
      if (!ps.length) continue;
      const g = ps.some(x => goodP.includes(x)) ? 'good' : ps.some(x => liveP.includes(x)) ? 'live' : 'lesson';
      G[g].push({ b, r, both: ps.length === 2, sc: ps.reduce((t, x) => t + (goodP.includes(x) ? 3 : liveP.includes(x) ? 1 : 0), 0) });
    }
    for (const k in G) G[k].sort((x, y) => y.sc - x.sc || (y.both - x.both));
    const dt = b => K.datesOf(b).map(([m, d]) => d + ' ' + K.AYLAR[m - 1]).join(' · ');
    const item = o => {
      const L = [];
      if (o.r.ab >= 0) L.push(`Onun kartı senin dizinde ${P[o.r.ab].ad} konumunda; ${K.REL_TXT[o.r.ab]}`);
      if (o.r.ba >= 0) L.push(`Senin kartın onun dizisinde ${P[o.r.ba].ad} konumunda; ${K.REL_TXT[o.r.ba]}`);
      return `<div class="ku-item">${kCard(o.b, 'sm')}<div><h4>${K.nameLong(o.b)}${o.both ? ' · iki yönlü' : ''}</h4>${L.map(l => `<p>${esc(up(l))}</p>`).join('')}<div class="ku-d">${esc(dt(o.b))}</div></div></div>`;
    };
    const sec = (t, d, arr) => arr.length ? `<div class="ku-grp"><h3>${t}</h3><p>${d}</p><div class="ku-list">${arr.map(item).join('')}</div></div>` : '';
    const sa = K.suit(a), ass = { H: 'C', C: 'H', D: 'S', S: 'D' }[sa];
    let h = `<div class="block"><span class="kicker">Doğum kartın</span><div class="kd-rel">${kCard(a, 'lg')}<h3>${K.nameLong(a)} · ${p.d} ${K.AYLAR[p.m - 1]}</h3></div>`;
    h += sec('En olumlu bağlar', 'Venüs (sevgi, uyum) ya da Jüpiter (destek, karşılıklı fayda) konumunda duran kartlar. Bu doğum günleriyle bağ kolay kurulabilir; yine de bir eğilimdir.', G.good);
    h += sec('Canlı ve hareketli bağlar', 'Merkür, Mars ya da Uranüs konumunda duranlar: sohbet, kıvılcım ve yenilik getirir; ritim tutarsa verimli olur.', G.live);
    h += sec('Ders veren bağlar', 'Satürn ya da Neptün konumunda duranlar: sorumluluk ve ideal bir yan taşır; emek, açık konuşma ve sabırla olgunlaşır.', G.lesson);
    h += `<div class="ku-grp"><h3>Aynı çizgideki takımlar</h3><p>${K.SUIT[sa].ad} ile ${K.SUIT[ass].ad} birbirinin ilişkili takımı sayılır; ${K.SUIT[ass].ad} kartlı doğum günleriyle ${K.SUIT[sa].ister} ve ${K.SUIT[ass].ister} arayışı birbirini tamamlayabilir.</p></div>`;
    out.innerHTML = h + '</div>';
  }

  function renderNum(fromForm) {
    const NU = window.Numeroloji; if (!NU || $('#tab-numeroloji').hidden) return;
    const f = $('#nm-form');
    if (!f.dataset.on) {
      f.dataset.on = '1';
      f.addEventListener('submit', ev => { ev.preventDefault(); store.set(NKEY, { name: $('#nm-name').value.trim(), date: $('#nm-date').value, sys: $('#nm-sys').value }); renderNum(true); });
      const v = numInputs(); $('#nm-name').value = v.name; $('#nm-date').value = v.date; $('#nm-sys').value = v.sys;
    }
    const v = { name: $('#nm-name').value.trim(), date: $('#nm-date').value, sys: $('#nm-sys').value };
    const L = $('#nm-l'), Cn = $('#nm-c'), R = $('#nm-r');
    const r = NU.compute(v.date, v.name, v.sys, new Date());
    if (!r) { L.innerHTML = '<p class="muted">Doğum tarihini girip “Hesapla”ya bas; ad eklersen ifade, ruh dürtüsü ve kişilik sayıları da çıkar.</p>'; Cn.innerHTML = ''; R.innerHTML = ''; return; }
    const lab = x => NU.MASTER.includes(x) ? `${x}/${NU.red(x, false).v}` : String(x);
    const chain = x => x.chain.length > 1 ? `<small>${x.chain.join(' → ')}</small>` : '';
    const kt = x => x && x.karmic ? `<span class="nm-k">Karmik borç ${NU.KARMIC_T[x.karmic][0]}</span>` : '';
    const card = (title, x, txt, extra) => `<div class="nm-card"><div class="nm-n">${lab(x.v)}${chain(x)}</div><div><h4>${title}</h4><b class="t">${esc(NU.CORE[x.v][0])}</b><p>${esc(txt)}</p>${extra || ''}${kt(x)}</div></div>`;
    const noName = t => `<div class="nm-card"><div class="nm-n">–</div><div><h4>${t}</h4><p class="muted">Ad girilmedi; doğum adını yazınca bu sayı da hesaplanır.</p></div></div>`;
    let h = '<div class="block"><span class="kicker">Çekirdek</span><h3>Çekirdek sayılar</h3>';
    h += card('Yaşam yolu', r.lp, NU.LP[r.lp.v], `<p class="muted">Gün, ay ve yıl ayrı ayrı indirgenip toplanır.</p>`);
    h += card('Doğum günü', r.bday, NU.BDAY[r.bday.v], `<p class="muted">Ayın ${r.d}. günü.</p>`);
    h += r.exp ? card('İfade', r.exp, NU.EXP[r.exp.v], `<p class="muted">Adın tüm harfleri (${r.nn.tot}).</p>`) : noName('İfade');
    h += r.soul ? card('Ruh dürtüsü', r.soul, NU.SOUL[r.soul.v], `<p class="muted">Sesli harfler (${r.nn.vow}).</p>`) : noName('Ruh dürtüsü');
    h += r.pers ? card('Kişilik', r.pers, NU.PERS[r.pers.v], `<p class="muted">Ünsüz harfler (${r.nn.con}).</p>`) : noName('Kişilik');
    if (r.mat) h += card('Olgunluk', r.mat, NU.MAT[r.mat.v], `<p class="muted">Yaşam yolu ile ifade sayısının toplamı; yaklaşık 35–40 yaştan sonra belirginleşir.</p>`);
    L.innerHTML = h + '</div>';
    // pisagor karesi
    const cells = [3, 6, 9, 2, 5, 8, 1, 4, 7].map(n => `<div class="${r.grid[n] ? '' : 'z'}"><i>${n}</i>${r.grid[n] ? String(n).repeat(r.grid[n]) : ''}</div>`).join('');
    const arr = r.lines.filter(l => l.state !== 'kısmi').map(l => { const d = NU.LINES.find(x => x.id === l.id); return `<li class="${l.state}"><b>${d.ad}</b> <span>(${l.d.join('-')})</span> <span class="st">${l.state === 'var' ? 'dolu' : 'boş'}</span><br>${esc(l.state === 'var' ? d.pres : d.miss)}</li>`; }).join('');
    Cn.innerHTML = `<div class="block"><span class="kicker">Pisagor karesi</span><h3>Doğum tarihindeki rakamlar</h3><div class="nm-sq" role="img" aria-label="Pisagor karesi">${cells}</div><p class="muted" style="text-align:center">${String(r.d).padStart(2, '0')}.${String(r.m).padStart(2, '0')}.${r.y}: her rakam kendi karesinde sayısı kadar yazılır; sıfır sayılmaz.</p><ul class="nm-arr">${arr || '<li class="muted">Tam dolu ya da tam boş bir ok yok; kareler kısmen dolu.</li>'}</ul></div>`;
    // sağ
    const yrNow = r.years[0];
    let q = `<div class="block"><span class="kicker">Zamanlama</span><h3>Kişisel yıl, ay ve gün</h3><div class="nm-cyc"><div><span class="k">Yıl ${yrNow.y}</span><span class="v">${r.py}</span></div><div><span class="k">Bu ay</span><span class="v">${r.pm}</span></div><div><span class="k">Bugün</span><span class="v">${r.pd}</span></div><div><span class="k">Evrensel gün</span><span class="v">${r.uni}</span></div></div><p>${esc(NU.YEAR[r.py])}</p><p class="muted">Bu ay ${esc(NU.MONTH[r.pm])} bir ay olarak okunur. Sonraki yıllar: ${r.years.slice(1).map(y => `${y.y} → ${y.n}`).join(', ')}.</p></div>`;
    q += `<div class="block"><span class="kicker">Dönemler</span><h3>Dört zirve ve meydan okuma</h3><div class="tbl-wrap nm-pin"><table><thead><tr><th>Dönem</th><th>Yaş</th><th class="r">Zirve</th><th class="r">Meydan okuma</th></tr></thead><tbody>`
      + r.pin.map((p, i) => `<tr class="${i === r.curIdx ? 'cur' : ''}"><td>${i + 1}.</td><td>${p.from}–${p.to == null ? '…' : p.to}</td><td class="r">${lab(p.n)}</td><td class="r">${r.chal[i].n}</td></tr>`).join('')
      + `</tbody></table></div>`;
    if (r.curIdx >= 0) { const p = r.pin[r.curIdx], c = r.chal[r.curIdx], pv = NU.red(p.n, false).v; q += `<p><b>Şimdi (${r.age} yaşında) ${r.curIdx + 1}. dönem:</b> ${esc(NU.PIN[pv])}${NU.MASTER.includes(p.n) ? ' Usta sayı bu dönemde daha yüksek bir çağrı olarak okunur.' : ''}</p><p class="muted">Meydan okuma ${c.n}: ${esc(NU.CHALL[c.n])}</p>`; }
    q += '</div>';
    if (r.has) {
      q += `<div class="block"><span class="kicker">Ad</span><h3>Eksik sayılar ve tutku</h3>`
        + (r.passion.length ? `<p><b>Tutku sayısı ${r.passion.join(', ')}:</b> adında en çok yinelenen değer; ${esc(NU.CORE[r.passion[0]][1])} alanı belirgin olabilir.</p>` : '')
        + (r.missing.length ? `<p><b>Adında olmayan sayılar:</b> ${r.missing.join(', ')}. Bu alanlar bilinçle geliştirilen dersler olarak okunur.</p><ul class="plain">${r.missing.map(k => `<li><b>${k}:</b> ${esc(NU.MISS[k])}</li>`).join('')}</ul>` : '<p>Adında 1–9 arası bütün değerler var.</p>')
        + `<details><summary class="muted">Harf dökümü (${v.sys === 'kaldani' ? 'Kaldani' : 'Pisagor'})</summary><p class="nm-letters">${r.nn.letters.map(l => `<span class="${l.vowel ? 'v' : ''}">${l.c}${l.v}</span>`).join('')}</p><p class="muted">Kırmızı çerçeveliler sesli harf sayılır. Y, yanında sesli harf yoksa sesli kabul edilir.</p></details></div>`;
    }
    q += `<div class="block"><span class="kicker">Ders</span><h3>Karmik borç sayıları</h3>`
      + (r.kar.length ? r.kar.map(k => `<p><b>${k.lab}: ${NU.KARMIC_T[k.n][0]}.</b> ${esc(NU.KARMIC_T[k.n][1])}</p>`).join('') : '<p class="muted">Çekirdek sayıların indirgeme zincirinde 13, 14, 16 ya da 19 yok.</p>')
      + '</div>';
    R.innerHTML = q;
  }

  // ------------------------------------------------------------ sentez
  function renderSentez() {
    const el = $('#stz-plain'); if (!el || !HAS) return;
    const noT = S.noTime === '1';
    const res = C.crossSynthesis(N, N.lat, N.lon, N.houses.hsys, noT, SNAP.profection ? { lord: SNAP.profection.lord, house: SNAP.profection.house, hits: SNAP.transitAspects || [] } : null);
    const deck = Y.synthesisDeck(res), top = res.filter(r => r.layers >= 2).slice(0, 5);
    el.innerHTML = deck.map((t, i) => {
      const m = t.match(/^<b>(.*?)<\/b>\s*([\s\S]*)$/), ti = m ? m[1].replace(/\.$/, '') : 'Sentez', rest = m ? m[2] : t;
      return `<div class="block pl-card" data-dk="stz|${i}"><h3>${ti}</h3><div class="prose"><p>${rest}</p></div></div>`;
    }).join('') + (noT ? '<div class="block pl-card" data-dk="stz|not"><h3>Doğum saati</h3><div class="prose"><p>Doğum saatini bilmediğin için Yükselen, MC ve evler hesaba katılmadı.</p></div></div>' : '');
    const cardOf = new Map(top.map((r, i) => [r.key, i + 1])), hasTop = !!top.length;
    let h = `<table class="asp-list lun-t"><thead><tr><th>Nokta</th><th class="r">Doğum</th><th class="r">Harmonik</th><th class="r">Persona</th><th class="r">Toplam</th></tr></thead><tbody>`;
    for (const r of res) { const ci = hasTop ? cardOf.get(r.key) : null; h += `<tr${ci != null ? ` class="asp-go" data-i="${ci}" tabindex="0" role="button" title="Okumaya git"` : ''}><td>${G(r.key)}${NM(r.key)}</td><td class="r">${n1(r.sN, 1)}</td><td class="r">${n1(r.sH, 1)} <span class="muted">(${r.harm.length})</span></td><td class="r">${n1(r.sP, 1)} <span class="muted">(${r.per.length})</span></td><td class="r"><b>${n1(r.score, 1)}</b></td></tr>`; }
    $('#stz-tbl').innerHTML = h + '</tbody></table>';
    lunWire($('#stz-split'));
    renderSabian();
  }
  // Ayrım derecesi sembolleri (bible 2.9b): yalnız orb < 1° açılar
  function renderSabian() {
    const box = $('#stz-sab'), blk = $('#stz-sab-b'); if (!box || !blk || !window.SABIAN) return;
    const rows = [];
    for (const a of N.aspects.filter(x => x.dev < 1).sort((x, y) => x.dev - y.dev)) {
      const ph = Y.aspectPhase(N, a); if (!ph) continue;
      const d = SABIAN.index(ph.sep), t = SABIAN.text(d);
      const dg = Math.floor(ph.sep), mn = Math.floor((ph.sep - dg) * 60);
      rows.push(`<p><b>${Y.NAME[a.a]} ${C.ASP[a.asp].name.toLocaleLowerCase('tr-TR')} ${Y.NAME[a.b]}</b> (orb ${n1(a.dev, 1)}°), ${Y.NAME[ph.slow]}’den ${Y.NAME[ph.fast]}’e ayrım ${dg}°${String(mn).padStart(2, '0')}’, derece ${d} (${SABIAN.label(d)}). ${t || '<span class="muted">Bu derecenin metni henüz yazılmadı.</span>'}</p>`);
    }
    blk.hidden = !rows.length; box.innerHTML = rows.join('');
  }

  // ------------------------------------------------------------ draconic
  function renderDraconic() {
    const el = $('#dr-read'); if (!el || !HAS) return;
    const noT = S.noTime === '1';
    const D = C.draconicChart(N, noT), as = C.draconicNatalAspects(N, D, noT);
    el.innerHTML = Y.draconicReading(N, D, as, noT).map(t => `<p>${t}</p>`).join('') + (noT ? '<p class="note">Doğum saatini bilmediğin için Yükselen, MC ve evler hesaba katılmadı.</p>' : '');
    $('#dr-note').textContent = `Kuzey Düğüm doğum haritanda ${posL(N.pts.NorthNode.lon).replace(/<[^>]+>/g, '')}; draconic haritada 0° Koç’a oturur. ${S.node === 'true' ? 'Gerçek düğüm kullanılıyor.' : 'Ortalama düğüm kullanılıyor.'}`;
    const pts = {};
    for (const k of D.keys) if (k !== 'ASC' && k !== 'MC') pts[k] = { lon: D.pts[k].lon, retro: D.pts[k].retro, house: D.pts[k].house };
    const wc = { houses: { asc: D.asc, mc: D.mc, cusps: D.cusps }, pts, aspects: N.aspects.filter(x => pts[x.a] && pts[x.b]) };
    $('#dr-wheel').innerHTML = wheel(wc, null, 'Draconic çark');
    $('#dr-cap').textContent = 'Draconic harita: her nokta doğum boylamından Kuzey Düğüm boylamı çıkarılarak yerleşir; evler aynı kaydırmayla döner.';
    let h = `<table><thead><tr><th>Nokta</th><th>Draconic</th><th>Doğum</th>${noT ? '' : '<th class="r">Doğum evi</th><th class="r">Draconic, doğum evinde</th>'}</tr></thead><tbody>`;
    for (const k of D.keys) { const p = D.pts[k]; h += `<tr><td>${G(k)}${k === 'ASC' ? 'Yükselen' : NM(k)}</td><td>${posL(p.lon)}</td><td>${posL(p.nat)}</td>${noT ? '' : `<td class="r">${k === 'ASC' ? 1 : k === 'MC' ? 10 : p.house}</td><td class="r">${p.onNatal}</td>`}</tr>`; }
    $('#dr-tbl').innerHTML = h + '</tbody></table>';
    const AN = { conj: 'kavuşum', opp: 'karşıt', sq: 'kare', tri: 'üçgen', sext: 'sekstil' };
    let t = `<table><thead><tr><th>Draconic</th><th>Açı</th><th>Doğum</th><th class="r">Orb</th></tr></thead><tbody>`;
    for (const x of as.slice(0, 30)) t += `<tr><td>${G(x.a)}${x.a === 'ASC' ? 'Yükselen' : NM(x.a)}</td><td>${AN[x.asp]}</td><td>${G(x.b)}${x.b === 'ASC' ? 'Yükselen' : NM(x.b)}</td><td class="r">${n1(x.dev)}°</td></tr>`;
    $('#dr-asp').innerHTML = as.length ? t + '</tbody></table>' : '<p class="muted">Orb içinde açı yok.</p>';
  }

  // ------------------------------------------------------------ güneş ve ay dönüşü
  const DON_ST = { sy: null, ly: 0 };
  function donTable(c) {
    let h = `<table><thead><tr><th>Nokta</th><th>Konum</th><th class="r">Dönüş evi</th><th class="r">Doğum evi</th></tr></thead><tbody>`;
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode']) { const t = c.pts[k]; if (t) h += `<tr><td>${G(k)}${NM(k)}</td><td>${posL(t.lon)}${t.retro ? ' <span class="muted">geri</span>' : ''}</td><td class="r">${t.house}</td><td class="r">${t.natalHouse}</td></tr>`; }
    return h + `<tr><td>Yükselen</td><td>${posL(c.houses.asc)}</td><td class="r">1</td><td class="r">${c.natalHouseOfAsc}</td></tr></tbody></table>`;
  }
  function donContacts(kind, c, id, note) {
    const el = $('#' + id); if (!el) return;
    const hits = Y.returnContacts(kind, N, c).slice(0, 12), nm = k => k === 'ASC' ? 'Yükselen' : k === 'MC' ? 'MC' : NM(k), gl = k => (k === 'ASC' || k === 'MC') ? '' : G(k);
    const items = hits.map((x, i) => { const ad = AN_TR[x.asp] || aspN(x.asp), t = `Dönüş ${gl(x.a)}${nm(x.a)} ${aspG(x.asp)} doğum ${gl(x.b)}${nm(x.b)}`; return { row: [t, `${ad} <span class="muted">${n1(x.dev)}°</span>`], card: zqCard('don' + id, 'c' + i, t, `${ad} · sapma ${n1(x.dev)}°`, x.text) }; });
    if (!items.length) items.push({ row: ['—', 'Temas yok'], card: zqCard('don' + id, 'yok', 'Temas yok', 'Doğum haritanla', 'Dönüş gezegenleri doğum noktalarıyla dar orbda temas kurmuyor; bu dönem doğum haritandaki temalara doğrudan dokunmuyor, daha çok ev değişimlerinin gösterdiği alanlarda yaşanıyor.') });
    const rows = items.map((it, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git">${it.row.map(x => `<td>${x}</td>`).join('')}</tr>`).join('');
    el.innerHTML = `<div class="block lun-l"><span class="kicker">Dönüşten doğuma</span><h3>Doğum haritanla temaslar</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr><th>Çift</th><th>Açı</th></tr></thead><tbody>${rows}</tbody></table></div>${note || ''}</div><div class="block lun-r"><span class="kicker">Okuma</span><h3>Temasların okuması</h3><div class="zq-deck">${items.map(it => it.card).join('')}</div></div>`;
    lunWire(el);
  }
  function donHouses(c, id, per) {
    const el = $('#' + id); if (!el) return;
    const items = [];
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode']) {
      const t = c.pts[k]; if (!t || t.house === t.natalHouse) continue;
      const nh = t.natalHouse, dh = t.house, H = Y.HOUSE;
      items.push({ row: [`${G(k)}${NM(k)}`, `${nh}. ev → ${dh}. ev`], card: zqCard('don' + id, k, `${G(k)}${NM(k)}`, `${nh}. ev → ${dh}. ev`, `Doğum haritanda ${nh}. evde (${H[nh].short}) durur; ${per} ${dh}. eve (${H[dh].short}) geçer: ${PP(k)} bu dönemde ${H[dh].topic} alanına kayar.`) });
    }
    if (c.natalHouseOfAsc !== 1) items.unshift({ row: ['Yükselen', `${c.natalHouseOfAsc}. ev → 1. ev`], card: zqCard('don' + id, 'ASC', 'Yükselen', `${c.natalHouseOfAsc}. ev → 1. ev`, `Dönüşün Yükselen’i doğum haritanın ${c.natalHouseOfAsc}. evine (${Y.HOUSE[c.natalHouseOfAsc].short}) düşer: ${per} gündelik yüz ve ilk izlenim ${Y.HOUSE[c.natalHouseOfAsc].topic} alanından kurulur.`) });
    if (!items.length) items.push({ row: ['—', 'Ev değişmedi'], card: zqCard('don' + id, 'yok', 'Değişim yok', 'Dönüş evleri', 'Hiçbir gezegen doğum evinden başka bir eve geçmedi; bu dönüş doğum haritasındaki ev düzenini aynen sürdürür.') });
    const rows = items.map((it, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git">${it.row.map(x => `<td>${x}</td>`).join('')}</tr>`).join('');
    el.innerHTML = `<div class="block lun-l"><span class="kicker">Doğum evinden dönüş evine</span><h3>Ev değişimleri</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr><th>Nokta</th><th>Değişim</th></tr></thead><tbody>${rows}</tbody></table></div></div><div class="block lun-r"><span class="kicker">Okuma</span><h3>Ev değişimlerinin okuması</h3><div class="zq-deck">${items.map(it => it.card).join('')}</div></div>`;
    lunWire(el);
  }
  function renderDonus() {
    if (!HAS || !$('#sd-ct')) return;
    renderPSR(NOW);
    const so = srOpts(), noT = S.noTime === '1';
    const note = noT ? '<p class="note">Doğum saatini bilmediğin için dönüş haritasının evleri doğum evlerine göre yaklaşıktır; Yükselen ve ev yorumlarına temkinli bak.</p>' : '';
    // güneş dönüşü
    const y0 = D(NOW).getFullYear(), ys = [y0 - 1, y0, y0 + 1, y0 + 2].map(y => ({ y, sr: C.solarReturn(N, y, so.srLat, so.srLon, S.hsys) })).filter(x => x.sr);
    if (DON_ST.sy == null) { const cur = ys.filter(x => x.sr.ut <= NOW).pop(); DON_ST.sy = cur ? cur.y : y0; }
    $('#sd-sel').innerHTML = ys.map(x => `<option value="${x.y}"${x.y === DON_ST.sy ? ' selected' : ''}>${x.y} dönüşü · ${fdl(x.sr.ut)}${x.sr.ut <= NOW && (ys.find(z => z.y === x.y + 1) || { sr: { ut: Infinity } }).sr.ut > NOW ? ' (şimdiki yıl)' : ''}</option>`).join('');
    const sy = ys.find(x => x.y === DON_ST.sy) || ys[0];
    if (sy) {
      const sr = sy.sr;
      donContacts('year', sr, 'sd-ct', note);
      $('#sd-wheel').innerHTML = wheel(sr, null, `${sy.y} Güneş dönüşü çarkı`);
      $('#sd-cap').textContent = `${sy.y} Güneş dönüşü: ${fdt(sr.ut)}.`;
      donHouses(sr, 'sd-hs', 'bu yıl');
      { const w = $('#sd-wheel svg'), T = w && window.SemWheelTables ? window.SemWheelTables(w.dataset.wid, 12) : null; $('#sd-asp').innerHTML = T ? T.asp : ''; }
    }
    // ay dönüşü
    const lr = C.lunarReturns(N, NOW, so.srLat, so.srLon, S.hsys), list = [lr.prev, lr.next].filter(Boolean);
    if (!list.length) { $('#ld-ct').innerHTML = '<p class="muted">Ay dönüşü hesaplanamadı.</p>'; return; }
    DON_ST.ly = Math.min(DON_ST.ly, list.length - 1);
    $('#ld-sel').innerHTML = list.map((c, i) => `<option value="${i}"${i === DON_ST.ly ? ' selected' : ''}>${fdl(c.ut)}${c === lr.prev ? ' (şimdiki ay)' : ' (sonraki)'}</option>`).join('');
    const c = list[DON_ST.ly];
    donContacts('month', c, 'ld-ct', note);
    { const el = $('#ld-sum'); if (el) el.innerHTML = `<p>Bu ayın dönüş Yükselen’i ${posL(c.houses.asc)} (haritanın ${c.natalHouseOfAsc}. evi),<br>MC’si ${posL(c.houses.mc)} (haritanın ${C.houseOf(c.houses.mc, N.houses.cusps)}. evi).<br>Dönüş Güneş’i ${posL(c.pts.Sun.lon)}.</p><p class="meta">${fdt(c.ut)} · ${esc(S.srPlace || 'dönüş yeri')}</p>`; }
    $('#ld-wheel').innerHTML = wheel(c, null, 'Ay dönüşü çarkı');
    $('#ld-cap').textContent = `Ay dönüşü: ${fdt(c.ut)}.`;
    donHouses(c, 'ld-hs', 'bu ay');
    { const w = $('#ld-wheel svg'), T = w && window.SemWheelTables ? window.SemWheelTables(w.dataset.wid, 12) : null; $('#ld-asp').innerHTML = T ? T.asp : ''; }
  }

  function renderUranyen() {
    if (!$('#ura-dial')) return;
    if (!URA_ST.init) { URA_ST.init = 1; uraDialSetup(); }
    const F = C.uranianFactors(N, URA_ST.tnp);
    URA_ST.F = F;
    const fk = k => F.find(x => x.key === k);
    if (URA_ST.ptr == null) { const m = fk(URA_ST.key) || fk('MC'); URA_ST.ptr = C.norm(m.lon) % URA_ST.dial; }
    const orb = URA_ST.orb, M = URA_ST.dial / 2;
    $('#ura-pt').max = String(URA_ST.dial - 0.25);
    const cap = $('#ura-dcap'); if (cap) cap.textContent = `${URA_ST.dial}° kadran. Kırmızı işaretçinin iki ucu (0° ve ${URA_ST.dial / 2}°) aynı ekseni gösterir; kesikli çizgiler ${URA_ST.dial / 4}° eksenidir. Kısaltmalar: KU Kupido, HA Hades, ZE Zeus, KR Kronos, AP Apollon, AD Admetos, VU Vulkanus, PO Poseidon.`;
    $('#ura-dial').innerHTML = dialSvg(F, URA_ST.ptr, orb);
    $('#ura-pt').value = String(Math.round(URA_ST.ptr * 4) / 4);
    $('#ura-ptv').textContent = `${dialPos(URA_ST.ptr)} (${modName(URA_ST.ptr)})${URA_ST.key ? ' · ' + uN(URA_ST.key) : ''}`;
    // ağaç
    const tree = C.midpointTree(F, URA_ST.ptr, orb, M, URA_ST.key);
    $('#ura-tree-h').innerHTML = URA_ST.key ? `${uG(URA_ST.key)}${uN(URA_ST.key)} = …` : `${dialPos(URA_ST.ptr)} = …`;
    const rows = tree.direct.map(x => `<div class="row"><span class="dv">${devTxt(x.dev)}</span><span>= ${uG(x.key)}${uN(x.key)}${URA_ST.key ? ` <span class="muted">(${ASP8(C.sdiff(fk(x.key).lon, fk(URA_ST.key).lon))})</span>` : ''}</span></div>`)
      .concat(tree.mids.map(x => `<div class="row"><span class="dv">${devTxt(x.dev)}</span><span>= ${uG(x.a)}${uN(x.a)}/${uG(x.b)}${uN(x.b)}<br><span class="muted" style="font-size:15px">${esc(Y.uraTheme(x.a, x.b))}</span></span></div>`));
    if (rows.length) pager($('#ura-tree'), rows, 5, sl => `<div class="tree">${sl.join('')}</div>`, 'tree'); else $('#ura-tree').innerHTML = '<p class="muted">Bu noktada orb içinde başka etken ya da orta nokta yok.</p>';
    const sa = C.uranianArcEvents(N, F, NOW - 1096, NOW + 1096, M);
    // kişisel resimler
    const pics = C.uranianPictures(F, orb, M);
    const pers = ['MC', 'Sun', 'Moon', 'ASC', 'NorthNode', 'AriesPoint'].map(c => ({ c, list: pics.filter(p => p.c === c) })).filter(g => g.list.length);
    const pic = p => `<article class="entry pr-${Math.abs(p.dev) <= 0.25 ? 3 : Math.abs(p.dev) <= 0.6 ? 2 : 1}"><header class="entry-h"><span class="entry-t">${uG(p.a)}${uN(p.a)}/${uG(p.b)}${uN(p.b)} = ${uN(p.c)}</span><span class="leader" aria-hidden="true"></span><time>${devTxt(p.dev)}</time></header><p class="entry-p">${Y.uraPicture(p.a, p.b, p.c)}</p><p class="entry-n"><span class="sc">${uN(p.c)} resimleri</span></p></article>`;
    // Orb · Olay · Tarih: solda tıklanabilir liste, sağda yorum (kişisel, kişisel olmayan ve transit listeleri)
    const uraSplit = (el, kick, h3, items, rh3, empty) => {
      el.innerHTML = items.length ? lunSplitHtml(kick, h3, ['Orb', 'Olay', 'Tarih'], items, 'Okuma', rh3, 10, 0) : `<p class="muted">${empty}</p>`;
      el.querySelectorAll('.lun-pg').forEach(x => { x.dataset.unit = 'n'; });
      lunWire(el);
    };
    const pickHit = hs => { const up = hs.filter(e => e.ut >= NOW - 1).sort((x, y) => x.ut - y.ut)[0]; return up || hs.slice().sort((x, y) => y.ut - x.ut)[0] || null; };
    // Önce resmin kendi orta noktasına (a/b) gelen güneş arkı teması; yoksa resmi tamamlayan noktaya gelen temas
    const nextHit = (p, keys) => pickHit(sa.filter(e => e.kind !== 'f' && ((e.a === p.a && e.b === p.b) || (e.a === p.b && e.b === p.a)))) || pickHit(sa.filter(e => keys.includes(e.key) || (e.kind !== 'f' && (keys.includes(e.a) || keys.includes(e.b)))));
    const picItem = (p, layer, idx, keys) => {
      const hit = nextHit(p, keys), nm = `${uN(p.a)}/${uN(p.b)} = ${uN(p.c)}`, dts = hit ? fdxl(hit.ut) : '—', past = hit && hit.ut < NOW - 1;
      return { row: [devTxt(p.dev), `${uG(p.a)}${uN(p.a)}/${uG(p.b)}${uN(p.b)} = ${uN(p.c)}`, past ? `<span class="muted">${dts}</span>` : dts],
        card: zqCard(layer, idx, nm, `Orb ${devTxt(p.dev)} · ${uN(p.c)} resimleri${hit ? ' · ' + (past ? 'son temas ' : 'sonraki temas ') + dts : ''}`, Y.uraPicture(p.a, p.b, p.c)) };
    };
    { const items = []; pers.forEach(g => g.list.forEach(p => items.push(picItem(p, 'ura', items.length, [p.c]))));
      uraSplit($('#ura-pers'), 'Kişisel noktalar', 'Gezegen resimleri ve yorumları', items, 'Resmin yorumu', 'Orb içinde kişisel noktaya değen resim yok.'); }
    // diğer resimler
    const others = pics.filter(p => !C.URA_PERSONAL.includes(p.c));
    // Sayfalı liste: öğeleri n'şerli sayfalara böler, altta önceki/sonraki koyar
    function pager(el, items, n, draw, key) {
      const pages = Math.max(1, Math.ceil(items.length / n));
      URA_ST.pg = URA_ST.pg || {};
      URA_ST.pg[key] = Math.min(URA_ST.pg[key] || 0, pages - 1);
      const go = () => {
        const pg = URA_ST.pg[key], sl = items.slice(pg * n, pg * n + n);
        el.innerHTML = draw(sl) + (pages > 1 ? `<nav style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px"><button type="button" class="btn" style="flex:1;width:auto" data-op="-1"${pg === 0 ? ' disabled' : ''}>← Önceki</button><span class="muted" style="white-space:nowrap">${pg * n + 1}–${pg * n + sl.length} / ${items.length}</span><button type="button" class="btn" style="flex:1;width:auto" data-op="1"${pg >= pages - 1 ? ' disabled' : ''}>Sonraki →</button></nav>` : '');
        for (const b of el.querySelectorAll('[data-op]')) b.addEventListener('click', () => { URA_ST.pg[key] += +b.dataset.op; go(); });
      };
      go();
    }
    { const items = []; others.slice().sort((x, y) => Math.abs(x.dev) - Math.abs(y.dev)).slice(0, 60).forEach(p => items.push(picItem(p, 'uraall', items.length, [p.a, p.b, p.c])));
      uraSplit($('#ura-all'), 'Diğer resimler', 'Kişisel olmayan gezegen resimleri', items, 'Resmin yorumu', 'Orb içinde başka resim yok.'); }
    // etkenler
    { const seq0 = F.map(x => ({ x, d: C.norm(x.lon) % URA_ST.dial })).sort((p, q) => p.d - q.d);
      // döngüyü açan: Koç noktası dışındaki ilk nokta; yalnız açan ve kapatan gösterilir
      const op = seq0.find(o => o.x.key !== 'AriesPoint'), cl = seq0[seq0.length - 1];
      const seq = op && cl && op !== cl ? [op, cl] : seq0.slice(0, 1);
      $('#ura-fac').innerHTML = `<ol class="dek-seq">${seq.map((o, i) => `<li data-k="${o.x.key}" tabindex="0" role="button" class="${URA_ST.key === o.x.key ? 'on' : ''}"><div>${uG(o.x.key)}<b>${uN(o.x.key)}</b> ${dialPos(o.x.lon)} <span class="muted">${modName(o.x.lon)}</span><br><span class="muted">${posL(o.x.lon)}</span>${i === 0 ? '<br><b class="red">döngüyü açan</b>' : i === seq.length - 1 ? '<br><b class="red">döngüyü kapatan</b>' : ''}</div></li>`).join('')}</ol>`; }
    { const fe = $('#ura-fac'); if (!fe._w) { fe._w = 1; const go = ev => { const li = ev.target.closest('li[data-k]'); if (li) uraPick(li.dataset.k); }; fe.addEventListener('click', go); fe.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(ev); } }); } }
    // güneş arkı
    const saDraw = e => {
      const t = e.kind === 'f' ? `${uG(e.dir)}${uN(e.dir)} → haritandaki ${uG(e.key)}${uN(e.key)}` : `${uG(e.dir)}${uN(e.dir)} → haritandaki ${uG(e.a)}${uN(e.a)}/${uG(e.b)}${uN(e.b)}`;
      return `<article class="entry pr-${e.kind === 'f' ? 2 : 1}${e.ut < NOW - 1 ? ' past' : ''}"><header class="entry-h"><span class="entry-t">${t}</span><span class="leader" aria-hidden="true"></span><time>${fdxl(e.ut)}</time></header><p class="entry-p">${Y.uraArcText(e)}</p><p class="entry-n"><span class="sc">Uranyen · güneş arkı</span>${e.ut >= NOW - 1 ? jaddBtn(Object.assign({ tech: 'sa' }, e), plain(t), 'sa') : ''}</p></article>`;
    };
    { // önceki 36 + sonraki 36 ay, her 12 ay bir sayfa (açılışta bugünü içeren sayfa)
      const pgOf = e => Math.min(5, Math.max(0, Math.floor((e.ut - NOW) / 365.25) + 3));
      const cnt = [0, 0, 0, 0, 0, 0]; sa.forEach(e => { cnt[pgOf(e)]++; });
      URA_ST.pg = URA_ST.pg || {};
      const cur = URA_ST.pg.sa = Math.min(5, URA_ST.pg.sa == null ? 3 : URA_ST.pg.sa);
      const el = $('#ura-sa'), sl = sa.filter(e => pgOf(e) === cur);
      const lab = ['Önceki 25–36. ay', 'Önceki 13–24. ay', 'Önceki 12 ay', 'İlk 12 ay', '13–24. ay', '25–36. ay'];
      el.innerHTML = (sl.length ? sl.map(saDraw).join('') : '<p class="muted">Bu on iki ayda tam temas yok.</p>')
        + `<nav style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px"><button type="button" class="btn" style="flex:1;width:auto" data-op="-1"${cur === 0 ? ' disabled' : ''}>← Önceki 12 ay</button><span class="muted" style="white-space:nowrap">${lab[cur]} · ${cnt[cur]} temas</span><button type="button" class="btn" style="flex:1;width:auto" data-op="1"${cur >= 5 ? ' disabled' : ''}>Sonraki 12 ay →</button></nav>`;
      for (const bt of el.querySelectorAll('[data-op]')) bt.addEventListener('click', () => { URA_ST.pg.sa = cur + +bt.dataset.op; renderUranyen(); });
    }
    // transit
    const tr = C.uranianTransits(N, F, NOW, orb, M);
    { const items = tr.map((e, ix) => {
        const tgt = e.kind === 'f' ? `${uG(e.key)}${uN(e.key)}` : `${uG(e.a)}${uN(e.a)}/${uG(e.b)}${uN(e.b)}`;
        const tgn = e.kind === 'f' ? uN(e.key) : `${uN(e.a)}/${uN(e.b)}`;
        // kesin temas: dev = 0 olduğu an; Newton adımlarıyla (yaklaşıyorsa ileri, uzaklaşıyorsa geri)
        let ut = NOW, ok = true;
        for (let s = 0; s < 12 && ok; s++) { const sp = C.bodySpeed(e.body, ut); if (Math.abs(sp) < 1e-3) { ok = false; break; } const d = C.dmod(C.bodyLon(e.body, ut), e.lon, M); ut -= Math.max(-40, Math.min(40, d / sp)); if (Math.abs(ut - NOW) > 400) ok = false; }
        if (ok && Math.abs(C.dmod(C.bodyLon(e.body, ut), e.lon, M)) > 0.01) ok = false;
        const dts = ok ? fdxl(ut) : '—', past = ok && ut < NOW - 1;
        return { row: [devTxt(e.dev), `${G(e.body)}${SH(e.body)} → ${tgt}`, past ? `<span class="muted">${dts}</span>` : dts],
          card: zqCard('uratr', ix, `${NM(e.body)} → ${tgn}`, `Orb ${devTxt(e.dev)} · ${e.applying ? 'yaklaşıyor' : 'uzaklaşıyor'}${ok ? ' · ' + (past ? 'kesin temas ' : 'kesin temas ') + dts : ''}`, Y.uraTransitText(e)) };
      });
      uraSplit($('#ura-tr'), 'Transit', 'Şu an kadranda', items, 'Temasın yorumu', 'Şu an orb içinde temas yok.'); }
  }
  function uraPick(k) {
    const F = URA_ST.F || C.uranianFactors(N, URA_ST.tnp), x = F.find(f => f.key === k);
    if (!x) return;
    URA_ST.key = k; URA_ST.ptr = C.norm(x.lon) % URA_ST.dial; renderUranyen();
  }

  // ------------------------------------------------------------ akış
  function scheduleEvents() {
    EV = null; renderCalendar(); renderYearBlocks(); renderReport();
    // Yıllık olay hesabı (~1–3 sn) parça parça çalışır; aralarda tarayıcı dokunuşlara ve kaydırmaya yanıt verir.
    // Aynı gün ve aynı harita için sonuç tarayıcıda saklanır: dönen ziyaretçide 1–3 sn’lik hesap atlanır.
    const dayK = Math.floor(NOW), tok = (scheduleEvents._tok = (scheduleEvents._tok || 0) + 1), nat = N, u0 = dayK - 0.5, u1 = dayK + 366.5;
    const evVer = (([...document.scripts].find(x => /app\.js/.test(x.src)) || {}).src || '').split('?v=')[1] || '0';
    const evKey = 'semaname.ev|' + evVer + '|' + chartSig() + '|' + dayK;
    let parts = null, acc = [], i = 0;
    const done = () => {
      renderCalendar(); renderYearBlocks(); renderReport(); restoreSynth('y:12', $('#synth-year'));
      try { renderBugun(); } catch (err) { console.error(err); }
      try { renderBuAy(); } catch (err) { console.error(err); }
    };
    const step = () => {
      if (tok !== scheduleEvents._tok) return;
      try {
        if (!parts) parts = C.eventParts ? C.eventParts(nat, u0, u1) : [() => C.allEvents(nat, u0, u1)];
        acc = acc.concat(parts[i]());
        if (++i < parts.length) { setTimeout(step, 0); return; }
        EV = C.finishEvents ? C.finishEvents(nat, acc) : acc;
        try { for (const k of Object.keys(localStorage)) if (k.startsWith('semaname.ev|')) localStorage.removeItem(k); localStorage.setItem(evKey, JSON.stringify(EV)); } catch (err) { /* kota dolu: sorun değil */ }
      } catch (err) { EV = []; console.error(err); }
      done();
    };
    try { const c = localStorage.getItem(evKey); if (c) { const a = JSON.parse(c); if (Array.isArray(a) && a.length) { setTimeout(() => { if (tok !== scheduleEvents._tok) return; EV = a; done(); }, 0); return; } } } catch (err) { /* önbellek yoksa hesapla */ }
    setTimeout(step, 40);
  }
  // Teknik açıklamalar: her bölüm solda terim listesi, sağda açıklama destesi
  function buildGlossary() {
    const root = document.querySelector('#tab-aciklamalar .glossary'); if (!root || root.dataset.built) return;
    root.dataset.built = '1';
    const groups = []; let cur = null;
    for (const n of Array.from(root.children)) {
      if (n.tagName === 'H3') { cur = { h: n, nodes: [] }; groups.push(cur); } else if (cur) cur.nodes.push(n);
    }
    groups.forEach((g, gi) => {
      const items = [];
      for (const n of g.nodes) {
        const b = n.tagName === 'P' && n.firstElementChild && n.firstElementChild.tagName === 'B' ? n.firstElementChild : null;
        if (b) { const t = b.textContent.replace(/\.\s*$/, ''); const html = n.innerHTML.replace(b.outerHTML, '').trim(); items.push({ t, html }); }
        else if (items.length) items[items.length - 1].html += '\n' + (n.tagName === 'UL' ? Array.from(n.children).map(li => li.innerHTML).join('\n') : n.innerHTML);
      }
      if (items.length < 2) return;
      const its = items.map((it, i) => { const plain = it.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return { row: [esc(it.t)], card: zqCard('gl' + gi, i, esc(it.t), '', it.html) }; });
      const host = document.createElement('div'); host.className = 'gl-split';
      host.innerHTML = lunSplitHtml('Teknik açıklamalar', g.h.textContent, ['Terim'], its, 'Açıklama', 'Terimin anlatımı');
      for (const n of g.nodes) n.remove();
      g.h.replaceWith(host); lunWire(host);
    });
  }
  function renderAll() {
    renderHeader(); renderWelcome(); renderLords(); renderOverview(); renderNatal(); renderPeriods(); renderLunations();
    URA_ST.ptr = null; URA_ST.key = 'MC';
    for (const f of [renderHuber, renderUranyen, renderHarmonik, renderPersona, renderSentez, renderDraconic, renderHD, renderIChing, renderGK, renderNum, renderSK, renderKD, renderKZ, renderKR, renderKI, renderKU, renderDonus, renderDataViews, renderBugun, renderDunya, renderBuAy, applyGate]) { try { f(); } catch (err) { console.error(err); } }
    TEST_DIRTY = true; SERIES = null; if (!$('#tab-test').hidden) renderTestPanel();
    if (Q_UT == null) { Q_UT = NOW; setQInputs(NOW); }
    renderQuery(Q_UT); fillForm(); updateSynthUI(); $('#rp-name').value = S.name || '';
    scheduleEvents();
  }
  // ------------------------------------------------------------ an seç (horary)
  const AN_BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  function anSetInputs(ut) {
    const d = D(ut), p = n => String(n).padStart(2, '0');
    $('#an-date').value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    $('#an-time').value = `${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function anUt() {
    const v = $('#an-date').value, t = $('#an-time').value || '12:00';
    if (!v) return NOW;
    const [y, m, d] = v.split('-').map(Number), [hh, mm] = t.split(':').map(Number);
    return C.utFromDate(new Date(y, m - 1, d, hh, mm));
  }
  function anState(c, k) {
    const p = c.pts[k], d = c.dig[k] || {}, bits = [];
    if (d.domicile) bits.push('kendi evinde'); if (d.exalt) bits.push('yücelimde'); if (d.trip && !d.domicile && !d.exalt) bits.push('üçlük yöneticisi olarak destekli');
    if (d.detriment) bits.push('zarar burcunda'); if (d.fall) bits.push('düşüşte');
    if (d.peregrine) bits.push('peregrin (burcunda hiçbir ağırlığı yok)');
    if (p.retro) bits.push('geri hareketli');
    if (k !== 'Sun' && Math.abs(C.sdiff(p.lon, c.pts.Sun.lon)) < 8.5) bits.push('Güneş’e çok yakın (yanık)');
    const strong = d.domicile || d.exalt, weak = d.detriment || d.fall || d.peregrine;
    return { bits, tone: strong ? 'güçlü' : weak ? 'zayıf' : 'orta' };
  }
  function renderAn() {
    if (!$('#an-city')) return;
    const sel = $('#an-city'), hs = $('#an-house');
    if (!sel.options.length) {
      sel.innerHTML = `<optgroup label="Türkiye">${CITIES.filter(c => c[3]).map(c => `<option>${esc(c[0])}</option>`).join('')}</optgroup><optgroup label="Dünya">${CITIES.filter(c => !c[3]).map(c => `<option>${esc(c[0])}</option>`).join('')}</optgroup>`;
      sel.value = 'İstanbul';
      hs.innerHTML = Y.HOUSE.slice(1).map((h, i) => `<option value="${i + 1}">${i + 1}. ev · ${esc(h.short)}</option>`).join('');
      hs.value = '7';
      anSetInputs(NOW);
    }
    const ut = anUt(), city = cityOf(sel.value) || CITIES[0], q = +hs.value || 7;
    const c = C.chart({ ut, lat: city[1], lon: city[2], hsys: S.hsys || 'P' });
    $('#an-wheel').innerHTML = wheel(c, null, 'Soru anının haritası');
    const qt = ($('#an-q').value || '').trim();
    $('#an-cap').textContent = `${qt ? qt + ' · ' : ''}${fdt(ut)} · ${city[0]} · Yükselen ${C.SIGNS[C.signOf(c.houses.asc)]}`;
    // yoruma elverişlilik
    const chk = [], ascDeg = c.houses.asc % 30, moon = c.pts.Moon;
    let voc = null; try { voc = C.moonVOC(ut); } catch (err) { console.error(err); }
    const ok = t => chk.push(['ok', t]), warn = t => chk.push(['warn', t]);
    if (ascDeg < 3) warn(`Yükselen ${C.SIGNS[C.signOf(c.houses.asc)]} burcunun ilk derecelerinde (${dms(c.houses.asc).t}). Gelenek buna “soru henüz olgunlaşmamış” der; konu tam netleşmemiş, bilgin eksik olabilir.`);
    else if (ascDeg > 27) warn(`Yükselen burcun son derecelerinde (${dms(c.houses.asc).t}). Gelenek buna “iş işten geçmiş olabilir” der; durumun büyük kısmı çoktan belirlenmiş olabilir.`);
    else ok(`Yükselen ${dms(c.houses.asc).t}: ne çok erken ne çok geç bir derece.`);
    if (voc && voc.voc) warn(`Ay boşlukta: ${C.SIGNS[voc.sign]} burcundan çıkana kadar (${fdt(voc.end)}) başka gezegenle tam açı yapmıyor. Gelenekte bu, sorunun çoğu zaman bir yere varmayabileceğine işaret eder.`);
    else if (voc && voc.next) ok(`Ay boşlukta değil; sıradaki açısı ${NM(voc.next.body)} ile, ${fdt(voc.next.ut)}.`);
    if (moon.lon >= 195 && moon.lon < 225) warn('Ay “Via Combusta”da (Terazi 15° ile Akrep 15° arası). Gelenekte bu bölge, Ay’ın yardım etmediği ve yargının bulanıklaştığı bir yer sayılır.');
    if (c.pts.Saturn.house === 7) warn('Satürn 7. evde. Gelenekte bu, yargıcın (astrologun) hata yapmaya açık olduğu bir işaret sayılır; sonucu daha temkinli oku.');
    $('#an-check').innerHTML = `<ul class="an-list">${chk.map(([k, t]) => `<li class="${k}"><span class="an-tag ${k}">${k === 'ok' ? 'Uygun' : 'Dikkat'}</span> ${t}</li>`).join('')}</ul>${chk.some(x => x[0] === 'warn') ? '<p class="meta">Bu işaretler soruyu geçersiz kılmaz; yorumu daha ihtiyatlı okumak gerektiğini söyler.</p>' : ''}`;
    // soran ve sorulan
    const s1 = C.signOf(c.houses.asc), r1 = C.RULER[s1];
    const r2 = q === 1 ? 'Moon' : C.RULER[C.signOf(c.houses.cusps[q])];
    const row = (lab, k, why) => { const st = anState(c, k), p = c.pts[k]; return `<div class="lord-row"><span class="sc">${lab}</span><div class="txt"><span class="head">${G(k)}${NM(k)} · ${SG(p.sign)} ${C.SIGNS[p.sign]} ${dms(p.lon).t} · ${p.house}. ev · <b>${st.tone}</b></span><p>${esc(why)}${st.bits.length ? ' Durumu: ' + esc(st.bits.join(', ')) + '.' : ' Özel bir güç ya da zayıflık işareti yok.'}</p></div></div>`; };
    $('#an-sig').innerHTML = row('Soran', r1, `Yükselen ${C.SIGNS[s1]} olduğu için soran kişiyi ${NM(r1)} temsil eder.`) +
      (r2 === r1 ? `<p class="meta">Soran ve sorulan aynı gezegen: kişi kendi durumu ya da kendi eylemi hakkında soruyor.</p>` : row('Sorulan', r2, q === 1 ? 'Soru kişinin kendisiyle ilgili olduğu için Ay ortak gösterge alınır.' : `${q}. ev (${Y.HOUSE[q].short}) ${C.SIGNS[C.signOf(c.houses.cusps[q])]} ile başladığı için bu konuyu ${NM(r2)} temsil eder.`));
    // okuma
    const out = [];
    const pa = c.pts[r1], pb = c.pts[r2];
    const hit = r1 === r2 ? null : c.aspects.find(x => (x.a === r1 && x.b === r2) || (x.a === r2 && x.b === r1));
    const nameOf = k => C.ASP[k].name.toLocaleLowerCase('tr-TR');
    if (r1 === r2) out.push('Soran ile sorulan aynı gezegen olduğu için iki taraf arasında bir bağ aramak gerekmez; cevap o gezegenin gücüne, evine ve Ay ile ilişkisine bağlıdır.');
    else if (hit) {
      const kind = C.ASP[hit.asp].kind, ap = hit.applying;
      const aName = `${NM(r1)} ile ${NM(r2)} arasında ${nameOf(hit.asp)} açısı var (orb ${n1(hit.dev)}°)`;
      if (ap === true && (kind === 'soft' || kind === 'conj')) out.push(`${aName} ve açı yaklaşıyor. Bu, istenen şeyin gerçekleşmeye doğru gittiğini düşündüren, geleneksel olarak en olumlu işaretlerden biridir.`);
      else if (ap === true) out.push(`${aName} ve açı yaklaşıyor, ama zorlayıcı bir açı. Sonuç gerçekleşebilir; ancak itiraz, gecikme ya da sürtünmeyle gelme eğilimindedir.`);
      else if (ap === false) out.push(`${aName}, ama açı uzaklaşıyor. Fırsatın bir kısmı geçmiş olabilir; konu daha önce gündeme gelmiş, şimdi gevşiyor olabilir.`);
      else out.push(`${aName}. İki gezegen arasında bir bağ var; yaklaşıp ayrıldığına bu hesapla karar veremiyoruz.`);
    } else out.push(`${NM(r1)} ile ${NM(r2)} arasında doğrudan bir açı yok. Gelenekte bu, konunun kendiliğinden ilerlemeyebileceğine ve bir aracıya ihtiyaç duyabileceğine işaret eder.`);
    if (voc && voc.next) out.push(`Ay’a bakınca: Ay, ${NM(voc.next.body)} ile ${nameOf(voc.next.asp)} yapacak (${fdt(voc.next.ut)}). Ay’ın sıradaki açısı, olayın bir sonraki adımını gösteren gösterge olarak okunur${voc.next.body === r1 || voc.next.body === r2 ? '; üstelik bu gezegen soran ya da sorulanın kendisi, bu da bağı güçlendirir' : ''}.`);
    { const pl = voc && voc.aspects ? voc.aspects.filter(x => x.ut <= ut).pop() : null; if (pl) out.push(`Ay’ın az önceki son açısı ${NM(pl.body)} ile idi (${fdt(pl.ut)}): konunun yakın geçmişini bu gezegenin konusu anlatır.`); }
    const sa = anState(c, r1), sb = r2 === r1 ? sa : anState(c, r2);
    if (sb.tone === 'güçlü') out.push(`Sorulan konunun göstergesi güçlü: konu kendi ağırlığıyla yürüyebilir.`);
    else if (sb.tone === 'zayıf') out.push(`Sorulan konunun göstergesi zayıf: konu desteğe ihtiyaç duyabilir ya da istediğin biçimde olmayabilir.`);
    if (sa.tone === 'zayıf') out.push(`Soranın göstergesi zayıf: bu süreçte kendini güçsüz ya da bilgisiz hissedebilirsin.`);
    out.push('Bu okuma Lilly’nin geleneksel horary kurallarının sadeleştirilmiş halidir; aracılar, toplanan ya da aktarılan ışık, yabancı gezegen müdahalesi gibi ayrıntılara girmez. Net bir soruyu, gerçekten merak ettiğin anda, yalnızca bir kez sormak yöntemin ruhuna uygundur.');
    $('#an-read').innerHTML = out.map(t => `<p>${t}</p>`).join('');
    // cetvel
    let t = `<table><thead><tr><th>Nokta</th><th>Konum</th><th class="r">Ev</th></tr></thead><tbody>`;
    for (const k of [...AN_BODIES, 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'ASC', 'MC']) { const p = c.pts[k]; if (!p) continue; t += `<tr><td>${G(k)}${NM(k)}</td><td>${posL(p.lon)}${p.retro ? ' <span class="muted">geri</span>' : ''}</td><td class="r">${p.house}</td></tr>`; }
    $('#an-pos').innerHTML = t + '</tbody></table>';
  }
  /* ===== Çevrimler: sinodik fazlar + Barbault endeksi ===== */
  const CV_PH = [
    ['Yeni', 'Çevrimin başlangıcı. Yön belli, biçim henüz yok; içgüdüyle atılan ilk adımlar, tohum aşaması.'],
    ['Hilal', 'Tohum toprağı zorluyor. Eskiyle sürtüşme ve kararlılık sınavı; yeni olan hâlâ kırılgan.'],
    ['İlk çeyrek', 'Eylem krizi. Kurulan ya da yıkılan şey için karar gerekir; “seç ve inşa et” fazı.'],
    ['Şişkin', 'Düzeltme ve ince ayar. Kurulan şey ayrıntıda olgunlaşır; sabır, ustalık, hazırlık.'],
    ['Dolun', 'Sonuçların göründüğü an. Karşıt iki taraf aynı odada; farkındalık, gerginlik, hasat.'],
    ['Yayılma', 'Öğrenilen ya da kurulan şey çevreye yayılır; paylaşma, öğretme, kurumlaşma.'],
    ['Son çeyrek', 'Yeniden değerlendirme krizi. Eski yapı çatırdar; neyin süreceği, neyin bırakılacağı belli olur.'],
    ['Balsamik', 'Kapanış ve hazırlık. Bırakma, tortu ve bir sonraki çevrimin sessiz tohumu.']
  ];
  /* [hızlı, yavaş, ad, yaklaşık süre, ilgi alanı] */
  const CV_PAIRS = [
    ['Moon', 'Sun', 'Ay–Güneş', '29,5 gün', 'Duygu ile irade; doğum fazı, kişinin kendini ne kadar “yeni” ya da “olgun” hissettiği.'],
    ['Mars', 'Sun', 'Güneş–Mars', '2,1 yıl', 'Eylem gücü ve irade; girişkenliğin ritmi.'],
    ['Sun', 'Uranus', 'Güneş–Uranüs', '1 yıl', 'Uyanış, bağımsız eylem ve alışılmışı sarsan yaratıcılık; isyan eğiliminin biçimi.'],
    ['Venus', 'Mars', 'Venüs–Mars', '11 ay', 'Çekim, arzu, yakın ilişkide tutku ve yaratıcılığın ritmi.'],
    ['Mercury', 'Uranus', 'Merkür–Uranüs', '116 gün', 'Özgün fikirlerin ifade biçimi; aralarında açı olsun olmasın zihnin sıra dışılığı.'],
    ['Jupiter', 'Saturn', 'Jüpiter–Satürn', '20 yıl', 'Ekonomi, kurumlar ve toplumsal yapının ritmi; kuşaklık ölçü.'],
    ['Saturn', 'Uranus', 'Satürn–Uranüs', '45 yıl', 'Düzen ile yenilik arasındaki gerilim; sistemlerin esnemesi ya da kırılması.'],
    ['Saturn', 'Neptune', 'Satürn–Neptün', '36 yıl', 'Gerçek ile ideal; kurumların inanç ve hayalle ilişkisi.'],
    ['Saturn', 'Pluto', 'Satürn–Plüton', '33 yıl', 'Güç ve yapı; sert düzenlemeler, çöküş ve yeniden kuruluş dönemleri.'],
    ['Uranus', 'Neptune', 'Uranüs–Neptün', '172 yıl', 'Kuşak ruhu; teknoloji ile ideal arasındaki uzun yay.'],
    ['Uranus', 'Pluto', 'Uranüs–Plüton', '127 yıl', 'Toplumsal sıçrama ve devrimci dönemler.'],
    ['Neptune', 'Pluto', 'Neptün–Plüton', '492 yıl', 'Uygarlığın büyük inanç dalgası; çok yavaş bir arka plan.']
  ];
  const cvAng = (a, b, ut) => C.norm(C.bodyLon(a, ut) - C.bodyLon(b, ut));
  const cvIdx = x => Math.min(7, Math.floor(x / 45));
  function cvScan(fn, step, lim, ut) {
    const i0 = fn(ut); let t = ut;
    while (t - ut < lim) {
      const t2 = t + step, j = fn(t2);
      if (j !== i0) return { ut: C.bisect(x => fn(x) === i0 ? -1 : 1, t, t2, -1), to: j };
      t = t2;
    }
    return null;
  }
  /* Kart sırası: önce hızlı gezegen (Ay, Güneş, Merkür, Venüs, Mars, Jüpiter, Satürn, Uranüs, Neptün), eşitlikte yavaş gezegen Güneş'ten Plüton'a doğru. */
  const CV_FAST = ['Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], CV_SLOW = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const cvOrd = (a, b) => { const f = CV_FAST.indexOf(a) <= CV_FAST.indexOf(b) ? [a, b] : [b, a]; return CV_FAST.indexOf(f[0]) * 20 + CV_SLOW.indexOf(f[1]); };
  /* Ortalama çevrim süreleri (gün); sıralama ve tarama adımı bundan çıkar. Venüs–Güneş ayrıca 584 gündür. */
  const CV_DAYS = { 'Moon-Sun': 29.53, 'Mercury-Uranus': 116, 'Sun-Uranus': 369.7, 'Venus-Mars': 334.6, 'Mars-Sun': 779.9, 'Jupiter-Saturn': 7253, 'Saturn-Pluto': 12200, 'Saturn-Neptune': 13110, 'Saturn-Uranus': 16590, 'Uranus-Pluto': 46460, 'Uranus-Neptune': 62600, 'Neptune-Pluto': 179700 };
  const CV_VEN_DAYS = 583.9;
  /* Tüm gezegen çiftleri: elle yazılı 12 çiftin dışındakiler ortalama dolanım sürelerinden üretilir (sinodik süre). Güneş ile Merkür ve Venüs, Merkür ile Venüs bir çevrim yapmaz (açı hep dar kalır): Venüs–Güneş ayrı evrelerle ele alınır. */
  { const PER = { Moon: 27.3217, Mercury: 87.969, Venus: 224.701, Sun: 365.2564, Mars: 686.98, Jupiter: 4332.59, Saturn: 10759.22, Uranus: 30688.5, Neptune: 60182, Pluto: 90560 },
      KW = { Moon: 'duygu ve beden', Sun: 'kimlik ve irade', Mercury: 'zihin ve söz', Venus: 'sevgi ve değer', Mars: 'eylem ve öfke', Jupiter: 'büyüme ve şans', Saturn: 'sorumluluk ve sınır', Uranus: 'yenilik ve kopuş', Neptune: 'hayal ve inanç', Pluto: 'güç ve dönüşüm' },
      NO = new Set(['Mercury-Sun', 'Sun-Mercury', 'Venus-Sun', 'Sun-Venus', 'Mercury-Venus', 'Venus-Mercury']),
      have = new Set(CV_PAIRS.map(q => [q[0], q[1]].sort().join('|'))), ks = Object.keys(PER).sort((a, b) => PER[a] - PER[b]);
    const dur = d => d < 60 ? `${Math.round(d)} gün` : d < 730 ? `${Math.round(d / 30.44)} ay` : `${String(Math.round(d / 36.525) / 10).replace('.', ',')} yıl`;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = ks[i], b = ks[j]; if (NO.has(a + '-' + b) || have.has([a, b].sort().join('|'))) continue;
      const d = 1 / Math.abs(1 / PER[a] - 1 / PER[b]);
      CV_PAIRS.push([a, b, `${C.NAMES[a]}–${C.NAMES[b]}`, dur(d), `${KW[a][0].toLocaleUpperCase('tr')}${KW[a].slice(1)} ile ${KW[b]} arasındaki ilişkinin ritmi.`]);
      CV_DAYS[a + '-' + b] = d;
    }
  }

  // Adım, sürenin altıda biri değil yüzde biri kadardır: tarama yüzlerce adımda biter, kesin an ikiye bölmeyle bulunur.
  const cvStep = days => Math.min(60, Math.max(0.25, days / 600));
  function cvNext(a, b, ut) {
    const days = CV_DAYS[a + '-' + b] || 365;
    return cvScan(x => cvIdx(cvAng(a, b, x)), cvStep(days), days * 0.8, ut);
  }
  /* Venüs: 7 evre (doğu/batı, geri/ileri, Güneş'ten hızlı/yavaş) */
  function cvVenusIdx(ut) { return cvVenusFrom(C.sdiff(C.bodyLon('Venus', ut), C.bodyLon('Sun', ut)), C.bodySpeed('Venus', ut), C.bodySpeed('Sun', ut)); }
  function cvVenusFrom(e, sv, ss) {
    if (sv < 0) return e > 0 ? 0 : 6;
    if (Math.abs(e) < 10) return 3;
    if (e > 0) return sv > ss ? 2 : 1;
    return sv > ss ? 4 : 5;
  }
  const CV_VEN = [
    ['Afrodit', 'Geri hareketli, akşam tarafında (Güneş’in doğusunda)', 'İçgüdüyle atılan adım, yoğunluk ve bağımsızlık; uzun soluklu bağ kurmak zorlayabilir.'],
    ['Athena', 'İleri hareketli, doğuda, Güneş’ten yavaş', 'Özgürlük, strateji ve keskin akıl; ilişkiye aniden girer, bağımsızlığını korur, doğrudanlığı sürtüşme yaratabilir.'],
    ['Artemis', 'İleri hareketli, doğuda, Güneş’ten hızlı', 'Ne istediğini bilen, avcı sezgili biri; kalıcı bir bağ ister ama ortağından destek bekler.'],
    ['Hera', 'Güneş’e çok yakın (±10°), kavuşum çevresinde', 'Bağlılık, evlilik ve görünür olma; çekicilik, uyum ve ilişkinin içinde var olma ihtiyacı.'],
    ['Ceres (Demeter)', 'İleri hareketli, batıda, Güneş’ten hızlı', 'Sabır, pratik şefkat ve emek; aileye, bakıma ve duygusal dayanıklılığa yaslanır.'],
    ['Persephone', 'İleri hareketli, batıda, Güneş’ten yavaş', 'Tutku ile inziva arasında uçlar; duyusallık, yalnızlık dönemleri, derin sezgi ve olgunluk.'],
    ['Vesta (Hestia)', 'Geri hareketli, sabah tarafında (Güneş’in batısında)', 'Kutsal ocak: içe dönük amaç duygusu, ya hep ya hiç ilişki, özgünlük ve empati.']
  ];
  /* tanrı / tanrıça karşılıkları (kendi yorumum) */
  const CV_MYTH = {
    'Moon-Sun': [
      [['Zeus', 'İlk hamleyi yapan, düzeni başlatan irade; öncülük ve kurucu cesaret.'], ['Afrodit', 'Çekimle başlatan; arzu, doğrudan duygu ve sevilme isteği.']],
      [['Hermes', 'Merak, hız, aracılık; farklı olma ve kendi yolunu kurcalayarak bulma.'], ['Persephone', 'İki dünya arasında gidip gelen; kendine ait bir iç dünya ve bağımsızlık.']],
      [['Ares', 'Kendini ortaya koyma, savunma ve işe girişme gücü.'], ['Demeter', 'Besleyen ve koruyan emek; yer edinme, somut bakım.']],
      [['Apollon', 'Ölçü ve bilgi; öğrenip eksiği düzelterek ilerleme.'], ['Athena', 'Strateji ve zanaat; aklı kullanarak ustalaşma.']],
      [['Hephaistos', 'Eserin ortaya konduğu an; usta, ama kusuru da görünür.'], ['Hera', 'Bağ ve görünürlük; ortak bir yol kurma isteği.']],
      [['Poseidon', 'Derin, taşan, yayılan; bilgiyi coşkuyla çevreye taşıma.'], ['Hestia', 'Ocak ve merkez; paylaşılan sıcaklık, adanmış ve sade hizmet.']],
      [['Dionysos', 'Eski kalıbı çözen coşku; kopuş, yeniden değerlendirme ve dönüşüm.'], ['Artemis', 'Kendi yolunu seçen, mesafe koyan; vahşi bağımsızlık ve sınır çizme.']],
      [['Hades', 'Kapanış, görünmeyen olan; tortunun saklandığı yer, bırakma ve bilgelik.'], ['Hekate', 'Eşik ve kavşak bekçisi; son ile yeni arasında yol gösteren ışık.']]
    ],
    'Mars-Sun': [
      ['Dionysos', 'Macera, coşku, yaratıcı tutku ve cesaret; saflık, ani atılım, tehlikeli işler.'],
      ['Hermes', 'Çok yetenek, tasarım, bilim, buluş; eyleme geçmekte zorlanma, akıl hocası ve destek ihtiyacı.'],
      ['Ares', 'İç güç, sebat, sıkı çalışma; krizde ve sınavda her şeye rağmen kazanma, gerçekleştirmede zorluk.'],
      ['Hephaistos', 'Israr ve ustalık, olağanüstü başarı; tıkanma, güvensizlik, ilişkilerde zorlanma.'],
      ['Apollon', 'Popülerlik, yaratıcılık, üstün başarı, itibar, rahat ifade; babayla karmaşık ilişki, çok hassaslık.'],
      ['Hades', 'Gizli tutku, perde arkası çalışma, araştırma, eskiden yeni üretme; yalnızlık, ödülsüz kalma.'],
      ['Zeus', 'Güç, hepsi ya da hiç, özgünlük, akıl hocalığı, buluş, liderlik; ebeveynlerle sorun, toplumda kara koyun.'],
      ['Poseidon', 'İlham, vizyon, idealizm, sabır, zamanının ilerisinde düşünme, başarı hayatın ikinci yarısında; mantık dışı ve öngörülemez davranış.']
    ]
  };

  /* Çifte özgü faz adları ve tarifleri (sekiz faz); olmayan çiftler genel CV_PH'yi kullanır */
  const CV_PHP = {
    'Jupiter-Saturn': [
      ['Yeni olanın şoku', 'Dünyaya yeni bir şey getirme, atılım ve öncülük fazı. İki dünya arasında durmak, ilham ve eylem gücü burada yan yana; yaratıcı ve cesur ama henüz biçimsiz.'],
      ['Yaratıcı isyan', 'Başkalarından farklı olma ihtiyacı, huzursuzluk ve sıra dışı girişimler. İlginç bilgileri paylaşmayı sever; ölçüyü kaçırma eğilimi zaman zaman görülür.'],
      ['Yön değişimi', 'Kurucular, uygulayıcılar ve sistem düzeltenler. Toplumdaki doğru rolü bulma ihtiyacı öne çıkar; bozuk olanı onarmak ve geliştirmek bu fazın işi.'],
      ['Son tasarım', 'Zihnin ağır bastığı faz: toplumdaki durumu çözümleme, büyük fikirleri sunma, hedefe giden yolu çizme. Çalışma, çözüm ve plan dönemi.'],
      ['Ortak sınavlar', 'Toplumsal faz: işbirliği, genişleme ve büyük projeler. “Usta” ya da rehber rolü ve sanatsal tercihler; gerçekleştirmeye çok önem verilir.'],
      ['Yayılan etki', 'Bilginin yayıldığı ama aynı zamanda krize açık dönem. Büyük adanmışlık ve başkalarını çeken özel yetenekler; bazen tutku bağnazlığa kayar.'],
      ['Yanılsamaların kırılması', 'Aktivistler, terapistler, toplumda değişim yaratanlar. Özgürlüğe dair içgörüler getirir ve düşünme biçimi özgündür; var olan düzeni sorgular.'],
      ['Evrensel ilkeler', 'Vizyonerler, ideallere ya da geleceğe dair sonuç çıkaranlar ve uzmanlar. Bu faz bazen toplumun kurbanı olma riskini de taşır.']
    ],
    'Venus-Mars': [
      ['Âşığın atılımı', 'Başkalarına çok çekici görünmek, cazibe ve ihtişam; tek bir fikre ya da kişiye kanalize olma. Partner seçiminde sorun ve takıntıya kayma riski vardır.'],
      ['Asi yürek', 'Asi doğasıyla başkalarını çeker; bireysellik, mucitlik ve yaratıcı birleşimler. Bazen aşırıya kaçar.'],
      ['Tutku terbiyecisi', 'Çok tutkulu bir yapı; uzmanlaşan, baskın biçimde ifade eden savaşçı sanatçı. Aşk ve sanatta ayartma ve sınav dönemleri yaşar.'],
      ['Tutkunun ince ayarı', 'Tutku ve yaratıcılık hakkında özel fikirler, çözümleme ve mükemmeliyetçi hedefler. İlişkiler de sanat da sınanır.'],
      ['Baştan çıkaran sahne insanı', 'Zirveyi gerçekleştirme fazı: gerçek âşık ya da usta rolü. İlişkide veya yaratımda ya büyük başarı ya büyük başarısızlık.'],
      ['Adanmış tutku', 'Yücelmiş tutku ve yaratıcı bir fikre derin bağlılık. İlişki ya da üretim krizi ve olası bağnazlık eşlik edebilir.'],
      ['Tutkunun dönüşümü', 'Gizemi ya da tutkulu aktivizmiyle çeker; başarıdan ayrışma ve tutkuların, fikirlerin yeniden gözden geçirilmesi.'],
      ['Anlam arayışı', 'Vizyoner ve gizemli; yaratıcılığın evrensel hakikatini arar. Geri çekilme, ilişki ya da sanat uğruna fedakârlık ve ani bitiş olasılığı.']
    ],
    'Uranus-Neptune': [
      ['Büyük tutku', 'Aydınlanmaya ve ifşaya güdülenme; kişisel bir vizyonu gerçekleştirmek ve insanlığa yardım etmek için çok çalışma isteği. İnançla hareket eder, karizma ve hakikat arayışı taşır.'],
      ['Yüce sanat, uçucu düşünce', 'Sanatsal idealler, yüksek arzular, kâhince sözler ve varsayımsal fikirler; dinî ya da ruhsal temaslar.'],
      ['Ruhsal yansımalar', 'Kamusal propaganda, içgüdüsel duyarlılık ve popüler idealler; derin duygularla dolu, çok yönlü ilham ve ezoterik bilgi.'],
      ['İlham veren etki', 'Aydınlanmış zihin, hakikate dayalı eleştiri. Gizli gerçekleri özgün biçimde gün ışığına çıkarabilir ve büyük bilgelikle konuşur.'],
      ['Aydınlanma için ortaklık', 'İdealist sevgiler, ortak fikirler, ruhsal buluşmalar, özgün sanat ve ezoterik topluluklar; karşılıklı anlayış ve koordineli ses.'],
      ['İdealist ilerleme', 'Felsefenin yenilenmesi, dinî dönüşüm ve kitlelere seslenme; görüş değişimi, büyük içgörü ve inanç.'],
      ['Heyecan veren açığa çıkış', 'Onurlu, yenilikçi idealler ve ruhsal içgörüler; ani hakikat, bağımsızlık düşü ve gelecek vizyonu.'],
      ['Yüksek bilgelik', 'Anlayış yoluyla huzur, koşulsuz kabul, kâhince rüyalar, soyutlama ve metafizik; idealist vizyonlar.']
    ],
    'Sun-Uranus': [
      ['Cesurca sıra dışılık', 'Beklenmedik eylemler, dahiyane fikirler ve dürtüsellik. Kendini ve başkalarını değiştirme çabası; yüksek bağımsızlık, eksantriklik ve pervasızlık.'],
      ['Yeni popüler biçimler', 'Barışçıl devrim, özgün sanat ve müzik, sıra dışı bir sosyal çevre. Bağımsız duygular ve dizginlenmeyen keyif düşkünlüğü.'],
      ['Yaratıcı asi', 'Kamusal isyan, sıra dışı sezgi ve gizli heyecan; gece saatlerinde üretim, çalkantılı ev ortamı ve sarsıcı tepkiler.'],
      ['Devrimci tavır', 'Parlak fikirler, büyük coşku ve ani atılım. Oldukça gösterişli bir tavır, engelsiz konuşma, özgür ruh ve öngörülemezlik.'],
      ['Yeni toplum', 'Sıra dışı örgütlenmeler ve ilişkiler, ortak mucitler, yenilikçi dönüşüm. Aile içinde patlama ya da isyan olabilir.'],
      ['Alışılmadık birleşim', 'Yenilikçi felsefe, benzersizlik yoluyla başarı, büyük devrim ve derin içgörü. Düzensiz aşırılık ve birikmiş gerilim riski.'],
      ['Yeni kurallar', 'Sıra dışı otorite, hukuk ve düzeni tersine çevirme; çok bağımsız ve mucit yapı. Dengesiz deha, sorumsuz asilik, yüksek gerilim.'],
      ['Yenilikçi idealler', 'Parlak hayal gücü, ruhsal özgürlük, sıra dışı rüyalar ve zihinsel uyanıklık; idealist devrim ve ani hakikat.']
    ],
    'Mercury-Uranus': [
      ['Öncüler', 'Öznellik, fikir kanallama, yoğunluk ve öngörülemezlik. Başkalarının fikirlerini de çok özgün bulur.'],
      ['Yaratıcılar ve asiler', 'Coşkulu insanlar; kimliğini belirli fikirler üzerinden arayabilir, bazen çok radikaldir.'],
      ['Kahramanlar ve uygulayıcılar', 'Güçlü iradeyle savunulan fikirler, üretkenlik. Her zaman kabul görmez; zorlukları aştıktan sonra popülerlik gelir.'],
      ['Fikir taşıyıcıları ve çözümleyiciler', 'Özel fikirlerini gündelik yaşama kolayca katar. Vizyonu yeterince zorlamıyorsa hayal kırıklığı yaşar; popüler biçimde deney yapar.'],
      ['Entelektüel sanatçılar ve sunucular', 'Çok etkili olabilir; fikirleriyle ün kazanır. Özel yetenekler, güçlü kamuoyu ilişkisi ya da yanlış anlaşılma birlikte görülür.'],
      ['Öğretmenler ve adanmışlar', 'Fikirlerin özgünlüğüne başkalarını ikna etme isteği ve büyük adanmışlık; çok sıra dışı ya da tuhaf fikirler, eksantriklik.'],
      ['Aktivistler ve şamanlar', 'Sıra dışı zihinsel beceriler, kriz anları (fikirlerinin anlamsız olduğunu hissedebilir) ve fikirlerin dönüşümü.'],
      ['Vizyonerler', 'Bol içgörü, “çağının ilerisinde” fikirler; doğru zamanı bütün ömrü boyunca bekleyebilir. Yoğun vizyon.']
    ]
  };
  const cvPh = (p, i) => (CV_PHP[p[0] + '-' + p[1]] || CV_PH)[i];
  const CV_MOONX = [
    ['Yang (eylem)', '1', 'Kader Çarkı, İmparatoriçe, Mecnun (Deli)'],
    ['Yin (tepki)', '5', 'Büyücü, Aziz'],
    ['Yang (eylem)', '4', 'Güç, İmparator, Yıkılan Kule'],
    ['Yin (tepki)', '8', 'Savaş Arabası, Güneş, Dünya'],
    ['Yang (eylem)', '2', 'Aşıklar, Adalet'],
    ['Yin (tepki)', '3 ve 9', 'Ermiş, Ay'],
    ['Yang (eylem)', '11, 22, 33', 'Azize, Şeytan, Yıldız'],
    ['Yin (tepki)', '7', 'Mahkeme, Ölüm, Asılan Adam']
  ];
  const cvMythBlock = (key, i) => {
    const m = CV_MYTH[key]; if (!m) return '';
    const row = ([n, t]) => `<li><b>${n}</b> — ${t}</li>`;
    const x = key === 'Moon-Sun' ? `<li class="muted">Kutup: ${CV_MOONX[i][0]} · yaşam yolu sayısı ${CV_MOONX[i][1]} · tarot: ${CV_MOONX[i][2]}</li>` : '';
    return `<ul class="cv-myth">${Array.isArray(m[i][0]) ? m[i].map(row).join('') : row(m[i])}${x}</ul>`;
  };
  function cvPrev(a, b, ut) { /* son kavuşum (çevrimin başı) */
    const days = CV_DAYS[a + '-' + b] || 365, step = cvStep(days), lim = days * 1.4;
    let t = ut, q = cvAng(a, b, t);
    while (ut - t < lim) {
      const t2 = t - step, q2 = cvAng(a, b, t2);
      if (q2 > 300 && q < 60 && (q2 - q) > 240) {
        const f = x => { const z = cvAng(a, b, x); return z > 180 ? -1 : 1; };
        return C.bisect(f, t2, t, -1);
      }
      t = t2; q = q2;
    }
    return null;
  }
  const cvFmt = ut => { const d = D(ut); return d.getFullYear() > 2200 || d.getFullYear() < 1000 ? String(d.getFullYear()) : ut - NOW > 365 * 3 || NOW - ut > 365 * 3 ? F.my.format(d) : F.dml.format(d) + ' ' + d.getFullYear(); };
  let CV_BARB = null;
  function cvBarb() {
    if (CV_BARB) return CV_BARB;
    const B = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], y0 = 1900, y1 = 2060, pts = [];
    for (let m = 0; m <= (y1 - y0) * 4; m++) {
      const ut = C.utFromDate(new Date(Date.UTC(y0, m * 3, 1)));
      const L = B.map(b => C.bodyLon(b, ut)); let s = 0;
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) s += Math.abs(C.sdiff(L[i], L[j]));
      pts.push([y0 + m / 4, s]);
    }
    let ex = [];
    for (let i = 2; i < pts.length - 2; i++) { let lo = true, hi = true; for (let k = -18; k <= 18; k++) { const q = pts[i + k]; if (!q) continue; if (q[1] < pts[i][1]) lo = false; if (q[1] > pts[i][1]) hi = false; } if (lo) ex.push(['d', pts[i]]); else if (hi) ex.push(['t', pts[i]]); }
    ex = ex.reduce((o, e) => { const l = o[o.length - 1]; if (l && l[0] === e[0] && e[1][0] - l[1][0] < 3) { if ((e[0] === 'd' ? e[1][1] < l[1][1] : e[1][1] > l[1][1])) o[o.length - 1] = e; } else o.push(e); return o; }, []);
    return CV_BARB = { pts, ex };
  }
  function cvBarbNow(ut) { const B = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], L = B.map(b => C.bodyLon(b, ut)); let s = 0; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) s += Math.abs(C.sdiff(L[i], L[j])); return s; }
  function cvBarbSvg() {
    const { pts, ex } = cvBarb(), W = 760, H = 260, pl = 44, pr = 12, pt = 14, pb = 28;
    const mn = Math.min(...pts.map(p => p[1])), mx = Math.max(...pts.map(p => p[1])), lo = Math.floor(mn / 50) * 50, hi = Math.ceil(mx / 50) * 50;
    const X = y => pl + (y - 1900) / 160 * (W - pl - pr), Y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
    const nowY = 1970 + NOW / 365.2425 - 0, ny = (() => { const d = D(NOW); return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12; })();
    let s = `<svg viewBox="0 0 ${W} ${H}" class="cv-svg" role="img" aria-label="Barbault çevrimsel endeksi, 1900–2060">`;
    for (let v = lo; v <= hi; v += 100) s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".12"/><text x="${pl - 6}" y="${Y(v) + 3}" text-anchor="end" font-size="10" fill="currentColor" opacity=".6">${v}°</text>`;
    for (let y = 1900; y <= 2060; y += 20) s += `<text x="${X(y)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">${y}</text>`;
    s += `<polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>`;
    for (const [k, p] of ex) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" fill="${k === 'd' ? 'var(--rubric)' : 'currentColor'}"/><text x="${X(p[0])}" y="${Y(p[1]) + (k === 'd' ? 14 : -7)}" text-anchor="middle" font-size="9" fill="currentColor" opacity=".7">${Math.round(p[0])}</text>`;
    const cur = cvBarbNow(NOW);
    s += `<line x1="${X(ny)}" x2="${X(ny)}" y1="${pt}" y2="${H - pb}" stroke="var(--rubric)" stroke-dasharray="3 3"/><circle cx="${X(ny)}" cy="${Y(cur)}" r="4.5" fill="var(--rubric)"/></svg>`;
    return s;
  }
  /* Çevrim kartları: ortak kart okuyucuya (initDecks) bağlanır; her kart tek akıcı yorum + "Gerekçeyi göster" ile teknik ayrıntı. */
  const cvLc = t => t ? t.charAt(0).toLocaleLowerCase('tr-TR') + t.slice(1) : t;
  const cvEnd = t => String(t).replace(/[\s.;:,]+$/, '');
  function cvMythText(key, i) {
    const m = CV_MYTH[key]; if (!m) return '';
    const rows = Array.isArray(m[i][0]) ? m[i] : [m[i]];
    const names = rows.map(r => r[0]).join(' ve ');
    return `Mitolojide bu faza ${names} yakışır: ` + rows.map(([n, t]) => `${n} (${cvLc(cvEnd(t))})`).join('; ') + '.';
  }
  function cvCard(scope, name, per, head, story) {
    return `<div class="block cv-card" data-dk="cv|${scope}|${esc(name)}|${esc(head)}"><h3>${name}</h3><p class="cv-head">${head}</p><div class="prose">${story.split('\n').map(t => `<p class="cv-story">${t}</p>`).join('')}</div></div>`;
  }
  function cvWire() {}
  const cvDaysOf = p => CV_DAYS[p[0] + '-' + p[1]];
  // Genel çevrimleri sayfa boştayken önceden hazırla: sekmeye girince hesap beklenmez (açılışı geciktirmesin diye geç ve boşta).
  setTimeout(() => { const run = () => { try { if (NOW) renderCevrim('g'); } catch (e) { /* sekme açılınca yeniden denenir */ } }; if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 15000 }); else setTimeout(run, 1000); }, 6000);
  let CV_GCACHE = null;
  /* Çevrim halkaları: mitolojideki evre pastasıyla aynı mantık (n evre; doğum koyu, şimdi kırmızı) */
  function cvRing(name, n, idx, now, nat, evName, nowName) {
    const cx = 80, cy = 80, R = 70, r = 44, pt = (a, rad) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)], st = 360 / n;
    let sv = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i * st - 90 + 1.2) * Math.PI / 180, a1 = ((i + 1) * st - 90 - 1.2) * Math.PI / 180, [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r);
      const isNow = i === (nat ? now : idx), isBirth = nat && i === idx;
      sv += `<path class="mr-seg ${isNow && isBirth ? 'mr-both' : isNow ? 'mr-now' : isBirth ? 'mr-birth' : ''}" d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} A${r} ${r} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z"/>`;
    }
    const lab = nat ? (now === idx ? 'doğum ve şimdi aynı evrede' : `doğum ${idx + 1}. evre`) : `şimdi ${idx + 1}. evre`;
    const cap = nat ? (now === idx ? `doğum ve şimdi: ${idx + 1}. evre: ${esc(evName)}` : `doğum ${idx + 1}. evre: ${esc(evName)}<br>şimdi ${now + 1}. evre: ${esc(nowName)}`) : `şimdi ${idx + 1}. evre: ${esc(evName)}`;
    return `<figure class="mit-ring"><span class="kicker">${name}</span><svg viewBox="0 0 160 160" role="img" aria-label="${esc(name)}: ${esc(lab)}" class="mr-svg">${sv}<text x="80" y="86" class="mr-n" text-anchor="middle">${idx + 1}/${n}</text></svg><figcaption><span class="muted">${cap}</span></figcaption></figure>`;
  }
  const cvGodsOf = (p, i) => { const m = CV_MYTH[p[0] + '-' + p[1]]; if (!m || !m[i]) return ''; return (Array.isArray(m[i][0]) ? m[i] : [m[i]]).map(r => r[0]).join(' / '); };
  const cvPn = (p, i) => { const ph = cvPh(p, i), g = cvGodsOf(p, i); return g ? `${ph[0]} · ${g}` : ph[0]; };
  const CV_SEL = { g: 'Sun', k: 'Sun' };
  const cvChips = w => `<div class="cv-pick" role="group" aria-label="Gezegen seç">${['Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].map(k => `<button type="button" class="chip" data-cvp="${k}" data-cvw="${w}" aria-pressed="${CV_SEL[w] === k}">${G(k)} ${NM(k)}</button>`).join('')}</div>`;
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-cvp]'); if (!b) return; CV_SEL[b.dataset.cvw] = b.dataset.cvp; renderCevrim(b.dataset.cvw); });
  function renderCevrim(which) {
    const g = which === 'k' ? null : $('#cv-genel'); if (g) {
      lunWire(g);
      const hourKey = Math.floor(NOW * 24);
      const slide = p => {
        const ang = cvAng(p[0], p[1], NOW), i = cvIdx(ang), pct = Math.round((ang - i * 45) / 45 * 100), nx = cvNext(p[0], p[1], NOW), pv = p[0] === 'Moon' ? null : cvPrev(p[0], p[1], NOW), ph = cvPh(p, i);
        const when = nx ? (p[0] === 'Moon' ? F.dt.format(D(nx.ut)) : cvFmt(nx.ut)) : null;
        const pvp = cvPh(p, (i + 7) % 8), nxp = cvPh(p, (i + 1) % 8);
        const story = `${cvEnd(p[4])}. Çevrim yaklaşık ${p[3]} sürer ve sekiz faza bölünür. Şu an ${i + 1}. fazın %${pct} noktasında, “${ph[0]}” evresindeyiz: ${cvLc(ph[1])} ${cvMythText(p[0] + '-' + p[1], i)}`.replace(/\s+/g, ' ').trim()
          + '\n' + `Bir önceki evre “${pvp[0]}” idi: ${cvLc(cvEnd(pvp[1]))}. Bir sonraki evre “${nxp[0]}”: ${cvLc(cvEnd(nxp[1]))}. ${when ? `Geçiş ${when} civarında; çevrim ${nx.to + 1}. faza ${nx.to < i ? 'geri hareketle ' : ''}geçecek.` : ''}${pv ? ` Bu çevrim ${cvFmt(pv)} civarında başladı.` : ''}`.replace(/\s+/g, ' ').trim();
        const tech = `Açı ${n1(ang)}°, faz içinde %${pct}${pv ? '; çevrim ' + cvFmt(pv) + ' civarında başladı' : ''}.${p[0] === 'Moon' ? ' Kutup: ' + CV_MOONX[i][0] + ' · yaşam yolu sayısı ' + CV_MOONX[i][1] + ' · tarot: ' + CV_MOONX[i][2] + '.' : ''}`;
        const pn = cvPn(p, i); return { c: cvCard('g', p[2], p[3], `${i + 1}. faz · ${pn}`, story), r: [p[2], p[3], `${i + 1}. faz · ${pn} <span class="muted">%${pct}</span>`, when || '—'], ring: cvRing(p[2], 8, i, i, false, pn), pair: p, nxut: nx ? nx.ut : null, nxto: nx ? cvPn(p, nx.to) : '', now: pn };
      };
      const venus = () => {
        const i = cvVenusIdx(NOW), nx = cvScan(cvVenusIdx, 1, 800, NOW);
        const story = `Çekim, değer verme ve ilişki kurma biçiminin ritmi. Venüs–Güneş çevrimi yaklaşık 584 gün sürer ve yedi evreden oluşur. Venüs şu an ${CV_VEN[i][0]} evresinde (${cvLc(cvEnd(CV_VEN[i][1]))}): ${cvLc(cvEnd(CV_VEN[i][2]))}.\nBir önceki evre “${CV_VEN[(i + 6) % 7][0]}” idi, bir sonraki “${CV_VEN[(i + 1) % 7][0]}”. ${nx ? `Sıradaki evre ${cvFmt(nx.ut)} civarında başlayacak.` : ''}`.replace(/ +/g, ' ').trim();
        return { c: cvCard('g', 'Venüs–Güneş', '584 gün', `${i + 1}. evre · ${CV_VEN[i][0]}`, story), r: ['Venüs–Güneş', '584 gün', `${i + 1}. evre · ${CV_VEN[i][0]}`, nx ? cvFmt(nx.ut) : '—'], ring: cvRing('Venüs–Güneş', 7, i, i, false, CV_VEN[i][0]), pair: ['Venus', 'Sun'], nxut: nx ? nx.ut : null, nxto: CV_VEN[(i + 1) % 7][0], now: CV_VEN[i][0], nm: 'Venüs–Güneş' };
      };
      const cur = cvBarbNow(NOW), { pts } = cvBarb(), mn = Math.min(...pts.map(q => q[1])), mx = Math.max(...pts.map(q => q[1])), pc = Math.round((cur - mn) / (mx - mn) * 100);
      const sortedAll = (CV_GCACHE && CV_GCACHE.k === hourKey) ? CV_GCACHE.s : CV_PAIRS.map(q => [cvOrd(q[0], q[1]), () => slide(q)]).concat([[cvOrd('Venus', 'Sun'), venus]]).sort((a, b) => a[0] - b[0]).map(x => x[1]());
      CV_GCACHE = { k: hourKey, s: sortedAll };
      { const RK = ['Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], far = x => Math.max(...x.pair.map(b => RK.indexOf(b)));
        const cand = sortedAll.filter(x => x.nxut && x.nxut >= NOW && !x.pair.includes('Moon'));
        let pick = null;
        for (let r = RK.length - 1; r >= 2 && !pick; r--) { const w = cand.filter(x => far(x) === r && x.nxut - NOW <= 120).sort((p, q) => p.nxut - q.nxut); if (w.length) pick = w[0]; }
        if (!pick) pick = cand.slice().sort((p, q) => p.nxut - q.nxut)[0];
        if (pick) manset('cevrim', `<span class="sc">Çevrimin manşeti</span>${esc(pick.r[0])}: ${esc(cvFmt(pick.nxut))} civarında “${esc(pick.now)}” evresi bitip “${esc(pick.nxto)}” evresine geçiliyor.<small>${esc(pick.r[1])} süren çevrim · şimdi ${esc(pick.now)}</small>`); }
      const sorted = sortedAll.filter(x => x.pair.includes(CV_SEL.g));
      const cvT = (rs, hd) => `<div class="block lun-l"><span class="kicker">Çevrimler</span><h3>Gezegen çiftleri</h3><div class="tbl-wrap"><table class="asp-list lun-t cv-t"><thead><tr>${hd.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rs.map((r, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
      g.innerHTML = `${cvChips('g')}<div class="cv-rings">${sorted.map(x => x.ring).join('')}</div><div class="lun-split">${cvT(sorted.map(x => x.r), ['Çevrim', 'Süre', 'Şimdiki faz', 'Sonraki geçiş'])}<div class="block lun-r"><span class="kicker">Okuma</span><h3>Çevrimlerin okuması</h3><div id="cv-deck-g">${sorted.map(x => x.c).join('')}</div></div></div>`
        + `<figure class="plate cv-plate"><div class="cv-plate-h"><span class="kicker">Barbault endeksi</span><h3>Dış gezegenlerin toplu uzaklığı, 1900–2060</h3></div>${cvBarbSvg()}<figcaption>Bugün ${Math.round(cur)}°, aralığın %${pc} düzeyinde. Beş dış gezegenin (Jüpiter–Plüton) on çiftinin açısal uzaklıklarının (her biri 0–180°) toplamı: düşük değer gezegenlerin bir arada toplandığı, yüksek değer dağıldığı dönemlerdir. Kırmızı noktalar çukur, siyah noktalar tepedir. Bir iklim göstergesidir, kehanet değil.</figcaption></figure>`;
    }
    const k = which === 'g' ? null : $('#cv-kisisel'); if (k) {
      if (!N) { k.innerHTML = '<p class="muted">Doğum bilgisi girildiğinde doğumdaki faz burada görünür.</p>'; return; }
      const one = p => {
        const ang = C.norm(N.pts[p[0]].lon - N.pts[p[1]].lon), i = cvIdx(ang), pct = Math.round((ang - i * 45) / 45 * 100), now = cvIdx(cvAng(p[0], p[1], NOW)), ph = cvPh(p, i), nph = cvPh(p, now);
        const edge = p[0] === 'Moon' && 45 - (ang - i * 45) < 5 ? ` Sonraki faz sınırına ${n1(45 - (ang - i * 45))}° kala doğdun; ${i + 2 > 8 ? 1 : i + 2}. fazın özellikleri de yaşam yolunda görülebilir.` : '';
        const pvp = cvPh(p, (i + 7) % 8), nxp = cvPh(p, (i + 1) % 8);
        const story = `${cvEnd(p[4])}. Çevrim yaklaşık ${p[3]} sürer ve sekiz faza bölünür. Doğduğunda ${i + 1}. fazın %${pct} noktasındaydı, “${ph[0]}” evresinde: ${cvLc(ph[1])} ${cvMythText(p[0] + '-' + p[1], i)}${edge}`.replace(/\s+/g, ' ').trim()
          + '\n' + `Komşu evreler: öncesinde “${pvp[0]}” (${cvLc(cvEnd(pvp[1]))}), sonrasında “${nxp[0]}” (${cvLc(cvEnd(nxp[1]))}). Bu bir karakter etiketi değil, çevrimin hangi evresinde doğduğunun tarifidir. Yavaş çiftlerde aynı yıllarda doğanlar aynı fazı paylaşır. Şimdi gökyüzünde aynı çevrim ${now + 1}. fazda (“${nph[0]}”): ${cvLc(cvEnd(nph[1]))}.`.replace(/\s+/g, ' ').trim();
        const pn = cvPn(p, i), pnn = cvPn(p, now); return { c: cvCard('k', p[2], p[3], `Doğumda ${i + 1}. faz · ${pn}`, story), r: [p[2], p[3], `${i + 1}. faz · ${pn}`, `${now + 1}. faz · ${pnn}`], ring: cvRing(p[2], 8, i, now, true, pn, pnn), pair: p, ni: i, nw: now, pn, pnn };
      };
      const vi = cvVenusFrom(C.sdiff(N.pts.Venus.lon, N.pts.Sun.lon), N.pts.Venus.speed, N.pts.Sun.speed), vnow = cvVenusIdx(NOW);
      const v = cvCard('k', 'Venüs–Güneş', '584 gün', `Doğumda ${vi + 1}. evre · ${CV_VEN[vi][0]}`, `Çekim, değer verme ve ilişki kurma biçiminin ritmi. Venüs–Güneş çevrimi yaklaşık 584 gün sürer ve yedi evreden oluşur. Doğduğunda Venüs ${CV_VEN[vi][0]} evresindeydi (${cvLc(cvEnd(CV_VEN[vi][1]))}): ${cvLc(cvEnd(CV_VEN[vi][2]))}.\nBu karakter etiketi değil, Venüs’ün doğumdaki konumunun tarifidir; arketip her cinsiyette iç ya da dış ifade olarak okunabilir. Önceki evre “${CV_VEN[(vi + 6) % 7][0]}”, sonraki evre “${CV_VEN[(vi + 1) % 7][0]}” idi. Şimdi gökyüzünde Venüs ${vnow + 1}. evrede (${CV_VEN[vnow][0]}): ${cvLc(cvEnd(CV_VEN[vnow][2]))}.`);
      const allK = CV_PAIRS.map(q => [cvOrd(q[0], q[1]), () => one(q)]).concat([[cvOrd('Venus', 'Sun'), () => ({ c: v, r: ['Venüs–Güneş', '584 gün', `${vi + 1}. evre · ${CV_VEN[vi][0]}`, `${vnow + 1}. evre · ${CV_VEN[vnow][0]}`], ring: cvRing('Venüs–Güneş', 7, vi, vnow, true, CV_VEN[vi][0], CV_VEN[vnow][0]), pair: ['Venus', 'Sun'], ni: vi, nw: vnow, pn: CV_VEN[vi][0], pnn: CV_VEN[vnow][0] })]]).sort((a, b) => a[0] - b[0]).map(x => x[1]());
      { const hit = allK.find(x => x.ni === x.nw);
        if (hit) manset('cevrimkisisel', `<span class="sc">Çevrimin manşeti</span>${esc(hit.r[0])}: doğumdaki faz bugün de sürüyor, “${esc(hit.pn)}” evresindesin.<small>Doğumda ve şimdi ${hit.ni + 1}. faz · ${esc(hit.r[1])} süren çevrim</small>`); }
      const sortedK = allK.filter(x => x.pair.includes(CV_SEL.k));
      lunWire(k);
      k.innerHTML = `${cvChips('k')}<div class="cv-rings">${sortedK.map(x => x.ring).join('')}</div><div class="lun-split"><div class="block lun-l"><span class="kicker">Doğum anın</span><h3>Gezegen çiftleri</h3><div class="tbl-wrap"><table class="asp-list lun-t cv-t"><thead><tr><th>Çevrim</th><th>Süre</th><th>Doğumdaki faz</th><th>Şimdiki faz</th></tr></thead><tbody>${sortedK.map((x, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git">${x.r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div><div class="block lun-r"><span class="kicker">Okuma</span><h3>Çevrimlerin okuması</h3><div id="cv-deck-k">${sortedK.map(x => x.c).join('')}</div></div></div>`;
    }
  }
  // ------------------------------------------------------------ Mitoloji · Dekan · 4 Zodyak
  const MT = window.SEM_METIN;
  if (!C.GLYPH.Earth) { C.GLYPH.Earth = '⊕'; C.NAMES.Earth = 'Dünya'; }
  const AN_TR = { conj: 'kavuşum', opp: 'karşıt', sq: 'kare', tri: 'üçgen', sext: 'sekstil' };
  const MIT_PL = ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const noTime = () => S.noTime === '1';
  const midLon = (a, b) => C.norm(a + C.sdiff(b, a) / 2);
  const gateOk = () => { if (HAS && N) return true; return false; };

  /* ---- Mitoloji */
  const mitBlk = (kick, h, head, meta, body, tbl, lab) => `<div class="block"><span class="kicker">${kick}</span><h3>${h}</h3>${head ? `<p class="cv-head">${head}</p>` : ''}${meta ? `<p class="meta">${meta}</p>` : ''}${body || ''}${tbl ? `<details class="mit-all"><summary>${lab || 'Hepsini göster'}</summary>${tbl}</details>` : ''}</div>`;
  const mitCard = (key, h3, meta, body) => `<div class="block pl-card" data-dk="mit|${key}"><h3>${h3}</h3>${meta ? `<p class="meta">${meta}</p>` : ''}<div class="prose">${body}</div></div>`;
  const mitWhy = () => ''; // Gerekçe okura gösterilmez
  const mitAsk = q => `<p><b>Gözlem sorusu.</b> ${q}</p>`;
  const mitGods = (key, i) => { const m = CV_MYTH[key]; if (!m) return ''; const rows = Array.isArray(m[i][0]) ? m[i] : [m[i]]; return rows.map(([n, t]) => `<b>${n}</b>: ${t}`).join(' ') ; };
  function mitHtml(nat) {
    const L = nat ? (k => N.pts[k].lon) : (k => C.bodyLon(k, NOW));
    const k0 = nat ? 'Doğum anın' : 'Şimdi', sfx = nat ? 'k' : 'g';
    const angM = (t) => C.norm(C.bodyLon('Moon', t) - C.bodyLon('Sun', t)), angMa = (t) => C.norm(C.bodyLon('Mars', t) - C.bodyLon('Sun', t));
    const aM = C.norm(L('Moon') - L('Sun')), aMa = C.norm(L('Mars') - L('Sun')), iM = cvIdx(aM), iMa = cvIdx(aMa);
    const iV = nat ? cvVenusFrom(C.sdiff(N.pts.Venus.lon, N.pts.Sun.lon), N.pts.Venus.speed, N.pts.Sun.speed) : cvVenusIdx(NOW);
    const nxM = nat ? null : cvNext('Moon', 'Sun', NOW), nxMa = nat ? null : cvNext('Mars', 'Sun', NOW), nxV = nat ? null : cvScan(cvVenusIdx, 1, 800, NOW);
    const nowM = cvIdx(angM(NOW)), nowMa = cvIdx(angMa(NOW)), nowV = cvVenusIdx(NOW);
    const edge = (a, i) => { const r = 45 - (a - i * 45); return nat && r < 5 ? ` Sonraki evreye ${n1(r)}° kala doğdun; o evrenin tonundan da pay alıyor olabilirsin.` : ''; };
    const gokte = (d, nowName) => d === 0 ? `Şu an gökyüzü senin doğum evrende (“${nowName}”): hikâyenin ilk sahnesi yeniden oynanıyor olabilir.` : d === 4 ? `Şu an gökyüzü doğum evrenin tam karşısında (“${nowName}”): hikâyenin öbür yüzü sahnede olabilir.` : `Şu an gökyüzü “${nowName}” evresinde, doğum evrenden ${d} evre ileride: hikâyenin ${d + 1}. bölümü oynanıyor olabilir.`;
    const moonGods = i => CV_MYTH['Moon-Sun'][i].map(g => g[0]).join(' / ');
    const cards = [], PLS = []; const pl = (...ks) => { PLS[cards.length] = ks; };
    const dtTxt = ut => ut ? cvFmt(ut) : '';
    // Güneş ile Ay
    { pl('Sun', 'Moon'); const T = MT.MIT.AY[iM];
      const link = nat ? `<p>${gokte((nowM - iM + 8) % 8, CV_PH[nowM][0])}</p>` : '';
      cards.push(mitCard('ay', nat ? T[0] : T[3], `${k0} · Güneş ile Ay · ${iM + 1}. evre: ${moonGods(iM)}`,
        `<p>${nat ? T[1] : T[4]}${edge(aM, iM)}</p>${link}${mitAsk(nat ? T[2] : T[5])}`
        + mitWhy([`Ay–Güneş açısı ${n1(aM)}°, ${iM + 1}. evre (${CV_PH[iM][0]}).`, `Evre tarifi: ${CV_PH[iM][1]}`, mitGods('Moon-Sun', iM), `Kutup: ${CV_MOONX[iM][0]} · yaşam yolu sayısı ${CV_MOONX[iM][1]} · tarot: ${CV_MOONX[iM][2]}.`, nxM ? `Sıradaki evre: ${F.dt.format(D(nxM.ut))}.` : ''].filter(Boolean)))); }
    // Güneş ile Venüs
    { pl('Sun', 'Venus'); const T = MT.MIT.VEN[iV];
      const link = nat ? `<p>${nowV === iV ? 'Şu an Venüs de aynı evrede: doğumundaki ton gökyüzünde yeniden öne çıkıyor olabilir.' : `Şu an Venüs “${CV_VEN[nowV][0]}” evresinde; doğumundaki “${CV_VEN[iV][0]}” tonundan farklı bir hava var.`}</p>` : '';
      cards.push(mitCard('venus', nat ? T[0] : T[3], `${k0} · Güneş ile Venüs · ${iV + 1}. evre: ${CV_VEN[iV][0]}`,
        `<p>${nat ? T[1] : T[4]}</p>${link}${mitAsk(nat ? T[2] : T[5])}`
        + mitWhy([`Venüs’ün konumu: ${CV_VEN[iV][1]}.`, `Evre tarifi: ${CV_VEN[iV][2]}`, nxV ? `Sıradaki evre: ${cvFmt(nxV.ut)} (${CV_VEN[nxV.to][0]}).` : ''].filter(Boolean)))); }
    // Güneş ile Mars
    { pl('Sun', 'Mars'); const T = MT.MIT.MARS[iMa];
      const link = nat ? `<p>${gokte((nowMa - iMa + 8) % 8, CV_MYTH['Mars-Sun'][nowMa][0])}</p>` : '';
      cards.push(mitCard('mars', nat ? T[0] : T[3], `${k0} · Güneş ile Mars · ${iMa + 1}. evre: ${CV_MYTH['Mars-Sun'][iMa][0]}`,
        `<p>${nat ? T[1] : T[4]}${edge(aMa, iMa)}</p>${link}${mitAsk(nat ? T[2] : T[5])}`
        + mitWhy([`Güneş–Mars açısı ${n1(aMa)}°, ${iMa + 1}. evre.`, `Evre tarifi: ${cvPh(CV_PAIRS[1], iMa)[1]}`, mitGods('Mars-Sun', iMa), nxMa ? `Sıradaki evre: ${cvFmt(nxMa.ut)}.` : ''].filter(Boolean)))); }
    // Kahramanın yolculuğu
    const su = L('Sun'); let behind = null, ahead = null;
    for (const k of MIT_PL) {
      const d = C.norm(su - L(k)), e = C.norm(L(k) - su);
      if (!behind || d < behind.d) behind = { k, d };
      if (!ahead || e < ahead.d) ahead = { k, d: e };
    }
    { pl('Sun', behind.k, ahead.k); const kb = MT.KAHRAMAN[behind.k], ka = MT.KAHRAMAN[ahead.k], yb = MT.MIT.YOL[behind.k][0], ya = MT.MIT.YOL[ahead.k][1];
      cards.push(mitCard('yolculuk', nat ? `Yola ${NM(behind.k)} ile çıkıp ${NM(ahead.k)} alanına doğru yürüyen biri olabilirsin` : `Gökyüzünde kahraman ${NM(behind.k)} ile yola çıkıp ${NM(ahead.k)} alanına yürüyor`, `${k0} · Kahramanın yolculuğu`,
        `<p>${nat ? 'Yola çıkarken yanında şunu taşıyor olabilirsin' : 'Bu günlerde geride bırakılan beceri'}: ${yb}.</p><p>${nat ? 'Önünde duran' : 'Önümüzdeki sahne'}: ${ya}.</p>${mitAsk(nat ? 'Yanında taşıdığın beceri ile önünde duran alan birbirine ne söylüyor?' : 'Bu günlerin sahnesi için hangi beceriyi yanına almak istersin?')}`
        + mitWhy([`Güneş ${posL(su)}.`, `Hemen gerisinde ${G(behind.k)}${NM(behind.k)} (${n1(behind.d)}° geride): ${kb[0]} · ${kb[1]}.`, `Hemen ilerisinde ${G(ahead.k)}${NM(ahead.k)} (${n1(ahead.d)}° ileride): ${ka[2]}. ${ka[3]}`]))); }
    // Arketipler: her biri bir kart
    const place = k => `${G(k)}<b>${NM(k)}</b> ${posL(L(k))}${nat && !noTime() ? ` · ${N.pts[k].house}. ev (${houseShort(N.pts[k].house)})` : ''}`;
    const roles = {}; for (const [ad, pls] of MT.ARKETIP) for (const k of pls) (roles[k] = roles[k] || []).push(ad);
    for (const [ad, pls] of MT.ARKETIP) {
      const A = MT.MIT.ARK[ad];
      const lines = pls.map(k => `<li>${place(k)}${nat ? ': ' + A.gez[k] : ''}${nat ? '.' : ''}</li>`).join('');
      let asp = '', why = [];
      if (nat) {
        const li = N.aspects.filter(x => roles[x.a] && roles[x.b] && x.a !== 'NorthNode' && x.b !== 'NorthNode' && x.dev < 4 && (pls.includes(x.a) || pls.includes(x.b)) && roles[x.a].join() !== roles[x.b].join()).slice(0, 3).map(x => {
          const kd = C.ASP[x.asp].kind, tone = kd === 'hard' ? 'birbirini zorluyor; bu sürtüşme rolü öğretiyor olabilir' : kd === 'conj' ? 'iç içe çalışıyor olabilir' : 'birbirine yardım ediyor olabilir';
          const o = pls.includes(x.a) ? x.b : x.a, me = pls.includes(x.a) ? x.a : x.b;
          why.push(`${G(x.a)}${NM(x.a)} ${AN_TR[x.asp] || aspN(x.asp)} ${G(x.b)}${NM(x.b)}: orb ${n1(x.dev)}°.`);
          return `${MT.MIT.ILKE[me][0].toLocaleUpperCase('tr') + MT.MIT.ILKE[me].slice(1)} ile ${MT.MIT.ILKE[o]} (${NM(o)}, ${roles[o].join(' / ')} rolü) ${tone}${x.dev < 1 ? ' (neredeyse tam açı: haritanın ana temalarından biri)' : ''}.`;
        });
        asp = li.length ? `<p>${li.join(' ')}</p>` : '';
      }
      const mc = ad === 'Kahraman' ? `Ay/Güneş orta noktası ${posL(midLon(L('Moon'), L('Sun')))}.` : '';
      const lead = nat ? (noTime() ? 'Bu rolü şu gezegenler oynuyor' : 'Bu rolü şu gezegenler, şu alanlarda oynuyor olabilir') : 'Gökyüzünde bu rolü şu an şunlar oynuyor';
      pl(...pls);
      cards.push(mitCard('ark-' + ad, nat ? A.hk : A.hg, `${k0} · ${ad}`,
        `<p>${lead}:</p><ul class="cv-myth">${lines}</ul><p>${nat ? A.rol : A.rg} ${A.armagan}</p>${asp}${mitAsk(A.soru)}`
        + mitWhy([mc, ...why].filter(Boolean))));
    }
    // Sahne: üstte üç evre halkası, altta solda tıklanabilir konu listesi, sağda kart destesi
    const ring = (name, idx, now, evName, nowName) => {
      const cx = 80, cy = 80, R = 70, r = 44, pt = (a, rad) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
      let sv = '';
      for (let i = 0; i < 8; i++) {
        const a0 = (i * 45 - 90 + 1.2) * Math.PI / 180, a1 = ((i + 1) * 45 - 90 - 1.2) * Math.PI / 180, [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r);
        const isNow = i === (nat ? now : idx), isBirth = nat && i === idx;
        const cls = isNow && isBirth ? 'mr-both' : isNow ? 'mr-now' : isBirth ? 'mr-birth' : '';
        sv += `<path class="mr-seg ${cls}" d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} A${r} ${r} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z"/>`;
      }
      const lab = nat ? (now === idx ? 'doğum ve şimdi aynı evrede' : `doğum ${idx + 1}. evre`) : `şimdi ${idx + 1}. evre`;
      return `<figure class="mit-ring"><span class="kicker">${name}</span><svg viewBox="0 0 160 160" role="img" aria-label="${esc(name)}: ${esc(lab)}" class="mr-svg">${sv}<text x="80" y="86" class="mr-n" text-anchor="middle">${(nat ? idx : idx) + 1}/8</text></svg><figcaption><span class="muted">${nat ? (now === idx ? `doğum ve şimdi: ${idx + 1}. evre: ${esc(evName)}` : `doğum ${idx + 1}. evre: ${esc(evName)}<br>şimdi ${now + 1}. evre: ${esc(nowName)}`) : `şimdi ${idx + 1}. evre: ${esc(evName)}`}</span></figcaption></figure>`;
    };
    const rings = `<div class="mit-rings">${ring('Güneş ile Ay', iM, nowM, moonGods(iM), moonGods(nowM))}${ring('Güneş ile Venüs', iV, nowV, CV_VEN[iV][0], CV_VEN[nowV][0])}${ring('Güneş ile Mars', iMa, nowMa, CV_MYTH['Mars-Sun'][iMa][0], CV_MYTH['Mars-Sun'][nowMa][0])}</div>`;
    const tmp = document.createElement('div');
    const mkRows = (from, to) => cards.slice(from, to).map((c, k) => { const i = from + k; tmp.innerHTML = c; const h = tmp.querySelector('h3'), m = tmp.querySelector('.meta'); return `<tr class="asp-go" data-i="${k}" tabindex="0" role="button" title="Okumaya git"><td>${esc((m ? m.textContent : '').replace(/^(Doğum anın|Şimdi) · /, ''))}${(() => { const ord = ['Sun', ...MIT_PL], ks = [...new Set(PLS[i] || [])].sort((a, b) => ord.indexOf(a) - ord.indexOf(b)); return ks.length ? ` <span class="muted">(${ks.map(k => esc(NM(k))).join(', ')})</span>` : ''; })()}</td></tr>`; }).join('');
    return `${rings}<div class="lun-split mit-split"><div class="block lun-l"><span class="kicker">${nat ? 'Doğum anın' : 'Gökyüzünde şimdi'}</span><h3>${nat ? 'Hikâyenin sahneleri' : 'Bugünün sahneleri'}</h3><div class="tbl-wrap"><table class="asp-list lun-t td-w"><thead><tr><th>Sahne</th></tr></thead><tbody>${mkRows(0, 3)}</tbody></table></div></div><div class="block lun-r"><span class="kicker">Okuma</span><h3>${nat ? 'Senin hikâyen' : 'Gökyüzünün hikâyesi'}</h3><div id="mit-deck-${sfx}" class="zq-deck">${cards.slice(0, 3).join('')}</div></div></div><div class="lun-split mit-split"><div class="block lun-l"><span class="kicker">${nat ? 'Doğum anın' : 'Gökyüzünde şimdi'}</span><h3>Kahramanın yolculuğu</h3><div class="tbl-wrap"><table class="asp-list lun-t td-w"><thead><tr><th>Sahne</th></tr></thead><tbody>${mkRows(3, cards.length)}</tbody></table></div></div><div class="block lun-r"><span class="kicker">Okuma</span><h3>${nat ? 'Yolculuğun ve rollerin' : 'Gökyüzünde yolculuk ve roller'}</h3><div id="mit-deck2-${sfx}" class="zq-deck">${cards.slice(3).join('')}</div></div></div><p class="meta">Tanrı ve tanrıça figürleri sembolik birer ayna: ne kehanet ne de kişilik testi.</p>`;  }
  function renderMit(nat) {
    const el = $(nat ? '#mit-k' : '#mit-g'); if (!el) return;
    if (nat && !gateOk()) { el.innerHTML = ''; return; }
    el.innerHTML = mitHtml(nat); lunWire(el);
  }

  /* ---- Dekan */
  const YUZ_KEYS = ['MC', 'Jupiter', 'Venus', 'Saturn', 'Mars', 'Mercury'];
  const DEK_ST = { g: 'Jupiter', k: 'MC' };
  const yuzNo = lon => Math.floor(C.norm(lon) / 10);
  function mercFace(lon) { const n = yuzNo(lon), sg = Math.floor(n / 3), k = n % 3, dsg = (sg + 4 * k) % 12, ru = MT.YUZ_YON[n % 7]; return { n, sg, k, dsg, ru, key: MT.BURC_ANAHTAR[sg] }; }
  const yuzShort = (key, lon) => { if (key === 'Mercury') { const f = mercFace(lon); return `${f.key[0]} · ${SG(f.dsg)} ${C.SIGNS[f.dsg]} dekanı · ${G(f.ru)}${NM(f.ru)}`; } return MT.YUZ[key].t[yuzNo(lon)]; };
  const yuzPos = lon => { const n = yuzNo(lon); return `${SG(Math.floor(n / 3))} ${C.SIGNS[Math.floor(n / 3)]} ${n % 3 + 1}. yüz`; };
  function dekGrid(key, marks) {
    let h = `<div class="tbl-wrap"><table class="dek-grid"><thead><tr><th>Burç</th><th>1. yüz<br><span class="muted">0–10°</span></th><th>2. yüz<br><span class="muted">10–20°</span></th><th>3. yüz<br><span class="muted">20–30°</span></th></tr></thead><tbody>`;
    for (let sg = 0; sg < 12; sg++) {
      h += `<tr><th>${SG(sg)} ${C.SIGNS[sg]}${key === 'Mercury' ? `<br><span class="muted">${MT.BURC_ANAHTAR[sg][0]}</span>` : ''}</th>`;
      for (let k = 0; k < 3; k++) {
        const n = sg * 3 + k, mk = marks.filter(m => yuzNo(m.lon) === n);
        const txt = key === 'Mercury' ? `${SG((sg + 4 * k) % 12)} ${C.SIGNS[(sg + 4 * k) % 12]} · ${G(MT.YUZ_YON[n % 7])}${NM(MT.YUZ_YON[n % 7])}` : MT.YUZ[key].t[n];
        h += `<td class="${mk.length ? 'on' : ''}">${mk.map(m => `<span class="mk">${m.tag}</span>`).join('')}${txt}</td>`;
      }
      h += '</tr>';
    }
    return h + '</tbody></table></div>';
  }
  const dekChips = (id, keys, cur) => `<div class="chips" role="group" aria-label="Yüz tablosu" id="${id}">${keys.map(k => `<button class="chip" type="button" data-dek="${k}" aria-pressed="${k === cur}">${k === 'MC' ? 'Tepe noktası' : G(k) + NM(k)}</button>`).join('')}</div>`;
  const lpRed = n => { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split('').reduce((a, c) => a + +c, 0); return n; };
  const lifePath = ds => { const [y, m, d] = ds.split('-').map(Number); return lpRed(lpRed(d) + lpRed(m) + lpRed(y)); };
  function dekSeq(L, nat, o) {
    o = o || {};
    const arr = (o.keys || Object.keys(MT.SIRA)).map(k => ({ k, lon: L(k), d: C.norm(L(k)) % 30 })).sort((a, b) => a.d - b.d);
    const li = arr.map((x, i) => `<li><div>${G(x.k)}<b>${NM(x.k)}</b> ${posL(x.lon)}${i === 0 ? '<br><b class="red">döngüyü açan</b>' : i === arr.length - 1 ? '<br><b class="red">döngüyü kapatan</b>' : ''}${i === 0 || i === arr.length - 1 ? `<br><span class="muted">${MT.SIRA[x.k]}</span>` : ''}</div></li>`).join('');
    const a = arr[0].k, z = arr[arr.length - 1].k;
    return `<div class="block"><span class="kicker">${o.kicker || (nat ? 'Doğum anın' : 'Şimdi') + ' · sıra'}</span><h3>${o.title || (nat ? 'Gezegen sıralaması' : 'Bugünün gezegen sıralaması')}</h3><p class="meta">Burçtan bağımsız olarak, burç içindeki dereceye göre dizilir. Gelenek her döngünün en düşük dereceli gezegenle başlayıp en yüksek dereceli gezegenle bittiğini söyler; aradakiler döngünün sırasını anlatır.</p><ol class="dek-seq">${li}</ol><p class="dek-sum">${o.lead || (nat ? 'Haritanda' : 'Şu an gökyüzünde')} döngü ${G(a)}<b>${NM(a)}</b> konusuyla açılıyor (${MT.SIRA[a].split(', ').slice(0, 3).join(', ')}), ${G(z)}<b>${NM(z)}</b> konusuyla kapanıyor (${MT.SIRA[z].split(', ').slice(0, 3).join(', ')}).</p></div>`;
  }
  function lpHtml(nat, o) {
    o = o || {};
    const refRows = Object.keys(MT.YASAM).map(n => { const v = MT.YASAM[n]; return [`<b>${n}</b>`, v[0], v[1].map(a => n1(a, a % 1 ? 2 : 0) + '°').join(' / ') + (v[2] ? ` (± ${n1(v[2], 2)}°)` : ''), v[3]]; });
    const how = o.how || '<p class="meta">Hesap: doğum tarihindeki gün, ay ve yılı ayrı ayrı tek basamağa (ya da 11, 22, 33 usta sayılarına) indirirsin, sonra üçünü toplayıp yine indirirsin. Gezegenler, Yükselen, MC ve Kiron arasındaki aynı açı, yaşam yoluna ek anlam katar.</p>';
    const td = new Date(), todayS = `${td.getFullYear()}-${String(td.getMonth() + 1).padStart(2, '0')}-${String(td.getDate()).padStart(2, '0')}`;
    const ds = o.ds || (nat ? S.date : todayS), lonOf = o.lonOf || (k => nat ? N.pts[k].lon : C.bodyLon(k, NOW));
    const n = o.n || lifePath(ds), v = MT.YASAM[n], base = v[1], ex = v[2];
    const targets = []; for (const a of base) { targets.push({ a, o: 3, t: 'ana' }); if (ex) { targets.push({ a: a + ex, o: 1.3, t: 'ek' }); targets.push({ a: a - ex, o: 1.3, t: 'ek' }); } }
    const keys = o.keys || ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron'].concat(nat && !noTime() ? ['ASC', 'MC'] : []).filter(k => nat ? N.pts[k] : k !== 'Chiron' || C.bodyLon);
    const hits = [];
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const A = lonOf(keys[i]), B = lonOf(keys[j]), d = Math.abs(C.sdiff(A, B));
      if (keys[i] === 'ASC' && keys[j] === 'MC') continue;
      for (const t of targets) { const dev = Math.abs(d - t.a); if (dev <= t.o && t.a >= 0 && t.a <= 180) hits.push({ a: keys[i], b: keys[j], d, dev, t: t.t, ang: t.a }); }
    }
    hits.sort((x, y) => x.dev - y.dev);
    const nm = k => k === 'ASC' ? 'Yükselen' : k === 'MC' ? 'MC' : NM(k);
    const list = hits.slice(0, 10).map(h => `<li>${G(h.a)}<b>${nm(h.a)}</b> – ${G(h.b)}<b>${nm(h.b)}</b> · ${n1(h.d)}°<br><span class="muted">(${n1(h.ang, h.ang % 1 ? 2 : 0)}° açıdan ${n1(h.dev)}° sapma${h.t === 'ek' ? ', ek açı' : ''})</span></li>`).join('');
    const dts = ds.split('-').reverse().join('.');
    return `<div class="block"><span class="kicker">${o.kicker || (nat ? 'Yaşam yolu · doğum tarihin ' + dts : 'Yaşam yolu · bugünün tarihi ' + dts)}</span><h3>${o.title || (nat ? 'Yaşam yolu sayın' : 'Bugünün yaşam yolu sayısı')} ${n}</h3><p class="cv-head">${v[0]} · ${base.map(a => n1(a, a % 1 ? 2 : 0) + '°').join(' / ')}${ex ? ` (± ${n1(ex, 2)}° ek açı)` : ''}</p><p class="meta">Anahtar: ${v[3]}.</p>${how}${list ? `<p>${o.lead || (nat ? 'Haritanda' : 'Şu an gökyüzünde')} bu açıyı yapan çiftler, en yakından başlayarak:</p><ul class="cv-myth">${list}</ul><p class="meta">En dar açı yaşam yolunu en çok renklendirir; bir yaşam yolu açısının gezegen çifti, o konunun hayat boyu işleyeceği alanı gösterir.</p>` : (o.none ? `<p>${o.none}</p>` : '<p>Orb içinde bu açıyı yapan çift yok; yaşam yolu sayının açısı haritada sessiz kalıyor. Bu da bir bilgidir: sayının teması haritadan değil seçimlerden gelir.</p>')}</div>`;
  }
  /* Genel: gökyüzündeki yedi gezegenin yüzü, yukarıdan aşağı (Güneş, Ay, Merkür, Venüs, Mars, Jüpiter, Satürn); yalnız şimdiyi gösterir. */
  function dekSeven(L, nat, mcLon) {
    const SEVEN = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
    const rows = SEVEN.map(k => {
      const lon = L(k), tarif = MT.YUZ[k] ? `<b>${MT.YUZ[k].ad}</b>: ${yuzShort(k, lon)}` : (() => { const ru = SQ.decanRuler(SQ.decanOf(lon)); return `<b>Yüzün yöneticisi ${G(ru)}${NM(ru)}</b>: ${MT.YON_ETKI[ru]}`; })();
      return `<tr><td>${G(k)}${NM(k)}</td><td>${posL(lon)}</td><td>${yuzPos(lon)}</td><td>${tarif}</td></tr>`;
    }).join('') + (mcLon == null ? '' : `<tr><td><b>MC</b> <span class="muted">tepe noktası</span></td><td>${posL(mcLon)}</td><td>${yuzPos(mcLon)}</td><td><b>${MT.YUZ.MC.ad}</b>: ${yuzShort('MC', mcLon)}</td></tr>`);
    const sec1 = `<div class="block"><span class="kicker">${nat ? 'Doğum anın' : 'Şimdi'}</span><h3>${nat ? 'Doğumda yedi gezegenin yüzü' : 'Gökyüzünde yedi gezegenin yüzü'}</h3><p class="meta">Her gezegen bulunduğu burcun on derecelik diliminde, yani bir yüzde durur. Güneş ve Ay için yüzün yöneticisi, diğer beş gezegen için kendi yüz tablosu okunur. Altındaki MC (tepe noktası), ruh yolunu, yani hayatta yükseldiğin yönü gösterir; tarifte onun yüzü okunur.</p><div class="tbl-wrap"><table><thead><tr><th>Gezegen</th><th>Konum</th><th>Yüz</th><th>Tarif</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    return sec1;
  }
  function dekNow(L) {
    const cD = dwCity(), mc = C.chart({ ut: NOW, lat: cD[1], lon: cD[2], hsys: S.hsys }).pts.MC.lon;
    return `${dekSeven(L, false, mc)}<div class="spread"><div class="col">${dekSeq(L, false)}</div><div class="col">${lpHtml(false)}</div></div>`;
  }
  function dekHtml(nat) {
    const L = nat ? (k => N.pts[k].lon) : (k => C.bodyLon(k, NOW));
    if (!nat) return dekNow(L);
    const keys = YUZ_KEYS.filter(k => !(k === 'MC' && noTime()));
    const lonOf = k => k === 'MC' ? N.pts.MC.lon : L(k);
    const rows = keys.map(k => { const y = MT.YUZ[k], lon = lonOf(k); return `<tr><td>${k === 'MC' ? 'Tepe noktası' : G(k) + NM(k)}</td><td>${posL(lon)}</td><td>${yuzPos(lon)}</td><td><b>${y.ad}</b>: ${yuzShort(k, lon)}</td></tr>`; }).join('');
    const tbl = `<div class="tbl-wrap"><table><thead><tr><th>Nokta</th><th>Konum</th><th>Yüz</th><th>Tarif</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    const st = nat ? DEK_ST.k : DEK_ST.g, sel = keys.includes(st) ? st : keys[0];
    const marks = [{ lon: lonOf(sel), tag: nat ? 'Sen' : 'Şimdi' }];
    const y = MT.YUZ[sel];
    let merc = '';
    if (false) {
      const f = mercFace(L('Mercury'));
      merc = `<div class="block"><span class="kicker">Merkür’ün yüzü</span><h3>${SG(f.sg)} ${C.SIGNS[f.sg]} ${f.k + 1}. yüz · ${f.key[0]}</h3><p>Burç anahtarı <b>${f.key[0]}</b>: ${f.key[1]}.</p><p>Yüzün burcu ${SG(f.dsg)} <b>${C.SIGNS[f.dsg]}</b> (${f.key[0] ? MT.BURC_ANAHTAR[f.dsg][0] : ''}), yöneticisi ${G(f.ru)}<b>${NM(f.ru)}</b>: ${MT.YON_ETKI[f.ru]}</p></div>`;
    }
    const grid = `<div class="block"><span class="kicker">36 yüz</span><h3>${y.gez === 'Tepe noktası (MC)' ? 'Tepe noktası' : y.gez} · ${y.ad}</h3><p class="meta">${y.ne}.</p>${dekChips(nat ? 'dek-chips-k' : 'dek-chips-g', keys, sel)}${dekGrid(sel, marks)}</div>`;
    const sec1 = `<div class="block"><span class="kicker">${nat ? 'Doğum anın' : 'Şimdi'}</span><h3>${nat ? 'Altı noktanın yüzü' : 'Gökyüzünde beş gezegenin yüzü'}</h3>${tbl}</div>`;
    return `${dekSeven(L, true, noTime() ? null : N.pts.MC.lon)}<div class="spread"><div class="col">${dekSeq(L, nat)}</div><div class="col">${lpHtml(nat)}</div></div>`;
  }
  function renderDekan(nat) {
    const el = $(nat ? '#dek-k' : '#dek-g'); if (!el) return;
    if (nat && !gateOk()) { el.innerHTML = ''; return; }
    el.innerHTML = dekHtml(nat);
    if (!el.dataset.w) { el.dataset.w = 1; el.addEventListener('click', ev => { const b = ev.target.closest('[data-dek]'); if (!b) return; DEK_ST[nat ? 'k' : 'g'] = b.dataset.dek; renderDekan(nat); }); }
  }

  /* ---- 4 Zodyak */
  const ZPTS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode'];
  const ZS_ST = { ay: 'lahiri' };
  const zNm = k => k === 'ASC' ? 'Yükselen' : k === 'MC' ? 'MC' : NM(k);
  function zodLayers(c = N) {
    const noT = c === N ? noTime() : false, ay = C.ayanamsa(c.ut, ZS_ST.ay), dr = C.draconicChart(c, noT);
    const keys = ZPTS.concat(noT ? [] : ['ASC', 'MC']);
    const trop = {}, sid = {}, dra = {}, hel = {};
    for (const k of keys) { trop[k] = c.pts[k].lon; sid[k] = C.norm(c.pts[k].lon - ay); if (dr.pts[k]) dra[k] = dr.pts[k].lon; }
    dra.NorthNode = 0;
    const fa = C.ayanamsa(N.ut, 'fagan');
    for (const k of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Earth']) hel[k] = C.norm(C.helioLon(k, c.ut) - fa);
    return { noT, ay, keys, trop, sid, dra, hel, dr };
  }

  /* Dört katman: 2×2 yorum destesi (sol üst Heliosentrik, sağ üst Sidereal, sol alt Tropikal, sağ alt Drakonik).
     Tropikal, Doğum haritan sekmesindeki kartların aynısıdır; diğerleri aynı biçimde, kendi katmanlarının anlamıyla yazılır. */
  // liste (sol) + deste (sağ) bölmesi: items = [{row:[...], card}]
  const lunSplitHtml = (kick, h3, heads, items, rkick, rh3, per, at) => {
    const pg0 = per ? Math.floor((at || 0) / per) : 0;
    const rows = items.map((it, i) => `<tr class="asp-go" data-i="${i}"${per && Math.floor(i / per) !== pg0 ? ' hidden' : ''} tabindex="0" role="button" title="Okumaya git">${it.row.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `<div class="lun-split td-wide"><div class="block lun-l"><span class="kicker">${kick}</span><h3>${h3}</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr>${heads.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>${per ? `<div class="lun-pg" data-per="${per}" data-p="${pg0}" data-n="${items.length}"><button type="button" data-pg="-1">‹ Önceki ${per}</button><span></span><button type="button" data-pg="1">Sonraki ${per} ›</button></div>` : ''}</div><div class="block lun-r"><span class="kicker">${rkick}</span><h3>${rh3}</h3><div class="zq-deck">${items.map(it => it.card).join('')}</div></div></div>`;
  };
  // sayfalı liste: ‹ › düğmeleri satırları per’lik gruplar hâlinde gösterir
  const lunPage = (pg, d) => { const per = +pg.dataset.per, n = +pg.dataset.n, last = Math.ceil(n / per) - 1; let p = Math.max(0, Math.min(last, +pg.dataset.p + (d || 0))); pg.dataset.p = p; const sp = pg.closest('.lun-split'); for (const tr of sp.querySelectorAll('tr.asp-go')) tr.hidden = Math.floor(+tr.dataset.i / per) !== p; pg.querySelector('span').textContent = pg.dataset.unit === 'n' ? `${p * per + 1}–${Math.min(n, p * per + per)} / ${n}` : `${p * per}–${Math.min(n - 1, p * per + per - 1)}. yaş`; pg.querySelector('[data-pg="-1"]').disabled = p === 0; pg.querySelector('[data-pg="1"]').disabled = p === last; };
  // <p><span class="sc red">Başlık.</span> metin</p> biçimindeki paragrafı {t, x} olarak ayırır
  const paraSplit = (p, dflt) => { const m = /^<p[^>]*>(?:<span class="sc red">(.*?)\.?<\/span>\s*)?([\s\S]*?)<\/p>$/.exec(p); return m ? { t: m[1] || dflt, x: m[2] } : { t: dflt, x: p.replace(/<\/?p[^>]*>/g, '') }; };
  const frameItems = (layer, paras, dflt) => paras.map((p, i) => { const q = paraSplit(p, dflt); const plain = q.x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return { row: [q.t, esc(plain.length > 70 ? plain.slice(0, 68).replace(/\s\S*$/, '') + '…' : plain)], card: zqCard(layer, i, q.t, '', q.x) }; });
  function zqCard(layer, k, h3, meta, text) {
    return `<div class="block pl-card" data-dk="zq|${layer}|${k}"><h3>${h3}</h3><p class="meta">${meta}</p><div class="prose">${String(text).split('\n').map(t => `<p>${t}</p>`).join('')}</div></div>`;
  }
  const PP = k => (Y.P[k] && Y.P[k].target) || 'bu ilkenin alanı';
  const ZEL = ['ateş', 'toprak', 'hava', 'su'], ZMD = ['öncü', 'sabit', 'değişken'];
  const zTone = sg => `${C.SIGNS[sg]} ${ZEL[sg % 4]} elementinde, ${ZMD[sg % 3]} niteliktedir`;
  function zodQuad(Z) {
    const SG_ = i => Y.SIGN[i], PL10 = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    const KAT = Object.fromEntries(MT.KATMAN.map(x => [x.k, x]));
    const intro = (layer, extra) => { const x = KAT[layer]; return zqCard(layer, 'giris', x.ad + ' zodyak', `${x.katman} katmanı · ${x.duzey}`, x.not + (extra ? ' ' + extra : '')); };
    // Heliosentrik
    const HB = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], hs = i => C.signOf(Z.hel[i]);
    const hCards = [intro('helio', `Doğduğun anda Dünya ${C.SIGNS[hs('Earth')]} burcunda, Güneş’in tam karşısındaydı. Burada Güneş ve Ay yoktur; her kart bir gezegenin Güneş’ten görünen, gözlemciden bağımsız konumunu okur.`)];
    for (const k of HB) {
      const sg = hs(k), nm = k === 'Earth' ? 'Dünya' : NM(k), hasAsp = k !== 'Earth' ? C.aspectOf(Z.hel[k], Z.hel.Earth, 1) : null;
      const geo = k === 'Earth' ? C.norm(N.pts.Sun.lon + 180) : N.pts[k].lon, gs = C.signOf(geo);
      const core = k === 'Earth' ? 'Dünya, heliosentrik haritanın merkezindeki gözlemcinin durduğu yerdir: bu hayatta ayakta durduğun zemin ve bilinçli benliğinin sahnesi.' : Y.P[k].core;
      const same = gs === sg ? `Dünya’dan görünen tropikal konumu da aynı burçta (${C.SIGNS[gs]}): bilinç katmanı ile gündelik kişilik bu konuda aynı çizgide.` : `Dünya’dan görünen tropikal konumu ${C.SIGNS[gs]} burcunda: gündelik kişilikte ${SG_(gs).light} görünen bu ilke, bilinç düzeyinde ${SG_(sg).light} bir çizgiye çağrılıyor.`;
      const asp = hasAsp ? ` Dünya ile ${AN_TR[hasAsp.asp.key] || aspN(hasAsp.asp.key)} (${n1(hasAsp.dev)}°) kurması, bu ilkenin bilinçli benlikle doğrudan konuştuğunu gösterir.` : '';
      hCards.push(zqCard('helio', k, `${G(k)}${nm}`, `${C.SIGNS[sg]} ${dms(Z.hel[k]).t} · Güneş’ten bakış`,
        `${core} Güneş’ten bakıldığında ${C.SIGNS[sg]} burcunda ${SG_(sg).light} bir nitelik kazanır; gölgede ${SG_(sg).shadow} olabilir. ${same}${asp}\n${k === 'Earth' ? '' : `Bu ilke ${zTone(sg)}; yani ${PP(k)} filtresiz hâlinde ${SG_(sg).zr} alanına yönelir. `}Gelenek heliosentrik konumu ilkenin süzülmemiş, gözlemciden bağımsız hâli ve yüksek benliğin yönü olarak okur; bu, deneyle doğrulanmamış bir gözlem hipotezidir. Doğrulamak için günlük yaşamda bu konu başlığı altında hangi eğilimin tekrar ettiğine bakmak yeterlidir.`));
    }
    // Sidereal
    const noT = Z.noT, sAsc = noT ? 0 : C.norm(N.houses.asc - Z.ay), hOf = lon => Math.floor(C.norm(lon - sAsc) / 30) + 1;
    const moved = PL10.filter(k => C.signOf(Z.trop[k]) !== C.signOf(Z.sid[k]));
    const sCards = [intro('sidereal', `${C.AYANAMSA[ZS_ST.ay].ad} ayanamşasıyla ${n1(Z.ay)}° geri kayılır; ${moved.length ? moved.map(k => NM(k)).join(', ') + ' bir önceki burca düşer.' : 'hiçbir gezegen burç değiştirmez.'}`)];
    for (const k of PL10) {
      const sg = C.signOf(Z.sid[k]), ts = C.signOf(Z.trop[k]), nk = k === 'Moon' ? naksOf(Z.sid.Moon) : null, h = noT ? null : hOf(Z.sid[k]);
      const shift = sg !== ts ? `Tropikalde ${C.SIGNS[ts]} burcundaydı: kişilikte ${SG_(ts).light} yaşanan bu ilke, ruh düzeyinde ${SG_(sg).light} bir çizgiye doğru olgunlaşıyor.` : `Tropikaldeki burcunu korudu (${C.SIGNS[ts]}): kişilik ve ruh katmanı bu konuda aynı çizgiyi paylaşıyor.`;
      const nks = nk ? ` Hint astrolojisinde Ay’ın menzili en çok bakılan ayrıntıdır: Ay ${MT.NAKSHATRA[nk.i]} nakshatrasının ${nk.pada}. padasında.` : '';
      const hs_ = h ? ` Eşit evlerle ${h}. evde (${Y.HOUSE[h].short}): ruhun bu ilkeyi ${Y.HOUSE[h].topic} alanında tamamlamak istediği okunur.` : '';
      sCards.push(zqCard('sidereal', k, `${G(k)}${NM(k)}`, `${C.SIGNS[sg]} ${dms(Z.sid[k]).t}${N.pts[k].retro ? ', geri' : ''} · tropikalde ${C.SIGNS[ts]}${nk ? ' · ' + MT.NAKSHATRA[nk.i] : ''}${h ? ' · ' + h + '. ev' : ''}`,
        `${Y.P[k].core} Sidereal zodyakta ${C.SIGNS[sg]} burcunda ${SG_(sg).light} bir nitelik kazanır; gölgede ${SG_(sg).shadow} olabilir. ${shift}\n${PP(k)} için bu konum ${zTone(sg)}; ${SG_(sg).zr} alanına işaret eder.${nks}${hs_} Hint (Jyotish) geleneği bu katmanı karmanın tamamlanması ve ruhun olgunlaşma yönü olarak okur; bir gözlem hipotezidir.`));
    }
    // Tropikal: Doğum haritan kartlarının aynısı
    const tKeys = Y.rankSignals(N).order;
    const tCards = tKeys.map(k => natalCardHtml(N, k));
    // Drakonik
    const D = Z.dr, as = C.draconicNatalAspects(N, D, Z.noT), paras = Y.draconicReading(N, D, as, Z.noT), byName = {};
    for (const t of paras) { const m = t.match(/^<b>Draconic ([^<·.]+?)(?: · [^<]*)?\.<\/b> ?([\s\S]*)$/); if (m) (byName[m[1].trim()] = byName[m[1].trim()] || []).push(m[2]); }
    const dCards = [intro('draconic', (paras[0] || '').replace(/^<b>[^<]*<\/b> ?/, ''))];
    for (const k of PL10) {
      const q = D.pts[k], txt = byName[(Y.NAME && Y.NAME[k]) || NM(k)]; if (!q || !txt) continue;
      dCards.push(zqCard('draconic', k, `${G(k)}${NM(k)}`, `${C.SIGNS[q.sign]} ${dms(q.lon).t} · doğumda ${C.SIGNS[C.signOf(q.nat)]}${Z.noT ? '' : ' · doğum haritanın ' + q.onNatal + '. evine düşer'}`, txt.join(' ') + `\nDrakonik zodyak Kuzey Düğüm’den başlar: bu konum, ${PP(k)} için doğum haritasındaki kişilik katmanının altındaki ruhsal zemini ve ${zTone(q.sign)} bir sözleşmeyi anlatır. Doğumdaki konumla (${C.SIGNS[C.signOf(q.nat)]}) karşılaştırınca aradaki fark, dışarıda görünen ile içeride aranan arasındaki mesafedir; gözlem hipotezi olarak okunur.`));
    }
    return { h: hCards, s: sCards, t: tCards, d: dCards };
  }
  function zodOv() {
    const Z = zodLayers(), cell = v => v == null ? '<span class="muted">—</span>' : posL(v);
    const rowsOf = Z => Z.keys.map(k => `<tr><td>${G(k)}${zNm(k)}</td><td>${cell(Z.hel[k])}</td><td>${cell(Z.sid[k])}</td><td>${cell(Z.trop[k])}</td><td>${cell(Z.dra[k])}</td></tr>`).join('') + `<tr><td>${G('Earth')}Dünya</td><td>${cell(Z.hel.Earth)}</td><td colspan="3"><span class="muted">Güneş’in karşısı</span></td></tr>`;
    const rows = rowsOf(Z);
    const cityN = dwCity(), MN = C.chart({ ut: NOW, lat: cityN[1], lon: cityN[2], hsys: S.hsys }), rowsNow = rowsOf(zodLayers(MN));
    const lay = MT.KATMAN.map(x => `<tr><td><b>${x.ad}</b><br><span class="muted">${x.katman} katmanı</span></td><td>${x.duzey}</td><td>${x.not}</td></tr>`).join('');
    const shifted = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].filter(k => C.signOf(Z.trop[k]) !== C.signOf(Z.sid[k]));
    const sunLine = `Güneş’in burcu tropikalde ${SG(C.signOf(Z.trop.Sun))} <b>${C.SIGNS[C.signOf(Z.trop.Sun)]}</b>, siderealde ${SG(C.signOf(Z.sid.Sun))} <b>${C.SIGNS[C.signOf(Z.sid.Sun)]}</b>, drakonikte ${SG(C.signOf(Z.dra.Sun))} <b>${C.SIGNS[C.signOf(Z.dra.Sun)]}</b>. Heliosentrik haritada Güneş yok; Dünya ${posL(Z.hel.Earth)}.`;
    const layL = MT.KATMAN.map(x => `<li><b>${x.ad}</b> <span class="muted">${x.katman} katmanı</span><br><span class="zo-d">${x.duzey}</span><br><span class="muted">${x.not}</span></li>`).join('');
    return `<div class="block"><span class="kicker">Şimdi</span><h3>Gökyüzü bugün, dört konum</h3><p class="meta">Şu anki gökyüzü (Bugün dünya şehrinin anı) dört zodyakta; altında doğum anının aynı tablosu.</p><div class="tbl-wrap"><table class="zod-cmp"><thead><tr><th>Nokta</th><th>Heliosentrik</th><th>Sidereal</th><th>Tropikal</th><th>Drakonik</th></tr></thead><tbody>${rowsNow}</tbody></table></div></div>`
      + `<div class="block"><span class="kicker">Doğum anın</span><h3>Aynı noktalar, dört konum</h3><p>${sunLine}</p><p class="meta">Tropikalden sideriale ${n1(Z.ay)}° (${C.AYANAMSA[ZS_ST.ay].ad} ayanamşası) geri kayılır; ${shifted.length ? shifted.map(k => NM(k)).join(', ') + ' burç değiştirdi' : 'hiçbir gezegen burç değiştirmedi'}${Z.noT ? ' (saat bilinmediği için Yükselen ve MC yok)' : ''}.</p><div class="tbl-wrap"><table class="zod-cmp"><thead><tr><th>Nokta</th><th>Heliosentrik</th><th>Sidereal</th><th>Tropikal</th><th>Drakonik</th></tr></thead><tbody>${rows}</tbody></table></div><p class="meta">Dört katman aynı anda okunur: kişilik tropikalde, ruhun tamamlanması siderealde, soy ve sözleşmeler drakonikte, bilinç heliosentrikte. Her katman kendi başına bir hipotezdir.</p></div>`
      + `<!--SIDE--><div class="block"><span class="kicker">Dört katman</span><h3>Hangi katman neyi anlatır</h3><ol class="zo-lay">${layL}</ol></div>`;
  }
  function renderZodOv() { const el = $('#zod-ov'), sd = $('#zod-side'); if (!el) return; if (!gateOk()) { el.innerHTML = ''; if (sd) sd.innerHTML = ''; return; } const [m, sdH] = zodOv().split('<!--SIDE-->'); el.innerHTML = m; if (sd) sd.innerHTML = sdH || ''; }

  /* ---- 4 Zodyak > Kişisel: dört katman, her birinde önce kartlı yorum, altında yerleşimler */
  const ZPANE = { g: 'h', k: 'h' };
  function zPaneShow(w) {
    const root = $(w === 'g' ? '#tab-zgenel' : '#tab-zkisisel'); if (!root) return;
    for (const p of $$('.zpane', root)) p.hidden = p.dataset.zp !== ZPANE[w];
    for (const b of $$((w === 'g' ? '#tab-zgenel' : '#tab-zkisisel') + ' .zk-seg [data-z]')) b.setAttribute('aria-pressed', String(b.dataset.z === ZPANE[w]));
  }
  let ZWIRED = false;
  function zWire() {
    if (ZWIRED) return; ZWIRED = true;
    const rg = $('#tab-zgenel'); if (rg) rg.addEventListener('click', ev => { const b = ev.target.closest('.zk-seg [data-z]'); if (!b) return; ZPANE.g = b.dataset.z; zPaneShow('g'); });
    const rk = $('#tab-zkisisel'); if (rk) rk.addEventListener('click', ev => { const b = ev.target.closest('.zk-seg [data-z]'); if (!b) return; ZPANE.k = b.dataset.z; zPaneShow('k'); });
  }
  /* Kişisel Zodyak: üstte 4-2 (solda açılar | harita | konumlar, sağda dört düğme ve katman girişi), altta 3-3 liste-deste */
  function zkPane(w, z, o) {
    const root = w === 'g' ? '#tab-zgenel' : '#tab-zkisisel';
    const x = Object.fromEntries(MT.KATMAN.map(v => [v.k, v]))[o.layer];
    const T = o.wid && window.SemWheelTables ? window.SemWheelTables(o.wid, 12) : null;
    const seg = `<div class="zk-seg" role="group" aria-label="Zodyak katmanı">${[['h', 'Heliosentrik'], ['s', 'Sidereal'], ['t', 'Tropikal'], ['d', 'Drakonik']].map(([k, n]) => `<button class="chip" type="button" data-z="${k}" aria-pressed="${k === ZPANE[w]}">${n}</button>`).join('')}</div>`;
    const head = `<div class="zhead-c"><span class="kicker">${x.katman} katmanı · ${x.duzey}</span><h3>${o.title}</h3><p>${o.intro}</p>${o.extra || ''}</div>`;
    const rows = o.items.map((it, i) => `<tr class="asp-go" data-i="${i}" tabindex="0" role="button" title="Okumaya git">${it.row.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    const split = `<div class="lun-split"><div class="block lun-l"><span class="kicker">${o.lk}</span><h3>${o.lh}</h3><div class="tbl-wrap"><table class="asp-list lun-t"><thead><tr>${o.heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>${o.leg ? `<p class="al-leg">${o.leg}</p>` : ''}</div><div class="block lun-r"><span class="kicker">Okuma</span><h3>${o.rh}</h3><div class="zq-deck">${o.items.map(it => it.card).join('')}</div></div></div>`;
    const el = $(root + ' .zpane[data-zp=' + z + ']'); if (!el) return;
    el.innerHTML = `<div class="zk-top"><div class="zk-l"><div class="zk-trio"><div class="zk-a"><span class="kicker">Açılar</span><div class="tbl-wrap">${T ? T.asp : ''}</div></div><div class="zk-c"><figure class="plate"><div>${o.svg}</div><figcaption>${o.cap}</figcaption></figure></div><div class="zk-p"><span class="kicker">Konumlar</span><div class="tbl-wrap">${T ? T.pos : ''}</div></div></div></div><div class="zk-r">${seg}${head}</div></div>${split}`;
    lunWire(el.querySelector('.lun-split'));
    const sel = el.querySelector('.zs-ay'); if (sel) { sel.value = ZS_ST.ay; sel.addEventListener('change', () => { ZS_ST.ay = sel.value; (w === 'g' ? renderZGenel : renderZKisisel)(); }); }
  }
  function renderZKisisel() { zWire(); if (!gateOk()) { for (const p of $$('#tab-zkisisel .zpane')) p.innerHTML = ''; zPaneShow('k'); return; } const Z = zodLayers(); zRender('k', N, Z, zodQuad(Z).t); }
  function zRender(w, n, Z, tCards) {
    const noT = Z.noT, LK = w === 'g' ? 'Şu an' : 'Doğum anın', cards = { t: tCards }, X = Object.fromEntries(MT.KATMAN.map(v => [v.k, v]));
    const widOf = svg => { const m = svg.match(/data-wid="(\d+)"/); return m ? m[1] : null; };
    const PL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    const cardsOf = html => html.map(h => { const t = document.createElement('div'); t.innerHTML = h; return t; });
    const SGN = i => `${SG(i)} ${C.SIGNS[i]}`;
    // Heliosentrik: açı yorumları
    { const B = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], hel = Z.hel, pts = {}, asp = [], items = [];
      for (const k of B.concat('Earth')) pts[k] = { lon: hel[k], retro: false, house: Math.floor(hel[k] / 30) + 1 };
      const keys = Object.keys(pts);
      for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) { const r = C.aspectOf(hel[keys[i]], hel[keys[j]], 1); if (r) asp.push({ a: keys[i], b: keys[j], asp: r.asp.key, dev: r.dev }); }
      asp.sort((p, q) => p.dev - q.dev);
      const cusps = [0].concat(Array.from({ length: 12 }, (_, i) => i * 30));
      const wc = { houses: { asc: 0, mc: 270, cusps }, pts, aspects: asp };
      const svg = wheel(wc, null, 'Heliosentrik çark').replace(/<text[^>]*class="w-ax-l"[^>]*>[^<]*<\/text>/g, '');
      const ord = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], NP = Y.NATAL_PAIR;
      for (const x of asp) {
        const kind = { conj: 'conj', sq: 'hard', opp: 'hard', sext: 'soft', tri: 'soft' }[x.asp]; if (!kind || x.a === 'Earth' || x.b === 'Earth') continue;
        const [p, q] = ord.indexOf(x.a) <= ord.indexOf(x.b) ? [x.a, x.b] : [x.b, x.a], e = NP[p] && NP[p][q], tx = e && e[kind]; if (!tx) continue;
        items.push({ row: [`${G(x.a)}${NM(x.a)} ${aspG(x.asp)} ${G(x.b)}${NM(x.b)}`, `${AN_TR[x.asp] || aspN(x.asp)} <span class="muted">${n1(x.dev)}°</span>`], card: zqCard('helio', 'a' + items.length, `${G(x.a)}${NM(x.a)} ${aspG(x.asp)} ${G(x.b)}${NM(x.b)}`, `${AN_TR[x.asp] || aspN(x.asp)} · orb ${n1(x.dev)}° · Güneş’ten bakış`, tx) });
      }
      zkPane(w, 'h', { layer: 'helio', wid: widOf(svg), svg, cap: 'Heliosentrik harita (Fagan–Allen zodyağı): 0° Koç’tan başlar.', title: 'Heliosentrik harita', intro: `Gezegenler Güneş’ten görüldüğü gibi yerleşir; Dünya Güneş’in karşısındadır. ${X.helio.not}`, lk: LK, lh: 'Heliosentrik açılar', heads: ['Çift', 'Açı'], rh: 'Açıların okuması', items, leg: 'Dünya’yla kurulan açılar listelenmedi; yalnız gezegen çiftleri gösterilir.' });
    }
    // Sidereal: burç ve ev değişimleri
    { const asc = noT ? 0 : C.norm(n.houses.asc - Z.ay), cusps = [0].concat(Array.from({ length: 12 }, (_, i) => C.norm(asc + i * 30))), hOf = lon => Math.floor(C.norm(lon - asc) / 30) + 1;
      const pts = {}; for (const k of ZPTS) pts[k] = { lon: Z.sid[k], retro: n.pts[k].retro, house: noT ? 1 : hOf(Z.sid[k]) };
      const wc = { houses: { asc, mc: noT ? 270 : Z.sid.MC, cusps }, pts, aspects: n.aspects.filter(x => pts[x.a] && pts[x.b]) };
      const svg = wheel(wc, null, 'Sidereal çark'), items = [];
      for (const k of PL) {
        const ts = C.signOf(Z.trop[k]), ss = C.signOf(Z.sid[k]), th = noT ? null : n.pts[k].house, sh = noT ? null : hOf(Z.sid[k]);
        if (ts === ss && (noT || th === sh)) continue;
        const bits = []; if (ts !== ss) bits.push(`${SGN(ts)} → ${SGN(ss)}`); if (!noT && th !== sh) bits.push(`${th}. ev → ${sh}. ev`);
        const txt = []; if (ts !== ss) txt.push(`Tropikalde ${C.SIGNS[ts]} burcundaydı: kişilikte ${Y.SIGN[ts].light} yaşanan bu ilke, ruh düzeyinde ${Y.SIGN[ss].light} bir çizgiye doğru olgunlaşıyor.`);
        if (!noT && th !== sh) txt.push(`Tropikal haritada ${th}. evdeydi (${Y.HOUSE[th].short}); siderealde ${sh}. eve (${Y.HOUSE[sh].short}) geçer: ruhun bu ilkeyi ${Y.HOUSE[sh].topic} alanında tamamlamak istediği okunur.`);
        items.push({ row: [`${G(k)}${NM(k)}`, bits.join(' · ')], card: zqCard('sidereal', 'c' + k, `${G(k)}${NM(k)}`, bits.join(' · '), txt.join('\n')) });
      }
      if (!items.length) items.push({ row: ['—', 'Burç ya da ev değişmedi'], card: zqCard('sidereal', 'yok', 'Değişim yok', `${C.AYANAMSA[ZS_ST.ay].ad} ayanamşası`, 'Bu ayanamşayla hiçbir gezegen burç ya da ev değiştirmedi; kişilik ve ruh katmanı aynı çizgiyi paylaşıyor.') });
      const sel = `<div class="qbar"><label>Ayanamşa<select class="zs-ay"><option value="lahiri">Lahiri (Hint resmî)</option><option value="fagan">Fagan–Bradley (Batı sidereal)</option></select></label></div>`;
      zkPane(w, 's', { layer: 'sidereal', wid: widOf(svg), svg, cap: `Sidereal harita (${C.AYANAMSA[ZS_ST.ay].ad}): tropikal konumdan ${n1(Z.ay)}° çıkarıldı.`, title: 'Sidereal harita', intro: `Tropikal konumdan ${n1(Z.ay)}° geri kayılır. ${X.sidereal.not}`, extra: sel, lk: 'Tropikalden siderale', lh: 'Burç ve ev değişimleri', heads: ['Gezegen', 'Değişim'], rh: 'Değişimlerin okuması', items, leg: noT ? 'Doğum saati bilinmediği için yalnız burç değişimleri gösterilir.' : 'Evler Yükselen’den eşit 30°’lik dilimlerle kurulur.' });
    }
    // Tropikal: mevcut kartlar
    { const svg = wheel(n, null, 'Tropikal çark'), cs = cardsOf(cards.t);
      const items = cs.map((t, i) => { const h = t.querySelector('h3'), m = t.querySelector('.meta'); return { row: [h ? h.textContent : '', esc(m ? m.textContent : '')], card: cards.t[i] }; });
      zkPane(w, 't', { layer: 'tropik', wid: widOf(svg), svg, cap: 'Tropikal harita: Doğum haritan sekmesindeki harita.', title: 'Tropikal harita', intro: X.tropik ? X.tropik.not : '', lk: LK, lh: 'Tropikal yerleşimler', heads: ['Başlık', 'Konum'], rh: 'Yerleşimlerin okuması', items });
    }
    // Drakonik: ev değişimleri
    { const D = Z.dr, pts = {}; for (const k of D.keys) if (k !== 'ASC' && k !== 'MC') pts[k] = { lon: D.pts[k].lon, retro: D.pts[k].retro, house: D.pts[k].house };
      const wc = { houses: { asc: D.asc, mc: D.mc, cusps: D.cusps }, pts, aspects: n.aspects.filter(x => pts[x.a] && pts[x.b]) };
      const svg = wheel(wc, null, 'Drakonik çark'), items = [];
      if (!noT) for (const k of PL) {
        const q = D.pts[k]; if (!q) continue; const th = n.pts[k].house;
        if (q.onNatal === th) continue;
        items.push({ row: [`${G(k)}${NM(k)}`, `${th}. ev → ${q.onNatal}. ev`], card: zqCard('draconic', 'e' + k, `${G(k)}${NM(k)}`, `${th}. ev → ${q.onNatal}. ev · drakonikte ${C.SIGNS[q.sign]}`, `${w === 'g' ? 'Şimdiki haritada' : 'Doğum haritanda'} ${th}. evdeydi (${Y.HOUSE[th].short}); drakonik konumu ${w === 'g' ? 'şimdiki haritanın' : 'doğum haritanın'} ${q.onNatal}. evine (${Y.HOUSE[q.onNatal].short}) düşer: ruhsal zeminde bu ilke ${Y.HOUSE[q.onNatal].topic} alanını arar.`) });
      }
      if (!items.length) items.push({ row: ['—', noT ? 'Doğum saati yok' : 'Ev değişmedi'], card: zqCard('draconic', 'yok', noT ? 'Ev bilinmiyor' : 'Değişim yok', 'Drakonik evler', noT ? 'Doğum saatini bilmediğin için evler hesaba katılmadı.' : 'Hiçbir gezegenin drakonik konumu doğumdaki evinden başka bir eve düşmedi.') });
      zkPane(w, 'd', { layer: 'draconic', wid: widOf(svg), svg, cap: 'Drakonik harita: her nokta doğum boylamından Kuzey Düğüm boylamı çıkarılarak yerleşir.', title: 'Drakonik harita', intro: `Zodyak Kuzey Düğüm’den başlatılır. ${X.draconic.not}`, lk: 'Doğumdan drakoniğe', lh: 'Ev değişimleri', heads: ['Gezegen', 'Değişim'], rh: 'Değişimlerin okuması', items });
    }
    zPaneShow(w);
  }
  /* Genel: şimdiki gökyüzü dört zodyakta (Bugün dünya şehrinin anı) */
  function renderZGenel() {
    zWire(); zPaneShow('g');
    const c = dwCity(), M = C.chart({ ut: NOW, lat: c[1], lon: c[2], hsys: S.hsys }), Z = zodLayers(M);
    const SG_ = i => Y.SIGN[i], PL10 = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    const KAT = Object.fromEntries(MT.KATMAN.map(x => [x.k, x]));
    const intro = (layer, key, extra) => { const x = KAT[key]; return zqCard('g-' + layer, 'giris', x.ad + ' zodyak', `${x.katman} katmanı · ${x.duzey}`, x.not + (extra ? ' ' + extra : '')); };
    const body = (k, sg, lead) => `${Y.P[k].core} ${lead} ${C.SIGNS[sg]} burcunda ${SG_(sg).light} bir nitelik taşıyor; gölgede ${SG_(sg).shadow} olabilir.`;
    const tail = (k, sg) => `${PP(k)} için bu konum ${zTone(sg)}; ${SG_(sg).zr} alanına işaret eder.`;
    const pos = (lon, k) => `${C.SIGNS[C.signOf(lon)]} ${dms(lon).t}${M.pts[k] && M.pts[k].retro ? ', geri' : ''}`;
    const tbl = (head, rows) => `<div class="block"><span class="kicker">Yerleşimler</span><h3>${head[0]}</h3><div class="tbl-wrap"><table><thead><tr>${head.slice(1).map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    // Heliosentrik
    const HB = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], hsg = k => C.signOf(Z.hel[k]);
    const gl = k => k === 'Earth' ? C.norm(M.pts.Sun.lon + 180) : M.pts[k].lon;
    const hC = [intro('helio', 'helio', `Şu an Dünya ${C.SIGNS[hsg('Earth')]} burcunda, Güneş’in tam karşısında.`)];
    for (const k of HB) {
      const sg = hsg(k), gs = C.signOf(gl(k)), nm = k === 'Earth' ? 'Dünya' : NM(k);
      const core = k === 'Earth' ? 'Dünya, heliosentrik haritanın gözlemcisinin durduğu yerdir: hepimizin ayakta durduğu zemin ve ortak sahne.' : null;
      const txt = (core ? `${core} Şu an ${C.SIGNS[sg]} burcunda; sahne ${SG_(sg).light} bir tonda kurulmuş, gölgede ${SG_(sg).shadow} olabilir.` : body(k, sg, 'Güneş’ten bakıldığında şu an'))
        + `\n${gs === sg ? `Dünya’dan görünen konumu da aynı burçta (${C.SIGNS[gs]}): ortak gündemde ve gündelik hayatta bu ilke aynı çizgide görünür.` : `Dünya’dan görünen konumu ${C.SIGNS[gs]} burcunda: gündelik hayatta ${SG_(gs).light} görünen bu ilke, Güneş’in bakışında ${SG_(sg).light} bir çizgiye çağrılır.`} ${k === 'Earth' ? '' : tail(k, sg) + ' '}Gelenek heliosentrik konumu ilkenin süzülmemiş hâli olarak okur; bir gözlem hipotezidir.`;
      hC.push(zqCard('g-helio', k, `${G(k)}${nm}`, `${pos(Z.hel[k], k)} · Güneş’ten bakış`, txt));
    }
    // Sidereal
    const moved = PL10.filter(k => C.signOf(Z.trop[k]) !== C.signOf(Z.sid[k]));
    const sC = [intro('sid', 'sidereal', `${C.AYANAMSA[ZS_ST.ay].ad} ayanamşasıyla ${n1(Z.ay)}° geri kayılır; ${moved.length ? moved.map(k => NM(k)).join(', ') + ' bir önceki burca düşer.' : 'hiçbir gezegen burç değiştirmez.'}`)];
    for (const k of PL10) {
      const sg = C.signOf(Z.sid[k]), ts = C.signOf(Z.trop[k]), nk = k === 'Moon' ? naksOf(Z.sid.Moon) : null;
      const shift = sg !== ts ? `Tropikalde ${C.SIGNS[ts]} burcunda: gündelik dilde ${SG_(ts).light} görünen ilke, ruh düzeyinde ${SG_(sg).light} bir çizgiye doğru olgunlaşıyor.` : `Tropikaldeki burcunu koruyor (${C.SIGNS[ts]}): kişilik ve ruh katmanı bu konuda aynı çizgide.`;
      sC.push(zqCard('g-sid', k, `${G(k)}${NM(k)}`, `${pos(Z.sid[k], k)} · tropikalde ${C.SIGNS[ts]}${nk ? ' · ' + MT.NAKSHATRA[nk.i] : ''}`,
        body(k, sg, 'Sidereal zodyakta şu an') + ' ' + shift + '\n' + tail(k, sg) + (nk ? ` Hint geleneğinde Ay’ın menzili en çok bakılan ayrıntıdır: Ay şu an ${MT.NAKSHATRA[nk.i]} nakshatrasının ${nk.pada}. padasında.` : '') + ' Hint (Jyotish) geleneği bu katmanı karmanın tamamlanması olarak okur; bir gözlem hipotezidir.'));
    }
    // Tropikal
    const tC = [intro('trop', 'tropik', `Şu anın tropikal haritası: Yükselen ${C.SIGNS[C.signOf(M.houses.asc)]}.`)];
    for (const k of PL10) {
      const sg = C.signOf(M.pts[k].lon);
      tC.push(zqCard('g-trop', k, `${G(k)}${NM(k)}`, `${pos(M.pts[k].lon, k)}${M.pts[k].house ? ' · ' + M.pts[k].house + '. ev' : ''}`,
        body(k, sg, 'Şu an') + '\n' + tail(k, sg) + ` Tropikal zodyak mevsimlere bağlı olduğu için bu, kişilik ve gündelik yaşam düzeyindeki ortak havadır; ${M.pts[k].retro ? 'geri hareket ilkenin içe dönük, yeniden gözden geçirilen hâlini gösterir.' : 'doğrudan hareket ilkenin dışa dönük işlediğini gösterir.'}`));
    }
    // Drakonik
    const nn = M.pts.NorthNode.lon, dC = [intro('drac', 'draconic', `Şu an Kuzey Düğüm ${C.SIGNS[C.signOf(nn)]} burcunda; drakonik zodyak buradan, 0° Koç’tan başlar.`)];
    for (const k of PL10) {
      const sg = C.signOf(Z.dra[k]), ts = C.signOf(Z.trop[k]);
      dC.push(zqCard('g-drac', k, `${G(k)}${NM(k)}`, `${C.SIGNS[sg]} ${dms(Z.dra[k]).t} · tropikalde ${C.SIGNS[ts]}`,
        body(k, sg, 'Drakonik zodyakta şu an') + `\nTropikal konumu ${C.SIGNS[ts]} burcunda: ${sg === ts ? 'iki katman aynı çizgide, dışarıda görünen ile ruhsal eğilim örtüşüyor.' : `görünen hâli ${SG_(ts).light}, ruhsal eğilimi ${SG_(sg).light}; aradaki fark ilkenin iki yüzünü gösterir.`} ${tail(k, sg)} Drakonik katman ruhsal sözleşmeler ve kalıtım düzeyi olarak okunur; bir gözlem hipotezidir.`));
    }
    zRender('g', M, Z, tC);
  }
  function zodWheel(pts, asc, cusps, aspects, label) {
    return wheel({ houses: { asc, mc: C.norm(asc + 270), cusps }, pts, aspects }, null, label);
  }
  function renderZHelio() {
    const el = $('#zod-h'); if (!el) return; if (!gateOk()) { el.innerHTML = ''; return; }
    const B = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], hel = {}, pts = {};
    const fa = C.ayanamsa(N.ut, 'fagan');
    for (const k of B) { hel[k] = C.norm(C.helioLon(k, N.ut) - fa); pts[k] = { lon: hel[k], retro: false, house: Math.floor(hel[k] / 30) + 1 }; }
    const asp = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const r = C.aspectOf(hel[B[i]], hel[B[j]], 1); if (r) asp.push({ a: B[i], b: B[j], asp: r.asp.key, dev: r.dev }); }
    asp.sort((x, y) => x.dev - y.dev);
    const cusps = [0].concat(Array.from({ length: 12 }, (_, i) => i * 30));
    const rows = B.map(k => `<tr><td>${G(k)}${NM(k)}</td><td>${posL(hel[k])}</td><td>${posL(C.norm(N.pts[k === 'Earth' ? 'Sun' : k].lon + (k === 'Earth' ? 180 : 0)))}${k === 'Earth' ? ' <span class="muted">(Güneş’in karşısı)</span>' : ''}</td></tr>`).join('');
    const aspRows = asp.slice(0, 14).map(x => `<tr><td>${G(x.a)}${NM(x.a)}</td><td>${AN_TR[x.asp] || aspN(x.asp)}</td><td>${G(x.b)}${NM(x.b)}</td><td class="r">${n1(x.dev)}°</td></tr>`).join('');
    const near = asp.filter(x => x.a === 'Earth' || x.b === 'Earth').slice(0, 4).map(x => `${G(x.a === 'Earth' ? x.b : x.a)}${NM(x.a === 'Earth' ? x.b : x.a)} ${AN_TR[x.asp] || aspN(x.asp)}`).join(', ');
    el.innerHTML = `<div class="spread"><div class="col"><div class="block"><span class="kicker">Okuma</span><h3>Güneş’ten bakan harita</h3><div class="prose"><p>Dünya’dan görünen haritada Güneş merkezdeki gözlemcinin etrafında dolaşır; burada merkez Güneş’tir. Doğduğun anda Dünya ${posL(hel.Earth)} konumunda, yani Güneş’in tam karşısındaydı (Fagan–Allen zodyağında). Dünya’nın öbür gezegenlerle yaptığı açılar bu katmanda kişisel eğilimin sadeleşmiş, gözlemciden bağımsız hâlidir${near ? ': ' + near : ''}.</p><p>Gelenek bu katmanı bilinç ve yüksek benlikle ilişkilendirir. Burada geri hareket yoktur: gezegenler hep ileri gider. Ev ve Yükselen yoktur; çarkta 0° Koç sol tarafa konur.</p><p class="note">Bu katmanda zodyak Fagan–Allen sidereal zodyağıdır (ayanamşa ${n1(fa)}°): gezegenlerin Güneş’ten görünen tropikal boylamından bu değer çıkarılır. Sağdaki tabloda yanında Dünya’dan görünen tropikal konum da durur.</p></div></div></div><div class="col"><figure class="plate"><div>${zodWheel(pts, 0, cusps, asp, 'Heliosentrik çark').replace(/<text[^>]*class="w-ax-l"[^>]*>[^<]*<\/text>/g, '')}</div><figcaption>Heliosentrik harita (Fagan–Allen zodyağı): gezegenlerin Güneş’ten görünen konumu, 0° Koç’tan başlar.</figcaption></figure><div class="block"><span class="kicker">Cetvel</span><h3>Heliosentrik ve geosentrik konum</h3><div class="tbl-wrap"><table><thead><tr><th>Gezegen</th><th>Heliosentrik (Fagan–Allen)</th><th>Dünya’dan görünen (tropikal)</th></tr></thead><tbody>${B.map(k => `<tr><td>${G(k)}${NM(k)}</td><td>${posL(hel[k])}</td><td>${posL(k === 'Earth' ? C.norm(N.pts.Sun.lon + 180) : N.pts[k].lon)}${k === 'Earth' ? ' <span class="muted">(Güneş’in karşısı)</span>' : ''}</td></tr>`).join('')}</tbody></table></div></div><div class="block"><span class="kicker">Açılar</span><h3>Heliosentrik açılar</h3><div class="tbl-wrap"><table><thead><tr><th>Gezegen</th><th>Açı</th><th>Gezegen</th><th class="r">Orb</th></tr></thead><tbody>${aspRows}</tbody></table></div></div></div></div>`;
  }
  const naksOf = lon => { const w = 360 / 27, i = Math.floor(C.norm(lon) / w); return { i, pada: Math.floor((C.norm(lon) - i * w) / (w / 4)) + 1 }; };
  function renderZSid() {
    const el = $('#zod-s'); if (!el) return;
    const sel = $('#zs-ay'); if (sel && !sel.dataset.w) { sel.dataset.w = 1; sel.addEventListener('change', () => { ZS_ST.ay = sel.value; renderZSid(); }); }
    if (sel) sel.value = ZS_ST.ay;
    if (!gateOk()) { el.innerHTML = ''; return; }
    const Z = zodLayers(), noT = Z.noT, asc = noT ? 0 : C.norm(N.houses.asc - Z.ay), cusps = [0].concat(Array.from({ length: 12 }, (_, i) => C.norm((noT ? 0 : asc) + i * 30)));
    const hOf = lon => Math.floor(C.norm(lon - asc) / 30) + 1;
    const pts = {}; for (const k of ZPTS) pts[k] = { lon: Z.sid[k], retro: N.pts[k].retro, house: noT ? 1 : hOf(Z.sid[k]) };
    const wc = { houses: { asc, mc: noT ? 270 : Z.sid.MC, cusps }, pts, aspects: N.aspects.filter(x => pts[x.a] && pts[x.b]) };
    const shifted = ZPTS.slice(0, 10).filter(k => C.signOf(Z.trop[k]) !== C.signOf(Z.sid[k]));
    const sg = k => `${SG(C.signOf(Z.sid[k]))} <b>${C.SIGNS[C.signOf(Z.sid[k])]}</b>`;
    const nk = naksOf(Z.sid.Moon);
    const read = [`Her nokta tropikal konumundan <b>${n1(Z.ay)}°</b> geri kayar (${C.AYANAMSA[ZS_ST.ay].ad} ayanamşası, doğum yılın için). ${shifted.length ? `${shifted.map(k => NM(k)).join(', ')} bu yüzden bir önceki burca düştü.` : 'Gezegenlerin hiçbiri burç değiştirmedi.'}`,
      `Güneş siderealde ${sg('Sun')}, Ay ${sg('Moon')}${noT ? '' : `, Yükselen ${SG(C.signOf(Z.sid.ASC))} <b>${C.SIGNS[C.signOf(Z.sid.ASC)]}</b>`}. Tropikaldeki burçlarınla karşılaştır: Güneş ${SG(C.signOf(Z.trop.Sun))} ${C.SIGNS[C.signOf(Z.trop.Sun)]}, Ay ${SG(C.signOf(Z.trop.Moon))} ${C.SIGNS[C.signOf(Z.trop.Moon)]}.`,
      `Hint astrolojisinde Ay’ın menzili (nakshatra) en çok bakılan ayrıntıdır: Ay <b>${MT.NAKSHATRA[nk.i]}</b> nakshatrasının ${nk.pada}. padasında.`,
      noT ? 'Doğum saatini bilmediğin için Yükselen, MC ve evler hesaba katılmadı.' : 'Evler Yükselen’den eşit 30°’lik dilimlerle kurulur.'];
    const rows = Z.keys.map(k => { const n = naksOf(Z.sid[k]); return `<tr><td>${G(k)}${zNm(k)}</td><td>${posL(Z.sid[k])}</td><td>${posL(Z.trop[k])}</td><td>${MT.NAKSHATRA[n.i]} <span class="muted">${n.pada}. pada</span></td>${noT ? '' : `<td class="r">${k === 'ASC' ? 1 : k === 'MC' ? 10 : hOf(Z.sid[k])}</td>`}</tr>`; }).join('');
    el.innerHTML = `<div class="spread"><div class="col"><div class="block"><span class="kicker">Okuma</span><h3>Sidereal haritan</h3><div class="prose">${read.map(t => `<p>${t}</p>`).join('')}</div></div></div><div class="col"><figure class="plate"><div>${wheel(wc, null, 'Sidereal çark')}</div><figcaption>Sidereal harita (${C.AYANAMSA[ZS_ST.ay].ad}): tropikal konumdan ${n1(Z.ay)}° çıkarıldı.</figcaption></figure><div class="block"><span class="kicker">Cetvel</span><h3>Sidereal konumlar</h3><div class="tbl-wrap"><table><thead><tr><th>Nokta</th><th>Sidereal</th><th>Tropikal</th><th>Nakshatra</th>${noT ? '' : '<th class="r">Ev</th>'}</tr></thead><tbody>${rows}</tbody></table></div></div></div></div>`;
  }
  function renderZTrop() {
    const el = $('#zod-t'); if (!el) return; if (!gateOk()) { el.innerHTML = ''; return; }
    const noT = noTime(), keys = ZPTS.concat(noT ? [] : ['ASC', 'MC']), asc = noT ? 0 : N.houses.asc, ascSg = C.signOf(asc);
    const eq = lon => Math.floor(C.norm(lon - asc) / 30) + 1, ws = lon => (C.signOf(lon) - ascSg + 12) % 12 + 1;
    const hs = { P: 'Plasidus', K: 'Koch', W: 'Bütün burç', O: 'Porphyry', E: 'Eşit ev', R: 'Regiomontanus' }[N.houses.hsys] || 'seçili sistem';
    const rows = keys.map(k => { const p = N.pts[k]; return `<tr><td>${G(k)}${zNm(k)}</td><td>${posL(p.lon)}${p.retro ? ' <span class="muted">geri</span>' : ''}</td>${noT ? '' : `<td class="r">${k === 'ASC' ? 1 : k === 'MC' ? 10 : p.house}</td><td class="r">${k === 'ASC' ? 1 : eq(p.lon)}</td><td class="r">${k === 'ASC' ? 1 : ws(p.lon)}</td>`}</tr>`; }).join('');
    el.innerHTML = `<div class="spread"><div class="col"><div class="block"><span class="kicker">Okuma</span><h3>Tropikal haritan</h3><div class="prose"><p>Tropikal zodyak Güneş’in mevsimlerine bağlıdır: 0° Koç ilkbahar noktasıdır. Gelenek bunu bu enkarnasyonun, yani bu hayatta yaşanan kişiliğin ve olayların katmanı sayar. Doğum haritan sekmesindeki harita da tropikaldir; bu sekme aynı haritayı dört katmanın içinde bir halka olarak gösterir.</p><p>Evler iki bakışla okunur: <b>Eşit</b> ve <b>bütün burç</b> evleri nesnel koşulları (neler olduğunu), ${esc(hs)} gibi dilimleri eşit olmayan sistemler öznel bakışı (nasıl yaşandığını) anlatır. Aşağıda üçü yan yana.</p>${noT ? '<p class="note">Doğum saatini bilmediğin için Yükselen, MC ve evler hesaba katılmadı.</p>' : ''}</div></div></div><div class="col"><figure class="plate"><div>${wheel(N, null, 'Tropikal çark')}</div><figcaption>Tropikal harita (${esc(hs)} evleri).</figcaption></figure><div class="block"><span class="kicker">Cetvel</span><h3>Tropikal konumlar ve evler</h3><div class="tbl-wrap"><table><thead><tr><th>Nokta</th><th>Konum</th>${noT ? '' : `<th class="r">${esc(hs)}</th><th class="r">Eşit</th><th class="r">Bütün burç</th>`}</tr></thead><tbody>${rows}</tbody></table></div></div></div></div>`;
  }

  // ------------------------------------------------------------ satranç sekmeleri: 28 menzil + 36 dekan tahtası
  const SQ = window.SatrancTahta;
  const SQ_ST = { g: { sel: null }, k: { sel: null, mode: 'both' } };
  let SQ_T = null, SQ_WIRED = false;
  const SQ_PH = ['Yeni Ay', 'Hilal', 'İlk dördün', 'Şişkin Ay', 'Dolunay', 'Yayılan Ay', 'Son dördün', 'Balsamik Ay'];
  const sqGl = () => Object.fromEntries(SQ.PL.map(k => [k, C.GLYPH[k]]));
  const sqNm = () => Object.fromEntries(SQ.PL.map(k => [k, NM(k)]));
  const sqNowLons = ut => Object.fromEntries(SQ.PL.map(k => [k, C.bodyLon(k, ut)]));
  const sqChartLons = c => Object.fromEntries(SQ.PL.map(k => [k, c.pts[k].lon]));
  const sqPhase = (moon, sun) => Math.floor(((C.norm(moon - sun) + 22.5) % 360) / 45);
  // Ay'ın boylamı hedef boylamı ilk geçtiği an (32 güne kadar, 6 saatlik adımlarla ara, sonra ikiye bölerek daralt)
  function sqMoonNext(ut, target) {
    const f = u => C.sdiff(C.bodyLon('Moon', u), target);
    let a = ut, fa = f(a);
    for (let i = 0; i < 130; i++) {
      const b = a + 0.25, fb = f(b);
      if (fa < 0 && fb >= 0 && fb - fa < 90) { let lo = a, hi = b; for (let j = 0; j < 30; j++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; }
      a = b; fa = fb;
    }
    return null;
  }
  const sqDecTxt = (lon, pl) => { const d = SQ.decanOf(lon), sg = Math.floor(d / 3), ru = SQ.decanRuler(d); return `${SG(sg)} ${C.SIGNS[sg]} ${d % 3 + 1}. dekan · ${G(ru)}${NM(ru)}${pl && ru === pl ? ' · <b class="red">kendi yüzünde</b>' : ''}`; };
  const sqMnTxt = lon => { const m = SQ.mansionOf(lon), ru = SQ.mansionRuler(m); return `${m}. menzil · ${esc(SQ.MN[m - 1])} · ${G(ru)}${NM(ru)}`; };
  function sqTable(sets) {
    const card = k => `<div class="sq7"><h4>${SQ.PIECE[k]}<br>${G(k)}${NM(k)}</h4>${sets.map(s => { const lon = s.lons[k]; return `<div class="st"><b>${s.label}</b>${pos(lon)}<span class="muted">${sqDecTxt(lon, k)}</span><span class="muted">${sqMnTxt(lon)}</span><span class="muted">Kareler: ${SQ.squareName('o' + SQ.mansionOf(lon))} · ${SQ.squareName('d' + SQ.decanOf(lon))}</span></div>`; }).join('')}</div>`;
    return `<div class="sq-seven">${SQ.PL.map(card).join('')}</div>`;
  }
  function sqInfo(key, sets) {
    const isO = key[0] === 'o', v = +key.slice(1), here = [];
    for (const s of sets) for (const k of SQ.PL) {
      const lon = s.lons[k]; if (!Number.isFinite(lon)) continue;
      if (isO ? SQ.mansionOf(lon) === v : SQ.decanOf(lon) === v) here.push(`${SQ.PIECE[k]} · ${G(k)}${NM(k)} ${pos(lon)}${s.tag ? ` <span class="muted">(${s.tag})</span>` : ''}${!isO && SQ.decanRuler(v) === k ? ' · <b class="red">kendi yüzünde</b>' : ''}`);
    }
    let h, body;
    if (isO) {
      const a = SQ.mansionStart(v), ru = SQ.mansionRuler(v);
      h = `${v}. menzil · ${esc(SQ.MN[v - 1])}`;
      body = `<p>Yönetici ${G(ru)}${NM(ru)}. Aralık ${pos(a)} – ${pos(a + SQ.MSPAN)}; Ay bu dilimde yaklaşık bir gün kalır.</p>`;
    } else {
      const sg = Math.floor(v / 3), k = v % 3, ru = SQ.decanRuler(v);
      h = `${SG(sg)} ${C.SIGNS[sg]} ${k + 1}. dekan`;
      body = `<p>Yönetici ${G(ru)}${NM(ru)}. Aralık ${pos(sg * 30 + k * 10)} – ${pos(sg * 30 + k * 10 + 10)}, on derecelik dilim.</p>`;
    }
    body = `<p>Satranç karesi: <b>${SQ.squareName(key)}</b>.</p>` + body;
    body += here.length ? `<p>Bu karede: ${here.join('; ')}.</p>` : '<p class="muted">Bu karede şu an gezegen yok.</p>';
    return [h, body];
  }
  function sqRank(isDay, phs, city) {
    const P = SQ.PIECE, cell = (k, on) => `<div${on ? ' class="on"' : ''}><span class="g">${SQ.CHESS[k]}</span><span class="p">${C.GLYPH[k]}</span>${P[k]}<br>${NM(k)}</div>`;
    const L = ['Saturn', 'Mercury', 'Jupiter', 'Sun'], R = ['Moon', 'Venus', 'Mercury', 'Mars'];
    const pawn = SQ_PH.map((n, i) => { const on = phs.some(p => p.i === i && !p.hol), gh = phs.some(p => p.i === i && p.hol); return `<div class="${on ? 'on' : ''}${gh ? ' ghost' : ''}"><span class="g">${SQ.PAWN}</span><span class="p">${i + 1}</span>${n}</div>`; });
    return `<div class="sq-rank">${L.map(k => cell(k, isDay)).join('')}${R.map(k => cell(k, !isDay)).join('')}</div>`
      + `<p class="sq-key">Çerçeveli yarı haritanın sektidir: ${isDay ? 'gündüz haritası, Güneş ufkun üstünde; Güneş’in tarafı öne çıkar' : 'gece haritası, Güneş ufkun altında; Ay’ın tarafı öne çıkar'}${city ? ' · ' + esc(city) + ' için' : ''}.</p>`
      + `<div class="sq-rank sq-pawns">${pawn.join('')}</div>`
      + `<p class="sq-key">Sekiz piyon Ay’ın sekiz evresidir; ${phs.length > 1 ? 'düz çerçeve doğumdaki, kesikli çerçeve şimdiki evre.' : 'çerçeveli olan evre.'}</p>`;
  }
  const SQ_HOW = who => `<p>Tahta iki halkadan oluşur. Dış çerçevedeki 28 kare Ay’ın 28 menzilidir: Ay zodyağı yaklaşık 27,3 günde dolaşır ve hemen her gün bir sonraki menzile geçer. Sayım sol alt köşedeki 1’den saat yönünde gider; yöneticiler hafta günü sırasının (Güneş, Ay, Mars, Merkür, Jüpiter, Venüs, Satürn) dört kez tekrarıdır, bu yüzden dört köşe Güneş’indir.</p>
<p>İçteki 36 kare dekandır: her burç 10°’lik üç dekana bölünür ve her sütunda iki burç alt alta durur. Yöneticiler klasik Keldani sırasıyla (Mars, Güneş, Venüs, Merkür, Ay, Satürn, Jüpiter) Koç’un ilk dekanından başlayıp kesintisiz akar. Bir gezegen kendi dekanındaysa “yüzünde” sayılır; bu, eski değer cetvelinin en küçük basamağıdır ve dairesi kırmızı halkayla çizilir.</p>
${who ? `<p>${who}</p>` : ''}
<p class="muted">Bu tahta bir konum haritasıdır, yorum değil: satranç oyununu etkilemez ve bir kareye ya da taşa kehanet bağlamaz. Menziller tropik 0° Koç’tan sayılır; menzil yöneticilerinin hafta günü sırasıyla atanması bu şemaya özgüdür, klasik kaynaklarda başka atamalar da vardır.</p>`;
  const SQ_RU = {
    Sun: ['ilgi kendine ve görünür olana dönebilir; yaptığın işin görülmesini daha çok isteyebilirsin', 'netlik ve cesaret', 'başkasının payını gözden kaçırmak', 'Kimin takdirini bekliyorsun, ve o olmadan da yapar mıydın?'],
    Moon: ['duygular ve gündelik ihtiyaçlar öne çıkabilir; ev, sofra ve tanıdık insanlar daha değerli görünebilir', 'yumuşaklık ve sezgi', 'ruh hâlinin kararları yönetmesi', 'Bugün hangi küçük ihtiyacını erteliyorsun?'],
    Mars: ['iş, rekabet ve acele öne çıkabilir; bir şeyi başlatma isteği artabilir', 'kararlılık', 'sabırsızlık ve sert çıkışlar', 'Bugün neyi başlatmak için yalnızca biraz cesarete ihtiyacın var?'],
    Mercury: ['konuşma, yazışma ve öğrenme öne çıkabilir; zihin her zamankinden daha çabuk dönebilir', 'çabukluk ve merak', 'dağınıklık ve yarım kalan cümleler', 'Söylemek istediğin hangi şeyi hâlâ yazmadın?'],
    Jupiter: ['genişleme, öğrenme ve cömertlik öne çıkabilir; olasılıklara daha iyimser bakabilirsin', 'cömertlik ve geniş bakış', 'abartı ve fazla söz vermek', 'Bugün neyi büyütmeden önce bir kez ölçmeye değer?'],
    Venus: ['ilişkiler, zevk ve uyum öne çıkabilir; yumuşak bir ton daha kolay tutabilir', 'nezaket ve uyum', 'hoşnutluk uğruna susmak', 'Bugün kime içtenlikle bir şey vermek istiyorsun?'],
    Saturn: ['sorumluluk, düzen ve sabır öne çıkabilir; ağır işler daha dikkatli ilerleyebilir', 'sabır ve ciddiyet', 'sertlik ve fazla yük almak', 'Bugün hangi yükü sadeleştirebilirsin?']
  };
  const sqRuText = (m, nowTag) => {
    const ru = SQ.mansionRuler(m), t = SQ_RU[ru], a = SQ.mansionStart(m);
    return `<p><b>${m}. menzil · ${esc(SQ.MN[m - 1])}</b> <span class="muted">${pos(a)} – ${pos(a + SQ.MSPAN)} · yönetici ${G(ru)}${NM(ru)}</span></p><p>${NM(ru)} yönetiminde ${t[0]}. Armağanı ${t[1]}; gölgesi ${t[2]} olabilir.</p><p class="muted">Gözlem sorusu: ${t[3]}</p>`;
  };
  const SQ_INTRO = `<p>Menzil, Ay’ın zodyak çevresindeki günlük konağıdır. Ay zodyağı yaklaşık 27,3 günde dolaşır; yol 28 eşit dilime bölününce her dilim bir menzil olur ve Ay hemen her gün bir sonrakine geçer. Her dilim yaklaşık 12°51′ genişliğindedir.</p>
<p>Arap geleneğinde menziller takvim ve mevsim işaretiydi; Hint geleneğinde benzer bölüm 27 nakshatra olarak kullanılır. Menziller burç ve evin yerini almaz; Ay’ın o günkü ritmine eklenen ince bir ayrıntı gibi okunur.</p>
<p class="muted">Bu sitede menziller tropik 0° Koç’tan sayılır ve her birine hafta günü sırasıyla bir yönetici gezegen atanır; klasik kaynaklarda başka atamalar da vardır. Aşağıdaki okuma bir gözlem önerisidir, kesin hüküm değildir.</p>`;
  function sqMnGrid(w, cur, birth) {
    const cell = m => { const ru = SQ.mansionRuler(m), on = m === cur, gh = birth && m === birth; return `<div class="${on ? 'on' : ''}${gh ? ' ghost' : ''}" tabindex="0" data-mn="${m}"><span class="p">${C.GLYPH[ru]}</span>${m}<br>${esc(SQ.MN[m - 1])}</div>`; };
    return `<div class="sq-rank sq-mn28" id="sq${w}-mn-grid">${Array.from({ length: 28 }, (_, i) => cell(i + 1)).join('')}</div><p class="sq-key">Her sütun aynı yönetici gezegenindir; dolu çerçeve Ay’ın şimdiki menzili${birth ? ', kesikli çerçeve doğum menzilindir' : ''}. Üzerine gelince açıklaması açılır.</p>`;
  }
  let SQ_MN_WIRED = false;
  function sqMnWire() {
    if (SQ_MN_WIRED) return; SQ_MN_WIRED = true;
    const show = (c, ev) => {
      const m = +c.dataset.mn, p = sqPopEl(), ru = SQ.mansionRuler(m), t = SQ_RU[ru], a = SQ.mansionStart(m);
      p.querySelector('h3').innerHTML = `${m}. menzil · ${esc(SQ.MN[m - 1])}`;
      p.querySelector('.prose').innerHTML = `<p>Yönetici ${G(ru)}${NM(ru)}. Aralık ${pos(a)} – ${pos(a + SQ.MSPAN)}; Ay bu dilimde yaklaşık bir gün kalır.</p><p>${NM(ru)} yönetiminde ${t[0]}. Armağanı ${t[1]}; gölgesi ${t[2]} olabilir.</p>`;
      p.classList.add('on'); SQ_SHOW = { w: 'mn', key: m };
      const r = p.getBoundingClientRect(), bb = c.getBoundingClientRect(), pad = 14;
      let x = bb.left, y = bb.bottom + 8;
      if (x + r.width > window.innerWidth - pad) x = window.innerWidth - r.width - pad;
      if (y + r.height > window.innerHeight - pad) y = Math.max(pad, bb.top - r.height - 8);
      p.style.left = Math.max(pad, x) + 'px'; p.style.top = y + 'px';
    };
    for (const w of ['g', 'k']) {
      const el = $('#sq' + w + '-mn-r'); if (!el) continue;
      const pk = ev => ev.target.closest && ev.target.closest('[data-mn]');
      el.addEventListener('mouseover', ev => { const c = pk(ev); if (c && !SQ_PIN) show(c, ev); });
      el.addEventListener('mouseout', ev => { if (!SQ_PIN && pk(ev) && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('[data-mn]'))) sqPopHide(); });
      el.addEventListener('focusin', ev => { const c = pk(ev); if (c) show(c, ev); });
      el.addEventListener('focusout', () => sqPopHide());
      el.addEventListener('click', ev => { const c = pk(ev); if (c) show(c, ev); });
    }
  }
  function renderSatranc(which, focusKey, focusBoard) {
    const g = which === 'g', P = '#sq' + which;
    if (!SQ || !$(P + '-board')) return;
    if (!g && (!HAS || !N)) return;
    sqWire();
    const nowD = new Date(), ut = C.utFromDate(nowD), st = SQ_ST[which];
    let sets, isDay, city = null;
    if (g) {
      const c = dwCity(), M = C.chart({ ut, lat: c[1], lon: c[2], hsys: S.hsys });
      sets = [{ lons: sqChartLons(M), tag: '', label: 'Şimdi', side: 'w' }]; isDay = M.isDay; city = c[0];
    } else {
      sets = [];
      if (st.mode !== 'now') sets.push({ lons: sqChartLons(N), tag: st.mode === 'both' ? 'doğumda' : '', label: 'Doğumda', side: 'w' });
      if (st.mode !== 'natal') sets.push({ lons: sqNowLons(ut), hol: st.mode === 'both', tag: st.mode === 'both' ? 'şimdi' : '', label: 'Şimdi', side: 'b' });
      isDay = N.isDay;
    }
    const sel = st.sel || 'o' + SQ.mansionOf(sets[0].lons.Moon);
    $(P + '-board').innerHTML = SQ.board({ sets, glyph: sqGl(), nm: sqNm(), signs: C.SIGNS, signGlyph: C.SIGN_GLYPH, sel, label: g ? 'Şimdiki gökyüzü, satranç tahtası' : 'Doğum anı ve şimdiki gökyüzü, satranç tahtası' });
    $(P + '-board2').innerHTML = SQ.boardChess({ sets, glyph: sqGl(), nm: sqNm(), sel, label: g ? 'Şimdiki gökyüzü, satranç taşlarıyla tahta' : 'Doğum anı ve şimdiki gökyüzü, satranç taşlarıyla tahta' });
    if (focusKey) { const e = $(P + (focusBoard || '-board') + ' [data-sq="' + focusKey + '"]'); if (e) e.focus(); }
    SQ_SETS[which] = sets; sqPopRefresh(which);
    $(P + '-rank').innerHTML = sqRank(isDay, sets.map(s => ({ i: sqPhase(s.lons.Moon, s.lons.Sun), hol: !!s.hol })), city);
    const nowL = sqNowLons(ut), mm = SQ.mansionOf(nowL.Moon), nx = sqMoonNext(ut, SQ.mansionStart(mm % 28 + 1));
    $(P + '-mn-l').innerHTML = SQ_INTRO;
    const bm = g ? 0 : SQ.mansionOf(N.pts.Moon.lon);
    $(P + '-mn-r').innerHTML = (g ? sqRuText(mm) : `<h4>Şimdi</h4>${sqRuText(mm)}<h4>Doğumda</h4>${sqRuText(bm)}`) + sqMnGrid(which, mm, bm);
    sqMnWire();
    if (g) {
      $('#sqg-now').innerHTML = `${esc(F.long.format(nowD))} · ${hm(nowD)} · Ay şu an ${mm}. menzilde, ${esc(SQ.MN[mm - 1])}${nx ? `; ${fdt(nx)} dolayında ${mm % 28 + 1}. menzile geçer` : ''}. Sayfa dakikada bir yenilenir.`;
      $('#sqg-cap2').textContent = 'Aynı konumlar satranç diliyle: Güneş Şah, Ay Vezir, Jüpiter ve Venüs Fil, Merkür At, Satürn ve Mars Kale; küçük sembol taşın hangi gezegen olduğunu söyler. Kare adları satranç koordinatıdır: 1. menzil a1, sağ üst köşe h8; ortadaki çerçeve 36 dekanı çevreler. Her gezegen yukarıdaki tahtadaki gibi hem menzil hem dekan karesinde durur, yani iki karede görünür.';
      $('#sqg-cap').textContent = 'Dış çerçeve: 28 Ay menzili, sol alt köşedeki 1’den saat yönünde; her karede yönetici gezegen. İç alan: 36 dekan, her sütunda iki burç. Dolu daire gezegen; kırmızı halka gezegenin kendi dekanında olduğunu gösterir. Bir kareye dokununca ayrıntısı açılır.';
      $('#sqg-how').innerHTML = SQ_HOW('Harita yeri, Bugün dünya sekmesindeki şehirdir; yalnızca gündüz ve gece ayrımını belirler, gezegen konumları herkes için aynıdır.');
    } else {
      const bn = SQ.mansionOf(N.pts.Moon.lon), same = bn === mm, ent = same ? null : sqMoonNext(ut, SQ.mansionStart(bn));
      $('#sqk-now').innerHTML = `Doğumda Ay ${bn}. menzildeydi, ${esc(SQ.MN[bn - 1])}. Şimdi ${mm}. menzilde. ${same ? 'Ay şu an senin doğum menzilinde.' : (ent ? `Ay yeniden doğum menzilinde ${fdt(ent)} dolayında olur.` : '')} Sayfa dakikada bir yenilenir.`;
      $('#sqk-cap2').textContent = 'Beyaz taşlar doğum anındaki, siyah taşlar şimdiki gökyüzü; Güneş Şah, Ay Vezir, Jüpiter ve Venüs Fil, Merkür At, Satürn ve Mars Kale. Kare adları satranç koordinatıdır (1. menzil a1). Her gezegen hem menzil hem dekan karesinde durur, yani iki karede görünür.';
      $('#sqk-cap').textContent = 'Dolu daire doğum anındaki, içi boş daire şimdiki gezegen; kırmızı halka kendi dekanında olan gezegen. Ay’ın doğum menzili kırmızı dolu, şimdiki menzili kırmızı çerçeveli. Bir kareye dokununca ayrıntısı açılır.';
      $('#sqk-how').innerHTML = SQ_HOW('Doğum tarafı, doğum yerinde kurulan haritanın gündüz ya da gece olmasına göre belirlenir.');
    }
  }
  const SQ_SETS = {}; let SQ_PIN = null, SQ_SHOW = null;
  function sqPopEl() {
    let p = $('#sq-pop'); if (p) return p;
    p = document.createElement('div'); p.id = 'sq-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-live', 'polite');
    p.innerHTML = '<button type="button" class="sq-x" aria-label="Kapat">×</button><h3></h3><div class="prose"></div>';
    document.body.appendChild(p);
    p.querySelector('.sq-x').addEventListener('click', () => sqPopHide(true));
    return p;
  }
  function sqPopHide(force) { if (SQ_PIN && !force) return; SQ_PIN = null; SQ_SHOW = null; sqPopEl().classList.remove('on'); }
  function sqPopShow(w, key, ev) {
    const sets = SQ_SETS[w]; if (!sets) return;
    const p = sqPopEl(), [h, body] = sqInfo(key, sets);
    SQ_SHOW = { w, key };
    p.querySelector('h3').innerHTML = h; p.querySelector('.prose').innerHTML = body; p.classList.add('on');
    if (window.innerWidth > 760 && ev) {
      const r = p.getBoundingClientRect(), pad = 14;
      let x = ev.clientX + 16, y = ev.clientY + 16;
      if (x + r.width > window.innerWidth - pad) x = ev.clientX - r.width - 16;
      if (y + r.height > window.innerHeight - pad) y = Math.max(pad, window.innerHeight - r.height - pad);
      p.style.left = Math.max(pad, x) + 'px'; p.style.top = y + 'px';
    }
  }
  function sqPopRefresh(w) { if (SQ_PIN && SQ_PIN.w === w) sqPopShow(w, SQ_PIN.key, null); }
  function sqWire() {
    if (SQ_WIRED) return; SQ_WIRED = true;
    for (const w of ['g', 'k']) for (const suf of ['-board', '-board2']) {
      const el = $('#sq' + w + suf); if (!el) continue;
      const pick = ev => { const c = ev.target.closest && ev.target.closest('[data-sq]'); if (!c) return false; SQ_ST[w].sel = c.dataset.sq; SQ_PIN = { w, key: c.dataset.sq }; renderSatranc(w, ev.type === 'keydown' ? c.dataset.sq : null, suf); if (ev.type === 'click') sqPopShow(w, c.dataset.sq, ev); else { const r = c.getBoundingClientRect(); sqPopShow(w, c.dataset.sq, { clientX: r.right, clientY: r.top }); } return true; };
      el.addEventListener('mouseover', ev => { if (SQ_PIN) return; const c = ev.target.closest && ev.target.closest('[data-sq]'); if (c) sqPopShow(w, c.dataset.sq, ev); });
      el.addEventListener('mousemove', ev => { if (SQ_PIN || window.innerWidth <= 760) return; const p = sqPopEl(); if (!p.classList.contains('on')) return; const r = p.getBoundingClientRect(); let x = ev.clientX + 16, y = ev.clientY + 16; if (x + r.width > window.innerWidth - 14) x = ev.clientX - r.width - 16; if (y + r.height > window.innerHeight - 14) y = Math.max(14, window.innerHeight - r.height - 14); p.style.left = Math.max(14, x) + 'px'; p.style.top = y + 'px'; });
      el.addEventListener('mouseout', ev => { if (!SQ_PIN && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('[data-sq]'))) sqPopHide(); });
      el.addEventListener('click', pick);
      el.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && pick(ev)) ev.preventDefault(); });
    }
    document.addEventListener('click', ev => { if (SQ_PIN && !(ev.target.closest && ev.target.closest('.sq-board, #sq-pop, [data-sq]'))) sqPopHide(true); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') sqPopHide(true); });
    $('#sqk-mode').addEventListener('click', ev => {
      const b = ev.target.closest('[data-mode]'); if (!b) return;
      SQ_ST.k.mode = b.dataset.mode; SQ_ST.k.sel = null;
      for (const x of $$('#sqk-mode [data-mode]')) x.setAttribute('aria-pressed', String(x === b));
      renderSatranc('k');
    });
  }
  const TABS = ['mitoloji', 'mitolojikisisel', 'zodyak', 'zgenel', 'zkisisel', 'an', 'cevrim', 'cevrimkisisel', 'dunya', 'dunyayil', 'buay', 'genel', 'bugun', 'takvim', 'ay', 'aykisisel', 'cografya', 'gunsec', 'natal', 'donemler', 'huber', 'uranyen', 'harmonik', 'persona', 'sentez', 'draconic', 'gdonus', 'adonus', 'sorgu', 'sinastri', 'gunluk', 'test', 'rapor', 'hesapla', 'ayarlar', 'satranc', 'satranckisisel', 'aciklamalar', 'hanzi', 'humandesign', 'iching', 'genekeys', 'numeroloji', 'sorukutusu', 'kartdogum', 'kartdizi', 'kartrehber', 'kartiliski','kartuyum'];
  const LAST_IN_GROUP = {};
  let EXPERT = !!store.get('semaname-uzman');
  const ZOLD = { zhelio: 'h', zsidereal: 's', ztropik: 't', draconic: 'd' };
  function showTab(id) {
    if (ZOLD[id]) { ZPANE.k = ZOLD[id]; id = 'zkisisel'; }
    if (!TABS.includes(id)) {
      const el = id && document.getElementById(id), pn = el && el.closest('.panel');
      if (pn) { showTab(pn.id.slice(4)); setTimeout(() => el.scrollIntoView(), 30); return; }
      id = HAS ? 'bugun' : 'dunya';
    }
    const btn = $(`[role=tab][data-tab="${id}"]`), grp = btn ? btn.dataset.group : 'kisisel';
    LAST_IN_GROUP[grp] = id;
    clearInterval(SQ_T); SQ_T = null; { const pp = $('#sq-pop'); if (pp) { pp.classList.remove('on'); SQ_PIN = null; } }
    for (const b of $$('[role=tab]')) { b.setAttribute('aria-selected', String(b.dataset.tab === id)); b.hidden = b.dataset.group !== grp || (b.dataset.expert !== undefined && !EXPERT && b.dataset.tab !== id); }
    for (const g of $$('.groups [data-group]')) { g.setAttribute('aria-pressed', String(g.dataset.group === grp)); g.hidden = g.dataset.expert !== undefined && !EXPERT && g.dataset.group !== grp; }
    for (const p of $$('.panel')) p.hidden = p.id !== 'tab-' + id;
    if (btn) { const nav = btn.parentElement; if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, btn.offsetLeft - nav.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2); }
    document.body.classList.toggle('expert', EXPERT); $('#expert-btn').setAttribute('aria-pressed', String(EXPERT));
    { const sel = $('#tab-select'); sel.innerHTML = $$('[role=tab]').filter(b => !b.hidden).map(b => `<option value="${b.dataset.tab}"${b.dataset.tab === id ? ' selected' : ''}>${esc(b.textContent)}</option>`).join(''); }
    try {
      if (id === 'test') renderTestPanel();
      if (id === 'bugun') renderBugun();
      if (id === 'dunya') renderDunya();
      if (id === 'dunyayil') renderDunyaYil();
      if (id === 'buay') renderBuAy();
      if (id === 'an') renderAn();
      if (id === 'ay') renderGenelAy();
      if (id === 'cografya') renderCografya();
      if (id === 'humandesign') renderHD();
      if (id === 'iching') renderIChing();
      if (id === 'genekeys') renderGK();
      if (id === 'numeroloji') renderNum();
      if (id === 'sorukutusu') renderSK();
      if (id === 'kartdogum') renderKD();
      if (id === 'kartdizi') renderKZ();
      if (id === 'kartrehber') renderKR();
      if (id === 'kartiliski') renderKI();
      if (id === 'kartuyum') renderKU();
      if (id === 'mitoloji') renderMit(false);
      if (id === 'mitolojikisisel') renderMit(true);
      if (id === 'zodyak') renderZodOv();
      if (id === 'zgenel') renderZGenel();
      if (id === 'zkisisel') renderZKisisel();
      if (id === 'cevrim' || id === 'cevrimkisisel') { renderCevrim(id === 'cevrim' ? 'g' : 'k'); cvWire(); }
      if (id === 'satranc' || id === 'satranckisisel') {
        const w = id === 'satranc' ? 'g' : 'k';
        renderSatranc(w);
        const gh = $('#sg-root'); if (id === 'satranc' && gh && !gh.dataset.on && window.SatrancMotor && window.SatrancOyun) { gh.dataset.on = '1'; try { window.SatrancOyun.mount(gh, { SQ, M: window.SatrancMotor, glyph: sqGl(), nm: sqNm(), signs: C.SIGNS, signGlyph: C.SIGN_GLYPH }); } catch (e) { console.error(e); } }
        SQ_T = setInterval(() => { const ae = document.activeElement; if (document.hidden || (ae && ae.closest && ae.closest('.sq-board'))) return; try { renderSatranc(w); } catch (e) { console.error(e); } }, 60000);
      }
    } catch (err) { console.error(err); }
  }
  function wire() {
    for (const b of $$('[role=tab]')) b.addEventListener('click', () => { if (location.hash.slice(1) !== b.dataset.tab) location.hash = b.dataset.tab; else showTab(b.dataset.tab); });
    for (const g of $$('.groups [data-group]')) g.addEventListener('click', () => { const t = LAST_IN_GROUP[g.dataset.group] || g.dataset.first; if (location.hash.slice(1) !== t) location.hash = t; else showTab(t); });
    for (const h of $$('.home-link, .mini-brand')) h.addEventListener('click', ev => { if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; ev.preventDefault(); if (location.hash.slice(1) !== 'bugun') location.hash = 'bugun'; else showTab('bugun'); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    $('#tab-select').addEventListener('change', ev => { location.hash = ev.target.value; });
    document.addEventListener('click', ev => { const hn = ev.target.closest && ev.target.closest('[data-hist]'); if (hn) { ev.preventDefault(); histNav(+hn.dataset.hist, hn); return; } const r = ev.target.closest && ev.target.closest('[data-random]'); if (r) { ev.preventDefault(); randomChart(); } });
    $('#expert-btn').addEventListener('click', () => { EXPERT = !EXPERT; store.set('semaname-uzman', EXPERT); showTab(location.hash.slice(1)); });
    document.addEventListener('click', ev => { const tm = ev.target.closest('.term'); for (const o of $$('.term.open')) if (o !== tm) o.classList.remove('open'); if (tm) tm.classList.toggle('open'); });
    new MutationObserver(() => { clearTimeout(POLISH_T); POLISH_T = setTimeout(polish, 120); }).observe(document.body, { childList: true, subtree: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => document.body.classList.toggle('scrolled', !es[0].isIntersecting)).observe($('.mast h1'));
    $('#jform').addEventListener('submit', journalSubmit);
    $('#jform').addEventListener('reset', () => { $('#j-err').textContent = ''; });
    $('#j-list').addEventListener('click', journalAction);
    $('#evform').addEventListener('submit', eventSubmit);
    $('#ev-list').addEventListener('click', eventAction);
    $('#t-run').addEventListener('click', runTest);
    $('#rx-run').addEventListener('click', runRect);
    $('#gsform').addEventListener('submit', runElect);
    $('#anform').addEventListener('submit', ev => { ev.preventDefault(); renderAn(); });
    $('#an-now').addEventListener('click', () => { anSetInputs(C.utFromDate(new Date())); renderAn(); });
    $('#pform').addEventListener('submit', partnerSubmit);
    { const bc = $('#bg-copy'); if (bc) bc.addEventListener('click', copyBulletin); }
    $('#ura-dial').addEventListener('click', ev => { const g = ev.target.closest('[data-ura]'); if (g) uraPick(g.dataset.ura); });
    $('#ura-dial').addEventListener('keydown', ev => { const g = ev.target.closest('[data-ura]'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); uraPick(g.dataset.ura); } });
    $('#ap-pt').addEventListener('input', ev => { AP_AGE = +ev.target.value; apMarker(); });
    $('#ap-today').addEventListener('click', () => { AP_AGE = null; apMarker(); });
    $('#ura-pt').addEventListener('input', ev => { URA_ST.ptr = +ev.target.value; URA_ST.key = null; const F = URA_ST.F || []; const hit = F.find(f => Math.abs(C.dmod(C.norm(f.lon) % URA_ST.dial, URA_ST.ptr, URA_ST.dial)) < 0.13); if (hit) URA_ST.key = hit.key; renderUranyen(); });
    $('#har-n').addEventListener('change', ev => { HAR_ST.n = +ev.target.value; renderHarmonik(); });
    $('#har-orb').addEventListener('change', ev => { HAR_ST.orb = +ev.target.value; renderHarmonik(); });
    $('#per-sel').addEventListener('change', ev => { PER_ST.k = ev.target.value; renderPersona(); });
    $('#syn-out').addEventListener('click', ev => { const b = ev.target.closest('[data-syn-mode]'); if (!b) return; const box = $('#syn-out'); for (const x of $$('[data-syn-mode]', box)) x.setAttribute('aria-pressed', String(x === b)); for (const p of $$('[data-syn-pane]', box)) p.hidden = p.dataset.synPane !== b.dataset.synMode; });
    $('#sd-sel').addEventListener('change', ev => { DON_ST.sy = +ev.target.value; renderDonus(); });
    $('#ld-sel').addEventListener('change', ev => { DON_ST.ly = +ev.target.value; renderDonus(); });
    $('#ura-tnp').addEventListener('change', ev => { URA_ST.tnp = ev.target.checked; if (URA_ST.key && C.TNP.includes(URA_ST.key) && !URA_ST.tnp) { URA_ST.key = 'MC'; URA_ST.ptr = null; } renderUranyen(); });
    $('#ura-orb').addEventListener('change', ev => { URA_ST.orb = +ev.target.value; renderUranyen(); });
    $('#ura-dsel').addEventListener('change', ev => { URA_ST.dial = +ev.target.value; URA_ST.orb = uraDialSetup(); URA_ST.pg = {}; URA_ST.ptr = null; if (!URA_ST.key) URA_ST.key = 'MC'; renderUranyen(); });
    $('#bk-export').addEventListener('click', exportBackup);
    $('#bk-file').addEventListener('change', importBackup);
    window.addEventListener('hashchange', () => { showTab(location.hash.slice(1)); const bar = $('.tabs-bar'); if (window.scrollY > bar.offsetTop) window.scrollTo({ top: bar.offsetTop }); });
    $('#cal-chips').addEventListener('click', ev => {
      const b = ev.target.closest('.chip'); if (!b) return;
      const g = b.dataset.g; if (CAL.on.has(g)) CAL.on.delete(g); else CAL.on.add(g);
      renderCalendar();
    });
    $('#cal-min').addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      CAL.min = +b.dataset.min;
      for (const x of $$('#cal-min button')) x.setAttribute('aria-pressed', String(x === b));
      if (CAL.min === 0) CAL.on.add('fast');
      renderCalendar();
    });
    $('#qform').addEventListener('submit', ev => { ev.preventDefault(); renderQuery(qDateToUt()); });
    $('#qform').addEventListener('click', ev => {
      const b = ev.target.closest('[data-jump]'); if (!b) return;
      const j = b.dataset.jump, u = j === 'today' ? C.utFromDate(new Date()) : qDateToUt() + Number(j);
      setQInputs(u); renderQuery(u);
    });
    document.addEventListener('click', ev => {
      const ja = ev.target.closest('[data-jadd]');
      if (ja) { try { prefillJournal(JSON.parse(ja.dataset.jadd)); } catch (e) { /* bozuk veri */ } location.hash = 'gunluk'; return; }
      if (ev.target.closest('[data-bk="export"]')) { exportBackup(); return; }
      const sb = ev.target.closest('[data-synth]');
      if (sb) {
        const kind = sb.dataset.synth;
        if (kind === 'year') runSynth('year', 'y:12', $('#synth-year'));
        else if (kind === 'month') runSynth('month', 'm:' + sb.dataset.key, $('#synth-m-' + sb.dataset.key));
        else runSynth('date', 'd:' + dayKey(Q_UT), $('#synth-date'));
        return;
      }
      const act = ev.target.closest('[data-act]');
      if (act) {
        const box = act.closest('.synth'); if (!box) return;
        const key = box.dataset.key, kind = box.dataset.kind;
        if (act.dataset.act === 'stop' && RUNNING.has(key)) RUNNING.get(key).abort();
        if (act.dataset.act === 'redo') runSynth(kind, key, box, true);
        if (act.dataset.act === 'close') { box.hidden = true; box.dataset.closed = '1'; }
      }
    });
    $('#sform').addEventListener('submit', ev => {
      ev.preventDefault();
      const r = readForm();
      if (r.err) { $('#f-err').textContent = r.err; const f = $('#' + r.focus); if (f) f.focus(); return; }
      const btn = $('#f-go'); btn.disabled = true; btn.textContent = 'Haritan hesaplanıyor…'; $('#f-err').textContent = '';
      setTimeout(() => {
        try {
          S = Object.assign({}, S, r.o);
          const wasNew = !HAS; HAS = true;
          store.set(KEY, Object.assign(prefsOf(S), birthOf(S))); histPush(S);
          Q_UT = null; compute(); renderAll(); applyGate();
          $('#f-err').textContent = 'Hesaplandı. Kişisel sekmeler açıldı.';
          if (wasNew) location.hash = 'bugun';
        } catch (e) { console.error(e); $('#f-err').textContent = 'Hesap tamamlanamadı: ' + (e.message || e) + ' Tarih, saat ve yeri kontrol edip yeniden dene.'; }
        btn.disabled = false; btn.textContent = 'Hesapla';
      }, 40);
    });
    $('#rp-dl').addEventListener('click', downloadReport);
    document.body.dataset.print = 'rapor';
    $('#al-print').addEventListener('click', () => { document.body.dataset.print = 'takvim'; const back = () => { document.body.dataset.print = 'rapor'; window.removeEventListener('afterprint', back); }; window.addEventListener('afterprint', back); try { window.print(); } catch (e) { back(); } });
    $('#rp-print').addEventListener('click', () => { try { window.print(); } catch (e) { $('#rp-msg').textContent = 'Bu görünümde yazdırma kapalı; raporu indirip açtıktan sonra yazdır.'; } });
    $('#rp-name').addEventListener('change', renderReport);
    (function () { const sel = $('#rp-year'), y0 = new Date().getFullYear(); sel.innerHTML = '<option value="">Önümüzdeki 12 ay</option>' + Array.from({ length: 9 }, (_, i) => y0 - 2 + i).map(y => `<option value="${y}">${y} (Ocak – Aralık)</option>`).join(''); sel.addEventListener('change', () => { RP_YEAR = sel.value === '' ? null : +sel.value; REP_BUSY = false; renderReport(); }); })();
    $('#f-reset').addEventListener('click', () => { if (!confirmReset()) return; HAS = false; S = Object.assign({}, DEFAULTS, prefsOf(S), momentS()); store.set(KEY, prefsOf(S)); Q_UT = null; compute(); renderAll(); applyGate(); location.hash = 'dunya'; });
  }

  try {
    compute(); initDataForms(); try { initCityInputs(); } catch (e) { console.error(e); } wire(); applyGate(); showTab(location.hash.slice(1)); renderAll(); initSample(); initDb(); try { buildGlossary(); } catch (e) { console.error(e); } try { initDecks(); } catch (e) { console.error(e); }
    (async () => { try { if (window.claude && window.claude.use) DL = await window.claude.use('downloads'); } catch (e) { DL = null; } })();
  } catch (err) {
    console.error(err);
    $('#lords').innerHTML = `<p class="err-line">Hesaplama sırasında bir hata oluştu: ${esc(err.message)}. Bilgilerim sekmesindeki doğum verisini kontrol et ya da “Varsayılana dön”ü dene.</p>`;
    try { wire(); } catch (e) { /* zaten bağlı */ }
  }
})();
