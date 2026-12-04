/* Açı evresi ve yaklaşan/ayrılan doğrulaması (YORUM-BIBLE 2.8).
   Kullanım: node tools/aci-sinama.js   (astronomy-engine gerekir: NODE_PATH ile gösterin)
   1) Bible'daki üç doğrulama örneği, 2) motorun `applying` bayrağının göreli hız kuralıyla tutarlılığı (rastgele haritalar). */
const C = require('../engine.js'), Y = require('../yorum.js');
let bad = 0;
const ok = (name, cond, info) => { if (!cond) bad++; console.log((cond ? 'ok   ' : 'HATA ') + name + (info ? ' · ' + info : '')); };
const EXACT = { conj: 0, sext: 60, sq: 90, tri: 120, opp: 180, qx: 150 };
// Bağımsız hesap: aradaki ayrım tam açıya doğru azalıyorsa yaklaşan.
function relApplying(sep, asp, vSlow, vFast) {
  const e = EXACT[asp], targets = e === 0 ? [0, 360] : e === 180 ? [180] : [e, 360 - e];
  let best = null;
  for (const t of targets) { const d = t - sep; if (best === null || Math.abs(d) < Math.abs(best)) best = d; }
  return best * (vFast - vSlow) > 0;
}
const mk = pts => ({ pts });
// 1. Güneş–Jüpiter (Jüpiter geri): ayrım 147°51', kuinkunks, artan, yaklaşan, derece 148 (Aslan 28)
{
  const n = mk({ Jupiter: { lon: 100, retro: true, speed: -0.1 }, Sun: { lon: 100 + 147 + 51 / 60, retro: false, speed: 1 } });
  const a = { a: 'Sun', b: 'Jupiter', asp: 'qx', dev: 2 + 9 / 60, applying: null };
  const ph = Y.aspectPhase(n, a);
  ok('Güneş–Jüpiter yavaş = Jüpiter', ph.slow === 'Jupiter');
  ok('Güneş–Jüpiter artan evre', ph.waxing === true, ph.sep.toFixed(2) + '°');
  ok('Güneş–Jüpiter yaklaşan', relApplying(ph.sep, 'qx', -0.1, 1) === true);
  ok('Güneş–Jüpiter derece sırası 148 (Aslan 28)', Math.floor(ph.sep) + 1 === 148);
}
// 2. Güneş–Merkür (Merkür geri): ayrım 358°24', kavuşum, azalan, ayrılan, derece 359 (Balık 29)
{
  const n = mk({ Sun: { lon: 100, retro: false, speed: 1 }, Mercury: { lon: 100 + 358 + 24 / 60, retro: true, speed: -0.8 } });
  const a = { a: 'Sun', b: 'Mercury', asp: 'conj', dev: 1.6, applying: null };
  const ph = Y.aspectPhase(n, a);
  ok('Güneş–Merkür yavaş = Güneş', ph.slow === 'Sun');
  ok('Güneş–Merkür azalan evre', ph.waxing === false, ph.sep.toFixed(2) + '°');
  ok('Güneş–Merkür ayrılan', relApplying(ph.sep, 'conj', 1, -0.8) === false);
  ok('Güneş–Merkür derece sırası 359 (Balık 29)', Math.floor(ph.sep) + 1 === 359);
}
// 3. Ay–Satürn (bible örneği): 269°30', kare, azalan, yaklaşan; Yayılan Ay evresinin sonu
{
  const n = mk({ Saturn: { lon: 313.5, retro: false, speed: 0.03 }, Moon: { lon: 313.5 + 269.5, retro: false, speed: 13 } });
  const a = { a: 'Moon', b: 'Saturn', asp: 'sq', dev: 0.5, applying: null };
  const ph = Y.aspectPhase(n, a);
  ok('Ay–Satürn azalan evre', ph.waxing === false, ph.sep.toFixed(2) + '°');
  ok('Ay–Satürn yaklaşan', relApplying(ph.sep, 'sq', 0.03, 13) === true);
  ok('Ay–Satürn sekiz evre: Yayılan Ay', ph.p8 === 5);
}
// 4. Motorun applying bayrağı ile göreli hız kuralı (rastgele 60 harita)
{
  let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let tot = 0, diff = 0, samples = [];
  for (let i = 0; i < 60; i++) {
    const n = C.chart({ ut: (rnd() - 0.5) * 36525 * 1.6, lat: (rnd() - 0.5) * 110, lon: (rnd() - 0.5) * 360, hsys: 'P' });
    for (const a of n.aspects) {
      if (a.applying == null) continue;
      const ph = Y.aspectPhase(n, a); if (!ph) continue;
      tot++;
      const r = relApplying(ph.sep, a.asp, n.pts[ph.slow].speed, n.pts[ph.fast].speed);
      if (r !== a.applying) { diff++; if (samples.length < 4) samples.push(`${a.a}-${a.b} ${a.asp} ${a.dev.toFixed(2)}°`); }
    }
  }
  ok(`motor applying = göreli hız kuralı (${tot} açı)`, diff === 0, diff ? diff + ' fark: ' + samples.join(', ') : '');
}
console.log(bad ? `\n${bad} sınama başarısız` : '\nhepsi geçti');
process.exit(bad ? 1 : 0);
