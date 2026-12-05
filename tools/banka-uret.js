#!/usr/bin/env node
/* Anlam Bankası kaynağını (tools/kaynak/anlam-bankasi.md) siteye giren veri dosyasına (kademe-banka.js) çevirir.
 *   node tools/banka-uret.js
 * Kaynak, Semaname Claude Project'indeki "Anlam Bankasi.md" ile aynıdır; orada değişen metin buraya yapıştırılıp bu betik yeniden çalıştırılır. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(__dirname, 'kaynak', 'anlam-bankasi.md'), 'utf8');
const KEY = { 'Güneş': 'Sun', 'Ay': 'Moon', 'Merkür': 'Mercury', 'Venüs': 'Venus', 'Mars': 'Mars', 'Jüpiter': 'Jupiter', 'Satürn': 'Saturn', 'Uranüs': 'Uranus', 'Neptün': 'Neptune', 'Plüton': 'Pluto', 'Yükselen': 'ASC', 'MC': 'MC' };
const sec = (h) => { const m = md.match(new RegExp('\\n## ' + h + '[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)')); if (!m) throw new Error('Bölüm yok: ' + h); return m[1]; };
const out = { fn: {}, pairs: {}, touch: {}, area: {}, style: {}, bond: {} };
// A: işlev adları
for (const l of sec('A\\.').split('\n')) {
  const c = l.split('|').map(s => s.trim()); if (c.length < 6 || !KEY[c[1]]) continue;
  out.fn[KEY[c[1]]] = { name: c[2], short: c[3], via: c[4] };
}
// B: 66 çift
const B = sec('B\\.'); let n = 0;
for (const blk of B.split(/\n### /).slice(1)) {
  const [head, ...rest] = blk.split('\n'); const [x, y] = head.split(' + ').map(s => s.trim());
  if (!KEY[x] || !KEY[y]) throw new Error('Çift adı: ' + head);
  const g = (lab) => { const l = rest.find(r => r.startsWith('- **' + lab + ':**')); if (!l) throw new Error(head + ' → ' + lab + ' yok'); return l.replace('- **' + lab + ':**', '').trim(); };
  out.pairs[KEY[x] + '+' + KEY[y]] = { t: g('Başlık'), r: g('İlişki'), s: g('Sahne'), q: g('Soru') }; n++;
}
if (n !== 66) throw new Error('66 çift beklenirdi, ' + n + ' bulundu');
// C: temas türleri
for (const l of sec('C\\.').split('\n')) { const m = l.match(/^- \*\*(\S+)\*\* → ([^:]+): "(.+)"$/); if (m) out.touch[{ 'kavuşum': 'conj', 'kare': 'sq', 'karşıt': 'opp' }[m[1]]] = { word: m[2].trim(), phrase: m[3] }; }
// D, E, F
for (const l of sec('D\\.').split('\n')) { const m = l.match(/^- (\d+)\. alan: ([^—]+) — (.+)$/); if (m) out.area[+m[1]] = { key: m[2].trim(), text: m[3].trim() }; }
for (const l of sec('E\\.').split('\n')) { const m = l.match(/^- (\d+)\. üslup: \*\*([^*]+)\*\* — (.+)$/); if (m) out.style[+m[1]] = { word: m[2].trim(), gloss: m[3].trim() }; }
for (const l of sec('F\\.').split('\n')) { const m = l.match(/^- (\d+)'li: \*\*([^*]+)\*\* — (.+)$/); if (m) out.bond[+m[1]] = { word: m[2].trim(), gloss: m[3].trim() }; }
if (Object.keys(out.fn).length !== 12 || Object.keys(out.touch).length !== 3 || Object.keys(out.area).length !== 12 || Object.keys(out.style).length !== 12) throw new Error('Eksik bölüm verisi');
fs.writeFileSync(path.join(root, 'kademe-banka.js'), '/* Otomatik üretildi: node tools/banka-uret.js (kaynak: tools/kaynak/anlam-bankasi.md). Elle düzenleme. */\n(function (r) { var b = ' + JSON.stringify(out) + '; if (typeof module === \'object\' && module.exports) module.exports = b; else r.SEM_BANKA = b; })(this);\n');
console.log('kademe-banka.js yazıldı:', n, 'çift,', Object.keys(out.fn).length, 'işlev,', Object.keys(out.area).length, 'alan,', Object.keys(out.style).length, 'üslup');
