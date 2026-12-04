/* Semaname — satranç tahtası: dış çerçevede 28 Ay menzili, içte 6×6 = 36 dekan.
   Bu dosya yalnızca konum hesabı ve SVG çizimidir; arayüz bağlantısı app.js içindedir.
   Menzil yöneticileri hafta günü sırasının dört kez tekrarıdır; dekan yöneticileri klasik Kalde yüzleridir.
   Menziller tropik 0° Koç'tan başlar, her biri 360/28 derecedir. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SatrancTahta = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const norm = x => ((x % 360) + 360) % 360;
  const PL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  const PIECE = { Sun: 'Şah', Moon: 'Vezir', Mercury: 'At', Venus: 'Fil', Jupiter: 'Fil', Mars: 'Kale', Saturn: 'Kale' };
  const CHESS = { Sun: '♚︎', Moon: '♛︎', Mercury: '♞︎', Venus: '♝︎', Jupiter: '♝︎', Mars: '♜︎', Saturn: '♜︎' };
  const PAWN = '♟︎';
  const WEEK = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const FACE = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'];
  const MN = ['Şaratan', 'Butayn', 'Süreyya', 'Debaran', 'Hak’a', 'Hen’a', 'Zira’', 'Nesra', 'Tarf', 'Cebhe', 'Zübra', 'Sarfa', 'Avva', 'Simak', 'Gafr', 'Zübana', 'İklil', 'Kalb', 'Şevle', 'Naaim', 'Belda', 'Sa’d-ı Zabih', 'Sa’d-ı Bula', 'Sa’d-ı Su’ud', 'Sa’d-ı Ahbiye', 'Ferğ-i Mukaddem', 'Ferğ-i Muahhar', 'Batn-ı Hut'];
  const MSPAN = 360 / 28;
  /* Sütun başına iki burç (üstteki, alttaki); çift sütunlarda (0, 2, 4) dekanlar aşağı doğru 3-2-1, tek sütunlarda 1-2-3 */
  const COLS = [[1, 0], [2, 3], [5, 4], [6, 7], [9, 8], [10, 11]];

  const mansionOf = lon => Math.floor(norm(lon) / MSPAN) + 1;
  const decanOf = lon => Math.floor(norm(lon) / 10);
  const mansionRuler = m => WEEK[(m - 1) % 7];
  const decanRuler = d => FACE[d % 7];
  const mansionStart = m => (m - 1) * MSPAN;
  function cellOfMansion(m) {
    if (m <= 8) return [8 - m, 0];
    if (m <= 15) return [0, m - 8];
    if (m <= 22) return [m - 15, 7];
    return [7, 7 - (m - 22)];
  }
  function cellOfDecan(d) {
    const sign = Math.floor(d / 3), k = d % 3;
    const ci = COLS.findIndex(p => p.includes(sign)), pos = COLS[ci].indexOf(sign);
    return [pos * 3 + (ci % 2 === 0 ? 2 - k : k) + 1, ci + 1];
  }
  const cellOfKey = key => key[0] === 'o' ? cellOfMansion(+key.slice(1)) : cellOfDecan(+key.slice(1));
  /* Satranç koordinatı: sol alt a1 (1. menzil), sağ üst h8 */
  const squareName = key => { const [r, c] = cellOfKey(key); return 'abcdefgh'[c] + (8 - r); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* o: { sets: [{ lons: {Sun: boylam, …}, hol: bool }], glyph, nm, signs, signGlyph, sel, label }
     hol=true olan küme içi boş daire (şimdiki gökyüzü), diğeri dolu daire çizer. */
  function board(o) {
    const CELL = 80, OFF = 8, W = CELL * 8 + OFF * 2;
    const occ = {}, strong = {};
    const add = (k, it) => { (occ[k] = occ[k] || []).push(it); };
    for (const s of o.sets) for (const pl of PL) {
      const lon = s.lons[pl]; if (!Number.isFinite(lon)) continue;
      const m = mansionOf(lon), d = decanOf(lon), it = { pl, hol: !!s.hol, own: decanRuler(d) === pl };
      add('o' + m, it); add('d' + d, it);
      if (pl === 'Moon' && strong['o' + m] !== 'moon') strong['o' + m] = s.hol ? 'moon2' : 'moon';
    }
    const gl = k => o.glyph[k] || '';
    let out = `<svg class="sq-board" viewBox="0 0 ${W} ${W}" role="group" aria-label="${esc(o.label || 'Satranç tahtası')}">`;
    const cell = (key, r, c, kind, top, ruler, aria) => {
      const x = OFF + c * CELL, y = OFF + r * CELL, list = occ[key] || [], n = list.length;
      const cls = `sq-c sq-${kind}${n ? ' sq-lit' : ''}${strong[key] ? ' sq-' + strong[key] : ''}${o.sel === key ? ' sq-sel' : ''}`;
      let s = `<g class="${cls}" data-sq="${key}" tabindex="0" role="button" aria-label="${esc(aria + (n ? '. Burada: ' + list.map(i => o.nm[i.pl] + (i.hol ? ' (şimdi)' : '')).join(', ') : ''))}">`;
      s += `<rect class="sq-cell" x="${x}" y="${y}" width="${CELL}" height="${CELL}"/>`;
      s += `<rect class="sq-hl" x="${x + 1.5}" y="${y + 1.5}" width="${CELL - 3}" height="${CELL - 3}"/><rect class="sq-hs" x="${x + 5}" y="${y + 5}" width="${CELL - 10}" height="${CELL - 10}"/>`;
      s += `<text class="sq-n" x="${x + 6}" y="${y + 17}">${esc(top)}</text>`;
      s += `<text class="sq-r" x="${x + CELL - 6}" y="${y + 19}">${gl(ruler)}</text>`;
      /* taş boyutu kare başına taş sayısına göre: az taş büyük, kalabalık küçük */
      const R = n <= 2 ? 15 : n === 3 ? 12 : 11, gap = n <= 2 ? 34 : n === 3 ? 26 : n <= 6 ? 24 : 22, fs = n <= 2 ? 20 : n === 3 ? 16 : 15;
      const per = n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : 4, rows = Math.ceil(n / per);
      list.forEach((it, i) => {
        const row = Math.floor(i / per), idx = i % per, inRow = Math.min(per, n - row * per);
        const cx = x + CELL / 2 + (idx - (inRow - 1) / 2) * gap, cy = y + (rows === 1 ? 54 : 44 + row * 22);
        s += `<g class="sq-p${it.hol ? ' hol' : ''}${it.own ? ' own' : ''}"><circle class="sq-disc" cx="${cx.toFixed(1)}" cy="${cy}" r="${R}"/><text class="sq-pg" style="font-size:${fs}px" x="${cx.toFixed(1)}" y="${cy}">${gl(it.pl)}</text></g>`;
      });
      return s + '</g>';
    };
    for (let m = 1; m <= 28; m++) {
      const [r, c] = cellOfMansion(m), ru = mansionRuler(m);
      out += cell('o' + m, r, c, 'out', String(m), ru, `${m}. menzil ${MN[m - 1]}, yönetici ${o.nm[ru]}`);
    }
    for (let d = 0; d < 36; d++) {
      const [r, c] = cellOfDecan(d), ru = decanRuler(d), sg = Math.floor(d / 3);
      out += cell('d' + d, r, c, 'in', (o.signGlyph[sg] || '') + (d % 3 + 1), ru, `${o.signs[sg]} ${d % 3 + 1}. dekan, yönetici ${o.nm[ru]}`);
    }
    return out + '</svg>';
  }

  /* İkinci tahta: aynı konumlar, tamamen satranç diliyle. Her kare bir satranç karesidir (a1–h8);
     gezegenin taşı (Güneş Şah, Ay Vezir, Jüpiter ve Venüs Fil, Merkür At, Satürn ve Mars Kale) gezegenin
     menzil karesinde ve dekan karesinde durur. side: 'w' beyaz, 'b' siyah taş. */
  function boardChess(o) {
    const CELL = 80, OFF = 8, W = CELL * 8 + OFF * 2;
    const occ = {}, keyAt = {};
    for (let m = 1; m <= 28; m++) { const [r, c] = cellOfMansion(m); keyAt[r + ',' + c] = 'o' + m; }
    for (let d = 0; d < 36; d++) { const [r, c] = cellOfDecan(d); keyAt[r + ',' + c] = 'd' + d; }
    for (const st of o.sets) for (const pl of PL) {
      const lon = st.lons[pl]; if (!Number.isFinite(lon)) continue;
      const it = { pl, side: st.side || 'w' };
      for (const k of ['o' + mansionOf(lon), 'd' + decanOf(lon)]) (occ[k] = occ[k] || []).push(it);
    }
    const gl = k => o.glyph[k] || '';
    let out = `<svg class="sq-board sq2" viewBox="0 0 ${W} ${W}" role="group" aria-label="${esc(o.label || 'Satranç taşlarıyla tahta')}">`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const key = keyAt[r + ',' + c], x = OFF + c * CELL, y = OFF + r * CELL, list = occ[key] || [], n = list.length, name = 'abcdefgh'[c] + (8 - r);
      let s = `<g class="sq-c sq2-${(r + c) % 2 ? 'd' : 'l'}${o.sel === key ? ' sq-sel' : ''}" data-sq="${key}" tabindex="0" role="button" aria-label="${esc(name + (n ? ': ' + list.map(i => PIECE[i.pl] + ' ' + o.nm[i.pl] + (i.side === 'b' ? ' (siyah)' : '')).join(', ') : ''))}">`;
      s += `<rect class="sq2-cell" x="${x}" y="${y}" width="${CELL}" height="${CELL}"/>`;
      s += `<rect class="sq-hl" x="${x + 1.5}" y="${y + 1.5}" width="${CELL - 3}" height="${CELL - 3}"/><rect class="sq-hs" x="${x + 5}" y="${y + 5}" width="${CELL - 10}" height="${CELL - 10}"/>`;
      if (c === 0) s += `<text class="sq2-co" x="${x + 5}" y="${y + 14}">${8 - r}</text>`;
      if (r === 7) s += `<text class="sq2-co" x="${x + CELL - 5}" y="${y + CELL - 6}" style="text-anchor:end">${'abcdefgh'[c]}</text>`;
      const fs = n <= 1 ? 52 : n === 2 ? 38 : n === 3 ? 28 : n <= 6 ? 25 : 22, gap = n <= 1 ? 0 : n === 2 ? 36 : n === 3 ? 26 : n <= 6 ? 25 : 22;
      const per = n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : 4, rows = Math.ceil(n / per);
      list.forEach((it, i) => {
        const row = Math.floor(i / per), idx = i % per, inRow = Math.min(per, n - row * per);
        const cx = x + CELL / 2 + (idx - (inRow - 1) / 2) * gap, cy = y + (rows === 1 ? 44 : 34 + row * 25);
        s += `<g class="sq2-p ${it.side === 'b' ? 'bk' : 'wh'}"><text class="sq2-pc" style="font-size:${fs}px" x="${cx.toFixed(1)}" y="${cy}">${CHESS[it.pl]}</text>${fs >= 28 ? `<text class="sq2-bd" x="${(cx + fs * 0.34).toFixed(1)}" y="${(cy + fs * 0.36).toFixed(1)}">${gl(it.pl)}</text>` : ''}</g>`;
      });
      out += s + '</g>';
    }
    out += `<rect class="sq2-frame" x="${OFF + CELL}" y="${OFF + CELL}" width="${CELL * 6}" height="${CELL * 6}"/>`;
    return out + '</svg>';
  }

  return { CHESS, PAWN, squareName, boardChess, PL, PIECE, WEEK, FACE, MN, MSPAN, COLS, mansionOf, decanOf, mansionRuler, decanRuler, mansionStart, cellOfMansion, cellOfDecan, board };
});
