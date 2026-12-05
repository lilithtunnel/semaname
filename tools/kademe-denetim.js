/* Kademe 1 (İç cephen) denetimi — Yorum Yasası kabul ölçütlerini sayar.
 *   node tools/kademe-denetim.js [harita sayısı=30] [--goster=N]   (N. haritanın destesini yazdırır)
 * Okur katmanı = kartın "Gerekçeyi göster" dışındaki metni. */
const C = require('../engine.js'), K = require('../kademe.js');
const N = +process.argv[2] || 30;
const SHOW = (process.argv.find(a => a.startsWith('--goster=')) || '').split('=')[1];
let seed = 20261205; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const reader = html => html.replace(/<span class="stz-why"[\s\S]*?<\/span>/, '').replace(/<button[\s\S]*?<\/button>/, '');
const BANNED = /(?<!\p{L})(enerji\p{L}*|kozmik|evrenin|evrenden|evrene|titreşim\p{L}*|kader\p{L}*|ruh eşi\p{L}*|mutlaka|kesinlikle|asla|şanssız\p{L}*|uğursuz\p{L}*|felaket\p{L}*|sorunlu|şanslı|güçlü|zayıf|talihsiz)(?!\p{L})/giu;
const TECH = /(?<!\p{L})(Güneş|Ay|Merkür|Venüs|Mars|Jüpiter|Satürn|Uranüs|Neptün|Plüton|Yükselen|MC|Koç|Boğa|İkizler|Yengeç|Aslan|Başak|Terazi|Akrep|Yay|Oğlak|Kova|Balık|orb|derece|persona|harmonik|transit|retro\p{L}*)(?!\p{L})|\d+\.\s*ev(?!\p{L})/gu;
const HEDGE = /(ebil|abil)(ir|irsin|ecek)|olabilir|eğilim|çoğu zaman|genellikle|söylenebilir|yatkın/;
const tot = { maps: 0, cards: 0, real: 0, words: 0, over: 0, noq: 0, banned: {}, tech: {}, dupSent: 0, dupTitle: 0, dupHead: 0, titleLen: 0, hedgeLess: 0, noTail: 0, empty: 0, three: 0, byRole: {}, devSum: 0, devN: 0 };
const first2 = t => t.toLowerCase().split(/\s+/).slice(0, 2).join(' ');
for (let i = 0; i < N; i++) {
  const noT = i % 6 === 5; // her altıncı harita saatsiz
  const n = C.chart({ ut: (rnd() - 0.5) * 36525 * 1.6, lat: (rnd() - 0.5) * 110, lon: (rnd() - 0.5) * 360, hsys: 'P' });
  const r = K.build(C, n, n.lat != null ? n.lat : 0, n.lon != null ? n.lon : 0, 'P', noT);
  tot.maps++; const seenS = new Set(), seenT = new Set(), seenH = new Set();
  if (SHOW !== undefined && +SHOW === i) { console.log(`\n=== Harita ${i}${noT ? ' (saatsiz)' : ''} ===`); r.cards.forEach((h, j) => console.log(`\n[${j + 1}] ${(h.match(/data-tone="([^"]*)"/) || [])[1] || ''}\n${strip(reader(h))}`)); }
  for (const h of r.cards) {
    tot.cards++;
    const t = strip(reader(h)); const w = t.split(' ').length; tot.words += w;
    const isReal = /data-dk="ic-[A-Za-z]+-(ana|dis|ic)"/.test(h);
    if (!isReal) continue;
    tot.real++;
    const body = t.replace(/Gözlem sorusu\..*$/, '').trim(), q = (t.match(/Gözlem sorusu\.\s*(.*)$/) || [])[1] || '';
    const title = (h.match(/<b>([^<]*)\.<\/b>/) || [])[1] || '';
    if (w > 110 + 25) tot.over++;
    if ((q.match(/\?/g) || []).length !== 1) tot.noq++;
    const sents = body.slice(title.length + 1).split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sents.length === 3) tot.three++;
    for (const s of sents) { if (seenS.has(s)) tot.dupSent++; seenS.add(s); }
    if (seenT.has(title)) tot.dupTitle++; seenT.add(title);
    const hd = first2(title); if (seenH.has(hd)) tot.dupHead++; seenH.add(hd);
    const tw = title.split(' ').length; if (tw < 4 || tw > 12) tot.titleLen++;
    if (!HEDGE.test(sents[1] || '') || !HEDGE.test(sents[2] || '')) tot.hedgeLess++;
    for (const m of t.match(BANNED) || []) tot.banned[m.toLowerCase()] = (tot.banned[m.toLowerCase()] || 0) + 1;
    for (const m of t.match(TECH) || []) tot.tech[m] = (tot.tech[m] || 0) + 1;
    const role = (h.match(/data-dk="ic-[A-Za-z]+-(ana|dis|ic)"/) || [])[1]; tot.byRole[role] = (tot.byRole[role] || 0) + 1;
  }
  tot.empty += r.empty.length;
}
const per = tot.real / N;
console.log(`Harita: ${N} · kart (giriş ve boş-kalanlar dahil): ${tot.cards} · temas kartı: ${tot.real} (haritada ort. ${per.toFixed(1)}) · rol dağılımı ${JSON.stringify(tot.byRole)}`);
console.log(`Ortalama kelime: ${Math.round(tot.words / tot.cards)} · 135 kelimeyi aşan temas kartı: ${tot.over}  [hedef: 0]`);
console.log(`Soru sayısı tam 1 olmayan: ${tot.noq}  [hedef: 0] · gözlem cümlesi tam 3 olan: ${tot.three}/${tot.real}  [hedef: hepsi]`);
console.log(`Aynı haritada tekrar eden cümle: ${tot.dupSent} · tekrar eden başlık: ${tot.dupTitle} · aynı iki sözcükle açılan başlık: ${tot.dupHead}  [hedef: 0]`);
console.log(`Başlık 4–12 kelime dışı: ${tot.titleLen}  [hedef: 0] · 2. ya da 3. cümlede olasılık kipi olmayan: ${tot.hedgeLess}  [hedef: 0]`);
console.log(`Yasak sözcük: ${JSON.stringify(tot.banned)}  [hedef: {}] · okur katmanında teknik terim: ${JSON.stringify(tot.tech)}  [hedef: {}]`);
console.log(`Boş kalan rol (üç derece içinde temas yok): ${tot.empty} (haritada ort. ${(tot.empty / N).toFixed(1)})`);
