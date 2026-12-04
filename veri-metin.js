/* Semaname — Mitoloji, Dekan ve 4 Zodyak sekmelerinin metin verisi (yalnızca veri; hesap app.js'te).
   Anahtar kelimeler çalışma tablosundan kendi Türkçemizle yeniden yazıldı. Sıra: Koç 1. yüz … Balık 3. yüz (36 satır). */
window.SEM_METIN = (function () {
  'use strict';
  /* Altı yüz tablosu: her biri 36 kısa tarif */
  const YUZ = {
    MC: {
      ad: 'Ruh yolu', gez: 'Tepe noktası (MC)', ne: 'İçsel benlik, kariyer yönü ve hedefler',
      t: ['Cesur girişimler', 'Soylu ilham', 'Öncü yaratım', 'Çarpıcı estetik', 'Toplumsal idealizm', 'Bağımsız otorite',
        'Çeşitliliğin genişlemesi', 'Tutkulu iletişim', 'Özgünlüğün değeri', 'Hırslı çekicilik', 'Bilinçaltı yansımalar', 'Toplumsal titreşim',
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
    Mercury: 'Çevikliği, sözlü ifadeyi, düşünce sürecini ve zihinsel titreşimi artırır.',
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
    11: ['Karşıt, artı onbirlik açı', [180], 360 / 11, 'maneviyat, yüksek enerji, vizyon'],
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

  return { YUZ, BURC_ANAHTAR, YUZ_YON, YON_ETKI, SIRA, YASAM, KAHRAMAN, ARKETIP, KATMAN, NAKSHATRA };
})();
