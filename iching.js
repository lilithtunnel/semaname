/* I Ching: 64 hekzagram (Kral Wen sırası), çizgi çizimi, madeni para atışı.
 * Human Design kapı numaraları hekzagram numaralarıyla aynıdır; hd-metin.js buradan okur.
 * Metinler “eğilim, hüküm değil” çerçevesinde yazılır (YORUM-BIBLE.md). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IChing = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Üçlemeler: alttan üste çizgiler (1 = düz/yang, 0 = kırık/yin)
  const TRI = {
    qian: { n: 'Gök', zh: '☰', l: [1, 1, 1] }, kun: { n: 'Yer', zh: '☷', l: [0, 0, 0] },
    zhen: { n: 'Gök gürültüsü', zh: '☳', l: [1, 0, 0] }, kan: { n: 'Su', zh: '☵', l: [0, 1, 0] },
    gen: { n: 'Dağ', zh: '☶', l: [0, 0, 1] }, xun: { n: 'Rüzgâr', zh: '☴', l: [0, 1, 1] },
    li: { n: 'Ateş', zh: '☲', l: [1, 0, 1] }, dui: { n: 'Göl', zh: '☱', l: [1, 1, 0] }
  };
  // [ad, çince, pinyin, üst, alt, okuma]
  const R = [
    ['Yaratıcı', '乾', 'Qián', 'qian', 'qian', 'Başlatma gücü ve yön verme isteği. Güçlü bir dönemde sabır ve süreklilik, aşırı zorlamadan iyi sonuç verebilir; gölgesi her şeyi tek hamlede çözmeye çalışmaktır.'],
    ['Alıcı', '坤', 'Kūn', 'kun', 'kun', 'Kabul eden, taşıyan ve besleyen taraf. Öne çıkmak yerine uyum ve destek sağlamak işe yarayabilir; gölgesi kendi yönünü başkasına bırakmaktır.'],
    ['Başlangıçtaki Güçlük', '屯', 'Zhūn', 'kan', 'zhen', 'Yeni bir şeyin karışık ve dağınık ilk evresi. Tek başına çözmeye çalışmak yerine düzen ve yardım aramak yararlı olabilir.'],
    ['Genç Cehalet', '蒙', 'Méng', 'gen', 'kan', 'Öğrenmeye açık ama henüz bilmeyen taraf. Yöntemi ya da öğretmeni seçip samimi soru sormak, aynı soruyu tekrarlamaktan daha verimli olabilir.'],
    ['Bekleyiş', '需', 'Xū', 'kan', 'qian', 'Gerekli olan henüz gelmedi; beklemek burada pasiflik değil hazırlıktır. Sabırsızlık kararları bozabilir, ama bekleyişe sığınmak da erteleme olabilir.'],
    ['Çatışma', '訟', 'Sòng', 'qian', 'kan', 'Anlaşmazlık ve haklılık mücadelesi. Sonuna kadar gitmek çoğu zaman bedel ister; hakem ya da orta yol aramak daha kalıcı olabilir.'],
    ['Ordu', '師', 'Shī', 'kun', 'kan', 'Ortak bir amaç için örgütlenmiş, disiplinli güç. Net bir lider ve adil kurallar gerektirir; gölgesi gücü gereğinden fazla kullanmaktır.'],
    ['Bir Arada Tutmak', '比', 'Bǐ', 'kan', 'kun', 'Güvenilir bir merkez etrafında birleşme. Kime ve neye bağlandığını bilinçle seçmek, sonradan düzeltmekten kolay olabilir.'],
    ['Küçük Birikim', '小畜', 'Xiǎo Chù', 'xun', 'qian', 'Küçük ama sürekli etkiyle ilerleme. Büyük hamle için henüz erken olabilir; ince ayar ve birikim yöntemi daha uygun görünür.'],
    ['Basmak', '履', 'Lǚ', 'qian', 'dui', 'Tehlikeli bir zeminde nazik ve dikkatli yürüyüş. Davranış biçimi ve nezaket, güçlü olanın yanında kendini korumanın yolu olabilir.'],
    ['Barış', '泰', 'Tài', 'kun', 'qian', 'Alt ile üstün karşılıklı beslendiği uyumlu dönem. Bu denge kalıcı sayılmaz; iyi giden şeyi bakımsız bırakmamak gerekebilir.'],
    ['Durgunluk', '否', 'Pǐ', 'qian', 'kun', 'İletişimin tıkandığı, tarafların birbirine ulaşamadığı dönem. Taviz vermek yerine içeride sessizce kalıp zaman tanımak savunulabilir.'],
    ['İnsanlarla Dostluk', '同人', 'Tóng Rén', 'qian', 'li', 'Ortak bir amaç etrafında açık bir topluluk kurma. Ayrım gözetmeyen, ortak değere dayanan bağlar daha dayanıklı olabilir.'],
    ['Büyük Sahiplik', '大有', 'Dà Yǒu', 'li', 'qian', 'Bolluk ve kaynak dönemi. Elindekini gösteriş yerine paylaşmak ve bilinçle yönetmek bu hekzagramın ana sorusu.'],
    ['Alçakgönüllülük', '謙', 'Qiān', 'kun', 'gen', 'Kendini olduğundan küçük göstermek değil, yerini bilmek. Yüksek kaynakla bile mütevazı kalan kişi güven uyandırabilir.'],
    ['Coşku', '豫', 'Yù', 'zhen', 'kun', 'Harekete geçiren heyecan ve uyum. Coşku başkalarını da sürükleyebilir; ölçüsüz olduğunda sonradan dağılmaya dönebilir.'],
    ['Takip', '隨', 'Suí', 'dui', 'zhen', 'Uyum sağlayıp doğru akışı ya da lideri izleme. Neyi takip ettiğini bilmek, ona uymanın şartı olabilir.'],
    ['Bozulanı Onarmak', '蠱', 'Gǔ', 'gen', 'xun', 'Önceden kalmış, ihmal edilmiş bir sorunu düzeltme. Önce nedenini anlamak, sonra düzenli bir onarım planı yapmak yardımcı olabilir.'],
    ['Yaklaşma', '臨', 'Lín', 'kun', 'dui', 'Büyüyen bir dönem yaklaşıyor. Bu hâl kalıcı olmayabilir; ilerlemeyi uygun an geçmeden değerlendirmek gerekebilir.'],
    ['Seyretmek', '觀', 'Guān', 'xun', 'kun', 'Geri çekilip bütünü gözlemlemek. Önce görmek, sonra konuşmak; örnek olmak da bu hekzagramın bir yönü.'],
    ['Isırıp Parçalamak', '噬嗑', 'Shì Kè', 'li', 'zhen', 'Önündeki engeli kararlı biçimde kaldırma. Adaletli ama sert olunması gereken yerde yumuşak bir yol da aramak sonucu değiştirebilir.'],
    ['Zarafet', '賁', 'Bì', 'gen', 'li', 'Biçim ve görünüş. Güzellik değer yaratır ama özün yerine geçmez; süsün altındaki özü yoklamak yararlı olabilir.'],
    ['Parçalanma', '剝', 'Bō', 'gen', 'kun', 'Bir yapının çözülmesi. Dayanak zayıfken ilerlemeyi zorlamak yerine durmak, korunmak ve toparlanmayı beklemek makul olabilir.'],
    ['Dönüş', '復', 'Fù', 'kun', 'zhen', 'Uzun bir düşüşten sonra yeniden başlangıç. Yeni eğilim küçük ve kırılgan olabilir; ona yer ve zaman tanımak gerekebilir.'],
    ['Masumiyet', '無妄', 'Wú Wàng', 'qian', 'zhen', 'Hesapsız, kendiliğinden doğru davranış. Çıkar hesabı yapmadan hareket etmek armağanı; beklenmedik sonuçlar gölgesi olabilir.'],
    ['Büyük Birikim', '大畜', 'Dà Chù', 'gen', 'qian', 'Büyük bir güç birikimi. Kendini disipline edip dayanak toplamak, hazır olunca doğru yöne harcama imkânı verebilir.'],
    ['Beslenme', '頤', 'Yí', 'gen', 'zhen', 'Neyle beslendiğin ve neyi beslediğin sorusu. Ağız hem yemek hem söz içindir; ikisinde de seçici olmak yararlı olabilir.'],
    ['Büyüğün Aşırılığı', '大過', 'Dà Guò', 'dui', 'xun', 'Ana kirişin yük altında eğilmesi. Olağanüstü bir yük, olağanüstü bir tavır gerektirebilir; yükü tek başına taşıma riski var.'],
    ['Derin Su', '坎', 'Kǎn', 'kan', 'kan', 'Tekrarlayan tehlike. Tehlikeyi inkâr etmeden içinden geçerken tutarlı ve dürüst kalmak yol gösterebilir.'],
    ['Ateş', '離', 'Lí', 'li', 'li', 'Bağlanıp yanan ve ışık veren şey. Yanmak için yakıt gerekir; neye bağlandığını bilinçle seçmek ışığı kalıcı kılabilir.'],
    ['Etkilenme', '咸', 'Xián', 'dui', 'gen', 'Karşılıklı çekim ve duyarlılık. Açık ve sade bir tutum, hesapla yapılan etkilemekten daha iyi karşılık bulabilir.'],
    ['Süreklilik', '恆', 'Héng', 'zhen', 'xun', 'Düzenli, devam eden bir ilişki ya da çaba. Değişirken değişmeyeni korumak sürekliliğin yolu olabilir.'],
    ['Geri Çekilme', '遯', 'Dùn', 'qian', 'gen', 'Zamanında ve onurlu çekilme. Yenilgi değil, kendi alanını koruyup güç toplamaktır.'],
    ['Büyük Güç', '大壯', 'Dà Zhuàng', 'zhen', 'qian', 'Güçlü bir dönem. Güce sahip olmak ile onu kullanmak zorunda hissetmek farklıdır; doğrulukla birleşmediğinde aşırıya kayabilir.'],
    ['İlerleme', '晉', 'Jìn', 'li', 'kun', 'Gün doğuşu gibi görünür bir yükseliş. Tanınma ve ilerleme gelebilir; yükselirken açık ve dürüst kalmak gerekir.'],
    ['Işığın Kararması', '明夷', 'Míng Yí', 'kun', 'li', 'Ortam karardığında içteki parlaklığı korumak. Kendini gizlemek zorunda kalsan da iç yönünü kaybetmemek önemli olabilir.'],
    ['Aile', '家人', 'Jiā Rén', 'xun', 'li', 'Evin ve yakın çevrenin düzeni. Herkesin rolünü bilmesi ve sözün tutarlı olması düzeni taşıyabilir.'],
    ['Karşıtlık', '睽', 'Kuí', 'li', 'dui', 'Zıt yöne çeken taraflar. Küçük konularda ortak zemin bulmak, büyük ayrılığı beklemekten daha uygulanabilir olabilir.'],
    ['Engel', '蹇', 'Jiǎn', 'kan', 'gen', 'Önde bir engel var. Üstüne gitmek yerine geri dönüp nedenini aramak ve destek istemek daha akıllıca olabilir.'],
    ['Çözülme', '解', 'Xiè', 'zhen', 'kan', 'Gerginliğin bittiği, çözülmenin geldiği an. Çözülünce gecikmeden toparlanmak, geriye bakıp takılmamak önerilir.'],
    ['Azalma', '損', 'Sǔn', 'gen', 'dui', 'Bir şeyi azaltarak diğerini beslemek. Gösterişi kısıp özü korumak, küçük bir fedakârlıkla büyük kazanç olabilir.'],
    ['Artış', '益', 'Yì', 'xun', 'zhen', 'Güçlü bir iyilik dönemi. Elde edileni paylaşmak ve iyi bir iş için kullanmak dönemi uzatabilir.'],
    ['Kararlılık', '夬', 'Guài', 'dui', 'qian', 'Açıkça söyleyip kararlı biçimde ayrılma. Çözümü şiddetle değil açıkça ve düzenle sunmak daha az direnç yaratabilir.'],
    ['Karşılaşma', '姤', 'Gòu', 'qian', 'xun', 'Beklenmedik bir karşılaşma. Her çekici şeye uymamak ve ilk izlenimi ölçüyle yorumlamak gerekebilir.'],
    ['Toplanma', '萃', 'Cuì', 'dui', 'kun', 'İnsanların ortak bir merkez etrafında toplanması. Güvenilir bir merkez ve ortak hazırlık, kalabalığı düzene çevirebilir.'],
    ['Yükselme', '升', 'Shēng', 'kun', 'xun', 'Yavaş ve kesintisiz bir yükseliş. Zemini ve zamanı doğru kullanan çaba, ağaç gibi kök salabilir.'],
    ['Bunalma', '困', 'Kùn', 'dui', 'kan', 'Kaynakların tükendiği, sözün geçmediği dönem. Dışarıdan destek aramak yerine içeride doğruluğu korumak yol gösterebilir.'],
    ['Kuyu', '井', 'Jǐng', 'kan', 'xun', 'Herkesi besleyen sabit kaynak. Kuyunun kendisi değişmez, ama çekilen su tazelenmeyi ve kovanın bakımını ister.'],
    ['Devrim', '革', 'Gé', 'dui', 'li', 'Kökten değişim. Doğru zamanda ve geniş güvenle yapılırsa meşru olur; aceleyle yapılan değişim direnç doğurabilir.'],
    ['Kazan', '鼎', 'Dǐng', 'li', 'xun', 'Dönüştüren kap. Elindekini olgunlaştırmak ve değerli bir amaç için kullanmak ana temadır.'],
    ['Gök Gürültüsü', '震', 'Zhèn', 'zhen', 'zhen', 'Sarsıntı ve korku. Şaşırtıcı bir olayda soğukkanlı kalan kişi, sarsıntıdan sonra daha berrak olabilir.'],
    ['Dağ', '艮', 'Gèn', 'gen', 'gen', 'Durma ve hareketsizlik. Hareketin ne zaman durması gerektiğini bilmek, beden ve zihni sakinleştirebilir.'],
    ['Yavaş Gelişim', '漸', 'Jiàn', 'xun', 'gen', 'Adım adım gelen gelişim. Evlilik ve meslek gibi kalıcı konularda sırayı atlamamak sonucu kalıcı kılabilir.'],
    ['Gelin Olan Kız', '歸妹', 'Guī Mèi', 'zhen', 'dui', 'İkincil bir konumdan ilişkiye girme. Rol ve beklentiler net değilse hayal kırıklığı çıkabilir; sınırları baştan konuşmak yararlı olur.'],
    ['Bolluk', '豐', 'Fēng', 'zhen', 'li', 'Zirve ve doluluk. Zirve kalıcı olmadığı için fırsatı gün tepedeyken, geç olmadan kullanmak gerekebilir.'],
    ['Gezgin', '旅', 'Lǚ', 'li', 'gen', 'Yabancı yerde, köklerden kopuk bir hâl. Mütevazı ve dikkatli olmak yeni çevrede saygı kazanmanın yolu olabilir.'],
    ['Rüzgâr', '巽', 'Xùn', 'xun', 'xun', 'Yumuşak ama sürekli nüfuz. Ani bir hamle yerine ısrarlı ve nazik yön vermek etkili olabilir.'],
    ['Göl', '兌', 'Duì', 'dui', 'dui', 'Paylaşılan neşe. Karşılıklı konuşma ve öğrenme keyif verir; ama yüzeysel keyif tek başına dayanak olmayabilir.'],
    ['Dağılma', '渙', 'Huàn', 'xun', 'kan', 'Katılaşmış bir şeyin dağılması. Ortak bir inanç ya da ritüel, dağılan bağları yeniden toplayabilir.'],
    ['Sınırlama', '節', 'Jié', 'kan', 'dui', 'Ölçü ve sınır koyma. Makul sınır özgürlüğü korur; aşırı sınır ise yıpratıcı olabilir.'],
    ['İç Gerçeklik', '中孚', 'Zhōng Fú', 'xun', 'dui', 'İçten gelen dürüstlük ve güven. Karşındakini etkilemenin yolu, önce içte gerçekten inanmak olabilir.'],
    ['Küçüğün Aşırılığı', '小過', 'Xiǎo Guò', 'zhen', 'gen', 'Küçük konularda dikkat, büyük hamlelerden kaçınma. Alçakgönüllü ve ayrıntıya özenli tavır korunmaya yarar.'],
    ['Tamamlanma', '既濟', 'Jì Jì', 'kan', 'li', 'Her şey yerine oturmuş görünüyor. Bu aşamada dikkat gevşerse düzen bozulabilir; bakım sürmeli.'],
    ['Tamamlanmamışlık', '未濟', 'Wèi Jì', 'li', 'kan', 'Geçişin sonunda ama henüz tamamlanmamış. Son adımda dikkatli olmak, işi bitirmenin en kritik yeri olabilir.']
  ];

  const HEX = R.map((r, i) => {
    const lines = TRI[r[4]].l.concat(TRI[r[3]].l); // alttan üste
    return { n: i + 1, ad: r[0], zh: r[1], py: r[2], up: r[3], lo: r[4], upN: TRI[r[3]].n, loN: TRI[r[4]].n, txt: r[5], lines };
  });
  const BY_LINES = {};
  for (const h of HEX) BY_LINES[h.lines.join('')] = h;

  /* Hekzagram figürü (SVG). lines: alttan üste; moving: değişen çizgi indeksleri (0–5). */
  function figure(h, opt) {
    opt = opt || {};
    const w = opt.w || 44, gap = 7, lh = 4, W = w, H = 6 * lh + 5 * gap, ys = [];
    let s = `<svg class="ic-fig" viewBox="0 0 ${W} ${H}" width="${opt.px || w}" role="img" aria-label="${h.n}. ${h.ad}">`;
    for (let i = 0; i < 6; i++) {
      const y = H - lh - i * (lh + gap), mv = opt.moving && opt.moving.includes(i), cls = mv ? ' class="mv"' : '';
      if (h.lines[i]) s += `<rect${cls} x="0" y="${y}" width="${W}" height="${lh}"/>`;
      else s += `<rect${cls} x="0" y="${y}" width="${W * 0.43}" height="${lh}"/><rect${cls} x="${W * 0.57}" y="${y}" width="${W * 0.43}" height="${lh}"/>`;
      ys.push(y);
    }
    return s + '</svg>';
  }

  /* Üç madeni para yöntemi: her çizgi için 6, 7, 8 ya da 9 (alttan üste). rnd: () => 0..1 */
  function cast(rnd) {
    const vals = [];
    for (let i = 0; i < 6; i++) { let t = 0; for (let k = 0; k < 3; k++) t += rnd() < 0.5 ? 2 : 3; vals.push(t); }
    const moving = vals.map((v, i) => (v === 6 || v === 9) ? i : -1).filter(i => i >= 0);
    const prim = BY_LINES[vals.map(v => (v === 7 || v === 9) ? 1 : 0).join('')];
    const rel = moving.length ? BY_LINES[vals.map(v => (v === 7 || v === 6) ? 1 : 0).join('')] : null;
    return { vals, moving, prim, rel };
  }

  return { HEX, TRI, BY_LINES, figure, cast };
});
