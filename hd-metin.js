/* Human Design: kapı adları, kanal adları ve merkez açıklamaları; bodygraph üzerine gelince açılan ipucu metni.
 * hd.js'in üstüne eklenir (HD.tip). Hekzagram yorumları iching.js'ten gelir. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./hd.js'), require('./iching.js'));
  else factory(root.HD, root.IChing);
})(typeof self !== 'undefined' ? self : this, function (HD, IC) {
  'use strict';
  if (!HD) return null;

  const GATE = { 1: 'Kendini İfade', 2: 'Yön', 3: 'Düzen', 4: 'Formüller', 5: 'Sabit Ritimler', 6: 'Sürtüşme', 7: 'Liderlik Rolü', 8: 'Katkı', 9: 'Odak', 10: 'Kendin Gibi Davranmak', 11: 'Fikirler', 12: 'İhtiyat', 13: 'Dinleyici', 14: 'Güç Becerileri', 15: 'Uçlar', 16: 'Beceri', 17: 'Görüş', 18: 'Düzeltme', 19: 'İstek', 20: 'Şimdi', 21: 'Denetim', 22: 'Zarafet', 23: 'Ayrıştırma', 24: 'Yeniden Düşünme', 25: 'Masumiyet Ruhu', 26: 'Pazarlıkçı', 27: 'Besleme', 28: 'Oyuncu', 29: 'Evet Demek', 30: 'Arzu', 31: 'Etki', 32: 'Süreklilik', 33: 'Geri Çekilme', 34: 'Güç', 35: 'Değişim', 36: 'Kriz', 37: 'Dostluk', 38: 'Direniş', 39: 'Kışkırtma', 40: 'Yalnızlık', 41: 'Daralma', 42: 'Büyüme', 43: 'İçgörü', 44: 'Uyanıklık', 45: 'Toplayıcı', 46: 'Bedenin Sevgisi', 47: 'Kavrayış', 48: 'Derinlik', 49: 'İlkeler', 50: 'Değerler', 51: 'Sarsıntı', 52: 'Hareketsizlik', 53: 'Başlangıçlar', 54: 'Hırs', 55: 'Ruh', 56: 'Uyarılma', 57: 'Sezgisel Berraklık', 58: 'Yaşam Sevinci', 59: 'Yakınlaşma', 60: 'Sınırlama', 61: 'İç Gerçek', 62: 'Ayrıntı', 63: 'Şüphe', 64: 'Karışıklık' };

  const CH = {
    '64-47': ['Soyutlama', 'Geçmiş yaşantıyı anlamlandırma baskısı: dağınık imgeleri bir hikâyeye çevirmeye çalışan zihin.'],
    '61-24': ['Farkındalık', 'Bilinmeyen üzerine düşünme ve aynı konuya dönme eğilimi; içgörüye yaklaşırken zihin dinlenmeyebilir.'],
    '63-4': ['Mantık', 'Kanıt arayan, örüntü kuran şüpheci zihin; “neden” sorusunu cevaplanabilir kılmak ister.'],
    '17-62': ['Kabul', 'Görüşü ayrıntıyla destekleyip düzenli biçimde ifade etme eğilimi.'],
    '43-23': ['Yapılandırma', 'Bir anda gelen içgörüyü ifade etmeye çalışan, sıra dışı ve bazen anlaşılması zor bir ses.'],
    '11-56': ['Merak', 'Fikirleri hikâye olarak anlatma ve dinleyiciyi uyarma eğilimi.'],
    '16-48': ['Dalga Boyu', 'Derin bir beceri ve ustalık arayışı; yeterince hazır olduğundan emin olmadan atılmama eğilimi.'],
    '20-57': ['Beyin Dalgası', 'Anlık sezgiyle “şimdi” içinde konuşma ve harekete geçme eğilimi.'],
    '20-10': ['Uyanış', 'Kendi gibi davranmanın anlık, doğal ifadesi.'],
    '20-34': ['Karizma', 'Anlık güç ve meşguliyetle ifade; yaptığı işte kendini ifade etme eğilimi.'],
    '31-7': ['Alfa', 'Başkalarını yönlendirme ve etkileme eğilimi; liderlik rolünün ses bulması.'],
    '8-1': ['İlham', 'Yaratıcı kendini ifade ve örnek olmak yoluyla katkı sunma eğilimi.'],
    '33-13': ['Tanık', 'Geçmişi dinleyip kayda alma, deneyimleri paylaşılabilir hikâyeye çevirme eğilimi.'],
    '35-36': ['Geçicilik', 'Yeni deneyimlere açlık; krizlerle öğrenme ve değişime meyil.'],
    '12-22': ['Açıklık', 'Duygusal ruh hâline göre konuşma biçimi; doğru anı beklemek önemli olabilir.'],
    '45-21': ['Para', 'Kaynakları kontrol altında tutma ve yönetme isteği.'],
    '25-51': ['Başlatma', 'Rekabetçi ve cesur; kendi yolunu bulmak için sarsıntıya girme eğilimi.'],
    '10-34': ['Keşif', 'Kendi inancına göre yaşama ve güçle harekete geçme eğilimi.'],
    '10-57': ['Mükemmel Biçim', 'Hayatta kalma ve uyum için sezgisel bir davranış biçimi.'],
    '15-5': ['Ritim', 'Doğal ritimlere uyum; düzenli akışlar ve rutinlerle işleyen bir yapı.'],
    '2-14': ['Vuruş', 'Yön duygusu ile güç becerisinin birleşmesi; kaynak ve yön bulma eğilimi.'],
    '46-29': ['Keşif ve Bağlılık', 'Bir deneyime bütün bedeniyle girip onu sonuna kadar götürme eğilimi.'],
    '26-44': ['Teslimiyet', 'Geçmiş deneyime dayalı iletişim ve pazarlık kabiliyeti; “biliyorum” duygusu.'],
    '40-37': ['Topluluk', 'Karşılıklı destek ve söz verme; emek ile dinlenme arasında dengeli ilişkiler.'],
    '50-27': ['Koruma', 'Değerleri ve aileyi besleme ve koruma sorumluluğu.'],
    '57-34': ['Güç', 'Sezgisel ve anlık güç; bedenin işaretlerini dinleyerek hareket etme eğilimi.'],
    '32-54': ['Dönüşüm', 'Başarı ve ilerleme için sürekli ve hırslı çaba.'],
    '28-38': ['Mücadele', 'Hayatın anlamı için direnç ve mücadele; uğruna savaşılacak bir amaç arayışı.'],
    '18-58': ['Yargı', 'Mükemmeliyet için eleştirel bakış; düzeltilebilecek şeyi görme ve iyileştirme eğilimi.'],
    '59-6': ['Eşleşme', 'Yakınlık kurma ve üreme; duygusal sınırla birlikte açılma ve kapanma eğilimi.'],
    '42-53': ['Olgunlaşma', 'Başlangıç ve döngü yaşantısı; her devrenin sonunda yeniden başlama eğilimi.'],
    '3-60': ['Mutasyon', 'Sınırlama içinde ani yenilik; düzen kırılıp yeniden kurulabilir.'],
    '9-52': ['Konsantrasyon', 'Ayrıntıya odaklanma ve sabır; sakinlik içinde derinlik kazanma eğilimi.'],
    '19-49': ['Sentez', 'Duygusal ve maddi ihtiyaçlar üzerinden yakın bağlar ve ilkeler oluşturma.'],
    '39-55': ['Duygusallık', 'Ruh hâlinin yükselip alçalması; hassasiyet ve yaratıcı duygu dalgası.'],
    '41-30': ['Tanınma', 'Yeni deneyim arzusu; duygusal beklentinin hayal ile deneyim arasında dolaşması.']
  };

  const CENTER = {
    head: ['Baş', 'İlham ve “cevaplanmak istenen soru” alanı.', 'sabit bir ilham kaynağı var; sorulara kendi yolundan bakma eğilimi olabilir.', 'başkalarının sorularını ve merakını yüklenme eğilimi olabilir; her soruyu çözmek zorunda hissetmemek öğrenme alanı sayılır.'],
    ajna: ['Ajna', 'Düşünceyi işleme, kavramsallaştırma ve fikir kurma alanı.', 'düşünce biçimi sabit; fikir kurma ve değerlendirme yöntemi tutarlıdır.', 'farklı bakış açılarına esnek; “kesin bilmek” baskısı hissedilebilir.'],
    throat: ['Boğaz', 'Konuşma, ifade ve eyleme dönüştürme; diğer merkezlerin dışarı çıkış noktası.', 'ifade biçimi tutarlı; kendi sesini bulması kolay olabilir.', 'dikkat çekmek için konuşma baskısı hissedilebilir; sessiz kalıp doğru anı beklemek öğrenme alanıdır.'],
    g: ['G (Kimlik)', 'Kimlik, yön ve sevgi alanı.', 'sabit bir kimlik ve yön duygusu var; ortamdan bağımsız ilerleyebilir.', 'yön ve kimlik duygusu ortama ve insanlara göre kayabilir; doğru yer ve çevre önem kazanır.'],
    heart: ['Yürek (Ego)', 'İrade, değer görme, söz ve taahhüt alanı.', 'sözünü tutma ve irade tutarlı; kendi değerinden emin olma eğilimi var.', 'değerini kanıtlama ihtiyacı sık hissedilebilir; söz verirken aşırıya kaçmamak yararlıdır.'],
    spleen: ['Dalak', 'Sezgi, bağışıklık, sağlık ve anlık güvenlik duygusu.', 'içgüdüsel bilgi sabit; tehlikeyi sezme tutarlı olabilir.', 'zararlı olandan ayrılmak zor olabilir; eski alışkanlıklara tutunma eğilimi vardır.'],
    solar: ['Duygusal merkez', 'Duygular ve duygusal dalga; ruh hâlinin yükselip alçalması.', 'duygusal dalgalanma sabit; karar için zaman tanımak yararlı olabilir.', 'çevrenin duygusunu kendi duygusu sanma ve çatışmadan kaçınma eğilimi olabilir.'],
    sacral: ['Sakral', 'Yaşam gücü, çalışma kapasitesi ve cinsel güç.', 'güvenilir ve yenilenen bir güç var; uğraşırken verimli olma eğilimi.', 'ne zaman yeterli olduğunu ayırt etmek zor olabilir; sınır çizmek önem kazanır.'],
    root: ['Kök', 'Baskı, adrenalin ve harekete geçiren itici güç.', 'baskıyı sabit bir tempoyla yönetme eğilimi.', 'dış baskıyı yüklenme ve “bir an önce bitireyim” acelesi hissedilebilir.']
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const gl = g => g.gate + '.' + g.line;

  /* kind: 'center' | 'ch' | 'gate'; id: merkez anahtarı, '43-23' ya da kapı numarası; h: HD.compute sonucu */
  function tip(kind, id, h) {
    if (kind === 'center') {
      const c = CENTER[id]; if (!c) return '';
      const def = h.defCenters.includes(id), n = h.defined.filter(x => x.ca === id || x.cb === id).length;
      return `<b>${esc(c[0])} merkezi · ${def ? 'tanımlı' : 'açık'}</b><p>${esc(c[1])}</p><p>${def ? 'Tanımlı' : 'Açık'}: ${esc(def ? c[2] : c[3])}</p>${def ? `<p class="s">${n} tanımlı kanal bu merkezden geçiyor.</p>` : ''}`;
    }
    if (kind === 'ch') {
      const ch = CH[id]; if (!ch) return '';
      const [a, b] = id.split('-').map(Number), on = h.defined.some(c => c.a === a && c.b === b), pa = h.pg.concat(h.dg);
      const have = [a, b].filter(g => pa.includes(g));
      const s = on ? 'Tanımlı: iki kapı da etkin, kanal sürekli çalışıyor.' : have.length ? `Tanımsız: yalnız ${have[0]}. kapı etkin; karşı kapı ${have[0] === a ? b : a} başka insanlardan ya da geçişlerden gelince kanal geçici olarak oluşur.` : 'Tanımsız: iki kapı da etkin değil.';
      return `<b>Kanal ${a}–${b} · ${esc(ch[0])}</b><p class="s">${esc(CENTER[HD.CENTER_OF[a]][0])} – ${esc(CENTER[HD.CENTER_OF[b]][0])}</p><p>${esc(ch[1])}</p><p>${esc(s)}</p>`;
    }
    if (kind === 'gate') {
      const g = +id, hx = IC && IC.HEX[g - 1], act = (set, lab) => HD.BODIES.filter(b => set[b].gate === g).map(b => `${HD.BODY_TR[b]} ${gl(set[b])}`).join(', ');
      const p = act(h.pers, 'Doğum'), d = act(h.des, 'Tasarım');
      const use = (p ? `<p><span class="k">Doğum:</span> ${esc(p)}</p>` : '') + (d ? `<p><span class="k pd">Tasarım:</span> ${esc(d)}</p>` : '');
      return `<b>Kapı ${g} · ${esc(GATE[g])}</b><p class="s">${esc(CENTER[HD.CENTER_OF[g]][0])} merkezi${hx ? ' · ' + g + '. hekzagram: ' + esc(hx.ad) : ''}</p>${use || '<p class="s">Bu kapı sende etkin değil.</p>'}${hx ? `<p>${esc(hx.txt)}</p>` : ''}`;
    }
    return '';
  }

  HD.GATE = GATE; HD.CH = CH; HD.CENTER_TIP = CENTER; HD.tip = tip;
  return HD;
});
