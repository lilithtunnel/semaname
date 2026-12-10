/* Hanzi radikalleri: 214 Kangxi radikali, 4 tahta (64 + 64 + 64 + 22), çizimler, testler ve I Ching adresleri.
 * Konu dışı bir köşe; hesap motoruna ve yorumlara dokunmaz. İlerleme yalnız bu tarayıcıda (localStorage).
 * Veri: hanzi-veri.js (Kangxi dizilimi + 154 kayıt); aşağıdaki 60 kayıt ilk sürümden gelir. */
(function () {
  'use strict';
  const FILES = 'abcdefgh';
  // [karakter, pinyin, anlam, [örnek1], [örnek2], çizim, {alt: başka biçim}]
  const OLD_RAW = [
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
    ['疒', 'nè', 'hastalık', ['病', 'bìng', 'hasta, hastalık'], ['痛', 'tòng', 'ağrı'], '<path d="M3 18h18M3 12v9M21 14v7M3 14h9v4"/><circle cx="7" cy="10.5" r="1.8"/><path d="M17 4v6M14 7h6"/>'],
    ['穴', 'xué', 'mağara, çukur', ['空', 'kōng', 'boş, gök'], ['窗', 'chuāng', 'pencere'], '<path d="M3 20q1-14 9-16 8 2 9 16M7 20q0-7 5-8 5 1 5 8"/>'],
    ['示', 'shì', 'sunak; göstermek', ['神', 'shén', 'tanrı'], ['礼', 'lǐ', 'görgü, hediye'], '<path d="M4 6h16M7 11h10M12 11v10M8 20l3-3M16 20l-3-3"/>', { alt: '礻' }],
    ['弓', 'gōng', 'yay', ['张', 'zhāng', 'germek'], ['弱', 'ruò', 'zayıf'], '<path d="M6 3q14 9 0 18zM3 12h16l3-3M19 12l3 3"/>'],
    ['戈', 'gē', 'mızrak, balta', ['我', 'wǒ', 'ben'], ['战', 'zhàn', 'savaş'], '<path d="M4 21L18 7M14 3l7 0 0 7zM3 8h14"/>'],
    ['皿', 'mǐn', 'kap, tabak', ['盘', 'pán', 'tabak'], ['盖', 'gài', 'kapak, örtmek'], '<path d="M3 11h18q-1 8-9 8t-9-8zM8 22h8M7 6v5M12 4v7M17 6v5"/>'],
    ['肉', 'ròu', 'et', ['脑', 'nǎo', 'beyin'], ['脸', 'liǎn', 'yüz'], '<path d="M4 9q0-5 8-5 8 0 8 6 0 9-9 10-7 0-7-11z"/><circle cx="14" cy="11" r="2.2"/>', { alt: '月' }],
    ['页', 'yè', 'sayfa; baş', ['题', 'tí', 'konu, soru'], ['顾', 'gù', 'gözetmek'], '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 15h7"/>'],
    ['酉', 'yǒu', 'şarap kabı', ['酒', 'jiǔ', 'içki'], ['醉', 'zuì', 'sarhoş'], '<path d="M8 3h8M8 3q-4 5-4 9 0 8 8 9 8-1 8-9 0-4-4-9M8 11h8"/>']
  ];
  const OLD = {}; OLD_RAW.forEach(function (r) { OLD[r[0]] = r; });
  const ALT_FIX = { '人': '亻', '水': '氵', '刀': '刂', '火': '灬', '牛': '牜' };
  const KX = window.HZ_KX, NEWD = window.HZ_NEW, SE = window.HZ_STROKE_END;
  const root = document.getElementById('hz-root');
  if (!root || !KX || !NEWD) return;

  const ALL = KX.map(function (ch, k) {
    const o = OLD[ch], n = NEWD[ch]; let e;
    if (o) { const op = o[6] || {}; e = { py: o[1], tr: o[2], ex: [o[3], o[4]], svg: o[5], alt: op.alt || ALT_FIX[ch] || '' }; }
    else if (n) e = { py: n[0], tr: n[1], ex: [n[2], n[3]], svg: n[4], alt: n[5] || '' };
    else return null;
    e.ch = ch; e.no = k + 1;
    let s = 0; while (SE[s] < e.no) s++; e.st = s + 1;
    const nf = e.py.normalize('NFD');
    e.key = nf.replace(/[̀-ͯ]/g, '');
    e.tone = /̄/.test(nf) ? 1 : /́/.test(nf) ? 2 : /̌/.test(nf) ? 3 : /̀/.test(nf) ? 4 : 5;
    return e;
  }).filter(Boolean);
  const byCh = {}; ALL.forEach(function (r) { byCh[r.ch] = r; });

  /* ---- I Ching adresleri: 8 trigram, 64 hexagram (Fu Xi karesi) ---- */
  const TRI = [['乾', 'qián', 'gök', '111'], ['兌', 'duì', 'göl', '110'], ['離', 'lí', 'ateş', '101'], ['震', 'zhèn', 'gök gürültüsü', '100'], ['巽', 'xùn', 'rüzgâr', '011'], ['坎', 'kǎn', 'su', '010'], ['艮', 'gèn', 'dağ', '001'], ['坤', 'kūn', 'toprak', '000']];
  const HEX = [[1, 43, 14, 34, 9, 5, 26, 11], [10, 58, 38, 54, 61, 60, 41, 19], [13, 49, 30, 55, 37, 63, 22, 36], [25, 17, 21, 51, 42, 3, 27, 24], [44, 28, 50, 32, 57, 48, 18, 46], [6, 47, 64, 40, 59, 29, 4, 7], [33, 31, 56, 62, 53, 39, 52, 15], [12, 45, 35, 16, 20, 8, 23, 2]];
  const HN = [['乾', 'Qián', 'Yaratıcı'], ['坤', 'Kūn', 'Alıcı'], ['屯', 'Zhūn', 'Başlangıç güçlüğü'], ['蒙', 'Méng', 'Genç cehalet'], ['需', 'Xū', 'Bekleyiş'], ['訟', 'Sòng', 'Çekişme'], ['師', 'Shī', 'Ordu'], ['比', 'Bǐ', 'Birleşme'], ['小畜', 'Xiǎo Xù', 'Küçük birikim'], ['履', 'Lǚ', 'Basış, yürüyüş'], ['泰', 'Tài', 'Barış'], ['否', 'Pǐ', 'Tıkanıklık'], ['同人', 'Tóng Rén', 'Dostluk'], ['大有', 'Dà Yǒu', 'Büyük sahiplik'], ['謙', 'Qiān', 'Alçakgönüllülük'], ['豫', 'Yù', 'Coşku'], ['隨', 'Suí', 'Peşinden gitme'], ['蠱', 'Gǔ', 'Bozulmayı onarma'], ['臨', 'Lín', 'Yaklaşma'], ['觀', 'Guān', 'Seyretme'], ['噬嗑', 'Shì Kè', 'Isırıp çiğneme'], ['賁', 'Bì', 'Süs, zarafet'], ['剝', 'Bō', 'Soyulma'], ['復', 'Fù', 'Dönüş'], ['无妄', 'Wú Wàng', 'Masumiyet'], ['大畜', 'Dà Xù', 'Büyük birikim'], ['頤', 'Yí', 'Beslenme'], ['大過', 'Dà Guò', 'Büyük aşırılık'], ['坎', 'Kǎn', 'Uçurum, su'], ['離', 'Lí', 'Ateş, bağlılık'], ['咸', 'Xián', 'Karşılıklı etki'], ['恆', 'Héng', 'Süreklilik'], ['遯', 'Dùn', 'Çekilme'], ['大壯', 'Dà Zhuàng', 'Büyük güç'], ['晉', 'Jìn', 'İlerleme'], ['明夷', 'Míng Yí', 'Işığın kararması'], ['家人', 'Jiā Rén', 'Aile'], ['睽', 'Kuí', 'Zıtlaşma'], ['蹇', 'Jiǎn', 'Engel'], ['解', 'Xiè', 'Çözülme, kurtuluş'], ['損', 'Sǔn', 'Eksilme'], ['益', 'Yì', 'Artma'], ['夬', 'Guài', 'Kararlılık'], ['姤', 'Gòu', 'Karşılaşma'], ['萃', 'Cuì', 'Toplanma'], ['升', 'Shēng', 'Yükselme'], ['困', 'Kùn', 'Bunalma'], ['井', 'Jǐng', 'Kuyu'], ['革', 'Gé', 'Devrim'], ['鼎', 'Dǐng', 'Kazan'], ['震', 'Zhèn', 'Gök gürültüsü'], ['艮', 'Gèn', 'Dağ, duruş'], ['漸', 'Jiàn', 'Yavaş ilerleme'], ['歸妹', 'Guī Mèi', 'Gelinin gidişi'], ['豐', 'Fēng', 'Bolluk'], ['旅', 'Lǚ', 'Gezgin'], ['巽', 'Xùn', 'Rüzgâr, nüfuz'], ['兌', 'Duì', 'Neşe, göl'], ['渙', 'Huàn', 'Dağılma'], ['節', 'Jié', 'Sınır, ölçü'], ['中孚', 'Zhōng Fú', 'İç doğruluk'], ['小過', 'Xiǎo Guò', 'Küçük aşırılık'], ['既濟', 'Jì Jì', 'Tamamlanmış'], ['未濟', 'Wèi Jì', 'Tamamlanmamış']];
  const LINK = { '火': '離 trigramı: ateş', '水': '坎 trigramı: su (兌 gölü de sudur)', '山': '艮 trigramı: dağ', '土': '坤 trigramı: toprak', '雨': '震 trigramı: gök gürültüsü (震 hanzisinin içinde de var)', '木': '巽 trigramı: ağaç, rüzgâr', '风': '巽 trigramı: rüzgâr', '大': '乾 trigramı: gök (天 = 一 + 大)', '艮': 'Hem trigram hem 52. hexagramın adı', '鼎': '50. hexagram Dǐng, kazan', '革': '49. hexagram Gé, devrim', '比': '8. hexagram Bǐ, birleşme', '爻': 'Hexagramı kuran çizgi' };

  function lines(bits, w, h) {
    const n = bits.length, st = (h - 4) / (n - 1 || 1);
    let d = '';
    for (let k = 0; k < n; k++) {
      const y = (h - 2 - k * st).toFixed(1);
      d += bits[k] === '1' ? 'M1 ' + y + 'H' + (w - 1) : 'M1 ' + y + 'H' + (w * 0.42).toFixed(1) + 'M' + (w * 0.58).toFixed(1) + ' ' + y + 'H' + (w - 1);
    }
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="butt" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  const hexSvg = function (r) { return lines(TRI[r.row][3] + TRI[r.file][3], 16, 16); };
  const triSvg = function (k) { return lines(TRI[k][3], 16, 11); };

  /* ---- dizilim ---- */
  let ORDER = 'py';
  function layout() {
    ALL.sort(function (a, b) {
      if (ORDER === 'kx') return a.no - b.no;
      return a.key < b.key ? -1 : a.key > b.key ? 1 : (a.tone - b.tone) || (a.no - b.no);
    });
    ALL.forEach(function (r, i) {
      const p = i % 64;
      r.i = i; r.bd = (i / 64) | 0; r.row = (p / 8) | 0; r.file = p % 8;
      r.co = FILES[r.file] + (8 - r.row); r.light = ((r.row + r.file) % 2) === 0;
      r.hx = HEX[r.row][r.file];
    });
  }
  layout();
  const NB = Math.ceil(ALL.length / 64);
  const ROMAN = ['I', 'II', 'III', 'IV'];

  /* ---- ilerleme ---- */
  const KEY = 'semaname-hanzi';
  let prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  const save = function () { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* özel gezinti */ } };
  const lvl = function (r) { return prog[r.ch] | 0; };

  const SV = function (inner, cls) { return '<svg class="' + (cls || 'hz-svg') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; };
  const S = { sel: '人', mode: 'ince', face: 'hanzi', addr: 'sq', board: 0, all: false, q: null, n: 0, score: 0, done: false };
  S.board = byCh[S.sel].bd;
  const MODES = [['ince', 'İncele'], ['cizim', 'Çizimden'], ['anlam', 'Anlamdan'], ['ornek', 'Örnekten'], ['karma', 'Karışık']];

  function pips(r) { const l = lvl(r); return '<span class="hz-pips" aria-hidden="true">' + [1, 2, 3].map(function (k) { return '<i' + (l >= k ? ' on' : '') + '></i>'; }).join('') + '</span>'; }
  const pool = function () { return S.all ? ALL : ALL.filter(function (r) { return r.bd === S.board; }); };

  function boardHtml() {
    const ic = S.addr === 'ic';
    const items = ALL.filter(function (r) { return r.bd === S.board; });
    let ranks = '', files = '';
    for (let k = 0; k < 8; k++) {
      ranks += '<span>' + (ic ? triSvg(k) : 8 - k) + '</span>';
      files += '<span>' + (ic ? triSvg(k) : FILES[k]) + '</span>';
    }
    let h = '<div class="hz-bwrap' + (ic ? ' ic' : '') + '"><div class="hz-ranks" aria-hidden="true">' + ranks + '</div><div class="hz-board" role="group" aria-label="Radikal tahtası ' + ROMAN[S.board] + '">';
    for (let p = 0; p < 64; p++) {
      const r = items[p];
      if (!r) { const row = (p / 8) | 0, f = p % 8; h += '<div class="hz-sq empty ' + (((row + f) % 2) === 0 ? 'li' : 'da') + '" aria-hidden="true"></div>'; continue; }
      h += '<button type="button" class="hz-sq ' + (r.light ? 'li' : 'da') + '" data-ch="' + r.ch + '" data-l="' + lvl(r) + '" aria-label="' + (ic ? 'hexagram ' + r.hx : r.co) + ' ' + r.ch + ' ' + r.py + ' ' + r.tr + '">' +
        (ic ? '<span class="hz-co hz-hx" aria-hidden="true">' + hexSvg(r) + '</span>' : '<span class="hz-co" aria-hidden="true">' + r.co + '</span>') +
        (LINK[r.ch] ? '<i class="hz-bag" aria-hidden="true"></i>' : '') +
        (S.face === 'cizim' ? SV(r.svg, 'hz-sqs') : '<span class="hz-ch">' + r.ch + '</span>') + pips(r) + '</button>';
    }
    h += '</div><div class="hz-files" aria-hidden="true">' + files + '</div></div>';
    return h;
  }

  function detailHtml(r) {
    let note = '';
    if (r.alt) note += '<p class="hz-note">Başka biçimi: <span class="hz-c">' + r.alt + '</span></p>';
    const hn = HN[r.hx - 1], lo = TRI[r.row], up = TRI[r.file];
    const addr = '<div class="hz-addr"><span class="hz-hxl">' + hexSvg(r) + '</span><span><b>' + r.hx + '. hexagram</b> <span class="hz-c">' + hn[0] + '</span> ' + hn[1] + ' · ' + hn[2] + '<br><span class="hz-co2">alt ' + lo[0] + ' ' + lo[2] + ' · üst ' + up[0] + ' ' + up[2] + ' · ' + ROMAN[r.bd] + '. tahta ' + r.co + '</span></span></div>';
    const bag = LINK[r.ch] ? '<p class="hz-bagn"><i class="hz-bag" aria-hidden="true"></i> Anlam bağı: ' + LINK[r.ch] + '.</p>' : '<p class="hz-note hz-co2">Bu hexagram yalnızca bir adrestir; radikalle anlam bağı yok.</p>';
    return '<div class="hz-card"><div class="hz-top"><div class="hz-big">' + r.ch + '</div><div class="hz-draw">' + SV(r.svg, 'hz-svg') + '</div></div>' +
      '<p class="hz-py">' + r.py + ' · <span class="hz-co2">Kangxi ' + r.no + ' · ' + r.st + ' vuruş</span></p><h3 class="hz-tr">' + r.tr + '</h3>' + note +
      '<ul class="hz-ex">' + r.ex.map(function (e) { return '<li><span class="hz-c">' + e[0] + '</span><span class="hz-ep">' + e[1] + '</span><span class="hz-et">' + e[2] + '</span></li>'; }).join('') + '</ul>' +
      addr + bag + '<p class="hz-lv">Ustalık ' + pips(r) + '</p></div>';
  }

  /* ---- test ---- */
  function pick(n, list, ex) {
    const pl = list.filter(function (r) { return ex(r); });
    const out = [];
    while (out.length < n && pl.length) out.push(pl.splice((Math.random() * pl.length) | 0, 1)[0]);
    return out;
  }
  function weighted(list) {
    const w = list.map(function (r) { return 4 - lvl(r); });
    const tot = w.reduce(function (a, b) { return a + b; }, 0);
    let x = Math.random() * tot;
    for (let i = 0; i < list.length; i++) { x -= w[i]; if (x <= 0) return list[i]; }
    return list[0];
  }
  function related(a, b) { return a.ch === b.ch || a.alt === b.ch || b.alt === a.ch || a.tr === b.tr; }
  function newQ() {
    const kind = S.mode === 'karma' ? ['cizim', 'anlam', 'ornek'][(Math.random() * 3) | 0] : S.mode;
    const list = pool(), r = weighted(list);
    const wr = pick(3, list, function (x) { return !related(x, r); });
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
    let h = '<div class="hz-qhead"><span>Soru ' + (S.n + 1) + ' / 10 · ' + (S.all ? 'tüm tahtalar' : ROMAN[S.board] + '. tahta') + '</span><span>Puan ' + S.score + '</span></div>' + stem + '<div class="hz-opts ' + (q.kind === 'anlam' ? 'txt' : 'chr') + '">';
    q.opts.forEach(function (o, k) {
      const cl = done ? (o === r ? ' ok' : (k === q.ans ? ' bad' : '')) : '';
      h += '<button type="button" class="hz-opt' + cl + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '>' + lab(o) + '</button>';
    });
    h += '</div>';
    if (done) h += '<p class="hz-fb ' + (q.opts[q.ans] === r ? 'ok' : 'bad') + '"><b>' + (q.opts[q.ans] === r ? 'Doğru.' : 'Olmadı.') + '</b> <span class="hz-c">' + r.ch + '</span> ' + r.py + ' · ' + r.tr + ' <span class="hz-co2">' + ROMAN[r.bd] + '. tahta ' + r.co + '</span></p><button type="button" class="hz-next" data-next>' + (S.n >= 9 ? 'Sonucu gör' : 'Sonraki') + '</button>';
    return '<div class="hz-card hz-quiz">' + h + '</div>';
  }
  function endHtml() {
    const learned = ALL.filter(function (r) { return lvl(r) >= 3; }).length;
    return '<div class="hz-card hz-quiz"><p class="hz-py">Tur bitti</p><h3 class="hz-tr">' + S.score + ' / 10</h3><p class="hz-note">Toplam ' + learned + ' / ' + ALL.length + ' radikal tam öğrenildi sayılıyor (üç doğru üst üste).</p>' +
      '<button type="button" class="hz-next" data-again>Yeni tur</button> <button type="button" class="hz-ghost" data-reset>İlerlemeyi sıfırla</button></div>';
  }
  function progHtml() {
    const l1 = ALL.filter(function (r) { return lvl(r) >= 1; }).length, l3 = ALL.filter(function (r) { return lvl(r) >= 3; }).length;
    return 'Görülen ' + l1 + ' / ' + ALL.length + ' · Öğrenilen ' + l3 + ' / ' + ALL.length;
  }
  function grp(label, attr, items, cur) {
    return '<div class="hz-row"><span class="hz-rl">' + label + '</span><div class="hz-modes" role="group" aria-label="' + label + '">' +
      items.map(function (m) { return '<button type="button" data-' + attr + '="' + m[0] + '" aria-pressed="' + (String(cur) === String(m[0])) + '">' + m[1] + '</button>'; }).join('') + '</div></div>';
  }
  function manHtml() {
    const bs = []; for (let k = 0; k < NB; k++) bs.push([k, ROMAN[k]]);
    return '<div class="hz-man"><span class="kicker">Radikal tahtası</span>' +
      grp('Çalışma', 'mode', MODES, S.mode) +
      grp('Kareler', 'face', [['hanzi', 'Hanzi'], ['cizim', 'Çizim']], S.face) +
      grp('Dizilim', 'order', [['py', 'Pinyin'], ['kx', 'Kangxi no']], ORDER) +
      grp('Adres', 'addr', [['sq', 'Satranç'], ['ic', 'I Ching']], S.addr) +
      grp('Tahta', 'board', bs, S.board) +
      grp('Test', 'pool', [['0', 'Bu tahta'], ['1', 'Hepsi']], S.all ? 1 : 0) +
      '<p class="hz-pg">' + progHtml() + '</p></div>';
  }

  function sideHtml() { return S.mode === 'ince' ? detailHtml(byCh[S.sel]) : (S.done ? endHtml() : qHtml()); }
  function paint(whole) {
    if (whole) {
      root.innerHTML = '<div class="dn-head"><span class="kicker">Konu dışı · hanzi</span><h2 class="sec-h">Hanzi radikalleri</h2><p class="deck">Çince yazının 214 Kangxi radikali, dört satranç tahtasına (64 + 64 + 64 + 22) dizili. Her karede bir radikal, bir çizim, iki örnek hanzi ve bir I Ching adresi var. Karelere dokun, sonra test et.</p></div>' +
        manHtml() + '<div class="hz-left">' + boardHtml() + '</div><div class="hz-right" aria-live="polite">' + sideHtml() + '</div>';
    } else {
      root.querySelector('.hz-right').innerHTML = sideHtml();
      root.querySelector('.hz-pg').innerHTML = progHtml();
    }
    root.querySelectorAll('.hz-sq[data-ch]').forEach(function (b) {
      const r = byCh[b.dataset.ch];
      b.dataset.l = lvl(r);
      b.classList.toggle('sel', S.mode === 'ince' ? r.ch === S.sel : !!(S.q && S.q.ans >= 0 && !S.done && S.q.r === r));
      b.querySelector('.hz-pips').outerHTML = pips(r);
    });
  }
  function start() { S.n = 0; S.score = 0; S.done = false; newQ(); }
  function setPressed(attr, val) { root.querySelectorAll('[data-' + attr + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[attr]) === String(val)); }); }

  root.addEventListener('click', function (e) {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.mode) { S.mode = d.mode; if (S.mode !== 'ince') start(); setPressed('mode', S.mode); paint(false); return; }
    if (d.face) { S.face = d.face; paint(true); return; }
    if (d.addr) { S.addr = d.addr; paint(true); return; }
    if (d.order) { ORDER = d.order; layout(); S.board = byCh[S.sel].bd; if (S.mode !== 'ince') start(); paint(true); return; }
    if (d.board !== undefined) { S.board = +d.board; if (S.mode !== 'ince') start(); paint(true); return; }
    if (d.pool !== undefined) { S.all = d.pool === '1'; if (S.mode !== 'ince') start(); setPressed('pool', d.pool); paint(false); return; }
    if (t.classList.contains('hz-sq')) { S.sel = d.ch; if (S.mode !== 'ince') { S.mode = 'ince'; paint(true); } else paint(false); return; }
    if (t.classList.contains('hz-opt') && S.q && S.q.ans < 0) {
      const q = S.q, k = +d.k; q.ans = k;
      const ok = q.opts[k] === q.r;
      if (ok) S.score++;
      prog[q.r.ch] = ok ? Math.min(3, lvl(q.r) + 1) : 0; save();
      if (S.all && q.r.bd !== S.board) { S.board = q.r.bd; paint(true); } else paint(false);
      return;
    }
    if (t.hasAttribute('data-next')) { S.n++; if (S.n >= 10) S.done = true; else newQ(); paint(false); return; }
    if (t.hasAttribute('data-again')) { start(); paint(false); return; }
    if (t.hasAttribute('data-reset')) { prog = {}; save(); start(); paint(false); }
  });
  paint(true);
  window.SemHanzi = { radikal: ALL, hex: HEX, test: function () { return ALL.length; } };
})();
