/* Semaname — Mitoloji, Dekan ve 4 Zodyak sekmelerinin metin verisi (yalnızca veri; hesap app.js'te).
   Anahtar kelimeler çalışma tablosundan kendi Türkçemizle yeniden yazıldı. Sıra: Koç 1. yüz … Balık 3. yüz (36 satır). */
window.SEM_METIN = (function () {
  'use strict';
  /* Altı yüz tablosu: her biri 36 kısa tarif */
  const YUZ = {
    MC: {
      ad: 'Ruh yolu', gez: 'Tepe noktası (MC)', ne: 'İçsel benlik, kariyer yönü ve hedefler',
      t: ['Cesur girişimler', 'Soylu ilham', 'Öncü yaratım', 'Çarpıcı estetik', 'Toplumsal idealizm', 'Bağımsız otorite',
        'Çeşitliliğin genişlemesi', 'Tutkulu iletişim', 'Özgünlüğün değeri', 'Hırslı çekicilik', 'Bilinçaltı yansımalar', 'Toplumsal yankı',
        'Dramatik denetim ve kurallar', 'Gösterişli genişleme', 'İlerici tutumlar', 'Otoriter nesnellik', 'Kusursuzluğa giden yol', 'İçgörünün uygulanması',
        'Ayırt eden zihin', 'Güzellik ve toplumsal otorite', 'Bütünlük ve dürüstlük yolu', 'Yoğun dönüşüm', 'Güç araştırması', 'Toplumsal sınırlar',
        'Fikirleri uyumlama', 'Geniş görüşlü vizyon', 'Kuralları gözden geçirme', 'Toplumsal ve düşünceli denge', 'Odaklı ifade', 'Yapıcı başarılar',
        'Yaratıcı deney', 'Tuhaf ve özgün fikirler', 'Beklenmedik biçimler', 'Büyüyen ilham', 'Zengin hayal gücü ve idealizm', 'İdealist hareket']
    },
    Jupiter: {
      ad: 'Genişleme yolu', gez: 'Jüpiter', ne: 'Büyüme, felsefe ve anlam arayışının biçimi',
      t: ['Kaşif öncü', 'Vizyoner kahraman', 'İdeoloji kurucusu', 'Pratik filozof', 'Kavram kurucusu', 'Düşünceli stratejist',
        'Zeki biçimlendirici', 'Öngörülemez çok yönlü', 'Hayalperest bilgiç', 'Toplum koruyucusu', 'Bilge geliştirici', 'Fikir avcısı',
        'Filozof sanatçı', 'Sahnenin fatihi', 'Yüksek hakikatin savaşçısı', 'Anlam sorgulayıcısı', 'Yaratıcı kaşif', 'Zirveyi gerçekleştiren usta',
        'İlham veren yargıç', 'Becerikli diplomat', 'Denge ustası', 'Yoğun düşünür', 'Tantrik vaiz', 'Karanlık alanların araştırmacısı',
        'Bilgi yöneticisi', 'Karşıtları bütünleştiren', 'Coşkulu mükemmelleştirici', 'İçgörüyü uygulayan', 'Büyük projelerin düzenleyicisi', 'Güçlü elçi',
        'Alışılmışın dışında arayıcı', 'Disiplinli köprü kurucu', 'Cesur biçim değiştirici', 'Düş mimarı', 'Özgüvenli gökyüzü yürüyücüsü', 'İdealist maceracı']
    },
    Venus: {
      ad: 'Çekim ve ifade stili', gez: 'Venüs', ne: 'Çekicilik, estetik ve ilişkide görünme biçimi (dişil arketipler)',
      t: ['Manyetik kahraman', 'Görkemli kraliçe', 'Baştan çıkaran kontes', 'Çekici hazcı', 'Karşı konulmaz mürebbiye', 'Zarif ve dengeli ayartıcı',
        'Çekici entelektüel', 'Çok yönlü peri', 'Öngörülemez sanatçı', 'Sevimli koruyucu', 'Oyunbaz prenses', 'Işıltılı danışman',
        'Saygın imparatoriçe', 'Dramatik kontes', 'Kışkırtıcı sahne insanı', 'Becerikli yönetici', 'Göz alıcı mükemmeliyetçi', 'Etkileyici uzman',
        'Popüler büyüleyici', 'Heyecan uyandıran ayartıcı', 'Stil kraliçesi', 'Tutkulu vamp', 'Yoğun prenses', 'Ölümcül illüzyonist',
        'Hayal gücü zengin avcı', 'Duyarlı koruyucu', 'Yaratıcı arayıcı', 'Duyusal eylem insanı', 'Zarif düzenleyici', 'Güçlü yönetici',
        'Ayartıcı asi', 'Büyüleyici vizyoner', 'Gizemli özgürleştirici', 'İlham veren deniz kızı', 'Sezgisel diva', 'Romantik idealist']
    },
    Saturn: {
      ad: 'Düzenin anlamı', gez: 'Satürn', ne: 'Yapı, disiplin, otorite ve sorumlulukla kurulan ilişki',
      t: ['Otoriter devrimci', 'Atılım ustası', 'İlham veren aktivist', 'Becerikli planlayıcı', 'Düzenli yönetici', 'Kriz uzmanı',
        'Seçenekleri çözümleyen', 'Çelişkileri bütünleştiren', 'Karşıt görüşü sınayan', 'Nesnellik arayıcısı', 'Koruma denetçisi', 'Eleme ustası',
        'Sınır araştırmacısı', 'İdealin taşıyıcısı', 'Koşulların değerlendiricisi', 'Usul uzmanı', 'Disiplinli mükemmeliyetçi', 'Sonuç ustası',
        'Müzakere ve düşünme ustası', 'Önde gelen arabulucu', 'Evrensel yasaların uzmanı', 'Sapma denetçisi', 'Engellerin araştırmacısı', 'Gizli olanın müfettişi',
        'Net tutum yaratıcısı', 'Yön arayıcısı', 'Baskıyı terbiye eden', 'Nesnel eleştirmen', 'Yapı biçimlendirici', 'İçgörülü yönetici',
        'Yenilikçi otorite', 'İkilik uzmanı', 'Bölünmeyi araştıran', 'Görünmez yasaların çözümleyicisi', 'Yüce âlemlerin kapı bekçisi', 'İdeal arayıcısı']
    },
    Mars: {
      ad: 'Eylem stili', gez: 'Mars', ne: 'İrade, mücadele ve tutkunun harekete geçiş biçimi',
      t: ['Egemenlik, sınırları genişletme', 'Yaratım, onurlu eylem', 'Tamamlama, parıltı', 'Dürtüsel eylem, yoğun ifade', 'Başarılı vizyon, gözden geçirme', 'Kavrayış, aşırılık',
        'Pratik zihin, çabukluk', 'Strateji kurma, keskinlik', 'Adalet arayışı, dizginlenmeyen tutku', 'Genişleyen eylem, bereket', 'Bilgi yolu, gizli çatışmalar', 'Koruma, başarı açlığı',
        'Rekabet, yüksek hırs', 'Zafere giden yol, yayılan ışık', 'Şiddetli coşku, çoğaltma', 'Eşitlik yolu, dakiklik', 'Yüksek kesinlik, sıkılık', 'Yeniden inşa, hatayı görme',
        'Adaleti uygulama, denge', 'Adanmışlık, dürüstlük', 'İnceltme, tutkuda ustalaşma', 'Cesur eylem, hızlı gerçekleştirme', 'Kararlılık, ifşa', 'Yardım, derin tefekkür',
        'Dinamizm, fikir hızı', 'Üstesinden gelme, mücadeleci ruh', 'Büyük girişim, aşırı ısınma', 'Hırsı gerçekleştirme, berraklık', 'Etkinlik, sonuca bağlama', 'Öne çıkarma, gerçekleştirme bilgeliği',
        'Özgürlük arayışı, özel eylem', 'İçgörü yolu, ayrışma', 'İsyan, bilgelik pınarı', 'Hızlı akış, gizli faaliyet', 'Alışılmadık çözümler, çözümleme', 'İdealizm arayışı, aşırılık']
    },
    Mercury: { ad: 'Zihin yüzü', gez: 'Merkür', ne: 'Zihnin çalışma biçimi; dekanın burcu ve yöneticisiyle okunur', t: null }
  };
  /* Merkür: burç anahtarı (burç sırası) ve zihinsel özellikler */
  const BURC_ANAHTAR = [
    ['Uygulama', 'girişimcilik, cesaret, anlık tepki, buluş, cüret, sabırsızlık, öncülük'],
    ['Temellendirme', 'inat, kararlılık, şefkat, konfor, pratiklik, mantık, sözlü ifade, yapıcılık'],
    ['İfade', 'zihinsel, çok yönlü, değişken, huzursuz, bilgilendirici, hareketli, yazınsal, öğretici'],
    ['Gözlem', 'kamusal, evcil, duyarlı, dalgalı, siyasi, sezgisel, adanmış, yurtsever, koruyucu'],
    ['Sunum', 'dramatik, yaratıcı, oyuncu, tiyatral, soylu, ateşli, baskın, gösterişli, cömert'],
    ['Çözümleme', 'ayrıntıcı, iş odaklı, kesin, mükemmeliyetçi, düzenli, çalışkan, eleştirel'],
    ['Takas', 'insan odaklı, sosyal, dengeli, diplomatik, sanatsal, simetrik, tasarımcı, arabulucu'],
    ['Araştırma', 'gizemli, güçlü, yenileyici, kontrolcü, dönüştürücü, nüfuz edici, büyüleyici, dogmatik'],
    ['Yayma', 'geniş görüşlü, soyut düşünen, genişleyen, abartan, dinî, özgüvenli, yabancı kültürlere açık, hukukî, iyimser'],
    ['Gerçekleştirme', 'koruyucu, iş odaklı, statü bilinçli, hedefe kilitli, resmî, pratik, karamsar, kendi kendini yetiştiren, sabırlı'],
    ['Reform', 'bilimsel, devrimci, elektrikli, okült, asi, rasyonel, ilerici, insancıl, alışılmışın dışında'],
    ['İçe bakış', 'ruhsal, idealist, soyut, yanılsamaya açık, müzikal, sanatsal, belirsiz, gizli, hayal gücü zengin']
  ];
  /* Keldani sırasıyla yüz yöneticisi: yüz no % 7 */
  const YUZ_YON = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'];
  const YON_ETKI = {
    Moon: 'Hayal gücünü, bilinçaltını, uyum yeteneğini ve popülerliği artırır.',
    Sun: 'Yaratımı, iradeyi, onuru ve otoriteyi artırır.',
    Mercury: 'Çevikliği, sözlü ifadeyi, düşünce sürecini ve zihinsel canlılığı artırır.',
    Venus: 'Sosyal becerileri, yaratıcılığı, çekimi ve güzellik ifadesini artırır.',
    Mars: 'Hareketi, tutkuyu, cesareti ve gücü artırır.',
    Jupiter: 'Genişlemeyi, bolluğu, felsefeyi ve başarıyı artırır.',
    Saturn: 'Disiplini ve düzeni (ya da isyanı), statüyü ve bilgeliği artırır.'
  };

  /* Gezegen sıralaması: sırayla Ay … Plüton, döngünün başında/sonunda ne öne çıkar */
  const SIRA = {
    Moon: 'popülerlik, alıcılık, sezgi, duygu, yuva, uyum yeteneği, kamuoyunun tepkisi',
    Sun: 'liderlik, otorite, yaratıcılık, canlılık, onur, öne çıkma, risk alma',
    Mercury: 'iletişim, düşünme, yazma, hareketlilik, haber, gerginlik, kamuoyu',
    Venus: 'sosyallik, sanat, güzellik, duygu, iş birliği, çekim, stil, barış, uyum',
    Mars: 'coşku, tutku, çalışma, beden becerisi, öfke, güç, cesaret, cinsellik, rekabet',
    Jupiter: 'genişleme, seyahat, yüksek bilgi, inanç, adalet, büyük işler, gelişim',
    Saturn: 'sorumluluk, öğretme, geçmiş deneyim, yük, yönetim, yasa, otorite, sanayi',
    Uranus: 'buluş, yeni başlangıç, sürpriz, özgünlük, bağımsızlık, isyan, sezgisel görü, ani yıkım',
    Neptune: 'ilham, idealizm, hayal gücü, ritim, psişik duyarlılık, romantizm, sırlar, aldanma, belirsizlik',
    Pluto: 'büyük güç, bilim, araştırma, gizli bilgi, olgunlaşma, dönüşüm, yıkım, köklü değişim'
  };

  /* Yaşam yolu sayısı ve açı eşleşmesi: [sayı, açı adı, derece listesi, ek açı (11/22/33), anahtar] */
  const YASAM = {
    1: ['Kavuşum', [0], 0, 'yaratım, liderlik, benzersizlik'],
    2: ['Karşıt', [180], 0, 'iş birliği, denge, sezgi'],
    3: ['Üçgen', [120], 0, 'yaratıcılık, özgüven, bağlantılar'],
    4: ['Kare', [90], 0, 'sıkı çalışma, içsel bilgelik, yapı'],
    5: ['Beşli (kuintil)', [72], 0, 'özgürlük, macera, buluş'],
    6: ['Sekstil', [60], 0, 'hizmet, adanmışlık, öğretme'],
    7: ['Yedili (septil)', [360 / 7], 0, 'mistisizm, içsel bilgi, evrim'],
    8: ['Yarım kare ve bir buçuk kare', [45, 135], 0, 'örgütleme, içsel güç, öz disiplin'],
    9: ['Dokuzlu (novil)', [40], 0, 'idealizm, misyon, ilahi bilgelik'],
    11: ['Karşıt, artı onbirlik açı', [180], 360 / 11, 'maneviyat, yüksek ideal, vizyon'],
    22: ['Kare, artı yirmiikilik açı', [90], 360 / 22, 'yüksek potansiyel, gerçekleştirme, küresel etki'],
    33: ['Sekstil, artı otuzüçlük açı', [60], 360 / 33, 'ilham, şefkat, şifa']
  };

  /* Ay–Güneş evrelerine tarot / numeroloji eşleşmeleri CV_MOONX'te (app.js). Mitolojik tanrı çiftleri CV_MYTH'te. */

  /* Kahramanın yolculuğu: gezegen → [geçmiş/şimdi kimliği, anahtarlar, gidilecek yer, yolda yaşanan] */
  const KAHRAMAN = {
    Moon: ['Kurtarıcı / Yoldaş', 'başkasına destek, popülerlik, sezgi, ihanet', 'Denize doğru / Büyülü akıntı', 'Dalgalanan bir alan: kahraman duygularıyla uyum kurmayı ve onlarla yüzleşmeyi öğrenir; sezgi ve bilinçaltı onu çok uzağa, hatta geniş kitlelere taşıyabilir.'],
    Mercury: ['Çok yönlü / Ağ kurucu', 'bilgi, bedende ve zihinde hareketlilik, toplumsal farkındalık, kişisel kazanç', 'Dünyalar arası / Hazine adası', 'Kararsız bir alan: kahraman durmadan çalışır, gerilir; engellere rağmen önemli bilgiyi ulaştırmak zorundadır.'],
    Venus: ['Sanatçı / Arabulucu', 'yaratıcılık, müzakere, şefkat, gizli güdü', 'Kutsal havuz / Sanatçının atölyesi', 'Büyüleyici bir alan: kahraman gerçek güzellikle kişisel tatmin arasında seçim yapar; gerçek güzellik sonsuz imkân açar.'],
    Mars: ['Savaşçı / Yaratıcı', 'güç, yaratım, tutku, saldırganlık', 'Savaş alanı / Başmimarın çadırı', 'Rekabet alanı: kahraman gücünün farkına varır; zamanla gerçek cesaretin, tutkuyu yaratıma çevirmek olduğunu kavrar.'],
    Jupiter: ['Arayıcı / Öğretmen', 'macera, hakikat, bilgi, bağlanamama', 'Kurak çöl / Yeni dünyalar', 'Keşfedilmemiş alan: hedef yoksa yolculuğun anlamsızlaştığını görür; bu yüzden kendini daha yüce amaçlara adar.'],
    Saturn: ['Usta / Münzevi', 'disiplin, bilgelik, pratik ifade, yanlış öğretme', 'Yasak dağlar / Altın saray', 'Önemli bir bölge: kahraman engellerle yüzleşir; zirveye ancak sorumluluk ve disiplinle çıkılacağını anlar.'],
    Uranus: ['Vizyoner / Asi', 'içgörü, özgürlük, yeni sistem, tiranlık', 'Fırtına tarlaları / Mucidin laboratuvarı', 'Sürpriz alanı: öngörülemez sınavlar gelir; kahramanın aklına yeni, yenilikçi fikirler düşer.'],
    Neptune: ['Mistik / Şifacı', 'hayal gücü, idealizm, şifa, bağımlılık', 'Hayalet diyarı / Düşler tarlası', 'Tuhaf bir alan: görünmeyen görünür olur; kahraman şaşırır ve/veya ilham alır, ideal olanın etkisine girer.'],
    Pluto: ['Simyacı / Cin çıkarıcı', 'güç, özel yetenek, büyü, yıkım', 'Ejderhanın ini / Büyücünün odaları', 'Tehlikeli bölge: kahraman en büyük korkularıyla ve iblisleriyle yüzleşir; güç ve büyü hakkında çok şey öğrenir.']
  };

  /* Harita arketipleri: [ad, gezegenler, rol] */
  const ARKETIP = [
    ['Kahraman', ['Moon', 'Sun'], 'Hikâyenin başında kahraman Ay’dır, sonra Güneş’le birleşir. İkisi (ve aralarındaki orta nokta) birlikte gerçek kimliğe dair ipucu verir.'],
    ['Eşik bekçisi', ['Venus', 'Mars'], 'Rakiptir; kahramanı sınar, gelişimini neyin tıkadığını gösterir ve aslında ona yardım eder. Çoğunlukla kahramanla aynı cinsiyetin gezegeni olur: kadın için Venüs, erkek için Mars.'],
    ['Akıl hocası', ['Jupiter'], 'Kahramana bilgi aktarır; bilge, esprili, “karanlık” ya da içsel olabilir; birden fazla akıl hocası bulunabilir.'],
    ['Haberci', ['Mercury'], 'Önemli değişimleri duyurur ve harekete geçirir; kahramanı motive eder.'],
    ['Şekil değiştirici', ['Mars', 'Venus', 'Neptune'], 'Hoş ya da nahoş değişimler getirir; ilişkide yansıtmanın kurulduğu alandır. Çoğunlukla karşı cinsiyetin gezegeni (kadın için Mars, erkek için Venüs) ve Neptün.'],
    ['Gölge', ['Saturn', 'Pluto'], 'Başlıca ayartma ve sınavdır; kahramanın yok etmesi, yani aşması gereken düşmanlar.'],
    ['Düzenbaz', ['Mercury', 'Uranus'], 'İlginç karakterlerdir; beklenmedik değişim getirirler ve kahraman kendini “üstün” hissetmeye başlayınca devreye girerler.']
  ];

  /* Dört zodyak katmanı */
  const KATMAN = [
    { k: 'helio', ad: 'Heliosentrik', katman: 'Güneş', duzey: 'Bilinç ve yüksek benlik', not: 'Gezegenlerin Güneş’ten görünen konumu; Dünya’dan görünen değil, sistemin merkezinden bakış. Zodyak Fagan–Allen sidereal zodyağıdır; ev yoktur, daire 0° Koç’tan başlar.' },
    { k: 'sidereal', ad: 'Sidereal', katman: 'Uzay', duzey: 'Karmanın tamamlanması; ruh düzeyi', not: 'Burçlar sabit yıldızlara göre ölçülür, yani tropikal konumdan ayanamşa (şu an yaklaşık 24°) çıkarılır. Tropikalden çoğunlukla bir önceki burca kayar.' },
    { k: 'tropik', ad: 'Tropikal', katman: 'Zaman', duzey: 'Mevcut enkarnasyon; kişilik düzeyi', not: 'Batı astrolojisinin olağan zodyağı: 0° Koç, ilkbahar noktasında başlar. Eşit evler ya da bütün burç evleri nesnel koşulları, Plasidus ve Koch öznel bakışı anlatır.' },
    { k: 'draconic', ad: 'Drakonik', katman: 'Ay', duzey: 'Ruh sözleşmeleri; aile ve kalıtım düzeyi', not: 'Zodyak Kuzey Düğüm’den başlatılır; ruhun eğilimi olarak okunur ve tropikal katmanla karşılaştırılır.' }
  ];

  const NAKSHATRA = ['Aşvini', 'Bharani', 'Krittika', 'Rohini', 'Mrigaşira', 'Ardra', 'Punarvasu', 'Puşya', 'Aşleşa', 'Magha', 'Pürva Palguni', 'Uttara Palguni', 'Hasta', 'Çitra', 'Svati', 'Vişaka', 'Anuradha', 'Jyeştha', 'Mula', 'Pürva Aşadha', 'Uttara Aşadha', 'Şravana', 'Dhanişta', 'Şatabişa', 'Pürva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];

  /* Mitoloji sayfasının okur metinleri. Her evre: [kişisel başlık, kişisel gövde, kişisel soru, genel başlık, genel gövde, genel soru].
     Tanrı ve tanrıça tarifleri (ansiklopedik) kartın gerekçe katmanında kalır; burada yalnız yorum vardır. */
  const MIT = {
    AY: [
      ['Önce içinden gelen hamleyi yapıp sonra yolu bulan biri olabilirsin',
        'Bir şeye başlarken plan beklemeden, içinden geldiği gibi atılan biri olabilirsin; ne istediğin ve sevilmek istediğin çoğu zaman ilk adımı belirler. Hikâyende iki figür var: Zeus işi başlatan irade, Afrodit çekimle açılan kapı. Armağanı ilk adımı cesaretle atabilmek; gölgesi biçim gelmeden yorulmak ya da vazgeçmek.',
        'Son başlattığın şeyi içinden gelen bir dürtü mü başlattı, yoksa bir plan mı?',
        'Yeni bir sayfa açılıyor, biçimi henüz yok',
        'Ay–Güneş çevriminin başındayız: yön belli, biçim henüz yok. Zeus’un başlatan iradesi ile Afrodit’in çekimi bu günlerin tonu; içinden geldiği gibi atılan adımlar kolay yol alabilir. Gölgesi, biçim gelmeden yorulmak.',
        'Bu günlerde içinden gelip henüz adını koyamadığın bir başlangıç var mı?'],
      ['Kendi yolunu kurcalayarak bulan, iki dünya arasında dolaşan biri olabilirsin',
        'Yeni bir şeye başlarken eskiyle sürtüşüyor, kararlılığını sınıyor olabilirsin; farklı olmak ve kendine ait bir iç dünya kurmak senin için önemli. Hikâyende Hermes merakıyla yol açan, Persephone iki dünya arasında gidip gelen taraf. Armağanı kendi yolunu bulabilmek; gölgesi hep arada kalarak aidiyeti ertelemek.',
        'Hangi ortamda kendini “ne içeride ne dışarıda” hissediyorsun ve bu sana ne veriyor?',
        'Yeni olan eskiyle sürtüşüyor, kırılgan ama diri',
        'Tohum toprağı zorluyor; yeni olan henüz kırılgan ve eskiyle sürtüşüyor olabilir. Hermes’in merakı ile Persephone’nin iki dünya arası gidip gelişi bu günlerin tonu. Vazgeçmeden kurcalayanlar yol buluyor olabilir.',
        'Bu günlerde hangi eski alışkanlık yeni başlayanı zorluyor?'],
      ['Önce işe atılıp sonra ne için uğraştığını anlayan biri olabilirsin',
        'Bir işe önce atılıp sonra ne için uğraştığını anlayan biri olabilirsin; emeğinin gözle görülür bir yer edinmesi senin için çoğu zaman her şeyden önemli. Hikâyende Ares “başlıyorum” diyen taraf, Demeter yaptığını besleyip korumaya çalışan. Armağanı hamleyi emeğe çevirebilmek; gölgesi her şeyi tek başına sırtlamak.',
        'Son zamanlarda neye atıldın ve onu kim besliyor?',
        'Karar anı: kurulacak mı yıkılacak mı, seçim gerekiyor',
        'Karar evresi: kurulan ya da yıkılan şey için artık seçim gerekiyor olabilir. Ares’in atılganlığı ile Demeter’in besleyen emeği bu günlerin tonu; başlamak kolay, sürdürmek emek istiyor. Neyin yer edineceği bu günlerdeki seçimlerle belli oluyor.',
        'Bu günlerde başlattığın hangi şeyi gerçekten sürdürmek istiyorsun?'],
      ['Ustalığı ayrıntıda arayan, eksiğini görüp düzelten biri olabilirsin',
        'Bir şeyi öğrenip eksiğini düzelterek ilerleyen, aklını zanaat gibi kullanan biri olabilirsin; ince ayar ve hazırlık senin hâlin. Hikâyende Apollon ölçü ve bilgi, Athena strateji ve ustalık. Armağanı sabırla olgunlaştırmak; gölgesi “daha hazır değilim” diyerek sahneye çıkmayı ertelemek.',
        'Hazır olmadığını düşünüp ertelediğin bir şey var mı?',
        'Ayrıntıda olgunlaşma, ince ayar ve hazırlık',
        'Kurulan şey ayrıntıda olgunlaşıyor: bu günler düzeltme, ince ayar ve hazırlık için uygun olabilir. Apollon’un ölçüsü ile Athena’nın stratejisi öne çıkıyor. Acele edenler eksiği gözden kaçırabilir; sabırla çalışanlar sonuca yaklaşıyor olabilir.',
        'Bu günlerde hangi işi biraz daha incelemek ona iyi gelir?'],
      ['Ortaya koyduğun eserle görünür olmayı öğreniyor olabilirsin',
        'Emeğinin sonucunun göründüğü an senin için belirleyici olabilir; hem ustalığın hem kusurun ortaya çıkıyor. Hikâyende Hephaistos eserini ortaya koyan usta, Hera bağ ve görünürlük isteyen taraf. Armağanı ortaya koyduğunu sahiplenebilmek; gölgesi kusuru gizlemeye çalışırken bağdan uzaklaşmak.',
        'Yaptığın bir şeyin kusurlu yanını başkasına gösterebiliyor musun?',
        'Sonuçlar ortaya çıkıyor, iki taraf aynı odada',
        'Sonuçların göründüğü evre: karşıt iki taraf aynı odada, her şey daha belirgin. Hephaistos’un eseri ile Hera’nın bağ ve görünürlük isteği öne çıkıyor. Gerginlik de hasat da bu günlerde yan yana olabilir.',
        'Bu günlerde ortaya çıkan hangi sonuç seni şaşırtıyor?'],
      ['Bildiğini coşkuyla çevrene taşıyan, sonra ocağına dönen biri olabilirsin',
        'Öğrendiğini ya da kurduğunu çevrenle paylaşmak, öğretmek senin için doğal olabilir. Hikâyende Poseidon taşan, yayılan coşku; Hestia ise ocak başındaki sade ve adanmış hizmet. Armağanı bilgiyi sıcaklıkla paylaşabilmek; gölgesi taşarken merkezini, kendi ocağını ihmal etmek.',
        'Paylaşmaya girişirken kendi dinlenme alanını ne kadar koruyorsun?',
        'Öğrenilen yayılıyor: paylaşmanın günleri',
        'Kurulan ya da öğrenilen şey çevreye yayılıyor: paylaşma, öğretme ve kurumlaşma için uygun günler olabilir. Poseidon’un taşan coşkusu ile Hestia’nın sade sıcaklığı dengede kalırsa yayılan şey kalıcı olur.',
        'Bu günlerde neyi paylaşmak sana iyi gelir?'],
      ['Eski kalıbı çözüp kendi yolunu seçen biri olabilirsin',
        'Bir şeyi sürdürüp sürdürmeyeceğini yeniden tartan, gerektiğinde kalıbı bozup mesafe koyan biri olabilirsin. Hikâyende Dionysos eski düzeni çözen coşku, Artemis kendi yolunu seçen ve sınır çizen taraf. Armağanı neyin süreceğini bilerek seçebilmek; gölgesi kopuşu bir kaçış gibi yaşamak.',
        'Bırakmak istediğin şeyi bırakıyor musun, yoksa ondan kaçıyor musun?',
        'Eski yapı çatırdıyor, neyin süreceği belli oluyor',
        'Yeniden değerlendirme evresi: eski yapı çatırdıyor, neyin süreceği ve neyin bırakılacağı belli oluyor olabilir. Dionysos’un çözen coşkusu ile Artemis’in sınır çizen bağımsızlığı bu günlerin tonu.',
        'Bu günlerde sürdürmek istemediğin hangi alışkanlığı fark ediyorsun?'],
      ['Bitirmeyi ve bırakmayı bilgelikle yapan biri olabilirsin',
        'Kapanışlara ve tortunun saklandığı yerlere yakın biri olabilirsin; bırakmayı ve sessizce hazırlanmayı biliyorsun. Hikâyende Hades görünmeyeni saklayan, Hekate son ile yeni arasında yol gösteren taraf. Armağanı biten şeyden bilgelik süzmek; gölgesi kapanmış bir şeyin içinde fazla kalmak.',
        'Çoktan bitmiş olan hangi şeyi hâlâ taşıyorsun?',
        'Kapanış günleri: önce bırakmak, sonra yeni tohum',
        'Kapanış ve hazırlık evresi: bırakma, tortu ve bir sonraki çevrimin sessiz tohumu. Hades’in saklayan derinliği ile Hekate’nin eşikte yol gösteren ışığı öne çıkıyor. Yeni bir başlangıç için önce bırakmak gerekiyor olabilir.',
        'Bu günlerde neyi bırakınca rahatlarsın?']
    ],
    MARS: [
      ['Eylemde maceracı, coşkulu ve riske açık biri olabilirsin',
        'Maceraya, coşkuya ve yaratıcı tutkuya kolay atılıyor olabilirsin; cesaretin ve çabuk tutuşan bir hevesin var. Dionysos coşkunun ve taşkın başlangıçların figürü. Armağanı çekinmeden başlayabilmek; gölgesi saflık, ani atılım ve tehlikeli işlere sınırı görmeden girmek.',
        'Son attığın riskli adım sana ne kazandırdı, ne kaybettirdi?',
        'Atılım isteği yüksek, sınır hissi düşük',
        'Eylem çevrimi yeni başlıyor: macera, coşku ve yaratıcı tutku öne çıkıyor olabilir. Dionysos’un tonu bu günlerde geçerli; atılan adım cesur ama saf ve ani olabilir, tehlikeli işlerden uzak durmak iyi gelir.',
        'Bu günlerde hangi riski bilerek almak istersin?'],
      ['Çok yetenekli ama eyleme geçmek için destek isteyen biri olabilirsin',
        'Tasarım, bilim, vizyon ve buluşa yatkın, birden çok yeteneği olan biri olabilirsin; bazen “gizli bir gücün” varmış gibi hissedersin. Hermes çevikliğin ve çok yönlülüğün figürü. Armağanı fikri hızla üretip uyarlamak; gölgesi eyleme geçmekte zorlanmak: yol gösteren birine ve çevrenin desteğine ihtiyaç duyabilirsin.',
        'Yarım bıraktığın hangi fikir, yanında bir akıl hocası olsa yola çıkar?',
        'Fikirler bol, eylem için destek aranıyor',
        'Eylem çevrimi çevik ve fikir dolu: tasarım, bilim ve buluş için verimli günler olabilir. Hermes’in çok yönlülüğü öne çıkıyor; fikirleri harekete çevirmekte zorlanılabilir, bir akıl hocasından ya da çevreden destek almak yardım eder.',
        'Bu günlerde hangi fikri küçük bir deneyle, birinin desteğiyle sınayabilirsin?'],
      ['Zorlukla sınanıp sonunda kazanan biri olabilirsin',
        'İç gücün, sebatın ve sıkı çalışman krizlerde ve sınavlarda öne çıkıyor olabilir; çoğu zaman her şeye rağmen kazanan taraf oluyorsun. Ares savaşçı iç gücün figürü. Armağanı zorlukta pes etmemek; gölgesi işi hayata geçirirken ayak bağı bulmak ve her şeyi bir mücadeleye çevirmek.',
        'Son zamanlarda hangi sınav seni güçlendirdi, hangisi yordu?',
        'Kriz ve sınav günleri, sebat gerekiyor',
        'Mücadele evresi: sebat, sıkı çalışma ve çare bulma öne çıkıyor olabilir. Ares’in tonu krizlerde ve sınavlarda her şeye rağmen kazanan kararlılık; işi gerçeğe dökerken engeller çıkabilir, fazla sertleşmek ilişkilere yük olabilir.',
        'Bu günlerde hangi konuda net bir sınır çizmen gerekiyor?'],
      ['Ustalıkla ve ısrarla üstün başarıya ulaşan biri olabilirsin',
        'Israrla çalışıp özel yetenekler geliştiren, ustalığı bir biçime dönüştüren biri olabilirsin; olağanüstü bir başarı mümkün. Hephaistos ocak başındaki ustanın figürü. Armağanı sebatla ustalaşmak; gölgesi tıkanmalar, güvensizlik ve ilişki kurmakta zorlanmak.',
        'Son hafta işinden başka kime vakit ayırdın?',
        'Usta emek, tıkanma ve güvensizlik',
        'Eylem çevrimi ustalık evresinde: ısrar ve sabırlı emek öne çıkıyor olabilir. Hephaistos’un tonu özel yeteneklerin olgunlaşması; arada tıkanma, güvensizlik ve ilişkilerde zorlanma da gelebilir.',
        'Bu günlerde hangi işi ustaca bitirmek istersin?'],
      ['Yeteneğini görünür kılıp itibar kazanan biri olabilirsin',
        'Yaratıcılığın ve ifaden rahat akıyor, başarı ve itibar çoğu zaman peşinden geliyor olabilir; popülerlik de yanında gelebilir. Apollon ışığın ve ifadenin figürü. Armağanı üstün başarı ve rahat anlatım; gölgesi çok hassas olmak ve babayla karmaşık bir ilişki.',
        'Yaptığın bir şeyi izleyen olmasa da yapar mıydın?',
        'Yetenek görünür, itibar ve hassasiyet',
        'Eylem çevrimi görünürlük evresinde: yaratıcılık, başarı ve itibar öne çıkıyor olabilir. Apollon’un tonu rahat ifade; hassasiyet de yükselebilir, baba figürüyle ilişki gündeme gelebilir.',
        'Bu günlerde neyi daha görünür yapmak istersin?'],
      ['Gücünü perde arkasında kuran, derine inen biri olabilirsin',
        'Tutkun içte saklı, işin çoğu perde arkasında ve araştırmada geçiyor olabilir; eskiden yeni bir şey çıkarabilir, özel bir alanda üstünlük kurabilirsin. Hades derinin ve görünmeyenin figürü. Armağanı derinlik ve ustalık; gölgesi yalnızlaşmak ve emeğin ödülsüz kalması.',
        'Sessizce üzerinde çalıştığın şeyi kime anlatabilirsin?',
        'Eylem perde arkasında, derinde',
        'Eylem çevrimi görünmeyen yerde ilerliyor: gizli tutku, araştırma ve eskiyi yeniye çevirme öne çıkıyor olabilir. Hades’in tonu derinlik; yalnızlık ve takdir edilmeme hissi de gelebilir.',
        'Bu günlerde hangi konuyu derinleştirmek istersin?'],
      ['Hepsi ya da hiç diyen, öncü ve öğretici biri olabilirsin',
        'Güçlü bir irade, hepsi ya da hiç tavrı ve özgünlük taşıyor olabilirsin; lider, öğretmen ya da akıl hocası rolü, buluşlar ve bir alanda dehaya yakınlık mümkün. Zeus otoritenin figürü. Armağanı yönetmek ve öğretmek; gölgesi ebeveynlerle sorunlar ve toplumda “kara koyun” gibi hissetmek.',
        'Bırakıp başkasının yönetmesine izin verdiğin son şey neydi?',
        'Otorite, öğretme ve “ya hep ya hiç”',
        'Eylem çevrimi otorite evresinde: güçlü irade, liderlik, öğretme ve özgün buluşlar öne çıkıyor olabilir. Zeus’un tonu hepsi ya da hiç; ebeveyn temalarında sürtüşme ve topluma karşı yalnız kalma hissi de gelebilir.',
        'Bu günlerde nerede liderlik almak gerekiyor?'],
      ['Zamanının ilerisinde düşünen, sabırlı bir hayalci olabilirsin',
        'İlham, vizyon ve idealizm taşıyor, zamanının ilerisinde düşünüyor olabilirsin; başarı çoğu zaman hayatın ikinci yarısında geliyor. Poseidon derinlerdeki hayalin figürü. Armağanı sabır ve ileri görüş; gölgesi mantığa sığmayan, öngörülemeyen davranışlar ve içte biriken şeyin taşması.',
        'İçinde biriken şeyi taşmadan önce nasıl söylüyorsun?',
        'Derin, sabırlı ve ara sıra taşan',
        'Eylem çevrimi kapanışa yaklaşıyor: ilham, vizyon ve sabır öne çıkıyor olabilir. Poseidon’un tonu zamanının ilerisinde düşünmek; davranışlar ara sıra öngörülemez, mantık dışı olabilir.',
        'Bu günlerde neyi sabırla beklemek doğru?']
    ],
    VEN: [
      ['İlişkide yoğun ve bağımsız, içgüdüyle atılan biri olabilirsin',
        'İlişkiye içgüdüyle atılan, yoğun ve bağımsız biri olabilirsin; uzun soluklu bağ kurmak seni zorlayabilir. Afrodit doğrudan arzu ve sevilme isteğinin figürü. Armağanı gerçek bir çekim kurabilmek; gölgesi yoğunluğu bağlılıkla karıştırmak.',
        'Son yakınlaştığın kişide seni asıl çeken neydi?',
        'Çekim yoğun, bağ henüz oturmamış',
        'Venüs döngüsünün yoğun evresi: arzu ve çekim doğrudan, bağımsızlık güçlü olabilir. Afrodit’in tonu bu; uzun soluklu bağ sabır isteyebilir.',
        'Bu günlerde neye ya da kime çekildiğini fark ediyorsun?'],
      ['İlişkiye aniden girip bağımsızlığını koruyan biri olabilirsin',
        'Akılla ve stratejiyle yakınlaşan, ilişkiye aniden girip bağımsızlığını koruyan biri olabilirsin; doğrudanlığın sürtüşme yaratabilir. Athena özgürlüğün ve keskin aklın figürü. Armağanı net olmak; gölgesi yakınlığı bir strateji gibi yürütmek.',
        'Yakın olmak istediğin biriyle hislerini ne kadar açık konuşuyorsun?',
        'Akıl ve bağımsızlık öne çıkıyor',
        'Venüs döngüsünün stratejik evresi: ilişkilerde akıl, doğrudanlık ve bağımsızlık öne çıkıyor olabilir. Athena’nın tonu bu; netlik iyi, sertlik sürtüşme yaratabilir.',
        'Bu günlerde hangi ilişkide net olmak işini kolaylaştırır?'],
      ['Ne istediğini bilen, kalıcı bağ isteyen ama destek bekleyen biri olabilirsin',
        'Ne istediğini bilen, avcı sezgili biri olabilirsin; kalıcı bir bağ istiyorsun ama ortağından destek de bekliyorsun. Artemis kendi yolunu seçen figür. Armağanı net seçmek; gölgesi desteği istemekte zorlanmak.',
        'Desteğe ihtiyacın olduğunda bunu açıkça söyleyebiliyor musun?',
        'Seçici ve net, ama destek bekliyor',
        'Venüs döngüsünün seçici evresi: ne istediğin net, karşılığında destek bekleme eğilimi var. Artemis’in tonu bu; mesafe koymak da yakınlaşmak da bilinçli.',
        'Bu günlerde hangi ilişkide mesafeyi sen belirliyorsun?'],
      ['Bağlılığı ve ilişkinin içinde var olmayı önemseyen biri olabilirsin',
        'Bağlılık, evlilik ve görünür olma seni çekiyor olabilir; çekicilik ve uyum, ilişkinin içinde var olma ihtiyacınla birlikte. Hera bağ ve görünürlüğün figürü. Armağanı bağ kurup sürdürmek; gölgesi ilişkide kendini kaybetmek.',
        'İlişkinin içinde yalnız “biz” değil “ben” de var mı?',
        'Bağlılık ve uyum öne çıkıyor',
        'Venüs Güneş’e çok yakın: bağlılık, uyum ve ilişkinin görünür olması öne çıkıyor olabilir. Hera’nın tonu bu; kendi payını korumak da gerekir.',
        'Bu günlerde hangi bağı daha görünür kılmak istersin?'],
      ['Sabırla, pratik bir şefkatle bağ kuran biri olabilirsin',
        'Sabır, pratik şefkat ve emekle yakınlaşan biri olabilirsin; aileye, bakıma ve duygusal dayanıklılığa yaslanıyorsun. Demeter besleyen emeğin figürü. Armağanı kalıcı bakım; gölgesi karşılığını bekleyerek vermek.',
        'Verdiğin emeğin karşılığını açıkça isteyebiliyor musun?',
        'Şefkat ve emek öne çıkıyor',
        'Venüs döngüsünün besleyen evresi: sabır, pratik şefkat ve bakım öne çıkıyor olabilir. Demeter’in tonu bu; verilen emek bu günlerde fark edilir.',
        'Bu günlerde kime somut bir bakım vermek istersin?'],
      ['Tutku ile yalnızlık arasında gidip gelen biri olabilirsin',
        'Tutku ile içe çekilme arasında uçlarda gidip gelen biri olabilirsin; duyusallık, yalnızlık dönemleri ve derin sezgi birlikte. Persephone iki dünya arasındaki figür. Armağanı olgun, derin bir yakınlık; gölgesi yakınlıktan sonra kapanmak.',
        'Yalnız kalma ihtiyacını sevdiklerine nasıl anlatıyorsun?',
        'Tutku ile içe çekilme arasında gidiş geliş',
        'Venüs döngüsünün derin evresi: tutku ve inziva arasında uçlar yaşanabilir, sezgi güçlü. Persephone’nin tonu bu; yalnızlık dönemleri ilişkiden kopuş değil, yenilenme olabilir.',
        'Bu günlerde hangi ilişkiye bir nefes aralığı iyi gelir?'],
      ['İçe dönük bir amaç duygusuyla, ilişkide ya hep ya hiç diyen biri olabilirsin',
        'İçe dönük bir amaç duygusuyla, ilişkide ya hep ya hiç diyen biri olabilirsin; özgün ve empatik. Vesta (Hestia) kutsal ocağın figürü. Armağanı derin ve sadık bir bağ; gölgesi “ya hep ya hiç”in dışarıda bıraktığı ara yollar.',
        'Hepsi ya da hiç dediğin bir yerde orta bir yol denedin mi?',
        'İçe dönük, adanmış bir ton',
        'Venüs döngüsünün ocak evresi: içe dönük amaç duygusu, ya hep ya hiç tavrı ve empati öne çıkıyor olabilir. Vesta’nın tonu bu; özgün ama kapalı bir yakınlık.',
        'Bu günlerde senin için vazgeçilmez olan ne?']
    ],
    /* Kahramanın yolculuğu: [yanında taşıdığı, önünde duran] (gezegene göre, ad öbeği) */
    YOL: {
      Moon: ['duyguları okumak ve başkasına destek olmak; sezgi ilk silah', 'duygu ve sezgi alanı — yoğun hislerle yüzleşip onlarla uyum kurmayı öğrenmek'],
      Mercury: ['bilgiyi hızlı toplayıp aktarmak; her yerde bağ kurabilen çevik bir zihin', 'hareketli bir bilgi alanı — bir şeyi ulaştırmak için durmadan koşturup gerilmek'],
      Venus: ['yaratıcılık ve arabuluculuk; gerilimi güzelliğe ya da uzlaşmaya çevirebilen bir el', 'seçim alanı — gerçek güzellikle kişisel tatmin arasında karar vermek'],
      Mars: ['kendini ortaya koyma ve mücadele gücü; harekete geçme cesareti ilk beceri', 'rekabet alanı — gücün farkına varmak ve öfkeyi yaratıma çevirmeyi öğrenmek'],
      Jupiter: ['merak ve öğretme isteği; bir anlam arayışıyla yola çıkmış olmak', 'henüz haritası çıkmamış bir alan — hedef netleşmezse yol anlamsız görünür, bir amaca adanınca açılır'],
      Saturn: ['disiplin ve ustalık; sabırla çalışıp sınırı bilme becerisi', 'sınav alanı — ağır ama taşınabilir sorumluluklar, disiplinle aşılan bir yokuş'],
      Uranus: ['farklı düşünme cesareti; kalıbı sorgulayan, yeni sistem kuran taraf', 'sürpriz alanı — beklenmedik sınavlar ve beklenmedik fikirler yan yana gelir'],
      Neptune: ['hayal gücü ve şefkat; görünmeyeni sezme yeteneği', 'sisli bir alan — görünmeyen görünür olur, ilham da şaşkınlık da getirir'],
      Pluto: ['dönüştürme gücü; en zor yüzleşmeleri taşıyabilen derin bir dayanıklılık', 'en derin alan — korkularla yüzleşmek, sonunda gerçek güç ve dönüşüm']
    },
    /* Harita arketipleri: ad → { hk, hg, rol, armagan, soru, gez: { gezegen: konum cümlesi parçası } } */
    ARK: {
      'Kahraman': { rg: 'Kahraman Ay ve Güneş’tir: duygunun tabanı ile iradenin yönü birlikte bu günlerin kimliğini kurar; ikisinin orta noktası günün ana tonu olarak okunabilir.', hk: 'Hikâyenin merkezinde Ay ile Güneş birlikte duruyor', hg: 'Kahraman rolü: duygu ile irade aynı sahnede', rol: 'Kahraman senin kimliğin: Ay duygusal tabanını, Güneş iradeni taşır; ikisinin arasındaki orta nokta gerçek kimliğine dair ipucu verir.', armagan: 'Armağanı duygu ile iradeyi aynı yöne çekebilmek; gölgesi ikisi ayrı çekince kendi içinde bölünmek.', soru: 'İstediğin ile hissettiğin ne zaman ayrışıyor?', gez: { Moon: 'duygu tabanın; güvende hissetmek için neye ihtiyaç duyduğunu gösterir', Sun: 'irade; kendini nasıl ortaya koyduğunu gösterir' } },
      'Eşik bekçisi': { rg: 'Eşik bekçisi rakip gibi görünen ama sonunda yardım eden taraftır; Venüs ile Mars’ın bu günlerde durduğu burçlar neyin sınandığını, hangi alanda direnç çıkabileceğini gösterir.', hk: 'Seni sınayan ama aslında yardım eden taraf Venüs ile Mars', hg: 'Eşik bekçisi rolü: sınayan ama yardım eden taraf', rol: 'Eşik bekçisi rakip gibi görünür: gelişimini neyin tıkadığını gösterir ve sonunda yardım eder. Çoğunlukla kahramanla aynı cinsiyetin gezegenidir: kadın için Venüs, erkek için Mars.', armagan: 'Armağanı engelden öğrenmek; gölgesi engeli düşman gibi yaşamak.', soru: 'Seni en çok zorlayan şey ya da kişi sana ne öğretiyor?', gez: { Venus: 'değer ve ilişki alanında seni sınayan taraf; neyi “hak ettiğine” dair engelleri gösterir', Mars: 'öfke ve harekete geçme alanında seni sınayan taraf; neyi savunamadığını gösterir' } },
      'Akıl hocası': { rg: 'Akıl hocası Jüpiter’dir: bilgiyi aktaran ve anlam arayışını büyüten taraf; bulunduğu burç bu günlerde hangi alanda öğrenmenin ve öğretmenin kolaylaştığını gösterir.', hk: 'Jüpiter sana yol gösteren bilgeyi anlatıyor', hg: 'Akıl hocası rolü: bilgi aktaran bilge', rol: 'Akıl hocası bilgiyi aktarır: bilge, esprili ya da içsel olabilir; birden fazla hocan olabilir.', armagan: 'Armağanı öğrenmeye açık kalmak; gölgesi öğretirken kendi sorularını unutmak.', soru: 'Hayatında sana en çok şey öğreten kişi kimdi, ne zaman?', gez: { Jupiter: 'bilgelik ve anlam arayışı; hangi alanda büyüyüp öğrettiğini gösterir' } },
      'Haberci': { rg: 'Haberci Merkür’dür: değişimi duyuran ve harekete geçiren taraf; bulunduğu burç haberin ve konuşmanın bu günlerdeki üslubunu belirler.', hk: 'Merkür değişimi duyuran ve harekete geçiren taraf', hg: 'Haberci rolü: değişimi duyuran taraf', rol: 'Haberci önemli bir değişimi duyurur ve seni harekete geçirir.', armagan: 'Armağanı doğru zamanda doğru haberi taşımak; gölgesi her habere aynı telaşla koşmak.', soru: 'Son aldığın haber seni gerçekten harekete geçirdi mi?', gez: { Mercury: 'zihin ve söz; haberi nasıl aldığını ve ilettiğini gösterir' } },
      'Şekil değiştirici': { rg: 'Şekil değiştirici Mars, Venüs ve Neptün’dür: ilişkilerde yansıtmanın, hayalle gerçeğin karıştığı yerin bu günlerdeki hâlini gösterir.', hk: 'Yakınlıkta yansıtmanın kurulduğu alan Mars, Venüs ve Neptün', hg: 'Şekil değiştirici rolü: ilişkide yansıtma alanı', rol: 'Şekil değiştirici hoş ya da nahoş değişimler getirir; ilişkide yansıtmanın kurulduğu alandır. Çoğunlukla karşı cinsiyetin gezegeni (kadın için Mars, erkek için Venüs) ve Neptün.', armagan: 'Armağanı karşındakinde kendinden bir şey görebilmek; gölgesi karşındakine kendi beklentini yüklemek.', soru: 'Son hayal kırıklığında karşındakini mi gördün, kendi beklentini mi?', gez: { Mars: 'yansıttığın ya da çektiğin eylem biçimi', Venus: 'yansıttığın ya da çektiğin yakınlık biçimi', Neptune: 'ilişkide hayal ile gerçeğin karıştığı yer' } },
      'Gölge': { rg: 'Gölge Satürn ile Plüton’dur: bu günlerde aşılması gereken sınavı ve bastırılmış gücü gösterir.', hk: 'Aşman gereken sınav Satürn ile Plüton', hg: 'Gölge rolü: aşılması gereken sınav', rol: 'Gölge ayartma ve sınavdır: yok etmen değil aşman gereken düşmandır.', armagan: 'Armağanı korkunun içinden geçip güç kazanmak; gölgesi korkuyu hep dışarıda aramak.', soru: 'En çok kaçındığın şey sana neyi öğretebilir?', gez: { Saturn: 'korkuların ve sınırların; aşman gereken yük', Pluto: 'bastırdığın güç ve dönüşüm; en derin yüzleşme alanı' } },
      'Düzenbaz': { rg: 'Düzenbaz Merkür ile Uranüs’tür: bu günlerde beklenmedik değişimin ve kalıp bozan esprinin hangi üslupla geleceğini gösterir.', hk: 'Beklenmedik değişimi getiren taraf Merkür ile Uranüs', hg: 'Düzenbaz rolü: beklenmedik değişimin getiricisi', rol: 'Düzenbaz ilginç bir karakterdir: kendini üstün hissetmeye başladığında devreye girer ve beklenmedik bir değişim getirir.', armagan: 'Armağanı kalıbı güldürerek kırmak; gölgesi ciddi konuyu hep şakaya vurmak.', soru: 'Son beklenmedik olay sana neyi gösterdi?', gez: { Mercury: 'espri ve oyun; kalıbı nasıl bozduğunu gösterir', Uranus: 'ani ayrılık ve özgürlük; sürprizi getiren taraf' } }
    },
    /* Gezegenin açıdaki ilkesi (açı cümlelerinde) */
    ILKE: { Moon: 'duygusal ihtiyaçların', Sun: 'iraden', Mercury: 'zihnin', Venus: 'değer ve yakınlık isteğin', Mars: 'harekete geçme gücün', Jupiter: 'anlam arayışın', Saturn: 'sorumluluk ve sınır duygun', Uranus: 'özgürlük ihtiyacın', Neptune: 'hayal gücün', Pluto: 'dönüştürme gücün' }
  };

  return { MIT, YUZ, BURC_ANAHTAR, YUZ_YON, YON_ETKI, SIRA, YASAM, KAHRAMAN, ARKETIP, KATMAN, NAKSHATRA };
})();
