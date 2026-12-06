/* Semaname — satranç oyunu: iki tahta aynı konumu eş zamanlı gösterir.
   Solda gezegen tahtası (28 Ay menzili + 36 dekan; taşlar gezegen), sağda satranç taşlı tahta.
   Herhangi birinde yapılan hamle ötekinde de görünür. Taş-gezegen eşleşmesi: Şah Güneş, Vezir Ay, At Merkür,
   Fil Venüs ve Jüpiter, Kale Satürn (a sütunu) ve Mars (h sütunu); piyonlar gezegensiz küçük disk.
   Motor satranc-motor.js; bu dosya arayüzdür. Bağlantı: SatrancOyun.mount(el, { SQ, M, glyph, nm, signs, signGlyph }) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SatrancOyun = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const TYP = [, '♟︎', '♞︎', '♝︎', '♜︎', '♛︎', '♚︎'];
  const TAS = [, 'Piyon', 'At', 'Fil', 'Kale', 'Vezir', 'Şah'];
  const PROMO_ID = { 5: 'Moon', 4: 'Mars', 3: 'Venus', 2: 'Mercury' };
  const LEVELS = { 1: { depth: 1, ms: 150, noise: 140 }, 2: { depth: 3, ms: 450, noise: 30 }, 3: { depth: 5, ms: 1300, noise: 0 } };
  /* Piyon = Ay fazı: 2. sıradan (siyahta 7.) başlayıp her adımda bir dilim ilerler; terfi anında döngü tamamlanır, piyon Vezir (Ay) olur. */
  const PH = ['Yeni Ay', 'Hilal', 'İlk dördün', 'Şişkin Ay', 'Dolunay', 'Yayılan Ay', 'Son dördün', 'Balsamik Ay'];
  const pawnTheta = (s, white) => { const r = s >> 3, step = white ? 6 - r : r - 1; return Math.max(0, Math.min(5, step)) / 6 * 360; };
  const phName = th => PH[Math.round(th / 45) % 8];
  function moonSvg(cx, cy, R, th, cls) {
    const t = th <= 180 ? th : 360 - th, k = Math.cos(t * Math.PI / 180), rx = Math.abs(k) * R, flip = th > 180;
    let lit = '';
    if (t > 0.5) {
      const sw = k > 0 ? 0 : 1;
      lit = `<path class="mp-lit" d="M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx} ${cy + R} A ${rx.toFixed(2)} ${R} 0 0 ${sw} ${cx} ${cy - R} Z"${flip ? ` transform="translate(${2 * cx} 0) scale(-1 1)"` : ''}/>`;
    }
    return `<g class="mp ${cls || ''}"><circle class="mp-dark" cx="${cx}" cy="${cy}" r="${R}"/>${lit}<circle class="mp-rim" cx="${cx}" cy="${cy}" r="${R}"/></g>`;
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CELL = 80, OFF = 8, W = CELL * 8 + OFF * 2;

  function mount(host, deps) {
    const { SQ, M, glyph, nm, signs, signGlyph } = deps;
    const keyAt = {};
    for (let m = 1; m <= 28; m++) { const [r, c] = SQ.cellOfMansion(m); keyAt[r * 8 + c] = 'o' + m; }
    for (let d = 0; d < 36; d++) { const [r, c] = SQ.cellOfDecan(d); keyAt[r * 8 + c] = 'd' + d; }
    const cellLabel = s => { const k = keyAt[s]; return k[0] === 'o' ? `${k.slice(1)}. menzil ${SQ.MN[+k.slice(1) - 1]}` : `${signs[Math.floor(+k.slice(1) / 3)]} ${+k.slice(1) % 3 + 1}. dekan`; };

    host.innerHTML = `<div class="sg-bar">
        <label>Oyun<select id="sg-mode"><option value="w">Beyazla oyna</option><option value="b">Siyahla oyna</option><option value="a">Motor kendi kendine oynasın</option></select></label>
        <label>Motor gücü<select id="sg-lvl"><option value="1">Kolay</option><option value="2" selected>Orta</option><option value="3">Güçlü</option></select></label>
        <button class="btn solid" type="button" id="sg-new">Yeni oyun</button>
        <button class="btn" type="button" id="sg-undo">Geri al</button>
        <button class="btn" type="button" id="sg-pause" hidden>Duraklat</button>
      </div>
      <p class="sg-status" id="sg-status" role="status" aria-live="polite"></p>
      <div class="sq-pair">
        <figure class="plate"><span class="kicker">Gezegen tahtası</span><div id="sg-b1"></div></figure>
        <figure class="plate sq-chess"><span class="kicker">Satranç tahtası</span><div id="sg-b2"></div></figure>
      </div>
      <div class="sq-pair sq-info2">
        <div class="block"><span class="kicker">Son hamle</span><div class="prose" id="sg-last"><p class="muted">Henüz hamle yok. Bir taşa tıkla, sonra gideceği kareye; iki tahtadan hangisinde tıkladığın fark etmez.</p></div></div>
        <div class="block"><span class="kicker">Hamleler</span><ol class="sg-list" id="sg-list"></ol></div>
      </div>`;
    const $ = s => host.querySelector(s);
    const el = { mode: $('#sg-mode'), lvl: $('#sg-lvl'), nw: $('#sg-new'), undo: $('#sg-undo'), pause: $('#sg-pause'), status: $('#sg-status'), b1: $('#sg-b1'), b2: $('#sg-b2'), last: $('#sg-last'), list: $('#sg-list') };

    let G = null, gid = 0, timer = 0, paused = false;
    const sideOf = v => v > 0 ? 1 : -1;
    const freshIdent = () => {
      const id = new Array(64).fill(null), back = ['Saturn', 'Mercury', 'Jupiter', 'Moon', 'Sun', 'Venus', 'Mercury', 'Mars'];
      for (let c = 0; c < 8; c++) { id[c] = back[c]; id[8 + c] = 'P'; id[48 + c] = 'P'; id[56 + c] = back[c]; }
      return id;
    };
    function newGame() {
      clearTimeout(timer); gid++;
      const st = M.start();
      G = { st, id: freshIdent(), hist: [M.posKey(st)], moves: [], undo: [], last: null, sel: -1, tg: [], over: null, busy: false, mode: el.mode.value, paused: false };
      paused = false; el.pause.textContent = 'Duraklat';
      el.pause.hidden = G.mode !== 'a'; el.undo.hidden = G.mode === 'a';
      el.last.innerHTML = '<p class="muted">Henüz hamle yok. Bir taşa tıkla, sonra gideceği kareye; iki tahtadan hangisinde tıkladığın fark etmez.</p>';
      render(); next();
    }
    const humanTurn = () => G.mode !== 'a' && !G.over && ((G.mode === 'w' ? 1 : -1) === G.st.turn);
    const lvl = () => LEVELS[el.lvl.value] || LEVELS[2];

    function next() {
      if (!G || G.over) return;
      const stt = M.status(G.st, G.hist);
      if (stt !== 'oyun' && stt !== 'sah') { G.over = stt; render(); return; }
      if (humanTurn()) { render(); return; }
      if (G.paused) { render(); return; }
      const my = gid; G.busy = true; render();
      timer = setTimeout(function think() {
        if (my !== gid) return;
        if (host.closest('.panel') && host.closest('.panel').hidden) { timer = setTimeout(think, 1200); return; }
        const t0 = Date.now(), L = lvl();
        const m = M.search(G.st, { depth: L.depth, ms: L.ms, noise: L.noise });
        const wait = G.mode === 'a' ? Math.max(0, 700 - (Date.now() - t0)) : 0;
        timer = setTimeout(() => { if (my !== gid) return; G.busy = false; if (m) play(m); }, wait);
      }, 60);
    }

    function play(m) {
      const st = G.st, mover = st.turn, piece = Math.abs(st.b[m.f]);
      G.undo.push({ st, id: G.id.slice(), hist: G.hist.length, moves: G.moves.length, last: G.last });
      const san = M.san(st, m), ident = G.id[m.f];
      const nid = G.id.slice();
      nid[m.t] = m.p ? PROMO_ID[m.p] : nid[m.f]; nid[m.f] = null;
      if (m.ep != null) nid[m.ep] = null;
      if (m.rk) { nid[m.rk[1]] = nid[m.rk[0]]; nid[m.rk[0]] = null; }
      const captured = st.b[m.t] ? Math.abs(st.b[m.t]) : (m.ep != null ? 1 : 0);
      G.id = nid; G.st = M.apply(st, m); G.hist.push(M.posKey(G.st));
      G.moves.push({ san, side: mover });
      G.last = { f: m.f, t: m.t, piece, ident, side: mover, san, captured, promo: m.p, castle: !!m.rk };
      G.sel = -1; G.tg = [];
      const stt = M.status(G.st, G.hist);
      if (stt !== 'oyun' && stt !== 'sah') G.over = stt;
      render();
      if (!G.over) next();
    }

    function onSquare(s) {
      if (!G || !humanTurn() || G.busy) return;
      const v = G.st.b[s];
      if (G.sel >= 0 && G.tg.includes(s)) {
        const cand = M.legal(G.st).filter(x => x.f === G.sel && x.t === s);
        const m = cand.find(x => x.p === M.Q) || cand[0];
        if (m) { play(m); return; }
      }
      if (v && sideOf(v) === G.st.turn) { G.sel = s; G.tg = M.legal(G.st).filter(x => x.f === s).map(x => x.t); }
      else { G.sel = -1; G.tg = []; }
      render();
    }
    host.addEventListener('click', ev => { const c = ev.target.closest && ev.target.closest('[data-s]'); if (c) onSquare(+c.dataset.s); });
    host.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') return; const c = ev.target.closest && ev.target.closest('[data-s]'); if (c) { ev.preventDefault(); onSquare(+c.dataset.s); } });
    el.nw.addEventListener('click', newGame);
    el.mode.addEventListener('change', newGame);
    el.undo.addEventListener('click', () => {
      if (!G || G.mode === 'a' || !G.undo.length || G.busy) return;
      clearTimeout(timer); gid++;
      let u = G.undo.pop();
      if (G.mode !== 'a' && G.undo.length && ((G.mode === 'w' ? 1 : -1) !== u.st.turn)) u = G.undo.pop();
      G.st = u.st; G.id = u.id; G.hist.length = u.hist; G.moves.length = u.moves; G.last = u.last; G.sel = -1; G.tg = []; G.over = null; G.busy = false;
      render(); next();
    });
    el.pause.addEventListener('click', () => { if (!G) return; G.paused = !G.paused; el.pause.textContent = G.paused ? 'Sürdür' : 'Duraklat'; if (!G.paused) next(); else render(); });

    /* ---- çizim ---- */
    function squares() {
      const mark = new Set(); const st = G.st;
      const chk = M.inCheck(st, st.turn) ? st.b.indexOf(st.turn * M.K) : -1;
      return { chk, lastF: G.last ? G.last.f : -1, lastT: G.last ? G.last.t : -1 };
    }
    const dots = (s, x, y, v, cy) => {
      if (!G.tg.includes(s)) return '';
      return v ? `<circle class="sg-ring" cx="${x + CELL / 2}" cy="${y + CELL / 2}" r="${CELL / 2 - 6}"/>` : `<circle class="sg-dot" cx="${x + CELL / 2}" cy="${cy}" r="9"/>`;
    };
    function planetBoard(mk) {
      let out = `<svg class="sq-board" viewBox="0 0 ${W} ${W}" role="group" aria-label="Gezegen tahtası">`;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const s = r * 8 + c, key = keyAt[s], x = OFF + c * CELL, y = OFF + r * CELL, v = G.st.b[s], id = G.id[s], white = v > 0;
        const kind = key[0] === 'o' ? 'out' : 'in', ru = key[0] === 'o' ? SQ.mansionRuler(+key.slice(1)) : SQ.decanRuler(+key.slice(1));
        const top = key[0] === 'o' ? key.slice(1) : (signGlyph[Math.floor(+key.slice(1) / 3)] || '') + (+key.slice(1) % 3 + 1);
        const cls = `sq-c sq-${kind}${G.sel === s ? ' sq-sel' : ''}${s === mk.lastF || s === mk.lastT ? ' sg-last' : ''}${s === mk.chk ? ' sg-chk' : ''}`;
        const name = M.sqName(s);
        out += `<g class="${cls}" data-s="${s}" tabindex="0" role="button" aria-label="${esc(name + ', ' + cellLabel(s) + (v ? ': ' + (white ? 'beyaz ' : 'siyah ') + TAS[Math.abs(v)] + (id && id !== 'P' ? ' (' + nm[id] + ')' : id === 'P' ? ' (' + phName(pawnTheta(s, white)) + ')' : '') : ''))}">`;
        out += `<rect class="sq-cell" x="${x}" y="${y}" width="${CELL}" height="${CELL}"/><rect class="sq-hl" x="${x + 1.5}" y="${y + 1.5}" width="${CELL - 3}" height="${CELL - 3}"/><rect class="sq-hs" x="${x + 5}" y="${y + 5}" width="${CELL - 10}" height="${CELL - 10}"/>`;
        out += `<text class="sq-n" x="${x + 6}" y="${y + 17}">${esc(top)}</text><text class="sq-r" x="${x + CELL - 6}" y="${y + 19}">${glyph[ru] || ''}</text>`;
        if (v) {
          const pawn = id === 'P', R = pawn ? 17 : 23, cx = x + CELL / 2, cy = y + 52;
          out += `<g class="sq-p${white ? ' hol' : ''}"><circle class="sq-disc" cx="${cx}" cy="${cy}" r="${R}"/>${pawn ? moonSvg(cx, cy, 11, pawnTheta(s, white)) : `<text class="sq-pg" style="font-size:26px" x="${cx}" y="${cy}">${glyph[id] || ''}</text>`}</g>`;
        }
        out += dots(s, x, y, v, y + 52) + '</g>';
      }
      return out + '</svg>';
    }
    function chessBoard(mk) {
      let out = `<svg class="sq-board sq2" viewBox="0 0 ${W} ${W}" role="group" aria-label="Satranç tahtası">`;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const s = r * 8 + c, x = OFF + c * CELL, y = OFF + r * CELL, v = G.st.b[s], id = G.id[s], white = v > 0, name = M.sqName(s);
        const cls = `sq-c sq2-${(r + c) % 2 ? 'd' : 'l'}${G.sel === s ? ' sq-sel' : ''}${s === mk.lastF || s === mk.lastT ? ' sg-last' : ''}${s === mk.chk ? ' sg-chk' : ''}`;
        out += `<g class="${cls}" data-s="${s}" tabindex="0" role="button" aria-label="${esc(name + (v ? ': ' + (white ? 'beyaz ' : 'siyah ') + TAS[Math.abs(v)] + (id && id !== 'P' ? ' (' + nm[id] + ')' : id === 'P' ? ' (' + phName(pawnTheta(s, white)) + ')' : '') : ''))}">`;
        out += `<rect class="sq2-cell" x="${x}" y="${y}" width="${CELL}" height="${CELL}"/><rect class="sq-hl" x="${x + 1.5}" y="${y + 1.5}" width="${CELL - 3}" height="${CELL - 3}"/><rect class="sq-hs" x="${x + 5}" y="${y + 5}" width="${CELL - 10}" height="${CELL - 10}"/>`;
        if (c === 0) out += `<text class="sq2-co" x="${x + 5}" y="${y + 14}">${8 - r}</text>`;
        if (r === 7) out += `<text class="sq2-co" x="${x + CELL - 5}" y="${y + CELL - 6}" style="text-anchor:end">${'abcdefgh'[c]}</text>`;
        if (v) {
          const cx = x + CELL / 2, cy = y + 44;
          out += `<g class="sq2-p ${white ? 'wh' : 'bk'}"><text class="sq2-pc" style="font-size:54px" x="${cx}" y="${cy}">${TYP[Math.abs(v)]}</text>${id && id !== 'P' ? `<text class="sq2-bd" x="${cx + 19}" y="${cy + 21}">${glyph[id] || ''}</text>` : id === 'P' ? moonSvg(cx + 21, cy + 23, 9, pawnTheta(s, white), 'mp-b') : ''}</g>`;
        }
        out += dots(s, x, y, v, y + 44) + '</g>';
      }
      out += `<rect class="sq2-frame" x="${OFF + CELL}" y="${OFF + CELL}" width="${CELL * 6}" height="${CELL * 6}"/>`;
      return out + '</svg>';
    }
    const STATUS = { mat: 'Mat', pat: 'Pat, berabere', elli: 'Berabere: elli hamle kuralı', yetersiz: 'Berabere: yetersiz materyal', tekrar: 'Berabere: üç kez tekrar' };
    function render() {
      if (!G) return;
      const mk = squares();
      /* odaklı kareyi yeniden çizimde koru */
      const act = document.activeElement, keep = act && host.contains(act) && act.dataset ? act.dataset.s : null, inB = act && act.closest ? (act.closest('#sg-b1') ? 'b1' : act.closest('#sg-b2') ? 'b2' : null) : null;
      el.b1.innerHTML = planetBoard(mk); el.b2.innerHTML = chessBoard(mk);
      if (keep != null && inB) { const n = el[inB].querySelector(`[data-s="${keep}"]`); if (n) n.focus({ preventScroll: true }); }
      const side = G.st.turn === 1 ? 'Beyaz' : 'Siyah';
      let t;
      if (G.over) t = G.over === 'mat' ? `Mat. ${G.st.turn === 1 ? 'Siyah' : 'Beyaz'} kazandı.` : STATUS[G.over];
      else if (G.mode === 'a') t = G.paused ? 'Duraklatıldı.' : `Motor kendi kendine oynuyor. Sıra ${G.st.turn === 1 ? 'beyazda' : 'siyahta'}${M.inCheck(G.st, G.st.turn) ? ', şah çekildi' : ''}.`;
      else if (G.busy) t = 'Motor düşünüyor…';
      else t = `Sıra sende (${G.mode === 'w' ? 'beyaz' : 'siyah'})${M.inCheck(G.st, G.st.turn) ? ' · şah çekildi' : ''}.`;
      el.status.textContent = t;
      el.undo.disabled = G.mode === 'a' || !G.undo.length || G.busy;
      if (G.last) {
        const L = G.last, who = L.side === 1 ? 'Beyaz' : 'Siyah', pl = L.ident && L.ident !== 'P' ? ` (${nm[L.ident]})` : (L.piece === 1 ? ` (${phName(pawnTheta(L.f, L.side === 1))} → ${L.promo ? 'Vezir' : phName(pawnTheta(L.t, L.side === 1))})` : '');
        el.last.innerHTML = `<p><b>${who} ${TAS[L.piece].toLocaleLowerCase('tr-TR')}${pl}:</b> ${M.sqName(L.f)} → ${M.sqName(L.t)} <span class="muted">· ${esc(L.san)}</span></p>`
          + `<p>Gezegen tahtasında: <b>${esc(cellLabel(L.f))}</b> karesinden <b>${esc(cellLabel(L.t))}</b> karesine.${L.captured ? ` ${TAS[L.captured]} alındı.` : ''}${L.castle ? ' Rok yapıldı.' : ''}${L.promo ? ' Piyon terfi etti.' : ''}</p>`;
      }
      let li = '';
      for (let i = 0; i < G.moves.length; i += 2) li += `<li><b>${i / 2 + 1}.</b> ${esc(G.moves[i].san)}${G.moves[i + 1] ? ' ' + esc(G.moves[i + 1].san) : ''}</li>`;
      el.list.innerHTML = li || '<li class="muted">—</li>';
    }
    newGame();
    return { newGame, destroy() { clearTimeout(timer); gid++; } };
  }
  return { mount };
});
