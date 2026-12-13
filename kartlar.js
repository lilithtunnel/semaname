/* Kartlar: doğum günü kartları (Randall ve Campbell, “Sacred Symbols of the Ancients”) sisteminin hesabı ve genel metinleri.
   Doğum kartı: değer = 55 − (2 × ay + gün); 1–13 Kupa, 14–26 Sinek, 27–39 Karo, 40–52 Maça; 0 (31 Aralık) Joker.
   Dünyevi Dizilim: 7 gezegen satırı (Merkür…Neptün) ve Taç satırı; Doğal Dizilim: As’tan 10 Maça’ya sıralı, Taç J, Q, K Maça. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.Kartlar = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const RANK_TR = ['As', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Vale', 'Kız', 'Papaz'];
  const SUITS = ['H', 'C', 'D', 'S'];
  const SUIT = {
    H: { ad: 'Kupa', sym: '♥', red: true, el: 'Ateş', mevsim: 'İlkbahar', ister: 'sevgi', yas: 'çocukluk ve ilk bağlar', gez: 'Venüs ve Neptün', anahtar: 'duygu, ilişki, yaratıcılık',
      t: 'Kupa duygunun ve bağın takımıdır: sevgi, yakın ilişkiler, aile, sanat ve güzellik arayışı. Olumlu yanı sıcaklık ve cömertliktir; gölgesi çıkarcı ya da kendine düşkün bir yakınlık arayışına dönebilir.' },
    C: { ad: 'Sinek', sym: '♣', red: false, el: 'Hava', mevsim: 'Yaz', ister: 'bilgi', yas: 'öğrenme yılları', gez: 'Merkür ve Mars', anahtar: 'zihin, iletişim, öğrenme',
      t: 'Sinek zihnin takımıdır: öğrenme, iletişim, soru sorma ve haberleşme. Olumlu yanı parlak, bilgili ve güvenilir bir zihindir; gölgesi saldırgan ya da kurnaz bir zekâya kayabilir.' },
    D: { ad: 'Karo', sym: '♦', red: true, el: 'Su', mevsim: 'Sonbahar', ister: 'değer', yas: 'üretme ve kazanma yılları', gez: 'Jüpiter', anahtar: 'değer, emek, bolluk',
      t: 'Karo değerin takımıdır: para, emek, üretim ve neyi değerli bulduğun. Olumlu yanı cömertlik ve bolluğu paylaşmaktır; gölgesi her şeyi çıkara bağlamak ve elde tutmaktır.' },
    S: { ad: 'Maça', sym: '♠', red: false, el: 'Toprak', mevsim: 'Kış', ister: 'bilgelik', yas: 'olgunluk ve içe dönüş', gez: 'Satürn ve Uranüs', anahtar: 'emek, disiplin, bilgelik',
      t: 'Maça emeğin ve bilgeliğin takımıdır: çalışma, disiplin, sınanma ve derinleşme. Olumlu yanı kendini yetiştiren, sabırlı bir çalışkanlıktır; gölgesi rutine saplanmak ya da sertleşmektir.' }
  };
  const NUM = {
    A: ['Ben ve başlangıç', 'bireysellik, öncülük', 'benmerkezcilik, tek başına kalma'],
    '2': ['İkilik ve işbirliği', 'işbirliği, dostluk', 'soğukluk, kuşkuculuk'],
    '3': ['Neşe ve seçim', 'iyimserlik, sosyallik', 'kararsızlık, endişe'],
    '4': ['Yapı ve sonuç', 'örgütleme, öz disiplin, hizmet', 'ihmal, kısıtlılık, yarım bırakma'],
    '5': ['Değişim ve hareket', 'çok yönlülük, uyum, yolculuk', 'huzursuzluk, dağınıklık'],
    '6': ['Uyum ve sorumluluk', 'sevgi, sorumluluk, denge', 'müdahale, eleştiri, kaygı'],
    '7': ['İçe bakış ve derinlik', 'ruhsal derinlik, zihinsel keskinlik, sessizlik', 'melankoli, mesafe'],
    '8': ['Güç ve maddi alan', 'güç, diplomasi, maddi özgürlük', 'entrika, baskı, soğuk hesap'],
    '9': ['Tamamlanma', 'insancıllık, evrensel sevgi, bilgelik', 'bencillik, duygusal dağılma'],
    '10': ['Başarı ve ilerleme', 'başarı, hırs, ilerleme', 'gösteriş, ego'],
    J: ['Fikir ve ilham', 'ilham, genç ve hareketli zihin', 'tembellik, olgunlaşmama'],
    Q: ['Alıcı güç', 'kendi gücü, sezgi, alıcılık', 'tembellik, yükü taşıma eğilimi'],
    K: ['İlke ve otorite', 'liderlik, ilke, sorumluluk', 'katılık, hükmetme']
  };
  const PLANETS = [
    { k: 'Mercury', ad: 'Merkür', gly: '☿', alan: 'zihin, iletişim, eğitim ve erken yıllar', iliski: 'zihinsel bir bağ', ay: 'Hızlı olaylar, fikir alışverişi ve öğrenme bu satırda öne çıkar.' },
    { k: 'Venus', ad: 'Venüs', gly: '♀', alan: 'sevgi, duygular, uyum, aile ve sosyal bağlar', iliski: 'duygusal, sevgi dolu bir bağ', ay: 'İlişkiler, estetik ve duygusal tutumlar bu satırda öne çıkar.' },
    { k: 'Mars', ad: 'Mars', gly: '♂', alan: 'fiziksel güç, irade, eylem ve rekabet', iliski: 'hareketlendiren, kışkırtıcı ya da rekabetçi bir bağ', ay: 'Eylem, irade ve çatışma bu satırda öne çıkar.' },
    { k: 'Jupiter', ad: 'Jüpiter', gly: '♃', alan: 'para, kazanç, prestij, değerler ve inanç', iliski: 'destekleyici, genişleten bir bağ', ay: 'Para, değerler ve etkili kişilerle ilişkiler bu satırda öne çıkar.' },
    { k: 'Saturn', ad: 'Satürn', gly: '♄', alan: 'sorumluluk, sınav, sınır ve olgunlaşma', iliski: 'sınırlayıcı ama öğretici, emek isteyen bir bağ', ay: 'Sorumluluklar, sınanma ve sonradan değer kazanan dersler bu satırda öne çıkar.' },
    { k: 'Uranus', ad: 'Uranüs', gly: '♅', alan: 'iş, gruplar, yenilik, sezgi ve mülk konuları', iliski: 'alışılmışın dışında, ilerletici ya da tanımlanması zor bir bağ', ay: 'İş ilişkileri, gruplar, yenilik ve sezgi bu satırda öne çıkar.' },
    { k: 'Neptune', ad: 'Neptün', gly: '♆', alan: 'ilham, idealizm, hayal gücü ve ileri yıllar', iliski: 'idealist, ilham veren ama bulanık olabilen bir bağ', ay: 'İlham, hayal gücü, uzaktaki şeyler ve belirsizlik bu satırda öne çıkar.' }
  ];
  // Dünyevi Dizilim: okuma sırası (satır satır, soldan sağa Merkür…Neptün), ardından Taç
  const MUND_ROWS = [
    '3H AC QC 10S 5C 3D AS', '7H 7D 5S JH 9C 9S 2H', 'KH KD 6H 4C 2D JS 8C', '6D 4S 10H 10D 8S AH AD',
    'QD 5H 3C 3S 9H 7C 5D', 'QS JC 9D 7S 2C KC JD', '4H 4D 2S 8H 6C 6S QH'
  ].map(r => r.split(' '));
  const MUND_CROWN = ['10C', '8D', 'KS'];
  const MUND = [].concat(...MUND_ROWS, MUND_CROWN);
  const cid = v => RANKS[(v - 1) % 13] + SUITS[Math.floor((v - 1) / 13)];
  const NAT = Array.from({ length: 52 }, (_, i) => cid(i + 1));
  const rank = id => id.slice(0, -1), suit = id => id.slice(-1);
  const name = id => id === 'JK' ? 'Joker' : `${SUIT[suit(id)].ad} ${RANK_TR[RANKS.indexOf(rank(id))]}`;
  const nameLong = id => { if (id === 'JK') return 'Joker'; const r = rank(id), s = SUIT[suit(id)].ad; return r === 'A' ? `${s} Ası` : r === 'J' ? `${s} Valesi` : r === 'Q' ? `${s} Kızı` : r === 'K' ? `${s} Papazı` : `${s} ${r}`; };
  function birth(m, d) { const v = 55 - (2 * m + d); return v <= 0 ? 'JK' : cid(v); }
  const SIGNS = [['Oğlak', 12, 22], ['Kova', 1, 20], ['Balık', 2, 19], ['Koç', 3, 21], ['Boğa', 4, 20], ['İkizler', 5, 21], ['Yengeç', 6, 22], ['Aslan', 7, 23], ['Başak', 8, 23], ['Terazi', 9, 23], ['Akrep', 10, 23], ['Yay', 11, 22]];
  function sign(m, d) { // Güneş burcu (yaklaşık, kitabın tablo sınırlarına yakın)
    const cut = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22]; // ayın hangi gününde sonraki burca geçilir (Oca…Ara)
    const names = ['Oğlak', 'Kova', 'Balık', 'Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak'];
    return d < cut[m - 1] ? names[m - 1] : names[m];
  }
  const idx = id => MUND.indexOf(id);
  function pos(id, spread) { // satır (0–6, 7 = Taç) ve sütun (0–6) ya da Taç sırası
    const arr = spread === 'nat' ? NAT : MUND, i = arr.indexOf(id);
    if (i < 0) return null;
    return i < 49 ? { i, line: Math.floor(i / 7), col: i % 7, crown: false } : { i, line: 7, col: i - 49 + 2, crown: true, ci: i - 49 };
  }
  function seq(id) { const i = idx(id); return i < 0 ? [] : Array.from({ length: 7 }, (_, k) => MUND[(i + 1 + k) % 52]); }
  function displaced(id) { const i = idx(id); return i < 0 ? null : NAT[i]; }
  function relation(a, b) { // a’nın dizisinde b kaçıncı gezegen kartı
    const sa = seq(a), sb = seq(b);
    return { same: a === b, ab: sa.indexOf(b), ba: sb.indexOf(a) };
  }
  // doğum kartı ile ilgili tarih listesi
  function datesOf(id) {
    const out = [];
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) { const t = new Date(2024, m - 1, d); if (t.getMonth() !== m - 1) continue; if (birth(m, d) === id) out.push([m, d]); }
    return out;
  }
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const REL_TXT = [
    'zihinsel bir bağ: fikir alışverişi, haberleşme ve ortak merak öne çıkar.',
    'duygusal bir bağ: sevgi, uyum ve yakınlık ya da bunların eksikliği öne çıkar.',
    'hareketlendiren bir bağ: itme, kışkırtma, rekabet ve birlikte harekete geçme öne çıkar.',
    'destekleyici bir bağ: genişleme, yardım ve karşılıklı fayda öne çıkar.',
    'sınırlayıcı ama öğretici bir bağ: sorumluluk, ağırlık ve zamanla anlaşılan dersler öne çıkar.',
    'alışılmışın dışında bir bağ: yenilik, ani gelişmeler ya da tanımlanması zor bir çekim öne çıkar.',
    'idealist bir bağ: ilham ve hayal öne çıkar; belirsizlik ve yanlış anlaşılma da eşlik edebilir.'
  ];
  const API = { RANKS, RANK_TR, SUITS, SUIT, NUM, PLANETS, MUND, MUND_ROWS, MUND_CROWN, NAT, cid, rank, suit, name, nameLong, birth, sign, pos, seq, displaced, relation, datesOf, AYLAR, REL_TXT, TXT: null };
  return API;
});
