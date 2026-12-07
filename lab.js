/* Semaname — doğrulama ve seçim katmanı: veri deposu, yedek, permütasyon testi, rektifikasyon, elektif gün seçimi */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.Lab = factory(root.AstroCore);
})(this, function (C) {
  'use strict';
  const DAY_MS = 86400000;

  // ================================================================ veri deposu
  const DATA_KEY = 'muneccimbasi-veri-v1';
  const TECHS = ['Transit', 'Progresyon', 'Güneş arkı', 'Salınım', 'Profeksiyon', 'Firdar', 'Tutulma', 'Ay döngüsü', 'Yaş noktası', 'Güneş dönüşü', 'Birleşik okuma'];
  const CATS = { kariyer: 'Kariyer', egitim: 'Eğitim ve sınav', ev: 'Ev ve şehir', iliski: 'İlişki', saglik: 'Sağlık', para: 'Para', aile: 'Aile', diger: 'Diğer' };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function emptyData() {
    return { version: 1, journal: [], events: [], partners: [], meta: { created: new Date().toISOString(), lastBackup: null, seeded: false } };
  }
  function normalize(d) {
    const o = Object.assign(emptyData(), d || {});
    for (const k of ['journal', 'events', 'partners']) if (!Array.isArray(o[k])) o[k] = [];
    o.meta = Object.assign(emptyData().meta, o.meta || {});
    return o;
  }
  const isLocked = j => Date.now() - Date.parse(j.created) > DAY_MS;

  function exportJSON(data, prefs) {
    return JSON.stringify({ app: 'muneccimbasi', kind: 'yedek', version: 1, exportedAt: new Date().toISOString(), prefs: prefs || {}, data }, null, 2);
  }
  function parseBackup(text) {
    let o;
    try { o = JSON.parse(text); } catch (e) { return { err: 'Dosya okunamadı: geçerli bir JSON değil.' }; }
    if (!o || o.app !== 'muneccimbasi' || !o.data) return { err: 'Bu dosya bir Semaname yedeği değil.' };
    return { data: normalize(o.data), prefs: o.prefs || {}, exportedAt: o.exportedAt };
  }
  function merge(cur, inc) {
    const out = normalize(cur);
    for (const k of ['journal', 'events', 'partners']) {
      const m = new Map(out[k].map(x => [x.id, x]));
      for (const x of inc[k]) m.set(x.id, x);
      out[k] = Array.from(m.values());
    }
    return out;
  }

  // ================================================================ zaman yardımcıları
  const ymd = s => s.split('-').map(Number);
  const utOfYmd = (s, h) => { const [y, m, d] = ymd(s); return C.utFromDate(new Date(Date.UTC(y, m - 1, d, h == null ? 0 : h) - 3 * 3600000)); };
  // olayın belirsizlik penceresi (UT): gün, hafta (±3 gün), ay (takvim ayı)
  function eventWindow(e) {
    const [y, m, d] = ymd(e.date);
    if (e.precision === 'ay') {
      const a = C.utFromDate(new Date(Date.UTC(y, m - 1, 1))), b = C.utFromDate(new Date(Date.UTC(y, m, 1)));
      return { u0: a, u1: b, c: (a + b) / 2 };
    }
    const c = C.utFromDate(new Date(Date.UTC(y, m - 1, d, 12) - 3 * 3600000));
    const h = e.precision === 'hafta' ? 3.5 : 0.5;
    return { u0: c - h, u1: c + h, c };
  }
  function mulberry32(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const sleep = () => new Promise(r => setTimeout(r, 0));

  // ================================================================ günlük seriler
  function distArray(S0, n, times, cap) {
    const ts = times.filter(Number.isFinite).sort((a, b) => a - b), arr = new Float32Array(n);
    let j = 0;
    for (let i = 0; i < n; i++) {
      const u = S0 + i + 0.5;
      while (j + 1 < ts.length && ts[j + 1] <= u) j++;
      let d = cap;
      if (ts.length) { d = Math.abs(u - ts[j]); if (j + 1 < ts.length) d = Math.min(d, Math.abs(ts[j + 1] - u)); }
      arr[i] = Math.min(cap, d);
    }
    return arr;
  }
  function coverArray(S0, n, spans) {
    const arr = new Float32Array(n);
    for (const [a, b] of spans) for (let i = Math.max(0, Math.ceil(a - S0 - 0.5)); i < n && S0 + i + 0.5 <= b; i++) arr[i] = 1;
    return arr;
  }
  function pctArray(arr) {
    const n = arr.length, idx = Array.from(arr.keys()).sort((a, b) => arr[a] - arr[b]), out = new Float32Array(n);
    let i = 0;
    while (i < n) { let j = i; while (j + 1 < n && arr[idx[j + 1]] === arr[idx[i]]) j++; const r = ((i + j) / 2 + 0.5) / n; for (let k = i; k <= j; k++) out[idx[k]] = r; i = j + 1; }
    return out;
  }
  const TESTS = [
    { key: 'prof', label: 'Profeksiyon yılı başı (doğum günü)', kind: 'dist' },
    { key: 'zrS', label: 'Salınım, Ruh: L1–L2 dönem değişimi', kind: 'dist' },
    { key: 'zrF', label: 'Salınım, Talih: L1–L2 dönem değişimi', kind: 'dist' },
    { key: 'peakS', label: 'Salınım, Ruh: köşe (zirve) dönemi içinde olmak', kind: 'cover' },
    { key: 'peakF', label: 'Salınım, Talih: köşe (zirve) dönemi içinde olmak', kind: 'cover' },
    { key: 'firdar', label: 'Firdar ana ya da alt dönem değişimi', kind: 'dist' },
    { key: 'transit', label: 'Yavaş transit yoğunluğu (Jüpiter–Plüton)', kind: 'level' },
    { key: 'eclipse', label: 'Natal noktaya değen tutulma', kind: 'dist' },
    { key: 'prog', label: 'İkincil progresyon, tam açı', kind: 'dist' },
    { key: 'sa', label: 'Güneş arkı, tam açı', kind: 'dist' },
    { key: 'ap', label: 'Huber yaş noktası eşiği', kind: 'dist' }
  ];
  async function buildSeries(natal, S0, S1, onProgress) {
    S0 = Math.floor(S0); S1 = Math.ceil(S1);
    const n = S1 - S0, P = onProgress || (() => {}), cap = 400, ser = {};
    const a0 = S0 - 900, a1 = S1 + 900;
    P('Zaman lordları'); await sleep();
    const tl = C.timeLordEvents(natal, a0, a1);
    ser.prof = distArray(S0, n, tl.filter(e => e.tech === 'profYear').map(e => e.ut), cap);
    for (const [k, lot] of [['S', 'Spirit'], ['F', 'Fortune']]) {
      const z = tl.filter(e => e.tech === 'zr' && e.lot === lot && e.level <= 2);
      ser['zr' + k] = distArray(S0, n, z.map(e => e.ut), cap);
      ser['peak' + k] = coverArray(S0, n, z.filter(e => e.level === 2 && e.peak).map(e => [e.ut, e.end]));
    }
    ser.firdar = distArray(S0, n, tl.filter(e => e.tech === 'firdar').map(e => e.ut), cap);
    P('Tutulmalar, progresyonlar, güneş arkı'); await sleep();
    ser.eclipse = distArray(S0, n, C.eclipseEvents(natal, a0, a1).filter(e => e.contacts.length).map(e => e.ut), cap);
    ser.prog = distArray(S0, n, C.progressionEvents(natal, a0, a1).filter(e => e.tech === 'prog' || e.tech === 'progAngle').map(e => e.ut), cap);
    ser.sa = distArray(S0, n, C.solarArcEvents(natal, a0, a1).map(e => e.ut), cap);
    ser.ap = distArray(S0, n, C.apEvents(natal, a0, a1).filter(e => e.type === 'cusp' || e.type === 'lp' || (e.type === 'asp' && ['conj', 'opp', 'sq'].includes(e.asp))).map(e => e.ut), cap);
    const lvl = new Float32Array(n), seen = new Set();
    for (let y = S0; y < S1; y += 365) {
      P(`Transitler ${C.dateFromUt(y).getUTCFullYear()}`); await sleep();
      for (const e of C.transitEvents(natal, y, Math.min(S1, y + 365), { pad: 30 })) {
        if (e.fast) continue;
        const w = e.win || ((e.wins || []).find(x => e.ut >= x[0] - 1e-3 && e.ut <= x[1] + 1e-3));
        if (!w) continue;
        const key = `${e.body}|${e.target}|${e.asp}|${Math.round(w[0] * 4)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        for (let i = Math.max(0, Math.ceil(w[0] - S0 - 0.5)); i < n && S0 + i + 0.5 <= w[1]; i++) lvl[i] += e.w;
      }
    }
    ser.transitRaw = lvl;
    ser.transit = pctArray(lvl);
    return { S0, n, ser };
  }
  // her olay için istatistik: uzaklıkta pencere içi en küçük, düzey ve kapsamada pencere ortalaması
  function statOf(arr, kind, i0, len) {
    if (kind === 'dist') { let m = Infinity; for (let i = i0; i < i0 + len; i++) if (arr[i] < m) m = arr[i]; return m; }
    let s = 0; for (let i = i0; i < i0 + len; i++) s += arr[i]; return s / len;
  }
  function runTests(series, events, nperm, seedStr) {
    const { S0, n, ser } = series;
    const wins = [], skipped = [];
    for (const e of events) {
      const w = eventWindow(e), i0 = Math.floor(w.u0 - S0), i1 = Math.ceil(w.u1 - S0) - 1;
      if (i0 < 0 || i1 >= n) { skipped.push(e); continue; }
      wins.push({ e, i0, len: Math.max(1, i1 - i0 + 1) });
    }
    const rng = mulberry32(hashStr(seedStr || 'muneccimbasi'));
    const res = [];
    if (wins.length < 3) return { results: res, wins, skipped, m: 0 };
    const draws = [];
    for (let p = 0; p < nperm; p++) draws.push(wins.map(w => Math.floor(rng() * (n - w.len + 1))));
    for (const t of TESTS) {
      const arr = ser[t.key];
      const per = wins.map(w => statOf(arr, t.kind, w.i0, w.len));
      const obs = per.reduce((a, b) => a + b, 0) / per.length;
      let hit = 0, sum = 0;
      for (const dr of draws) {
        let T = 0;
        for (let k = 0; k < wins.length; k++) T += statOf(arr, t.kind, dr[k], wins[k].len);
        T /= wins.length; sum += T;
        if (t.kind === 'dist' ? T <= obs + 1e-9 : T >= obs - 1e-9) hit++;
      }
      res.push(Object.assign({}, t, { per, obs, exp: sum / nperm, p: (hit + 1) / (nperm + 1) }));
    }
    for (const r of res) r.padj = Math.min(1, r.p * res.length);
    return { results: res, wins, skipped, m: res.length, nperm };
  }

  // ================================================================ rektifikasyon
  function crossLinear(uts, vals, aim) {
    const out = [];
    let prev = C.sdiff(vals[0], aim);
    for (let i = 1; i < uts.length; i++) {
      const cur = C.sdiff(vals[i], aim);
      if (((prev < 0 && cur >= 0) || (prev >= 0 && cur < 0)) && Math.abs(cur - prev) < 90) out.push(uts[i - 1] + prev / (prev - cur) * (uts[i] - uts[i - 1]));
      prev = cur;
    }
    return out;
  }
  const PLANETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const RECT_PARTS = [
    { key: 'transit', label: 'Yavaş transitlerin Yükselen ve MC’ye tam açıları', tau: 20 },
    { key: 'progMoon', label: 'İlerletilmiş Ay’ın Yükselen ve MC’ye tam açıları', tau: 20 },
    { key: 'sa', label: 'Güneş arkıyla açılar ve gezegenler arası temas', tau: 60 },
    { key: 'progAsc', label: 'İlerletilmiş Yükselen’in doğum haritasındaki gezegenlere temasları', tau: 60 }
  ];
  // her saat adayı için açıya duyarlı tam temasların tarihleri (olaylardan bağımsız; bir kez hesaplanır)
  async function rectHits(natal, uMin, uMax, opt, onProgress) {
    opt = opt || {};
    const R = opt.range || 60, step = opt.step || 4, P = onProgress || (() => {});
    const eps = natal.houses.eps, lat = natal.lat;
    P('Gezegen konumları örnekleniyor'); await sleep();
    const slow = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    const uts = C.range(uMin, uMax, 2), pos = slow.map(k => uts.map(u => C.bodyLon(k, u)));
    const ats = C.range(natal.ut + 1, uMax, 10);
    const arc = ats.map(u => C.norm(C.bodyLon('Sun', natal.ut + (u - natal.ut) / C.TROPICAL_YEAR) - natal.pts.Sun.lon));
    const mts = C.range(Math.max(natal.ut + 1, uMin), uMax, 3);
    const pmoon = mts.map(u => C.bodyLon('Moon', natal.ut + (u - natal.ut) / C.TROPICAL_YEAR));
    const whenArc = need => {
      for (let i = 1; i < ats.length; i++) if (arc[i] >= need && arc[i - 1] < need && arc[i] - arc[i - 1] < 5) return ats[i - 1] + (need - arc[i - 1]) / (arc[i] - arc[i - 1]) * (ats[i] - ats[i - 1]);
      return null;
    };
    const offs = [], cands = [];
    for (let m = -R; m <= R + 1e-9; m += step) offs.push(m);
    for (let oi = 0; oi < offs.length; oi++) {
      if (oi % 4 === 0) { P(`Saat adayı ${oi + 1}/${offs.length}`); await sleep(); }
      const c = C.chart({ ut: natal.ut + offs[oi] / 1440, lat: natal.lat, lon: natal.lon, hsys: natal.inp.hsys });
      const A = c.houses.asc, M = c.houses.mc;
      const hits = { transit: [], progMoon: [], sa: [], progAsc: [] };
      for (let b = 0; b < slow.length; b++) for (const X of [A, M]) for (const k of [0, 90, 180, 270]) hits.transit.push(...crossLinear(uts, pos[b], C.norm(X + k)));
      for (const X of [A, M]) for (const k of [0, 90, 180, 270]) hits.progMoon.push(...crossLinear(mts, pmoon, C.norm(X + k)));
      for (const p of PLANETS) {
        const L = c.pts[p].lon;
        for (const X of [A, M]) for (const k of [0, 90, 180, 270]) {
          const t1 = whenArc(C.norm(L + k - X)), t2 = whenArc(C.norm(X + k - L));
          if (t1) hits.sa.push(t1); if (t2) hits.sa.push(t2);
        }
      }
      const pasc = ats.map((u, i) => C.ascFromRamc(C.raFromEcl(C.norm(M + arc[i]), eps), eps, lat));
      for (const p of PLANETS) for (const k of [0, 90, 180, 270]) hits.progAsc.push(...crossLinear(ats, pasc, C.norm(c.pts[p].lon + k)));
      for (const k in hits) hits[k] = Float64Array.from(hits[k].filter(Number.isFinite).sort((a, b) => a - b));
      cands.push({ off: offs[oi], asc: A, mc: M, hits });
    }
    return { offs, cands, uMin, uMax };
  }
  // sıralı dizide pencereye en yakın temasın uzaklığı
  function nearest(hs, a, b) {
    let lo = 0, hi = hs.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (hs[mid] < a) lo = mid + 1; else hi = mid; }
    let d = Infinity;
    if (lo < hs.length) d = hs[lo] <= b ? 0 : hs[lo] - b;
    if (lo > 0) d = Math.min(d, a - hs[lo - 1]);
    return d;
  }
  function rectScore(H, W) {
    const parts = Object.fromEntries(RECT_PARTS.map(p => [p.key, []])), total = [];
    for (const c of H.cands) {
      let tot = 0;
      for (const pd of RECT_PARTS) {
        let s = 0;
        for (const w of W) { const d = nearest(c.hits[pd.key], w.u0, w.u1); s += Math.exp(-(d / pd.tau) * (d / pd.tau)); }
        s /= W.length; parts[pd.key].push(s); tot += s;
      }
      total.push(tot);
    }
    let bi = 0; for (let i = 1; i < total.length; i++) if (total[i] > total[bi]) bi = i;
    return { total, parts, best: H.offs[bi], bestScore: total[bi], zeroScore: total[H.offs.indexOf(0)] };
  }
  async function rectify(natal, events, opt, onProgress) {
    opt = opt || {};
    const P = onProgress || (() => {});
    const W = events.map(eventWindow);
    if (W.length < 3) return null;
    const S0 = Math.min(...W.map(w => w.u0)) - 730, S1 = Math.max(...W.map(w => w.u1));
    const H = await rectHits(natal, S0 - 400, S1 + 400, opt, P);
    const real = rectScore(H, W);
    // aynı işlemi rastgele tarihlerle tekrarla: en yüksek puan ve en iyi saat şans eseri ne kadar oynar?
    P('Rastgele tarihlerle karşılaştırma'); await sleep();
    const rng = mulberry32(hashStr('rekt' + events.map(e => e.date).join(','))), K = opt.nullRuns || 200;
    const maxes = [], bests = [];
    for (let k = 0; k < K; k++) {
      const RW = W.map(w => { const len = w.u1 - w.u0, a = S0 + rng() * (S1 - S0 - len); return { u0: a, u1: a + len }; });
      const r = rectScore(H, RW); maxes.push(r.bestScore); bests.push(r.best);
    }
    const ge = maxes.filter(x => x >= real.bestScore - 1e-9).length;
    const sm = maxes.slice().sort((a, b) => a - b);
    const nearZero = bests.filter(b => Math.abs(b) <= 8).length;
    return Object.assign(real, { offs: H.offs, ascs: H.cands.map(c => c.asc), mcs: H.cands.map(c => c.mc), n: W.length,
      nullRuns: K, pMax: (ge + 1) / (K + 1), nullMedian: sm[Math.floor(K / 2)], nullHi: sm[Math.floor(K * 0.95)], nullBestNearZero: nearZero / K });
  }
  // doğum saati kaydığında nelerin değiştiği (dakika eşikleri)
  function sensitivity(natal, R) {
    R = R || 60;
    const keys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'];
    const feat = c => {
      const f = { 'Yükselen burcu': C.signOf(c.houses.asc), 'MC burcu': C.signOf(c.houses.mc), 'Ay burcu': c.pts.Moon.sign, 'Talih Noktası burcu': c.pts.Fortune.sign, 'Ruh Noktası burcu': c.pts.Spirit.sign, 'Sekt': c.isDay ? 1 : 0 };
      for (const k of keys) if (c.pts[k]) f[k] = c.pts[k].house;
      return f;
    };
    const base = feat(natal), out = [];
    for (const dir of [-1, 1]) {
      const done = new Set();
      for (let m = 1; m <= R; m++) {
        const c = C.chart({ ut: natal.ut + dir * m / 1440, lat: natal.lat, lon: natal.lon, hsys: natal.inp.hsys });
        const f = feat(c);
        for (const k in f) if (!done.has(k) && f[k] !== base[k]) { done.add(k); out.push({ key: k, dir, min: m, from: base[k], to: f[k] }); }
      }
    }
    return out.sort((a, b) => a.min - b.min);
  }

  // ================================================================ elektif gün seçimi
  const PURPOSES = {
    genel: { ad: 'Genel bir başlangıç', moonSigns: [], houses: [1, 10], rx: { Mercury: 1, Venus: 0.5, Mars: 0.5 }, wax: 1.5 },
    is: { ad: 'İş başvurusu, görüşme, yeni görev', moonSigns: [9, 4, 5], houses: [10, 6], rx: { Mercury: 2, Mars: 1 }, wax: 1.5 },
    sozlesme: { ad: 'Sözleşme, imza, resmî başvuru', moonSigns: [1, 2, 5, 6], houses: [3, 7], rx: { Mercury: 3 }, wax: 1.5, merc: 1 },
    seyahat: { ad: 'Yolculuk', moonSigns: [8, 2], houses: [9, 3], rx: { Mercury: 2 }, wax: 1 },
    ask: { ad: 'Buluşma, ilişki adımı, teklif', moonSigns: [6, 1, 11, 3], houses: [5, 7], rx: { Venus: 3, Mercury: 1 }, wax: 1.5 },
    para: { ad: 'Para işi, alım, yatırım', moonSigns: [1, 3, 5, 9], houses: [2], rx: { Mercury: 2, Venus: 2 }, wax: 1.5 },
    saglik: { ad: 'Tedavi ya da sağlık işlemi', moonSigns: [], houses: [6, 1], rx: { Mars: 2, Mercury: 1 }, wax: -1 },
    tasinma: { ad: 'Taşınma, ev işi', moonSigns: [1, 3, 4], houses: [4], rx: { Mercury: 1.5, Venus: 1 }, wax: 1 }
  };
  const TRN = { Sun: 'Güneş', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter', Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton', ASC: 'Yükselen', MC: 'MC' };
  const TDAT = { Sun: 'Güneş’e', Moon: 'Ay’a', Mercury: 'Merkür’e', Venus: 'Venüs’e', Mars: 'Mars’a', Jupiter: 'Jüpiter’e', Saturn: 'Satürn’e', Uranus: 'Uranüs’e', Neptune: 'Neptün’e', Pluto: 'Plüton’a', ASC: 'Yükselen’e', MC: 'MC’ye' };
  const AN = { conj: 'kavuşum', sext: 'sekstil', sq: 'kare', tri: 'üçgen', opp: 'karşıt', ss: 'yarım sekstil', qx: 'kuinkunks' };
  const DOM = { Sun: [4], Moon: [3], Mercury: [2, 5], Venus: [1, 6], Mars: [0, 7], Jupiter: [8, 11], Saturn: [9, 10] };
  const EXA = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
  function essential(p, sign) {
    if ((DOM[p] || []).includes(sign) || EXA[p] === sign) return 1;
    if ((DOM[p] || []).some(s => (s + 6) % 12 === sign) || (EXA[p] != null && (EXA[p] + 6) % 12 === sign)) return -1;
    return 0;
  }
  function phaseScore(el, wax) {
    if (el < 12 || el > 348) return [-2, 'Ay Güneş’e çok yakın (karanlık Ay)'];
    if (el < 157.5) return wax >= 0 ? [wax, 'Ay büyüyor'] : [-1, 'Ay büyüyor (bu amaç için küçülen Ay yeğlenir)'];
    if (el < 202.5) return [-0.5, 'Dolunay çevresi'];
    if (el < 315) return wax >= 0 ? [-wax * 0.5, 'Ay küçülüyor'] : [1, 'Ay küçülüyor'];
    return [-1.5, 'Balsamik Ay (döngü sonu)'];
  }
  async function electDays(natal, opt, onProgress) {
    const pur = PURPOSES[opt.purpose] || PURPOSES.genel, P = onProgress || (() => {});
    const tz = opt.tz == null ? 3 : opt.tz, lat = opt.lat, lon = opt.lon, h0 = opt.h0 == null ? 8 : opt.h0, h1 = opt.h1 == null ? 20 : opt.h1;
    const [y, m, d] = ymd(opt.start);
    const dayUt = i => C.utFromDate(new Date(Date.UTC(y, m - 1, d + i) - tz * 3600000));
    const U0 = dayUt(0), U1 = dayUt(opt.days);
    P('Boşlukta Ay aralıkları'); await sleep();
    const voc = C.vocPeriods(U0 - 3, U1 + 1);
    const ecl = C.eclipseEvents(natal, U0 - 8, U1 + 8);
    const st = C.stationEvents(natal, U0 - 3, U1 + 3).filter(e => e.body === 'Mercury' || e.body === 'Venus' || e.body === 'Mars');
    const targetsGood = ['Sun', 'Moon', 'Venus', 'Jupiter', 'ASC', 'MC'], targetsBad = ['Saturn', 'Mars'];
    const out = [];
    for (let i = 0; i < opt.days; i++) {
      if (i % 10 === 0) { P(`Gün ${i + 1}/${opt.days}`); await sleep(); }
      const base = dayUt(i), noon = base + 0.5;
      const pl = {};
      for (const k of ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) pl[k] = { lon: C.bodyLon(k, noon), sp: C.bodySpeed(k, noon) };
      const dayPlus = [], dayMinus = [];
      let dayS = 0;
      const nearE = ecl.map(e => ({ e, d: Math.abs(e.ut - noon) })).sort((a, b) => a.d - b.d)[0];
      if (nearE && nearE.d <= 3) { dayS -= 3; dayMinus.push(`${nearE.e.solar ? 'Güneş' : 'Ay'} tutulmasına ${Math.max(0, Math.round(nearE.d))} gün`); }
      else if (nearE && nearE.d <= 7) { dayS -= 1; dayMinus.push(`Tutulma haftası`); }
      for (const k of ['Mercury', 'Venus', 'Mars']) {
        const w = pur.rx[k] != null ? pur.rx[k] : 0.5;
        if (pl[k].sp < 0) { dayS -= w; if (w >= 1) dayMinus.push(`${TRN[k]} geri harekette`); }
        const s = st.find(e => e.body === k && Math.abs(e.ut - noon) <= 1.5);
        if (s && k === 'Mercury') { dayS -= 1; dayMinus.push(`Merkür istasyonu (${s.dir === 'R' ? 'geri' : 'ileri'} dönüş)`); }
      }
      let best = null;
      for (let h = h0; h <= h1; h++) {
        const u = base + h / 24;
        const plus = dayPlus.slice(), minus = dayMinus.slice();
        let s = dayS;
        const ml = C.bodyLon('Moon', u), ms = C.signOf(ml);
        const sun = C.norm(pl.Sun.lon + pl.Sun.sp * (u - noon));
        const el = C.norm(ml - sun);
        const vp = voc.find(v => u >= v.signStart - 1e-6 && u < v.end);
        const isVoc = vp && u >= vp.start;
        if (isVoc) { s -= 4; minus.push('Ay boşlukta (yeni açı yapmadan burç değiştirecek)'); }
        const [ps, pt] = phaseScore(el, pur.wax); s += ps; (ps >= 0 ? plus : minus).push(pt);
        const ed = essential('Moon', ms);
        if (ed > 0) { s += 1.5; plus.push(`Ay ${C.SIGNS[ms]} burcunda güçlü`); }
        if (ed < 0) { s -= 1.5; minus.push(`Ay ${C.SIGNS[ms]} burcunda zayıf`); }
        if (ml >= 195 && ml < 225) { s -= 1; minus.push('Ay yanık yolda (Terazi 15° – Akrep 15°)'); }
        if (pur.moonSigns.includes(ms)) { s += 1; plus.push(`Ay ${C.SIGNS[ms]} burcunda: bu amaca uygun`); }
        if (vp && !isVoc) {
          const nx = vp.aspects.find(a => a.ut > u);
          if (nx) {
            const soft = nx.asp === 'tri' || nx.asp === 'sext', hard = nx.asp === 'sq' || nx.asp === 'opp' || nx.asp === 'conj';
            if (nx.body === 'Venus' || nx.body === 'Jupiter') { const v = hard && nx.asp !== 'conj' ? 1 : 2; s += v; plus.push(`Ay’ın sıradaki açısı ${TRN[nx.body]} ile ${AN[nx.asp]}`); }
            else if (nx.body === 'Mars' || nx.body === 'Saturn') { if (hard) { s -= 2; minus.push(`Ay’ın sıradaki açısı ${TRN[nx.body]} ile ${AN[nx.asp]}`); } else s -= 0.5; }
            else if (nx.body === 'Sun' && soft) { s += 1; plus.push(`Ay’ın sıradaki açısı Güneş ile ${AN[nx.asp]}`); }
            else if (nx.body === 'Mercury' && pur.merc && nx.asp !== 'sq' && nx.asp !== 'opp') { s += 0.5; plus.push(`Ay’ın sıradaki açısı Merkür ile ${AN[nx.asp]}`); }
            else if (['Uranus', 'Neptune', 'Pluto'].includes(nx.body) && hard) { s -= 0.5; minus.push(`Ay’ın sıradaki açısı ${TRN[nx.body]} ile ${AN[nx.asp]}`); }
          }
        }
        // kişisel: transit Ay'ın natal noktalara açısı ve natal evi
        let pg = 0;
        for (const k of targetsGood) {
          const r = C.aspectOf(ml, natal.pts[k].lon, 1);
          if (r && r.dev <= 4 && ['conj', 'tri', 'sext'].includes(r.asp.key) && pg < 2) { pg++; s += 1; plus.push(`Ay haritandaki ${TDAT[k]} ${AN[r.asp.key]}`); }
        }
        for (const k of targetsBad) {
          const r = C.aspectOf(ml, natal.pts[k].lon, 1);
          if (r && r.dev <= 4 && ['conj', 'sq', 'opp'].includes(r.asp.key)) { s -= 1; minus.push(`Ay haritandaki ${TDAT[k]} ${AN[r.asp.key]}`); }
        }
        const nh = C.houseOf(ml, natal.houses.cusps);
        if (pur.houses.includes(nh)) { s += 1; plus.push(`Ay haritanın ${nh}. evinde`); }
        // seçim haritası
        const H = C.houses(u, lat, lon, opt.hsys || 'P');
        const at = (k, ang) => Math.abs(C.sdiff(pl[k].lon, ang)) <= 5;
        for (const k of ['Venus', 'Jupiter']) {
          if (at(k, H.asc) || at(k, H.mc)) { s += 2; plus.push(`${TRN[k]} seçim haritasında ${at(k, H.asc) ? 'Yükselen' : 'MC'} üzerinde`); }
          else { const hh = C.houseOf(pl[k].lon, H.cusps); if (hh === 1 || hh === 10) { s += 1; plus.push(`${TRN[k]} seçim haritasının ${hh}. evinde`); } }
        }
        for (const k of ['Mars', 'Saturn']) {
          if (at(k, H.asc) || at(k, H.mc)) { s -= 2; minus.push(`${TRN[k]} seçim haritasında ${at(k, H.asc) ? 'Yükselen' : 'MC'} üzerinde`); }
          else { const hh = C.houseOf(pl[k].lon, H.cusps); if (hh === 1 || hh === 10) { s -= 1; minus.push(`${TRN[k]} seçim haritasının ${hh}. evinde`); } }
        }
        const mh = C.houseOf(ml, H.cusps);
        if ([6, 8, 12].includes(mh)) { s -= 1; minus.push(`Ay seçim haritasının ${mh}. evinde`); }
        else if ([1, 4, 7, 10].includes(mh)) { s += 0.5; plus.push(`Ay seçim haritasında köşe evde (${mh}.)`); }
        const ar = C.RULER[C.signOf(H.asc)];
        if (ar !== 'Moon' && ar !== 'Sun' && pl[ar] && pl[ar].sp < 0) { s -= 1; minus.push(`Yükselenin yöneticisi ${TRN[ar]} geri harekette`); }
        const arSign = ar === 'Moon' ? ms : C.signOf(ar === 'Sun' ? sun : pl[ar].lon), ae = essential(ar, arSign);
        if (ae > 0) { s += 0.5; plus.push(`Yükselenin yöneticisi ${TRN[ar]} güçlü`); }
        if (ae < 0) { s -= 0.5; minus.push(`Yükselenin yöneticisi ${TRN[ar]} zayıf`); }
        if (!best || s > best.score) best = { score: s, hour: h, ut: u, plus, minus, moonSign: ms, el, voc: !!isVoc, asc: H.asc };
      }
      const date = new Date(Date.UTC(y, m - 1, d + i));
      out.push(Object.assign({ i, date: date.toISOString().slice(0, 10), dow: date.getUTCDay() }, best));
    }
    return out;
  }

  // ================================================================ bugün: Ay'ın natal noktalara ve gezegenlere tam açıları
  function moonContacts(natal, u0, u1) {
    const uts = C.range(u0, u1, 1 / 24), vals = uts.map(u => C.bodyLon('Moon', u)), out = [];
    const keys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'ASC', 'MC'];
    for (const k of keys) for (const [asp, ang] of [['conj', 0], ['sext', 60], ['sq', 90], ['tri', 120], ['opp', 180], ['tri', 240], ['sq', 270], ['sext', 300]]) {
      for (const u of C.crossings(uts, vals, x => C.bodyLon('Moon', x), C.norm(natal.pts[k].lon + ang))) out.push({ target: k, asp, ut: u });
    }
    return out.sort((a, b) => a.ut - b.ut);
  }

  return {
    DATA_KEY, TECHS, CATS, TESTS, RECT_PARTS, PURPOSES, uid, emptyData, normalize, isLocked, exportJSON, parseBackup, merge,
    eventWindow, utOfYmd, buildSeries, runTests, rectify, rectHits, rectScore, sensitivity, electDays, moonContacts, mulberry32
  };
});
