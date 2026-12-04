/* Semaname yorum denetimi — YORUM-BIBLE.md'deki ölçütleri sayar.
   Kullanım: node tools/yorum-denetim.js [harita sayısı=30]
   (astronomy-engine gerekir: npm i astronomy-engine, ya da NODE_PATH ile gösterin) */
const C = require('../engine.js'), Y = require('../yorum.js');
const N = +process.argv[2] || 30;
let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'];
const BANNED = /(?<!\p{L})(enerji\p{L}*|kozmik|evrenin|evrenden|evrene|titreşim\p{L}*|kaderin|kaderini|kader|ruh eşi\p{L}*|mutlaka|kesinlikle|asla|şanssız\p{L}*|uğursuz\p{L}*|felaket\p{L}*)(?!\p{L})/gu;
const HEDGE = /(ebil|abil)(ir|irsin|ecek)|olabilir|eğilim|-?mümkün|çoğu zaman|genellikle/g;
const SENT = t => t.split(/(?<=[.!?…])\s+(?=[A-ZÇĞİÖŞÜ“])/).filter(x => x.length > 12);
const tot = { words: 0, sents: 0, hedgeSents: 0, rep: 0, repWords: 0, banned: {}, taut: 0, cards: 0, long: 0 };
const repSamples = {};
for (let i = 0; i < N; i++) {
  const n = C.chart({ ut: (rnd() - 0.5) * 36525 * 1.6, lat: (rnd() - 0.5) * 110, lon: (rnd() - 0.5) * 360, hsys: 'P' });
  const order = Y.rankSignals(n).order;
  const cards = order.map(k => { const p = Y.natalPlanetParts(n, k, true); return strip([p.lead, ...p.body, p.pair, p.cond, p.ask ? 'Gözlem sorusu: ' + p.ask : ''].filter(Boolean).join(' ')); });
  { const m = Y.natalSummary(n)[0].match(/ana teması/g); tot.themes = (tot.themes || 0) + (m ? 1 : 0); const cl = Object.values(Y.rankSignals(n).cls); if (cl.filter(x => x === 'main').length === 3) tot.mainOk = (tot.mainOk || 0) + 1; }
  cards.unshift(...Y.natalSummary(n).map(strip));
  const seen = {};
  for (const c of cards) {
    tot.cards++;
    const w = c.split(' ').length; tot.words += w; if (w > 220) tot.long++;
    for (const s of SENT(c)) {
      tot.sents++; if (HEDGE.test(s)) tot.hedgeSents++; HEDGE.lastIndex = 0;
      if (seen[s]) { tot.rep++; tot.repWords += s.split(' ').length; repSamples[s] = (repSamples[s] || 0) + 1; }
      seen[s] = 1;
    }
    for (const m of c.match(BANNED) || []) tot.banned[m.toLowerCase()] = (tot.banned[m.toLowerCase()] || 0) + 1;
    if (/(\d+)\. ev[^.]*konularını \1\. evin alanına taşır/.test(c)) tot.taut++;
  }
}
const pct = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + '%';
console.log(`Harita: ${N} · kart: ${tot.cards} · ortalama kart: ${Math.round(tot.words / tot.cards)} kelime · 220 kelimeyi aşan kart: ${tot.long}`);
console.log(`Aynı haritada tekrar eden cümle: ${tot.rep} (metnin ${pct(tot.repWords, tot.words)}'i)  [hedef: 0]`);
console.log(`Olasılık kipi içeren cümle: ${pct(tot.hedgeSents, tot.sents)}  [hedef: davranış cümlelerinin çoğu; genel oran ≥ %45]`);
console.log(`"X. evin konularını X. evin alanına taşır" kısırdöngüsü: ${tot.taut}  [hedef: 0]`);
console.log(`Haritada tam 3 "ana tema": ${tot.mainOk}/${N} · özet "üç ana tema" ile açılıyor: ${tot.themes}/${N}  [hedef: hepsi]`);
console.log(`Yasak sözcükler: ${JSON.stringify(tot.banned)}  [hedef: {}]`);
console.log('En sık tekrar eden cümleler:');
Object.entries(repSamples).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([s, c]) => console.log(`  ${c}× ${s.slice(0, 120)}`));
