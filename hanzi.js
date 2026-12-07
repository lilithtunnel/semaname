/* Hanzi radikalleri: 8×8 tahta (64 radikal), çizimler ve testler.
 * Konu dışı bir köşe; hesap motoruna ve yorumlara dokunmaz. İlerleme yalnız bu tarayıcıda (localStorage). */
(function () {
  'use strict';
  const FILES = 'abcdefgh';
  // [karakter, pinyin, anlam, [örnek1, py, anlam], [örnek2, py, anlam], çizim, {v: yan biçimi olduğu radikal, alt: başka biçim}]
  const R = [
    ['人', 'rén', 'insan', ['从', 'cóng', '-den, -dan'], ['众', 'zhòng', 'kalabalık'], '<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M12 11l-5 3M12 11l5 3M12 15l-3 6M12 15l3 6"/>'],
    ['大', 'dà', 'büyük', ['天', 'tiān', 'gök'], ['太', 'tài', 'çok, aşırı'], '<circle cx="12" cy="4.5" r="2.5"/><path d="M12 7.5v9M3 10.5h18M12 16.5l-5 4.5M12 16.5l5 4.5"/>'],
    ['口', 'kǒu', 'ağız', ['吃', 'chī', 'yemek'], ['叫', 'jiào', 'çağırmak, bağırmak'], '<path d="M3 12q9-8 18 0q-9 8-18 0zM3 12h18"/>'],
    ['女', 'nǚ', 'kadın', ['妈', 'mā', 'anne'], ['好', 'hǎo', 'iyi'], '<circle cx="12" cy="5" r="2.5"/><path d="M12 8l-6 12h12zM9 14h6"/>'],
    ['子', 'zǐ', 'çocuk', ['孩', 'hái', 'çocuk'], ['学', 'xué', 'öğrenmek'], '<circle cx="12" cy="8" r="4.5"/><path d="M12 12.5v4.5M6 14.5h12M12 17l-3 4M12 17l3 4"/>'],
    ['小', 'xiǎo', 'küçük', ['少', 'shǎo', 'az'], ['尖', 'jiān', 'sivri'], '<path d="M12 4v13q0 3-3 3M7 9l-3 6M17 9l3 6"/>'],
    ['山', 'shān', 'dağ', ['岛', 'dǎo', 'ada'], ['岸', 'àn', 'kıyı'], '<path d="M2 20l5-10 3 5 2-11 3 11 3-5 4 10z"/>'],
    ['川', 'chuān', 'nehir', ['州', 'zhōu', 'eyalet'], ['巡', 'xún', 'devriye gezmek'], '<path d="M6 4q-3 8 0 16M12 4q-3 8 0 16M18 4q-3 8 0 16"/>'],
    ['日', 'rì', 'güneş, gün', ['明', 'míng', 'aydınlık, parlak'], ['早', 'zǎo', 'erken'], '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'],
    ['月', 'yuè', 'ay', ['朋', 'péng', 'arkadaş'], ['期', 'qī', 'dönem'], '<path d="M16 3a9 9 0 1 0 5 13A7 7 0 0 1 16 3z"/>'],
    ['木', 'mù', 'ağaç', ['林', 'lín', 'koru'], ['树', 'shù', 'ağaç'], '<circle cx="12" cy="8" r="5.5"/><path d="M12 13.5V21M8 21h8M12 16l-3-2M12 17l3-2"/>'],
    ['火', 'huǒ', 'ateş', ['灯', 'dēng', 'lamba'], ['烧', 'shāo', 'yakmak'], '<path d="M12 3c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-8 1 2 2 2 3-4z"/>'],
    ['水', 'shuǐ', 'su', ['泉', 'quán', 'pınar'], ['永', 'yǒng', 'ebedî'], '<path d="M3 8q3-3 6 0t6 0t6 0M3 14q3-3 6 0t6 0t6 0M3 20q3-3 6 0t6 0t6 0"/>'],
    ['土', 'tǔ', 'toprak', ['地', 'dì', 'yer, zemin'], ['坐', 'zuò', 'oturmak'], '<path d="M12 4v12M7 9h10M3 20h18M5 17l14 0"/>'],
    ['金', 'jīn', 'altın, maden', ['银', 'yín', 'gümüş'], ['钱', 'qián', 'para'], '<path d="M3 19l3-9h12l3 9zM9 10l1-4h4l1 4"/>', { alt: '钅' }],
    ['石', 'shí', 'taş', ['砖', 'zhuān', 'tuğla'], ['破', 'pò', 'kırık, yırtık'], '<path d="M3 18l2-8 6-5 7 3 3 10zM9 12l3 3 3-4"/>'],
    ['田', 'tián', 'tarla', ['男', 'nán', 'erkek'], ['留', 'liú', 'kalmak'], '<rect x="4" y="4" width="16" height="16"/><path d="M12 4v16M4 12h16"/>'],
    ['目', 'mù', 'göz', ['看', 'kàn', 'bakmak'], ['睡', 'shuì', 'uyumak'], '<path d="M2 12q10-9 20 0q-10 9-20 0z"/><circle cx="12" cy="12" r="3"/>'],
    ['耳', 'ěr', 'kulak', ['取', 'qǔ', 'almak'], ['聪', 'cōng', 'zeki'], '<path d="M8 7c2-5 10-4 10 3 0 5-5 6-5 10 0 2-3 3-5 1M10 9c2-2 5 0 4 3"/>'],
    ['手', 'shǒu', 'el', ['拿', 'ná', 'tutmak'], ['拳', 'quán', 'yumruk'], '<path d="M6 21v-8h13v8zM7 13V6M10.5 13V3M14 13V4M17.5 13V7M6 17H3"/>', { alt: '扌' }],
    ['足', 'zú', 'ayak', ['跑', 'pǎo', 'koşmak'], ['路', 'lù', 'yol'], '<path d="M9 3c3-1 5 3 4 7-1 3 1 5 1 8 0 4-7 4-7 0 0-3-2-5-1-9 0-4 1-5 3-6z"/><circle cx="16.5" cy="5" r="1"/><circle cx="19" cy="9" r="1"/>'],
    ['心', 'xīn', 'kalp, yürek', ['想', 'xiǎng', 'düşünmek'], ['思', 'sī', 'düşünce'], '<path d="M12 20C2 13 4 5 9 5c2 0 3 1 3 3 0-2 1-3 3-3 5 0 7 8-3 15z"/>', { alt: '忄' }],
    ['讠', 'yán', 'söz, konuşma', ['说', 'shuō', 'söylemek'], ['请', 'qǐng', 'lütfen, rica etmek'], '<path d="M3 5h18v11H11l-5 4v-4H3zM7 9h10M7 12h6"/>', { alt: '言' }],
    ['食', 'shí', 'yemek, yiyecek', ['饭', 'fàn', 'yemek, pilav'], ['饿', 'è', 'aç'], '<path d="M3 12h18a9 9 0 0 1-18 0zM8 3q-2 3 0 6M12 3q-2 3 0 6M16 3q-2 3 0 6"/>', { alt: '饣' }],
    ['米', 'mǐ', 'pirinç', ['粉', 'fěn', 'toz, un'], ['粮', 'liáng', 'tahıl'], '<path d="M12 3v18M4 8l16 8M20 8L4 16"/>'],
    ['纟', 'sī', 'ipek, iplik', ['红', 'hóng', 'kırmızı'], ['给', 'gěi', 'vermek'], '<path d="M5 4h14M5 20h14M8 4v16M16 4v16M8 8l8 3M8 13l8 3"/>', { alt: '糸' }],
    ['竹', 'zhú', 'bambu', ['笔', 'bǐ', 'kalem'], ['笑', 'xiào', 'gülmek'], '<path d="M8 3v18M16 3v18M6 9h4M14 9h4M6 15h4M14 15h4M16 9l5-4M8 15l-5-4"/>'],
    ['艹', 'cǎo', 'ot, çimen', ['花', 'huā', 'çiçek'], ['茶', 'chá', 'çay'], '<path d="M4 20q1-8-2-12M12 20V5M20 20q-1-8 2-12M2 20h20M12 11l-4-3M12 13l4-3"/>', { alt: '艸' }],
    ['虫', 'chóng', 'böcek, kurt', ['蚊', 'wén', 'sivrisinek'], ['蛇', 'shé', 'yılan'], '<circle cx="5.5" cy="14" r="2.8"/><circle cx="12" cy="14" r="2.8"/><circle cx="18.5" cy="14" r="2.8"/><path d="M4 11.5L2 7M8 11.5l1-4"/>'],
    ['贝', 'bèi', 'deniz kabuğu, para', ['财', 'cái', 'servet'], ['货', 'huò', 'mal, ürün'], '<path d="M3 18q-1-11 9-13 10 2 9 13zM12 5v13M8 6l1 12M16 6l-1 12"/>'],
    ['车', 'chē', 'araba, araç', ['轮', 'lún', 'tekerlek'], ['转', 'zhuǎn', 'dönmek'], '<circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/><path d="M4 17V9h10v8M14 11h4l3 4v2"/>'],
    ['门', 'mén', 'kapı', ['问', 'wèn', 'sormak'], ['间', 'jiān', 'ara, oda'], '<path d="M5 21V4h14v17M12 4v17M9.5 12.5h.01M14.5 12.5h.01"/>'],
    ['雨', 'yǔ', 'yağmur', ['雪', 'xuě', 'kar'], ['雷', 'léi', 'gök gürültüsü'], '<path d="M6 13a4 4 0 0 1 1-8 5 5 0 0 1 10 1 3.5 3.5 0 0 1 0 7zM8 16l-1 4M12 16l-1 4M16 16l-1 4"/>'],
    ['马', 'mǎ', 'at', ['骑', 'qí', 'binmek'], ['驾', 'jià', 'sürmek'], '<path d="M7 21c0-6 1-10 4-14l1-4 3 3c3 1 6 4 6 8l-3 1-4-2c-2 3-1 6-1 8z"/><circle cx="14" cy="8" r=".6"/>'],
    ['鱼', 'yú', 'balık', ['鲜', 'xiān', 'taze'], ['鲸', 'jīng', 'balina'], '<path d="M2 12q6-7 13 0-7 7-13 0zM15 12l6-4v8z"/><circle cx="6.5" cy="11" r=".7"/>'],
    ['鸟', 'niǎo', 'kuş', ['鸡', 'jī', 'tavuk'], ['鸭', 'yā', 'ördek'], '<ellipse cx="11" cy="13" rx="7" ry="5"/><circle cx="17" cy="7.5" r="3"/><path d="M20 7.5l3 1-3 1M4 12l-3-3M9 18v3M13 18v3"/>'],
    ['犬', 'quǎn', 'köpek', ['狗', 'gǒu', 'köpek'], ['猫', 'māo', 'kedi'], '<path d="M5 16V8l2-3 3 2h4l3-2 2 3v8M5 11H2M9 16v5M15 16v5M5 16h14"/><circle cx="10" cy="10" r=".7"/><circle cx="14" cy="10" r=".7"/>', { alt: '犭' }],
    ['牛', 'niú', 'sığır, öküz', ['牧', 'mù', 'otlatmak'], ['物', 'wù', 'nesne'], '<path d="M3 4q1 6 5 7M21 4q-1 6-5 7M7 11h10v6q-5 5-10 0z"/><circle cx="10" cy="14" r=".7"/><circle cx="14" cy="14" r=".7"/>'],
    ['羊', 'yáng', 'koyun, keçi', ['美', 'měi', 'güzel'], ['群', 'qún', 'sürü'], '<path d="M6 9a4 4 0 1 1 3 3M18 9a4 4 0 1 0-3 3M9 12h6l-1 8h-4z"/>'],
    ['羽', 'yǔ', 'tüy, kanat', ['翅', 'chì', 'kanat'], ['翻', 'fān', 'çevirmek'], '<path d="M20 3C9 4 5 11 5 21M20 3c0 8-4 12-11 14M8 14l5-1M10 10l5-1"/>'],
    ['衣', 'yī', 'giysi', ['裤', 'kù', 'pantolon'], ['衬', 'chèn', 'astar, gömlek'], '<path d="M8 4L3 8l3 4 2-1v10h8V11l2 1 3-4-5-4c-2 2-6 2-8 0z"/>', { alt: '衤' }],
    ['刀', 'dāo', 'bıçak', ['分', 'fēn', 'bölmek'], ['切', 'qiē', 'kesmek'], '<path d="M4 18L18 4l2 2L8 20zM4 18l-1 3 3-1"/>'],
    ['力', 'lì', 'güç, kuvvet', ['功', 'gōng', 'başarı'], ['加', 'jiā', 'eklemek'], '<path d="M3 10v4M6 8v8M6 12h12M18 8v8M21 10v4"/>'],
    ['又', 'yòu', 'yine; sağ el', ['友', 'yǒu', 'dost'], ['双', 'shuāng', 'çift'], '<path d="M4 6h13q-2 9-11 14M9 12q6 0 11 8"/>'],
    ['寸', 'cùn', 'parmak boyu (ölçü)', ['对', 'duì', 'doğru, karşı'], ['寺', 'sì', 'tapınak'], '<path d="M3 9h18M13 3v15q0 3-3 3H8"/><circle cx="17" cy="14" r="1"/>'],
    ['尸', 'shī', 'beden, gövde', ['屋', 'wū', 'oda, ev'], ['层', 'céng', 'kat'], '<path d="M4 5h15v7H8q0 5-3 9M8 12h11"/>'],
    ['广', 'guǎng', 'geniş çatı, sundurma', ['店', 'diàn', 'dükkân'], ['床', 'chuáng', 'yatak'], '<path d="M12 3v3M3 7h18M6 7v14"/>'],
    ['辶', 'chuò', 'yürümek, yol almak', ['进', 'jìn', 'girmek'], ['过', 'guò', 'geçmek'], '<path d="M4 4l4 4M8 8v6q0 6 6 6h8"/>', { alt: '辵' }],
    ['彳', 'chì', 'adım atmak', ['行', 'xíng', 'gitmek'], ['往', 'wǎng', '-e doğru'], '<path d="M15 3L7 10h8L7 17M11 10v11"/>'],
    ['宀', 'mián', 'çatı', ['家', 'jiā', 'ev, aile'], ['室', 'shì', 'oda'], '<path d="M3 11l9-7 9 7M6 11v3M18 11v3"/>'],
    ['冫', 'bīng', 'buz', ['冷', 'lěng', 'soğuk'], ['冰', 'bīng', 'buz'], '<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>'],
    ['氵', 'shuǐ', 'su (yan biçim)', ['河', 'hé', 'nehir'], ['海', 'hǎi', 'deniz'], '<path d="M7 3q-3 4 0 5t0-5zM7 10q-3 4 0 5t0-5zM11 16q4-1 6-6"/>', { v: '水' }],
    ['扌', 'shǒu', 'el (yan biçim)', ['打', 'dǎ', 'vurmak'], ['找', 'zhǎo', 'aramak'], '<path d="M5 12h9M10 3v15q0 3-3 3M13 8l6-2"/>', { v: '手' }],
    ['忄', 'xīn', 'kalp (yan biçim)', ['快', 'kuài', 'hızlı, neşeli'], ['怕', 'pà', 'korkmak'], '<path d="M6 8l2 3M16 4v15M11 8l-1 11"/><circle cx="19" cy="10" r="1.5"/>', { v: '心' }],
    ['亻', 'rén', 'insan (yan biçim)', ['你', 'nǐ', 'sen'], ['们', 'men', 'çoğul eki'], '<circle cx="8" cy="5" r="2.2"/><path d="M8 7.5V21M8 12l-4 4M8 12h8M16 6v15"/>', { v: '人' }],
    ['疒', 'nè', 'hastalık', ['病', 'bìng', 'hasta, hastalık'], ['痛', 'tòng', 'ağrı'], '<path d="M3 18h18M3 12v9M21 14v7M3 14h9v4"/><circle cx="7" cy="10.5" r="1.8"/><path d="M17 4v6M14 7h6"/>'],
    ['穴', 'xué', 'mağara, çukur', ['空', 'kōng', 'boş, gök'], ['窗', 'chuāng', 'pencere'], '<path d="M3 20q1-14 9-16 8 2 9 16M7 20q0-7 5-8 5 1 5 8"/>'],
    ['示', 'shì', 'sunak; göstermek', ['神', 'shén', 'tanrı'], ['礼', 'lǐ', 'görgü, hediye'], '<path d="M4 6h16M7 11h10M12 11v10M8 20l3-3M16 20l-3-3"/>', { alt: '礻' }],
    ['弓', 'gōng', 'yay', ['张', 'zhāng', 'germek'], ['弱', 'ruò', 'zayıf'], '<path d="M6 3q14 9 0 18zM3 12h16l3-3M19 12l3 3"/>'],
    ['戈', 'gē', 'mızrak, balta', ['我', 'wǒ', 'ben'], ['战', 'zhàn', 'savaş'], '<path d="M4 21L18 7M14 3l7 0 0 7zM3 8h14"/>'],
    ['皿', 'mǐn', 'kap, tabak', ['盘', 'pán', 'tabak'], ['盖', 'gài', 'kapak, örtmek'], '<path d="M3 11h18q-1 8-9 8t-9-8zM8 22h8M7 6v5M12 4v7M17 6v5"/>'],
    ['肉', 'ròu', 'et', ['脑', 'nǎo', 'beyin'], ['脸', 'liǎn', 'yüz'], '<path d="M4 9q0-5 8-5 8 0 8 6 0 9-9 10-7 0-7-11z"/><circle cx="14" cy="11" r="2.2"/>', { alt: '月' }],
    ['页', 'yè', 'sayfa; baş', ['题', 'tí', 'konu, soru'], ['顾', 'gù', 'gözetmek'], '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 15h7"/>'],
    ['酉', 'yǒu', 'şarap kabı', ['酒', 'jiǔ', 'içki'], ['醉', 'zuì', 'sarhoş'], '<path d="M8 3h8M8 3q-4 5-4 9 0 8 8 9 8-1 8-9 0-4-4-9M8 11h8"/>']
  ].map(function (r, i) {
    const o = r[6] || {};
    const row = (i / 8) | 0, file = i % 8;
    return { i: i, ch: r[0], py: r[1], tr: r[2], ex: [r[3], r[4]], svg: r[5], v: o.v || '', alt: o.alt || '', co: FILES[file] + (8 - row), light: ((row + file) % 2) === 0 };
  });
  const SV = function (inner, cls) { return '<svg class="' + (cls || 'hz-svg') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; };

  /* ---- ilerleme ---- */
  const KEY = 'semaname-hanzi';
  let prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  const save = function () { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* özel gezinti */ } };
  const lvl = function (r) { return prog[r.ch] | 0; };

  const root = document.getElementById('hz-root');
  if (!root) return;
  const S = { sel: 0, mode: 'ince', face: 'hanzi', q: null, n: 0, score: 0, done: false };
  const MODES = [['ince', 'İncele'], ['cizim', 'Çizimden'], ['anlam', 'Anlamdan'], ['ornek', 'Örnekten'], ['karma', 'Karışık']];

  function pips(r) { const l = lvl(r); return '<span class="hz-pips" aria-hidden="true">' + [1, 2, 3].map(function (k) { return '<i' + (l >= k ? ' on' : '') + '></i>'; }).join('') + '</span>'; }

  function boardHtml() {
    let h = '<div class="hz-bwrap"><div class="hz-ranks" aria-hidden="true">' + [8, 7, 6, 5, 4, 3, 2, 1].map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div>';
    h += '<div class="hz-board" role="group" aria-label="64 radikal tahtası">';
    R.forEach(function (r) {
      h += '<button type="button" class="hz-sq ' + (r.light ? 'li' : 'da') + '" data-i="' + r.i + '" data-l="' + lvl(r) + '" aria-label="' + r.co + ' ' + r.ch + ' ' + r.py + ' ' + r.tr + '">' +
        '<span class="hz-co" aria-hidden="true">' + r.co + '</span>' +
        (S.face === 'cizim' ? SV(r.svg, 'hz-sqs') : '<span class="hz-ch">' + r.ch + '</span>') + pips(r) + '</button>';
    });
    h += '</div><div class="hz-files" aria-hidden="true">' + FILES.split('').map(function (f) { return '<span>' + f + '</span>'; }).join('') + '</div></div>';
    return h;
  }

  function detailHtml(r) {
    const base = r.v ? R.filter(function (x) { return x.ch === r.v; })[0] : null;
    let note = '';
    if (r.v) note += '<p class="hz-note">«' + r.v + '» radikalinin sözcüğün solunda kullanılan yan biçimi' + (base ? ' (' + base.co + ' karesinde).' : '.') + '</p>';
    if (r.alt) note += '<p class="hz-note">Başka biçimi: <span class="hz-c">' + r.alt + '</span></p>';
    return '<div class="hz-card"><div class="hz-top"><div class="hz-big">' + r.ch + '</div><div class="hz-draw">' + SV(r.svg, 'hz-svg') + '</div></div>' +
      '<p class="hz-py">' + r.py + ' · <span class="hz-co2">' + r.co + '</span></p><h3 class="hz-tr">' + r.tr + '</h3>' + note +
      '<ul class="hz-ex">' + r.ex.map(function (e) { return '<li><span class="hz-c">' + e[0] + '</span><span class="hz-ep">' + e[1] + '</span><span class="hz-et">' + e[2] + '</span></li>'; }).join('') + '</ul>' +
      '<p class="hz-lv">Ustalık ' + pips(r) + '</p></div>';
  }

  /* ---- test ---- */
  function pick(n, ex) {
    const pool = R.filter(function (r) { return ex(r); });
    const out = [];
    while (out.length < n && pool.length) out.push(pool.splice((Math.random() * pool.length) | 0, 1)[0]);
    return out;
  }
  function weighted() {
    const w = R.map(function (r) { return 4 - lvl(r); });
    const tot = w.reduce(function (a, b) { return a + b; }, 0);
    let x = Math.random() * tot;
    for (let i = 0; i < R.length; i++) { x -= w[i]; if (x <= 0) return R[i]; }
    return R[0];
  }
  function related(a, b) { return a.ch === b.ch || a.v === b.ch || b.v === a.ch || (a.v && a.v === b.v) || a.tr === b.tr; }
  function newQ() {
    const kind = S.mode === 'karma' ? ['cizim', 'anlam', 'ornek'][(Math.random() * 3) | 0] : S.mode;
    const r = weighted();
    const wr = pick(3, function (x) { return !related(x, r); });
    const opts = wr.concat([r]).sort(function () { return Math.random() - 0.5; });
    S.q = { kind: kind, r: r, opts: opts, ex: r.ex[(Math.random() * 2) | 0], ans: -1 };
  }
  function qHtml() {
    const q = S.q, r = q.r;
    let stem = '', lab = function (o) { return '<span class="hz-oc">' + o.ch + '</span>'; };
    if (q.kind === 'cizim') stem = '<div class="hz-qd">' + SV(r.svg, 'hz-svg') + '</div><p class="hz-qt">Bu çizim hangi radikali anlatıyor?</p>';
    else if (q.kind === 'anlam') { stem = '<div class="hz-qh">' + r.ch + '</div><p class="hz-qt">Bu radikalin anlamı nedir?</p>'; lab = function (o) { return '<span class="hz-ot">' + o.tr + '</span>'; }; }
    else stem = '<div class="hz-qh">' + q.ex[0] + '</div><p class="hz-qt"><b>' + q.ex[1] + '</b> · ' + q.ex[2] + '<br>Bu hanzinin radikali hangisi?</p>';
    const done = q.ans >= 0;
    let h = '<div class="hz-qhead"><span>Soru ' + (S.n + 1) + ' / 10</span><span>Puan ' + S.score + '</span></div>' + stem + '<div class="hz-opts ' + (q.kind === 'anlam' ? 'txt' : 'chr') + '">';
    q.opts.forEach(function (o, k) {
      const cl = done ? (o === r ? ' ok' : (k === q.ans ? ' bad' : '')) : '';
      h += '<button type="button" class="hz-opt' + cl + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '>' + lab(o) + '</button>';
    });
    h += '</div>';
    if (done) h += '<p class="hz-fb ' + (q.opts[q.ans] === r ? 'ok' : 'bad') + '"><b>' + (q.opts[q.ans] === r ? 'Doğru.' : 'Olmadı.') + '</b> <span class="hz-c">' + r.ch + '</span> ' + r.py + ' · ' + r.tr + ' <span class="hz-co2">' + r.co + '</span></p><button type="button" class="hz-next" data-next>' + (S.n >= 9 ? 'Sonucu gör' : 'Sonraki') + '</button>';
    return '<div class="hz-card hz-quiz">' + h + '</div>';
  }
  function endHtml() {
    const learned = R.filter(function (r) { return lvl(r) >= 3; }).length;
    return '<div class="hz-card hz-quiz"><p class="hz-py">Tur bitti</p><h3 class="hz-tr">' + S.score + ' / 10</h3><p class="hz-note">Tahtada ' + learned + ' / 64 radikal tam öğrenildi sayılıyor (üç doğru üst üste).</p>' +
      '<button type="button" class="hz-next" data-again>Yeni tur</button> <button type="button" class="hz-ghost" data-reset>İlerlemeyi sıfırla</button></div>';
  }

  function progHtml() {
    const l1 = R.filter(function (r) { return lvl(r) >= 1; }).length, l3 = R.filter(function (r) { return lvl(r) >= 3; }).length;
    return '<span class="hz-prog">Görülen ' + l1 + ' / 64 · Öğrenilen ' + l3 + ' / 64</span>';
  }
  function manHtml() {
    return '<div class="hz-man"><span class="kicker">Radikal tahtası</span><div class="hz-modes" role="group" aria-label="Çalışma biçimi">' +
      MODES.map(function (m) { return '<button type="button" data-mode="' + m[0] + '" aria-pressed="' + (S.mode === m[0]) + '">' + m[1] + '</button>'; }).join('') +
      '</div><div class="hz-modes hz-face" role="group" aria-label="Karelerde görünen">' +
      [['hanzi', 'Hanzi'], ['cizim', 'Çizim']].map(function (m) { return '<button type="button" data-face="' + m[0] + '" aria-pressed="' + (S.face === m[0]) + '">' + m[1] + '</button>'; }).join('') +
      '</div><p class="hz-pg">' + progHtml() + '</p></div>';
  }

  function paint(whole) {
    const side = S.mode === 'ince' ? detailHtml(R[S.sel]) : (S.done ? endHtml() : qHtml());
    if (whole) {
      root.innerHTML = '<div class="dn-head"><span class="kicker">Konu dışı · hanzi</span><h2 class="sec-h">Hanzi radikalleri</h2><p class="deck">Çince yazının yapı taşı olan 64 radikal, satranç tahtası kadar bir alanda: her karede bir radikal, bir çizim, iki örnek hanzi. Karelere dokun, sonra test et.</p></div>' +
        manHtml() + '<div class="hz-left">' + boardHtml() + '</div><div class="hz-right" aria-live="polite">' + side + '</div>';
    } else {
      root.querySelector('.hz-right').innerHTML = side;
      root.querySelector('.hz-pg').innerHTML = progHtml();
    }
    root.querySelectorAll('.hz-sq').forEach(function (b) {
      const r = R[+b.dataset.i];
      b.dataset.l = lvl(r);
      b.classList.toggle('sel', S.mode === 'ince' ? r.i === S.sel : !!(S.q && S.q.ans >= 0 && !S.done && S.q.r.i === r.i));
      b.querySelector('.hz-pips').outerHTML = pips(r);
    });
  }
  function start() { S.n = 0; S.score = 0; S.done = false; newQ(); }

  root.addEventListener('click', function (e) {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.mode) { S.mode = t.dataset.mode; if (S.mode !== 'ince') start(); root.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === S.mode); }); paint(false); return; }
    if (t.dataset.face) { S.face = t.dataset.face; paint(true); return; }
    if (t.classList.contains('hz-sq')) { S.sel = +t.dataset.i; if (S.mode !== 'ince') { S.mode = 'ince'; paint(true); } else paint(false); return; }
    if (t.classList.contains('hz-opt') && S.q && S.q.ans < 0) {
      const q = S.q, k = +t.dataset.k; q.ans = k;
      const ok = q.opts[k] === q.r;
      if (ok) S.score++;
      prog[q.r.ch] = ok ? Math.min(3, lvl(q.r) + 1) : 0; save();
      paint(false); return;
    }
    if (t.hasAttribute('data-next')) { S.n++; if (S.n >= 10) S.done = true; else newQ(); paint(false); return; }
    if (t.hasAttribute('data-again')) { start(); paint(false); return; }
    if (t.hasAttribute('data-reset')) { prog = {}; save(); start(); paint(false); }
  });
  paint(true);
  window.SemHanzi = { radikal: R, test: function () { return R.length; } };
})();
