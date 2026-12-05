/* Semaname — Kademe 1 · İç cephen (0+8+1 sisteminin ilk kademesi).
 * Dokuz persona haritası dokuz "iç yan" olarak okunur (duygusal, düşünen, seven, atılgan, inanan, sorumlu, bağımsız, hayalci, derin).
 * Her yan için üç rol: yanın kendisi (ana işlev), dışarı çıkışı (persona Yükselen'i), iç zemini (persona Ay'ı).
 * Her rolde doğum haritasındaki 12 noktayla 3° içindeki en sıkı temas seçilir; metin Ortak Anlam Bankası'ndan (kademe-banka.js) gelir.
 * Okur katmanında gezegen, burç ve ev adı geçmez; adlar yalnızca "Gerekçeyi göster" katmanındadır (Yorum Yasası).
 * Hesap engine.js'te (personaCharts, personaNatalAspects); bu dosya yalnızca seçim ve metin kurar. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./kademe-banka.js'));
  else root.Kademe = factory(root.SEM_BANKA);
})(this, function (B) {
  'use strict';
  const ORD = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'ASC', 'MC'];
  const IDX = {}; ORD.forEach((k, i) => { IDX[k] = i; });
  const GN = { Sun: 'Güneş', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter', Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton', ASC: 'Yükselen', MC: 'MC' };
  const YAN = { Moon: 'duygusal', Mercury: 'düşünen', Venus: 'seven', Mars: 'atılgan', Jupiter: 'inanan', Saturn: 'sorumlu', Uranus: 'bağımsız', Neptune: 'hayalci', Pluto: 'derin' };
  const ROLES = [{ id: 'ana', ad: 'kendisi' }, { id: 'dis', ad: 'dışarı çıkışı' }, { id: 'ic', ad: 'iç zemini' }];
  const ASP_AD = { conj: 'kavuşum', sq: 'kare', opp: 'karşıt' };
  const cap = s => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
  const low = s => s.toLocaleLowerCase('tr-TR');
  const pk = (a, b) => IDX[a] < IDX[b] ? a + '+' + b : b + '+' + a;
  const fm = x => x.toFixed(1).replace('.', ',');
  const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const head2 = t => low(t).split(/\s+/).slice(0, 2).join(' ');
  const dstr = (deg) => { const d = Math.floor(deg), m = Math.floor((deg - d) * 60); return d + '°' + String(m).padStart(2, '0') + '’'; };
  const SIGNS = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];

  // Bir rolün noktası ve okur adı. Ay yanında ana ve iç zemin aynı noktadır: iç zemin atlanır.
  function roleKey(role, persona) { return role === 'ana' ? persona : role === 'dis' ? 'ASC' : 'Moon'; }

  function lead(role, persona, a, b, touch) {
    const yan = YAN[persona];
    const A = (role === 'ana' && a === 'Moon') ? 'hissettiğin şey' : B.fn[a].name;
    const Bn = B.fn[b].name;
    const first = B.touch[touch].phrase.split(';')[0].trim();
    const pre = role === 'ana' ? 'İçindeki ' + yan + ' yan öne çıktığında' : role === 'dis' ? cap(yan) + ' yanın dışarı çıkarken' : cap(yan) + ' yanın içeride dururken';
    return `${pre} ${A} ile ${Bn} ${first}`;
  }

  // Bir rol için aday temaslar (3° içinde, bankada karşılığı olan noktalar), en sıkıdan gevşeğe.
  function candidates(list, a) {
    return list.filter(x => x.a === a && IDX[x.b] != null && IDX[a] != null && B.pairs[pk(a, x.b)]).sort((p, q) => p.dev - q.dev);
  }

  /* build(C, N, lat, lon, hsys, noTime) → { cards: [html], empty: [{yan, rol}], noTime }
   * cards: her biri kart okuyucunun bir birimi olan <p> dizgesi (data-tone: sayaç yanındaki etiket, data-ask: sonraki kart önizlemesi). */
  function build(C, N, lat, lon, hsys, noTime) {
    const charts = C.personaCharts(N, lat, lon, hsys);
    const used = new Set(), heads = new Set(), cards = [], empty = [];
    // Alan ve üslup cümlesi: aynı haritada aynı cümle iki kez geçmez (Yorum Yasası, "bir bilgi, bir yer").
    // İlk kullanımda tam cümle; alan ya da üslup daha önce geçtiyse kısa bağla, ikisi de geçtiyse kullanım sırasına göre başka kalıpla.
    const seenA = new Set(), seenS = new Set(), combo = {};
    function alanStil(alan, stil) {
      if (!stil) return '';
      const ck = alan + '|' + stil, n = combo[ck] = (combo[ck] || 0) + 1;
      const aS = alan && seenA.has(alan), sS = seenS.has(stil);
      if (alan) seenA.add(alan); seenS.add(stil);
      if (!alan) { return n === 1 ? (sS ? `Tarz yine ${stil} olabilir.` : `Bu daha çok ${stil} bir tarzda kendini gösteriyor olabilir.`) : n === 2 ? `Burada da ${stil} bir tarz öne çıkıyor olabilir.` : ''; }
      if (n > 1) return ['', `Yine ${alan} konularında ve ${stil} bir tarzda öne çıkıyor olabilir.`, `Burada da ${alan} ile ${stil} tarz birlikte duruyor olabilir.`, `Aynı iki şey bir kez daha karşına çıkıyor olabilir: ${alan} ve ${stil} tarz.`][n - 1] || '';
      if (!aS && !sS) return `Bu daha çok ${alan} konularında ve ${stil} bir tarzda kendini gösteriyor olabilir.`;
      if (aS && !sS) return `Konu yine ${alan}; bu kez ${stil} bir tarzda kendini gösteriyor olabilir.`;
      if (!aS && sS) return `Bu kez ${alan} konularında öne çıkıyor; tarz yine ${stil} olabilir.`;
      return `Yine ${alan} konularında ve ${stil} bir tarzda öne çıkıyor olabilir.`;
    }
    const days = x => Math.round(x.days);
    const dateOf = ut => { try { return new Date(C.dateFromUt(ut)).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };

    // giriş kartı
    const names = Object.values(YAN);
    cards.push(`<p data-dk="ic-giris" data-tone="İç cephen" data-ask="Dokuz yandan hangisi seni en çok tarif ediyor?"><b>İçinde dokuz yan konuşuyor olabilir.</b> Duygusal, düşünen, seven, atılgan, inanan, sorumlu, bağımsız, hayalci ve derin yanların her biri, hayatında farklı anlarda öne çıkıyor olabilir. Her yan için üç kart var: yanın kendisi, dışarı nasıl çıktığı ve altındaki iç zemin. <b>Gözlem sorusu.</b> Dokuz yandan hangisi seni en çok tarif ediyor, hangisini en az tanıyorsun? ` +
      `<button type="button" class="stz-btn" aria-expanded="false">Gerekçeyi göster</button><span class="stz-why" hidden>Her yan, doğumdan sonra Güneş’in ilgili gezegenin doğum konumuna ilk kez geldiği anın haritasıdır (persona haritası). O haritadaki üç nokta, yanın kendisi, Yükselen’i ve Ay’ı, doğum haritandaki on iki noktayla 3° içinde kavuşum, kare ya da karşıt yaptığında kart olur. Her rolde en sıkı temas seçilir; aynı çift ve aynı başlık açılışı bir daha kullanılmaz.${noTime ? ' Doğum saatini bilmediğin için Yükselen, MC ve evler hesaba katılmadı; dışarı çıkış kartları üretilmedi.' : ''}</span></p>`);

    for (const c of charts) {
      const persona = c.persona; if (!YAN[persona]) continue;
      const all = C.personaNatalAspects(N, c, 3, noTime);
      for (const R of ROLES) {
        const a = roleKey(R.id, persona);
        if (R.id === 'ic' && persona === 'Moon') continue; // ana ile aynı nokta
        if (noTime && (a === 'ASC')) continue;             // saat yok: Yükselen rolü üretilmez
        const cand = candidates(all, a);
        // seçim: kullanılmamış çift ve başlık açılışı; yoksa yalnız çift kuralı gevşemez (tekrar yok)
        let pick = cand.find(x => !used.has(pk(a, x.b)) && !heads.has(head2(B.pairs[pk(a, x.b)].t)));
        if (!pick) pick = cand.find(x => !used.has(pk(a, x.b)));
        if (!pick) { empty.push({ yan: YAN[persona], rol: R.ad }); continue; }
        const key = pk(a, pick.b), P = B.pairs[key];
        used.add(key); heads.add(head2(P.t));
        const i = P.r.indexOf(';'), tail = i >= 0 ? P.r.slice(i + 1).trim() : '';
        const s1 = lead(R.id, persona, a, pick.b, pick.asp) + (tail ? '; ' + tail : '.');
        const pt = c.pts[a];
        const alan = (!noTime && pt && pt.natalHouse && B.area[pt.natalHouse]) ? low(B.area[pt.natalHouse].text) : '';
        const stil = pt && B.style[pt.sign + 1] ? B.style[pt.sign + 1].word : '';
        const s3 = alanStil(alan, stil);
        const others = cand.filter(x => x !== pick).slice(0, 4).map(x => `${GN[a]} ↔ ${GN[x.b]} (${ASP_AD[x.asp]}, ${fm(x.dev)}°)`);
        const why = `<b>${cap(YAN[persona])} yan, ${GN[persona]} personası.</b> Doğumdan ${days(c)} gün sonra (${dateOf(c.ut)}) Güneş doğum haritandaki ${GN[persona]} konumuna ilk kez geldi. <b>Temas.</b> Persona ${GN[a]} ↔ doğum ${GN[pick.b]}, ${ASP_AD[pick.asp]}, ${fm(pick.dev)}° orb. ${B.touch[pick.asp].phrase.split(';').slice(1).join(';').trim() ? 'Yorumda: ' + B.touch[pick.asp].phrase.split(';').slice(1).join(';').trim() + '. ' : ''}` +
          `<b>Konum.</b> Persona ${GN[a]}: ${SIGNS[pt.sign]} ${dstr(pt.deg)}${noTime ? '' : ', doğum haritanda ' + pt.natalHouse + '. evde'}. ` +
          (others.length ? `<b>Aynı rolde 3° içindeki öteki temaslar.</b> ${others.join('; ')}.` : '<b>Aynı rolde başka temas yok.</b>');
        cards.push(`<p data-dk="ic-${persona}-${R.id}" data-tone="${attr(cap(YAN[persona]) + ' yanın · ' + R.ad)}" data-ask="${attr(P.q)}"><b>${P.t}.</b> ${s1} ${P.s}${s3 ? ' ' + s3 : ''} <b>Gözlem sorusu.</b> ${P.q} ` +
          `<button type="button" class="stz-btn" aria-expanded="false">Gerekçeyi göster</button><span class="stz-why" hidden>${why}</span></p>`);
      }
    }
    if (empty.length) {
      const list = empty.map(e => `${e.yan} yanın ${e.rol}`).join(', ');
      cards.push(`<p data-dk="ic-bos" data-tone="Boş kalanlar"><b>Bazı yönlerde tek başına duran bir temas yok.</b> ${empty.length} rolde üç derece içinde başka bir noktayla iç içe, sürtüşen ya da karşı karşıya duran bir şey bulunmadı. Bu, o yanın sessiz olduğu anlamına gelmez; yalnızca haritanda ayrı bir kart gerektirecek kadar belirgin bir bağı yok. ` +
        `<button type="button" class="stz-btn" aria-expanded="false">Gerekçeyi göster</button><span class="stz-why" hidden><b>Kart çıkmayan roller.</b> ${list}.</span></p>`);
    }
    return { cards, empty, noTime: !!noTime };
  }

  return { build, YAN, ORD };
});
