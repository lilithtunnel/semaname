/* Numeroloji: saf hesap ve metinler. Girdi doğum tarihi (YYYY-MM-DD), tam ad ve harf sistemi (pisagor | kaldani).
 * Türkçe harfler Latin karşılığına çevrilir (Ç→C, Ğ→G, İ/ı→I, Ö→O, Ş→S, Ü→U).
 * Usta sayılar 11, 22, 33 indirgenmeden tutulur; karmik borç sayıları 13, 14, 16, 19 indirgeme zincirinde aranır.
 * Metinler “eğilim, hüküm değil” çerçevesinde yazılır (YORUM-BIBLE.md). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Numeroloji = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MASTER = [11, 22, 33], KARMIC = [13, 14, 16, 19];
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const PYTH = {}; for (let i = 0; i < 26; i++) PYTH[A[i]] = (i % 9) + 1;
  const CHAL = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7 };
  const TR = { 'İ': 'I', 'ı': 'I', 'Ç': 'C', 'ç': 'C', 'Ğ': 'G', 'ğ': 'G', 'Ö': 'O', 'ö': 'O', 'Ş': 'S', 'ş': 'S', 'Ü': 'U', 'ü': 'U', 'Â': 'A', 'â': 'A', 'Î': 'I', 'î': 'I', 'Û': 'U', 'û': 'U' };

  const digitSum = n => String(Math.abs(n)).split('').reduce((a, c) => a + (+c), 0);
  /* İndirgeme: zinciri döndürür. master = true ise 11/22/33'te durur. */
  function red(n, master) {
    const chain = [n];
    while (n > 9 && !(master && MASTER.includes(n))) { n = digitSum(n); chain.push(n); }
    const k = chain.slice(0, -1).find(x => KARMIC.includes(x)) || null;
    return { v: n, chain, karmic: k };
  }
  const single = n => red(n, false).v;

  function clean(s) {
    return String(s == null ? '' : s).replace(/[İıÇçĞğÖöŞşÜüÂâÎîÛû]/g, c => TR[c]).toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
  }
  /* Y: komşuları sesli değilse sesli sayılır (Lynn), aksi hâlde ünsüz (Yılmaz, Seyhan). */
  function isVowel(w, i) {
    const c = w[i], V = 'AEIOU';
    if (V.includes(c)) return true;
    if (c !== 'Y') return false;
    const p = w[i - 1], n = w[i + 1];
    return (!p || !V.includes(p)) && (!n || !V.includes(n));
  }
  function nameNums(name, sys) {
    const map = sys === 'kaldani' ? CHAL : PYTH, words = clean(name);
    let tot = 0, vow = 0, con = 0; const cnt = Array(10).fill(0), letters = [];
    for (const w of words) for (let i = 0; i < w.length; i++) {
      const v = map[w[i]], vo = isVowel(w, i);
      tot += v; if (vo) vow += v; else con += v; cnt[v]++; letters.push({ c: w[i], v, vowel: vo });
    }
    return { words, tot, vow, con, cnt, letters };
  }

  const LINES = [
    { id: 'planlama', ad: 'Planlama', d: [1, 2, 3], pres: 'İşleri önceden kurgular, hazırlığı atlamazsın; planın varken rahatsın.', miss: 'Doğaçlama güçlü olabilir; ama hazırlık sonradan yük olarak dönebilir.' },
    { id: 'irade', ad: 'İrade', d: [4, 5, 6], pres: 'Başladığın işi sürdürmek için sağlam bir irade; ısrarcılık armağanın olabilir, inatlaşmak gölgesi.', miss: 'Başlamak kolay, sürdürmek zor olabilir; ortama ve ruh hâline göre yön değiştirme eğilimi.' },
    { id: 'hareket', ad: 'Hareketlilik', d: [7, 8, 9], pres: 'Düşünceyi eyleme çevirme isteği güçlü; çalışkanlık armağan, durmayı bilmemek gölge olabilir.', miss: 'Fikirden eyleme geçmek yorucu olabilir; küçük, somut adımlar yardımcı olur.' },
    { id: 'zihin', ad: 'Zihin', d: [3, 6, 9], pres: 'Hafıza, zihinsel netlik ve kavrayış güçlü; düşünceye güvenme eğilimi.', miss: 'Zihin hızlı değil, ama derin olabilir; ayrıntıyı yazıya dökmek yardımcı olur.' },
    { id: 'duyar', ad: 'Duyarlılık', d: [2, 5, 8], pres: 'Duygusal duyarlılık yüksek; başkalarının hâlini kolay sezme eğilimi, aşırı yüklenme gölgesi.', miss: 'Duyguları dile getirmek zor olabilir; duyguyu önce bedende fark etmek yardımcı olur.' },
    { id: 'pratik', ad: 'Pratiklik', d: [1, 4, 7], pres: 'Elle tutulur işlerde becerikli; maddi ve bedensel dünyada rahat.', miss: 'Gündelik işler ve para konuları ilgi çekmeyebilir; düzenli rutinler dayanak olur.' },
    { id: 'karar', ad: 'Kararlılık', d: [1, 5, 9], pres: 'Hedefe kilitlenme ve zorluklarda dönmeme eğilimi; kararlılık armağan, katılık gölge.', miss: 'Hedeften sapmak ya da vazgeçmek kolay olabilir; sözü kendine vermek ve yazıya dökmek yardımcı olur.' },
    { id: 'manevi', ad: 'Maneviyat', d: [3, 5, 7], pres: 'Anlam arayışı ve sezgi güçlü; görünmeyen olana açıklık.', miss: 'Maneviyat gündelik hayatta arka planda olabilir; somut olan daha çok ilgi çeker.' }
  ];
  const PLANES = { zihin: 'Zihin', duyar: 'Duygu', pratik: 'Beden' };

  const CORE = {
    1: ['Öncü', 'başlatma, bağımsızlık ve kendi iradesini kullanma'],
    2: ['Ortak', 'uyum, iş birliği ve duyarlılık'],
    3: ['İfade eden', 'yaratıcılık, söz ve neşe'],
    4: ['Kurucu', 'düzen, emek ve sağlam zemin'],
    5: ['Gezgin', 'değişim, merak ve özgürlük'],
    6: ['Bakım veren', 'sorumluluk, aile ve uyum'],
    7: ['Arayışçı', 'araştırma, içe dönüş ve analiz'],
    8: ['Güç sahibi', 'kaynak, yönetim ve sonuç'],
    9: ['Tamamlayıcı', 'şefkat, bırakma ve geniş bakış'],
    11: ['Aydınlatıcı (usta sayı)', 'sezgi ve ilham'],
    22: ['Usta kurucu (usta sayı)', 'büyük ölçekli, kalıcı kurma'],
    33: ['Usta öğretmen (usta sayı)', 'şefkatle öğretme ve destek']
  };
  const LP = {
    1: 'Yol, kendi yolunu açmaya ve ilk adımı atmaya iten bir yol olarak okunur. Bağımsızlık ve inisiyatif armağan; gölgesi tek başına kalmak ve başkasının katkısını küçümsemek olabilir.',
    2: 'Yol ilişki ve uyumdan geçer: dinleme, arabuluculuk ve sabırlı iş birliği öne çıkar. Gölgesi, kendi ihtiyacını geri plana atıp onay beklemek olabilir.',
    3: 'Yol ifade ve yaratıcılıkla açılır: söz, yazı, sahne ya da neşe taşıyan her biçim. Gölgesi, dağınıklık ve hevesin derinleşmeden bitmesi olabilir.',
    4: 'Yol emekle ve düzenle ilerler: sağlam zemin kurmak, güvenilir olmak, adım adım inşa etmek. Gölgesi, katılaşma ve değişime direnç olabilir.',
    5: 'Yol değişim ve deneyimle ilerler: hareket, merak ve özgürlük ihtiyacı belirgin. Gölgesi, bağlanmakta zorlanma ve aşırılığa kayma olabilir.',
    6: 'Yol bakım ve sorumluluktan geçer: aile, ev, topluluk ve güzellik. Gölgesi, herkesi taşımaya çalışıp kendini unutmak ve kontrol etmek olabilir.',
    7: 'Yol araştırma ve içe dönüşten geçer: analiz, inanç ve yalnızlıkta derinleşme. Gölgesi, mesafe, şüphe ve insanlardan çekilmek olabilir.',
    8: 'Yol kaynak, yapı ve sonuç üretmekle ilgilidir: yönetim, para, otorite ve emeğin karşılığı. Gölgesi, kontrol etmek ve başarıyı değerle karıştırmak olabilir.',
    9: 'Yol geniş bakış ve vermekle ilgilidir: şefkat, bırakma, insanlığa hizmet. Gölgesi, tamamlanmamış şeyleri bırakamamak ve kendini feda etmek olabilir.',
    11: 'Usta sayı 11, 2’nin yüksek hâli sayılır. Yol sezgi, ilham ve başkalarına ışık tutmakla ilgili görünür; gölgesi gerginlik ve aşırı duyarlılıktır. Çoğu insan bu yolu önce 2 gibi yaşar, sezgisel yanı zamanla açılır.',
    22: 'Usta sayı 22, 4’ün yüksek hâli sayılır. Büyük ölçekli ve kalıcı bir şey kurma potansiyeli taşır; gölgesi yükün ağırlığı altında bunalmak ya da hiçbir şeye başlayamamaktır. Çoğu zaman 4 gibi yaşanır.',
    33: 'Usta sayı 33, 6’nın yüksek hâli sayılır. Bakım ve öğretme alanında şefkatle öncülük etme potansiyeli; gölgesi herkesin yükünü taşımaya çalışmaktır. Seyrek görülür ve çoğu zaman 6 gibi yaşanır.'
  };
  const EXP = {
    1: 'Adından çıkan beceri liderlik ve başlatıcılık; işi kendi yöntemiyle yapmak istersin.',
    2: 'Adından çıkan beceri iş birliği, diplomasi ve ayrıntıya duyarlılık.',
    3: 'Adından çıkan beceri anlatım, yaratıcılık ve insanlarla kolay bağ kurma.',
    4: 'Adından çıkan beceri planlama, düzen ve işi bitirme.',
    5: 'Adından çıkan beceri uyum sağlama, iletişim ve çeşitlilik içinde çalışma.',
    6: 'Adından çıkan beceri bakım, sorumluluk ve estetik duyu; başkalarına destek olduğunda iyi çalışırsın.',
    7: 'Adından çıkan beceri analiz, araştırma ve bağımsız düşünme.',
    8: 'Adından çıkan beceri yönetim, organizasyon ve kaynakları kullanma.',
    9: 'Adından çıkan beceri geniş bakış, öğretme ve insanlığa dönük işlerde yetkinlik.',
    11: 'Adından çıkan beceri sezgi ve ilham verme; 2’nin iş birliği yanıyla birlikte okunur.',
    22: 'Adından çıkan beceri büyük ölçekli planları gerçekleştirme; 4’ün pratikliğiyle birlikte okunur.',
    33: 'Adından çıkan beceri şefkatle öğretme ve destek olma; 6’nın sorumluluk yanıyla birlikte okunur.'
  };
  const SOUL = {
    1: 'İçten istediğin şey bağımsızlık ve kendi kararını verebilmek.',
    2: 'İçten istediğin şey yakınlık, uyum ve birlikte olmak.',
    3: 'İçten istediğin şey kendini ifade etmek ve yaratmak.',
    4: 'İçten istediğin şey güvenli bir zemin ve düzenli bir hayat.',
    5: 'İçten istediğin şey özgürlük, hareket ve yeni deneyimler.',
    6: 'İçten istediğin şey sevdiklerine bakmak ve uyumlu bir yuva kurmak.',
    7: 'İçten istediğin şey anlamak, yalnız kalıp düşünmek ve derinleşmek.',
    8: 'İçten istediğin şey başarı, saygı ve emeğinin karşılığını görmek.',
    9: 'İçten istediğin şey katkıda bulunmak ve daha büyük bir şeyin parçası olmak.',
    11: 'İçten istediğin şey ilham almak ve başkalarına ilham vermek; gerginliğe yatkın bir duyarlılıkla gelir.',
    22: 'İçten istediğin şey kalıcı ve büyük bir şey kurmak; yükü tek başına almak gölge olabilir.',
    33: 'İçten istediğin şey şefkatle başkalarına destek olmak; kendi ihtiyacını unutmak gölge olabilir.'
  };
  const PERS = {
    1: 'Dışarıdan kararlı, bağımsız ve girişken görünürsün.',
    2: 'Dışarıdan nazik, yumuşak ve uyumlu görünürsün.',
    3: 'Dışarıdan canlı, konuşkan ve sıcak görünürsün.',
    4: 'Dışarıdan düzenli, ciddi ve güvenilir görünürsün.',
    5: 'Dışarıdan hareketli, meraklı ve çekici görünürsün.',
    6: 'Dışarıdan ilgili, sıcak ve güven veren görünürsün.',
    7: 'Dışarıdan sakin, mesafeli ve biraz gizemli görünürsün.',
    8: 'Dışarıdan güçlü, otoriter ve işine odaklı görünürsün.',
    9: 'Dışarıdan şefkatli, geniş bakışlı ve cömert görünürsün.',
    11: 'Dışarıdan duyarlı, ilham verici ve biraz farklı görünürsün.',
    22: 'Dışarıdan hırslı, ciddi ve büyük işlere uygun görünürsün.',
    33: 'Dışarıdan sıcak, koruyucu ve öğretici görünürsün.'
  };
  const BDAY = {
    1: 'Doğuştan gelen kolay beceri: başlatmak ve kendi başına karar vermek.',
    2: 'Doğuştan gelen kolay beceri: dinlemek, uyum kurmak ve arabuluculuk.',
    3: 'Doğuştan gelen kolay beceri: anlatmak, eğlendirmek ve yaratmak.',
    4: 'Doğuştan gelen kolay beceri: düzen kurmak ve işi sağlam yapmak.',
    5: 'Doğuştan gelen kolay beceri: değişime uyum sağlamak ve iletişim.',
    6: 'Doğuştan gelen kolay beceri: bakım vermek ve ortamı uyumlu kılmak.',
    7: 'Doğuştan gelen kolay beceri: analiz, araştırma ve derin düşünme.',
    8: 'Doğuştan gelen kolay beceri: organize etmek ve sonuç almak.',
    9: 'Doğuştan gelen kolay beceri: geniş bakmak ve vermek.',
    11: 'Doğuştan gelen kolay beceri: sezgi ve ilham; çoğu zaman 2 gibi yaşanır.',
    22: 'Doğuştan gelen kolay beceri: büyük planı somutlaştırmak; çoğu zaman 4 gibi yaşanır.',
    33: 'Doğuştan gelen kolay beceri: şefkatle öğretmek; çoğu zaman 6 gibi yaşanır.'
  };
  const MAT = {
    1: 'Olgunluk çağında bağımsız kararlar ve kendi yolunu çizme öne çıkabilir.', 2: 'Olgunluk çağında ilişkiler, ortaklık ve huzur öne çıkabilir.',
    3: 'Olgunluk çağında yaratıcılık ve ifade öne çıkabilir.', 4: 'Olgunluk çağında düzen, güvence ve sağlam zemin öne çıkabilir.',
    5: 'Olgunluk çağında özgürlük ve yeni deneyimler öne çıkabilir.', 6: 'Olgunluk çağında aile, topluluk ve bakım öne çıkabilir.',
    7: 'Olgunluk çağında içe dönüş, araştırma ve anlam arayışı öne çıkabilir.', 8: 'Olgunluk çağında kaynak, otorite ve sonuç öne çıkabilir.',
    9: 'Olgunluk çağında vermek, tamamlamak ve geniş bakmak öne çıkabilir.', 11: 'Olgunluk çağında sezgi ve ilham öne çıkabilir.',
    22: 'Olgunluk çağında kalıcı bir yapı kurma öne çıkabilir.', 33: 'Olgunluk çağında öğretme ve şefkatle destek öne çıkabilir.'
  };
  const YEAR = {
    1: 'Yeni bir döngünün başlangıcı: tohum atma, karar verme ve inisiyatif zamanı.',
    2: 'Sabır, ilişki ve iş birliği yılı; tohumlar yeşerirken dinlemek ve beklemek gerekebilir.',
    3: 'İfade, yaratıcılık ve sosyal hayatın canlandığı yıl; gücü dağıtmamak önemli olabilir.',
    4: 'Emek, düzen ve temel atma yılı; yapı kurmak ve ayrıntıyla uğraşmak öne çıkar.',
    5: 'Değişim, hareket ve beklenmedik açılımlar yılı; esnek kalmak işe yarayabilir.',
    6: 'Ev, aile, ilişkiler ve sorumluluk yılı; bakım vermek ve almak öne çıkar.',
    7: 'İçe dönüş, araştırma ve dinlenme yılı; hızı düşürüp derinleşmek yararlı olabilir.',
    8: 'Sonuç, kaynak ve güç yılı; emeğin karşılığını görmek, para ve iş konularında karar almak öne çıkar.',
    9: 'Tamamlama ve bırakma yılı; eskiyen şeyleri kapatıp yeni döngüye hazırlanmak gerekebilir.'
  };
  const MONTH = { 1: 'başlatmak için uygun', 2: 'iş birliği ve sabır', 3: 'ifade ve sosyal hayat', 4: 'iş ve düzen', 5: 'değişim ve hareket', 6: 'ev ve ilişkiler', 7: 'dinlenme ve düşünme', 8: 'iş ve para', 9: 'kapatma ve bırakma' };
  const PIN = {
    1: 'Bağımsızlık ve kendi yolunu çizme dönemi.', 2: 'İlişki, ortaklık ve diplomasi dönemi.', 3: 'Yaratıcılık ve ifade dönemi.',
    4: 'Emek, düzen ve kalıcı zemin kurma dönemi.', 5: 'Değişim, seyahat ve özgürleşme dönemi.', 6: 'Aile, sorumluluk ve bakım dönemi.',
    7: 'Araştırma, içe dönüş ve uzmanlaşma dönemi.', 8: 'Kaynak, yönetim ve sonuç alma dönemi.', 9: 'Tamamlama, hizmet ve geniş bakış dönemi.'
  };
  const CHALL = {
    0: 'Belirgin tek bir zorluk yok; seçimler açık ama yön vermek sana kalır.', 1: 'Kendi sesine güvenmek ve bağımsız karar vermek.',
    2: 'Aşırı duyarlılıkla başa çıkmak ve sınır koymak.', 3: 'Dağınıklığı ve kendini ifade etmekteki çekingenliği aşmak.',
    4: 'Katılık ile tembellik arasındaki dengeyi bulmak.', 5: 'Özgürlük ile sorumluluk dengesini kurmak, aşırılığı yönetmek.',
    6: 'Mükemmeliyetçilik ve başkalarının yükünü almak.', 7: 'Şüphe, yalnızlık ve güven arasındaki dengeyi bulmak.',
    8: 'Para, güç ve kontrolle sağlıklı bir ilişki kurmak.'
  };
  const KARMIC_T = {
    13: ['13/4', 'Emeği atlama ya da kolay yola kaçma eğiliminin geri dönüşü olarak okunur; sabırlı ve düzenli çalışma ana ders olabilir.'],
    14: ['14/5', 'Özgürlüğün aşırılığa kaymasının geri dönüşü olarak okunur; ölçü ve bağlılık ana ders olabilir.'],
    16: ['16/7', 'Benliğin sarsılıp yeniden kurulduğu bir ders olarak okunur; alçakgönüllülük ve ani değişimlerle barışmak ana ders olabilir.'],
    19: ['19/1', 'Başkalarının yardımını reddetme ya da gücü tek başına tutma eğiliminin geri dönüşü olarak okunur; yardım istemek ve paylaşmak ana ders olabilir.']
  };
  const MISS = {
    1: 'Kendi iradeni ve bağımsızlığını ortaya koymak', 2: 'Sabır, uyum ve ilişkide duyarlılık', 3: 'Kendini ifade etmek ve yaratıcılık',
    4: 'Düzen, disiplin ve sağlam zemin', 5: 'Değişime uyum ve özgürlük–sorumluluk dengesi', 6: 'Sorumluluk almak ve bakım vermek',
    7: 'İçe dönüş, güven ve derinleşme', 8: 'Para, güç ve sonuç alma becerisi', 9: 'Bırakmak, vermek ve geniş bakmak'
  };

  function ageOn(by, bm, bd, now) {
    let a = now.getFullYear() - by;
    if (now.getMonth() + 1 < bm || (now.getMonth() + 1 === bm && now.getDate() < bd)) a--;
    return a;
  }

  /* date: 'YYYY-MM-DD'; name: tam ad; sys: 'pisagor' | 'kaldani'; now: Date */
  function compute(date, name, sys, now) {
    const m0 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ''));
    if (!m0) return null;
    const y = +m0[1], m = +m0[2], d = +m0[3];
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    now = now || new Date();
    sys = sys === 'kaldani' ? 'kaldani' : 'pisagor';
    const lpTot = red(m, true).v + red(d, true).v + red(y, true).v;
    const lp = red(lpTot, true), bday = red(d, true);
    const nn = nameNums(name, sys), has = nn.words.length > 0;
    const exp = has ? red(nn.tot, true) : null, soul = has && nn.vow ? red(nn.vow, true) : null, pers = has && nn.con ? red(nn.con, true) : null;
    const mat = exp ? red(lp.v + exp.v, true) : null;
    // kişisel döngüler
    const cy = now.getFullYear(), cm = now.getMonth() + 1, cd = now.getDate();
    const pyOf = yr => red(single(d) + single(m) + single(yr), false).v;
    const py = pyOf(cy), pm = red(py + cm, false).v, pd = red(pm + cd, false).v;
    const years = [0, 1, 2, 3].map(i => ({ y: cy + i, n: pyOf(cy + i) }));
    const uni = red(single(cd) + single(cm) + single(cy), false).v;
    // zirveler ve meydan okumalar
    const m1 = single(m), d1 = single(d), y1 = single(y);
    const P1 = red(m1 + d1, true).v, P2 = red(d1 + y1, true).v, P3 = red(P1 + P2, true).v, P4 = red(m1 + y1, true).v;
    const lp1 = single(lp.v), end1 = 36 - lp1;
    const pin = [[P1, 0, end1], [P2, end1 + 1, end1 + 9], [P3, end1 + 10, end1 + 18], [P4, end1 + 19, null]].map(([n, a, b]) => ({ n, from: a, to: b, yFrom: y + a, yTo: b == null ? null : y + b }));
    const C1 = Math.abs(m1 - d1), C2 = Math.abs(d1 - y1), C3 = Math.abs(C1 - C2), C4 = Math.abs(m1 - y1);
    const chal = [C1, C2, C3, C4].map((n, i) => ({ n, from: pin[i].from, to: pin[i].to }));
    const age = ageOn(y, m, d, now);
    const curIdx = pin.findIndex(p => age >= p.from && (p.to == null || age <= p.to));
    // pisagor karesi (doğum tarihi rakamları)
    const dig = String(d).padStart(2, '0') + String(m).padStart(2, '0') + String(y);
    const grid = Array(10).fill(0); for (const c of dig) grid[+c]++;
    const lines = LINES.map(L => { const c = L.d.map(x => grid[x]); return { id: L.id, ad: L.ad, d: L.d, state: c.every(x => x > 0) ? 'var' : c.every(x => x === 0) ? 'yok' : 'kısmi' }; });
    // ad: eksik sayılar ve tutku
    let missing = [], passion = [];
    if (has) {
      for (let k = 1; k <= 9; k++) if (!nn.cnt[k]) missing.push(k);
      const mx = Math.max(...nn.cnt.slice(1)); if (mx > 0) for (let k = 1; k <= 9; k++) if (nn.cnt[k] === mx) passion.push(k);
    }
    // karmik borçlar
    const kar = [];
    const addK = (lab, r) => { if (r && r.karmic) kar.push({ lab, n: r.karmic }); };
    addK('Yaşam yolu', lp); addK('Doğum günü', bday); addK('İfade', exp); addK('Ruh dürtüsü', soul); addK('Kişilik', pers);
    return { y, m, d, sys, name, has, lp, bday, exp, soul, pers, mat, py, pm, pd, years, uni, pin, chal, age, curIdx, grid, lines, missing, passion, kar, nn };
  }

  return { compute, red, clean, nameNums, PYTH, CHAL, LINES, PLANES, CORE, LP, EXP, SOUL, PERS, BDAY, MAT, YEAR, MONTH, PIN, CHALL, KARMIC_T, MISS, MASTER };
});
