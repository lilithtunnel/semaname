/* 64 Gene Keys: her anahtar için Gölge → Hediye → Siddhi basamakları.
 * Anahtar numarası, Human Design kapı numarası ve I Ching hekzagram numarasıyla aynıdır.
 * Gölge / Hediye / Siddhi adları Richard Rudd’un “The Gene Keys” çalışmasındaki çerçeveye dayanır; açıklama cümleleri bu sitenin kendi yazımıdır. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GeneKeys = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // [Gölge, Hediye, Siddhi, açıklama]
  const R = [
    ['Entropi', 'Tazelik', 'Güzellik', 'Kalıpların donup dağıldığı durumdan, her an kendini yeniden yaratan bir tazeliğe geçiş; eski biçimin bıraktığı boşlukta özgün bir ifade belirir.'],
    ['Yersizlik', 'Yönelim', 'Birlik', 'Yönünü dışarıda arayıp kaybolmaktan, içte sezdiği yöne yerleşmeye geçiş; bir bütünün parçası olduğunu duymaya.'],
    ['Kaos', 'Yenilik', 'Masumiyet', 'Düzensizlik karşısındaki panikten, o düzensizliğin içinden yeni bir şey doğurmaya geçiş; yeniliği zorlamak yerine ona izin vermeye.'],
    ['Hoşgörüsüzlük', 'Anlayış', 'Bağışlama', 'Cevabı beklenen hızla bulamamanın tahammülsüzlüğünden, sorunun örüntüsünü kavramaya geçiş; anlayış bağışlamaya kapı açar.'],
    ['Sabırsızlık', 'Sabır', 'Zamansızlık', 'Her şeyin hemen olmasını isteyen acelenin yerini, doğal ritme güven alır; zaman bir baskı olmaktan çıkar.'],
    ['Çatışma', 'Diplomasi', 'Barış', 'Sınırların çarpıştığı çatışmadan, duyguyu bastırmadan söyleyebilen diplomasiye ve oradan iç huzura geçiş.'],
    ['Bölünme', 'Rehberlik', 'Erdem', 'Güç ve yönetim üzerine kutuplaşmadan, doğru zamanda yol gösterebilen sezgisel rehberliğe geçiş.'],
    ['Vasatlık', 'Üslup', 'Seçkinlik', 'Kalabalığa karışıp kendi sesini bastırmaktan, kendine özgü bir üsluba geçiş; ifadenin incelik taşıdığı yere.'],
    ['Atalet', 'Kararlılık', 'Yenilmezlik', 'Küçük adıma geçememenin ataletinden, ayrıntıya odaklanan ısrarlı kararlılığa; engellerin işlemediği bir sürekliliğe geçiş.'],
    ['Kendine Takılma', 'Doğallık', 'Var Oluş', 'Başkasının gözüyle kendini ölçüp yapmacık davranmaktan, kendin gibi davranmanın rahatlığına ve sadece var olmaya geçiş.'],
    ['Belirsizlik', 'İdealizm', 'Işık', 'Fikir ya da korkunun karanlığında kalmaktan, ideallerini paylaşılabilir kılmaya geçiş; ışığın doğrudan görülmesine.'],
    ['Kibir', 'Ayırt Etme', 'Arılık', 'Gösterişle kendini korumaktan, ne zaman ve nasıl konuşacağını bilen ayırt etme gücüne ve sade bir saflığa geçiş.'],
    ['Uyumsuzluk', 'Basiret', 'Empati', 'Dinlerken yargılayan ya da dağılan zihinden, başkasının hikâyesini tutarak dinleyebilen basirete ve derin empatiye geçiş.'],
    ['Taviz', 'Yetkinlik', 'Cömertlik', 'Doğru olmayan şeyle uzlaşmaktan, kendi yeteneğiyle işe yarayan yetkinliğe ve kaynağın akışa bırakıldığı cömertliğe geçiş.'],
    ['Donukluk', 'Çekim', 'Çiçeklenme', 'Aşırılık ve donukluk arasında gidip gelen ritimden, farklılığı kucaklayan bir çekime geçiş; her şey kendi çağında çiçek açar.'],
    ['Kayıtsızlık', 'Çok Yönlülük', 'Ustalık', 'Kendine güvensizlikten gelen kayıtsızlıktan, esnek ve çok yönlü beceriye geçiş; coşkunun ustalığa dönüşmesine.'],
    ['Kanaat', 'İleri Görüş', 'Her Şeyi Bilme', 'Her şeyi kendi çerçevesine sığdıran kanaatten, örüntüleri önceden gören ileri görüşe ve bütünü kavrayan zihne geçiş.'],
    ['Yargılama', 'Bütünlük', 'Kusursuzluk', 'Kendinde ve başkasında kusur aramaktan, kusuru iyileştirme isteğine geçiş; bütünlük kusursuzluğu zaten içinde taşır.'],
    ['Karşılıklı Bağımlılık', 'Duyarlılık', 'Fedakârlık', 'Yakınlık ihtiyacının bağımlılığa döndüğü kalıptan, ihtiyaçları fark eden duyarlılığa ve ortak iyilik için kendini bırakmaya geçiş.'],
    ['Yüzeysellik', 'Özgüven', 'Şimdideki Varlık', 'Gerçek anda olmayıp rol yapmaktan, şimdideki özgüvene ve sadece burada olmaya geçiş.'],
    ['Denetim', 'Otorite', 'Yiğitlik', 'Kontrol edilmekten ya da kontrol etme korkusundan, yetkiyi paylaşan meşru otoriteye ve cesaretin zarafetle birleştiği yere geçiş.'],
    ['Onursuzluk', 'Zarafet', 'Lütuf', 'Kendine ya da başkasına onursuzca davranmaktan, açık yürekle nazik iletişime ve sevginin lütuf olarak aktığı hâle geçiş.'],
    ['Karmaşıklık', 'Sadelik', 'Öz', 'Karmaşık anlatılarla gerçeği gizlemekten, söylemek istediğini sade sözlerle söylemeye ve özün yalın ifadesine geçiş.'],
    ['Bağımlılık', 'İcat', 'Sessizlik', 'Aynı düşünce ya da davranış döngüsüne dönüp durmaktan, döngüyü yeni bir şeye çevirmeye ve derin sessizliğe geçiş.'],
    ['Daralma', 'Kabul', 'Evrensel Sevgi', 'Kendini korumak için daralmaktan, olanı olduğu gibi kabul etmeye ve sınırsız sevgiye açılmaya geçiş.'],
    ['Gurur', 'Hüner', 'Görünmezlik', 'Başarıyı gösterme ya da şişirme eğiliminden, ikna eden hünere ve ardında iz bırakmayan görünmezliğe geçiş.'],
    ['Bencillik', 'Özgecilik', 'Benliksizlik', 'Kendini önceleyen bencillikten, başkasının ihtiyacını gözeten özgeciliğe ve benlik duygusunun çözüldüğü fedakârlığa geçiş.'],
    ['Amaçsızlık', 'Bütünlük', 'Ölümsüzlük', 'Hayatın anlamsız göründüğü amaçsızlıktan, sonluluğu kabul ederek bütünlüğe ve her anı tam yaşamaya geçiş.'],
    ['Yarım Gönüllülük', 'Taahhüt', 'Adanma', 'Yarım gönülle girişip kaçmaktan, tam taahhüde geçiş; bağlılığın bir yük değil akış olduğu duruma.'],
    ['Arzu', 'Hafiflik', 'Vecd', 'Hep bir sonraki arzuya koşan doyumsuzluktan, arzuyu fark edip hafifçe bırakabilmeye ve sevincin kendiliğinden gelmesine geçiş.'],
    ['Küstahlık', 'Liderlik', 'Alçakgönüllülük', 'Konumunu kanıtlama kibrinden, doğal etkiyle yol gösteren liderliğe ve alçakgönüllülükle hizmete geçiş.'],
    ['Başarısızlık', 'Muhafaza', 'Hürmet', 'Başarısızlık korkusundan, değerli olanı koruyan sağlam sezgiye ve geçmişe saygıyla bakmaya geçiş.'],
    ['Unutma', 'Zihin Uyanıklığı', 'Vahiy', 'Acı deneyimleri unutmaya çalışmaktan, onlardan ders çıkarmaya ve geri çekilince gelen berraklığa geçiş.'],
    ['Zorlama', 'Kuvvet', 'Heybet', 'Gücü bastırarak ya da zorlayarak kullanmaktan, güçle uyum içinde hareket etmeye ve sakin bir heybete geçiş.'],
    ['Açlık', 'Macera', 'Sınırsızlık', 'Yeni deneyime duyulan sürekli açlıktan, deneyimden öğrenen maceraya ve dünyayı deneyim alanı olarak duymaya geçiş.'],
    ['Çalkantı', 'İnsanlık', 'Şefkat', 'Duygusal kriz ve çalkantıdan, yaşantıyı insanlıkla bağ kurma kaynağı yapmaya ve başkasının acısına şefkate geçiş.'],
    ['Zayıflık', 'Eşitlik', 'Yumuşaklık', 'Kendi sınırlarını başkasına bırakan zayıflıktan, ilişkide eşit sorumluluk almaya ve sevgiyle gelen yumuşaklığa geçiş.'],
    ['Mücadele', 'Azim', 'Onur', 'Anlamsız mücadeleden, değerli bir şey için direnen azme ve onurun doğal olarak ortaya çıktığı yere geçiş.'],
    ['Kışkırtma', 'Dinamizm', 'Özgürleşme', 'Başkalarını kışkırtıp tepki toplamaktan, canlı bir dinamizme ve içsel özgürleşmeye geçiş.'],
    ['Tükenmişlik', 'Metanet', 'İlahi İrade', 'Tek başına yüklenmenin tükenmişliğinden, dinlenme ile çalışma arasında net karar vermeye ve iradenin kendiliğinden aktığı hâle geçiş.'],
    ['Hayal', 'Öngörü', 'Yayılım', 'Gerçekleşmeyen hayalde kaybolmaktan, geleceğe açık bir öngörüye ve yeni bir başlangıcın kendiliğinden yayılmasına geçiş.'],
    ['Beklenti', 'Bağsızlık', 'Kutlama', 'Sonuç beklentisiyle bağlanıp hayal kırıklığı yaşamaktan, bağsızlıkla büyümeye ve her döngünün bitişini kutlamaya geçiş.'],
    ['Sağırlık', 'İçgörü', 'İlham Anı', 'Kendi iç sesini duymayıp başkasının sesine uymaktan, kendiliğinden gelen içgörüye ve her şeyin bir anda yerine oturmasına geçiş.'],
    ['Müdahale', 'Takım Çalışması', 'Ortak Yönetim', 'Eski kalıpların ilişkileri bozmasından, doğru kişileri doğru rolde buluşturan takım çalışmasına ve ortak yönetime geçiş.'],
    ['Baskınlık', 'Sinerji', 'Kutsal Paylaşım', 'Başkası üzerinde hâkimiyet kurmaktan, ortak sinerjiye ve her bireyin bütün içinde değerli olduğu birliğe geçiş.'],
    ['Ciddiyet', 'Zevk', 'Esrime', 'Hayatı fazla ciddiye alıp bedenden kopmaktan, bedenin zevkini bulmaya ve her anın kutlamaya dönüştüğü hâle geçiş.'],
    ['Baskı', 'Dönüştürme', 'Başkalaşım', 'Anlamsızlık ve baskıdan, aynı deneyime başka bir yönden bakıp dönüştürmeye ve geçmişin yeniden anlamlanmasına geçiş.'],
    ['Yetersizlik', 'Beceriklilik', 'Bilgelik', 'Yeterince iyi olmadığı korkusundan, eldekini yaratıcı kullanan beceriklilikten bilginin derinleşip bilgelik olmasına geçiş.'],
    ['Tepkisellik', 'Devrim', 'Yeniden Doğuş', 'Eski ilkelerin tepkisel reddinden, kendi ilkesini ortaya koyan değişime ve özüne dönüşle gelen yeniden doğuşa geçiş.'],
    ['Yozlaşma', 'Denge', 'Ahenk', 'Kendi ve çevresinin değerlerini bozmaktan, dengeyi kuran sorumluluğa ve her şeyin ahenkle yerleştiği hâle geçiş.'],
    ['Telaş', 'Girişim', 'Uyanış', 'Beklenmedik olaylar karşısındaki telaştan, cesurca girişen inisiyatife ve sarsıntının uyanışa çevrilmesine geçiş.'],
    ['Gerginlik', 'Dizginleme', 'Dinginlik', 'Her şeyi birden yapma baskısından, bilinçli dizginlemeye ve derin bir dinginliğe geçiş.'],
    ['Olgunlaşmamışlık', 'Genişleme', 'Aşırı Bolluk', 'Başlamak için acele edip bitiremeyen olgunlaşmamışlıktan, yeni döngüleri başlatan genişlemeye ve bolluğa geçiş.'],
    ['Açgözlülük', 'İdeal', 'Yükseliş', 'Daha fazlasını isteyen açgözlülükten, büyümek için duyulan özleme ve yükselişin doğal bir sonuç olduğu hâle geçiş.'],
    ['Mağduriyet', 'Özgürlük', 'Özgürlük', 'Kendini koşulların mağduru görmekten, her duyguyu özgürce yaşama özgürlüğüne geçiş; özgürlüğün kendisi tek ve tam olarak duyulur.'],
    ['Dikkat Dağınıklığı', 'Zenginleştirme', 'Kendinden Geçiş', 'Dikkatin hikâyeler arasında dağılmasından, deneyimi anlatıyla zenginleştirmeye ve yaşantının kendinden geçiren bir zevke dönüşmesine geçiş.'],
    ['Huzursuzluk', 'Sezgi', 'Berraklık', 'Gelecek korkusuyla gelen huzursuzluktan, anlık sezgiyle akan güvene ve şimdi içinde berrak bir bilgiye geçiş.'],
    ['Hoşnutsuzluk', 'Canlılık', 'Saadet', 'Düzeltmeye çalıştığı şeyden duyduğu hoşnutsuzluktan, hayata duyulan canlılığa ve saf mutluluğa geçiş.'],
    ['Sahtelik', 'Yakınlık', 'Şeffaflık', 'Yakınlık korkusuyla duvar örmekten, açık yakınlığa ve hiçbir şeyin saklanmadığı şeffaflığa geçiş.'],
    ['Sınırlılık', 'Gerçekçilik', 'Adalet', 'Sınırlamaları yük sayıp bunalmaktan, sınırı gerçekçi kabul edip içinde yaratmaya ve doğru zamanda doğru şeyi yapan adalete geçiş.'],
    ['Zihinsel Dağılma', 'İlham', 'Kutsallık', 'Cevaplanamayan sorularla zihnin dağılmasından, gizemle barışıp ilham almaya ve gizemin kutsal olarak yaşanmasına geçiş.'],
    ['Zihne Hapsolma', 'Kesinlik', 'Tertemizlik', 'Zihnin ayrıntılarda boğulmasından, sözcüğü ve ayrıntıyı doğru kullanan kesinliğe ve söz ile işin tertemiz olduğu hâle geçiş.'],
    ['Şüphe', 'Sorgulama', 'Hakikat', 'Şüpheyle işi durdurmaktan, şüpheyi sorgulama gücüne çevirmeye ve sorunun kendisinin cevap olduğu hakikate geçiş.'],
    ['Karışıklık', 'Hayal Gücü', 'Aydınlanma', 'Çok fazla görüntü ve bilgi arasındaki karışıklıktan, hayal gücünü yaratıcı kullanmaya ve zihnin ışığa açılmasına geçiş.']
  ];
  const KEYS = R.map((r, i) => ({ n: i + 1, shadow: r[0], gift: r[1], siddhi: r[2], txt: r[3] }));

  // Aktivasyon dizisi: doğum anı ve Tasarım anı Güneş/Dünya kapıları
  const SPHERES = [
    ['life', 'Hayat İşi', 'pers', 'Sun', 'Bilinçli Güneş: kendini ifade etme ve dünyaya getirdiğin iş.'],
    ['evo', 'Evrim', 'pers', 'Earth', 'Bilinçli Dünya: gelişmek için çalıştığın, seni dengeye çeken öğrenme alanı.'],
    ['rad', 'Işıma', 'des', 'Sun', 'Tasarım Güneşi: beden ve çevreyle ilişkindeki dayanak; sağlık ve canlılık.'],
    ['pur', 'Amaç', 'des', 'Earth', 'Tasarım Dünyası: derindeki yönelim; hayat işine kalıcı zemin sağlayan itici güç.']
  ];

  return { KEYS, SPHERES };
});
