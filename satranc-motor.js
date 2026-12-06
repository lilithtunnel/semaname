/* Semaname — küçük satranç motoru: tam kurallar (rok, geçerken alma, terfi, mat/pat/50 hamle/üç tekrar)
   ve alfa-beta araması. Yalnızca mantıktır; arayüz satranc-oyun.js içindedir.
   Kare numarası: 0 = a8 (sol üst), 63 = h1 (sağ alt); satır = ⌊k/8⌋ (0 = 8. sıra), sütun = k % 8.
   Taşlar: beyaz +1..+6, siyah −1..−6 (1 piyon, 2 at, 3 fil, 4 kale, 5 vezir, 6 şah). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SatrancMotor = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const LETTER = ['', '', 'N', 'B', 'R', 'Q', 'K'];
  const ND = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const KD = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const BD = [[-1, -1], [-1, 1], [1, -1], [1, 1]], RD = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const sqName = k => 'abcdefgh'[k % 8] + (8 - (k >> 3));
  const parseSq = s => (8 - +s[1]) * 8 + 'abcdefgh'.indexOf(s[0]);

  function start() {
    const b = new Array(64).fill(0), back = [R, N, B, Q, K, B, N, R];
    for (let c = 0; c < 8; c++) { b[c] = -back[c]; b[8 + c] = -P; b[48 + c] = P; b[56 + c] = back[c]; }
    return { b, turn: 1, cas: [true, true, true, true], ep: -1, hm: 0, fm: 1 };
  }
  /* FEN (sınama için) */
  function fromFen(fen) {
    const [pl, tu, ca, ep, hm, fm] = fen.split(' '), b = [];
    for (const ch of pl) {
      if (ch === '/') continue;
      if (/\d/.test(ch)) { for (let i = 0; i < +ch; i++) b.push(0); continue; }
      const v = 'pnbrqk'.indexOf(ch.toLowerCase()) + 1; b.push(ch === ch.toLowerCase() ? -v : v);
    }
    return { b, turn: tu === 'w' ? 1 : -1, cas: [ca.includes('K'), ca.includes('Q'), ca.includes('k'), ca.includes('q')], ep: ep === '-' ? -1 : parseSq(ep), hm: +hm || 0, fm: +fm || 1 };
  }

  function attacked(b, sq, by) {
    const r = sq >> 3, c = sq & 7;
    const pr = r + (by === 1 ? 1 : -1);
    if (pr >= 0 && pr < 8) for (const dc of [-1, 1]) { const cc = c + dc; if (cc >= 0 && cc < 8 && b[pr * 8 + cc] === by * P) return true; }
    for (const [dr, dc] of ND) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * N) return true; }
    for (const [dr, dc] of KD) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * K) return true; }
    for (const [dr, dc] of BD) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const v = b[rr * 8 + cc]; if (v) { if (v === by * B || v === by * Q) return true; break; } rr += dr; cc += dc; } }
    for (const [dr, dc] of RD) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const v = b[rr * 8 + cc]; if (v) { if (v === by * R || v === by * Q) return true; break; } rr += dr; cc += dc; } }
    return false;
  }
  const kingSq = (b, side) => b.indexOf(side * K);
  const inCheck = (s, side) => { const k = kingSq(s.b, side); return k >= 0 && attacked(s.b, k, -side); };

  /* Sözde yasal hamleler. caps=true yalnızca alma ve terfi. */
  function gen(s, caps) {
    const { b, turn: t } = s, out = [];
    const add = (f, to, extra) => out.push(Object.assign({ f, t: to, p: 0, cap: b[to] ? Math.abs(b[to]) : 0 }, extra));
    for (let f = 0; f < 64; f++) {
      const v = b[f]; if (!v || (v > 0 ? 1 : -1) !== t) continue;
      const pc = Math.abs(v), r = f >> 3, c = f & 7;
      if (pc === P) {
        const dir = t === 1 ? -1 : 1, r1 = r + dir, last = t === 1 ? 0 : 7, home = t === 1 ? 6 : 1;
        if (r1 < 0 || r1 > 7) continue;
        const promo = (to, extra) => { if (r1 === last) for (const p of [Q, R, B, N]) add(f, to, Object.assign({ p }, extra)); else add(f, to, extra); };
        if (!b[r1 * 8 + c]) {
          if (!caps || r1 === last) promo(r1 * 8 + c);
          if (!caps && r === home && !b[(r1 + dir) * 8 + c]) add(f, (r1 + dir) * 8 + c, { dbl: true });
        }
        for (const dc of [-1, 1]) {
          const cc = c + dc; if (cc < 0 || cc > 7) continue;
          const to = r1 * 8 + cc, tv = b[to];
          if (tv && (tv > 0 ? 1 : -1) !== t) promo(to);
          else if (to === s.ep && !tv) add(f, to, { ep: (r * 8 + cc), cap: P });
        }
      } else if (pc === N || pc === K) {
        for (const [dr, dc] of pc === N ? ND : KD) {
          const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
          const to = rr * 8 + cc, tv = b[to];
          if (tv && (tv > 0 ? 1 : -1) === t) continue;
          if (caps && !tv) continue;
          add(f, to);
        }
        if (pc === K && !caps) {
          const row = t === 1 ? 7 : 0, ki = t === 1 ? 0 : 2;
          if (f === row * 8 + 4 && !attacked(b, f, -t)) {
            if (s.cas[ki] && !b[row * 8 + 5] && !b[row * 8 + 6] && b[row * 8 + 7] === t * R && !attacked(b, row * 8 + 5, -t) && !attacked(b, row * 8 + 6, -t)) add(f, row * 8 + 6, { rk: [row * 8 + 7, row * 8 + 5] });
            if (s.cas[ki + 1] && !b[row * 8 + 3] && !b[row * 8 + 2] && !b[row * 8 + 1] && b[row * 8] === t * R && !attacked(b, row * 8 + 3, -t) && !attacked(b, row * 8 + 2, -t)) add(f, row * 8 + 2, { rk: [row * 8, row * 8 + 3] });
          }
        }
      } else {
        for (const [dr, dc] of pc === B ? BD : pc === R ? RD : BD.concat(RD)) {
          let rr = r + dr, cc = c + dc;
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            const to = rr * 8 + cc, tv = b[to];
            if (tv) { if ((tv > 0 ? 1 : -1) !== t) add(f, to); break; }
            if (!caps) add(f, to);
            rr += dr; cc += dc;
          }
        }
      }
    }
    return out;
  }

  function apply(s, m) {
    const b = s.b.slice(), v = b[m.f], t = s.turn, pc = Math.abs(v);
    b[m.t] = m.p ? t * m.p : v; b[m.f] = 0;
    if (m.ep != null) b[m.ep] = 0;
    if (m.rk) { b[m.rk[1]] = b[m.rk[0]]; b[m.rk[0]] = 0; }
    const cas = s.cas.slice();
    if (pc === K) { if (t === 1) cas[0] = cas[1] = false; else cas[2] = cas[3] = false; }
    for (const q of [m.f, m.t]) { if (q === 63) cas[0] = false; if (q === 56) cas[1] = false; if (q === 7) cas[2] = false; if (q === 0) cas[3] = false; }
    return { b, turn: -t, cas, ep: m.dbl ? (m.f + m.t) >> 1 : -1, hm: (pc === P || m.cap) ? 0 : s.hm + 1, fm: s.fm + (t === -1 ? 1 : 0) };
  }

  function legal(s) {
    const out = [];
    for (const m of gen(s)) { const n = apply(s, m); if (!inCheck(n, s.turn)) out.push(m); }
    return out;
  }

  function perft(s, d) {
    if (d === 0) return 1;
    let n = 0; for (const m of legal(s)) n += d === 1 ? 1 : perft(apply(s, m), d - 1); return n;
  }

  /* Hamle yazımı (SAN): Af3, exd5, O-O, e8=Q+, Vh5# */
  function san(s, m) {
    const v = Math.abs(s.b[m.f]);
    if (m.rk) return (m.t & 7) === 6 ? 'O-O' : 'O-O-O';
    let out = '';
    const cap = m.cap || m.ep != null;
    if (v === P) { if (cap) out += 'abcdefgh'[m.f & 7]; }
    else {
      out += LETTER[v];
      const others = legal(s).filter(x => x.f !== m.f && x.t === m.t && Math.abs(s.b[x.f]) === v);
      if (others.length) {
        const sameFile = others.some(x => (x.f & 7) === (m.f & 7)), sameRank = others.some(x => (x.f >> 3) === (m.f >> 3));
        if (!sameFile) out += 'abcdefgh'[m.f & 7]; else if (!sameRank) out += (8 - (m.f >> 3)); else out += sqName(m.f);
      }
    }
    if (cap) out += 'x';
    out += sqName(m.t);
    if (m.p) out += '=' + LETTER[m.p];
    const n = apply(s, m);
    if (inCheck(n, n.turn)) out += legal(n).length ? '+' : '#';
    return out;
  }

  const posKey = s => s.b.join(',') + '|' + s.turn + '|' + s.cas.map(x => +x).join('') + '|' + s.ep;
  function insufficient(s) {
    const pcs = s.b.filter(x => x && Math.abs(x) !== K);
    if (!pcs.length) return true;
    if (pcs.length === 1 && [N, B].includes(Math.abs(pcs[0]))) return true;
    return false;
  }
  /* Durum: 'oyun' | 'sah' | 'mat' | 'pat' | 'elli' (50 hamle) | 'yetersiz' | 'tekrar'; hist: önceki konum anahtarları */
  function status(s, hist) {
    const mv = legal(s), chk = inCheck(s, s.turn);
    if (!mv.length) return chk ? 'mat' : 'pat';
    if (s.hm >= 100) return 'elli';
    if (insufficient(s)) return 'yetersiz';
    if (hist) { const k = posKey(s); let n = 0; for (const h of hist) if (h === k) n++; if (n >= 3) return 'tekrar'; }
    return chk ? 'sah' : 'oyun';
  }

  /* ---- değerlendirme ---- */
  const PST = {
    1: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    3: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    4: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    5: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    6: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
  };
  const KEND = [-50, -30, -30, -30, -30, -30, -30, -50, -30, -30, 0, 0, 0, 0, -30, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -20, -10, 0, 0, -10, -20, -30, -50, -40, -30, -20, -20, -30, -40, -50];
  function evaluate(s) {
    let sc = 0, mat = 0;
    for (let k = 0; k < 64; k++) { const v = s.b[k]; if (v && Math.abs(v) !== K && Math.abs(v) !== P) mat += VAL[Math.abs(v)]; }
    const end = mat < 2600;
    for (let k = 0; k < 64; k++) {
      const v = s.b[k]; if (!v) continue;
      const pc = Math.abs(v), w = v > 0, idx = w ? k : (7 - (k >> 3)) * 8 + (k & 7);
      const tbl = pc === K && end ? KEND : PST[pc];
      const x = VAL[pc] + tbl[idx];
      sc += w ? x : -x;
    }
    return sc * s.turn;
  }

  const MATE = 30000;
  const order = (s, ms) => {
    for (const m of ms) m.o = (m.cap ? 10 * VAL[m.cap] - VAL[Math.abs(s.b[m.f])] / 10 + 1000 : 0) + (m.p ? VAL[m.p] + 900 : 0) + (m.rk ? 30 : 0);
    ms.sort((a, c) => c.o - a.o);
  };
  function search(s, opt) {
    opt = opt || {};
    const maxD = opt.depth || 3, ms = opt.ms || 600, noise = opt.noise || 0, t0 = Date.now();
    let nodes = 0, stop = false;
    const timeUp = () => { if ((++nodes & 1023) === 0 && Date.now() - t0 > ms) stop = true; return stop; };
    function qs(st, a, bt, d) {
      if (timeUp()) return 0;
      const stand = evaluate(st);
      if (d <= 0) return stand;
      if (stand >= bt) return stand;
      if (stand > a) a = stand;
      const mv = gen(st, true); order(st, mv);
      for (const m of mv) {
        const n = apply(st, m); if (inCheck(n, st.turn)) continue;
        const v = -qs(n, -bt, -a, d - 1);
        if (stop) return 0;
        if (v >= bt) return v;
        if (v > a) a = v;
      }
      return a;
    }
    function nega(st, d, a, bt, ply) {
      if (timeUp()) return 0;
      if (st.hm >= 100) return 0;
      const chk = inCheck(st, st.turn);
      if (d <= 0 && !chk) return qs(st, a, bt, 4);
      const mv = gen(st); order(st, mv);
      let best = -MATE + ply, any = false;
      for (const m of mv) {
        const n = apply(st, m); if (inCheck(n, st.turn)) continue;
        any = true;
        const v = -nega(n, d - 1, -bt, -a, ply + 1);
        if (stop) return 0;
        if (v > best) best = v;
        if (v > a) a = v;
        if (a >= bt) break;
      }
      if (!any) return chk ? -MATE + ply : 0;
      return best;
    }
    const root = legal(s);
    if (!root.length) return null;
    if (root.length === 1) return Object.assign({ score: 0, depth: 0 }, root[0]);
    order(s, root);
    let best = root[0], bestSc = 0, done = 0;
    for (let d = 1; d <= maxD; d++) {
      let a = -MATE - 1, cur = null, curSc = -MATE - 1;
      const list = root.slice();
      if (best) { const i = list.indexOf(best); if (i > 0) { list.splice(i, 1); list.unshift(best); } }
      for (const m of list) {
        const n = apply(s, m);
        const v = -nega(n, d - 1, -MATE - 1, -a, 1) + (noise ? (Math.random() - 0.5) * noise : 0);
        if (stop) break;
        if (v > curSc) { curSc = v; cur = m; }
        if (v > a) a = v;
      }
      if (stop) break;
      best = cur; bestSc = curSc; done = d;
      if (Math.abs(bestSc) > MATE - 100) break;
      if (Date.now() - t0 > ms * 0.5) break;
    }
    return Object.assign({ score: bestSc, depth: done }, best);
  }

  return { P, N, B, R, Q, K, start, fromFen, gen, legal, apply, inCheck, attacked, perft, san, status, posKey, evaluate, search, sqName, parseSq };
});
