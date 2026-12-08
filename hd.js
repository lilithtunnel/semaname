/* Human Design: hesap, bodygraph çizimi ve yorum metinleri.
 * Hesap saf astronomidir (kapı = 5,625° dilim, çizgi = 0,9375°; Tasarım anı = Güneş’in 88° geride olduğu an).
 * Yorumun kendisi bir sembol sistemidir; metinler “sistem şöyle der” çerçevesinde, eğilim diliyle yazılır.
 * Konu dışı değil ama motoru değiştirmez: engine.js yalnız okunur. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HD = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Çark 2°00′ Kova’dan (302°) başlar; kapı sırası saat yönünde (boylam artışı yönünde).
  const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
  const START = 302, GATE_W = 360 / 64, LINE_W = GATE_W / 6;

  const CENTERS = {
    head: { n: 'Baş', gates: [64, 61, 63], motor: false },
    ajna: { n: 'Ajna', gates: [47, 24, 4, 17, 43, 11], motor: false },
    throat: { n: 'Boğaz', gates: [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], motor: false },
    g: { n: 'G', gates: [1, 13, 25, 46, 2, 15, 10, 7], motor: false },
    heart: { n: 'Yürek', gates: [21, 40, 26, 51], motor: true },
    spleen: { n: 'Dalak', gates: [48, 57, 44, 50, 32, 28, 18], motor: false },
    solar: { n: 'Duygusal merkez', gates: [36, 22, 37, 6, 49, 55, 30], motor: true },
    sacral: { n: 'Sakral', gates: [5, 14, 29, 59, 9, 3, 42, 27, 34], motor: true },
    root: { n: 'Kök', gates: [53, 60, 52, 19, 39, 41, 58, 38, 54], motor: true }
  };
  const CENTER_OF = {};
  for (const k in CENTERS) for (const g of CENTERS[k].gates) CENTER_OF[g] = k;

  // 36 kanal: [kapı, kapı]
  const CHANNELS = [
    [64, 47], [61, 24], [63, 4], [17, 62], [43, 23], [11, 56], [16, 48], [20, 57], [20, 10], [20, 34], [31, 7], [8, 1], [33, 13], [35, 36], [12, 22], [45, 21],
    [25, 51], [10, 34], [10, 57], [15, 5], [2, 14], [46, 29], [26, 44], [40, 37], [50, 27], [57, 34], [32, 54], [28, 38], [18, 58], [59, 6], [42, 53], [3, 60], [9, 52], [19, 49], [39, 55], [41, 30]
  ];

  const BODIES = ['Sun', 'Earth', 'NorthNode', 'SouthNode', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const BODY_TR = { Sun: 'Güneş', Earth: 'Dünya', NorthNode: 'Kuzey Düğüm', SouthNode: 'Güney Düğüm', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter', Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton' };

  const norm = x => ((x % 360) + 360) % 360;
  function gateOf(lon) {
    const x = norm(lon - START), i = Math.min(63, Math.floor(x / GATE_W)), r = x - i * GATE_W;
    return { gate: WHEEL[i], line: Math.min(6, Math.floor(r / LINE_W) + 1), lon: norm(lon) };
  }

  /* Tasarım anı: Güneş boylamı doğumdakinden tam 88° küçük olan an (≈ 88–89 gün önce). */
  function designUt(C, ut) {
    const target = norm(C.bodyLon('Sun', ut) - 88);
    let u = ut - 88 / 0.9856;
    for (let i = 0; i < 12; i++) {
      const e = C.sdiff(C.bodyLon('Sun', u), target);
      u -= e / 0.9856;
      if (Math.abs(e) < 1e-7) break;
    }
    return u;
  }
  function lonsAt(C, ut) {
    const sun = C.bodyLon('Sun', ut), node = C.bodyLon('TrueNode', ut), o = {};
    for (const b of BODIES) {
      if (b === 'Sun') o[b] = sun;
      else if (b === 'Earth') o[b] = norm(sun + 180);
      else if (b === 'NorthNode') o[b] = node;
      else if (b === 'SouthNode') o[b] = norm(node + 180);
      else o[b] = C.bodyLon(b, ut);
    }
    return o;
  }

  /* C: engine.js; ut: doğum anı (UT, motorun birimi). */
  function compute(C, ut) {
    const dUt = designUt(C, ut);
    const P = lonsAt(C, ut), D = lonsAt(C, dUt);
    const pers = {}, des = {};
    for (const b of BODIES) { pers[b] = gateOf(P[b]); des[b] = gateOf(D[b]); }
    const pg = new Set(), dg = new Set();
    for (const b of BODIES) { pg.add(pers[b].gate); dg.add(des[b].gate); }
    const active = new Set([...pg, ...dg]);
    const channels = CHANNELS.map(([a, b]) => ({ a, b, on: active.has(a) && active.has(b), ca: CENTER_OF[a], cb: CENTER_OF[b] }));
    const defined = channels.filter(c => c.on);
    const defC = new Set(); for (const c of defined) { defC.add(c.ca); defC.add(c.cb); }
    // bağlı bileşenler (tanımlı merkezler arası tanımlı kanallarla)
    const comp = {}; let nComp = 0;
    for (const k of defC) {
      if (comp[k] != null) continue;
      const st = [k]; comp[k] = nComp;
      while (st.length) { const x = st.pop(); for (const c of defined) { const y = c.ca === x ? c.cb : c.cb === x ? c.ca : null; if (y && comp[y] == null) { comp[y] = nComp; st.push(y); } } }
      nComp++;
    }
    const has = k => defC.has(k);
    const throatMotor = has('throat') && ['heart', 'solar', 'sacral', 'root'].some(m => has(m) && comp[m] === comp.throat);
    let type;
    if (!defC.size) type = 'reflector';
    else if (has('sacral')) type = throatMotor ? 'mg' : 'generator';
    else type = throatMotor ? 'manifestor' : 'projector';
    const conn = (a, b) => has(a) && has(b) && comp[a] === comp[b];
    let auth;
    if (type === 'reflector') auth = 'lunar';
    else if (has('solar')) auth = 'emotional';
    else if (has('sacral')) auth = 'sacral';
    else if (has('spleen')) auth = 'splenic';
    else if (has('heart')) auth = 'ego';
    else if (has('g') && conn('g', 'throat')) auth = 'self';
    else auth = 'mental';
    const prof = [pers.Sun.line, des.Sun.line];
    const defn = nComp === 0 ? 'yok' : ['tek', 'iki', 'uc', 'dort', 'dort'][Math.min(nComp, 5) - 1];
    const cross = [pers.Sun.gate, pers.Earth.gate, des.Sun.gate, des.Earth.gate];
    return { ut, designUt: dUt, pers, des, pg: [...pg], dg: [...dg], channels, defined, defCenters: [...defC], comp, nComp, type, auth, prof, defn, cross };
  }

  // ------------------------------------------------------------------ metinler
  const TYPE = {
    generator: { n: 'Generator', tr: 'Üretici', pct: '%37', strat: 'Önce tepki ver, sonra harekete geç', notself: 'Hayal kırıklığı', sig: 'Doyum',
      txt: 'Sakral merkezin tanımlı ve Boğaz bu merkezle motor yoluyla bağlı değil. Sistem bu yapıyı, uğraşının içinde olduğu sürece verimli çalışan bir beden gibi okur: iş kendini sana sunduğunda “evet” demek kolaylaşır, kendi başına bir şey başlatmak zorlaşabilir. Sorulan bir şeye bedenin verdiği ilk karşılık (içten gelen bir “hı-hı” ya da çekilme), zihnin sıraladığı gerekçelerden daha güvenilir sayılır.',
      q: 'Bu hafta bir işe önce “yapmalıyım” diye mi, yoksa içinden bir karşılık geldiği için mi giriştin? İkisinin sonunda nasıl hissettin?' },
    mg: { n: 'Manifesting Generator', tr: 'Başlatan Üretici', pct: '%33', strat: 'Önce tepki ver, haber ver, sonra harekete geç', notself: 'Hayal kırıklığı ve sabırsızlık', sig: 'Doyum',
      txt: 'Sakral merkezin tanımlı ve Boğaz, motor merkezlerden biriyle bağlı. Sistem bunu Generator’ın hızlandırılmış hali gibi okur: aynı anda birkaç işe girişme, adımları atlayıp kestirmeden gitme, sonra yarım kalanı bırakıp başka yöne dönme eğilimi. Bu sapmalar bir kusur olarak değil, çalışma biçiminin parçası olarak anlatılır; ana kural yine önce karşılık vermek, ardından harekete geçmeden çevrendekilere ne yapacağını söylemektir.',
      q: 'Son bir ayda kaç işe başladın, kaçını bitirdin? Bıraktıklarında ortak bir sebep var mı, yoksa her biri ayrı mı?' },
    manifestor: { n: 'Manifestor', tr: 'Başlatıcı', pct: '%9', strat: 'Harekete geçmeden önce etkilenecek kişilere haber ver', notself: 'Öfke', sig: 'Barış',
      txt: 'Sakral merkezin açık, ama Boğaz bir motor merkeze (Yürek, Duygusal merkez ya da Kök) bağlı. Sistem bu yapıyı kendi başına bir şey başlatabilen, karşılık beklemek zorunda olmayan biri olarak okur. Çevrenin tepkisi çoğu zaman bu insanların başlattıklarının bir sonucudur; bu yüzden karardan önce kısa bir haber vermek, sürtünmeyi azaltan en basit adım sayılır. Haber verilmediğinde direnç, öfke olarak geri dönebilir.',
      q: 'Son zamanlarda kimseye haber vermeden giriştiğin bir şey oldu mu? Çevrenin tepkisi, önceden söyleseydin farklı olur muydu?' },
    projector: { n: 'Projector', tr: 'Yönlendirici', pct: '%20', strat: 'Tanınmayı ve davet edilmeyi bekle', notself: 'Acı', sig: 'Başarı',
      txt: 'Sakral merkezin açık ve Boğaz bir motor merkezle doğrudan bağlı değil. Sistem bu yapıyı, işi kendisi yürütmekten çok başkalarının gidişini görüp yönlendirmeye yatkın biri olarak okur. Önemli konularda (iş, ilişki, taşınma) kendiliğinden öneri sunmak yerine davet ya da tanınma beklemek tavsiye edilir. Sakral gücün sürekli olmadığı için dinlenme ihtiyacının ortalamadan fazla olabileceği, bunu zayıflık saymamak gerektiği vurgulanır.',
      q: 'Yardımını istenmeden sunduğun bir durum hatırlıyor musun? Karşı taraf nasıl karşıladı; istenerek sunduğun bir durumla fark var mıydı?' },
    reflector: { n: 'Reflector', tr: 'Yansıtıcı', pct: '%1', strat: 'Büyük kararlar için bir ay döngüsü (yaklaşık 28 gün) bekle', notself: 'Hayal kırıklığı', sig: 'Şaşkınlık',
      txt: 'Dokuz merkezin hiçbiri tanımlı değil: hiçbir kanalın iki ucu da (doğum ve Tasarım anlarının toplamında) dolu değil. Sistem bu yapıyı çevresini ve ortamı bir ayna gibi yansıtan, ruh hali ortama göre sık değişen biri olarak okur. Ortam seçimi bu yüzden başlıca konu sayılır; büyük kararı bir Ay döngüsü boyunca farklı günlerde ve yerlerde tartmak önerilir. Bu çok seyrek bir yapıdır; hesabı doğum saatinin doğruluğuna özellikle duyarlıdır.',
      q: 'Büyük bir karar öncesi fikrin günler içinde değişti mi? Hangi ortamlarda ve hangi insanların yanında bu değişim belirginleşiyor?' }
  };

  const AUTH = {
    emotional: { n: 'Duygusal otorite', t: 'Karar duygusal dalganın yükselip alçalmasına bağlanır: aynı konuya farklı günlerde baktığında hissin ne yöne gittiğine bakarsın. Sistem, ilk hevesle verilen evetin ya da ilk huzursuzlukla verilen hayırın nihai karar olmadığını söyler; netlik dalgalanmanın yatıştığı yerde aranır.' },
    sacral: { n: 'Sakral otorite', t: 'Karar bedenin anlık karşılığına bağlanır: bir soru sorulduğunda içten gelen çekim ya da çekilme, düşünmeden önce. Sistem bu karşılığı zihnin gerekçelendirmesinden ayırır; bu yüzden evet/hayır soruları tek tek sorulduğunda daha net sonuç verir.' },
    splenic: { n: 'Dalak otoritesi', t: 'Karar, o anda bir kez ve sessizce gelen sezgisel bir bilgiye bağlanır: ses çıkarmaz, tekrarlanmaz. Sistem bu bilginin korkuyla ilgili olduğunu, bedenin “şimdi” dediği an için konuştuğunu ve sonradan zihinle sulandırılmaya yatkın olduğunu söyler.' },
    ego: { n: 'Yürek (Ego) otoritesi', t: 'Karar, gerçekten istediğin ve karşılığını ödemeye hazır olduğun şeyden çıkar. Sistem burada “yapmalıyım” ile “istiyorum” arasındaki farka bakar; söylediğin söze ve verdiğin taahhüde sadık kalma konusunun bu yapıda öne çıktığını anlatır.' },
    self: { n: 'Kendini yansıtan otorite (G)', t: 'Karar, konuyu sesli olarak güvendiğin biriyle konuşurken kendi sözünü duymandan çıkar. Sistem, bu yapıda seçimin içte değil dilde belirginleştiğini; doğru olanın, söylerken kendini nasıl duyduğunla anlaşıldığını söyler.' },
    mental: { n: 'Zihinsel (çevresel) otorite', t: 'Hiçbir bedensel merkez karar vermiyor; sistem karar için doğru insanlarla ve doğru ortamda konuşmayı önerir. Sonuç zihinden çıkmaz; kendi sesini farklı mekânlarda ve karşılıklı konuşmalarda dinleyerek netleşir.' },
    lunar: { n: 'Ay otoritesi', t: 'Kararlar için yaklaşık 28 gün beklenir; bu süre boyunca farklı günlerde ve ortamlarda aynı konuya dönülür. Sistem, Ay’ın on iki kapıdan geçişinin her gün farklı bir tanımlı yapı sunduğunu, kararın bu döngünün sonunda oturduğunu söyler.' }
  };

  const LINE = { 1: 'Araştırmacı', 2: 'Münzevi', 3: 'Deneyci', 4: 'Fırsatçı', 5: 'Genelleyici', 6: 'Rol model' };
  const LINE_T = {
    1: 'sağlam bir zemin kurmak için önce bilgi toplar, temelden emin olmadan rahat edemez',
    2: 'doğal yeteneğini kendi akışında gösterir, çağrılınca ortaya çıkar ve yalnız kalma payına ihtiyaç duyar',
    3: 'denemeyle öğrenir; “işe yaramayan” denemeler onun için hata değil, bilgidir',
    4: 'ağını ve yakın çevresini aracılık eder; fırsatlar çoğu zaman tanıdıklardan gelir',
    5: 'başkalarının çözüm beklentisini çeker; pratik işe yarayan genellemeler yapar, beklenti yükü ağır olabilir',
    6: 'hayatı üç evrede yaşar (deneme, geri çekilme, örnek olma) ve yaşla birlikte dengeli bir bakışa ulaşır'
  };
  function profileText(p) {
    const [a, b] = p;
    return `${a}/${b} profili: ${LINE[a]} (bilinçli taraf) ve ${LINE[b]} (bilinçdışı taraf). Birinci çizgi ${LINE_T[a]}; ikinci çizgi ${LINE_T[b]}.`;
  }

  const DEFN = {
    yok: ['Tanım yok', 'Tanımlı merkez yok.'],
    tek: ['Tek parça', 'Tanımlı merkezlerin hepsi birbirine bağlı; sistem bunu içsel olarak kendine yeten, bilgiyi tek yerde işleyen bir yapı gibi okur.'],
    iki: ['İki parça', 'Tanımlı merkezler iki ayrı gruba ayrılıyor; sistem bu iki grubu birleştirebilecek insanlara ve ortamlara çekilme eğilimini anlatır.'],
    uc: ['Üç parça', 'Tanımlı merkezler üç ayrı grupta; sistem bunu farklı konularda farklı insanlara ihtiyaç duyma ve çok yönlü bir bakış olarak okur.'],
    dort: ['Dört parça', 'Tanımlı merkezler dört ayrı grupta; sistem bunu seyrek bir yapı olarak, ortam ve tempo konusunda seçici olma ihtiyacıyla bağdaştırır.']
  };

  const CENT_T = {
    head: ['İlham ve “cevaplamak istediğim sorular” alanı', 'başkalarının merak ve baskısını fazla yüklenebilir'],
    ajna: ['Düşünce biçimi: kavramsallaştırma ve netlik', 'kesinlik görüntüsü verme baskısı hissedilebilir'],
    throat: ['İletişim ve eyleme dönüştürme', 'dikkat çekmek için konuşma ya da çabalama eğilimi olabilir'],
    g: ['Kimlik, yön ve sevgi', 'yön ve kimlik arayışı ortama göre kayabilir'],
    heart: ['İrade, değer görme ve taahhüt', 'değerini kanıtlama ihtiyacı sık hissedilebilir'],
    spleen: ['Sezgi, sağlık ve güvenlik duygusu', 'zararlı olandan ayrılmakta zorlanma eğilimi olabilir'],
    solar: ['Duygular ve duygusal dalga', 'çevrenin duygularını kendi duygusu sanma eğilimi olabilir'],
    sacral: ['Yaşam gücü ve çalışma kapasitesi', 'ne zaman yeteri kadar olduğunu ayırt etmek zorlaşabilir'],
    root: ['Baskı ve adrenalin', 'baskıdan bir an önce kurtulmak için acele etme eğilimi olabilir']
  };

  const NOTE = 'Gezegen konumları astronomik olarak hesaplanır (kapı 5,625°, çizgi 0,9375°); Tasarım anı, Güneş’in doğumdakinden 88° geride olduğu andır. Human Design bir sembol sistemidir; bilimsel bir sınama dayanağı yoktur. Metinler tanım ve gözlem sorusu olarak okunmalıdır.';

  // ------------------------------------------------------------------ bodygraph (SVG)
  // Merkez yerleşimi (viewBox 320×470) ve çizim biçimi
  const LAY = {
    head: { x: 160, y: 28, s: 'tri-up' },
    ajna: { x: 160, y: 96, s: 'tri-down' },
    throat: { x: 160, y: 168, s: 'sq' },
    g: { x: 160, y: 262, s: 'dia' },
    heart: { x: 226, y: 262, s: 'tri-small' },
    spleen: { x: 58, y: 346, s: 'tri-left' },
    solar: { x: 262, y: 346, s: 'tri-right' },
    sacral: { x: 160, y: 352, s: 'sq' },
    root: { x: 160, y: 432, s: 'sq' }
  };
  const R = 26;
  function shape(k, fill, cls) {
    const { x, y, s } = LAY[k];
    let d;
    if (s === 'sq') d = `M${x - R} ${y - R * 0.8}h${2 * R}v${R * 1.6}h${-2 * R}z`;
    else if (s === 'dia') d = `M${x} ${y - R}L${x + R} ${y}L${x} ${y + R}L${x - R} ${y}z`;
    else if (s === 'tri-up') d = `M${x} ${y - R * 0.9}L${x + R} ${y + R * 0.7}H${x - R}z`;
    else if (s === 'tri-down') d = `M${x - R} ${y - R * 0.7}H${x + R}L${x} ${y + R * 0.9}z`;
    else if (s === 'tri-small') d = `M${x - 17} ${y + 15}L${x + 17} ${y - 3}L${x - 3} ${y - 17}z`;
    else if (s === 'tri-left') d = `M${x - R} ${y}L${x + R * 0.7} ${y - R}V${y + R}z`;
    else d = `M${x + R} ${y}L${x - R * 0.7} ${y - R}V${y + R}z`;
    return `<path class="hd-c ${cls}" d="${d}"/>`;
  }
  // Kapılar, kanalın iki ucunda nokta olarak gösterilir; aynı çift arasındaki kanallar yan yana dizilir.
  // data-hd: üzerine gelince açılan açıklama için (center:… | ch:a-b | gate:n)
  function bodygraph(h) {
    const defC = new Set(h.defCenters), pset = new Set(h.pg), dset = new Set(h.dg);
    const pairs = {};
    for (const c of CHANNELS) { const key = [CENTER_OF[c[0]], CENTER_OF[c[1]]].sort().join('|'); (pairs[key] = pairs[key] || []).push(c); }
    const on = new Set(h.defined.map(c => c.a + '-' + c.b));
    let ch = '', dots = '', dotsOn = '';
    for (const key in pairs) {
      const list = pairs[key], [k1, k2] = key.split('|'), A = LAY[k1], B = LAY[k2];
      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, gap = 14;
      const dd = len > 110 ? 40 : len * 0.34;
      list.forEach((c, i) => {
        const o = (i - (list.length - 1) / 2) * gap;
        const first = CENTER_OF[c[0]] === k1 ? c[0] : c[1], second = first === c[0] ? c[1] : c[0];
        const px = A.x + nx * o, py = A.y + ny * o, qx = B.x + nx * o, qy = B.y + ny * o, mx = (px + qx) / 2, my = (py + qy) / 2;
        const isOn = on.has(c[0] + '-' + c[1]), id = c[0] + '-' + c[1];
        const half = (g, x1, y1, x2, y2) => {
          const p = pset.has(g), d = dset.has(g);
          const cls = p && d ? 'hd-b' : p ? 'hd-p' : d ? 'hd-d' : 'hd-o';
          return `<line class="hd-ch ${cls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        };
        ch += `<g class="hd-chg${isOn ? ' on' : ''}" data-hd="ch:${id}">${half(first, px, py, mx, my)}${half(second, mx, my, qx, qy)}<line class="hd-hit" x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${qx.toFixed(1)}" y2="${qy.toFixed(1)}"/></g>`;
        const dot = (g, x, y) => {
          const p = pset.has(g), d = dset.has(g);
          if (!p && !d) return `<g class="hd-gt off" data-hd="gate:${g}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/><circle class="hd-hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/></g>`;
          const cls = p && d ? 'b' : p ? 'p' : 'd';
          return `<g class="hd-gt ${cls}" data-hd="gate:${g}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.2"/><text x="${x.toFixed(1)}" y="${(y + 2.2).toFixed(1)}" text-anchor="middle">${g}</text></g>`;
        };
        for (const d of [dot(first, px + ux * dd, py + uy * dd), dot(second, qx - ux * dd, qy - uy * dd)]) { if (d.includes('hd-gt off')) dots += d; else dotsOn += d; }
      });
    }
    let cs = '';
    for (const k in LAY) cs += `<g data-hd="center:${k}" tabindex="0" role="button" aria-label="${CENTERS[k].n} merkezi, ${defC.has(k) ? 'tanımlı' : 'açık'}">${shape(k, '', defC.has(k) ? 'def c-' + k : 'open')}</g>`;
    let lb = '';
    for (const k in LAY) lb += `<text class="hd-lb${defC.has(k) ? ' def' : ''}" x="${LAY[k].x}" y="${LAY[k].y + 4}" text-anchor="middle">${CENTERS[k].n === 'Duygusal merkez' ? 'Duygu' : CENTERS[k].n}</text>`;
    return `<svg class="hd-svg" viewBox="0 0 320 470" role="group" aria-label="Human Design bodygraph: ${h.defCenters.length} tanımlı merkez, ${h.defined.length} tanımlı kanal">${ch}${cs}${lb}${dots}${dotsOn}</svg>`;
  }

  return { WHEEL, CENTERS, CENTER_OF, CHANNELS, BODIES, BODY_TR, gateOf, designUt, compute, TYPE, AUTH, LINE, profileText, DEFN, CENT_T, NOTE, bodygraph };
});
