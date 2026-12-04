/* Rapor metin kütüphanesi — Semaname
 * Kural: teknik terim yok (ev numarası, açı adı, orb, geçiş, yönetici gezegen vb. geçmez).
 * Metinler eğilim dilidir, hüküm değildir. Sayfa düzeni app.js içindedir.
 */
(function (root) {
  'use strict';

  // Burç sırası: 0 Koç, 1 Boğa, 2 İkizler, 3 Yengeç, 4 Aslan, 5 Başak, 6 Terazi, 7 Akrep, 8 Yay, 9 Oğlak, 10 Kova, 11 Balık
  const SX = [
    { core: 'harekete geçmeyi, ilk adımı atmayı ve kendi yolunu kendin çizmeyi seven bir yapın var', need: 'özgürce karar verebilmeye ve hareket alanına', love: 'açık sözlülük ve heyecan ararsın, sıkıcı düzen seni yorar', work: 'işe hızlı başlar, engeli aşmaktan keyif alırsın; uzun bekleyişlerde sabrın azalır', stress: 'sabırsızlaşıp çabuk parlayabilir, sertleşebilirsin', grow: 'başladığın işi bitirmek ve karşındakini sonuna kadar dinlemek', first: 'canlı, doğrudan ve kendinden emin biri olarak' },
    { core: 'sakin, kararlı ve güven veren bir yapın var; somut olanı, güzel olanı ve kalıcı olanı seversin', need: 'güvene, düzene ve rahat edebileceğin sağlam bir zemine', love: 'sadakat, dokunuş ve zamanla derinleşen bir bağ ararsın', work: 'yavaş ama sağlam ilerler, başladığını bitirirsin; değişikliğe geç ısınırsın', stress: 'inatlaşıp yerinden kıpırdamamaya, içine kapanmaya yatkınsın', grow: 'değişime küçük adımlarla alışmak ve kontrolü bırakmayı denemek', first: 'sakin, güvenilir ve zevk sahibi biri olarak' },
    { core: 'meraklı, hızlı düşünen ve konuşkan bir yapın var; öğrenmek ve bağlantı kurmak seni canlı tutar', need: 'konuşmaya, yeni bilgiye ve çeşitliliğe', love: 'sohbet edebildiğin, seni güldüren ve sıkmayan biriyle bağ kurarsın', work: 'aynı anda birçok işi yürütür, fikir üretir ve aktarırsın; derinleşmek ve bitirmek emek ister', stress: 'dağılabilir, yüzeysel kalabilir ya da fazla konuşup sinirlenebilirsin', grow: 'tek bir konuda derinleşmek ve duygularını da söze dökmek', first: 'esprili, meraklı ve iletişimi kolay biri olarak' },
    { core: 'duygusal, koruyucu ve sezgisi güçlü bir yapın var; aidiyet ve yakınlık senin için çok önemli', need: 'güvende hissetmeye, yuva duygusuna ve içten ilgiye', love: 'sahiplenen, özen gösteren ve karşılığında içtenlik bekleyen bir bağlılıkla bağlanırsın', work: 'insanlara özen göstererek ve sezgilerine güvenerek çalışırsın; eleştiriyi kişisel almak seni yorar', stress: 'kabuğuna çekilip alınganlaşabilir, geçmişe takılabilirsin', grow: 'duygularını açıkça söylemek ve her eleştiriden korunmaya çalışmamak', first: 'sıcak, anlayışlı ve biraz çekingen biri olarak' },
    { core: 'cömert, sıcak ve sahnede olmayı bilen bir yapın var; takdir edilmek ve üretmek seni besler', need: 'görülmeye, takdire ve içtenlikle sevilmeye', love: 'büyük hisseden, cömert ve sadakat bekleyen bir sevgiyle bağlanırsın', work: 'liderlik eder, işine kendi imzanı atarsın; arka planda kalmak ve görmezden gelinmek seni yıpratır', stress: 'gururun incindiğinde kırılgan ya da fazla buyurgan olabilirsin', grow: 'alkış olmadan da değerini bilmek ve başkalarının parlamasına alan açmak', first: 'özgüvenli, sıcak ve dikkat çeken biri olarak' },
    { core: 'titiz, gözlemci ve yardımsever bir yapın var; ayrıntıyı görür, işleri düzeltmek istersin', need: 'düzene, işe yaradığını hissetmeye ve netliğe', love: 'sevgini küçük ilgilerle, işe yarayarak gösterirsin; zaman zaman fazla eleştirel olabilirsin', work: 'dikkatli, güvenilir ve sistemlisin; kusursuzluk beklentisi seni yavaşlatabilir', stress: 'endişelenip kendini ve çevreni fazla eleştirebilirsin', grow: 'yeterince iyiyi kabul etmek ve kendine daha şefkatli bakmak', first: 'sakin, düzgün ve dikkatli biri olarak' },
    { core: 'dengeli, nazik ve estetik duygusu güçlü bir yapın var; uyumu ve adaleti önemsersin', need: 'uyuma, birlikteliğe ve adil bir ortama', love: 'ilişkiyi hayatının merkezine koyar, ortaklık içinde açılırsın', work: 'ekip çalışmasında ve arabuluculukta parlarsın; karar vermek ve hayır demek emek ister', stress: 'kararsız kalıp çatışmadan kaçabilir, fazla uzlaşabilirsin', grow: 'kendi isteğini açıkça söylemek ve karar verdikten sonra arkasında durmak', first: 'kibar, çekici ve dengeli biri olarak' },
    { core: 'yoğun, derin ve stratejik bir yapın var; yüzeyde kalmaz, işin aslını ararsın', need: 'derin bağlara, dürüstlüğe ve kontrolü elinde hissetmeye', love: 'tam bağlılık isteyen, ya hep ya hiç diyen yoğun bir sevgiyle bağlanırsın', work: 'odaklanır, araştırır ve zor işte direnirsin; güvenmediğin yerde kendini saklarsın', stress: 'kuşkucu, kapalı ya da kontrolcü olabilirsin', grow: 'güvenmeyi öğrenmek ve her şeyi kontrol etmeye çalışmadan bırakabilmek', first: 'sakin, gizemli ve etkileyici biri olarak' },
    { core: 'geniş görüşlü, inançlı ve maceracı bir yapın var; öğrenmek, yolculuk ve anlam arayışı seni canlı tutar', need: 'özgürlüğe, ufka ve bir anlam duygusuna', love: 'seni özgür bırakan, birlikte keşfedebildiğin biriyle bağ kurarsın', work: 'büyük resmi görür, insanlara ilham verirsin; ayrıntı ve rutin seni sıkabilir', stress: 'abartıp nasihat vermeye, sabırsızlaşmaya yatkın olabilirsin', grow: 'söz verdiğin işi sonuna kadar götürmek ve ayrıntıya zaman ayırmak', first: 'neşeli, açık sözlü ve cana yakın biri olarak' },
    { core: 'ciddi, sorumluluk sahibi ve hedefe kilitlenen bir yapın var; zamanla ustalaşır, emeğinin karşılığını alırsın', need: 'başarıya, saygıya ve elle tutulur bir ilerlemeye', love: 'ağır ağır güvenen, ama bağlandığında sağlam duran bir sevgiyle bağlanırsın', work: 'planlı, dayanıklı ve disiplinlisin; keyifli şeyleri ertelemeye yatkınsın', stress: 'katılaşıp fazla sert ya da kötümser olabilirsin', grow: 'dinlenmeye ve duygularını göstermeye izin vermek', first: 'ağırbaşlı, güvenilir ve olgun biri olarak' },
    { core: 'bağımsız, özgün ve fikir üreten bir yapın var; kalıpların dışında düşünür, geleceğe bakarsın', need: 'özgürlüğe, fikir alışverişine ve kendin olabilmeye', love: 'önce arkadaşlık, sonra aşk; sana alan tanıyan biriyle bağ kurarsın', work: 'yenilikçi çözümler bulur, gruplarla iyi çalışırsın; duygusal baskıdan kaçarsın', stress: 'soğuyup uzaklaşabilir, inatla kendi doğruna sarılabilirsin', grow: 'yakın ilişkide duygularını paylaşmak ve uzlaşmaya açık kalmak', first: 'ilginç, özgün ve biraz mesafeli biri olarak' },
    { core: 'duyarlı, hayal gücü geniş ve şefkatli bir yapın var; insanların hâlini kolayca sezersin', need: 'dinlenmeye, hayal kurmaya ve anlayış görmeye', love: 'fedakâr, romantik ve karşındakini derinden hisseden bir sevgiyle bağlanırsın', work: 'yaratıcılık ve sezgi gerektiren işlerde parlarsın; sınır koymak ve düzen kurmak emek ister', stress: 'kaçıp dağılabilir, başkalarının yükünü fazla taşıyabilirsin', grow: 'sınır çizmek ve hayallerini küçük, somut adımlara bağlamak', first: 'yumuşak, sezgisel ve sanatçı ruhlu biri olarak' }
  ];

  const ELEM_NAME = ['Ateş', 'Toprak', 'Hava', 'Su'];
  const ELEM_HI = [
    'Ateş ağır basıyor: canlılık, cesaret ve girişim senin doğal yakıtın. Hareketsiz kalmak ya da çok beklemek seni yorar; heves ilk adımı attırır, süreklilik için ise bilinçli bir plan gerekir.',
    'Toprak ağır basıyor: somut, düzenli ve güvenilir olmak senin doğal tarzın. Sağlam zemin ve gözle görülen sonuç seni rahatlatır; değişime ve belirsizliğe ise geç ısınabilirsin.',
    'Hava ağır basıyor: düşünmek, konuşmak ve bağlantı kurmak senin doğal tarzın. Fikir ve bilgi alışverişi seni canlı tutar; duyguları somut kararlara çevirmek ise emek isteyebilir.',
    'Su ağır basıyor: duyguların ve sezgilerin güçlü; insanların ruh hâlini çabuk yakalarsın. Bu derinlik büyük bir güç, ama kendini korumak ve duyguları sınırlamak bilinçli çaba ister.'
  ];
  const ELEM_LO = [
    'Girişim ve heves senin için biraz emek isteyen bir alan: başlamak için dışarıdan bir destek, bir tarih ya da bir yol arkadaşı iyi gelir.',
    'Düzen ve somut takip senin için biraz emek isteyen bir alan: bütçe, takvim ve rutin gibi küçük sistemler seni rahatlatır.',
    'Düşündüğünü dile getirmek ve farklı görüşlere açılmak senin için biraz emek isteyen bir alan: yazmak ve güvendiğin biriyle konuşmak yardımcı olur.',
    'Duyguları fark etmek ve paylaşmak senin için biraz emek isteyen bir alan: kendine sakin zaman ayırmak ve duygunu adlandırmak iyi gelir.'
  ];
  const MODE_NAME = ['Başlatan', 'Sürdüren', 'Uyum sağlayan'];
  const MODE_HI = [
    'Başlatan taraf ağır basıyor: yeni işleri açan, girişen ve yön gösteren birisin; bir şeyi sürdürmek için de kendine hatırlatıcılar kurmak yararlı olur.',
    'Sürdüren taraf ağır basıyor: başladığını sürdürür, sözünün arkasında durursun; değişime karşı direnç göstermeye yatkın olabilirsin.',
    'Uyum sağlayan taraf ağır basıyor: duruma göre esner, ortama kolay uyarsın; odağı ve yönünü korumak ise emek isteyebilir.'
  ];

  // Yılın konusu (profeksiyon yılına denk gelen yaşam alanı), 1–12. "Ev" sözcüğü kullanılmaz.
  const YEAR_TXT = [null,
    'Bu yıl odak sensin: beden, görünüş, kimlik ve hayatına vereceğin yön gündemde. Yeni bir döngünün başlangıcı gibidir; bu yıl atılan adımlar sonraki yılların tonunu belirleme eğilimindedir.',
    'Bu yıl para, gelir, birikim ve kendi değerini bilmek öne çıkıyor. Neye sahip olduğun ve neye değer verdiğin sorgulanır; kazanç yolları ve harcama alışkanlıkları belirleyici olur.',
    'Bu yıl iletişim, öğrenme, yazışmalar ve yakın çevre yoğun. Kurslar, belgeler ve görüşmeler gündeme gelir; zihnin her zamankinden hareketli olabilir.',
    'Bu yıl ev, aile, taşınma ve kökler etrafında dönüyor. Dışarıdan çok içeriye bakılan, temelin sağlamlaştırıldığı ya da sarsıldığı bir yıl olabilir.',
    'Bu yıl keyif, aşk, yaratıcılık ve çocuklarla ilgili konular öne çıkıyor. Kendini ifade etme ve risk alma isteği artar; oyuna ve kalbine alan açman istenir.',
    'Bu yıl iş yükü, günlük düzen ve sağlık gündemde. Bedenin sinyallerine ve sürdürülebilir alışkanlıklara dikkat edilen, çalışma koşullarının sınandığı bir yıl olabilir.',
    'Bu yıl ilişkiler, ortaklıklar, evlilik ve sözleşmeler öne çıkıyor. Önemli kararlar başkalarıyla birlikte alınır; karşındakiler sana kendini gösteren bir ayna olabilir.',
    'Bu yıl ortak para, borç ve alacak, vergi ve köklü değişimler gündemde. Bırakma ve yeniden yapılanma temaları güçlü; derin ve içe dönük bir yıl olabilir.',
    'Bu yıl yolculuk, eğitim, hukuk, yayın ve inançla ilgili konular öne çıkıyor. Ufkun genişler; dünyaya bakışını sınayan deneyimler yaşanabilir.',
    'Bu yıl kariyer, statü ve görünürlük öne çıkıyor. Emeğin kamusal sonuçları ortaya çıkar; yeni görev, terfi ya da hesap verme anları yaşanabilir.',
    'Bu yıl arkadaşlar, destekçiler, topluluklar ve gelecek planları gündemde. Yeni bağlantılar kapı açar; ait olduğun çevreler ve hedeflerin yeniden şekillenir.',
    'Bu yıl bir döngünün kapanışı gibi: dinlenme, geri çekilme, iç hesaplaşma ve perde arkası çalışma öne çıkıyor; gizli kalmış meseleler ve kurumlarla ilgili konular belirginleşebilir.'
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
      zor: 'Bu alanda yıl sabır ve düzen istiyor: yük artabilir, kararlar yavaşlayabilir. Acele etmeden planla, işi kayda geçir; şimdi kurduğun sağlam yapı sonraki yıllarda sana döner.',
      destek: 'Bu alanda yıl destekleyici: görünür olmak, teklif almak ya da bir sorumluluk üstlenmek için uygun zamanlar var. Fırsat kendiliğinden gelmez; adım atmak gerekir.',
      karma: 'Bu alanda hem açılan kapılar hem sınavlar var. Fırsatı değerlendirirken yükünü ve sınırlarını da hesaba kat; en iyi sonuç dengeli ilerleyenden çıkıyor.',
      sakin: 'Bu alan bu yıl sakin seyrediyor. Mevcut düzeni korumak, becerilerini geliştirmek ve ileriki yıllara hazırlanmak için iyi bir fırsat.',
      ipucu: ['İşle ilgili önemli yazışma ve kararları kayıt altında tut.', 'Görünür olmak istediğin bir iş ya da proje seç.', 'Yükü paylaşmayı ve net sınır koymayı dene.'] },
    { ad: 'Para ve kaynaklar', kapsam: 'gelirin, birikimin, harcamaların, ortak para ve borçların', konu: [2, 8],
      zor: 'Bu alanda yıl dikkat istiyor: beklenmedik harcamalar, bütçe baskısı ya da ortak para konularında sürtüşme olabilir. Büyük taahhütleri ertele, rakamları yazıya dök.',
      destek: 'Bu alanda yıl destekleyici: gelir, birikim ya da ortak kaynaklar için uygun zamanlar var. Fırsatları değerlendirirken sade ve yazılı kal.',
      karma: 'Bu alanda hem kazanç fırsatları hem harcama baskısı var. Küçük bir tampon oluştur, büyük kararları fırsat ve riskleri yan yana koyarak ver.',
      sakin: 'Bu alan bu yıl sakin. Bütçeni gözden geçirmek ve düzenli bir birikim alışkanlığı kurmak için sakin bir zemin.',
      ipucu: ['Aylık bütçeni bir kez yazıya dök.', 'Büyük harcamadan önce iki hafta bekle.', 'Ortak para konularında her şeyi yazılı yap.'] },
    { ad: 'İlişkiler ve sosyal hayat', kapsam: 'yakın ilişkilerin, aşk ve keyfin, arkadaşların ve çevren', konu: [7, 5, 11],
      zor: 'Bu alanda yıl sınayıcı: beklentiler ve sınırlar konuşulmayı bekliyor olabilir. Açık, nazik ve zamanında konuşmak, birikmiş gerilimleri küçük tutar.',
      destek: 'Bu alanda yıl destekleyici: yeni tanışmalar, yakınlaşma ve ortak planlar için uygun zamanlar var. Davetleri ve tekliflerini geri çevirme.',
      karma: 'Bu alanda hem yakınlaşma hem sürtüşme olabilir. Karşındakinin hâlini sormak ve kendi ihtiyacını açıkça söylemek dengeyi korur.',
      sakin: 'Bu alan bu yıl sakin. Mevcut bağları beslemek ve düzenli buluşmalarla ilişkini güçlendirmek için iyi bir zemin.',
      ipucu: ['Önemli kişilerle düzenli bir buluşma günü belirle.', 'Kırgınlığı biriktirmeden, sakin bir anda söyle.', 'Yeni bir topluluğa ya da etkinliğe katıl.'] },
    { ad: 'Ev, aile ve iç dünya', kapsam: 'evin, ailen, köklerin ve iç huzurun', konu: [4, 12],
      zor: 'Bu alanda yıl yorucu olabilir: ev ve aile konularında sorumluluk artabilir, duygusal yük birikebilir. Dinlenmeyi bir lüks değil, ihtiyaç olarak ele al.',
      destek: 'Bu alanda yıl destekleyici: ev düzeni, aile ilişkileri ya da iç huzur için olumlu adımlar atılabilir. Ertelediğin bir düzenlemeyi şimdi yapmak iyi gelir.',
      karma: 'Bu alanda hem huzur hem yük var. Ailede yük paylaşımını konuş, kendine sessiz bir zaman payı ayır.',
      sakin: 'Bu alan bu yıl sakin. Evini ve iç dünyanı toparlamak için sakin bir fırsat.',
      ipucu: ['Evde küçük bir düzenleme yap; ertelediğin bir işi bitir.', 'Ailede yük paylaşımını açıkça konuş.', 'Haftada bir kez kendine sessiz zaman ayır.'] },
    { ad: 'Kişisel gelişim ve yolculuk', kapsam: 'kendin, öğrenme, iletişim, yolculuk ve inançların', konu: [1, 3, 9],
      zor: 'Bu alanda yıl zorlayıcı olabilir: kendinle ilgili beklentilerin ve planların yeniden sınanıyor olabilir. Sabırla küçük adımlar atmak, büyük sıçramalardan daha kalıcıdır.',
      destek: 'Bu alanda yıl destekleyici: öğrenme, yolculuk ve kendini geliştirme için uygun zamanlar var. Bir kurs, yolculuk ya da yeni bir alışkanlıkla başlamak için iyi bir dönem.',
      karma: 'Bu alanda hem ilham hem dağınıklık olabilir. Tek bir hedef seçip onun etrafında ilerlemek gücünü toplar.',
      sakin: 'Bu alan bu yıl sakin. Kendin için uzun vadeli bir hedef belirlemek ve yavaş yavaş ilerlemek için uygun.',
      ipucu: ['Bu yıl öğreneceğin tek bir şey seç.', 'Haftalık küçük bir kişisel hedef koy.', 'Planlı bir yolculuk ya da yeni bir ortam dene.'] }
  ];

  // Ay metinleri
  const AY_TON = {
    zorlayici: 'Bu ay tempo ve beklentiler seni zorlayabilir. Sabırlı olmak, önemli kararları sağlam bilgiye dayandırmak ve yükü paylaşmak iyi gelir.',
    dengeli: 'Bu ay ne çok zorlayıcı ne çok kolay. Gündelik düzenini korurken küçük adımlarla ilerlemek en verimlisi olur.',
    destekleyici: 'Bu ay açılan kapılar ve destekleyici gelişmeler ağır basıyor. Görünür olmak, destek istemek ve harekete geçmek için uygun bir dönem.'
  };
  const AY_YOG = {
    yogun: 'Ay boyunca birçok önemli gelişme üst üste geliyor; planlarını biraz esnek tutmak ve dinlenmeye de yer bırakmak iyi olur.',
    orta: 'Ay orta tempoda ilerliyor; birkaç önemli tarih dışında gündelik akışın içinde kalabilirsin.',
    sakin: 'Ay görece sakin geçiyor; ertelediğin işleri toparlamak ve ileriye hazırlanmak için iyi bir zaman.'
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
    ['Destekleyici dönemleri değerlendir', 'Elverişli günler kendiliğinden bir şey getirmez; başvuru, görüşme ya da başlangıç gibi adımlar için bu günleri kullan.'],
    ['Ay döngüsünü küçük bir ritüele çevir', 'Yeni Ay’da bir niyet yaz, Dolunay’da neyi tamamladığına bak. Ayda iki kez beş dakika yeter.'],
    ['Yılın ana konusuna sadık kal', 'Yılın konusu çevresinde küçük ama düzenli adımlar atmak, her ayın gündemine kapılıp dağılmaktan daha kalıcı sonuç verir.']
  ];

  // Yaşam dönemleri (gezegen adı geçmez)
  const DONEM = {
    Sun: 'Görünürlük, otorite ve kimlik inşası dönemi; amirler, baba figürü ve itibar meseleleri öne çıkar.',
    Moon: 'Beden, ev, aile ve duygusal ihtiyaçların dönemi; hayatın ritmi ve yakın çevre belirleyici olur.',
    Mercury: 'Eğitim, ticaret, yazı ve beceri dönemi; zihinsel üretkenlik ve iletişim öne çıkar.',
    Venus: 'İlişkiler, evlilik, sanat ve keyif dönemi; bağlar ve uzlaşma belirleyici olur.',
    Mars: 'Mücadele, rekabet ve cesaret dönemi; canlılık yüksektir, sürtüşme de.',
    Jupiter: 'Büyüme, eğitim, inanç ve destek dönemi; destekleyen kişiler ve kurumlar yardımcı olur.',
    Saturn: 'Sorumluluk, yapı kurma ve olgunlaşma dönemi; zorluklar karakteri sağlamlaştırır.',
    NorthNode: 'Anlamlı karşılaşmaların ve hayat yönünü bulmanın dönemi.',
    SouthNode: 'Eskiyi bırakma, sadeleşme ve geçmişten gelen birikimi toparlama dönemi.'
  };

  root.SemRapor = { DONEM, SX, ELEM_NAME, ELEM_HI, ELEM_LO, MODE_NAME, MODE_HI, YEAR_TXT, YEAR_TIP, ALAN, AY_TON, AY_YOG, TONE_ONERI, AY_RITUEL, REHBER };
})(typeof self !== 'undefined' ? self : this);
