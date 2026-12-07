/* Rapor metin kütüphanesi — Semaname
 * Kural: teknik terim yok (ev numarası, açı adı, orb, geçiş, yönetici gezegen vb. geçmez).
 * Metinler eğilim dilidir, hüküm değildir. Sayfa düzeni app.js içindedir.
 */
(function (root) {
  'use strict';

  // Burç sırası: 0 Koç, 1 Boğa, 2 İkizler, 3 Yengeç, 4 Aslan, 5 Başak, 6 Terazi, 7 Akrep, 8 Yay, 9 Oğlak, 10 Kova, 11 Balık
  const SX = [
    { core: 'harekete geçmeyi, ilk adımı atmayı ve kendi yolunu kendin çizmeyi seven bir yapın olabilir', need: 'özgürce karar verebilmeye ve hareket alanına', love: 'açık sözlülük ve heyecan arayabilirsin, sıkıcı düzen seni yorabilir', work: 'işe hızlı başlayabilir, engeli aşmaktan keyif alabilirsin; uzun bekleyişlerde sabrın azalabilir', stress: 'sabırsızlaşıp çabuk parlayabilir, sertleşebilirsin', grow: 'başladığın işi bitirmek ve karşındakini sonuna kadar dinlemek', first: 'canlı, doğrudan ve kendinden emin biri olarak' },
    { core: 'sakin, kararlı ve güven veren bir yapın olabilir; somut olanı, güzel olanı ve kalıcı olanı sevebilirsin', need: 'güvene, düzene ve rahat edebileceğin sağlam bir zemine', love: 'sadakat, dokunuş ve zamanla derinleşen bir bağ arayabilirsin', work: 'yavaş ama sağlam ilerleyebilir, başladığını bitirebilirsin; değişikliğe geç ısınabilirsin', stress: 'inatlaşıp yerinden kıpırdamamaya, içine kapanmaya yatkın olabilirsin', grow: 'değişime küçük adımlarla alışmak ve kontrolü bırakmayı denemek', first: 'sakin, güvenilir ve zevk sahibi biri olarak' },
    { core: 'meraklı, hızlı düşünen ve konuşkan bir yapın olabilir; öğrenmek ve bağlantı kurmak seni canlı tutabilir', need: 'konuşmaya, yeni bilgiye ve çeşitliliğe', love: 'sohbet edebildiğin, seni güldüren ve sıkmayan biriyle bağ kurabilirsin', work: 'aynı anda birçok işi yürütebilir, fikir üretip aktarabilirsin; derinleşmek ve bitirmek emek isteyebilir', stress: 'dağılabilir, yüzeysel kalabilir ya da fazla konuşup sinirlenebilirsin', grow: 'tek bir konuda derinleşmek ve duygularını da söze dökmek', first: 'esprili, meraklı ve iletişimi kolay biri olarak' },
    { core: 'duygusal, koruyucu ve sezgisi güçlü bir yapın olabilir; aidiyet ve yakınlık senin için çok önemli olabilir', need: 'güvende hissetmeye, yuva duygusuna ve içten ilgiye', love: 'sahiplenen, özen gösteren ve karşılığında içtenlik bekleyen bir bağlılıkla bağlanabilirsin', work: 'insanlara özen göstererek ve sezgilerine güvenerek çalışabilirsin; eleştiriyi kişisel almak seni yorabilir', stress: 'kabuğuna çekilip alınganlaşabilir, geçmişe takılabilirsin', grow: 'duygularını açıkça söylemek ve her eleştiriden korunmaya çalışmamak', first: 'sıcak, anlayışlı ve biraz çekingen biri olarak' },
    { core: 'cömert, sıcak ve sahnede olmayı bilen bir yapın olabilir; takdir edilmek ve üretmek seni besleyebilir', need: 'görülmeye, takdire ve içtenlikle sevilmeye', love: 'büyük hisseden, cömert ve sadakat bekleyen bir sevgiyle bağlanabilirsin', work: 'liderlik edebilir, işine kendi imzanı atabilirsin; arka planda kalmak ve görmezden gelinmek seni yıpratabilir', stress: 'gururun incindiğinde kırılgan ya da fazla buyurgan olabilirsin', grow: 'alkış olmadan da değerini bilmek ve başkalarının parlamasına alan açmak', first: 'özgüvenli, sıcak ve dikkat çeken biri olarak' },
    { core: 'titiz, gözlemci ve yardımsever bir yapın olabilir; ayrıntıyı görebilir, işleri düzeltmek isteyebilirsin', need: 'düzene, işe yaradığını hissetmeye ve netliğe', love: 'sevgini küçük ilgilerle, işe yarayarak gösterebilirsin; zaman zaman fazla eleştirel olabilirsin', work: 'dikkatli, güvenilir ve sistemli olabilirsin; kusursuzluk beklentisi seni yavaşlatabilir', stress: 'endişelenip kendini ve çevreni fazla eleştirebilirsin', grow: 'yeterince iyiyi kabul etmek ve kendine daha şefkatli bakmak', first: 'sakin, düzgün ve dikkatli biri olarak' },
    { core: 'dengeli, nazik ve estetik duygusu güçlü bir yapın olabilir; uyumu ve adaleti önemseyebilirsin', need: 'uyuma, birlikteliğe ve adil bir ortama', love: 'ilişkiyi hayatının merkezine koyabilir, ortaklık içinde açılabilirsin', work: 'ekip çalışmasında ve arabuluculukta parlayabilirsin; karar vermek ve hayır demek emek isteyebilir', stress: 'kararsız kalıp çatışmadan kaçabilir, fazla uzlaşabilirsin', grow: 'kendi isteğini açıkça söylemek ve karar verdikten sonra arkasında durmak', first: 'kibar, çekici ve dengeli biri olarak' },
    { core: 'yoğun, derin ve stratejik bir yapın olabilir; yüzeyde kalmayıp işin aslını arayabilirsin', need: 'derin bağlara, dürüstlüğe ve kontrolü elinde hissetmeye', love: 'tam bağlılık isteyen, ya hep ya hiç diyen yoğun bir sevgiyle bağlanabilirsin', work: 'odaklanıp araştırabilir, zor işte direnebilirsin; güvenmediğin yerde kendini saklayabilirsin', stress: 'kuşkucu, kapalı ya da kontrolcü olabilirsin', grow: 'güvenmeyi öğrenmek ve her şeyi kontrol etmeye çalışmadan bırakabilmek', first: 'sakin, gizemli ve etkileyici biri olarak' },
    { core: 'geniş görüşlü, inançlı ve maceracı bir yapın olabilir; öğrenmek, yolculuk ve anlam arayışı seni canlı tutabilir', need: 'özgürlüğe, ufka ve bir anlam duygusuna', love: 'seni özgür bırakan, birlikte keşfedebildiğin biriyle bağ kurabilirsin', work: 'büyük resmi görebilir, insanlara ilham verebilirsin; ayrıntı ve rutin seni sıkabilir', stress: 'abartıp nasihat vermeye, sabırsızlaşmaya yatkın olabilirsin', grow: 'söz verdiğin işi sonuna kadar götürmek ve ayrıntıya zaman ayırmak', first: 'neşeli, açık sözlü ve cana yakın biri olarak' },
    { core: 'ciddi, sorumluluk sahibi ve hedefe kilitlenen bir yapın olabilir; zamanla ustalaşabilir, emeğinin karşılığını alabilirsin', need: 'başarıya, saygıya ve elle tutulur bir ilerlemeye', love: 'ağır ağır güvenen, ama bağlandığında sağlam duran bir sevgiyle bağlanabilirsin', work: 'planlı, dayanıklı ve disiplinli olabilirsin; keyifli şeyleri ertelemeye yatkınlık gösterebilirsin', stress: 'katılaşıp fazla sert ya da kötümser olabilirsin', grow: 'dinlenmeye ve duygularını göstermeye izin vermek', first: 'ağırbaşlı, güvenilir ve olgun biri olarak' },
    { core: 'bağımsız, özgün ve fikir üreten bir yapın olabilir; kalıpların dışında düşünebilir, geleceğe bakabilirsin', need: 'özgürlüğe, fikir alışverişine ve kendin olabilmeye', love: 'önce arkadaşlık, sonra aşk; sana alan tanıyan biriyle bağ kurabilirsin', work: 'yenilikçi çözümler bulabilir, gruplarla iyi çalışabilirsin; duygusal baskıdan kaçabilirsin', stress: 'soğuyup uzaklaşabilir, inatla kendi doğruna sarılabilirsin', grow: 'yakın ilişkide duygularını paylaşmak ve uzlaşmaya açık kalmak', first: 'ilginç, özgün ve biraz mesafeli biri olarak' },
    { core: 'duyarlı, hayal gücü geniş ve şefkatli bir yapın olabilir; insanların hâlini kolayca sezebilirsin', need: 'dinlenmeye, hayal kurmaya ve anlayış görmeye', love: 'fedakâr, romantik ve karşındakini derinden hisseden bir sevgiyle bağlanabilirsin', work: 'yaratıcılık ve sezgi gerektiren işlerde parlayabilirsin; sınır koymak ve düzen kurmak emek isteyebilir', stress: 'kaçıp dağılabilir, başkalarının yükünü fazla taşıyabilirsin', grow: 'sınır çizmek ve hayallerini küçük, somut adımlara bağlamak', first: 'yumuşak, sezgisel ve sanatçı ruhlu biri olarak' }
  ];

  const ELEM_NAME = ['Ateş', 'Toprak', 'Hava', 'Su'];
  const ELEM_HI = [
    'Ateş ağır basıyor: canlılık, cesaret ve girişim senin doğal yakıtın olabilir. Hareketsiz kalmak ya da çok beklemek seni yorabilir; heves ilk adımı attırabilir, süreklilik için ise bilinçli bir plan gerekebilir.',
    'Toprak ağır basıyor: somut, düzenli ve güvenilir olmak senin doğal tarzın olabilir. Sağlam zemin ve gözle görülen sonuç seni rahatlatabilir; değişime ve belirsizliğe ise geç ısınabilirsin.',
    'Hava ağır basıyor: düşünmek, konuşmak ve bağlantı kurmak senin doğal tarzın olabilir. Fikir ve bilgi alışverişi seni canlı tutabilir; duyguları somut kararlara çevirmek ise emek isteyebilir.',
    'Su ağır basıyor: duyguların ve sezgilerin güçlü olabilir; insanların ruh hâlini çabuk yakalayabilirsin. Bu derinlik büyük bir güç olabilir, ama kendini korumak ve duyguları sınırlamak bilinçli çaba isteyebilir.'
  ];
  const ELEM_LO = [
    'Girişim ve heves senin için biraz emek isteyebilir: başlamak için dışarıdan bir destek, bir tarih ya da bir yol arkadaşı iyi gelebilir.',
    'Düzen ve somut takip senin için biraz emek isteyebilir: bütçe, takvim ve rutin gibi küçük sistemler seni rahatlatabilir.',
    'Düşündüğünü dile getirmek ve farklı görüşlere açılmak senin için biraz emek isteyebilir: yazmak ve güvendiğin biriyle konuşmak yardımcı olabilir.',
    'Duyguları fark etmek ve paylaşmak senin için biraz emek isteyebilir: kendine sakin zaman ayırmak ve duygunu adlandırmak iyi gelebilir.'
  ];
  const MODE_NAME = ['Başlatan', 'Sürdüren', 'Uyum sağlayan'];
  const MODE_HI = [
    'Başlatan taraf ağır basıyor: yeni işleri açan, girişen ve yön gösteren biri olabilirsin; bir şeyi sürdürmek için de kendine hatırlatıcılar kurmak yararlı olabilir.',
    'Sürdüren taraf ağır basıyor: başladığını sürdürebilir, sözünün arkasında durabilirsin; değişime karşı direnç göstermeye yatkın olabilirsin.',
    'Uyum sağlayan taraf ağır basıyor: duruma göre esneyebilir, ortama kolay uyabilirsin; odağı ve yönünü korumak ise emek isteyebilir.'
  ];

  // Yılın konusu (profeksiyon yılına denk gelen yaşam alanı), 1–12. "Ev" sözcüğü kullanılmaz.
  const YEAR_TXT = [null,
    'Bu yıl odak sende olabilir: beden, görünüş, kimlik ve hayatına vereceğin yön gündeme gelebilir. Yeni bir döngünün başlangıcı gibi hissedilebilir; bu yıl atılan adımlar sonraki yılların tonunu belirleme eğilimindedir.',
    'Bu yıl para, gelir, birikim ve kendi değerini bilmek öne çıkabilir. Neye sahip olduğun ve neye değer verdiğin sorgulanabilir; kazanç yolları ve harcama alışkanlıkları belirleyici olabilir.',
    'Bu yıl iletişim, öğrenme, yazışmalar ve yakın çevre yoğunlaşabilir. Kurslar, belgeler ve görüşmeler gündeme gelebilir; zihnin her zamankinden hareketli olabilir.',
    'Bu yıl ev, aile, taşınma ve kökler etrafında dönebilir. Dışarıdan çok içeriye bakılan, temelin sağlamlaştırıldığı ya da sarsıldığı bir yıl olabilir.',
    'Bu yıl keyif, aşk, yaratıcılık ve çocuklarla ilgili konular öne çıkabilir. Kendini ifade etme ve risk alma isteği artabilir; oyuna ve kalbine alan açmak iyi gelebilir.',
    'Bu yıl iş yükü, günlük düzen ve sağlık gündeme gelebilir. Bedenin sinyallerine ve sürdürülebilir alışkanlıklara dikkat edilen, çalışma koşullarının sınandığı bir yıl olabilir.',
    'Bu yıl ilişkiler, ortaklıklar, evlilik ve sözleşmeler öne çıkabilir. Önemli kararlar başkalarıyla birlikte alınabilir; karşındakiler sana kendini gösteren bir ayna olabilir.',
    'Bu yıl ortak para, borç ve alacak, vergi ve köklü değişimler gündeme gelebilir. Bırakma ve yeniden yapılanma temaları güçlenebilir; derin ve içe dönük bir yıl olabilir.',
    'Bu yıl yolculuk, eğitim, hukuk, yayın ve inançla ilgili konular öne çıkabilir. Ufkun genişleyebilir; dünyaya bakışını sınayan deneyimler yaşanabilir.',
    'Bu yıl kariyer, statü ve görünürlük öne çıkabilir. Emeğin kamusal sonuçları ortaya çıkabilir; yeni görev, terfi ya da hesap verme anları yaşanabilir.',
    'Bu yıl arkadaşlar, destekçiler, topluluklar ve gelecek planları gündeme gelebilir. Yeni bağlantılar kapı açabilir; ait olduğun çevreler ve hedeflerin yeniden şekillenebilir.',
    'Bu yıl bir döngünün kapanışı gibi: dinlenme, geri çekilme, iç hesaplaşma ve perde arkası çalışma öne çıkabilir; gizli kalmış meseleler ve kurumlarla ilgili konular belirginleşebilir.'
  ];
  const YEAR_TIP = [null,
    'Kendin için net bir hedef koy; görünüşünde, alışkanlıklarında ya da yönünde küçük ama görünür bir değişiklikle başla.',
    'Bütçeni yazıya dök, gelirini artıracak bir yol ya da küçük bir birikim hedefi belirle; değerini düşük satma.',
    'Öğrenmek istediğin bir şey için kurs ya da düzenli bir çalışma saati ayır; önemli yazışmaları kayıt altında tut.',
    'Evde ya da ailede ertelediğin bir konuyu ele al; taşınma ya da yenileme gibi büyük kararları acele etmeden planla.',
    'Seni sevindiren bir yaratıcı işe ya da hobiye düzenli zaman ayır; ilişkide ve kendini ifade etmekte cesur ama dürüst ol.',
    'Uyku, hareket ve beslenmede sürdürebileceğin küçük bir düzen kur; iş yükünü paylaşmayı ve hayır demeyi dene.',
    'Önemli ilişkilerde açık konuş, anlaşmaları yazıya dök; kararları tek başına değil karşındakiyle birlikte olgunlaştır.',
    'Ortak para ve borçları şeffaf biçimde düzenle; bırakman gereken bir yükü ya da alışkanlığı bilinçli olarak bırak.',
    'Bir eğitim, yolculuk ya da öğrenme planı yap; hukuki ve resmi işlerde belgeleri eksiksiz tut.',
    'Görünür bir hedef seç ve emeğini görünür kıl; yetkili kişilerle ilişkini açık ve düzenli tut.',
    'Destek alabileceğin kişi ve topluluklarla bağ kur; uzun vadeli hedeflerini yazıya dök ve kime ihtiyacın olduğunu belirle.',
    'Dinlenmeye ve iç sesine zaman ayır; yıl boyu biriken yükü sessizce kapat, büyük başlangıçları yıla yaymak daha iyi olabilir.'
  ];

  // Beş yaşam alanı: ad, kapsam, ilgili konular (1–12 numaralı yaşam konuları) ve ton bazlı yorum
  const ALAN = [
    { ad: 'İş ve kariyer', kapsam: 'işin, yükselme ve görünürlüğün, iş düzenin ve çalışma koşulların', konu: [10, 6],
      zor: 'Bu alanda yıl sabır ve düzen isteyebilir: yük artabilir, kararlar yavaşlayabilir. Acele etmeden planla, işi kayda geçir; şimdi kurduğun sağlam yapı sonraki yıllarda sana dönebilir.',
      destek: 'Bu alanda yıl destekleyici olabilir: görünür olmak, teklif almak ya da bir sorumluluk üstlenmek için uygun zamanlar çıkabilir. Fırsat kendiliğinden gelmeyebilir; adım atmak gerekebilir.',
      karma: 'Bu alanda hem açılan kapılar hem sınavlar olabilir. Fırsatı değerlendirirken yükünü ve sınırlarını da hesaba kat; dengeli ilerlemek daha iyi sonuç verebilir.',
      sakin: 'Bu alan bu yıl sakin seyredebilir. Mevcut düzeni korumak, becerilerini geliştirmek ve ileriki yıllara hazırlanmak için iyi bir fırsat.',
      ipucu: ['İşle ilgili önemli yazışma ve kararları kayıt altında tut.', 'Görünür olmak istediğin bir iş ya da proje seç.', 'Yükü paylaşmayı ve net sınır koymayı dene.'] },
    { ad: 'Para ve kaynaklar', kapsam: 'gelirin, birikimin, harcamaların, ortak para ve borçların', konu: [2, 8],
      zor: 'Bu alanda yıl dikkat isteyebilir: beklenmedik harcamalar, bütçe baskısı ya da ortak para konularında sürtüşme olabilir. Büyük taahhütleri ertele, rakamları yazıya dök.',
      destek: 'Bu alanda yıl destekleyici olabilir: gelir, birikim ya da ortak kaynaklar için uygun zamanlar çıkabilir. Fırsatları değerlendirirken sade ve yazılı kal.',
      karma: 'Bu alanda hem kazanç fırsatları hem harcama baskısı olabilir. Küçük bir tampon oluştur, büyük kararları fırsat ve riskleri yan yana koyarak ver.',
      sakin: 'Bu alan bu yıl sakin kalabilir. Bütçeni gözden geçirmek ve düzenli bir birikim alışkanlığı kurmak için sakin bir zemin.',
      ipucu: ['Aylık bütçeni bir kez yazıya dök.', 'Büyük harcamadan önce iki hafta bekle.', 'Ortak para konularında her şeyi yazılı yap.'] },
    { ad: 'İlişkiler ve sosyal hayat', kapsam: 'yakın ilişkilerin, aşk ve keyfin, arkadaşların ve çevren', konu: [7, 5, 11],
      zor: 'Bu alanda yıl sınayıcı olabilir: beklentiler ve sınırlar konuşulmayı bekliyor olabilir. Açık, nazik ve zamanında konuşmak, birikmiş gerilimleri küçük tutabilir.',
      destek: 'Bu alanda yıl destekleyici olabilir: yeni tanışmalar, yakınlaşma ve ortak planlar için uygun zamanlar çıkabilir. Davetleri ve tekliflerini geri çevirme.',
      karma: 'Bu alanda hem yakınlaşma hem sürtüşme olabilir. Karşındakinin hâlini sormak ve kendi ihtiyacını açıkça söylemek dengeyi koruyabilir.',
      sakin: 'Bu alan bu yıl sakin kalabilir. Mevcut bağları beslemek ve düzenli buluşmalarla ilişkini güçlendirmek için iyi bir zemin.',
      ipucu: ['Önemli kişilerle düzenli bir buluşma günü belirle.', 'Kırgınlığı biriktirmeden, sakin bir anda söyle.', 'Yeni bir topluluğa ya da etkinliğe katıl.'] },
    { ad: 'Ev, aile ve iç dünya', kapsam: 'evin, ailen, köklerin ve iç huzurun', konu: [4, 12],
      zor: 'Bu alanda yıl yorucu olabilir: ev ve aile konularında sorumluluk artabilir, duygusal yük birikebilir. Dinlenmeyi bir lüks değil, ihtiyaç olarak ele al.',
      destek: 'Bu alanda yıl destekleyici olabilir: ev düzeni, aile ilişkileri ya da iç huzur için olumlu adımlar atılabilir. Ertelediğin bir düzenlemeyi şimdi yapmak iyi gelebilir.',
      karma: 'Bu alanda hem huzur hem yük olabilir. Ailede yük paylaşımını konuş, kendine sessiz bir zaman payı ayır.',
      sakin: 'Bu alan bu yıl sakin kalabilir. Evini ve iç dünyanı toparlamak için sakin bir fırsat.',
      ipucu: ['Evde küçük bir düzenleme yap; ertelediğin bir işi bitir.', 'Ailede yük paylaşımını açıkça konuş.', 'Haftada bir kez kendine sessiz zaman ayır.'] },
    { ad: 'Kişisel gelişim ve yolculuk', kapsam: 'kendin, öğrenme, iletişim, yolculuk ve inançların', konu: [1, 3, 9],
      zor: 'Bu alanda yıl zorlayıcı olabilir: kendinle ilgili beklentilerin ve planların yeniden sınanıyor olabilir. Sabırla küçük adımlar atmak, büyük sıçramalardan daha kalıcı olabilir.',
      destek: 'Bu alanda yıl destekleyici olabilir: öğrenme, yolculuk ve kendini geliştirme için uygun zamanlar çıkabilir. Bir kurs, yolculuk ya da yeni bir alışkanlıkla başlamak için iyi bir dönem.',
      karma: 'Bu alanda hem ilham hem dağınıklık olabilir. Tek bir hedef seçip onun etrafında ilerlemek gücünü toplayabilir.',
      sakin: 'Bu alan bu yıl sakin kalabilir. Kendin için uzun vadeli bir hedef belirlemek ve yavaş yavaş ilerlemek için uygun.',
      ipucu: ['Bu yıl öğreneceğin tek bir şey seç.', 'Haftalık küçük bir kişisel hedef koy.', 'Planlı bir yolculuk ya da yeni bir ortam dene.'] }
  ];

  // Ay metinleri
  const AY_TON = {
    zorlayici: 'Bu ay tempo ve beklentiler seni zorlayabilir. Sabırlı olmak, önemli kararları sağlam bilgiye dayandırmak ve yükü paylaşmak iyi gelebilir.',
    dengeli: 'Bu ay ne çok zorlayıcı ne çok kolay geçebilir. Gündelik düzenini korurken küçük adımlarla ilerlemek en verimlisi olabilir.',
    destekleyici: 'Bu ay açılan kapılar ve destekleyici gelişmeler ağır basabilir. Görünür olmak, destek istemek ve harekete geçmek için uygun bir dönem.'
  };
  const AY_YOG = {
    yogun: 'Ay boyunca birçok önemli gelişme üst üste gelebilir; planlarını biraz esnek tutmak ve dinlenmeye de yer bırakmak iyi olabilir.',
    orta: 'Ay orta tempoda ilerleyebilir; birkaç önemli tarih dışında gündelik akışın içinde kalabilirsin.',
    sakin: 'Ay görece sakin geçebilir; ertelediğin işleri toparlamak ve ileriye hazırlanmak için iyi bir zaman.'
  };
  const TONE_ONERI = {
    zor: 'Zorlayıcı tarihlerde acele karar verme, yazılı ve kayıtlı ilerle.',
    destek: 'Elverişli tarihleri önceden işaretle ve önemli adımları bu günlere denk getirmeye çalış.'
  };

  // Ay döngüsü yorumları: Yeni Ay "başlangıç", Dolunay "sonuç"
  const AY_RITUEL = {
    new: 'Yeni Ay günlerinde bir niyet yaz ve küçük, somut bir adım at.',
    full: 'Dolunay günlerinde neyin tamamlandığına bak, artık işe yaramayanı bırak.'
  };

  // Rapor sonu: yılı kullanma rehberi
  const REHBER = [
    ['Haritanı bir kehanet olarak değil, bir takvim olarak kullan', 'Tarihler bir şeyin kesin olacağını değil, o konuların gündemde olabileceğini gösterir. Önemli tarihleri takvimine işle ve o günlere hazırlıklı gir.'],
    ['Zorlayıcı dönemlerde yavaşla', 'Zorlayıcı olarak işaretlenen günlerde büyük kararları, imzaları ve sert konuşmaları mümkünse birkaç gün ertele; elindeki bilgiyi bir kez daha kontrol et.'],
    ['Destekleyici dönemleri değerlendir', 'Elverişli günler kendiliğinden bir şey getirmeyebilir; başvuru, görüşme ya da başlangıç gibi adımlar için bu günleri kullan.'],
    ['Ay döngüsünü küçük bir ritüele çevir', 'Yeni Ay’da bir niyet yaz, Dolunay’da neyi tamamladığına bak. Ayda iki kez beş dakika yeter.'],
    ['Yılın ana konusuna sadık kal', 'Yılın konusu çevresinde küçük ama düzenli adımlar atmak, her ayın gündemine kapılıp dağılmaktan daha kalıcı sonuç verebilir.']
  ];

  // Yaşam dönemleri (gezegen adı geçmez)
  const DONEM = {
    Sun: 'Görünürlük, otorite ve kimlik inşası dönemi; amirler, baba figürü ve itibar meseleleri öne çıkabilir.',
    Moon: 'Beden, ev, aile ve duygusal ihtiyaçların dönemi; hayatın ritmi ve yakın çevre belirleyici olabilir.',
    Mercury: 'Eğitim, ticaret, yazı ve beceri dönemi; zihinsel üretkenlik ve iletişim öne çıkabilir.',
    Venus: 'İlişkiler, evlilik, sanat ve keyif dönemi; bağlar ve uzlaşma belirleyici olabilir.',
    Mars: 'Mücadele, rekabet ve cesaret dönemi; canlılık yükselebilir, sürtüşme de.',
    Jupiter: 'Büyüme, eğitim, inanç ve destek dönemi; destekleyen kişiler ve kurumlar yardımcı olabilir.',
    Saturn: 'Sorumluluk, yapı kurma ve olgunlaşma dönemi; zorluklar karakteri sağlamlaştırabilir.',
    NorthNode: 'Anlamlı karşılaşmaların ve hayat yönünü bulmanın dönemi.',
    SouthNode: 'Eskiyi bırakma, sadeleşme ve geçmişten gelen birikimi toparlama dönemi.'
  };

  root.SemRapor = { DONEM, SX, ELEM_NAME, ELEM_HI, ELEM_LO, MODE_NAME, MODE_HI, YEAR_TXT, YEAR_TIP, ALAN, AY_TON, AY_YOG, TONE_ONERI, AY_RITUEL, REHBER };
})(typeof self !== 'undefined' ? self : this);
