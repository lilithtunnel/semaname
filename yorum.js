/* Yorum — Semaname yorum katmanı (v0.2)
 * Kural tabanlı: gezegenin doğası × açının niteliği × natal noktanın anlamı × natal bağlam
 * (ev, yöneticilik, dignity, sekt) × zaman lordu bağlamı. Aynı veri her zaman aynı metni üretir;
 * bu yüzden öngörü günlüğünde test edilebilir. Metinler eğilim dilidir, hüküm değildir.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.Yorum = factory(root.AstroCore);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  const cap = s => s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s;
  const num = (x, d) => x.toFixed(d == null ? 1 : d).replace('.', ',');
  const joinTr = arr => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' ve ' + arr[arr.length - 1];
  const joinIle = arr => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' ile ' + arr[arr.length - 1];
  const joinSemi = arr => arr.join('; ');

  // ------------------------------------------------------------------ adlar ve ekler
  const NAME = {
    Sun: 'Güneş', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter', Saturn: 'Satürn',
    Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton', NorthNode: 'Kuzey Ay Düğümü', SouthNode: 'Güney Ay Düğümü',
    ASC: 'Yükselen', MC: 'MC', Fortune: 'Talih Noktası', Spirit: 'Ruh Noktası', Lilith: 'Lilith', Chiron: 'Kiron'
  };
  const GEN = {
    Sun: 'Güneş’in', Moon: 'Ay’ın', Mercury: 'Merkür’ün', Venus: 'Venüs’ün', Mars: 'Mars’ın', Jupiter: 'Jüpiter’in', Saturn: 'Satürn’ün',
    Uranus: 'Uranüs’ün', Neptune: 'Neptün’ün', Pluto: 'Plüton’un', NorthNode: 'Kuzey Ay Düğümü’nün', SouthNode: 'Güney Ay Düğümü’nün',
    ASC: 'Yükselen’in', MC: 'MC’nin', Fortune: 'Talih Noktası’nın', Spirit: 'Ruh Noktası’nın', Chiron: 'Kiron’un'
  };
  const DAT = {
    Sun: 'Güneş’e', Moon: 'Ay’a', Mercury: 'Merkür’e', Venus: 'Venüs’e', Mars: 'Mars’a', Jupiter: 'Jüpiter’e', Saturn: 'Satürn’e',
    Uranus: 'Uranüs’e', Neptune: 'Neptün’e', Pluto: 'Plüton’a', NorthNode: 'Kuzey Ay Düğümü’ne', SouthNode: 'Güney Ay Düğümü’ne',
    ASC: 'Yükselen’e', MC: 'MC’ye', Fortune: 'Talih Noktası’na', Spirit: 'Ruh Noktası’na', Chiron: 'Kiron’a'
  };
  const KEY = {
    Sun: 'kimlik ve irade', Moon: 'duygusal ihtiyaçlar', Mercury: 'zihin ve söz', Venus: 'sevgi ve değer', Mars: 'eylem ve arzu',
    Jupiter: 'inanç ve büyüme', Saturn: 'sorumluluk ve sınır', Uranus: 'özgürlük ve değişim', Neptune: 'hayal ve sezgi', Pluto: 'güç ve dönüşüm',
    NorthNode: 'büyüme yönü', SouthNode: 'bırakılacaklar', ASC: 'kimlik ve beden', MC: 'kariyer ve statü', Fortune: 'beden ve koşullar', Spirit: 'irade ve meslek', Chiron: 'yara ve şifa'
  };

  // ------------------------------------------------------------------ gezegenler
  const P = {
    Sun: {
      core: 'Güneş haritanın merkezidir: neyi “kendim” diye yaşadığın, hangi işte “ben buradayım” dediğin, nerede parlayıp nerede gölgede kaldığın. Gelenekte hayatın yönünü, babayı, otoriteyi ve itibarı gösterir; psikolojik düzeyde bilinçli benliğin, iradenin ve kendini gerçekleştirme isteğinin simgesidir. Güneş’in burcu çoğu zaman ne olduğunu değil, ne olmaya çalıştığını anlatır.',
      target: 'kimliğin, iraden ve görünürlüğün',
      lord: 'Güneş’in yönettiği dönemlerde “kimim ve neyi temsil ediyorum” sorusu öne çıkabilir: görünürlük, onay, yön ve otoriteyle ilişki. Emeğinin görülüp görülmediği, kimin önünde durduğun bu dönemde daha belirgin hissedilebilir.',
      prog: 'İlerletilmiş Güneş, kimliğinin yıllar boyunca yavaşça yön değiştiren yanını gösterir: bugün “ben” dediğin şeyin, yıllar önceki “ben”den nasıl ayrıştığını.',
      ask: 'Hangi işte ya da hangi anda “tam olarak kendim”i yaşıyorsun, ve hayatının ne kadarı bu ana benziyor?'
    },
    Moon: {
      core: 'Ay haritanın gündelik, bedensel ve duygusal tabanıdır: güvende hissetmek için neye ihtiyaç duyduğun, yorulunca nereye çekildiğin, kimin yanında rahatladığın. Gelenekte anneyi, evi, halkı ve değişken koşulları; psikolojik düzeyde duygusal hafızayı ve çocukluktan kalan alışkanlıkları gösterir. Ay çoğunlukla düşünmeden verdiğin tepkide kendini belli eder.',
      target: 'duygusal güvenliğin, beden ritmin ve aidiyet ihtiyacın',
      lord: 'Ay’ın yönettiği dönemlerde duygusal iklim, beden, ev ve yakın ilişkiler öne çıkabilir. Koşullar daha hızlı değişebilir; ruh hâlin olayları anlamak için pusula olabilir.',
      prog: 'İlerletilmiş Ay, birkaç yıllık duygusal odağını gösterir: bu aralıkta neye ihtiyaç duyduğunu ve ilginin nereye aktığını.',
      ask: 'Yorulduğunda ya da incindiğinde ilk neye sarılıyorsun, ve bu seni gerçekten besliyor mu?'
    },
    Mercury: {
      core: 'Merkür zihnin çalışma biçimidir: neyi nasıl fark ettiğin, nasıl öğrendiğin, nasıl söze ve yazıya döktüğün, nasıl pazarlık ettiğin. Gelenekte kardeşleri, belgeleri, ticareti ve gençleri; psikolojik düzeyde algı biçimini ve bağlantı kurma tarzını temsil eder. Merkür’ün burcu “ne düşündüğünden” çok “nasıl düşündüğünü” anlatır.',
      target: 'düşünme biçimin, sözün, yazışmaların ve belgelerin',
      lord: 'Merkür’ün yönettiği dönemlerde yazı, sözleşme, sınav, eğitim, yol ve haberleşme yoğunlaşabilir. Zihnin meşgul olabilir; karar vermeden önce bilgi toplamak ve ayrıntıları ayıklamak iyi gelebilir.',
      prog: 'İlerletilmiş Merkür, düşünme ve konuşma biçimindeki yavaş değişimi gösterir: ilgi alanlarının ve ifade tarzının yıllar içinde nasıl evrildiğini.',
      ask: 'Zihnin boşta kaldığında nereye gidiyor, ve bunu söze dökerken ne kadar kendin oluyorsun?'
    },
    Venus: {
      core: 'Venüs neyi çekici, değerli ve güzel bulduğunun haritasıdır: kime yaklaştığın, neye sahip çıktığın, yakınlığı hangi koşulda “iyi” saydığın. Gelenekte aşkı, evliliği, sanatı, uyumu ve kazancı; psikolojik düzeyde sevme ve sevilmeyi kabul etme kapasitesini gösterir.',
      target: 'ilişkilerin, sevgi ve değer duygun, zevkin ve kazancın',
      lord: 'Venüs’ün yönettiği dönemlerde ilişkiler, uzlaşma, estetik ve keyif alanları; bazen de para ve kazanç öne çıkabilir. İnsanlar ve bağlar olayların akışını belirleyebilir.',
      prog: 'İlerletilmiş Venüs, sevgi ve değer anlayışının yıllar içinde olgunlaşan yönünü gösterir: neyi seçtiğini ve neye artık “hayır” dediğini.',
      ask: 'Sevgiyi ya da değeri hak etmek için bir şey yapman gerektiğine inandığın bir yer var mı?'
    },
    Mars: {
      core: 'Mars harekete geçme biçimindir: neyi nasıl istediğin, nasıl mücadele ettiğin, öfkeyi nasıl taşıdığın, ne zaman “yeter” dediğin. Gelenekte çatışmayı, rekabeti, ateşi ve kazayı; psikolojik düzeyde iradenin dışa dönük gücünü ve sınır çizme yeteneğini gösterir. Bastırıldığında öfkeye, sahiplenildiğinde cesarete yaklaşır.',
      target: 'eyleme geçme gücün, cesaretin ve öfkeyle ilişkin',
      lord: 'Mars’ın yönettiği dönemlerde hız, rekabet, çatışma ve cesaret isteyen kararlar öne çıkabilir. Hareket alanın genişleyebilir; acele ve sürtüşme de artabilir.',
      prog: 'İlerletilmiş Mars, arzunun ve mücadele tarzının yavaşça yön değiştirmesini gösterir: neyin hâlâ savaşmaya değer olduğunu.',
      ask: 'Öfkelendiğinde ya da bir şeyi çok istediğinde bunu bedeninde ilk nerede hissediyorsun, ve o hissi nereye yönlendiriyorsun?'
    },
    Jupiter: {
      core: 'Jüpiter anlamın ve genişlemenin gezegenidir: nerede güvenle büyüdüğün, neye inandığın, kimden destek gördüğün. Gelenekte bolluğu, hukuku, yüksek öğrenimi, yolculuğu ve koruyucuları; psikolojik düzeyde güveni, iyimserliği ve anlam arayışını gösterir. Armağanı cömertliktir, bedeli ölçüyü kaçırmaktır.',
      target: 'inançların, büyüme alanın ve seni koruyan yapılar',
      lord: 'Jüpiter’in yönettiği dönemlerde genişleme, öğrenme, yolculuk, hukuki ve kurumsal destek, akıl hocaları ve anlam arayışı öne çıkabilir; iyi fırsatların yanında “fazlaya kaçma” riski de olabilir.',
      ask: 'Hayatında seni gerçekten büyüten ve güven veren şey ne, ve ona ne kadar sahip çıkıyorsun?'
    },
    Saturn: {
      core: 'Satürn zamanın, sınırın ve yapının gezegenidir: neyin kalıcı olduğu, neyi taşıyabildiğin, nerede yük ve sorumluluk hissettiğin. Gelenekte gecikmeyi, kaybı, yaşlıları, otoriteyi ve disiplini; psikolojik düzeyde korkuyu, olgunlaşmayı ve ustalığı gösterir. Satürn’ün baskı kurduğu alan, yıllar içinde emeğin ve ustalığın biriktiği alana dönüşebilir.',
      target: 'sorumlulukların, sınırların ve uzun vadeli yapıların',
      lord: 'Satürn’ün yönettiği dönemlerde ciddiyet, sorumluluk, kurumsal yapı, sınav ve uzun soluklu emek öne çıkabilir; ödül gecikebilir ama kalıcı olma eğilimindedir.',
      ask: 'Hangi sorumluluğu taşırken hem yoruluyor hem de kendini sağlam hissediyorsun?'
    },
    Uranus: {
      core: 'Uranüs kalıbı bozan, beklenmedik olanı getiren ve bireyselleşmeyi uyandıran gezegendir: nerede “böyle devam etmem” dediğin, neyin birden çatladığı. Bir kuşak gezegeni olduğu için burcu bir kuşağın ortak sarsıntı alanını, evi ise bu sarsıntının sana kişisel olarak nereden geldiğini gösterir.',
      target: 'özgürlük ve değişim ihtiyacın',
      ask: 'Hangi konuda “böyle devam etmem” demeyi erteliyorsun?'
    },
    Neptune: {
      core: 'Neptün sınırların inceldiği yerdir: ilhamla yanılsamanın, şefkatle kaçışın aynı kaynaktan beslendiği alan. Bir kuşak gezegeni olduğu için burcu ortak bir hayali ve ortak bir sisi, evi ise bunun hayatında nerede hissedildiğini gösterir.',
      target: 'ideallerin, hayal gücün ve sezgin',
      ask: 'Hangi konuda gördüğünle görmek istediğin arasındaki fark bulanıklaşıyor?'
    },
    Pluto: {
      core: 'Plüton gücün, kontrolün ve derinliğin gezegenidir: neyi gömdüğün, neyi bırakmakta zorlandığın, nerede yıkılıp yeniden kurulduğun. Bir kuşak gezegeni olduğu için burcu kuşağın ortak sınavını, evi ise yoğunluğun, takıntının ve yeniden doğuş kapasitesinin sende nerede çalıştığını gösterir.',
      target: 'güç ilişkilerin, kontrol ihtiyacın ve dönüşüm kapasiten',
      ask: 'Hangi konuda kontrolü bırakmak seni en çok korkutuyor, ve bırakırsan ne olacağını düşünüyorsun?'
    },
    NorthNode: {
      core: 'Ay düğümleri tutulma eksenidir: Kuzey Düğüm hayatın seni çağırdığı, henüz rahat olmadığın büyüme yönünü; Güney Düğüm ustalaştığın ama tekrara dönüşmüş konforlu kalıbı gösterir. Eksenin iki ucu birbirine düşman değildir: biri yönü, öbürü bagajı anlatır.',
      target: 'büyüme yönün ve bırakman gerekenler',
      lord: 'Kuzey Düğüm dönemi kısa bir yükseliş ve artış geçişidir: yeni bağlantılar, büyüme fırsatları ve öne çıkma.',
      ask: 'Alıştığın ve çok iyi yaptığın hangi şey seni artık büyütmüyor, ve henüz beceremediğin hangi şey seni çağırıyor?'
    },
    SouthNode: { core: '', target: 'bırakman gerekenler', lord: 'Güney Düğüm dönemi kısa bir azalma, arınma ve kapanış geçişidir: sadeleşme, vedalaşma ve yük atma.' },
    Chiron: {
      core: 'Kiron, Satürn ile Uranüs arasında dolanan küçük bir gök cismidir (1977’de keşfedildi). Modern astrolojide yarayı ve o yaradan doğan şifa becerisini temsil eder: tam kapanmayan ama başkalarına yol göstermeyi öğreten hassas nokta. Gösterdiği alanda kendini yetersiz ya da dışarıda hissetmek yaygındır; zamanla aynı alan, başkalarına yol gösterebildiğin yer olabilir.',
      target: 'en hassas noktan ve oradan doğan şifa becerin',
      ask: 'Hangi konuda en çok kırılgan hissediyorsun, ve aynı konuda başkasına yol göstermeyi hiç denedin mi?'
    },
    ASC: { target: 'bedenin, kimliğin ve hayata yön veren tavrın' },
    MC: { target: 'kariyerin, statün ve toplum içindeki yerin' },
    Fortune: {
      core: 'Talih Noktası, Güneş ile Ay arasındaki mesafenin Yükselen’den ölçülmesiyle bulunur: beden, sağlık, maddi koşullar ve başına gelenler; seçmediğin ama içinde yaşadığın akış. Burası genellikle çaba harcamadan rahat ettiğin alanı gösterir.',
      target: 'bedenin, maddi koşulların ve talihin akışı',
      ask: 'Hangi alanda çaba harcamadan rahat ediyorsun, ve bu rahatlığı yeterince kullanıyor musun?'
    },
    Spirit: {
      core: 'Ruh Noktası aynı mesafenin ters yönden ölçülmesidir: irade, zihin, mesleki yönelim ve eylem; ne yapmayı seçtiğin. Talih Noktası “sana gelen”i, Ruh Noktası “senin yaptığın”ı anlatır.',
      target: 'iraden, mesleki yönelimin ve bilinçli seçimlerin',
      ask: 'Kimse seni zorlamasa, zamanını bilinçle nereye harcardın?'
    }
  };

  // ------------------------------------------------------------------ burçlar
  const SIGN = [
    { light: 'doğrudan, atılgan ve başlatıcı', shadow: 'sabırsız, tek hamlelik ve çabuk bırakan', zr: 'başlatma, cesaret ve rekabet; kendini ortaya koyma' },
    { light: 'sabırlı, duyusal ve güvenilir', shadow: 'inatçı, sahiplenici ve değişime direnen', zr: 'kaynak biriktirme, istikrar ve maddi güvenliği sağlamlaştırma' },
    { light: 'meraklı, çevik ve konuşkan', shadow: 'dağınık, yüzeyde kalan ve karar veremeyen', zr: 'öğrenme, yazışma, çoklu ilgiler ve bağlantı ağları' },
    { light: 'koruyucu, sezgisel ve besleyici', shadow: 'alıngan, geçmişe tutunan ve kabuğuna çekilen', zr: 'aile, ev, kökler ve duygusal güvenlik; bir topluluk içinde yer edinme' },
    { light: 'cömert, yaratıcı ve görünür', shadow: 'gururlu, onay arayan ve gözden düşmeyi kaldıramayan', zr: 'görünürlük, yaratıcılık, liderlik ve tanınma' },
    { light: 'titiz, analitik ve hizmet odaklı', shadow: 'eleştirel, mükemmeliyetçi ve kaygıya eğilimli', zr: 'beceri, düzen, ayrıntı işi ve hizmet; yeteneklerin inceltilmesi' },
    { light: 'dengeli, ilişkisel ve estetik', shadow: 'kararsız, çatışmadan kaçınan ve fazla uzlaşan', zr: 'ortaklıklar, sözleşmeler, uzlaşma ve sosyal denge' },
    { light: 'yoğun, derin ve stratejik', shadow: 'gizli, kontrolcü ve tavizsiz', zr: 'derinleşme, kriz ve yeniden yapılanma, ortak kaynaklar ve güç ilişkileri' },
    { light: 'geniş görüşlü, inançlı ve maceracı', shadow: 'abartılı, vaaz verici ve sabırsız', zr: 'yolculuk, eğitim, inanç, hukuk ve ufuk genişletme' },
    { light: 'yapı kuran, hırslı ve sabırlı', shadow: 'mesafeli, katı ve kendine acımasız', zr: 'kurumsal emek, sorumluluk, uzun vadeli hedefler ve otoriteyle ilişki' },
    { light: 'bağımsız, ilkeli ve topluluk odaklı', shadow: 'kopuk, inatçı ve duygudan kaçan', zr: 'gruplar, ağlar, ilkeler, yenilik ve kolektif projeler' },
    { light: 'sezgisel, şefkatli ve sınırsız', shadow: 'dağılan, kaçışa yatkın ve sınır koyamayan', zr: 'sezgi, inziva, şefkat, ruhsal arayış ve belirsizlikle barışma' }
  ];

  // ------------------------------------------------------------------ gezegen × burç (natal yorumun özgün katmanı)
  // Her dizi 12 burç için (Koç … Balık) tek bir deneyim cümlesi taşır. Dignity burada anlatılmaz; dignityTxt() ayrıca söyler.
  const PS = {
    Sun: [
      'Kendin olmayı eylemle öğrenirsin: bir şeyi uzun uzun düşünmeden önce denersin ve kim olduğunu çoğu zaman attığın ilk adımda fark edersin. Beklemek bu yerleşimin en zor sınavıdır.',
      'Kimliğin elle tutulur şeylerde kök salar: emek, beden, mekân ve güvenilirlik. Acele edilen yerde huzursuz olur, zamanla kurulan şeyde kendini bulursun; değişimin yavaş ama kalıcıdır.',
      'Kendini fikirler, sorular ve bağlantılar arasında bulursun; “ben kimim” sorusunun tek bir cevabı olmaması seni hem özgürleştirir hem yorar. Sözün ve merakın taşıyıcı gücündür.',
      'Kimliğin ait olduğun yerler ve baktığın insanlarla biçimlenir; güvende hissettiğinde parlar, tehdit altında kabuğuna çekilirsin. Duygusal hafızan güçlü bir pusuladır ama seni geçmişe de bağlayabilir.',
      'Kalbinle yaşadığın şeyi görünür kılmak istersin. Takdir seni besler, ama asıl yakıtın içten gelen yaratıcı bir coşkudur; gururun incindiğinde bile cömertliğin devrede kalır.',
      'Kendini işe yarar olmak ve bir şeyi gerçekten iyi yapmak üzerinden tanımlarsın. Ayrıntıya gösterdiğin özen armağanın, “yeterince iyi değil” duygusu ise bedelindir.',
      'Kimliğini ilişkide, karşındakiyle kurduğun dengede keşfedersin; adalet ve estetik duygun güçlüdür. “Ben ne istiyorum” sorusunu “biz nasıl uyuşuruz”un önüne koymayı öğrenmek bu yerleşimin sınavıdır.',
      'Yüzeyle yetinmezsin; kim olduğunu krizlerde, kayıplarda ve sır sayılan şeylerin altında bulursun. Yoğunluğun seni korur, korunman ise zamanla yalnızlık getirebilir.',
      'Kimliğin anlam arayışıyla yürür: öğrenmek, uzağa gitmek, bir inanca ya da büyük bir soruya bağlanmak seni canlı tutar. Kısıtlanmak sana en ağır gelen şeydir.',
      'Kendini sorumluluk ve ustalık üzerinden kurarsın; hedeflerin uzun vadelidir ve zamanla karşılığını verir. Kendine acımasız davranmak bu yerleşimin sessiz bedeli olabilir.',
      'Kimliğin bir fikre, bir topluluğa ya da bir ilkeye bağlanabilir; farklı olmaktan çekinmezsin ama kopuk kalma riskin de vardır. İnsana mesafeli, insanlık için sıcak olmak bu yerleşimin tipik geriliminden biridir.',
      'Sınırların geçirgen olduğu yerde kendini bulursun: sezgi, şefkat, hayal gücü. Başkasının duygusunu kendi duygun sanmak ve onda kaybolmak bu yerleşimin sınavıdır.'
    ],
    Moon: [
      'Duygusal tepkin hızlı ve doğrudandır: hissettiğini hemen eyleme çevirir, sonra geçip gidersin. Güven, kendi başına karar verebilmekten gelir; beklemek ve bastırmak seni tüketir.',
      'Güven duygun beden, düzen ve tanıdık duyularla kurulur: iyi bir yemek, bildik bir oda, sabit bir rutin. Sakinleşme kapasiten yüksektir ama değişim duygusal bir tehdit gibi hissedilebilir.',
      'Hissettiğini adlandırınca rahatlarsın; konuşmak, yazmak ya da bir şeyi anlatmak duyguyu işlemenin yoludur. Duyguyla düşünceyi karıştırabilir, hissetmek yerine açıklamaya kayabilirsin.',
      'Duygusal sezgin güçlüdür ve ihtiyaçlarını bilmen kolaydır. Bakım verdiğinde ve bakım gördüğünde güvende hissedersin; dalgalanmaları taşıma biçimin ilişkilerinin tonunu belirler.',
      'Görülmeye ve sevildiğini hissetmeye ihtiyaç duyarsın; sıcaklığın ve cömertliğin dışarı akar. Gurur duygusal bir kalkan olabilir: incindiğinde bunu göstermek zor gelir.',
      'Güven duygun düzen, işe yararlılık ve kontrol edilebilir ayrıntılarla bağlıdır. Endişeye çözüm üretmeye eğilimlisin; kendine şefkat göstermek çoğu zaman daha zor bir beceridir.',
      'Duygusal denge ilişkide aranır; ortamdaki gerilimi hemen hisseder ve yatıştırmak istersin. Kendi duygunu ikinci plana atmak, uyumu korumanın bedeli olabilir.',
      'Duygular derin, yoğun ve çoğu zaman gizli yaşanır; güven kolay verilmez. Rahatlık kendiliğinden gelmez, yoğunluğun içinden geçilerek kazanılır; gerçek bir bağ kurulduğunda sadakat çok güçlüdür.',
      'Duygusal olarak özgürlüğe ve anlama ihtiyaç duyarsın; açık hava, hareket ve iyimserlik seni iyileştirir. Yakınlık sıkıştırıcı ya da yük gibi gelirse uzaklaşma eğilimin devreye girebilir.',
      'Duygularını ölçülü ve kontrollü taşırsın; güven başarı ve sorumluluk duygusuyla kurulur. İhtiyaç duymayı zayıflık saymak ve kendine yumuşak davranmayı ertelemek bu yerleşimin sınavıdır.',
      'Duygusal alan, bağımsızlık ve mesafeyle güvende hisseder; duyguları analiz etmek rahatlatır. Yakınlıkla özgürlüğü bir arada tutmak öğrenilmesi gereken bir dengedir.',
      'Duygusal gözeneklerin açıktır: çevrendekilerin ruh hâlini kolayca içine alırsın. Yalnızlık, sanat ve doğa dinlendirir; sınır koymayı ve kaçışla dinlenmeyi birbirinden ayırmayı öğrenmek önemlidir.'
    ],
    Mercury: [
      'Zihin hızlıdır ve sonuca atlar; ilk içgüdüyle konuşur, ayrıntıya sonra dönersin. Doğrudanlığı ve tartışmayı seversin; sabırla dinlemek öğrenilen bir beceridir.',
      'Zihin yavaş ama sağlam çalışır; bir şeyi anlamak için zaman ve somut bir örnek ister. Bir kez karar verdiğinde fikrini değiştirmek zordur; pratik zekân ve sağduyun güçlü yanındır.',
      'Zihin çevik, meraklı ve çok yönlüdür; bilgiyi hızla toplar, bağlantıları kurarsın. Derinlik için tek bir konuda kalmayı öğrenmek asıl meydan okumadır.',
      'Düşünce duygusal hafızayla iç içedir: bir şeyi anlamak çoğu zaman önce onu hissetmekle başlar. Ruh hâlin zihnin kalitesini doğrudan etkiler.',
      'Konuşma ve yazı etkileme gücü taşır; fikirlerini içtenlikle ve dramatik bir sıcaklıkla anlatırsın. Fikrine itiraz edilmesi, sana itiraz edilmiş gibi hissedilebilir.',
      'Analitik, ayrıntıcı ve doğruluğa düşkün bir zihnin var. Eleştirel gücün armağan, kendi fikirlerine uyguladığın acımasız titizlik ise bedeldir.',
      'Düşünce iki tarafı da tartar; adil, diplomatik ve estetik bir dil kurarsın. Karar noktasında “ama öbür taraf da” demek seni uzun süre bekletebilir.',
      'Zihin görünenin altını kazar; motivasyonları, sırları ve gizli bağlantıları sezersin. Araştırmacı ve sorgulayıcı bir gücün var; şüpheyi ve her şeyi kendine saklama eğilimini dengelemek gerekir.',
      'Büyük resmi, kavramları ve ilkeleri görürsün; ayrıntıyı sıkıcı bulabilirsin. Dürüst ve cesur konuşursun; kestirme genellemeler ve düşünmeden söylenmiş sözler ilişkilerde hata payı doğurabilir.',
      'Düşünce planlı, ciddi ve sonuç odaklıdır; az ama ağır konuşursun. Kendi görüşüne karşı sert bir iç eleştirmen taşıyabilirsin; mizahın çoğu zaman kuru ve gecikmeli gelir.',
      'Zihin özgün, soyut ve sistem kuran bir tarzda çalışır; kalıpların dışında düşünürsün. Fikirlerini anlatırken herkes senin hızında yetişemeyebilir, sabırla anlatmak gerekir.',
      'Zihin sezgiyle, imgeyle ve müzikle çalışır; mantıksal sıralama zorlaşabilir. Yaratıcı ve empatik algın güçlüdür, belge ve ayrıntıda dışarıdan bir kontrol desteği işe yarar.'
    ],
    Venus: [
      'Çekim hızlı ve doğrudandır; ilk adımı atmayı ve peşinden gitmeyi seversin. Sabırsızlık ve “hemen şimdi” hâli ilişkinin ritmini zorlayabilir.',
      'Sevgi duyusal, sadık ve sabırlıdır; beden, zevk ve güvenilirlik değer ölçütündür. Sahip çıkmak hem bağlılığın hem sahiplenmenin kapısını açar.',
      'Sevgi sohbetle ve meraklı bir oyunla başlar; zihin çekiciliği önceliklidir. Bağlılık, çeşitlilik ihtiyacıyla zaman zaman sınanabilir.',
      'Sevgi bakım vermek ve bir yuva kurmak biçiminde ifade edilir; güvenli bağlanma arzun güçlüdür. Alınganlık ve geçmiş kırgınlıkları taşımak yakınlığın gölgesidir.',
      'Sevgi cömert, tutkulu ve gösterişli yaşanır; takdir edilmek ve öne çıkarılmak istersin. Sevildiğini kanıtlama arzusu kalbi hem ısıtır hem yorar.',
      'Sevgi küçük hizmetlerle, dikkatle ve iyileştirme çabasıyla gösterilir. Kusursuzluk beklentisi yakınlığı zorlaştırabilir; kendini eleştirmeden sevmek öğrenilen bir beceridir.',
      'Uyum, zarafet ve adalet duygusu güçlüdür; ilişki kurmak doğal gelir. İlişkiyi korumak için kendi isteğini ertelemek zamanla birikebilir.',
      'Sevgi tam, yoğun ve her şeyi ya da hiçbir şeyi ister; sadakat ve güven derinleşme biçimidir. Kıskançlık ve kontrol, yakınlığın riskli tarafıdır.',
      'Sevgi özgürlük ve ortak bir ufukla beslenir; seni ilham veren, büyüten kişiye bağlanırsın. Bağlanma ile kaçma arasında gidip gelmek ilişkilerin sınavı olabilir.',
      'Sevgi ciddiyet, sadakat ve zamanla kanıtlanır; ilişkiyi yapı ve sorumlulukla kurarsın. Duyguyu göstermekte ağır, bağlandığında kalıcı olabilirsin.',
      'Sevgi arkadaşlık ve fikir ortaklığı üzerinden kurulur; bağımsızlık ilişkide vazgeçilmezdir. Yakınlık ve mesafe dengesini sürekli yeniden müzakere etmek gerekir.',
      'Sevgi şefkatli, fedakâr ve sınırsızdır; sanat ve ruhsal yakınlık seni besler. İdealleştirme ve kendini feda etme eğilimi sınır koymayı gerektirir.'
    ],
    Mars: [
      'Eylem doğrudan, hızlı ve cesurdur; engele hemen yüklenirsin. Sabırsızlık ve “önce yap sonra düşün” hâli, öğrenilmesi gereken fren noktasıdır.',
      'Yavaş başlar ama başlayınca durdurulması zordur; sabır ve dayanıklılığın güçlüdür. Öfken geç alevlenir ve geç söner.',
      'Eylem zihinle yürür: tartışma, söz ve birden çok işle uğraşarak mücadele edersin. Gücün dağılabilir; bir hedefe kilitlenmek önemli bir öğrenmedir.',
      'Öfke doğrudan söylenmez; dolaylı, edilgen ya da korumacı biçimde dışa vurulur. Sevdiklerini korumak güçlü bir motivasyondur; sınırı açıkça söylemek öğrenilen bir beceridir.',
      'Eylem gururlu, cömert ve görünürdür; bir şeyi sahneleyerek ya da tüm kalbinle yaparsın. Onurun zedelendiğinde öfken büyür; takdir arayışı motivasyonunun bir parçasıdır.',
      'Mücadele ayrıntı, beceri ve verimlilik üzerinden yürür; titizlikle çalışırsın. Eleştirel güç kendine çevrilirse tükenmişlik ve gerginlik getirebilir.',
      'Doğrudan çatışmadan kaçınırsın; kendi başına karar vermek yerine tartışmaya girersin. İlişkide adalet için savaşırsın; öfkeni ifade etmek ilişkiyi tehdit gibi hissettirebilir.',
      'Derin, stratejik ve ısrarcı bir iradedir; hedefe odaklanma gücün yüksektir. Öfke sessizce birikir, gerektiğinde keskin çıkar; güç mücadelelerinde kontrolü bırakmak sınavdır.',
      'Eylem inanç ve maceradan beslenir; büyük hedefler seni harekete geçirir. Aceleci genellemeler ve fazla vaat tehlikesi yolculuğun gölgesidir.',
      'Eylem disiplinli, stratejik ve dayanıklıdır; hedefe uzun soluklu çalışarak ulaşırsın. Hırs ve kontrol, iç baskıya dönüşmemelidir.',
      'Mücadele bir ilke ya da topluluk için verilir; kalıpları kırmaya yönelik eylemi seversin. Soğuk ya da öngörülemez öfke tepkileri yakınlarını şaşırtabilir.',
      'Eylem belirsiz bir akıştan beslenir; ilhama ve şefkate dayalı davranırsın. Doğrudan istemek ve sınır koymak zor gelir; gücün dağılmaması için net bir yön gerekir.'
    ],
    Jupiter: [
      'Büyüme cesur girişimlerle gelir; fırsatları sezip atılırsın. Heves hızla yükselir, takip eksikliği ise bedeldir.',
      'Büyüme sabırlı birikimle olur; maddi güvenlik, güzellik ve zevk anlam taşır. Konfora fazla yaslanmak gelişimi yavaşlatabilir.',
      'Merak ve bilgi bolluğu vardır ama anlam bütünlüğü zor kurulur. Çok şey öğrenip az şeyin derinine inme riski taşırsın.',
      'Cömertlik, koruma ve duygusal bolluk büyüme alanındır; aile ve ev destek kaynağıdır. Sahiplenici korumacılık fazla yumuşaklığa dönebilir.',
      'Cömert, sıcak ve kendine güvenlisin; liderlik ve yaratıcılık büyüme alanındır. Gösteriş ve abartılı beklenti ölçüyü kaçırtabilir.',
      'Ayrıntıya gösterilen özen anlamdan koparabilir; hizmet ve beceri geliştirerek büyürsün. İyimserlik ile titizlik arasında denge kurmak gerekir.',
      'İlişkiler, adalet ve ortaklık büyümenin kapısıdır; uyum ve işbirliğiyle genişlersin. Başkasına fazla bağlı kalmak kendi yönünü gölgeleyebilir.',
      'Derinlik, ortak kaynaklar ve krizlerden geçerek büyürsün; zorluğu anlamlandırma gücün vardır. Fazla kontrol ya da gizlilik desteği engelleyebilir.',
      'İnanç, öğrenme ve yolculukla genişleme doğal akışındır. Aşırı iyimserlik ve ölçüsüz vaatler dikkat ister.',
      'Büyüme yavaş ve emekle gelir; iyimserlik gerçeklikle sınanır. Zamanla kurulan itibar kalıcı ve güvenilirdir.',
      'Topluluk, ilke ve yenilik büyüme alanındır; insanlık için bir ideale inanırsın. Soyut ideal ile kişisel bağ arasında mesafe kalabilir.',
      'Şefkat, sezgi ve ruhsal anlam bolluğu büyüme alanındır. Sınırsızlık ve kaçış eğilimi dengelenmeli; yardım ederken kendini tüketme riski vardır.'
    ],
    Saturn: [
      'Kendi başına harekete geçmek konusunda temkinli ya da ertelemeci olabilirsin; öfke ve inisiyatif hak edilmesi gereken şeyler gibi hissedilir. Zamanla kazanılan öz disiplin, başlatma gücünü kalıcı kılabilir.',
      'Güvenlik, para ve sahip olduklarını koruma konusunda ciddi bir kaygı taşıyor olabilirsin; “yeterince sağlam değil” duygusu seni biriktirmeye iter. Emekle kurulan kalıcı bir güvence bu yerleşimin ödülü olabilir.',
      'Düşünceni ve sözünü ölçerek kullanıyor, söylemeden önce tartıyor olabilirsin; yanlış anlaşılma ya da yetersiz bulunma korkusu seni susturabilir. Yavaş ama derin öğrenir, sözün zamanla ağırlık kazanır.',
      'Duygusal güvenlik ve aile konusunda erken bir sorumluluk taşımış, yardıma muhtaç görünmeyi zor bulmuş olabilirsin. Zamanla kendi yuvanı ve güvenilir bir duygusal zemin kurma kapasiten gelişir.',
      'Görünür olmak ve beğenilmek ciddi bir mesele gibi gelebilir; kendini gösterirken içindeki eleştirmenle yarışırsın. Yaratıcılığın disiplinle ve zamanla serbest kalır, onay beklemediğinde daha parlak olabilir.',
      'İşe, düzene ve sağlığa titiz, bazen aşırı eleştirel bir iç sesle yaklaşıyor olabilirsin; yeterince iyi yapmama korkusu çalışma temponu yönetebilir. Ustalık zamanla gelir ve kalıcıdır.',
      'İlişkide adalet, sözleşme ve bağlılık konusunda ciddi olabilirsin; bağları geç kurar ama kurduklarını uzun süre taşırsın. Yük bir ilişkiyle paylaşıldığında hafifler.',
      'Güven, yakınlık ve kontrol konusunda derin bir temkin taşıyor olabilirsin; kayıp korkusu kapanmana yol açabilir. Olgunlukla kurulan bağlar derin ve güvenilir olabilir.',
      'İnanç ve anlam konusunda ciddi, sorgulayan bir tutum taşıyor olabilirsin; öğrenmeyi disiplinle, bazen kuşkuyla yürütürsün. Şüphe ile inanç arasındaki yolculuk sağlam bir bilgeliğe dönüşebilir.',
      'Sorumluluk, yapı ve uzun vadeli hedeflerde kendi alanındasın; olgunluğu erken yaşta öğrenmiş olabilirsin. Asıl sınav iş yükü ile kendine gösterdiğin sertlik arasında denge kurmak olabilir.',
      'Topluluk, ilke ve sistemler konusunda ciddi bir sorumluluk hissediyor olabilirsin; mesafeli ama güvenilirsin. Yeniliği disiplinle birleştirmek bu yerleşimin armağanı olabilir.',
      'Belirsizlik, inanç ve kaygıyla ilişkide sınır koymaya çalışıyor olabilirsin; görünmeyen korkularla yüzleşmek gündeme gelebilir. Ruhsal bir disiplin ya da düzenli bir iç pratik huzur getirebilir.'
    ],
    Uranus: [
      'Bu burç yıllarca aynı kuşağa damgasını vurur: özgürlük arayışı doğrudan eyleme ve öncülüğe yönelir. Sende bu, kalıbı bozan ani atılımlar olarak belirebilir.',
      'Bu kuşakta değişim değerlerde, parada ve doğayla ilişkide kendini gösterir; güvenlik tanımları sarsılır. Sende bu, neye sahip olduğun ve neye değer verdiğin konusunda ani yön değişikliklerine dönüşebilir.',
      'Bu kuşakta zihin, iletişim ve teknoloji alanında sıçramalar yaşanır; bilginin dolaşım biçimi yenilenir. Sende bu, fikirlerin beklenmedik anlarda gelmesi ve alışılmış öğrenme yollarından sıkılmakla görünebilir.',
      'Bu kuşakta ev, aile ve aidiyet kavramı sorgulanır; kökler ile özgürlük arasında bir gerilim belirir. Sende bu, nerede ve kiminle “evde” hissettiğini yeniden tanımlama isteği olarak görünebilir.',
      'Bu kuşakta yaratıcılık, aşk ve kendini ifade etme kalıpları kırılır. Sende bu, alışılmış bir biçime sığmayan bir yaratıcılık ve ilişkide özgün bir tarz olarak belirebilir.',
      'Bu kuşakta çalışma, sağlık ve gündelik düzen yeniden kurulur; verimlilik anlayışı dönüşür. Sende bu, rutinlere çabuk sıkılmak ve işi kendi yöntemlerinle yapma isteği olarak görünebilir.',
      'Bu kuşakta ilişki ve ortaklık biçimleri sarsılır; bağlılık ile bağımsızlık arasında yeni dengeler aranır. Sende bu, ilişkide alan ve özgürlük ihtiyacı olarak belirebilir.',
      'Bu kuşakta güç, ortak kaynaklar ve yakınlık konularında ani yüzleşmeler yaşanır; saklı olan beklenmedik biçimde açığa çıkar. Sende bu, yoğun duyguların birdenbire yüzeye çıkması olarak görünebilir.',
      'Bu kuşakta inanç, eğitim ve dünya görüşü sarsılır; ufku genişleten ani gelişmeler öne çıkar. Sende bu, bir fikre ya da bir yere ani ilgi ve inanç değişimleri olarak belirebilir.',
      'Bu kuşakta kurumlar, otorite ve toplumsal yapılar çatırdar; kökten yapısal yenilik gündeme gelir. Sende bu, otoriteyle ilişkide ve kariyer yönünde kalıp bozan tercihler olarak görünebilir.',
      'Bu kuşakta özgürlük, topluluk ve teknoloji doğal bir yerde buluşur; kolektif bir yenilik çağrısı güçlüdür. Sende bu, arkadaş çevresinde ve ait olduğun gruplarda sıra dışı bir yer olarak belirebilir.',
      'Bu kuşakta sezgi ve ruhsallık beklenmedik biçimde uyanır; sınırlar teknoloji ile ruhsallık arasında yeniden çizilir. Sende bu, iç dünyanda ani kavrayışlar ve sezgisel sıçramalar olarak görünebilir.'
    ],
    Neptune: [
      'Bu kuşakta ortak hayal ve idealler cesur başlangıçlarla ilişkilidir; sezgi eyleme dökülmek ister. Sende bu, ilham aldığında hızla atılmak ama yönü sonradan netleştirmek olarak görünebilir.',
      'Bu kuşakta değerler, maddi güvence ve doğa idealize edilir; ortak hayal somut olana bağlanmak ister. Sende bu, para ve güzellik konusunda sezgisel bir duyarlılık, ama bazen yanılsama olarak belirebilir.',
      'Bu kuşakta algı ve bilgi akışı sezgiye ve imgeye açılır; gerçek ile hayal arasındaki çizgi bulanıklaşabilir. Sende bu, söylenenin ötesini sezmek ve bazen ayrıntıyı kaçırmak olarak görünebilir.',
      'Bu kuşakta ev, aile ve ruhsal köklere dair ortak bir özlem ve duyarlılık vardır. Sende bu, çocukluğuna ve aileye dair hayalle gerçek arasında bir sis ya da derin bir şefkat olarak belirebilir.',
      'Bu kuşakta yaratıcılık, sanat ve romantik ideal, parıltı ile hayal kırıklığı arasında gidip gelir. Sende bu, aşkı idealize etmek ve yaratıcı ilhamı kolay yakalamak olarak görünebilir.',
      'Bu kuşakta hizmet, şefkat ve şifa ideali güçlüdür; çalışma ve sağlıkta yanılsama ile ilham iç içedir. Sende bu, başkaları için fazla yüklenmek ve bedenin duyarlılığı olarak belirebilir.',
      'Bu kuşakta ilişkide ideal beklentiler yüksektir; gerçek ile hayal arasında sınanma yaşanır. Sende bu, karşındakini olmasını istediğin gibi görmek ve derin bir empati olarak görünebilir.',
      'Bu kuşakta güç, yakınlık ve ortak kaynaklar konusunda saklı olanı sezme gücü artar; gizem derinleşir. Sende bu, derin duyguları sezgiyle okumak ve belirsiz bağlarda kaybolma riski olarak belirebilir.',
      'Bu kuşakta inanç, ruhsallık ve evrensel anlam arayışı öne çıkar; idealizm ile kafa karışıklığı yan yanadır. Sende bu, geniş bir vizyon ve inançta sınır belirsizliği olarak görünebilir.',
      'Bu kuşakta kurumlara ve otoriteye duyulan inanç çözülür; yeni bir ortak ideal arayışı doğar. Sende bu, kariyer yönünde belirsizlik ya da bir ideali temsil etme isteği olarak belirebilir.',
      'Bu kuşakta topluluk, teknoloji ve insanlık ideali iç içe geçer; ortak hayal güçlü, ama sınır belirsizdir. Sende bu, arkadaşlık ve ideallerde güçlü bir aidiyet ve hayal kırıklığı olarak görünebilir.',
      'Bu kuşakta sezgi, şefkat ve ruhsal arayış kendi burcunda genişler; ortak hayal sınırsız ama dağınık olabilir. Sende bu, derin bir duyarlılık ve sınırları korumakta güçlük olarak belirebilir.'
    ],
    Pluto: [
      'Bu kuşakta güç ve dönüşüm temaları eylem, kimlik ve “ben” duygusu etrafında yoğunlaşır. Sende bu, hayatının bir noktasında kendini sıfırdan kurma cesareti olarak belirebilir.',
      'Bu kuşakta güç, değerler ve maddi kaynaklar etrafında köklü bir yeniden yapılanma yaşanır. Sende bu, para ve sahip olunan şeylerle ilişkide yoğun, bazen sahiplenici bir tutum olarak görünebilir.',
      'Bu kuşakta bilgi, iletişim ve söz üzerinden güç mücadeleleri belirginleşir. Sende bu, düşüncelerini derinleştirme, konuların dibine inme ve sözün etkisini bilme olarak belirebilir.',
      'Bu kuşakta aile, ev ve ulus kavramları etrafında derin bir dönüşüm ve duygusal yoğunluk yaşanır. Sende bu, ailede gizli bir yük ya da kökleri yeniden yapılandırma ihtiyacı olarak görünebilir.',
      'Bu kuşakta kişisel güç, liderlik ve yaratıcı ifade etrafında yoğun bir yeniden doğuş yaşanır. Sende bu, kendini ifade ederken tamamen içten ve tutkulu olma isteği olarak belirebilir.',
      'Bu kuşakta çalışma, sağlık ve hizmet sistemleri köklü biçimde yeniden yapılanır; kusursuzluk takıntısı sorgulanır. Sende bu, işe ve bedene adanmış bir titizlik ve dönüştürücü bir emek olarak görünebilir.',
      'Bu kuşakta ilişki, evlilik ve ortaklık anlayışı derinden dönüşür; güç dengesi ve adalet temaları yoğunlaşır. Sende bu, yakın ilişkilerde yoğun bir bağlanma ve güç gerilimi olarak belirebilir.',
      'Bu kuşakta güç, yakınlık ve ortak kaynaklar en yoğun hâlinde yaşanır; kriz ve yeniden doğuş temaları belirginleşir. Sende bu, derin duyguları taşımak ve krizlerden güçlenerek çıkmak olarak görünebilir.',
      'Bu kuşakta inanç, eğitim ve dünya görüşü etrafında köklü sorgulamalar yaşanır. Sende bu, inançlarını zaman zaman baştan kurmak ve bir anlam arayışında ısrarcı olmak olarak belirebilir.',
      'Bu kuşakta kurumlar, devlet ve otorite yapıları köklü bir sınavdan geçer; güç ve sorumluluk yeniden tanımlanır. Sende bu, otorite ve kariyer konularında güçlü bir etki ve kontrol gerilimi olarak görünebilir.',
      'Bu kuşakta topluluk, teknoloji ve kolektif güç temaları dönüşür; birey ile toplum arasındaki denge yeniden kurulur. Sende bu, gruplar içinde dönüştürücü bir rol olarak belirebilir.',
      'Bu kuşakta sezgi, ruhsallık ve kolektif bilinçaltı derinden yeniden yapılanır; sınırlar ve kimlikler çözülüp yeniden kurulur. Sende bu, iç dünyada yoğun dönüşümler ve gizli olanı sezme gücü olarak görünebilir.'
    ]
  };

  // ------------------------------------------------------------------ evler
  const HOUSE = [null,
    { short: 'beden ve kimlik', topic: 'beden, kimlik ve yön',
      long: '1. ev bedenin, mizacın ve dünyaya ilk görünüşündür: insanlar seni nasıl karşılar, sen kendini nasıl ortaya koyarsın, bir işe ilk adımı nasıl atarsın.',
      year: '1. ev yılı yeni bir on iki yıllık döngünün başlangıcıdır. Odak sende olabilir: beden, görünüş, kimlik ve hayatına vereceğin yön. Bu yıl atılan adımlar sonraki yılların tonunu belirleme eğilimindedir.',
      ask: 'Kendini dünyaya nasıl sunuyorsun, ve bu sunuşun ne kadarı gerçekten sana ait?' },
    { short: 'para ve kaynaklar', topic: 'para, kaynaklar ve geçim',
      long: '2. ev kaynaklarındır: gelirin, birikimin, sahip olduklarının ve bunları nasıl kazandığının evi. Psikolojik düzeyde öz değer duygusunun, “yeterli miyim” sorusunun yeridir.',
      year: '2. ev yılı para, gelir, birikim ve öz değer konularını öne çıkarabilir. Neye sahip olduğunu ve neye değer verdiğini sorgulayabilirsin; harcama alışkanlıkların belirleyici olabilir.',
      ask: 'Para ve değer konusunda kendine en çok hangi cümleyi söylüyorsun?' },
    { short: 'yakın çevre ve iletişim', topic: 'kardeşler, yakın çevre ve iletişim',
      long: '3. ev yakın çevrendir: kardeşler, komşular, kısa yolculuklar, yazışma ve gündelik öğrenme; gelenekte gündelik inanç ve ritüellerin de yeri. Zihnin hangi kanallardan beslendiğini gösterir.',
      year: '3. ev yılı iletişim, yazı, kısa yollar, kardeşler ve yakın çevreyle yoğunlaşabilir. Kurslar, belgeler ve yazışmalar gündeme gelebilir; zihnin her zamankinden hareketli olabilir.',
      ask: 'Günlük konuşmalarında hangi konu seni gerçekten canlandırıyor, hangisi seni yoruyor?' },
    { short: 'ev ve aile', topic: 'ev, aile ve kökler',
      long: '4. ev temelindir: ev, aile, kökler, mülk ve gelenekte baba figürü; ayrıca işlerin nasıl sonlandığı. Psikolojik düzeyde iç güvenliğin ve kimseye gösterilmeyen özel alanın yeridir.',
      year: '4. ev yılı ev, aile, taşınma, mülk ve kökler etrafında dönebilir. Dışarıdan çok içeriye bakılan, temelin sağlamlaştığı ya da sarsıldığı bir yıl olabilir.',
      ask: 'Gerçekten evinde hissettiğin yer neresi, ve orada kendin olabiliyor musun?' },
    { short: 'aşk, çocuklar ve keyif', topic: 'aşk, çocuklar, keyif ve yaratıcılık',
      long: '5. ev keyfin ve yaratıcılığındır: aşk ilişkileri, çocuklar, oyun, sanat, risk alma ve kendini ifade etme; gelenekte iyi talihin evi.',
      year: '5. ev yılı keyif, aşk, yaratıcılık ve çocuklarla ilgili olabilir. Oyuna, sanata ve kalbine alan açmak isteyebilirsin; risk alma ve kendini ifade etme isteği artabilir.',
      ask: 'En son ne zaman bir şeyi yalnızca keyfi için, sonucunu umursamadan yaptın?' },
    { short: 'iş yükü ve sağlık', topic: 'iş yükü, sağlık ve hizmet',
      long: '6. ev gündelik yükündür: iş rutini, rahatsızlıklar, hizmet ilişkileri ve çalışanlar; gelenekte yorgunluk ve aksaklıkların evi. Bedenin ve alışkanlıkların sürdürülebilirliğini gösterir.',
      year: '6. ev yılı iş yükünü, rutini, sağlığı ve hizmet ilişkilerini öne çıkarabilir. Çalışma koşulların ve sürdürülebilir alışkanlıklar ilgi isteyebilir.',
      ask: 'Rutinlerinden hangisi seni besliyor, hangisi sessizce tüketiyor?' },
    { short: 'ortaklıklar', topic: 'ortaklık, evlilik ve karşı taraf',
      long: '7. ev ötekidir: evlilik, ortaklık, sözleşme, açık rakipler ve dava karşı tarafları. Psikolojik düzeyde kendinde göremediğini başkasında bulma, yansıtma alanıdır.',
      year: '7. ev yılı ilişkiler, ortaklıklar, evlilik, sözleşmeler ve karşı taraflarla geçebilir. Önemli kararlar başkalarıyla birlikte alınabilir; ilişkiler sana ayna tutabilir.',
      ask: 'Yakın ilişkilerinde seni en çok rahatsız eden özellik, sende henüz kullanılmayan hangi yanı gösteriyor olabilir?' },
    { short: 'ortak para ve kriz', topic: 'ortak para, borç, kriz ve dönüşüm',
      long: '8. ev başkalarının kaynaklarıdır: ortak para, borç, miras, vergi ve sigorta; gelenekte ölüm ve korku. Psikolojik düzeyde kriz, yakınlık, güven ve bırakma alanıdır.',
      year: '8. ev yılı ortak kaynaklar, borç ve alacak, vergi, miras ve krizlerle sınayabilir. Bırakma ve yeniden yapılanma temaları güçlenebilir; derin ve içe dönük bir yıl olabilir.',
      ask: 'Kontrolü bırakıp başkasına güvenmen gereken yer neresi?' },
    { short: 'yolculuk, eğitim ve hukuk', topic: 'yolculuk, eğitim, inanç ve hukuk',
      long: '9. ev uzaktır: yabancı ülkeler, uzun yolculuklar, yüksek öğrenim, yayın, hukuk ve inanç; gelenekte anlamın ve kehanetin evi.',
      year: '9. ev yılı yolculuk, yabancı bağlantılar, yüksek öğrenim, hukuk, yayın ve inanç konularını getirebilir. Ufkun genişleyebilir; dünya görüşünü sınayan deneyimler yaşanabilir.',
      ask: 'Bugün hangi inanç ya da soru seni yerinden oynatmaya hazır?' },
    { short: 'kariyer', topic: 'kariyer, statü ve itibar',
      long: '10. ev en görünür olduğun yerdir: kariyer, statü, itibar, otorite ve yaptığın işin toplumdaki karşılığı; gelenekte eylemlerin ve başarıların evi.',
      year: '10. ev yılı kariyeri, statüyü, görünürlüğü ve otoriteyle ilişkiyi öne çıkarabilir. Emeğin kamusal sonuçları görünebilir; yeni görev, terfi ya da hesap verme anları yaşanabilir.',
      ask: 'Yaptığın işte hangi yanının görülmesini istiyorsun, hangisinin görünmeden kalmasını?' },
    { short: 'dostlar ve destekçiler', topic: 'dostlar, destekçiler ve umutlar',
      long: '11. ev umudun ve ait olduğun topluluğundur: dostlar, destekçiler, gruplar, gelecek hayalleri ve emekten gelen kazanç; gelenekte iyi ruhun evi.',
      year: '11. ev yılı dostlar, destekçiler, gruplar ve gelecek planlarıyla ilgili olabilir. Bağlantılar kapı açabilir; hedeflerin ve ait olduğun topluluklar yeniden şekillenebilir.',
      ask: 'Hangi grup ya da arkadaşlık seni gerçekten büyütüyor, hangisi yalnızca alışkanlık?' },
    { short: 'kapalı alanlar ve iç dünya', topic: 'kapalı alanlar, kurumlar ve iç dünya',
      long: '12. ev görünmeyendir: inziva, hastaneler ve kurumlar, gizli düşmanlar, kayıplar ve kendini sabote etme; aynı zamanda ruhsal iç dünya ve dinlenme.',
      year: '12. ev yılı bir döngünün kapanışı olabilir. Geri çekilme, dinlenme, iç hesaplaşma ve perde arkası çalışma öne çıkabilir; gizli meseleler ve kurumlarla ilgili konular belirginleşebilir.',
      ask: 'Kendine bile söylemediğin, yalnız kaldığında yüzeye çıkan ne var?' }
  ];

  // ------------------------------------------------------------------ açılar
  const ASPECT = {
    conj: { tone: 'Kavuşum iki ilkeyi tek noktada toplar: etki doğrudan ve yoğundur, ikisini birbirinden ayırmak zorlaşır.', verb: 'birbirine kaynaşır', rel: 'kaynaşma var', phrase: 'ile kavuşur' },
    sext: { tone: 'Sekstil bir fırsat açısıdır: kapı aralıktır ama içeri adım atmak sana kalır.', verb: 'birbirini destekleme fırsatı taşır', rel: 'destekleyici bir fırsat var', phrase: 'sekstil' },
    sq: { tone: 'Kare sürtünme ve karar baskısıdır: rahatsızlık seni eyleme iter, ertelenen bir konu çözülmek ister.', verb: 'sürtünme içindedir; biri diğerini harekete zorlar', rel: 'sürtünme var; biri diğerini harekete zorlar', phrase: 'kare' },
    tri: { tone: 'Üçgen akış ve destektir: işler kolaylaşır, ama kolaylık fark edilmeden geçip gidebilir; bilinçle kullanılmayan kolaylık birikmez.', verb: 'uyum içinde akar', rel: 'uyumlu bir akış var', phrase: 'üçgen' },
    opp: { tone: 'Karşıt açı bir yüzleşmedir: konu çoğu zaman bir başkası ya da karşı taraf üzerinden yaşanır; iki ucu da sahiplenip denge kurman istenir.', verb: 'karşı karşıyadır; denge ister', rel: 'karşıtlık var; denge ister', phrase: 'karşıt' },
    qx: { tone: 'Kuinkunks iki alanın birbirini doğrudan anlamadığı bir uyum açısıdır: ortak bir dil yoktur, ince ayar ve esneklik gerekir; küçük uyarlamalar büyük fark yaratır.', verb: 'birbirine yabancıdır; ince ayar ister', rel: 'ince ayar isteyen bir yabancılık var', phrase: 'kuinkunks' }
  };
  // "X natal Y’ye kare açı yapar" / "X natal Y ile kavuşur"
  const aspSentence = (x, y, asp) => asp === 'conj' ? `${x}, doğum haritandaki ${NAME[y]} ile kavuşur` : `${x}, doğum haritandaki ${DAT[y]} ${ASPECT[asp].phrase} açı yapar`;
  const kindOf = asp => asp === 'conj' ? 'conj' : asp === 'qx' ? 'adj' : (asp === 'sq' || asp === 'opp') ? 'hard' : 'soft';

  // transit gezegeninin açı türüne göre tonu
  const TONE = {
    Pluto: {
      conj: 'Plüton kavuşumu bir eşik olabilir: eski biçim çözülebilir, yerine daha dürüst bir biçim gelebilir. Kontrol etmeye çalıştıkça baskı artabilir; bırakıldıkça süreç sadeleşebilir.',
      hard: 'Plüton’un sert açısı bir güç sınavı olabilir: bastırılan ve saklanan yüzeye çıkabilir, ödün vermeden yüzleşmek gerekebilir. Direnmek süreci uzatabilir, yüzleşmek kısaltabilir.',
      soft: 'Plüton’un akışlı açısı derin bir güçlenme fırsatı sunabilir: kaynaklarını toparlayıp kalıcı bir yeniden yapılanmayı sakin biçimde sürdürebilirsin.'
    },
    Neptune: {
      conj: 'Neptün kavuşumu alanı inceltebilir ve bulanıklaştırabilir: ilham, şefkat ve sezgi artabilir, sınırlar ve netlik azalabilir.',
      hard: 'Neptün’ün sert açısı kafa karışıklığı, yanılsama ya da hayal kırıklığı riski taşıyabilir: belgeleri ve vaatleri iki kez kontrol etmek, idealize ettiğin şeyi gerçekçi tartmak iyi gelebilir.',
      soft: 'Neptün’ün akışlı açısı sezgiyi ve ilhamı destekleyebilir: sanat, ruhsal pratik ve şefkat bu dönemde daha kolay akabilir.'
    },
    Uranus: {
      conj: 'Uranüs kavuşumu ani bir uyanış ve kopuş getirebilir: beklenmedik bir gelişme seni daha özgür bir biçime davet edebilir.',
      hard: 'Uranüs’ün sert açısı sarsıntı ve ani değişim getirebilir: plansız gelişmeler, kopuşlar ve özgürlük isteği; esnek kalan bu dönemden daha az yara alarak çıkabilir.',
      soft: 'Uranüs’ün akışlı açısı yenilik ve özgürleşme için uygun bir rüzgâr olabilir: değişimi zorlanmadan başlatabilirsin.'
    },
    Saturn: {
      conj: 'Satürn kavuşumu bir sınav ve yeniden yapılanma dönemi olabilir: yük ağırlaşabilir, ama sabırla kurulan şey kalıcı olma eğiliminde olabilir.',
      hard: 'Satürn’ün sert açısı baskı, gecikme ve sorumluluk getirebilir: neyin taşınamaz olduğu ortaya çıkabilir; ya yapı kurulur ya yük bırakılabilir.',
      soft: 'Satürn’ün akışlı açısı istikrar ve olgunluk getirebilir: disiplinli emeğin karşılığını almak ve sağlam adımlar atmak için iyi bir dönem olabilir.'
    },
    Jupiter: {
      conj: 'Jüpiter kavuşumu genişleme ve fırsat getirebilir: bu alan büyüyebilir, destek ve iyimserlik artabilir; ölçüyü kaçırma riski de.',
      hard: 'Jüpiter’in sert açısı büyüme isteğini aşırılığa itebilir: fırsat olabilir ama abartı, fazla vaat ya da savruklukla birlikte gelebilir.',
      soft: 'Jüpiter’in akışlı açısı şans ve destek getirebilir: kapılar daha kolay açılabilir, yardım eli uzanabilir.'
    },
    Chiron: {
      conj: 'Kiron kavuşumu eski bir yarayı görünür kılabilir: hassasiyet artabilir, ama bu farkındalık kalıcı bir iyileşmenin ve başkalarına yol göstermenin de kapısı olabilir.',
      hard: 'Kiron’un sert açısı hassas bir noktaya basabilir: kırgınlık ya da yetersizlik duygusu yüzeye çıkabilir; üzerine yumuşak ama dürüst gitmek iyileştirebilir.',
      soft: 'Kiron’un akışlı açısı şifa ve öğretme becerisini destekleyebilir.'
    },
    NorthNode: {
      conj: 'Bu nokta düğüm ekseni gündemine girebilir: konu büyüyebilir ve öne çıkabilir, bu dönemdeki karşılaşmalar anlam taşıma eğiliminde olabilir.',
      hard: 'Bu nokta bırakma gündemine girebilir: sadeleşme, yük atma ve eski bir kalıbın tamamlanması.',
      soft: ''
    },
    Sun: { conj: 'Güneş kavuşumu bu noktayı birkaç gün aydınlatır: görünürlük ve farkındalık artar.', hard: 'Güneş’in sert açısı birkaç günlük bir gerilim ve dikkat çağrısıdır.', soft: 'Güneş’in akışlı açısı birkaç gün destekleyici bir canlılık verir.' },
    Moon: { conj: 'Ay birkaç saatlik bir duygusal vurgu getirir.', hard: 'Ay’ın sert açısı kısa süreli bir duygusal dalgalanmadır.', soft: 'Ay’ın akışlı açısı kısa süreli bir rahatlık getirir.' },
    Mercury: { conj: 'Merkür kavuşumu bu konuyu konuşmaya, yazışmaya ve plana taşır.', hard: 'Merkür’ün sert açısı yanlış anlama ve aceleci kararlar için birkaç günlük bir uyarıdır.', soft: 'Merkür’ün akışlı açısı iletişim ve anlaşma için kolaylık getirir.' },
    Venus: { conj: 'Venüs kavuşumu bu alana uyum, çekim ve keyif getirir.', hard: 'Venüs’ün sert açısı ilişkilerde ve harcamalarda küçük sürtüşmeler getirebilir.', soft: 'Venüs’ün akışlı açısı ilişkiler ve keyif için birkaç günlük bir kolaylıktır.' },
    Mars: {
      conj: 'Mars kavuşumu gücü bu alana yığar: hız, cesaret ve girişim getirir; acele ve sürtüşme riski de.',
      hard: 'Mars’ın sert açısı gerginlik ve sürtüşme getirir: öfke kolay alevlenir, gücü bilinçli bir hedefe yönlendirmek gerekir.',
      soft: 'Mars’ın akışlı açısı harekete geçmek için uygun bir güç verir: girişimler daha kolay ilerler.'
    }
  };

  // en önemli transit çiftleri için özel çekirdek metinler
  const PAIR = {
    Pluto: {
      Sun: 'Kim olduğuna dair eski tanım sıkışabilir: iradenle, otoritenle ve güçle ilişkin yoğunlaşabilir. Bir rolü sürdürmek her gün biraz daha fazla çaba istiyorsa, bu ilişki yeniden kurulmak istiyor olabilir. Armağanı sahicilik, gölgesi her şeyi elinde tutma ihtiyacı olabilir.',
      Moon: 'Güvende hissetme biçimin köklerine kadar yoklanabilir: ev, aile ve yakın bağlarda uzun süredir saklanan bir ihtiyaç ya da eski bir duygu yüzeye çıkabilir. Armağanı duygusal dürüstlük, gölgesi sessizce kapanıp biriktirmek olabilir.',
      Mercury: 'Zihin bir konuyu bırakmayıp dibine inmek isteyebilir: araştırma, sır, ikna ve söz üzerinden güç dengeleri gündeme gelebilir. Geceleri aynı düşünceyi tekrar tekrar çeviriyor olabilirsin. Armağanı keskin bir içgörü, gölgesi takıntıya dönen düşünce olabilir.',
      Venus: 'Neye ve kime gerçekten sahip çıktığın görünür olabilir: bağlanma ve değer duygusu yoğunlaşabilir. Yoğun çekim, kıskançlık ve kontrol aynı kaynaktan beslenebilir; neyi seçtiğini bilinçle seçmek bağı koruyabilir.',
      Mars: 'Arzu ve irade tek bir hedefe kilitlenebilir; güç mücadeleleri ve bastırılmış öfke kendini gösterebilir. Armağanı kararlılık, gölgesi kazanmak uğruna bir ilişkiyi ya da kendi huzurunu gözden çıkarmak olabilir.',
      ASC: 'Dünyaya göründüğün biçim ve hayata yaklaşma tavrın yeniden şekillenebilir. Dışarıdan fark edilen bir değişiklik, içeride yıllardır olgunlaşan bir kararın yansıması olabilir; aynada tanıdığın kişi bir süre farklı görünebilir.',
      MC: 'Mesleki yön ve toplum içindeki yerin yapısal bir yoklamadan geçebilir: yetki, otorite ve neyi temsil ettiğin yeniden tanımlanmak isteyebilir. Armağanı gerçek bir yetki alanı, gölgesi güç kavgasında kendini aşındırmak olabilir.',
      Jupiter: 'Neye inandığın ve neyi büyütmek istediğin sorgulanabilir: fazla geniş vaatler ve abartılı umutlar azalabilir, taşıyabileceğin inanç kalabilir. Armağanı sahici bir güven, gölgesi hırsın inanç kılığına girmesi olabilir.',
      Saturn: 'Sorumluluk ve yapılar yeniden kurulabilir: dayanıksız olan çözülebilir, emeğe dayanan sağlamlaşabilir. Bir yükü taşımayı sürdürüp sürdürmeyeceğine dair ağır bir muhasebe yapılabilir. Armağanı sahte olanı elemek, gölgesi ağırlığı tek başına taşımak olabilir.',
      Uranus: 'Uzun süredir bastırılan bir özgürleşme isteği olgunlaşabilir; kopuş ya da sıçrama gündeme gelebilir. Yön bilinçle seçilirse bu hareket yıkım olmaktan çıkıp bir yeniden kuruluşa dönebilir.',
      Neptune: 'İdealler ve hayal gücü bir arınmadan geçebilir: yanılsamalar çözülebilir, ruhsal arayış daha sade ve sahici bir yere oturabilir. Bu, hayal kırıklığına benzeyebilir ama gerçekten kalan şeyi görmeyi sağlayabilir.',
      Pluto: 'Güç ilişkilerin ve bırakma kapasiten kendi eksenine dönebilir; hayatın en derin yeniden yapılanma dönemlerinden biri olabilir. Kontrolü bırakmak bu dönemin sınavı, kontrolsüzlükten korkmamak armağanı olabilir.',
      NorthNode: 'Büyüme yönün ile bırakman gerekenler yoğunlaşabilir: çok anlamlı hissedilen bir karşılaşma ya da köklü bir karar, hangi yolun senin olduğunu netleştirebilir. Armağanı yön duygusu, gölgesi eski kalıba son bir kez daha sarılmak olabilir.',
      Fortune: 'Beden ve yaşam koşullarında köklü bir yeniden düzenleme görülebilir: neyin sana gerçekten iyi geldiği, neyin yalnızca alışkanlık olduğu ortaya çıkabilir. Bedenin sinyalleri bu dönemde daha dürüst olabilir.',
      Spirit: 'Neye kendini gerçekten verdiğin sorgulanabilir: irade ve mesleki yön, başkasından miras kalan bir amaçtan kendi amacına doğru yeniden tanımlanabilir. Armağanı sahiplenilmiş bir yön, gölgesi her şeyi bırakıp sıfırdan başlama dürtüsü olabilir.'
    },
    Neptune: {
      Sun: 'Kimlik duygusu incelebilir: yön kaybı ile ilham dolu bir arayış iç içe geçebilir. Kendini ideal bir resimle gerçek hâlin arasında gidip gelirken bulabilirsin. Armağanı hayal gücü ve şefkat, gölgesi “kim olduğumu bilmiyorum” sisi olabilir.',
      Moon: 'Duygusal gözenekler açılabilir: başkalarının ruh hâlini kolayca içine alabilir, evde ya da ailede belirsizlik ve fedakârlık temalarıyla karşılaşabilirsin. Armağanı şefkat, gölgesi sınır koyamamak ve kaçış arayışı olabilir.',
      Mercury: 'Zihin sezgisel ve dağınık çalışabilir: kelimeler ve imgeler akabilir, ayrıntılar kayabilir. Yaratıcı yazı ve müzik için verimli, belge, sözleşme ve randevular için dikkat isteyen bir dönem olabilir.',
      Venus: 'Aşk ve değerler idealize edilebilir: romantik ilham ve ruhsal yakınlık mümkün olabilir. Karşındakini olduğu gibi değil olmasını istediğin gibi görme ve yanlış yere yatırım yapma riski de aynı alandan gelebilir.',
      Mars: 'Eylem gücü dağılır ya da yön değiştirebilir: motivasyon dalgalanabilir, hedefler belirsizleşebilir. Şefkatli eylem, sanat ve gönüllülük için uygun bir iklim; doğrudan istemek ve savaşmak için zayıf bir iklim olabilir.',
      ASC: 'Kişisel sınırlar ve beden hassaslaşabilir: başkaları seni farklı algılayabilir, yorgunluk ve ilham aynı gün gelebilir. Kimlik bir süre bulanık olabilir; kendini tanımlamak için acele etmemek iyi gelebilir.',
      MC: 'Kariyer yönü belirsizleşir ya da idealize edilebilir: yaratıcı, ruhsal ya da hizmet odaklı yönelimler ağırlık kazanabilir. Kurumsal belirsizliğe, söylentiye ve tutulmayan sözlere karşı dikkat gerekebilir.',
      Jupiter: 'İnançlar ve umutlar bulanıklaşır ya da ruhsal bir derinlik kazanabilir. Büyük vaatlere ve idealizme karşı dikkatli olmak, ama ilhama açık kalmak gerekebilir; armağanı iman ve şefkat, gölgesi gerçeği görmeyi erteleyen bir iyimserlik olabilir.',
      Saturn: 'Sorumluluklar ve sınırlar gevşeyebilir: eski yapılar belirsizleşebilir, neyin gerçekten sana ait olduğunu yeniden sezmen gerekebilir. Yorucu olanla fedakârlık arasındaki çizgi silikleşebilir; sınırları bilinçle korumak bu dönemin görevi olabilir.',
      Uranus: 'Özgürlük ve değişim ihtiyacı sezgisel bir hâl alabilir: yön belirsiz ama ilham dolu olabilir. Kopuşlar hayalle karışabilir; kararı verirken bir ayağını somut verilerde tutmak iyi gelebilir.',
      Neptune: 'İdealler ve sezgi kendi eksenine dönebilir: hayallerinin ve ruhsal arayışının yeniden gözden geçirildiği, kuşaklar arası bir dönüm noktası olabilir. Neye gerçekten inandığın, yalnızca neye inanmak istediğinden ayrışabilir.',
      Pluto: 'Güç ve yeniden biçimlenme temaları ruhsal bir derinlik kazanabilir: kontrol bırakılıp teslimiyet öğrenilirken çözülmeler yoğun ve sessiz yaşanabilir. Armağanı derin bir kabul, gölgesi edilgenlik olabilir.',
      NorthNode: 'Büyüme yönün sisli ama ilham verici olabilir: yolun nereye gittiğini mantıktan çok sezgiyle hissedebilirsin. Gerçekle hayali ayırmak için sakin kalmak ve ikinci bir göz bulmak yardımcı olabilir.',
      Fortune: 'Beden ve yaşam koşullarında belirsizlik ve hassasiyet artabilir: günlük düzen ve para akışı daha sisli görünebilir; kendine pay bırakmayan fedakârlık seni yorabilir.',
      Spirit: 'İrade ve mesleki yön bulanıklaşır ya da ilham kazanabilir: ne istediğini net söylemek zorlaşabilir ama yaratıcı ve hizmet odaklı bir arayış açılabilir.'
    },
    Uranus: {
      Sun: 'Kimlik özgürleşmek isteyebilir: “bunu hep böyle yaptım” cümlesi birden dar gelebilir. Beklenmedik bir değişiklik, otoriteyle kopuş ya da yeni bir yön gündeme gelebilir. Armağanı özgünlük, gölgesi sırf sıkıldığın için kopmak olabilir.',
      Moon: 'Duygusal hayatta ve evde ani değişim görülebilir: taşınma, aile düzeninde sarsıntı, duygusal özgürlük ihtiyacı. Alışılmış güvenliğin dışında bir yaşam biçimi denenmek isteyebilir.',
      Mercury: 'Zihin hızlanabilir ve yenilenebilir: yeni fikirler, teknoloji, ani haberler ve düşünce kalıplarının kırılması gündemde olabilir. Bir anda gelen içgörü ile dağınık dikkat aynı günde yaşanabilir.',
      Venus: 'İlişkilerde ve değerlerde ani gelişmeler yaşanabilir: beklenmedik bir çekim, ayrılık ya da ilişkide özgürlük talebi. Neyi sevdiğin ve neye değer verdiğin yenilenebilir.',
      Mars: 'Ani eylem ve sabırsızlık öne çıkabilir: beklenmedik girişimler ve cesur değişimler görülebilir. Düşünmeden verilen kararlara ve öfke patlamalarına karşı yavaşlamak iyi gelebilir.',
      ASC: 'Kimlik ve görünüşte ani değişim yaşanabilir: yeni bir tarz, beklenmedik başlangıçlar ve özgürleşme isteği. Çevren seni tanıdığı biçimde bulamayabilir.',
      MC: 'Kariyerde ani dönüşler görülebilir: iş değişikliği, beklenmedik fırsatlar ya da kopuşlar. Mesleki özgürlük ihtiyacı artabilir; kurumsal kalıplara sığmama hissi belirginleşebilir.',
      Jupiter: 'İnançlar ve büyüme alanı beklenmedik fırsatlarla sarsılabilir: ufku açan ani gelişmeler ve yeni görüşler gelebilir. Fazla iddialı kararlardan kaçınmak ve heyecanı bir gece bekletmek iyi olabilir.',
      Saturn: 'Sorumluluklar ve sabit yapılar özgürlük ihtiyacıyla çatışabilir: eski düzen çatırdayabilir, yeni bir yapı için esneklik gerekebilir. Sabırla kurulan değişim kalıcı olabilir; aceleyle kopmak çoğu zaman bir süre sonra geri dönebilir. Armağanı yenilenen bir yapı, gölgesi her şeyi bir anda bırakma dürtüsü olabilir.',
      Uranus: 'Özgürlük ve değişim ihtiyacı kendi eksenine dönebilir: hayatın ortasındaki büyük sorgulama dönemi olabilir. “Neyi hâlâ yaşamak istiyorum” sorusu köklü bir yeniden doğuşa kapı açabilir.',
      Neptune: 'İdealler ve sezgi beklenmedik biçimde uyanabilir: ani ilhamlar ve yanılsamalar birlikte gelebilir. Sezgiyi sağlam, küçük bir pratik adımla taşımak gerekebilir.',
      Pluto: 'Güç ve yeniden biçimlenme temaları ani gelişmelerle hızlanabilir: bastırılmış bir şey beklenmedik biçimde yüzeye çıkabilir, kopuş ve yenilenme iç içe olabilir.',
      NorthNode: 'Büyüme yönün sürprizlerle belirginleşebilir: beklenmedik karşılaşmalar ve kopuşlar seni yeni bir yola itebilir. Planın bozulması, asıl yolun görünmesi anlamına gelebilir.',
      Fortune: 'Beden ve yaşam koşullarında ani değişimler görülebilir: rutin bozulabilir, yaşam tarzında ya da maddi zeminde beklenmedik bir yenilenme gündeme gelebilir.',
      Spirit: 'İrade ve mesleki yön beklenmedik biçimde değişebilir: ani bir iş ya da amaç değişikliği, yeni bir meslek fikri belirebilir. Armağanı cesaret, gölgesi plansız atılım olabilir.'
    },
    Saturn: {
      Sun: 'Kimlik ve iradede bir olgunlaşma sınavı olabilir: yorgunluk, sorumluluk ve otoriteyle hesaplaşma gündemde olabilir. Bir rolü hak edip etmediğini sorgulayan ağır bir iç ses konuşabilir. Armağanı kalıcı bir yapı, gölgesi kendine acımasız davranmak olabilir.',
      Moon: 'Duygusal ağırlık ve yalnızlık hissi öne çıkabilir: ev ve ailede sorumluluk, bedenin dinlenme ihtiyacı ve duygusal olgunlaşma gündemde olabilir. Akşamları herkes dağıldığında hissedilen bir ağırlık olabilir. İhtiyaç duymayı zayıflık saymamak bu dönemin dersi olabilir.',
      Mercury: 'Zihinsel yük ve ciddiyet artabilir: sınavlar, belgeler ve sözleşmeler öne çıkabilir. Söylenen söz daha ağır gelebilir; yavaş ama sağlam düşünmek ve eleştiriyle başa çıkmak gerekebilir. Armağanı titiz bir netlik, gölgesi her cümleyi iki kez sansürlemek olabilir.',
      Venus: 'İlişkilerde ciddiyet ve sınanma görülebilir: bağlılık ya da ayrılık kararları, mesafe ve değer konularında gerçekçilik gündemde olabilir. Sevgi emekle ve zamanla kanıtlanabilir. Armağanı güvenilir bir bağ, gölgesi duyguyu kontrol altında tutmak olabilir.',
      Mars: 'Eylem engelle karşılaşabilir: hayal kırıklığı, sabırsızlık ve bastırılmış öfke görülebilir. Disiplinli, uzun soluklu çaba karşılığını verebilir; yalnızca zorlamak ise yorabilir. Armağanı dayanıklılık, gölgesi öfkeyi içte biriktirmek olabilir.',
      ASC: 'Beden ve kimlik ağırlaşabilir: yorgunluk, sorumluluk ve ciddi kararlar gündemde olabilir. Kişisel sınırların ve hayat yönünün yeniden yapılanması söz konusu olabilir. Aynadaki yüz daha olgun ve daha yorgun görünebilir; ikisi de aynı emeğin izi olabilir.',
      MC: 'Kariyerde hesap verme dönemi gelebilir: emeğin karşılığı ya da eksikliği görünür olabilir. Otoriteyle ilişki, sorumluluk ve yapısal değişiklikler öne çıkabilir. Armağanı hak edilmiş bir konum, gölgesi görünmeyen emeğin yarattığı küskünlük olabilir.',
      Saturn: 'Satürn döngüsünün dönüm noktası olabilir: hayatın yapısı, sorumluluklar ve olgunluk düzeyi gözden geçirilebilir; son yılların emeği sınanabilir. Armağanı sağlamlaşan bir temel, gölgesi “yeterince yapmadım” duygusu olabilir.',
      Uranus: 'Özgürlük ve değişim ihtiyacı sorumlulukla yüzleşebilir: yenilik için somut bir düzen kurma sınavı olabilir. Aceleyle kopmak yerine planlı bir değişim sağlam sonuç verebilir.',
      Neptune: 'İdealler ve hayal gücü gerçekle sınanabilir: hayallerin somutlaşması ya da çözülmesi gündemde olabilir. Neyin gerçekten inşa edilebilir olduğu görünebilir.',
      Pluto: 'Güç ilişkilerin ve yeniden biçimlenme kapasiten ağır bir sınavdan geçebilir: kontrol ve sorumluluk meseleleri yoğunlaşabilir. Dayanıklılık kazandıran sabırlı bir yeniden yapılanma sürebilir.',
      NorthNode: 'Büyüme yönün sorumluluk gerektirebilir: yolun kararlılık ve emek istediği, ertelenen bir görevle yüzleşilen bir dönem olabilir. Küçük ama düzenli adımlar büyük kararlardan daha çok taşıyabilir.',
      Fortune: 'Beden ve yaşam koşulları ciddiyet isteyebilir: düzen, dinlenme ve maddi sınırlar gündeme gelebilir. Sabırla kurulan rutinler karşılığını verebilir.',
      Spirit: 'İrade ve mesleki yön sınanabilir: emek ve disiplin gerektiren bir sorumluluk ve kariyerde gerçekçi bir yeniden değerlendirme gündemde olabilir.',
      Jupiter: 'İnançlar ve büyüme alanı gerçeklikle sınanabilir: umutların emekle desteklenmesi gerekebilir. Sabırla kurulan büyüme kalıcı olabilir.'
    },
    Jupiter: {
      Sun: 'Kimlik ve iradede genişleme yaşanabilir: tanınma, güven artışı ve fırsatlar gelebilir; görünürlük artabilir. Armağanı cömert bir özgüven, gölgesi ölçüsüz bir iddia olabilir.',
      Moon: 'Duygusal ferahlama ve destek gelebilir: ev ve ailede ferahlık; cömertlik ve koruma öne çıkabilir. Kendini besleyen insanlar ve ortamlar daha kolay bulunabilir. Armağanı sıcak bir güven, gölgesi fazla vaat vermek ve fazla yük almak olabilir.',
      Mercury: 'Zihinsel genişleme yaşanabilir: öğrenme, yayın, yolculuk, iyi haberler ve olumlu sözleşmeler gündemde olabilir. Büyük resmi görmek kolaylaşabilir; ayrıntıyı atlamamaya dikkat edilebilir.',
      Venus: 'İlişkilerde ve keyifte bolluk görülebilir: yeni bağlar, uzlaşma, kazanç ve sanatsal fırsatlar gelebilir. Fazla vaat vermek ve fazla harcamak bu bolluğun gölgesi olabilir.',
      Mars: 'Eylemde güven ve atılım artabilir: girişimler desteklenebilir, cesur adımlar karşılık bulabilir. Armağanı inisiyatif, gölgesi aşırı iyimser bir girişim olabilir.',
      ASC: 'Kişisel genişleme ve iyimserlik yaşanabilir: yeni başlangıçlar, destekçiler, beden ve kimlikte ferahlık görülebilir. Armağanı güven, gölgesi kendini olduğundan büyük görmek olabilir.',
      MC: 'Kariyerde büyüme ve tanınma gelebilir: yeni görev, terfi, mesleki destek ve itibar artışı mümkün olabilir. Fırsatı olgun bir plana bağlamak ödülü kalıcı kılabilir.',
      Jupiter: 'Jüpiter döngüsünün dönüm noktası olabilir: büyüme, inanç ve fırsat anlayışın yeni bir evreye geçebilir.',
      Saturn: 'Sorumluluklar ve uzun vadeli yapılar için destek ve fırsat gelebilir: emeğin görünür olabilir, kalıcı bir adım için uygun bir dönem olabilir.',
      Uranus: 'Özgürlük ve değişim ihtiyacı büyüyerek yeni fırsatlar açabilir: beklenmedik, ufuk açıcı gelişmeler olabilir. Fazla heyecanla verilen kararlara dikkat etmek gerekebilir.',
      Neptune: 'İdealler ve sezgi genişleyebilir: ruhsal ve yaratıcı bir ilham dönemi olabilir. Hayalleri somut bir adıma bağlamak ve abartıdan kaçınmak iyi gelebilir.',
      Pluto: 'Güç ve yeniden biçimlenme kapasitesi destek bulabilir: derin bir değişimi cesaretle başlatmak için uygun bir pencere olabilir. Hırs ve aşırılık dengelenmesi gerekebilir.',
      NorthNode: 'Büyüme yönün destek görebilir: anlamlı karşılaşmalar ve fırsatlar yolu aydınlatabilir, doğru kapıları açabilir. Armağanı kendini doğru yerde bulmak, gölgesi her kapıdan girmeye çalışmak olabilir.',
      Fortune: 'Beden ve yaşam koşullarında iyileşme ve genişleme görülebilir: kaynaklar artabilir, hayat daha konforlu ve esnek hâle gelebilir; aşırıya kaçmamak gerekebilir.',
      Spirit: 'İrade ve mesleki yön büyüyebilir: yeni bir amaç ya da iş fırsatı belirebilir, emeğinin karşılığını almak için uygun bir dönem olabilir. Armağanı inisiyatif, gölgesi dağılmak olabilir.'
    },
    Chiron: {
      Sun: 'Kendini göstermeyle ilgili eski bir yara görünür olabilir: öz değer duygusundaki hassas nokta tetiklenebilir. Şefkatle ele alınırsa bu yara, başkalarına da yol gösterebilen bir yeteneğe dönüşebilir.',
      Moon: 'Duygusal güvenlik ve aidiyet yaraları gündeme gelebilir: çocukluktan gelen bir hassasiyet tetiklenebilir. Kendine nazik bakım ve güvenilir bir yakınlık bu dönemde iyileştirici olabilir.',
      Mercury: 'Düşünme ve söz konusundaki hassas noktalar açılabilir: kendini ifade etme, anlaşılmama ya da eleştirilme yaraları görünebilir. Kendi cümlelerini yargılamadan duyduğunda, aynı cümleler başkaları için de şifa taşıyabilir.',
      Venus: 'Sevgi, değer ve ilişkilerdeki hassasiyetler gündeme gelebilir: sevilmeye değer olma duygusu sınanabilir. Kendine duyulan şefkat ilişkileri de iyileştirebilir; armağanı derin bir yakınlık, gölgesi sevgiyi hak etmeye çalışmak olabilir.',
      Mars: 'Eylem ve öfke konusundaki yaralar görünür olabilir: kendini ortaya koyma, sınır çizme ve sinirle başa çıkma biçimi gözden geçirilebilir. İstediğini açıkça söylemek hem en çok korkulan hem en iyileştirici adım olabilir.',
      Jupiter: 'İnanç ve umut konusundaki hassasiyetler öne çıkabilir: neye inandığın ve neyi hak ettiğin sorgulanabilir. Yeniden güven kurmak iyileştirici olabilir; hayal kırıklığını inançtan vazgeçmek için bir gerekçe yapmamak armağanı koruyabilir.',
      Saturn: 'Sorumluluk, yetersizlik ve otorite yaraları gündeme gelebilir: “yeterli miyim” sorusuyla eski bir kalıpla yüzleşilebilir ve olgunlaşılabilir. Armağanı ustalık, gölgesi kendi kendine kurulan sert bir mahkeme olabilir.',
      Uranus: 'Aykırılık, dışlanma ve özgürlük yaraları açılabilir: farklı olmanın bedeli ve armağanı birlikte görünebilir. Armağanı özgün bir ses, gölgesi dışarıda kalmayı kimliğe dönüştürmek olabilir.',
      Neptune: 'Hayal ve sezgi konusundaki hassas noktalar yüzeye çıkabilir: hayal kırıklıkları ve fedakârlık kalıpları fark edilebilir, şefkatle ele alınabilir. Kurtarıcı rolüne girmeden yardım etmek bu dönemin dersi olabilir.',
      Pluto: 'Güç, kontrol ve yeniden biçimlenmeyle ilgili yaralara derinden dokunulabilir: yoğun ama iyileştirici bir yüzleşme olabilir. Bastırılmış olan nazikçe, yargılanmadan açığa çıktığında yük hafifleyebilir.',
      NorthNode: 'Büyüme yönün bir yarayla ilişkili olabilir: yolunu açan şey, uzun süredir kaçınılan bir hassasiyetin farkına varmak olabilir. Bu hassasiyetle ilgili küçük bir adım, büyük bir kararın yerine geçebilir.',
      Fortune: 'Beden ve yaşam koşulları konusunda hassas bir nokta öne çıkabilir: dayanıklılık ve maddi güven duygun nazik bir ilgi isteyebilir.',
      Spirit: 'İrade ve mesleki yön konusundaki yaralar görünür olabilir: kendini kanıtlama ve amaç duygusu üzerine bir yeniden değerlendirme yaşanabilir.',
      ASC: 'Beden ve kimlik hassasiyetleri öne çıkabilir: kendini nasıl gösterdiğin ve dünyaya nasıl göründüğün konusunda eski bir yara fark edilebilir, nazikçe ele alınabilir.',
      MC: 'Kariyer, statü ve toplum içindeki yer konusunda hassasiyetler gündeme gelebilir: tanınma ve kendini kanıtlama yaraları görünür olabilir.'
    }
  };

  // Açı türüne göre karşı yönlü metinler (bible 2.5 ve 4.3): PAIR’deki metin Plüton, Satürn, Uranüs, Neptün ve Kiron için sert/kavuşum dilindedir;
  // sekstil ve üçgende PAIR_ALT kullanılır. Jüpiter için PAIR genişleme dilindedir; kare ve karşıtta PAIR_ALT kullanılır.
  const PAIR_ALT = {
    Pluto: {
      Sun: 'Kimlik ve irade sakin bir derinleşme yaşayabilir: neyi gerçekten istediğin daha net görünebilir, eski bir rolü bırakmak sancısız olabilir. Armağanı sade bir sahicilik, gölgesi bu fırsatı fark etmeden geçirmek olabilir.',
      Moon: 'Duygusal güvenin kökleri sessizce yenilenebilir: ev ve yakın bağlarda eski bir ihtiyaç yumuşak biçimde görünür olabilir. Armağanı duygusal dürüstlük, gölgesi hâlâ saklamayı sürdürmek olabilir.',
      Mercury: 'Zihin bir konunun derinine inmek için rahat bir iklim bulabilir: araştırma, görüşme ve yazı verimli geçebilir. Armağanı keskin bir içgörü, gölgesi bulduğunu paylaşmayıp elde tutmak olabilir.',
      Venus: 'Bağlanma ve değer duygusu derinleşebilir: neye sahip çıkmak istediğini daha açık görebilir, yakınlığı kontrol etmeden yaşayabilirsin. Armağanı dönüştüren bir yakınlık, gölgesi derinliği hafife almak olabilir.',
      Mars: 'İstek ve irade tek bir hedefe sakin biçimde odaklanabilir: stratejik, sabırlı ve verimli bir tempo kurulabilir. Armağanı kararlılık, gölgesi gücü kullanmayı hep ertelemek olabilir.',
      ASC: 'Dünyaya görünme biçimin yavaşça ve rahatça yenilenebilir: yeni bir tarz ya da duruş doğal bir olgunlukla gelebilir. Dışarıdan fark edilen bu değişim içeride olgunlaşan bir kararın yansıması olabilir.',
      MC: 'Mesleki yön ve toplum içindeki yer sağlam bir güç kazanabilir: yetki ve etki alanı doğal biçimde genişleyebilir. Armağanı gerçek bir yetki alanı, gölgesi bu konumu kontrol için kullanmak olabilir.',
      Jupiter: 'İnanç ve büyüme isteği derin bir güven kazanabilir: büyük bir hedefe sabırla yönelmek için uygun bir iklim olabilir. Armağanı sahici bir güven, gölgesi hırsı vizyon sanmak olabilir.',
      Saturn: 'Sorumluluklar ve yapılar sakin bir yeniden kuruluşa açılabilir: emeğe dayanan şeyler sağlamlaşabilir, ağır gelen yük hafifleyebilir. Armağanı sahte olanı sessizce elemek, gölgesi yapıyı kontrol aracı yapmak olabilir.',
      Uranus: 'Özgürleşme isteği sert bir kopuş olmadan, bilinçle seçilmiş bir yenilenmeye dönüşebilir. Yön net olursa bu hareket yıkım değil sakin bir yeniden kuruluş olabilir.',
      Neptune: 'İdealler ve ruhsal arayış derinleşerek sadeleşebilir: yanılsamalar yumuşak biçimde çözülebilir. Gerçekten kalan şey daha net görünebilir.',
      Pluto: 'Güç ilişkilerin ve bırakma kapasiten kendi ekseninde yumuşak biçimde ilerleyebilir: derin bir yeniden yapılanma dönemi olabilir, ama sancısını daha az hissedebilirsin. Armağanı bırakmanın verdiği ferahlık.',
      NorthNode: 'Büyüme yönün ile bırakman gerekenler sakin biçimde ayrışabilir: hangi yolun senin olduğu daha az çabayla netleşebilir. Armağanı yön duygusu, gölgesi bu netliği eyleme çevirmemek olabilir.',
      Fortune: 'Beden ve yaşam koşullarında rahat bir yenilenme görülebilir: neyin sana iyi geldiği ve neyin yalnızca alışkanlık olduğu zorlanmadan fark edilebilir. Bedenin sinyallerini dinlemek için iyi bir dönem olabilir.',
      Spirit: 'İrade ve mesleki yön sade bir netlik kazanabilir: kendi amacına yönelmek için gereken cesaret doğal biçimde gelebilir. Armağanı sahiplenilmiş bir yön, gölgesi bu fırsatı sorgulamadan kullanmak olabilir.'
    },
    Neptune: {
      Sun: 'Kimlik duygusu yumuşayabilir ve ilham alabilir: sezgin ile hayal gücün seni besleyebilir, kendini daha esnek tanımlayabilirsin. Armağanı şefkatli bir bakış, gölgesi hayalin gerçeğin önüne geçmesi olabilir.',
      Moon: 'Duygusal duyarlılık ince bir akışla artabilir: müzik, doğa ve yalnız kalma iyi gelebilir. Armağanı şefkat, gölgesi başkasının ruh hâlini fazlasıyla içine almak olabilir.',
      Mercury: 'Zihin sezgi ve imgeyle rahat çalışabilir: yaratıcı yazı, müzik ve hayal gücü gerektiren işler verimli geçebilir. Belge ve randevularda yine de bir ikinci kontrol işe yarayabilir.',
      Venus: 'Sevgi ve zevk yumuşak, romantik bir tona bürünebilir: sanat, ruhsal yakınlık ve şefkat kolay gelebilir. Armağanı ince bir sevgi, gölgesi karşındakini fazlaca idealize etmek olabilir.',
      Mars: 'Eylem ilham ve şefkatle yumuşayabilir: gönüllülük, sanat ve ruhsal pratik gibi alanlarda emek verimli olabilir. Doğrudan istemek ise yine biraz zor gelebilir.',
      ASC: 'Kişisel sınırlar yumuşayabilir ve duyarlılık artabilir: insanlar seni daha yumuşak ve esrarlı algılayabilir. Kendini tanımlamak için acele etmemek bu dönemin armağanı olabilir.',
      MC: 'Kariyer yönü ilham ve anlam arayışıyla yumuşayabilir: yaratıcı, ruhsal ya da hizmet odaklı alanlar çekici olabilir. Armağanı anlamlı bir iş, gölgesi yön belirsizliğinde oyalanmak olabilir.',
      Jupiter: 'İnançlar ve umutlar ruhsal bir derinlik kazanabilir: ilham ve şefkat doğal akabilir. Büyük vaatlere karşı hafif bir temkin yine de iyi gelebilir.',
      Saturn: 'Sorumluluklar ile hayaller uyumlu bir yere oturabilir: fikirleri sabırla somutlaştırmak için ince bir iklim olabilir. Armağanı gerçekçi bir ilham, gölgesi ertelemek olabilir.',
      Uranus: 'Özgürlük ihtiyacı sezgi ve ilhamla birleşebilir: yeni bir yön sakince belirebilir. Hayali küçük bir somut adımla desteklemek iyi sonuç verebilir.',
      Neptune: 'İdealler ve ruhsal arayış rahat biçimde kendi ekseninde yenilenebilir: hayallerin sakin bir gözden geçirmeden geçebilir. Neye gerçekten inandığın yumuşak biçimde ayrışabilir.',
      Pluto: 'Güç ve yeniden biçimlenme temaları ruhsal bir derinlikle birleşebilir: kontrol bırakmak daha sakin ve sezgisel gelebilir. Armağanı derin bir kabul.',
      NorthNode: 'Büyüme yönün sezgiyle belirginleşebilir: yolun nereye gittiğini hissetmek kolaylaşabilir. Sezgiyi sağlam bir adıma çevirmek bu dönemin görevi olabilir.',
      Fortune: 'Beden ve yaşam koşullarında yumuşak bir iyileşme görülebilir: dinlenmek, doğaya çıkmak ve yaratıcı uğraşlar iyi gelebilir. Armağanı rahat bir duyarlılık.',
      Spirit: 'İrade ve mesleki yön ilhamla beslenebilir: yaratıcı ya da hizmet odaklı bir arayış yumuşak biçimde açılabilir. Armağanı anlamlı bir amaç, gölgesi bu amacı somutlaştırmamak olabilir.'
    },
    Uranus: {
      Sun: 'Kimlik özgürleşmek için rahat bir alan bulabilir: kendi tarzını denemek ve yeni bir yöne açılmak zorlanmadan gelebilir. Armağanı özgün bir duruş, gölgesi bu rahatlığı derinleştirmeden geçmek olabilir.',
      Moon: 'Duygusal hayatta ve evde yenilik hafif ve olumlu gelebilir: yeni bir düzen ya da farklı bir yaşam biçimi denenebilir. Armağanı esnek bir yakınlık.',
      Mercury: 'Zihin hızlanabilir ve yenilenebilir: yeni fikirler, teknoloji ve ani içgörüler kolay akabilir. Armağanı özgün bir bakış, gölgesi fikri uygulamaya dökmeden bırakmak olabilir.',
      Venus: 'İlişkilerde ve değerlerde ferahlatıcı bir yenilik görülebilir: beklenmedik ama hoş bir çekim, ilişkide özgür ve esnek bir tarz. Neyi sevdiğin yumuşakça yenilenebilir.',
      Mars: 'Ani eylem ve girişim akıcı bir güçle gelebilir: cesur bir adım rahat atılabilir. Hız ve heyecan fazla olursa bir kontrol hâlâ yararlı olabilir.',
      ASC: 'Kimlik ve görünüşte hafif, hoş bir yenilenme görülebilir: yeni bir tarz ya da beklenmedik bir başlangıç doğal biçimde gelebilir.',
      MC: 'Kariyerde yenilikçi fırsatlar zorlanmadan açılabilir: farklı bir iş biçimi, esnek bir düzen ya da beklenmedik bir öneri. Armağanı mesleki özgürlük.',
      Jupiter: 'İnançlar ve büyüme alanı beklenmedik, olumlu fırsatlarla genişleyebilir: ufku açan haberler ve yeni görüşler gelebilir. Heyecanı bir gece bekletmek yine de iyi gelebilir.',
      Saturn: 'Sorumluluklar ile özgürlük ihtiyacı uyum bulabilir: yenilik için somut ve esnek bir düzen kurmak kolaylaşabilir. Armağanı yenilenen bir yapı.',
      Uranus: 'Özgürlük ve değişim ihtiyacı kendi ekseninde akıcı biçimde yenilenebilir: hayatın ortasındaki sorgulama sert değil merak uyandırıcı olabilir. Armağanı yeniden doğuşa açık bir bakış.',
      Neptune: 'İdealler ve sezgi akıcı biçimde uyanabilir: ilham ve yenilik birbirini destekleyebilir. Sezgiyi küçük bir somut adımla taşımak iyi gelebilir.',
      Pluto: 'Güç ve yeniden biçimlenme temaları yenilikle akıcı biçimde birleşebilir: köklü bir değişim sancısız başlayabilir.',
      NorthNode: 'Büyüme yönün sürprizlerle ama olumlu biçimde belirginleşebilir: beklenmedik bir karşılaşma seni doğru yöne taşıyabilir.',
      Fortune: 'Beden ve yaşam koşullarında hoş bir yenilik görülebilir: rutin tazelenebilir, yaşam tarzında olumlu bir değişiklik gelebilir.',
      Spirit: 'İrade ve mesleki yön için yeni fikirler rahat doğabilir: farklı bir amaç ya da iş biçimi denemek için uygun bir dönem olabilir. Armağanı özgün bir yön.'
    },
    Saturn: {
      Sun: 'Kimlik ve iradede sakin bir olgunlaşma görülebilir: sorumluluk almak ve bir role sabırla yerleşmek rahat gelebilir. Armağanı kalıcı bir yapı, gölgesi fazla temkinle parlamayı ertelemek olabilir.',
      Moon: 'Duygusal denge ve düzen için sağlam bir zemin gelebilir: ev ve ailede sorumluluk yük değil istikrar gibi hissedilebilir. Armağanı güvenilir bir sakinlik.',
      Mercury: 'Zihin derli toplu çalışabilir: planlamak, yazmak ve sınav ya da belge işleri sağlam ilerleyebilir. Armağanı titiz bir netlik, gölgesi her cümleyi gereğinden fazla tartmak olabilir.',
      Venus: 'İlişkilerde güvenilirlik ve sadakat öne çıkabilir: bağlılık kararları sakin ve olgun alınabilir. Sevgi emekle ve zamanla kanıtlanabilir; bunu rahatça yaşayabilirsin.',
      Mars: 'Eylem disiplinle birleşebilir: sabırlı, planlı ve uzun soluklu çaba karşılığını verebilir. Armağanı dayanıklılık, gölgesi çalışmayı dinlenmeden sürdürmek olabilir.',
      ASC: 'Beden ve kimlik için olgun bir duruş kazanılabilir: sorumluluklar daha rahat taşınabilir, kişisel sınırlar netleşebilir. Armağanı ağırbaşlı bir güven.',
      MC: 'Kariyerde emeğin karşılığı görünür olabilir: otoriteyle ilişki ve sorumluluklar sağlam, planlı bir ilerlemeye dönüşebilir. Armağanı hak edilmiş bir konum.',
      Saturn: 'Satürn döngüsünün dönüm noktasında yapı sakin biçimde gözden geçirilebilir: son yılların emeği karşılığını verebilir. Armağanı sağlamlaşan bir temel.',
      Uranus: 'Yenilik ile düzen birbirini destekleyebilir: değişimi planlı ve somut adımlarla kurmak kolaylaşabilir.',
      Neptune: 'İdealler ve hayal gücü sabırla somut bir biçime kavuşabilir: bir fikri adım adım inşa etmek için iyi bir dönem olabilir.',
      Pluto: 'Güç ve yeniden biçimlenme sakin ve sabırlı bir yapı kurmaya yardım edebilir: kontrol ve sorumluluk meseleleri olgun biçimde yönetilebilir.',
      NorthNode: 'Büyüme yönün için sorumluluk almak rahat gelebilir: küçük, düzenli adımlar seni doğru yere taşıyabilir. Armağanı sabırlı bir ilerleme.',
      Fortune: 'Beden ve yaşam koşulları düzen kazanabilir: sabırla kurulan rutinler karşılığını verebilir, maddi sınırlar netleşebilir.',
      Spirit: 'İrade ve mesleki yön için emek ve disiplin verimli çalışabilir: kariyerde gerçekçi, kalıcı bir adım atmak mümkün olabilir.',
      Jupiter: 'İnançlar ve büyüme alanı gerçeklikle uyumlu biçimde genişleyebilir: umutlar emekle desteklenebilir, sabırla kurulan büyüme kalıcı olabilir.'
    },
    Chiron: {
      Sun: 'Kendini göstermekle ilgili eski bir yara şefkatle ele alınabilir: öz değer duygusu yumuşak biçimde yenilenebilir. Bu deneyim başkalarına yol gösterme yeteneğine dönüşebilir.',
      Moon: 'Duygusal güvenlik ve aidiyet konusunda şifa için uygun bir iklim olabilir: eski bir hassasiyet nazikçe ele alınabilir. Güvenilir bir yakınlık iyi gelebilir.',
      Mercury: 'Düşünme ve söz konusundaki hassas noktalar yumuşayabilir: kendini ifade etmek ve yazmak iyileştirici gelebilir. Kendi cümlelerini yargılamadan duymak başkaları için de şifa taşıyabilir.',
      Venus: 'Sevgi ve değer duygusundaki hassasiyetler şefkatle yenilenebilir: ilişkide kendine nazik davranmak kolaylaşabilir. Armağanı derin bir yakınlık.',
      Mars: 'Eylem ve öfke konusundaki yaralar yumuşak biçimde ele alınabilir: istediğini açıkça söylemek bu sefer daha az zor gelebilir.',
      Jupiter: 'İnanç ve umut konusundaki hassasiyetler yumuşayabilir: yeniden güven kurmak kolaylaşabilir. Armağanı iyileştirici bir iyimserlik.',
      Saturn: 'Sorumluluk ve yetersizlik yaraları sabırlı bir olgunlaşmayla ele alınabilir: ustalık kendine merhametle birleşebilir. Armağanı yaradan doğan bir bilgelik.',
      Uranus: 'Farklı olmanın bedeli ve armağanı daha rahat görülebilir: özgün sesini kabul etmek iyileştirebilir.',
      Neptune: 'Hayal ve sezgi konusundaki hassas noktalar şefkatle ele alınabilir: sanat ya da ruhsal bir pratik iyi gelebilir.',
      Pluto: 'Güç ve kontrolle ilgili yaralara yumuşak biçimde dokunulabilir: derin bir yük hafifleyebilir.',
      NorthNode: 'Büyüme yönün için uzun süre kaçınılan bir hassasiyet nazikçe görünür olabilir: küçük bir adım yeterli olabilir.',
      Fortune: 'Beden ve yaşam koşulları konusunda hassas bir noktaya nazik ve iyileştirici bir dikkat gelebilir.',
      Spirit: 'İrade ve mesleki yön konusundaki yaralar yumuşayabilir: amaç duygusu şefkatle yeniden değerlendirilebilir.',
      ASC: 'Beden ve kimlik hassasiyetleri şefkatle ele alınabilir: kendini göstermekle ilgili eski bir yara yumuşayabilir.',
      MC: 'Kariyer ve toplum içindeki yer konusundaki hassasiyetler yatışabilir: tanınma ve kendini kanıtlama yarası nazikçe ele alınabilir.'
    },
    Jupiter: {
      Sun: 'Kimlik ve iradede genişleme isteği ölçüsüzlüğe kayabilir: fazla yüklenmek, kendini olduğundan büyük göstermek ya da abartılı bir iddia sürtünme yaratabilir. Armağanı büyük hedeflere cesaret, gölgesi taşınamayacak vaat olabilir.',
      Moon: 'Duygusal ihtiyaç ölçüyü kaçırabilir: fazla vaat, fazla bakım vermek ya da ev ve aileyle ilgili büyük beklentiler. Armağanı büyük bir yürek, gölgesi tükenerek vermek olabilir.',
      Mercury: 'Zihin fazla şeye aynı anda atılabilir: çok söz verebilir, ayrıntıyı atlayabilir, büyük planlar küçük hatalarda takılabilir. Armağanı geniş bir bakış, gölgesi sözleşme ve rakamları gözden kaçırmak olabilir.',
      Venus: 'İlişkilerde ve harcamada ölçü sınanabilir: fazla vaat, fazla keyif ya da büyük beklentiler sürtüşme çıkarabilir. Armağanı cömert bir kalp, gölgesi kısa süreli keyfi uzun vadeli dengeye tercih etmek olabilir.',
      Mars: 'Atılım aşırı iyimserliğe dönebilir: fazla girişim, fazla iddia, bitirilemeyecek işler. Armağanı cesaret, gölgesi gücü ölçüsüz harcamak olabilir.',
      ASC: 'Kendini büyük göstermek ile gerçek imkânlar arasında gerilim olabilir: abartı ya da fazla yüklenme. Armağanı geniş bir bakış, gölgesi ağırlaşmak olabilir.',
      MC: 'Kariyer hedefleri imkânları aşabilir: fazla iddialı planlar, taşınamayacak sorumluluklar. Fırsat olabilir, ama onu sağlam bir plana bağlamak gerekebilir.',
      Jupiter: 'Jüpiter döngüsünün dönüm noktasında büyüme isteği ile gerçek imkânlar sınanabilir: fazla umut etmek ile gerçekçi adım atmak arasında bir seçim olabilir.',
      Saturn: 'Büyüme isteği ile sorumluluk birbirini frenleyebilir: umut ettiğin yerde bir engel çıkabilir, emeğin görünür olması için sabır gerekebilir.',
      Uranus: 'Fırsat ve değişim birbirini zorlayabilir: heyecanla verilen ani kararlar, fazla iddialı yön değişiklikleri. Bir gece beklemek iyi olabilir.',
      Neptune: 'İdealler ile gerçek imkânlar arasında bir sis olabilir: fazla güvenmek ya da vaatlere kanmak. Hayali sınamak bu dönemin görevi olabilir.',
      Pluto: 'Hırs ve güç birbirini körükleyebilir: büyük hedefler kontrol ihtiyacına dönüşebilir. Derin bir değişimi ölçülü başlatmak gerekebilir.',
      NorthNode: 'Büyüme yönün konusunda fazla ileri gidilebilir: her kapıdan girmeye çalışmak yolu dağıtabilir. Armağanı doğru yeri bulmak, gölgesi dağılmak olabilir.',
      Fortune: 'Beden ve yaşam koşullarında ölçü sınanabilir: kaynakları ve konforu fazla büyütmek düzenine yük olabilir.',
      Spirit: 'İrade ve mesleki yön fazla genişleyebilir: çok fazla amaç, çok fazla yön. Armağanı inisiyatif, gölgesi dağılmak olabilir.'
    }
  };

  const HOUSE_TRANSIT = {
    Jupiter: 'Jüpiter yaklaşık bir yıl boyunca {n}. evinden geçer: {t} alanında genişleme, destek ve fırsat dönemi olabilir.',
    Saturn: 'Satürn yaklaşık iki buçuk yıl {n}. evinde kalır: {t} alanında sorumluluk, sınır ve sabırla yapı kurma dönemi olabilir.',
    Uranus: 'Uranüs yıllarca {n}. evinde kalır: {t} alanında beklenmedik değişimler ve özgürleşme gündeme gelebilir.',
    Neptune: 'Neptün uzun süre {n}. evinde kalır: {t} alanı incelebilir; ilham ve şefkat de, belirsizlik ve hayal kırıklığı da buradan gelebilir.',
    Pluto: 'Plüton uzun süre {n}. evinde kalır: {t} alanında köklü dönüşüm, güç ve kontrol temaları öne çıkabilir.',
    NorthNode: 'Kuzey Düğüm yaklaşık bir buçuk yıl {n}. evinde ilerler: {t} alanı büyüme gündemine girebilir; karşı evdeki Güney Düğüm bırakmayı öğretebilir.'
  };
  const PASS = {
    first: 'Bu ilk geçiş: konu gündeme girebilir, ilk işaretler görünebilir.',
    middle: 'Bu, geri harekette gelen ara geçiş: konu yeniden ele alınabilir; ilk geçişte açılanı sindirmek için bir fırsat olabilir.',
    last: 'Bu son geçiş: süreç tamamlanabilir, kalıcı sonuç ortaya çıkabilir.',
    single: 'Tek geçiş: etki daha kısa ve doğrudan hissedilebilir.',
    near: 'Tam kesinleşmeden geri döner: konu yoklanabilir ama tamamen açılmayabilir.'
  };

  // ------------------------------------------------------------------ zaman lordu metinleri
  const ZR = {
    lot: {
      Spirit: 'Ruh salınımı kariyerin, eylemin ve bilinçli seçimlerin anlatısıdır.',
      Fortune: 'Talih salınımı bedenin, koşulların ve başına gelenlerin anlatısıdır.'
    },
    level: { 1: 'on yıllar süren ana bölüm', 2: 'aylardan yıllara uzanan alt bölüm', 3: 'haftalar süren kısa evre', 4: 'birkaç günlük vurgu' },
    angular: {
      10: 'Talih’ten 10. burç: zirve dönemi. Eylemlerin görünür olabilir; kariyer ve itibar açısından belirleyici anlar çoğunlukla buraya düşer, yük de en ağır burada olabilir.',
      1: 'Talih’in kendi burcu: güçlü bir başlangıç ve görünürlük dönemi olabilir; beden ve kimlik öne çıkabilir.',
      7: 'Talih’ten 7. burç: ilişkiler ve karşı taraflar üzerinden yaşanabilecek bir zirve; ortaklıklar ve anlaşmalar öne çıkabilir.',
      4: 'Talih’ten 4. burç: içe dönük köşe. Temel, ev ve özel hayat odaklı bir güçlenme; dışa dönük atılımdan çok sağlamlaştırma.'
    },
    succedent: 'Talih’ten {n}. burç: hazırlık ve birikim dönemi; bir sonraki köşeye doğru inşa edilen şeyler.',
    cadent: 'Talih’ten {n}. burç: geri planda, geçiş niteliğinde bir dönem; dışa dönük büyük adımlardan çok iç hazırlık ve yeniden düzenleme.',
    lb: 'Bağın çözülmesi: alt dönemler karşı burca sıçrar. Gelenekte bu an yön değişiminin, beklenmedik bir kopuşun ya da anlatıda yeni bir sayfanın tipik işaretidir.'
  };
  const FIRDAR = {
    Sun: 'Güneş dönemi görünürlük, otorite ve kimlik inşasıyla anılır; yöneticiler, baba ve itibar meseleleri öne çıkabilir.',
    Moon: 'Ay dönemi beden, ev, aile ve duygusal ihtiyaçlarla anılır; hayatın ritmi ve yakın çevre belirleyici olabilir.',
    Mercury: 'Merkür dönemi eğitim, ticaret, yazı ve beceriyle anılır; zihinsel üretkenlik ve iletişim öne çıkabilir.',
    Venus: 'Venüs dönemi ilişkiler, evlilik, sanat ve keyifle anılır; bağlar ve uzlaşma belirleyici olabilir.',
    Mars: 'Mars dönemi mücadele, rekabet ve cesaretle anılır; canlılık da sürtüşme de artabilir.',
    Jupiter: 'Jüpiter dönemi büyüme, eğitim, inanç ve destekle anılır; hamiler ve kurumlar yardımcı olabilir.',
    Saturn: 'Satürn dönemi sorumluluk, yapı ve olgunlaşmayla anılır; zorluklar karakterini sağlamlaştırabilir.',
    NorthNode: P.NorthNode.lord, SouthNode: P.SouthNode.lord
  };
  const PHASE = {
    'Yeni Ay': 'İlerletilmiş Yeni Ay yaklaşık otuz yıllık döngünün başlangıcıdır: yeni bir hayat evresinin tohumu atılabilir. Dışarıdan sakin görünse de iç yönün değişebilir.',
    'İlk Dördün': 'İlerletilmiş İlk Dördün yeni döngünün eylem eşiğidir: kurduğun şey sınanabilir, kararlılık gerekebilir.',
    'Dolunay': 'İlerletilmiş Dolunay döngünün doruğudur: on beş yıldır büyüyen şeyler görünür olabilir, ilişkiler ve sonuçlar netleşebilir.',
    'Son Dördün': 'İlerletilmiş Son Dördün döngünün değerlendirme evresidir: işe yaramayanı bırakmak ve deneyimden anlam süzmek iyi gelebilir.',
    'Hilal': 'İlerletilmiş Hilal yeni döngünün filizlenme evresidir: ilk tereddütler yaşanabilir, eski alışkanlıkların çekimiyle yeni yön arasında gidip gelebilirsin. Küçük ama kararlı adımlar kalıcı olabilir.',
    'Şişkin Ay': 'İlerletilmiş Şişkin Ay döngünün olgunlaşma evresidir: doruğa yaklaşırken ayrıntıya, emeğe ve inceltmeye dönmek isteyebilirsin. Neyi ortaya koyacağın ve neyi eksik bulduğun netleşebilir.',
    'Yayılan Ay': 'İlerletilmiş Yayılan Ay döngünün paylaşma evresidir: doruktan sonra öğrendiklerini başkalarına aktarma, anlatma ve yayma isteği öne çıkabilir. Edindiğin deneyim çevrende karşılık bulabilir.',
    'Balsamik Ay': 'İlerletilmiş Balsamik Ay döngünün kapanış evresidir: arınma, bırakma ve sadeleşme isteği artabilir. Bir sonraki başlangıç için yer açılabilir; sessizlik iyi gelebilir.'
  };
  const PROG_NAME = { Sun: 'İlerletilmiş Güneş', Moon: 'İlerletilmiş Ay', Mercury: 'İlerletilmiş Merkür', Venus: 'İlerletilmiş Venüs', Mars: 'İlerletilmiş Mars', ASC: 'İlerletilmiş Yükselen', MC: 'İlerletilmiş MC' };
  const STATION = {
    R: 'Geri istasyon: gezegen durup geri dönerken etkisi yoğunlaşabilir; ilgili konular gözden geçirme evresine girebilir.',
    D: 'İleri istasyon: gezegen durup yeniden ilerlerken etkisi yoğunlaşabilir; bekleyen konular harekete geçebilir.',
    MercuryR: 'Merkür geri hareketi yaklaşık üç hafta sürer: belgeler, yolculuklar, cihazlar ve iletişimde gözden geçirme isteyebilir; yeni imzalardan çok eksikleri tamamlamaya uygun olabilir.',
    VenusR: 'Venüs geri hareketi yaklaşık altı hafta sürer: ilişkiler ve değerler gözden geçirilebilir, geçmişten insanlar geri dönebilir.',
    MarsR: 'Mars geri hareketi yaklaşık on hafta sürer: güç içe dönebilir, ertelenen mücadeleler yeniden ele alınabilir; aceleci girişimler takılabilir.'
  };

  // ------------------------------------------------------------------ natal bağlam yardımcıları
  // ------------------------------------------------------------------ gezegene özgü onur, geri hareket ve sekt metinleri (okur katmanı, olasılık kipi)
  // dignityTxt bunları “X Y burcunda ” + metin biçiminde kullanır.
  const DOM_TXT = {
    Sun: 'kendi evinde: kendini ortaya koymak ve yön vermek sana çaba gerektirmeyebilir; içten bir güven taşıyor olabilirsin.',
    Moon: 'kendi evinde: duygularını tanımak, bakım vermek ve almak konusunda doğal bir sezgin olabilir; yuva ve yakın çevre sana dinginlik verir.',
    Mercury: 'kendi evinde: düşüncelerini toplamak, anlatmak ve ayrıntıları ayıklamak sana rahat gelebilir; zihin kendi koşullarında çalışır.',
    Venus: 'kendi evinde: neyi sevdiğini ve neye değer verdiğini bilmek sana kolay gelebilir; ilişkide ve zevkte doğal bir uyum kurabilirsin.',
    Mars: 'kendi evinde: harekete geçmek ve istediğin şey için ısrar etmek sana doğal gelebilir; gücünü kullanırken tereddüdün az olabilir.',
    Jupiter: 'kendi evinde: iyimserlik, öğrenme ve cömertlik için geniş bir alan bulur; destek ve fırsatlar çevrende kolay oluşabilir.',
    Saturn: 'kendi evinde: sorumluluk, yapı ve sabır sana yabancı gelmeyebilir; önceliklerini ve sınırlarını kendi kurallarınla koymaya yatkın olabilirsin.'
  };
  const EXALT_TXT = {
    Sun: 'yücelimde: iradenin ve cesaretin çevrende karşılık bulmasına yatkın; öne çıkmak seni çoğu zaman besliyor olabilir.',
    Moon: 'yücelimde: duygusal dengeni beden, güvenli bir düzen ve duyularla kurmaya yatkınsın; sakinleştirici bir istikrar taşıyor olabilirsin.',
    Mercury: 'yücelimde: analiz ve ayırt etme gücün desteklenmiş; hatayı yakalama, düzene sokma ve açık anlatma becerin öne çıkabilir.',
    Venus: 'yücelimde: sevgi şefkate ve bağışlayıcılığa yakın; yakınlığı yumuşak ve sınırları geçirgen biçimde yaşıyor olabilirsin.',
    Mars: 'yücelimde: gücün disiplinle birleşir; uzun soluklu bir hedefe sabırla yüklenmek ve baskı altında soğukkanlı kalmak konusunda yetenekli olabilirsin.',
    Jupiter: 'yücelimde: büyüme duygusal güvenlik ve bakımla beslenir; aileden, evden ya da yakın çevreden gelen destek güçlü olabilir.',
    Saturn: 'yücelimde: ciddiyet adalet ve denge duygusuyla birleşir; sözleşmelere ve bağlılıklara dayanıklı bir yapı kurma becerin olabilir.'
  };
  const DETR_TXT = {
    Sun: 'zararında: kendini gösterirken topluluğun ya da başkalarının gözünün gölgesinde kalabilirsin; parlamak için bilinçli bir çaba gerekebilir.',
    Moon: 'zararında: duygularını göstermekte ölçülü ya da çekingen olabilirsin; ihtiyaç duymayı yük saymak rahatlamayı geciktirebilir.',
    Mercury: 'zararında: zihin ayrıntıdan çok bütüne ya da sezgiye kayabilir; söylemek istediğini bulmak, belge ve ayrıntıları toparlamak ek dikkat isteyebilir.',
    Venus: 'zararında: sevgi ve çekim sabırsız ya da fazla yoğun yaşanabilir; yumuşak ve dengeli bir yakınlık kurmak bilinçli çaba isteyebilir.',
    Mars: 'zararında: harekete geçmek ve “hayır” demek zorlayıcı olabilir; öfke dolaylı ya da gecikmeli ifade edilir, isteğini açıkça söylemek öğrenilen bir beceri olabilir.',
    Jupiter: 'zararında: büyüme ayrıntıda ya da dağınık bilgide boğulabilir; büyük anlamı küçük işlerin içinde görmek bilinçli çaba isteyebilir.',
    Saturn: 'zararında: sorumluluk duygusal ihtiyaçlarla ya da görünürlükle çatışabilir; kendine yumuşak davranmak ve yükü paylaşmak bilinçli çaba isteyebilir.'
  };
  const FALL_TXT = {
    Sun: 'düşüşte: kimliğin çoğu zaman ilişkinin içinde şekilleniyor olabilir; “ben ne istiyorum” sorusu geç ve emekle netleşir, netleştiğinde ise sahici bir güç verir.',
    Moon: 'düşüşte: duygular yoğun ve çoğu zaman kapalı yaşanıyor olabilir; rahatlamak kolay gelmeyebilir, ama emekle kurulan güven derin ve kalıcıdır.',
    Mercury: 'düşüşte: zihin mantık sırasından çok imge ve sezgiyle çalışabilir; düşünceni netleştirmek ve dışarı aktarmak zaman alabilir, karşılığında ince bir sezgi taşırsın.',
    Venus: 'düşüşte: sevgide kusursuzluk beklentisi ya da çekingenlik öne çıkabilir; kendini ve yakınını eleştirmeden sevmek zamanla gelişen bir beceri olabilir.',
    Mars: 'düşüşte: öfke ve istek doğrudan söylenmek yerine korumacı ya da dolaylı biçimde çıkabilir; sınır koymak emek ister, ama gerektiğinde güçlü bir koruyuculuk taşırsın.',
    Jupiter: 'düşüşte: iyimserlik ciddiyet ve kuşkuyla sınanabilir; fırsatlar kolay gelmeyebilir, ama emekle kurulan şey kalıcı olma eğilimindedir.',
    Saturn: 'düşüşte: inisiyatif almak ve tek başına durmak ağır gelebilir; sabrı ve öz disiplini zamanla kazandığında güçlü bir olgunluğa dönüşebilir.'
  };
  const RETRO_TXT = {
    Mercury: 'Doğumda geri harekette: düşünceyi söze dökmeden önce içinde uzun uzun çeviriyor olabilirsin.',
    Venus: 'Doğumda geri harekette: neyi sevdiğini ve neye değer verdiğini zamanla, yeniden düşünerek netleştiriyor olabilirsin.',
    Mars: 'Doğumda geri harekette: öfkeni ve isteğini hemen dışa vurmak yerine içinde tartıyor olabilirsin.',
    Jupiter: 'Doğumda geri harekette: inanç ve anlam arayışın dışarıdan öğretilenden çok kendi iç sorgulamanla şekilleniyor olabilir.',
    Saturn: 'Doğumda geri harekette: sorumluluğu ve sınırları dışarıdan gelen kurallardan çok kendi iç sesinle kuruyor olabilirsin.',
    Uranus: 'Doğumda geri harekette: özgürleşme isteğin dışa vurulmadan önce içte olgunlaşıyor olabilir.',
    Neptune: 'Doğumda geri harekette: sezgin ve hayal gücün dışa vurulmadan önce içte işleniyor olabilir.',
    Pluto: 'Doğumda geri harekette: dönüşüm ve güç temaları dışarıdan çok içeride yaşanıyor olabilir.',
    Chiron: 'Doğumda geri harekette: yaranın izi dışarıda çok görünmeden içeride işleniyor olabilir.'
  };
  // Bugün dünya: gezegen günü ve saati (Kaldi sırası); gelenekteki uygunluk, eğilim kipiyle
  const HOUR_TXT = {
    Sun: 'görünür olmak, karar vermek ve yönetici konumundakilerle konuşmak',
    Moon: 'gündelik işler, aile ve halkla temas',
    Mars: 'cesaret ve hız isteyen işler, spor ve çekişmeli konular',
    Mercury: 'yazışma, görüşme, ticaret ve öğrenme',
    Jupiter: 'hukuk, eğitim, planlama ve iyimser girişimler',
    Venus: 'uzlaşma, sanat, buluşma ve alışveriş',
    Saturn: 'disiplin, sınır koymak ve sabır isteyen uzun vadeli işler'
  };
  // Bugün dünya: şu an geri hareketteki gezegenin konusu için okur cümlesi (eğilim kipi; hüküm yok)
  const RETRO_NOW = {
    Mercury: 'Yazışma, plan ve anlaşma konuları yavaşlayabilir; yeni bir şeye başlamaktan çok yarım kalanı gözden geçirmek ve netleştirmek daha verimli olabilir.',
    Venus: 'Sevgi, para ve değer konularında yeni karardan çok eski ilişkilere ve harcamalara yeniden bakmak öne çıkabilir.',
    Mars: 'İstek ve çaba dışarıya akmaktan çok içeride tartılabilir; girişimler gecikebilir, ertelenen işler yeniden gündeme gelebilir.',
    Jupiter: 'Büyüme ve fırsat konuları dışarıdan gelenden çok iç sorgulamayla şekillenebilir; inanç ve hedeflere yeniden bakmak için uygun bir dönem olabilir.',
    Saturn: 'Sorumluluk, sınır ve düzen konuları yeniden değerlendirilebilir; kurulan yapının nerede sağlam, nerede zayıf olduğu görünür hâle gelebilir.',
    Uranus: 'Değişim isteği dışa vurulmadan önce içte olgunlaşabilir; ani kopuşlar yerine neyin gerçekten değişmesi gerektiği sorulabilir.',
    Neptune: 'Hayal ve sezgi konuları belirsizleşebilir; gördüğün ile görmek istediğin arasındaki farkı yoklamak için uygun bir dönem olabilir.',
    Pluto: 'Dönüşüm temaları görünür olaylardan çok içeride işlenebilir; bırakılması gereken eski kalıplar yavaş yavaş belirginleşebilir.',
    Chiron: 'Eski yaraların ve yardım ihtiyacının izi içeride yeniden işlenebilir; konu dışarıda çok görünmeden iyileşme yönünde ilerleyebilir.'
  };
  // Gezegenin doğduğu evde kendini en çok nerede gösterdiğini söyleyen okur cümlesi; {t} = evin konu alanı
  const FOCUS = {
    Sun: 'Kendini en çok {t} alanında sahneye koyuyor ve sınıyor olabilirsin.',
    Moon: 'Duygusal güvenliği en çok {t} alanında arıyor, bazen de orada kaybediyor olabilirsin.',
    Mercury: 'Düşünce, söz ve merak en çok {t} alanında yoğunlaşıyor olabilir.',
    Venus: 'Sevgi ve değer duygun en çok {t} alanında kendini gösteriyor olabilir.',
    Mars: 'İstek ve mücadele gücün en çok {t} alanında harekete geçiyor olabilir.',
    Jupiter: 'Büyüme ve destek en çok {t} alanından gelebilir.',
    Saturn: 'Sorumluluk ve emek en çok {t} alanında ağırlık kazanıyor olabilir.',
    Uranus: 'Beklenmedik değişimler ve özgürleşme isteği en çok {t} alanında belirebilir.',
    Neptune: 'Hayal ve belirsizlik en çok {t} alanında hissedilebilir.',
    Pluto: 'Dönüşüm ve güç temaları en çok {t} alanında yoğunlaşabilir.',
    Chiron: 'En hassas noktan {t} alanında olabilir; şifa becerin de oradan doğabilir.'
  };
  // Sekt (gündüz/gece) cümleleri: iyicil = iyilik getiren, kötücül = emek isteyen. Hiyerarşi için bible 2.4.
  const SECT = {
    night: {
      Moon: 'Gece doğduğun için haritanın ana ışığı Ay: duygusal ritmine kulak verdiğinde işler kolaylaşabilir.',
      Venus: 'Venüs bu haritada iyicil (iyilik getiren) gezegenlerin en güvenilir olanı: destek en kolay oradan gelebilir.',
      Mars: 'Mars bu haritada kötücül (emek isteyen) gezegenlerin yönetilebilir olanı: gücünü doğru kullandığında yapıcı olabilir.',
      Jupiter: 'Jüpiter iyicil sayılır, ama bu haritada ana ışığın dışında: destek getirir, yalnız daha koşullu olabilir.',
      Saturn: 'Satürn bu haritada ana ışığın dışındaki kötücül: en çok emek isteyen alan onun gösterdiği yer olabilir; yük ağır ama taşınabilir.',
      Sun: 'Gece haritasında Güneş ikinci planda: kimlik meseleleri Ay’ın ritmi üzerinden yaşanıyor olabilir.'
    },
    day: {
      Sun: 'Gündüz doğduğun için haritanın ana ışığı Güneş: hedeflerin doğrultusunda ilerlediğinde işler kolaylaşabilir.',
      Jupiter: 'Jüpiter bu haritada iyicil (iyilik getiren) gezegenlerin en güvenilir olanı: büyüme ve destek en kolay oradan gelebilir.',
      Saturn: 'Satürn bu haritada kötücül (emek isteyen) gezegenlerin yönetilebilir olanı: sınır getirir, ama yapı kurmana da yardım eder.',
      Venus: 'Venüs iyicil sayılır, ama bu haritada ana ışığın dışında: uyum getirir, yalnız daha koşullu olabilir.',
      Mars: 'Mars bu haritada ana ışığın dışındaki kötücül: en çok emek isteyen alan onun gösterdiği yer olabilir; yük ağır ama taşınabilir.',
      Moon: 'Gündüz haritasında Ay ikinci planda: duygusal ihtiyaçlar Güneş’in hedefleri içinde şekilleniyor olabilir.'
    }
  };
  // Dignity güçlüyken (kendi ev, yücelim) “ana ışık dışı kötücül” cümlesinin başına konan bağlaç için sekt ağırlığı: -1 emek isteyen/dış, +1 destekleyici
  const SECT_W = {
    night: { Moon: 1, Venus: 1, Mars: 0, Jupiter: 0, Saturn: -1, Sun: 0 },
    day: { Sun: 1, Jupiter: 1, Saturn: 0, Venus: 0, Mars: -1, Moon: 0 }
  };
  function rulesHouses(n, p) {
    const out = [];
    for (let i = 1; i <= 12; i++) if (C.RULER[C.signOf(n.houses.cusps[i])] === p) out.push(i);
    return out;
  }
  const housesTxt = hs => hs.length === 1 ? `${hs[0]}. evi` : `${joinTr(hs.map(h => h + '.'))} evleri`;
  function dignityClause(p, d) {
    if (!d) return '';
    if (d.domicile) return DOM_TXT[p] || '';
    if (d.exalt) return EXALT_TXT[p] || '';
    if (d.detriment) return DETR_TXT[p] || '';
    if (d.fall) return FALL_TXT[p] || '';
    return '';
  }
  function dignityTxt(n, p) {
    const d = n.dig[p];
    if (!d) return '';
    const pt = n.pts[p], sg = C.SIGNS[pt.sign];
    const minor = [];
    if (d.trip) minor.push('üçlük'); if (d.term) minor.push('sınır'); if (d.face) minor.push('dekan');
    const minorTxt = minor.length ? ` ${minor.length === 1 ? cap(minor[0]) : cap(joinTr(minor))} yöneticiliğinden kısmi destek alır.` : '';
    const cl = dignityClause(p, d);
    if (cl) return `${NAME[p]} ${sg} burcunda ${cl}${(d.detriment || d.fall) ? minorTxt : ''}`;
    if (d.domicile) return `${NAME[p]} ${sg} burcunda kendi evinde: güçlü ve kaynaklarına sahip, işlerini kendi koşullarında yürütür.`;
    if (d.exalt) return `${NAME[p]} ${sg} burcunda yücelimde: onurlandırılmış ve desteklenen bir konumda.`;
    if (d.detriment) return `${NAME[p]} ${sg} burcunda zararında: kendi doğasına ters bir ortamda çalışır, çaba ve uyum ister.${minorTxt}`;
    if (d.fall) return `${NAME[p]} ${sg} burcunda düşüşte: değeri kolay görülmez, gücünü zorlukla kazanılan bir olgunlukla bulur.${minorTxt}`;
    if (d.peregrine) return `${NAME[p]} ${sg} burcunda gezgin (peregrin) konumda, yani bu burçtan belirgin bir güç almıyor: yolunu burcun yöneticisi ${NAME[C.RULER[pt.sign]]} üzerinden bulur.`;
    return `${NAME[p]} ${sg} burcunda belirgin bir burç gücü taşımaz.${minorTxt}`;
  }
    function angularity(h) {
    if ([1, 4, 7, 10].includes(h)) return 'köşe ev olduğu için güçlü ve görünür';
    if ([2, 5, 8, 11].includes(h)) return 'ardıl ev olduğu için orta güçte';
    return 'düşen ev olduğu için etkisi daha dolaylı';
  }
  function placement(n, k) {
    const p = n.pts[k];
    return `${C.SIGNS[p.sign]} burcunda, ${p.house}. evde (${HOUSE[p.house].short})`;
  }
  // natal noktanın bağlamı: yerleşim + yöneticilik
  function natalContext(n, k) {
    if (k === 'ASC' || k === 'MC') {
      const p = n.pts[k], r = C.RULER[p.sign];
      return `Senin ${k === 'ASC' ? 'Yükselen’in' : 'MC’n'} ${C.SIGNS[p.sign]} burcunda; yöneticisi ${NAME[r]} ${n.pts[r].house}. evde (${HOUSE[n.pts[r].house].short}).`;
    }
    if (k === 'NorthNode') return `Kuzey Düğüm’ün ${placement(n, k)}; Güney Düğüm karşısında, ${n.pts.SouthNode.house}. evde (${HOUSE[n.pts.SouthNode.house].short}).`;
    if (k === 'Fortune' || k === 'Spirit') return `${NAME[k]} ${placement(n, k)}.`;
    if (!n.pts[k]) return '';
    const rh = C.CLASSICAL.includes(k) ? rulesHouses(n, k) : [];
    const rules = rh.length ? ` ve ${housesTxt(rh)} yönetir (${joinSemi(rh.map(h => HOUSE[h].short))})` : '';
    return `Senin haritanda ${NAME[k]} ${placement(n, k)}${rules}.`;
  }
  function bodyRuleContext(n, body) {
    if (!C.CLASSICAL.includes(body)) return '';
    const rh = rulesHouses(n, body);
    if (!rh.length) return '';
    return `${NAME[body]} senin haritanda ${housesTxt(rh)} yönetir; bu yüzden o alanların (${joinSemi(rh.map(h => HOUSE[h].short))}) meselelerini de getirebilir.`;
  }
  function planetCondition(n, p) {
    if (p === 'NorthNode' || p === 'SouthNode') return `${NAME[p]} ${placement(n, p)}.`;
    const pt = n.pts[p];
    const parts = [`${NAME[p]} ${placement(n, p)}; ${angularity(pt.house)}.`];
    const dg = dignityTxt(n, p); if (dg) parts.push(dg);
    const st = SECT[n.isDay ? 'day' : 'night'][p]; if (st) parts.push(st);
    if (pt.retro) parts.push('Doğumda geri harekette: konuları içe dönük, gecikmeli ya da tekrar eden biçimde işler.');
    return parts.join(' ');
  }
  function zrContext(n, ut) {
    const ch = C.zrAt(n, 'Spirit', ut);
    const l2 = ch[1];
    if (l2 && (l2.peak === 10 || l2.peak === 1 || l2.peak === 7)) return `Bu tarih Ruh salınımının L2 zirve döneminde (${C.SIGNS[l2.sign]}): eylem ve kariyer alanındaki gelişmeler daha görünür olabilir.`;
    return '';
  }

  // Transit kavuşumu için hedefe özgü metinler (bible 4.3, 5): PAIR ve PAIR_ALT sert/akışlı açıyı, bu tablo kavuşumu taşır.
  // Kavuşumda iki ilke aynı noktada birleşir: ne sert ne akışlı, yoğunlaşma ve odak dilidir. TONE[gezegen].conj genel karakteri ayrıca verir.
  // Hızlı transitler (Güneş, Merkür, Venüs, Mars): [kavuşum, sert, akışlı]. Gövde manşetle aynı yöne bakar; TONE cümlesi eklenmez.
  const FAST = {
    Sun: {
      Sun: [
        'Birkaç gün boyunca kendini daha görünür ve diri hissedebilirsin; ne istediğin sana daha açık gelebilir. Armağanı taze bir başlangıç duygusu, gölgesi her konuyu kendinle ilgili sanmak olabilir. Önümüzdeki bir yıl için en çok neyi istiyorsun?',
        'Bugünlerde özgüvenin sınanabilir; yaptığın iş beklediğin karşılığı hemen bulmayabilir. Armağanı yönünü yeniden tartmak, gölgesi haklı çıkmak için diretmek olabilir. Hangi eleştiride bir parça doğruluk payı görüyorsun?',
        'Kendine birkaç gün daha rahat güvenebilirsin;niyetini söylemek daha az çaba isteyebilir. Armağanı sakin bir canlılık, gölgesi bu rahatlığı fark etmeden harcamak olabilir. Ertelediğin hangi küçük adımı bu hafta atabilirsin?'
      ],
      Moon: [
        'Duyguların birkaç gün yüzeye daha yakın durabilir; neye ihtiyaç duyduğunu daha açık görebilirsin. Armağanı kendine dürüst davranmak, gölgesi her hissi hemen karara çevirmek olabilir. Son günlerde seni en çok ne rahatlattı?',
        'İstediğin ile ihtiyaç duyduğun şey birkaç gün farklı yöne çekebilir; içinde bir huzursuzluk dolaşabilir. Armağanı ihmal ettiğin yanı fark etmek, gölgesi sıkıntıyı yakınındakinden bilmek olabilir. Yorgunluğunu en son kime açıkça söyledin?',
        'İçin ile dışın birkaç gün aynı yöne bakabilir; evde ve yakın ilişkilerde yumuşak bir uyum doğabilir. Armağanı iç rahatlığı, gölgesi konuşulması gereken konuyu hoşluk bozulmasın diye geçmek olabilir. Kimin yanında kendin gibi kalabiliyorsun?'
      ],
      Mercury: [
        'Aklın birkaç gün tek bir konuyla meşgul olabilir; söylemek istediklerin kendiliğinden sıraya girebilir. Armağanı açık bir ifade, gölgesi karşındakini dinlemeden anlatmaya dalmak olabilir. Hangi konuyu artık adını koyarak konuşmak istiyorsun?',
        'Düşündüğün ile göstermek istediğin birkaç gün karışabilir; bir sözün niyetinden sert duyulabilir. Armağanı cümleni yeniden tartmak, gölgesi fikrini benliğinle bir tutup savunmak olabilir. Hangi tartışmada kazanmak yerine anlamayı deneyebilirsin?',
        'Zihnin birkaç gün daha berrak çalışabilir; yazışma, sunum ve plan işleri kolayca yoluna girebilir. Armağanı derli toplu anlatmak, gölgesi her ayrıntıya yetişmeye çalışmak olabilir. Netleştirmek istediğin hangi mesajı bugün gönderebilirsin?'
      ],
      Venus: [
        'Yakınlık ve hoşluk isteği birkaç gün öne çıkabilir; beğenilmek ve beğendiğini söylemek daha doğal gelebilir. Armağanı sıcak bir temas, gölgesi onay alamayınca içine kapanmak olabilir. Son zamanlarda kime değer verdiğini açıkça gösterdin?',
        'İlişkilerde birkaç gün küçük bir gerginlik yaşanabilir; kendi isteğin ile karşındakinin beklentisi çakışmayabilir. Armağanı neyden vazgeçmeyeceğini görmek, gölgesi hoş görünmek için kırgınlığı saklamak olabilir. Hangi konuda içinden gelmeden evet dedin?',
        'Birkaç gün insanlarla ilişkin daha yumuşak akabilir; bir davet, teşekkür ya da güzel bir rastlantı gelebilir. Armağanı kolay kurulan yakınlık, gölgesi keyif uğruna işleri ertelemek olabilir. Bu hafta kiminle zaman geçirmek sana iyi gelir?'
      ],
      Mars: [
        'Hevesin birkaç gün kabarabilir; bir işi hemen başlatmak ve öne geçmek isteyebilirsin. Armağanı cesaretle ilk adımı atmak, gölgesi acele edip yanındakileri ezmek olabilir. Harekete geçmek için uzun süredir hangi işi bekletiyorsun?',
        'Birkaç gün hevesin engele takılabilir;küçük bir gecikme bile seni çabuk kızdırabilir. Armağanı öfkenin neyi koruduğunu anlamak, gölgesi gerginliği ilk karşına çıkana yöneltmek olabilir. Sabrın en çok hangi saatlerde ya da kimlerle tükeniyor?',
        'İsteğin ve gücün birkaç gün aynı yöne akabilir; emek isteyen bir işi daha rahat kaldırabilirsin. Armağanı kararlı ve ölçülü hareket, gölgesi fırsatı sıradan işlerle tüketmek olabilir. Bu canlılığı hangi tek işe vermek istersin?'
      ],
      Jupiter: [
        'Umutların birkaç gün büyüyebilir; ufkunu genişletecek bir fikir ya da kişi dikkatini çekebilir. Armağanı cömert bir iyimserlik, gölgesi yapabileceğinden fazlasını söz vermek olabilir. Gerçekten büyütmek istediğin şey hangisi?',
        'Birkaç gün ölçü kaçabilir; büyük plan, büyük harcama ya da büyük söz sana kolay görünebilir. Armağanı sınırını sınayarak öğrenmek, gölgesi hesabı sonraya bırakmak olabilir. Hangi vaadini bir kez daha tartman iyi olur?',
        'Kendine ve gelecek planlarına birkaç gün daha güvenle bakabilirsin; destek istemek kolaylaşabilir. Armağanı açılan küçük bir kapıyı görmek, gölgesi işlerin kendiliğinden yürüyeceğini sanmak olabilir. Kimden yardım istemek sana artık daha kolay geliyor?'
      ],
      Saturn: [
        'Sorumlulukların birkaç gün daha görünür olabilir; senden beklenen şey netleşebilir. Armağanı ciddiye alınan bir duruş, gölgesi kendine fazla sert davranmak olabilir. Hangi yükümlülük gerçekten senin, hangisini alışkanlıkla taşıyorsun?',
        'Üstündeki yük birkaç gün ağır gelebilir; bir yetkiliden ya da kendi içinden onay alamıyormuş gibi hissedebilirsin. Armağanı eksik olanı sabırla tamamlamak, gölgesi hevesini bütünüyle yitirmek olabilir. Bugün işi hafifletecek en küçük adım ne?',
        'Birkaç gün düzen kurmak kolaylaşabilir; sabır isteyen bir iş sağlam biçimde ilerleyebilir. Armağanı güvenilir bir emek, gölgesi yalnız görev yapıp kendini unutmak olabilir. Hangi dağınık konuyu bu hafta düzene sokabilirsin?'
      ],
      Uranus: [
        'Değişim isteğin birkaç gün aniden yükselebilir; alışılmış düzen sana dar gelebilir. Armağanı taze bir bakış, gölgesi yalnız farklı olmak için bir şeyi bozmak olabilir. Hayatının hangi köşesinde biraz daha serbestlik istiyorsun?',
        'Birkaç gün planların beklenmedik biçimde bozulabilir; sana karışılmasına tahammülün azalabilir. Armağanı sıkıştığın yeri fark etmek, gölgesi sabırsızlıkla köprü atmak olabilir. Hangi kuralı değiştirmek, hangisini yalnız ertelemek istiyorsun?',
        'Yeni bir şeyi denemek birkaç gün daha kolay gelebilir; beklenmedik bir tanışıklık önünü açabilir. Armağanı rahatça yenilenmek, gölgesi her yeni şeyin peşine düşmek olabilir. Uzun süredir merak ettiğin neyi deneyebilirsin?'
      ],
      Neptune: [
        'Hayallerin birkaç gün ağır basabilir; sınırlar yumuşayabilir, sezgin keskinleşirken ayrıntılar kaçabilir. Armağanı ilham ve şefkat, gölgesi görmek istediğini gerçek sanmak olabilir. Dinlenmek ile kaçmak arasındaki farkı nerede görüyorsun?',
        'Birkaç gün neyi neden yaptığın bulanıklaşabilir; bir söz ya da vaat sonradan farklı çıkabilir. Armağanı acele karardan kaçınmak, gölgesi belirsizliği suskunlukla büyütmek olabilir. Hangi konuda yazılı ve açık bir teyit istemek iyi olur?',
        'Hayal gücün birkaç gün sana yardımcı olabilir; müzik, sanat ya da sessizlik iyi gelebilir. Armağanı yumuşak bir ilham, gölgesi güzel fikri yalnız düşte bırakmak olabilir. Aklına gelen hangi görüntüyü bir yere not etmek istersin?'
      ],
      Pluto: [
        'Birkaç gün bir konuyu derinlemesine kurcalamak isteyebilirsin; yüzeydeki cevaplar yetmeyebilir. Armağanı asıl meseleyi görmek, gölgesi her şeyi denetimde tutmaya çalışmak olabilir. Kendine bile söylemekten çekindiğin hangi istek var?',
        'Bir güç çekişmesi birkaç gün seni içine alabilir; geri adım atmak zor gelebilir. Armağanı sınırını net çizmek, gölgesi karşındakini köşeye sıkıştırmak olabilir. Bu tartışmada asıl korumak istediğin şey ne?',
        'Değiştirmek istediğin bir alışkanlığa birkaç gün sakince eğilebilirsin; kararlılığın sessizce artabilir. Armağanı sade bir güçlenme, gölgesi süreci kimseyle paylaşmamak olabilir. Hayatından neyi çıkarsan yerine ferahlık gelir?'
      ],
      ASC: [
        'Birkaç gün daha çok fark edilebilirsin; duruşun ve görünüşün dikkat çekebilir. Armağanı kendini rahatça ortaya koymak, gölgesi bütün bakışları üstünde sanmak olabilir. İnsanların seni ilk anda nasıl tanımasını istersin?',
        'Kendini göstermek istediğin biçim birkaç gün yanlış anlaşılabilir; yakınındakiler farklı bir beklentiyle gelebilir. Armağanı dışarıdan nasıl göründüğünü duymak, gölgesi her geri bildirimi saldırı saymak olabilir. Bugün hangi tepkini biraz bekletebilirsin?',
        'İnsanlar seni birkaç gün daha sıcak karşılayabilir; tanışmak ve kendini anlatmak kolaylaşabilir. Armağanı doğal bir güven, gölgesi ilginin hep süreceğini sanmak olabilir. Görüşmek isteyip ertelediğin kişi kim?'
      ],
      MC: [
        'İş hayatın birkaç gün öne çıkabilir; yaptığın şey üstlerin ya da çevren tarafından görülebilir. Armağanı emeğine sahip çıkmak, gölgesi yalnız takdir için çalışmak olabilir. Hangi işinle anılmak istiyorsun?',
        'İşte beklentiler birkaç gün seni sıkıştırabilir; ev ile iş arasında denge kurmak zorlaşabilir. Armağanı önceliğini seçmek, gölgesi her isteği tek başına karşılamaya çalışmak olabilir. Bu hafta neye açıkça hayır diyebilirsin?',
        'Birkaç gün mesleki bir adım kolayca ilerleyebilir; görünür olmak için uygun bir fırsat doğabilir. Armağanı sakin bir özgüven, gölgesi fırsatı hazırlık yetmez diye geçirmek olabilir. Kime bir çalışmanı göstermek istersin?'
      ],
      NorthNode: [
        'Gitmek istediğin yön birkaç gün daha belirgin olabilir; bir karşılaşma sana yolunu hatırlatabilir. Armağanı merakının peşine düşmek, gölgesi tek bir işarete fazla anlam yüklemek olabilir. Son günlerde seni en çok hangi konu çekti?',
        'Alışık olduğun yol ile yeni yön birkaç gün çatışabilir; neyi seçtiğini sorgulayabilirsin. Armağanı eski kalıbı fark etmek, gölgesi rahat olana hemen dönmek olabilir. Hangi alışkanlık seni olduğun yerde tutuyor?',
        'Yeni yönüne birkaç gün daha rahat adım atabilirsin; doğru kişilerle yol kesişmesi kolaylaşabilir. Armağanı yön duygusu, gölgesi adımı hep bir sonraki güne bırakmak olabilir. Bu hafta o yöne doğru ne yapabilirsin?'
      ],
      Fortune: [
        'İşler birkaç gün senden yana akabilir; bedenin ve koşulların daha uyumlu hissedilebilir. Armağanı uygun anı fark etmek, gölgesi her kolaylığı hak edilmiş saymak olabilir. Şu sıralar ne zorlamadan yolunda gidiyor?',
        'Birkaç gün küçük aksilikler üst üste gelebilir; rahatın biraz bozulabilir. Armağanı koşullarını yeniden düzenlemek, gölgesi tek bir aksaklıktan bütün günü silmek olabilir. Hangi düzenlemeyi yapsan günün kolaylaşır?',
        'Günlük işlerin birkaç gün kolayca yoluna girebilir; küçük bir şans sana alan açabilir. Armağanı rahatlığın tadını çıkarmak, gölgesi bu aralığı kullanmadan geçirmek olabilir. Hangi işi şimdi yapsan daha az yorulursun?'
      ],
      Spirit: [
        'Neyi amaçladığın birkaç gün daha açık görünebilir; irade göstermek kolay gelebilir. Armağanı kendi hedefini sahiplenmek, gölgesi başkasının alkışını amaç sanmak olabilir. Bugün seçtiğin şey kime ait bir istek?',
        'Hedefin birkaç gün uzaklaşmış gibi görünebilir; dikkatini başka talepler bölebilir. Armağanı neyin gerçekten önemli olduğunu ayıklamak, gölgesi vazgeçmeye erken karar vermek olabilir. Seni en çok ne oyalıyor?',
        'Hedefine doğru birkaç gün daha istekli yürüyebilirsin; küçük bir ilerleme seni yüreklendirebilir. Armağanı tutarlı bir irade, gölgesi tek başına yetmeye çalışmak olabilir. Bu hafta hangi adım hedefini görünür biçimde yaklaştırır?'
      ]
    },
    Mercury: {
      Sun: [
        'Kendinle ilgili bir konuyu birkaç gün konuşmak ya da yazmak isteyebilirsin. Armağanı ne istediğini söze dökmek, gölgesi her sohbeti kendi hikâyene getirmek olabilir. Kendini anlatırken hangi cümleyi sık kuruyorsun?',
        'Fikrin birkaç gün sorgulanabilir; bir yorum güvenine dokunabilir. Armağanı düşünceni sağlamlaştırmak, gölgesi her itirazı kişisel almak olabilir. Hangi soruya henüz hazır bir cevabın yok?',
        'Söyleyeceklerin birkaç gün yerini kolay bulabilir; görüşme ve başvuru işleri sana güven verebilir. Armağanı kendini açıkça anlatmak, gölgesi sözün yeterli olacağını sanmak olabilir. Hangi görüşmeyi bu hafta isteyebilirsin?'
      ],
      Moon: [
        'Hislerin birkaç gün söze gelmek isteyebilir; eski bir anı ya da konuşma aklına takılabilir. Armağanı duyguna ad vermek, gölgesi hissetmek yerine yalnız açıklamak olabilir. Şu an içinde dolaşan duyguyu tek kelimeyle nasıl söylersin?',
        'Aklın bir şey derken için başka bir şey söyleyebilir; küçük bir mesaj gereğinden fazla dokunabilir. Armağanı tepki vermeden beklemek, gölgesi satır aralarında kötü niyet aramak olabilir. Hangi mesajı yarın yeniden okumak istersin?',
        'Duygunu anlatmak birkaç gün daha kolay olabilir; evde yarım kalan bir konuşma tamamlanabilir. Armağanı anlaşılma rahatlığı, gölgesi derin konuyu hafif sohbetle geçiştirmek olabilir. Kiminle konuşunca için hafifliyor?'
      ],
      Mercury: [
        'Kafan birkaç gün hızlı ve dolu çalışabilir; yeni notlar, fikirler ve planlar birikebilir. Armağanı taze bir zihin, gölgesi hepsine birden başlamak olabilir. Aklındaki fikirlerden hangisi bir sayfayı hak ediyor?',
        'Düşüncelerin birkaç gün dağılabilir; tarihler, ekler ve ayrıntılar kaçabilir. Armağanı yavaşlayıp kontrol etmek, gölgesi yorgun zihinle karar vermek olabilir. Hangi işi bir listeye döksen rahatlarsın?',
        'Birkaç gün anlamak ve anlatmak kolaylaşabilir; öğrenme ve yazı işleri akıcı ilerleyebilir. Armağanı toparlanmış bir zihin, gölgesi yüzeyde kalmakla yetinmek olabilir. Ertelediğin hangi metni şimdi bitirebilirsin?'
      ],
      Venus: [
        'Sevdiğin şeyleri ve insanları birkaç gün konuşmak isteyebilirsin; tatlı bir söz kolay çıkabilir. Armağanı sevgiyi dile getirmek, gölgesi güzel sözle yetinmek olabilir. Kime uzun süredir bir teşekkür borçlusun?',
        'Bir sözün ilişkide birkaç gün yanlış yere gidebilir; para ya da plan konuşması gerilim taşıyabilir. Armağanı beklentini açıkça söylemek, gölgesi ima ederek anlaşılmayı beklemek olabilir. Hangi konuyu yüz yüze konuşmak daha iyi olur?',
        'Birkaç gün uzlaşmak daha kolay olabilir; nazik bir mesaj bir ilişkiyi yumuşatabilir. Armağanı ince bir anlatım, gölgesi tatsız gerçeği hep atlamak olabilir. Barışmak istediğin biriyle ilk cümlen ne olurdu?'
      ],
      Mars: [
        'Sözün birkaç gün keskinleşebilir; fikrini hemen ve güçlü biçimde söylemek isteyebilirsin. Armağanı lafı dolandırmamak, gölgesi tartışmayı gereksiz yere büyütmek olabilir. Hangi konuda artık net bir karar bekliyorsun?',
        'Tartışmalar birkaç gün çabuk alevlenebilir; aceleyle yazılan bir yanıt hevesini de kırabilir. Armağanı göndermeden önce durmak, gölgesi iğneli sözle haklı çıkmaya çalışmak olabilir. Öfkeliyken yazdığın neyi sonra değiştirirdin?',
        'Düşündüğünü eyleme çevirmek birkaç gün kolaylaşabilir; pazarlık ve ikna işleri canlı ilerleyebilir. Armağanı açık ve cesur konuşmak, gölgesi karşındakine söz payı bırakmamak olabilir. Hangi talebini bu hafta dile getirebilirsin?'
      ],
      Jupiter: [
        'Büyük fikirler birkaç gün aklını meşgul edebilir; eğitim, yolculuk ya da yayın planı canlanabilir. Armağanı geniş düşünmek, gölgesi ayrıntıları küçümsemek olabilir. Hangi planın ilk somut adımı hâlâ yazılmadı?',
        'Birkaç gün söz ile gerçek arasındaki mesafe açılabilir; abartılı bir haber ya da teklif kafanı çelebilir. Armağanı kaynağı sorgulamak, gölgesi duymak istediğine inanmak olabilir. Hangi bilgiyi ikinci bir yerden doğrulaman gerekiyor?',
        'Öğrenmek ve anlatmak birkaç gün keyifli gelebilir; umut veren bir haber alabilirsin. Armağanı iyimser ama anlaşılır bir dil, gölgesi planı konuşmakla yapılmış saymak olabilir. Öğrendiğin neyi biriyle paylaşmak istersin?'
      ],
      Saturn: [
        'Ciddi bir konu birkaç gün gündemine girebilir; sözleşme, takvim ya da sorumluluk konuşulabilir. Armağanı sağlam düşünmek, gölgesi en kötü olasılığa takılmak olabilir. Hangi sözü yazıya dökmek seni rahatlatır?',
        'İşler birkaç gün üstüne yığılabilir; bir ret ya da gecikme zihnini ağırlaştırabilir. Armağanı eksikleri tek tek kapatmak, gölgesi kendi aklından şüphe etmek olabilir. Bugün yalnız hangi tek işi bitirmen yeter?',
        'Odaklanmak birkaç gün daha kolay olabilir; zor bir metin, hesap ya da plan düzene girebilir. Armağanı sabırlı bir dikkat, gölgesi kusursuz olana kadar bekletmek olabilir. Hangi karmaşık dosyayı şimdi sadeleştirebilirsin?'
      ],
      Uranus: [
        'Aklına birkaç gün ani fikirler gelebilir; beklenmedik bir haber yönünü değiştirebilir. Armağanı özgün bir çözüm, gölgesi her yeni fikri hemen duyurmak olabilir. Aniden gelen hangi fikri bir gece bekletmek istersin?',
        'Haberler ve planlar birkaç gün sık değişebilir; sabrın zorlanabilir, sözün beklenenden sert çıkabilir. Armağanı yedek bir plan kurmak, gölgesi her şeyi bir anda iptal etmek olabilir. Hangi planda esnek kalmak sana yarar?',
        'Yeni bir yöntem ya da araç birkaç gün işini kolaylaştırabilir. Armağanı meraklı bir zihin, gölgesi denemeyi yarıda bırakıp başkasına geçmek olabilir. Her gün yaptığın hangi işin daha kısa bir yolu olabilir?'
      ],
      Neptune: [
        'Düşüncelerin birkaç gün imgelerle dolabilir; yazmak ve hayal kurmak kolay, hesap tutmak zor gelebilir. Armağanı şiirsel bir sezgi, gölgesi duyduğunu yanlış hatırlamak olabilir. Aklından geçen hangi görüntü sana bir şey anlatıyor?',
        'Birkaç gün söylenen ile anlaşılan ayrışabilir; belge, saat ve adres gibi ayrıntılar karışabilir. Armağanı soru sormaktan çekinmemek, gölgesi boşlukları tahminle doldurmak olabilir. Hangi konuda anladığını karşındakine tekrar etmelisin?',
        'Sezdiğini anlatmak birkaç gün daha kolay olabilir; yaratıcı bir metin kendiliğinden akabilir. Armağanı yumuşak ve etkili bir dil, gölgesi gerçeği süsleyip bulandırmak olabilir. Hangi duyguyu bir hikâyeyle daha iyi anlatırsın?'
      ],
      Pluto: [
        'Birkaç gün bir sorunun dibine inmek isteyebilirsin; gizli kalan bir bilgi dikkatini çekebilir. Armağanı keskin bir kavrayış, gölgesi aynı düşünceyi durmadan çevirmek olabilir. Hangi sorunun cevabını gerçekten bilmek istiyorsun?',
        'Bir konuşma birkaç gün güç mücadelesine dönebilir; aklın bir ihtimale kilitlenebilir. Armağanı söylenmeyeni fark etmek, gölgesi ısrarla itiraf beklemek olabilir. Hangi konuyu bir süre bırakman sana iyi gelir?',
        'Zor bir konuyu birkaç gün sakince ve derinlemesine konuşabilirsin. Armağanı ikna gücü taşıyan bir dürüstlük, gölgesi öğrendiğini koz olarak saklamak olabilir. Kiminle yarım kalan ciddi bir konuşman var?'
      ],
      ASC: [
        'Birkaç gün daha konuşkan ve meraklı görünebilirsin; insanlar sana soru getirebilir. Armağanı kendini sözle tanıtmak, gölgesi durmadan açıklama yapmak olabilir. Tanıştığın birinin senden aklında ne kalsın istersin?',
        'Sözlerin birkaç gün niyetinden farklı duyulabilir; yazılı mesajlar soğuk algılanabilir. Armağanı karşındakine ne anladığını sormak, gölgesi yanlış anlaşılınca susup küsmek olabilir. Hangi mesajı sesli konuşmayla değiştirebilirsin?',
        'Kendini anlatmak birkaç gün kolay gelebilir; görüşmelerde iyi bir izlenim bırakabilirsin. Armağanı rahat bir iletişim, gölgesi hoş sohbetle asıl konuyu unutmak olabilir. Tanışmak istediğin kime ilk mesajı yazabilirsin?'
      ],
      MC: [
        'İşte yazışmalar ve toplantılar birkaç gün öne çıkabilir; fikrin sorulabilir. Armağanı mesleki sözünü duyurmak, gölgesi hazırlıksız iddialı konuşmak olabilir. Toplantıda tek bir şey söyleyecek olsan ne derdin?',
        'İşte bir yanlış anlama ya da takvim çakışması birkaç gün seni yorabilir. Armağanı kimin neyi üstlendiğini yazmak, gölgesi hatayı sessizce tek başına kapatmaya çalışmak olabilir. Hangi işi yeniden teyit etmen gerekiyor?',
        'İşle ilgili bir teklif ya da sunum birkaç gün rahatça ilerleyebilir. Armağanı derli toplu bir anlatım, gölgesi sonucu takip etmeyi unutmak olabilir. Cevap bekleyen hangi işi bir kez daha hatırlatabilirsin?'
      ],
      NorthNode: [
        'Gideceğin yöne dair bir söz ya da bilgi birkaç gün dikkatini çekebilir. Armağanı doğru soruyu sormak, gölgesi tek bir öneriyi yol haritası saymak olabilir. Son duyduğun hangi cümle aklından çıkmıyor?',
        'Birkaç gün öğütler birbirini tutmayabilir; yönünü yeniden sorgulayabilirsin. Armağanı kendi sesini ayırt etmek, gölgesi herkese sorup hiç karar vermemek olabilir. Bu konuda en çok kimin sözü seni karıştırıyor?',
        'Yönünü netleştiren bir konuşma birkaç gün kolayca gerçekleşebilir. Armağanı yol gösteren bir bağlantı, gölgesi not alıp bir kenara bırakmak olabilir. Deneyimini sormak istediğin kişi kim?'
      ],
      Fortune: [
        'Doğru zamanda gelen bir haber ya da mesaj birkaç gün sana alan açabilir. Armağanı fırsatı duyduğunda yanıtlamak, gölgesi her küçük habere fazla umut bağlamak olabilir. Yanıtsız bıraktığın hangi mesaj var?',
        'Ufak iletişim aksaklıkları birkaç gün rahatını bozabilir; bir yanıt gecikebilir. Armağanı sabırla yeniden sormak, gölgesi sessizliği olumsuz cevap saymak olabilir. Beklerken hangi işi ilerletebilirsin?',
        'Konuşarak ya da yazarak işlerin birkaç gün kolayca açılabilir. Armağanı yerinde bir soru, gölgesi kolay gelen yanıtla yetinmek olabilir. Küçük bir ricayla hangi kapıyı yoklayabilirsin?'
      ],
      Spirit: [
        'Hedefini birkaç gün daha çok düşünebilirsin; planı yeniden yazmak isteyebilirsin. Armağanı amacını açık cümleye dökmek, gölgesi plan yapmayı ilerlemek sanmak olabilir. Hedefini bir cümleyle nasıl anlatırsın?',
        'Hedefin birkaç gün bulanıklaşabilir; çok seçenek kararını geciktirebilir. Armağanı gereksiz bilgiyi elemek, gölgesi sürekli yön değiştirmek olabilir. Hangi seçeneği bugün listeden çıkarabilirsin?',
        'Planın birkaç gün netleşebilir; bir konuşma sonraki adımı gösterebilir. Armağanı düşünce ile isteğin buluşması, gölgesi adımı bir türlü takvime koymamak olabilir. Bir sonraki adımın tarihi ne?'
      ]
    },
    Venus: {
      Sun: [
        'Birkaç gün kendini daha hoş ve sevilebilir hissedebilirsin; görünüşüne ve keyfine zaman ayırmak isteyebilirsin. Armağanı kendinle barışık olmak, gölgesi yalnız beğenildiğinde iyi hissetmek olabilir. Kendin için en son ne yaptın?',
        'Beğenilme isteği ile kendi tavrın birkaç gün çatışabilir; bir ilgisizlik güvenine dokunabilir. Armağanı değerini onaydan ayırmak, gölgesi gönül almak için kendinden fazla ödün vermek olabilir. Kimin fikri sana olması gerekenden ağır geliyor?',
        'İlişkiler birkaç gün sana güç verebilir; içten bir iltifat güvenini toparlayabilir. Armağanı sıcaklığı rahatça kabul etmek, gölgesi hep aynı yakın çevreyle yetinmek olabilir. Aldığın hangi güzel sözü sık sık küçümsüyorsun?'
      ],
      Moon: [
        'Sevgi ve rahatlık ihtiyacın birkaç gün yüzeye çıkabilir; evde güzel bir şeyler yapmak isteyebilirsin. Armağanı yumuşak bir yakınlık, gölgesi boşluğu alışverişle ya da tatlıyla doldurmak olabilir. Seni evinde gibi hissettiren ne?',
        'Duygusal beklentin birkaç gün karşılık bulmayabilir; küçük bir ihmal seni karıştırabilir. Armağanı neye ihtiyacın olduğunu söylemek, gölgesi anlaşılmayı sessizce beklemek olabilir. Hangi ihtiyacını açıkça istemekte zorlanıyorsun?',
        'Birkaç gün için yatışabilir; sevdiklerinle sade bir vakit iyi gelebilir. Armağanı içten bir huzur, gölgesi rahat bozulmasın diye her şeye uymak olabilir. Bu hafta kiminle acele etmeden oturmak istersin?'
      ],
      Mercury: [
        'Aklın birkaç gün güzel şeylerle ve ilişkilerle meşgul olabilir; birine yazmak isteyebilirsin. Armağanı zarif bir anlatım, gölgesi konuşmayı hep hoş tarafta tutmak olabilir. Yazmayı düşündüğün o kişiye ne söylemek istiyorsun?',
        'Kafan birkaç gün keyif ile görev arasında dağılabilir; bir ilişki konusu işine karışabilir. Armağanı gönül meselesini ayrı bir saate almak, gölgesi tatsız kararı süsleyerek ertelemek olabilir. Dikkatini en çok hangi mesaj bölüyor?',
        'Fikirlerini birkaç gün daha yumuşak ve ikna edici anlatabilirsin. Armağanı uzlaştıran bir dil, gölgesi kimseyi kırmamak için görüşünü yumuşatmak olabilir. Hangi zor ricayı şimdi nazikçe iletebilirsin?'
      ],
      Venus: [
        'Sevdiğin şeyler birkaç gün daha parlak görünebilir; ilişkilerin ısınabilir. Armağanı zevkini ve değerini yeniden tanımak, gölgesi harcamada ölçüyü kaçırmak olabilir. Bu yıl ilişkilerinden en çok ne istiyorsun?',
        'Yakın bir ilişkide birkaç gün gerginlik hissedilebilir; verdiğin ile aldığın dengesiz görünebilir. Armağanı karşılıklılığı konuşmak, gölgesi soğuk durarak ceza vermek olabilir. Hangi ilişkide hep sen toparlıyorsun?',
        'İlişkiler birkaç gün yoluna girebilir; davet, buluşma ve küçük sürprizler keyif verebilir. Armağanı kolay bir uyum, gölgesi derin konuyu hoşluğa feda etmek olabilir. Aranı tazelemek istediğin kim?'
      ],
      Mars: [
        'Çekim ve istek birkaç gün artabilir; beğendiğin şeye doğru adım atmak isteyebilirsin. Armağanı sıcak bir cesaret, gölgesi hemen karşılık beklemek olabilir. Neyi istediğini göstermekten seni ne alıkoyuyor?',
        'İstek ile nezaket birkaç gün çekişebilir; kıskançlık ya da sabırsızlık hevesini kırabilir. Armağanı ne istediğini dürüstçe söylemek, gölgesi küçük bir şeyi kavgaya çevirmek olabilir. Seni en çabuk hangi davranış kızdırıyor?',
        'Hevesin birkaç gün tatlı bir yöne akabilir; ortak bir iş ya da buluşma seni canlandırabilir. Armağanı istek ile inceliğin birleşmesi, gölgesi yalnız eğlenceli olanı seçmek olabilir. Kiminle yeni bir şey başlatmak istersin?'
      ],
      Jupiter: [
        'Keyif ve cömertlik birkaç gün büyüyebilir; kutlamak ve paylaşmak isteyebilirsin. Armağanı geniş bir gönül, gölgesi fazla harcamak ya da fazla söz vermek olabilir. Neye gerçekten şükretmek istiyorsun?',
        'Hoşuna giden şeylerde birkaç gün ölçü kaçabilir; umutlu bir teklif gerçeğinden büyük görünebilir. Armağanı sınırını fark etmek, gölgesi sonra düşünürüm diyerek yüklenmek olabilir. Hangi harcamayı bir gün bekletebilirsin?',
        'İyi niyet birkaç gün karşılık bulabilir; destek veren insanlar yakınında olabilir. Armağanı umudu paylaşmak, gölgesi rahatlığa yaslanıp emeği bırakmak olabilir. Sana inanan kişiye hangi haberi vermek istersin?'
      ],
      Saturn: [
        'Bir ilişki ya da harcama konusu birkaç gün ciddiyet isteyebilir; sorumluluk daha görünür olabilir. Armağanı kalıcı olanı seçmek, gölgesi sevgiyi görev gibi tartmak olabilir. Hangi bağ için düzenli emek vermeye hazırsın?',
        'Yük birkaç gün keyfinin önüne geçebilir; mesafe ya da soğukluk hissedebilirsin. Armağanı ihtiyacını sade biçimde istemek, gölgesi sevilmediğine hemen karar vermek olabilir. Yalnız hissettiğinde ilk neyi yapıyorsun?',
        'Söz verdiğin şeyleri birkaç gün daha rahat yürütebilirsin; sakin bir bağlılık güven verebilir. Armağanı sade ve sadık bir ilgi, gölgesi her şeyi ölçülü tutup coşkuyu unutmak olabilir. Uzun süredir yanında olan kime zaman ayırabilirsin?'
      ],
      Uranus: [
        'Birkaç gün alışılmadık bir kişiye ya da zevke çekilebilirsin; yenilik isteği artabilir. Armağanı taze bir heyecan, gölgesi anlık hevesle söz vermek olabilir. İlişkilerinde hangi alışkanlık artık tazelenmek istiyor?',
        'Yakınlık ile özgürlük isteği birkaç gün çatışabilir; planlar aniden değişebilir. Armağanı ne kadar alana ihtiyacın olduğunu söylemek, gölgesi haber vermeden uzaklaşmak olabilir. Hangi ilişkide daralmış hissediyorsun?',
        'Beklenmedik bir buluşma ya da güzel bir değişiklik birkaç gün sana yeni bir kapı açabilir. Armağanı rahatça yenilenmek, gölgesi eskiyi küçümsemek olabilir. Denemekten keyif alacağın yeni bir şey ne?'
      ],
      Neptune: [
        'Romantik ve yumuşak bir hava birkaç gün ağır basabilir; birini olduğundan güzel görebilirsin. Armağanı şefkat ve estetik ilham, gölgesi hayale âşık olmak olabilir. Karşındakinin hangi yanını görmemeyi seçiyorsun?',
        'Birkaç gün beklenti ile gerçek ayrışabilir; para ya da gönül işinde bulanıklık yaşanabilir. Armağanı açık söz istemek, gölgesi hayal kırıklığını önlemek için soru sormamak olabilir. Hangi vaadi netleştirmen gerekiyor?',
        'Sanat, müzik ve sessiz yakınlık birkaç gün sana ilham verebilir. Armağanı ince bir sezgi, gölgesi gündelik işleri unutacak kadar dalmak olabilir. Seni en son hangi güzellik duygulandırdı?'
      ],
      Pluto: [
        'Duyguların bir ilişkide birkaç gün derinleşebilir; yüzeysel olan seni doyurmayabilir. Armağanı sahici bir bağlılık, gölgesi sahiplenme isteği olabilir. Kimi kaybetmekten korktuğunu kendine söyleyebiliyor musun?',
        'Kıskançlık ya da denetim isteği birkaç gün bastırması zor hâle gelebilir. Armağanı korkunun altındaki ihtiyacı görmek, gölgesi karşındakini sınamaya kalkmak olabilir. Güven duyman için gerçekten neye ihtiyacın var?',
        'Birkaç gün bir ilişkide sessiz ama derin bir yakınlaşma olabilir. Armağanı saklamadan konuşabilmek, gölgesi yoğunluğu her gün aynı ölçüde beklemek olabilir. Kiminle daha dürüst olmaya hazırsın?'
      ],
      ASC: [
        'Birkaç gün daha çekici ve rahat görünebilirsin; insanlar sana yaklaşmak isteyebilir. Armağanı kendine özen göstermek, gölgesi herkesi memnun etmeye çalışmak olabilir. Kendini en çok hangi hâlinle beğeniyorsun?',
        'Verdiğin izlenim birkaç gün isteğinle uyuşmayabilir; nezaketin mesafe sanılabilir. Armağanı olduğun gibi görünmek, gölgesi beğenilmek için rol yapmak olabilir. Kimin yanında kendini süslemek zorunda hissediyorsun?',
        'Sıcak tavrın birkaç gün iyi karşılanabilir; tanışmalar kolay ilerleyebilir. Armağanı doğal bir zarafet, gölgesi ilgiyi hafife almak olabilir. Bu hafta hangi buluşmaya evet diyebilirsin?'
      ],
      MC: [
        'İşte birkaç gün daha sıcak karşılanabilirsin; söylediğin şey daha kolay kabul görebilir. Armağanı iyi niyet toplamak, gölgesi hoş görünmek için asıl isteğini ertelemek olabilir. Bu hafta işte hangi ricayı rahatça dile getirebilirsin?',
        'İşte ilişkiler birkaç gün seni yorabilir; beğenilme beklentisi ile işin gereği çatışabilir. Armağanı nazik ama net kalmak, gölgesi gerginlik çıkmasın diye yükü üstlenmek olabilir. Hangi işi yalnız hatır için yapıyorsun?',
        'İşte uyum birkaç gün artabilir; bir takdir ya da yararlı bir tanışıklık seni rahatlatabilir. Armağanı bağlar kurmak, gölgesi hoş havayla yetinip teklif sunmamak olabilir. Kiminle bir kahve içmek işine iyi gelir?'
      ],
      NorthNode: [
        'Yolunla ilgili biri birkaç gün hayatında belirginleşebilir; bir ortaklık fikri doğabilir. Armağanı seni büyüten bir ilişki, gölgesi her hoş tanışmayı yön işareti saymak olabilir. Kimin yanında olmak seni ileri çekiyor?',
        'Alıştığın ilişki biçimi ile gitmek istediğin yön birkaç gün çatışabilir. Armağanı neyi sürdürmek istemediğini görmek, gölgesi rahatlık için yolundan vazgeçmek olabilir. Hangi bağ seni geriye çekiyor?',
        'Destek veren bir ilişki birkaç gün yönünü netleştirebilir. Armağanı birlikte yürümek, gölgesi kararı bütünüyle karşındakine bırakmak olabilir. Hedefini kime anlatırsan sana yol açılır?'
      ],
      Fortune: [
        'Keyif ve küçük armağanlar birkaç gün artabilir; hoş bir fırsat önüne gelebilir. Armağanı almayı bilmek, gölgesi bolluk duygusuyla savurmak olabilir. Sana iyi gelen hangi şeyi çoğu zaman erteliyorsun?',
        'Rahatın birkaç gün biraz zayıflayabilir; beklenen bir keyif ertelenebilir. Armağanı sade olanla yetinmeyi denemek, gölgesi hevesi harcamayla telafi etmek olabilir. Para harcamadan seni ne neşelendirir?',
        'Küçük işler birkaç gün tatlılıkla çözülebilir; insanlar yardıma istekli olabilir. Armağanı kolaylığı paylaşmak, gölgesi hep başkasının inceliğine yaslanmak olabilir. Aldığın bir iyiliği kime aktarabilirsin?'
      ],
      Spirit: [
        'Sevdiğin şey ile amacın birkaç gün aynı noktada belirginleşebilir. Armağanı işine zevk katmak, gölgesi yalnız hoşa giden hedefi seçmek olabilir. Yaparken zamanı unuttuğun şey hedefinde yer alıyor mu?',
        'Keyif ile hedef birkaç gün ayrışabilir; dikkat dağıtan hoşluklar amacını uzaklaştırabilir. Armağanı neyi neden istediğini hatırlamak, gölgesi kendine hiç mola tanımamak olabilir. Bugün hangi cazip şeyi sonraya bırakabilirsin?',
        'Hedefin birkaç gün daha çekici görünebilir; destek ve takdir isteğini netleştirebilir. Armağanı sevdiğin yoldan ilerlemek, gölgesi beğeni gelmeyince yavaşlamak olabilir. Seni bu yolda en çok kim yüreklendiriyor?'
      ]
    },
    Mars: {
      Sun: [
        'Birkaç gün kendini göstermek ve bir işi öne sürmek isteyebilirsin; için kıpır kıpır olabilir. Armağanı cesur bir başlangıç, gölgesi her şeyi yarışa çevirmek olabilir. Bu gücü en çok hangi işte kullanmak istiyorsun?',
        'Özgüvenin birkaç gün sınanabilir; biri sana meydan okuyormuş gibi hissedebilirsin. Armağanı gerçekten savunmaya değeni seçmek, gölgesi gururla gereksiz kavgaya girmek olabilir. Hangi söz seni hemen savunmaya geçiriyor?',
        'Kararlılığın birkaç gün toparlanabilir; uzayan bir işi bitirecek gücü bulabilirsin. Armağanı kendine güvenle hareket etmek, gölgesi dinlenmeyi unutmak olabilir. Bitirince sana en çok ferahlık verecek iş hangisi?'
      ],
      Moon: [
        'Duyguların birkaç gün hızlı ve güçlü yüzeye çıkabilir; evde bir şeyleri değiştirmek isteyebilirsin. Armağanı hissini saklamadan davranmak, gölgesi yakınına parlamak olabilir. Öfkenin altında çoğu zaman hangi duygu duruyor?',
        'Birkaç gün sinirlerin gergin olabilir; küçük bir söz seni beklediğinden çok karıştırabilir. Armağanı sınırını sakin saatte konuşmak, gölgesi biriken kızgınlığı evdekine boşaltmak olabilir. Gerildiğinde seni ne yatıştırıyor?',
        'İsteğin ile ihtiyacın birkaç gün aynı yöne akabilir; evle ilgili bir iş kolayca yapılabilir. Armağanı sevdiklerin için harekete geçmek, gölgesi yardımı sorulmadan üstlenmek olabilir. Evde uzun süredir bekleyen hangi iş var?'
      ],
      Mercury: [
        'Kafan birkaç gün hızlanabilir; kararları çabuk vermek ve sözünü esirgememek isteyebilirsin. Armağanı keskin bir odak, gölgesi karşındakinin sözünü kesmek olabilir. Hızlı karar vermen gerçekten gereken konu hangisi?',
        'Zihnin birkaç gün gergin ve dağınık olabilir; yazışmalar tartışmaya dönebilir. Armağanı yanıtı bir saat bekletmek, gölgesi kazanmak için sivri cümle kurmak olabilir. Hangi tartışma gerçekten süreni hak ediyor?',
        'Düşünmek ile yapmak arasındaki yol birkaç gün kısalabilir; zor bir konuşmayı toparlayabilirsin. Armağanı net ve işe dönük konuşmak, gölgesi herkesin aynı hızda olmasını beklemek olabilir. Masaya koymak istediğin öneri ne?'
      ],
      Venus: [
        'Birkaç gün çekim ve tutku artabilir; beğendiğin kişi ya da şey için adım atmak isteyebilirsin. Armağanı canlı bir yakınlık, gölgesi sabırsızca bastırmak olabilir. İstediğini sorarken karşılığında hayır duymaya hazır mısın?',
        'İlişkilerde birkaç gün sürtüşme çıkabilir; küçük bir ihmal sert bir tepkiye dönebilir. Armağanı saklanan isteği konuşmak, gölgesi kıskançlıkla iğnelemek olabilir. Bu gerginliğin altında hangi beklenti yatıyor?',
        'Yakınlık birkaç gün hareketlenebilir; ortak bir etkinlik ilişkiyi canlandırabilir. Armağanı sevgiyi eylemle göstermek, gölgesi yalnız heyecanın peşinden gitmek olabilir. Sevdiğin biri için ne yapabilirsin?'
      ],
      Mars: [
        'Gücün ve isteğin birkaç gün artabilir; yeni bir dönem başlatmak isteyebilirsin. Armağanı taze bir girişim, gölgesi hazırlıksız atılmak olabilir. Önümüzdeki iki yıl için hangi işe kalkışmak istiyorsun?',
        'Sabrın birkaç gün incelebilir; engel ya da rakip gibi görünen şeyler seni kızdırabilir. Armağanı gücü tek hedefe toplamak, gölgesi birkaç cephede birden kavga etmek olabilir. Hangi kavgadan çekilmek sana güç kazandırır?',
        'Hevesin birkaç gün düzenli biçimde canlanabilir; bedensel ve yoğun işler kolay ilerleyebilir. Armağanı ritmini bulmak, gölgesi yapabildiğin için fazlasını yüklenmek olabilir. Hangi alışkanlığa şimdi başlarsan sürer?'
      ],
      Jupiter: [
        'Büyük bir adım atma isteği birkaç gün kabarabilir; cesaretin ve umudun birlikte yükselebilir. Armağanı fırsata zamanında davranmak, gölgesi riski küçük görmek olabilir. Bu adım tutmazsa kaybın ne olur?',
        'Birkaç gün iddia ve harcama büyüyebilir; haklılık duygusu seni abartıya götürebilir. Armağanı ölçüyü baştan koymak, gölgesi meydan okumak için yüklenmek olabilir. Kime neyi kanıtlamaya çalışıyorsun?',
        'Girişimlerin birkaç gün destek bulabilir; istediğin şeyi savunmak kolaylaşabilir. Armağanı cesaret ile iyimserliğin birleşmesi, gölgesi rüzgâr var diye plansız ilerlemek olabilir. Hangi başvuruyu şimdi yapabilirsin?'
      ],
      Saturn: [
        'Üstündeki görev birkaç gün artabilir; hız yapmak isterken frene basılmış gibi hissedebilirsin. Armağanı disiplinli bir güç, gölgesi sinirle zorlayıp yorulmak olabilir. Ağır ama gerekli hangi işi parçalara bölebilirsin?',
        'Engeller birkaç gün seni zorlayabilir; bir kural ya da yetkili sabrını sınayabilir. Armağanı stratejiyle beklemek, gölgesi kapıyı zorlayıp ilişkiyi yıpratmak olabilir. Şu an değiştiremeyeceğin şey ne?',
        'Sabır ile gücün birkaç gün birlikte çalışabilir; uzun bir iş yerine oturabilir. Armağanı dayanıklı bir emek, gölgesi yalnız görevle yaşamak olabilir. Yarım kalan hangi yapıyı tamamlayabilirsin?'
      ],
      Uranus: [
        'Ani bir hareket isteği birkaç gün yükselebilir; seni sıkan şeyi hemen bırakmak isteyebilirsin. Armağanı cesur bir yenilik, gölgesi düşünmeden kopmak olabilir. Bu isteğin arkasında uzun süredir biriken ne var?',
        'Birkaç gün sabırsızlık sert olabilir; beklenmedik bir engel ani tepki doğurabilir. Armağanı yavaşlayıp çevreni gözlemek, gölgesi aceleyle kırıcı bir söz savurmak olabilir. Dikkatin dağıldığında kendini nasıl yavaşlatıyorsun?',
        'Yeni bir yol denemek birkaç gün heyecan verebilir; tıkanan bir iş farklı yöntemle açılabilir. Armağanı çevik bir girişim, gölgesi çalışan düzeni de değiştirmek olabilir. Hangi işte farklı bir yol deneyebilirsin?'
      ],
      Neptune: [
        'Bir hayalin peşinden gitme isteği birkaç gün ağır basabilir; gücün dalgalı olabilir. Armağanı inandığın şey için emek vermek, gölgesi hedefi belirsiz bir çabayla yorulmak olabilir. Bu çabanın kime iyi gelmesini istiyorsun?',
        'Birkaç gün hevesin sebepsizce sönebilir; net olmayan bir durum seni dolaylı davranışa itebilir. Armağanı dinlenmeye izin vermek, gölgesi kızgınlığı kaçarak ya da gizleyerek yaşamak olabilir. Yapmak istemediğin neyi açıkça söylemiyorsun?',
        'Sezgin birkaç gün hareketine yön verebilir; yaratıcı bir iş akıcı ilerleyebilir. Armağanı yumuşak ama kararlı çaba, gölgesi ölçülebilir bir adım atmamak olabilir. Hayalindeki işi bugün yirmi dakika deneyebilir misin?'
      ],
      Pluto: [
        'İraden birkaç gün çok yoğunlaşabilir; bir hedefe kilitlenip bırakmak istemeyebilirsin. Armağanı büyük bir dayanıklılık, gölgesi istediğini zorla almaya çalışmak olabilir. Bu hedef uğruna neyi feda etmeyeceksin?',
        'Güç çekişmesi birkaç gün bastırılması zor bir öfke doğurabilir. Armağanı geri çekilip asıl yarayı görmek, gölgesi son sözü söylemek için köprü yakmak olabilir. Bu kavgada kazanırsan elinde ne kalır?',
        'Zor bir işi birkaç gün sakin bir kararlılıkla yürütebilirsin. Armağanı kökten temizlik yapacak güç, gölgesi herkesten aynı yoğunluğu beklemek olabilir. Hangi eski yükü şimdi sonlandırabilirsin?'
      ],
      ASC: [
        'Birkaç gün daha atak ve dikkat çekici görünebilirsin; hareket etmek isteği artabilir. Armağanı kendin için öne çıkmak, gölgesi sert ve aceleci bir izlenim bırakmak olabilir. İnsanlar hızına yetişebiliyor mu?',
        'Tavrın birkaç gün olduğundan sert algılanabilir; küçük karşılaşmalar sürtüşmeye dönebilir. Armağanı tepkinden önce nefes almak, gölgesi herkesi karşında sanmak olabilir. Bedenin gerildiğini ilk nerede fark ediyorsun?',
        'Girişken tavrın birkaç gün iyi karşılanabilir; ilk adımı atman beklenebilir. Armağanı canlı bir cesaret, gölgesi başkasına sıra bırakmamak olabilir. Hangi ortamda söze ilk sen başlayabilirsin?'
      ],
      MC: [
        'İşte birkaç gün hız ve görünürlük artabilir; bir girişimi öne sürmek isteyebilirsin. Armağanı sorumluluk almaya cesaret, gölgesi acele edip ekibi geride bırakmak olabilir. Hangi işe gönüllü olmak istiyorsun?',
        'İşte bir çekişme birkaç gün seni yorabilir; yetkiyle sürtüşme çıkabilir. Armağanı talebini ölçülü ve belgeli anlatmak, gölgesi öfkeyle ani karar vermek olabilir. Bugün göndermemen gereken bir mesaj var mı?',
        'Mesleki bir adım birkaç gün kolayca ilerleyebilir; ağırdan giden iş canlanıp rahatlayabilir. Armağanı kararlı hareket, gölgesi başarıyı tek başına üstlenmek olabilir. Bu hafta işte hangi sonucu görmek istersin?'
      ],
      NorthNode: [
        'Yeni yönüne atılma isteği birkaç gün belirginleşebilir; biri ya da bir olay seni harekete itebilir. Armağanı cesaretle başlamak, gölgesi baskıyla seçmek olabilir. Seni harekete geçiren istek mi, yetişme kaygısı mı?',
        'Yön seçimin birkaç gün tartışma konusu olabilir;karşı çıkanlar hevesini sınayabilir. Armağanı neden istediğini netleştirmek, gölgesi inatla yön seçmek olabilir. Hangi itiraz seni gerçekten düşündürüyor?',
        'Gitmek istediğin yöne birkaç gün daha kararlı adımlar atabilirsin; önün netleşebilir.Armağanı fırsatı beklemeden hazırlamak, gölgesi hızlı sonuç beklemek olabilir. İlk somut hamlen ne olabilir?'
      ],
      Fortune: [
        'Harekete geçtiğinde işler birkaç gün açılabilir; küçük bir girişim karşılık bulabilir. Armağanı uygun anda atılmak, gölgesi şansı zorlamak olabilir. Denemezsen neyi merak etmeye devam edeceksin?',
        'Aceleden doğan aksilikler birkaç gün rahatını azaltabilir. Armağanı işi bir tur daha kontrol etmek, gölgesi engeli görünce daha sert yüklenmek olabilir. Hangi işte yavaşlamak sana zaman kazandırır?',
        'Emeğin birkaç gün çabuk sonuç verebilir; fiziksel ya da pratik işler yüzüne gülebilir. Armağanı kolay anı değerlendirmek, gölgesi her işi aynı hızda beklemek olabilir. Bugün hangi işi bitirirsen keyfin yerine gelir?'
      ],
      Spirit: [
        'Hedefin için harekete geçme isteği birkaç gün belirginleşebilir. Armağanı ilk adımı geciktirmemek, gölgesi hepsini bir günde yapmaya çalışmak olabilir. Amacın için bugün neyi göze alabilirsin?',
        'Küçük engeller birkaç gün hedefini uzakta gösterebilir; hırsın çabuk yorulabilir. Armağanı hızını ayarlayıp sürdürmek, gölgesi kızıp bırakmak olabilir. Hedefinde kalman için en az hangi adım yeter?',
        'İraden birkaç gün canlanabilir; hedefine yaklaştıran işleri daha istekli yapabilirsin. Armağanı gücünü anlamlı bir yöne vermek, gölgesi başka her şeyi ihmal etmek olabilir. Bu hafta hedefine hangi saati ayıracaksın?'
      ]
    }
  };
  const PAIR_CONJ = {
    Pluto: {
      Sun: 'Kimliğin ve iraden tek bir yoğun noktada buluşabilir: kim olduğunu yeniden tanımlamak ağır ama sahici gelebilir. Armağanı kendi gücünü sahiplenmek, gölgesi her şeyi tek başına dönüştürmeye çalışmak olabilir.',
      Moon: 'Duygusal temelin tek bir yoğunlukta toplanabilir: güvende hissetmenin ne demek olduğunu baştan düşünüyor olabilirsin. Armağanı derin bir duygusal dürüstlük, gölgesi hislerini tamamen içine gömmek olabilir.',
      Mercury: 'Düşünce ve söz tek bir konuya kilitlenebilir: ne söylediğin ve nasıl ikna ettiğin ağırlık kazanabilir. Armağanı kökten bir kavrayış, gölgesi aynı fikri durmadan çevirip durmak olabilir.',
      Venus: 'Sevgi ve değer duygun tek bir noktada yoğunlaşabilir: neye gerçekten bağlandığını açıkça görebilirsin. Armağanı derin bir bağ, gölgesi sahiplenme ve kontrol isteği olabilir.',
      Mars: 'İrade ve eylem gücü tek bir hedefe toplanabilir: kararlılığın artabilir, öfken de daha yoğun hissedilebilir. Armağanı büyük bir dayanıklılık, gölgesi gücü zorlamak için kullanmak olabilir.',
      ASC: 'Dünyaya görünüşün ve hayata yaklaşma biçimin yeni bir şekle hazırlanabilir; başkalarının seni nasıl gördüğü de bu dönüşümle birlikte değişebilir. Armağanı yenilenmiş bir duruş, gölgesi eski maskeye sarılmak olabilir.',
      MC: 'Meslek yönün ve toplumdaki yerin tek bir dönüşüm noktasında toplanabilir: neyi temsil etmek istediğini daha net seçebilirsin. Armağanı gerçek bir yetki, gölgesi görünür olmak uğruna kendini zorlamak olabilir.',
      Jupiter: 'İnanç ve büyüme isteği tek bir yoğunlukta birleşebilir: gerçekten inandığın şey açığa çıkabilir. Armağanı güçlü bir anlam duygusu, gölgesi inancı güç aracına çevirmek olabilir.',
      Saturn: 'Sorumluluk ve yapı tek bir yoğun noktada yeniden tartılabilir: taşıyabildiklerin kalabilir. Armağanı sağlam bir temel, gölgesi yükü tek başına omuzlamak olabilir.',
      Uranus: 'Değişim isteği ve dönüştürme gücü aynı noktada buluşabilir: eski bir kalıp bütünüyle yenilenebilir. Armağanı cesur bir yenilik, gölgesi her şeyi bir anda yıkma isteği olabilir.',
      Neptune: 'Hayal ve dönüşüm aynı yerde birleşebilir: neyin ideal, neyin yanılsama olduğu ağır ağır ayrışabilir. Armağanı sahici bir sezgi, gölgesi kaçış arayışı olabilir.',
      Pluto: 'Plüton kendi noktasına dönebilir: kuşağının dönüşüm teması senin hayatında kişisel bir karşılık bulabilir. Armağanı derin bir yeniden doğuş, gölgesi kontrolü bırakmaktan korkmak olabilir.',
      NorthNode: 'Büyüme yönün ve bırakman gerekenler tek bir noktada yoğunlaşabilir: yolunu belirleyen bir karşılaşma ya da karar gelebilir. Armağanı yön duygusu, gölgesi eskiye dönme isteği olabilir.',
      Fortune: 'Beden ve yaşam koşullarındaki denge noktan yoğunlaşabilir: neyin sana gerçekten iyi geldiğini ayırt etmek kolaylaşabilir.',
      Spirit: 'İrade ve mesleki yönün tek bir dönüşüm noktasında toplanabilir: kendi amacını sahiplenmen gündeme gelebilir. Armağanı kendine ait bir yön, gölgesi hepsini bırakıp sıfırdan başlama dürtüsü olabilir.'
    },
    Neptune: {
      Sun: 'Kimlik ve irade yumuşayabilir ve belirsizleşebilir: kim olduğunu anlatmak zorlaşabilir, ilham ise artabilir. Armağanı kapsayıcı bir hayal gücü, gölgesi kendini başkalarının beklentisinde kaybetmek olabilir.',
      Moon: 'Duygusal sınırlar incelebilir: çevrenin ruh hâlini fazla hissedebilir, sezgilerin güçlenebilir. Armağanı şefkat, gölgesi kendi duygularını başkalarınınkinden ayıramamak olabilir.',
      Mercury: 'Düşünce rüya gibi akabilir: sezgisel kavrayış artabilir, kesin ve ayrıntılı düşünmek zorlaşabilir. Armağanı yaratıcı bir ifade, gölgesi önemli şeyleri gözden kaçırmak olabilir.',
      Venus: 'Sevgi ve çekim idealleşebilir: yakınlık derinleşebilir, karşındakini olduğundan farklı görme ihtimali de artabilir. Armağanı şiirsel bir bağ, gölgesi hayal edilen kişiye bağlanmak olabilir.',
      Mars: 'Eylem gücü dağılabilir: neyi neden yaptığını netleştirmek zaman alabilir. Armağanı ilhamla hareket etmek, gölgesi yönsüz çaba olabilir.',
      ASC: 'Dışarıya görünüşün yumuşayabilir ve belirsizleşebilir: insanlar seni farklı farklı algılıyor olabilir. Armağanı çekici bir esneklik, gölgesi kim olduğunu bulanıklaştırmak olabilir.',
      MC: 'Meslek yönünde bir sis ve ilham birlikte gelebilir: ne yapmak istediğin netleşmeden önce bir arayış dönemi yaşanabilir. Armağanı ilham veren bir yön, gölgesi hedefsizlik olabilir.',
      Jupiter: 'İnanç ve umut genişleyebilir ve idealleşebilir: manevi bir arayış güçlenebilir. Armağanı geniş bir şefkat, gölgesi ölçüsüz bir iyimserlik olabilir.',
      Saturn: 'Yapılar ile hayaller aynı noktada buluşabilir: hayal edileni somutlaştırmak ya da bırakmak gündeme gelebilir. Armağanı gerçekçi bir ilham, gölgesi umutsuzlukla hayalperestlik arasında gidip gelmek olabilir.',
      Uranus: 'Yenilik isteği ile ideal arayışı birleşebilir: kuşaksal bir hayal kişisel bir cesarete dönüşebilir. Armağanı ilham verici bir atılım, gölgesi gerçeklikten uzak bir plan olabilir.',
      Neptune: 'Neptün kendi noktasına dönebilir: ruhsal ve yaratıcı arayış yeni bir evreye girebilir. Armağanı derin bir sezgi, gölgesi gerçeklikten kopmak olabilir.',
      Pluto: 'İdeal ile dönüşüm aynı noktada birleşebilir: hayallerin derin bir sınamadan geçmesi söz konusu olabilir. Armağanı sahici bir inanç, gölgesi yanılsamaya sığınmak olabilir.',
      NorthNode: 'Büyüme yönün sisli ama ilham verici bir ışıkta görünebilir: yolunu mantıktan çok sezgiyle bulabilirsin. Armağanı sezgisel bir yön, gölgesi her işarete anlam yüklemek olabilir.',
      Fortune: 'Beden ve yaşam koşullarında bir hassasiyet ve yumuşama olabilir: dinlenme ve sezgi ihtiyacı öne çıkabilir.',
      Spirit: 'İrade ve mesleki yön ideallerle buluşabilir: işini bir anlamla bağlamak istiyor olabilirsin. Armağanı ilham veren bir amaç, gölgesi somut adım atmayı ertelemek olabilir.'
    },
    Uranus: {
      Sun: 'Kimlik ve iradede ani bir uyanış olabilir: kendine özgü olanı göstermek ve eski rolden sıyrılmak istersin. Armağanı özgünlük, gölgesi sabırsız bir kopuş olabilir.',
      Moon: 'Duygusal alışkanlıklar ve ev düzeni beklenmedik biçimde değişebilir: alıştığın güven biçimi yeniden düşünülebilir. Armağanı duygusal özgürlük, gölgesi dengesizlik olabilir.',
      Mercury: 'Zihin hızlanabilir ve yenilik arayabilir: ani fikirler, teknoloji ve beklenmedik haberler öne çıkabilir. Armağanı özgün bir bakış, gölgesi dağınıklık olabilir.',
      Venus: 'İlişkilerde ve zevklerde beklenmedik bir yenilik olabilir: ani çekimler ya da bağların yeniden tanımlanması görülebilir. Armağanı taze bir yakınlık, gölgesi bağlılıktan kaçmak olabilir.',
      Mars: 'Eylem gücü ani ve atılgan olabilir: yeni bir başlangıç için güçlü bir dürtü hissedebilirsin. Armağanı cesur bir hamle, gölgesi düşünmeden atılmak olabilir.',
      ASC: 'Dışarıya görünüşünde ve hayata yaklaşımında ani bir yenilenme olabilir: kendini farklı göstermek istersin. Armağanı özgün bir duruş, gölgesi istikrarsızlık olabilir.',
      MC: 'Meslek yönünde ani bir değişim ya da yeni bir yol açılabilir: alışılmış kariyer kalıbı sorgulanabilir. Armağanı yenilikçi bir yön, gölgesi ani bir kopuş olabilir.',
      Jupiter: 'İnanç ve fırsat alanında beklenmedik bir genişleme olabilir: yeni bir bakış ya da şans yüzüne çıkabilir. Armağanı atılım, gölgesi dikkatsiz bir risk olabilir.',
      Saturn: 'Yapılar ile yenilik aynı noktada buluşabilir: eski düzen gevşeyip yenisi kurulabilir. Armağanı planlı bir yenilik, gölgesi katılıkla başıboşluk arasında gidip gelmek olabilir.',
      Uranus: 'Uranüs kendi noktasına dönebilir: özgürleşme teması hayatının ortasında yeni bir evreye girebilir. Armağanı kendine ait bir yol, gölgesi huzursuzluk olabilir.',
      Neptune: 'Yenilik isteği ile ideal arayışı birleşebilir: yeni bir ilham ya da ruhsal uyanış gelebilir. Armağanı yaratıcı bir atılım, gölgesi gerçeklikten kopuk bir heyecan olabilir.',
      Pluto: 'Özgürleşme isteği ile dönüşüm gücü aynı noktada toplanabilir: köklü bir yenilenme hazırlanıyor olabilir. Armağanı cesur bir yeniden kuruluş, gölgesi yıkıcı bir acelecilik.',
      NorthNode: 'Büyüme yönünde beklenmedik bir kapı açılabilir: tanımadığın bir çevre ya da fırsat yolunu değiştirebilir. Armağanı sürpriz bir yön, gölgesi kararsızlık olabilir.',
      Fortune: 'Beden ve yaşam koşullarında ani bir değişiklik ve yenilenme isteği olabilir: rutinler sarsılabilir.',
      Spirit: 'İrade ve mesleki yönde yeni bir atılım gelebilir: kendine özgü bir amaç ortaya çıkabilir. Armağanı özgün bir yön, gölgesi sürekli yön değiştirmek olabilir.'
    },
    Saturn: {
      Sun: 'Kimlik ve iradene bir ağırlık ve netlik gelebilir: sorumluluk almak ve kendi sınırını çizmek gündeme girebilir. Armağanı olgun bir otorite, gölgesi kendine fazla sert davranmak olabilir.',
      Moon: 'Duygusal hayata ciddiyet gelebilir: ev, aile ve kendine bakım konusunda sorumluluk artabilir. Armağanı duygusal olgunluk, gölgesi ihtiyaçlarını bastırmak olabilir.',
      Mercury: 'Zihin yavaşlayabilir ve derinleşebilir: dikkatli düşünmek, planlamak ve söz vermek ağırlık kazanabilir. Armağanı sağlam bir kavrayış, gölgesi aşırı kuşkucu düşünmek olabilir.',
      Venus: 'İlişkilerde ve değer duygusunda ciddiyet gelebilir: bağlılık ya da sınır kararları öne çıkabilir. Armağanı kalıcı bir bağ, gölgesi duyguyu kısıtlamak olabilir.',
      Mars: 'Eylem gücü disiplin kazanabilir: uzun vadeli bir hedef için kararlı adımlar atabilirsin. Armağanı sabırlı bir dayanıklılık, gölgesi tıkanma ve bastırılmış öfke olabilir.',
      ASC: 'Beden ve kimlik ağırlık kazanabilir: kendine ve hayatına daha ciddi bakmaya başlıyor olabilirsin. Armağanı olgun bir duruş, gölgesi kendini kapatmak olabilir.',
      MC: 'Meslek yönünde yeni bir sorumluluk dönemi başlayabilir: emeğin ve konumun tartılabilir. Armağanı hak edilmiş bir yer, gölgesi yükün altında ezilmek olabilir.',
      Jupiter: 'Büyüme ve yapı aynı noktada buluşabilir: umutlar emekle sınanabilir. Armağanı gerçekçi bir genişleme, gölgesi fırsatlardan çekinmek olabilir.',
      Saturn: 'Satürn kendi noktasına dönebilir: hayatının yapısı, sorumlulukları ve olgunluğu bir kez daha gözden geçirilebilir. Armağanı sağlam bir temel, gölgesi yeterince yapmadığını düşünmek olabilir.',
      Uranus: 'Düzen ile değişim aynı noktada buluşabilir: yeniliği kalıcı bir yapıya dönüştürme sınavı gelebilir. Armağanı planlı bir yenilenme, gölgesi sıkışmışlık hissi olabilir.',
      Neptune: 'Gerçeklik ile ideal aynı noktada buluşabilir: hayal edileni somutlaştırmak ya da bırakmak gündeme gelebilir. Armağanı gerçekçi bir ilham, gölgesi umutsuzluk olabilir.',
      Pluto: 'Yapı ve dönüşüm aynı noktada yoğunlaşabilir: kontrol ve sorumluluk meseleleri derinleşebilir. Armağanı kalıcı bir yeniden kuruluş, gölgesi her şeyi sıkı denetime almak olabilir.',
      NorthNode: 'Büyüme yönün sorumluluk ve emek isteyebilir: ertelenen bir göreve dönüş zamanı gelmiş olabilir. Armağanı kararlı bir yön, gölgesi yükün ağırlığı olabilir.',
      Fortune: 'Beden ve yaşam koşullarına düzen ve ciddiyet gelebilir: rutinler ve sınırlar gündemde olabilir. Sabırla kurulan düzen karşılığını verebilir.',
      Spirit: 'İrade ve mesleki yön gerçekçi bir tartıdan geçebilir: emek ve disiplin isteyen bir amaç netleşebilir.'
    },
    Jupiter: {
      Sun: 'Kimlik ve iradene bir genişleme ve cesaret gelebilir: kendini daha açık göstermek kolaylaşabilir. Armağanı cömert bir özgüven, gölgesi kendini olduğundan büyük görmek olabilir.',
      Moon: 'Duygusal hayat ferahlayabilir: ev, aile ve kendine bakım konusunda bir bolluk ve güven hissi olabilir. Armağanı sıcak bir güven, gölgesi aşırıya kaçmak olabilir.',
      Mercury: 'Zihin açılabilir: öğrenme, yayın, yolculuk ve iyi haberler gündeme gelebilir. Armağanı büyük resmi görmek, gölgesi ayrıntıyı atlamak olabilir.',
      Venus: 'İlişkilerde ve zevklerde bir bolluk ve sıcaklık olabilir: yeni bir yakınlık ya da keyifli bir dönem gelebilir. Armağanı cömert bir sevgi, gölgesi fazla vaat etmek olabilir.',
      Mars: 'Eylem gücü cesaret ve iyimserlik kazanabilir: yeni bir girişim için güçlü bir ivme olabilir. Armağanı büyük bir atılım, gölgesi kapasiteyi aşmak olabilir.',
      ASC: 'Kişisel bir ferahlık ve yeni başlangıçlar dönemi: kendine güvenin ve çevrenin desteği artabilir. Armağanı umutlu bir duruş, gölgesi gösterişe kaymak olabilir.',
      MC: 'Meslek yönünde fırsat ve görünürlük artabilir: terfi, tanınma ya da yeni bir alan gündeme gelebilir. Armağanı açılan bir kapı, gölgesi fazla yüklenmek olabilir.',
      Jupiter: 'Jüpiter kendi noktasına dönebilir: yaklaşık on iki yıllık büyüme döngüsü yeniden başlayabilir. Armağanı yeni bir inanç ve hedef, gölgesi sonuçları hesaba katmadan genişlemek olabilir.',
      Saturn: 'Büyüme ile yapı aynı noktada buluşabilir: hayalin sağlam bir plana oturması mümkün olabilir. Armağanı kalıcı bir ilerleme, gölgesi temkinle cesaret arasında kalmak olabilir.',
      Uranus: 'Fırsat ve yenilik aynı noktada buluşabilir: beklenmedik bir şans ya da yeni bir yol açılabilir. Armağanı bir atılım, gölgesi aşırı risk olabilir.',
      Neptune: 'İnanç ve ilham birleşebilir: manevi ya da yaratıcı bir açılma yaşanabilir. Armağanı geniş bir şefkat, gölgesi hayalle gerçeği karıştırmak olabilir.',
      Pluto: 'Büyüme ve dönüşüm gücü aynı noktada toplanabilir: kalıcı bir etki alanı kurulabilir. Armağanı derin bir büyüme, gölgesi fazlasını ele geçirme isteği olabilir.',
      NorthNode: 'Büyüme yönüne destek gelebilir: anlamlı bir karşılaşma ya da fırsat doğru kapıyı açabilir. Armağanı yolunu bulmak, gölgesi her kapıya girmeye çalışmak olabilir.',
      Fortune: 'Beden ve yaşam koşullarında bir ferahlık ve bolluk dönemi olabilir: koşullar lehine dönebilir.',
      Spirit: 'İrade ve mesleki yönde genişleme olabilir: bir hedef daha büyük bir çerçeveye oturabilir. Armağanı kendine güvenen bir yön, gölgesi fazla iddialı planlar olabilir.'
    },
    Chiron: {
      Sun: 'Kendini göstermeyle ilgili hassas bir nokta yüzeye çıkabilir: öz değer duygusu tetiklenebilir. Şefkatle ele alınırsa bu nokta başkalarına da yol gösteren bir güce dönüşebilir.',
      Moon: 'Duygusal güvenlik ve bakım gereksinimleriyle ilgili eski bir hassasiyet açılabilir: ev ve aile konuları yeniden duyulabilir. Armağanı şefkat, gölgesi eski bir yarayı sessizce taşımak olabilir.',
      Mercury: 'Düşünme ve söz konusundaki hassas noktalar görünür olabilir: anlaşılma ve ifade edilme yaraları tetiklenebilir. Armağanı şifa veren bir söz, gölgesi kendini susturmak olabilir.',
      Venus: 'Sevgi ve değer duygusundaki hassas nokta açılabilir: yakınlık ve kabul edilme konuları yeniden gündeme gelebilir. Armağanı derin bir şefkat, gölgesi sevilmeyeceğini varsaymak olabilir.',
      Mars: 'Eylem ve öfkeyle ilgili hassas bir nokta tetiklenebilir: kendini savunma ve harekete geçme biçimin sorgulanabilir. Armağanı yaralı bir cesaretin şifası, gölgesi kendini geri çekmek olabilir.',
      Jupiter: 'İnanç ve anlam arayışındaki hassas nokta açılabilir: neye güvenebileceğin yeniden sorgulanabilir. Armağanı yaradan doğan bir bilgelik, gölgesi umut etmekten çekinmek olabilir.',
      Saturn: 'Sorumluluk ve yeterlilikle ilgili hassas bir nokta görünür olabilir: kendine koyduğun ağır ölçüler fark edilebilir. Armağanı kendine karşı gerçekçi bir şefkat, gölgesi her şeyi taşımak zorunda hissetmek olabilir.',
      Uranus: 'Farklı olmak ve aidiyetle ilgili eski bir hassasiyet açılabilir: seni ayıran şeyin aynı zamanda armağanın olduğu görünebilir. Gölgesi dışlanmışlık hissi olabilir.',
      Neptune: 'Hayal ve ruhsal arayıştaki hassas nokta açılabilir: hayal kırıklıkları şefkatle yeniden okunabilir. Armağanı kapsayıcı bir sezgi, gölgesi kaçış olabilir.',
      Pluto: 'Derin güç ve kontrol konusundaki hassasiyet yüzeye çıkabilir: çok eski bir yük görünür olabilir. Armağanı kökten bir iyileşme, gölgesi aynı yükü bir kez daha saklamak olabilir.',
      NorthNode: 'Büyüme yönün ile hassas bir nokta kesişebilir: yolunu açan şey kaçınılan bir hassasiyetin farkına varmak olabilir. Küçük bir adım yeterli olabilir.',
      Fortune: 'Beden ve yaşam koşullarındaki hassasiyetler görünür olabilir: kendine nasıl baktığın fark edilebilir ve nazikçe ele alınabilir.',
      Spirit: 'İrade ve mesleki yöndeki hassas bir nokta açılabilir: kendi amacını sahiplenmek konusundaki çekingenlik görünür olabilir. Armağanı yaradan doğan bir amaç.',
      ASC: 'Beden ve kimlik hassasiyetleri öne çıkabilir: kendini nasıl gösterdiğin ve nasıl göründüğün konusunda eski bir yara fark edilebilir. Nazikçe ele alınırsa bu, başkalarını da rahatlatan bir sahicilik olabilir.',
      MC: 'Meslek yönü ve toplumdaki yerinle ilgili bir hassas nokta açılabilir: görünür olmak ve yeterli hissetmek konusu yeniden duyulabilir. Armağanı yaradan doğan bir uzmanlık.'
    }
  };

  // ------------------------------------------------------------------ olay yorumu
  function explain(n, e) {
    const out = { text: '', note: '' };
    const notes = [];
    switch (e.tech) {
      case 'transit': {
        const k = kindOf(e.asp);
        const pairBase = PAIR[e.body] && PAIR[e.body][e.target];
        // Jüpiter PAIR metni genişleme dilinde: kare/karşıtta, diğerleri (Plüton…Kiron) için sekstil/üçgende PAIR_ALT
        const useAlt = e.body === 'Jupiter' ? (k === 'hard') : (k === 'soft');
        const alt = useAlt && PAIR_ALT[e.body] && PAIR_ALT[e.body][e.target];
        const conjTx = k === 'conj' && PAIR_CONJ[e.body] && PAIR_CONJ[e.body][e.target];
        const fast = FAST[e.body] && FAST[e.body][e.target];
        const fastTx = fast && fast[{ conj: 0, hard: 1, soft: 2 }[k]];
        const pair = fastTx || conjTx || alt || pairBase;
        let lead;
        if (e.body === 'NorthNode') {
          lead = e.asp === 'conj'
            ? `Kuzey Düğüm doğum haritandaki ${DAT[e.target]} kavuşuyor.`
            : `Güney Düğüm doğum haritandaki ${DAT[e.target]} kavuşuyor; Kuzey Düğüm karşısında.`;
        } else if (pair) lead = pair;
        else lead = `${cap(P[e.target].target)} bu dönemde ${GEN[e.body]} etkisine açılır.`;
        const tone = fastTx ? '' : e.body === 'NorthNode' ? TONE.NorthNode[e.asp === 'conj' ? 'conj' : 'hard'] : TONE[e.body][k];
        const pass = e.pass === 0 ? PASS.near : e.passes <= 1 ? PASS.single : e.pass === 1 ? PASS.first : e.pass === e.passes ? PASS.last : PASS.middle;
        out.text = [lead, tone, (e.fast || e.nopass) ? '' : pass].filter(Boolean).join(' ');
        notes.push(natalContext(n, e.target));
        const br = bodyRuleContext(n, e.body); if (br) notes.push(br);
        break;
      }
      case 'ingress': {
        const ws = ((e.sign - C.signOf(n.houses.asc) + 12) % 12) + 1;
        out.text = `${NAME[e.body]} ${C.SIGNS[e.sign]} burcuna ${e.retro ? 'geri hareketle döner' : 'girer'}. Senin haritanda ${C.SIGNS[e.sign]} ${ws}. ev (burç evi sistemiyle: ${HOUSE[ws].topic}); ${NAME[e.body]} bu burçta kaldıkça bu alan onun gündeminde olabilir.`;
        break;
      }
      case 'house': {
        const tpl = HOUSE_TRANSIT[e.body] || '{n}. eve geçiş: {t}.';
        out.text = tpl.replace('{n}', e.house).replace('{t}', HOUSE[e.house].topic) + (e.retro ? ' Geri hareketle önceki eve dönüş: konu bir süre daha önceki alanda işlenebilir.' : '');
        notes.push(HOUSE[e.house].long);
        break;
      }
      case 'station': {
        const spec = e.dir === 'R' && STATION[e.body + 'R'];
        const parts = [`${NAME[e.body]} ${e.dir === 'R' ? 'geri' : 'ileri'} istasyon yapar.`, spec || STATION[e.dir]];
        if (e.contacts.length) {
          const c0 = e.contacts[0];
          parts.push(`İstasyon doğum haritandaki ${DAT[c0.target]} değdiği için (${C.ASP[c0.asp].name.toLocaleLowerCase('tr-TR')}, ${num(c0.dev)}°) ${P[c0.target].target} bu günlerde belirgin biçimde öne çıkabilir.`);
          notes.push(natalContext(n, c0.target));
        }
        out.text = parts.join(' ');
        break;
      }
      case 'eclipse': {
        const h = e.house;
        const base = e.solar
          ? `Güneş tutulması bir başlangıç tohumu olabilir: doğum haritanın ${h}. evinde (${HOUSE[h].topic}) yeni bir sayfa açılabilir; etkisi aylara yayılabilir.`
          : `Ay tutulması bir doruk ve bırakma anı olabilir: doğum haritanın ${h}. evinde (${HOUSE[h].topic}) bir konu sonuçlanabilir ya da duygusal olarak tamamlanabilir.`;
        const parts = [base];
        if (e.kind === 'penumbral') parts.push('Yarıgölge tutulma olduğu için etkisi daha hafif kabul edilir.');
        if (e.contacts.length) {
          const c0 = e.contacts[0];
          parts.push(`Doğum haritandaki ${DAT[c0.target]} değdiği için ${P[c0.target].target} doğrudan etkilenebilir.`);
          notes.push(natalContext(n, c0.target));
        }
        out.text = parts.join(' ');
        break;
      }
      case 'prog': {
        const span = e.body === 'Moon' ? 'birkaç hafta' : 'bir iki yıl';
        const meaning = P[e.body].prog ? P[e.body].prog + ' ' : '';
        out.text = `${meaning}${aspSentence(PROG_NAME[e.body], e.target, e.asp)}: ${P[e.target].target} ${span} boyunca öne çıkabilir. ${ASPECT[e.asp].tone}`;
        notes.push(natalContext(n, e.target));
        break;
      }
      case 'progAngle': {
        const what = e.body === 'ASC' ? 'kişisel yönün ve kendini ortaya koyma biçimin' : 'mesleki yönün ve toplumsal rolün';
        out.text = `${aspSentence(PROG_NAME[e.body], e.target, e.asp)}: ${what}, ${P[e.target].target} ile buluşabilir; yaklaşık bir yıl hissedilebilir. ${ASPECT[e.asp].tone}`;
        notes.push(natalContext(n, e.target));
        break;
      }
      case 'progIngress': {
        const ws = ((e.sign - C.signOf(n.houses.asc) + 12) % 12) + 1;
        if (e.body === 'Moon') out.text = `İlerletilmiş Ay ${C.SIGNS[e.sign]} burcuna geçer ve yaklaşık iki buçuk yıl orada kalır: duygusal ihtiyaçların ${SIGN[e.sign].light} bir tona bürünebilir. Bu burç senin haritanda ${ws}. ev (${HOUSE[ws].short}).`;
        else out.text = `${PROG_NAME[e.body]} ${C.SIGNS[e.sign]} burcuna geçer: ${e.body === 'ASC' ? 'kendini ortaya koyma biçimin' : 'mesleki yönün'} uzun bir süre ${SIGN[e.sign].light} bir nitelik kazanabilir.`;
        break;
      }
      case 'progHouse':
        out.text = `İlerletilmiş Ay doğum haritanın ${e.house}. evine girer ve yaklaşık iki buçuk yıl orada kalır: merakın ve duygusal ilgin ${HOUSE[e.house].topic} alanına akabilir.`;
        notes.push(HOUSE[e.house].long);
        break;
      case 'progPhase':
        out.text = PHASE[e.phase] || '';
        break;
      case 'sa': {
        const who = e.body === 'ASC' || e.body === 'MC' ? `Güneş arkıyla ilerleyen ${e.body === 'ASC' ? 'Yükselen' : 'MC'}` : `Güneş arkıyla ilerleyen ${NAME[e.body]}`;
        out.text = `${aspSentence(who, e.target, e.asp)}: ${KEY[e.body]} ile ${KEY[e.target]} buluşabilir. Güneş arkı yavaş işler; tema yaklaşık bir yıl, en çok kesinleşme ayları çevresinde hissedilebilir. ${ASPECT[e.asp].tone}`;
        notes.push(natalContext(n, e.target));
        break;
      }
      case 'profYear': {
        out.text = `${HOUSE[e.house].year} Yılın lordu ${NAME[e.lord]}: ${P[e.lord].lord}`;
        notes.push(planetCondition(n, e.lord));
        notes.push(`Yıl boyunca ${GEN[e.lord]} geçişleri ve ona gelen açılar yılın ana tetikleyicileri olabilir.`);
      if (HOUSE[e.house].ask) notes.push(`Yıl sorusu: ${HOUSE[e.house].ask}`);
        break;
      }
      case 'profMonth':
        out.text = `Aylık profeksiyon ${C.SIGNS[e.sign]} burcuna, ${e.house}. eve gelir: bu ay ${HOUSE[e.house].topic} konuları ve ay lordu ${NAME[e.lord]} öne çıkabilir.`;
        break;
      case 'firdar': {
        if (e.sub && e.sub !== e.major) {
          out.text = `Alt dönem lordu ${NAME[e.sub]}, ana dönemin ${NAME[e.major]} temasını kendi rengine boyayabilir: ${KEY[e.sub]} öne çıkabilir. ${FIRDAR[e.sub]}`;
          const r = C.aspectOf(n.pts[e.major].lon, n.pts[e.sub].lon, 1);
          notes.push(r ? `Doğum haritanda ${NAME[e.major]} ile ${NAME[e.sub]} arasında ${C.ASP[r.asp.key].name.toLocaleLowerCase('tr-TR')} var (${num(r.dev)}°): ikisi ${ASPECT[r.asp.key].verb}.` : `Doğum haritanda ${NAME[e.major]} ile ${NAME[e.sub]} arasında açı yok: iki tema ayrı kanallardan işleyebilir.`);
          notes.push(planetCondition(n, e.sub));
        } else {
          out.text = `Firdar ana dönemi ${NAME[e.major]}: ${FIRDAR[e.major]}`;
          notes.push(planetCondition(n, e.major));
        }
        break;
      }
      case 'zr': {
        out.text = zrText(n, e);
        break;
      }
    }
    if (e.lordHit) notes.push(`O tarihte yılın lordu ${NAME[e.yearLord]}: tetikleyici doğrudan yılın lorduna dokunduğu için ağırlığı artabilir.`);
    if (['transit', 'eclipse', 'sa', 'station'].includes(e.tech) && !e.fast) { const z = zrContext(n, e.ut); if (z) notes.push(z); }
    out.note = notes.filter(Boolean).join(' ');
    return out;
  }

  function zrText(n, p, intro) {
    const ws = ((p.sign - C.signOf(n.houses.asc) + 12) % 12) + 1;
    const rel = ((p.sign - n.pts.Fortune.sign + 12) % 12) + 1;
    const natalIn = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].filter(k => n.pts[k].sign === p.sign);
    const parts = [];
    if (p.level <= 2 && intro !== false) parts.push(ZR.lot[p.lot]);
    parts.push(`Bu ${ZR.level[p.level]} ${C.SIGNS[p.sign]} burcunda: ${SIGN[p.sign].zr}.`);
    parts.push(`Dönemi ${NAME[p.lord]} yönetir; ${C.SIGNS[p.sign]} senin haritanda ${ws}. ev (${HOUSE[ws].topic}).`);
    if (natalIn.length) parts.push(`Doğum haritanda ${joinTr(natalIn.map(k => NAME[k]))} bu burçta; dönem ${natalIn.length > 1 ? 'onların' : 'onun'} temalarını da taşıyabilir.`);
    if (p.peak) parts.push(ZR.angular[p.peak]);
    else parts.push(([2, 5, 8, 11].includes(rel) ? ZR.succedent : ZR.cadent).replace('{n}', rel));
    if (p.lb) parts.push(ZR.lb);
    return parts.join(' ');
  }
  function zrPeriodText(n, lot, p, intro) { return zrText(n, Object.assign({ lot }, p), intro); }

  const NEW_HOUSE = [null,
    'kendine dair yeni bir başlangıç: görünüş, sağlık rutini ya da kişisel bir hedef',
    'gelir, birikim ya da bütçe için yeni bir plan; kendi değerini fark etmek',
    'bir kurs, yazı projesi ya da önemli bir yazışma; yakın çevreyle yeni bir sayfa',
    'ev düzeni, taşınma fikri ya da aileyle ilişkide yeni bir başlangıç',
    'keyif, yaratıcı bir proje, flört ya da çocuklarla ilgili yeni bir adım',
    'günlük rutin, beslenme, egzersiz ya da iş düzeninde yenilik',
    'bir ortaklık, anlaşma ya da ilişkide yeni bir sayfa',
    'borç, ortak para ya da vergi konularında düzenleme; bir şeyi derinden dönüştürme kararı',
    'yolculuk, eğitim, yabancı dil, hukuki bir başvuru ya da yayın',
    'kariyer hamlesi, başvuru ya da görünür bir sorumluluk üstlenme',
    'yeni arkadaşlıklar, bir gruba katılma, geleceğe dönük hedef koyma',
    'dinlenme, iç gözlem, perde arkasında hazırlık; bir döngüyü sessizce kapatmak'];
  const FULL_HOUSE = [null,
    'kendinle ilgili bir konu netleşebilir; yorgunluğunu fark etmek iyi gelebilir',
    'para ile ilgili bir sonuç ortaya çıkabilir; ödeme, kazanç ya da harcama dengesi görünür olabilir',
    'bir haber, sözleşme ya da konuşma sonuçlanabilir; yakın çevreyle açık konuşma zamanı',
    'ev ve aile meselesi doruğa çıkabilir; iş ile özel hayat dengesi sorgulanabilir',
    'bir ilişki, yaratıcı iş ya da çocuklarla ilgili bir konu görünür olabilir',
    'yorgunluk ya da iş yükü zirve yapabilir; günlük düzen gözden geçirilebilir',
    'bir ilişki ya da ortaklıkta netleşme olabilir; karşı tarafın tavrı açığa çıkabilir',
    'ortak para, borç ya da duygusal yakınlıkta bir hesaplaşma yaşanabilir',
    'bir eğitim, yolculuk ya da hukuki süreçle ilgili sonuç gelebilir; inançlar sınanabilir',
    'kariyerde görünür bir sonuç ortaya çıkabilir; takdir, değerlendirme ya da hesap verme gündeme gelebilir',
    'arkadaşlıklar ve hedefler sınanabilir; bir grup ilişkisi netleşebilir',
    'bastırılmış bir duygu ya da gizli bir mesele yüzeye çıkabilir; geri çekilme ihtiyacı doğabilir'];
  function lunationText(n, e, ctx) {
    ctx = ctx || {};
    const sg = C.SIGNS[e.sign], h = e.house, h2 = e.oppHouse, ruler = C.RULER[e.sign], rh = n.pts[ruler].house;
    const parts = [];
    if (e.type === 'new') {
      parts.push(`Yeni Ay ${sg} burcunda, doğum haritanın ${h}. evinde (${HOUSE[h].topic}). Yeni Ay bir tohum anı olabilir: önümüzdeki iki hafta, ${NEW_HOUSE[h]} için uygun bir başlangıç penceresi açabilir.`);
      parts.push(`${sg} burcunda başlayan şeyler ${SIGN[e.sign].light} bir tonda ilerleyebilir; gölgede ${SIGN[e.sign].shadow} olabilir. Bu tohumun karşılığı yaklaşık altı ay sonra, aynı burçtaki Dolunay’da görünür olabilir.`);
    } else {
      parts.push(`Dolunay ${sg} burcunda, doğum haritanın ${h}. evinde (${HOUSE[h].topic}); Güneş karşısında, ${h2}. evde (${HOUSE[h2].short}). Dolunay bir doruk ve görünürlük anı olabilir: ${FULL_HOUSE[h]}.`);
      parts.push(`Bu Dolunay iki alanı karşı karşıya getirebilir: ${HOUSE[h].short} ile ${HOUSE[h2].short}. Birini öbürüne feda etmeden denge kurmak iyi gelebilir. ${sg} burcunda duygular ${SIGN[e.sign].light} biçimde yüzeye çıkabilir; gölgede ${SIGN[e.sign].shadow} olabilir.`);
    }
    parts.push(`${sg} burcunu ${NAME[ruler]} yönetir; senin haritanda ${NAME[ruler]} ${rh}. evde (${HOUSE[rh].short}), bu yüzden gelişmeler o alan üzerinden de tetiklenebilir.`);
    if (e.eclipse) {
      const kind = ({ total: 'tam', annular: 'halkalı', partial: 'parçalı', penumbral: 'yarıgölge' })[e.eclipse];
      parts.push(e.type === 'new'
        ? `Bu Yeni Ay aynı zamanda ${kind} bir Güneş tutulması. Gelenekte tutulmalar sıradan Ay evrelerinden çok daha güçlü sayılır: başlattıkları sürecin aylarca, bazen bir yıl boyunca hissedilebileceği ve planların dışında gelişebileceği düşünülür. Tutulma günlerinde büyük kararları birkaç gün ertelemek geleneksel bir öneridir.`
        : `Bu Dolunay aynı zamanda ${kind} bir Ay tutulması. Gelenekte Ay tutulmaları bir şeyin bitmesi, açığa çıkması ya da bırakılmasıyla ilişkilendirilir; etkisi aylara yayılabilir.`);
      if (e.eclipse === 'penumbral') parts.push('Yarıgölge tutulma olduğu için etkisi daha hafif kabul edilir.');
    }
    if (ctx.yearSign === e.sign || ctx.yearLord === ruler) parts.push(`Bu Ay evresi yılın ana konusuna doğrudan değiyor (yılın lordu ${NAME[ctx.yearLord]}); ağırlığı artabilir.`);
    if (e.contacts.length) {
      parts.push(e.contacts.slice(0, 3).map(c => `Doğum haritandaki ${DAT[c.target]} ${c.asp === 'conj' ? 'kavuşur' : C.ASP[c.asp].name.toLocaleLowerCase('tr-TR') + ' açı yapar'} (${num(c.dev)}°): ${P[c.target].target} bu dönemde doğrudan etkilenebilir.`).join(' '));
    } else parts.push('Doğum haritandaki önemli noktalara yakın değil; etkisi genel ve hafif kabul edilir.');
    parts.push(e.type === 'new'
      ? `Öneri: bu hafta ${HOUSE[h].short} alanında küçük ama somut bir adım at ve niyetini yaz.`
      : `Öneri: ${HOUSE[h].short} alanında neyin tamamlandığına bak; bırakılması gerekeni bırak.`);
    return parts.join(' ');
  }

  // ------------------------------------------------------------------ gözlem soruları: gezegen × burç (tek soru, 10–22 kelime)
  const ASK = {
    Sun: [
      'Bir şeye karar vermeden önce bekleyebildiğin son an neydi, ve beklemek sana ne öğretti?',
      'Sana gerçekten ait hissettiren şey ile alıştığın şey arasındaki fark nerede başlıyor?',
      'Hangi konuyu merak ettiğin için öğreniyorsun, hangisini başkaları anlasın diye?',
      'Kendini güvende hissettiğin yerlerin dışına çıktığında hâlâ kendin gibi hissediyor musun?',
      'Seni en çok parlatan işte alkış duymasan da devam eder miydin?',
      'Yaptığın bir işe “yeterince iyi” demek için neye ihtiyacın var?',
      'Bir kararı verirken kendi isteğini karşındakinin isteğinden ne zaman ayırabiliyorsun?',
      'Kendine bile açıklamadığın, ama hayatını yönlendirdiğini hissettiğin bir şey var mı?',
      'Seni bugünkü işinden daha uzak bir yere çağıran hangi soru ya da inanç var?',
      'Kendine koyduğun hedeflerin hangisi senin, hangisi ailenin ya da çevrenin senden beklediği?',
      'Bir gruba ait olmakla kendin kalmak arasında hangi tarafı daha sık seçiyorsun?',
      'Kendini başkasının duygusundan ayırabildiğin bir an hatırlıyor musun, ve nasıl hissettirdi?'
    ],
    Moon: [
      'Bir duygu geldiğinde onu eyleme çevirmeden önce kaç saniye durabiliyorsun?',
      'Senin için gerçekten sakinleştirici olan üç şey ne, ve bunlara en son ne zaman zaman ayırdın?',
      'Hissettiğin şeyi söze döktüğünde mi rahatlıyorsun, yoksa bir tartışmaya girdiğinde mi?',
      'Kendine bakım veriyor musun, yoksa yalnızca başkalarına mı veriyorsun?',
      'İncindiğinde bunu gösterir misin, yoksa gururun araya mı girer?',
      'Endişelendiğinde çözüm üretmek mi, yoksa kendine şefkat göstermek mi sana daha zor geliyor?',
      'Çevrendeki gerginliği yatıştırırken kendi ihtiyacını ne kadar erteliyorsun?',
      'Güvendiğin birine açılmak için ne kadar zamana ihtiyaç duyuyorsun, ve neden?',
      'Yakınlık seni ne zaman sıkıştırıyor, ne zaman besliyor?',
      'İhtiyaç duymak sana zayıflık gibi geldiğinde, kimden öğrendin bunu?',
      'Yakın olmakla özgür kalmak arasında bir dengeyi nasıl tutuyorsun?',
      'Bir ortamdan çıktığında kimin duygusunu taşıdığını ayırt edebiliyor musun?'
    ],
    Mercury: [
      'İlk içgüdünle söylediğin ve sonradan tekrar düşündüğün bir cümle hangisiydi?',
      'Bir fikre karar vermen için ne kadar zamana ve hangi somut örneğe ihtiyacın var?',
      'Aynı anda kaç konuya merak duyuyorsun, ve hangisinde derinleşmeyi seçerdin?',
      'Bir şeyi anlamak için önce hissetmen mi gerekiyor, yoksa önce düşünmen mi?',
      'Fikrine itiraz edildiğinde bunu kendine yönelmiş gibi mi yoksa bir bilgi olarak mı karşılıyorsun?',
      'Eleştirel zihnin kendi fikirlerine ne kadar acımasız davranıyor?',
      'Karar vermeden önce iki tarafı tartarken ne kadar bekliyorsun?',
      'Söylenenin altındaki asıl nedeni sezdiğinde bunu dile getirir misin, yoksa içinde mi tutarsın?',
      'Büyük resmi görürken hangi ayrıntıyı atladığını fark ettiğin oldu mu?',
      'Konuşmadan önce kaç kez tartıyorsun, ve bu seni korumuyor mu, yoksa susturuyor mu?',
      'Fikirlerini anlatırken kimin seni anlamadığını fark ettiğinde ne yapıyorsun?',
      'Mantıkla anlatamadığın bir sezgiyi nasıl dışarı çıkarıyorsun?'
    ],
    Venus: [
      'Birine çekildiğinde ilk adımı atar mısın, yoksa beklemeyi mi tercih edersin?',
      'Sana sevgiyi hissettiren somut şey nedir: dokunuş, zaman, hediye ya da güvenilirlik mi?',
      'Seni gerçekten çeken kişi, sana ilginç mi gelir yoksa güvende mi hissettirir?',
      'Sevdiğin birine bakım verirken kendi ihtiyacını nereye koyuyorsun?',
      'Sevildiğini bilmek için kanıt arıyor musun, ve bu kimi yoruyor?',
      'Sevdiğine kusurlarıyla birlikte sahip çıkabiliyor musun, yoksa onu düzeltmeye mi çalışıyorsun?',
      'İlişkide kendi isteğini söylemeyi son kez ne zaman denedin?',
      'Tamamen bağlanmak ile kendini korumak arasındaki dengeyi nerede kuruyorsun?',
      'Seni ilham veren biri varsa, ona bağlanmak mı yoksa onunla büyümek mi senin için daha doğal?',
      'Duygunu göstermek yerine ilişkide bir yapı kurmak sana neden daha kolay geliyor?',
      'İlişkinde arkadaşlık ile yakınlık arasında nerede duruyorsun?',
      'Birini idealleştirdiğini fark ettiğin son an neydi, ve gerçek ne gösterdi?'
    ],
    Mars: [
      'Bir şeye kızdığında hemen mi hareket edersin, yoksa önce mi susarsın?',
      'Yavaş başladığın ama bırakmadığın bir şey ne, ve onu ne kadar sürdürebildin?',
      'Öfkeni söze mi, işe mi, yoksa bir tartışmaya mı çeviriyorsun?',
      'Sevdiklerini korurken kendi sınırlarını ne kadar açık söyleyebiliyorsun?',
      'Takdir edilmek ile bir şeyi içten yapmak arasında bugün hangisi seni harekete geçirdi?',
      'Kendine yönelttiğin eleştiri seni daha verimli mi yapıyor, yoksa yoruyor mu?',
      'Bir çatışmayı doğrudan konuşmak yerine kaçındığın son an neydi?',
      'Bir hedefe odaklandığında dinlenmeyi ne zaman bilirsin?',
      'Büyük bir hedef seni harekete geçirdiğinde ayrıntıyı ne zaman kaçırdığını fark ettin?',
      'Hırsını uzun vadeli bir yapıya çevirirken kendine ne kadar yük bindiriyorsun?',
      'Bir ilke ya da topluluk için mücadele ederken yakınlarını ne kadar yoruyorsun?',
      'Doğrudan istemek yerine dolaylı yoldan anlatmaya ne zaman başlıyorsun?'
    ],
    Jupiter: [
      'Bir fırsatı gördüğünde ne kadar hızlı atılıyorsun, ve takip etmek sana ne kadar zor geliyor?',
      'Hangi konforu bırakıp büyümeye değer buluyorsun, hangisini korumak istiyorsun?',
      'Çok şey öğrendiğini hissettiğinde hangisinin derinine inmek isterdin?',
      'Seni gerçekten büyüten destek, aile ve yakın çevreden mi geliyor, yoksa yalnız mısın?',
      'Cömertlik ve gösteriş arasındaki çizgiyi senin için ne belirliyor?',
      'İyimserliğin ile titizliğin ne zaman birbirini sınıyor?',
      'Bir ortaklık senin için hangi fırsatı açtı ve hangi yönünü gölgede bıraktı?',
      'Zor bir dönemi anlamlandırdığında bundan ne öğrendin?',
      'Bugün neye inanıyorsun ve bu inancın en son ne zaman sınandı?',
      'İyimserliğin gerçekle sınandığında ne yapıyorsun?',
      'Bir ideali savunurken yakınındaki birini ihmal ettiğin oldu mu?',
      'Yardım ederken kendi ihtiyacını tükettiğini fark ettiğin son an neydi?'
    ],
    Saturn: [
      'Kendi başına başlatmaktan korktuğun ve eninde sonunda yaptığın bir şey ne?',
      'Güvence arayışın seni neleri biriktirmeye ve neleri kaçırmaya itiyor?',
      'Söylemekten çekindiğin ama söylediğinde ağırlığı olan bir şey var mı?',
      'Yardıma ihtiyaç duyduğunda bunu kime söyleyebiliyorsun?',
      'Beğenilmek için mi yoksa kendin için mi göstermeye çalışıyorsun?',
      'Yeterince iyi yapıp yapmadığını ölçen iç sesin kime ait?',
      'Bir ilişkide yükü paylaşmayı en son ne zaman denedin?',
      'Kaybetme korkun yakınlığını nasıl biçimlendiriyor?',
      'Bir inancı sorgularken şüphe ile ustalık arasında nerede duruyorsun?',
      'Hangi sorumluluğu çok erken yüklendin, ve bugün hâlâ taşıman gerekiyor mu?',
      'Bir ilke için gösterdiğin ciddiyet seni insanlara yaklaştırıyor mu, uzaklaştırıyor mu?',
      'Görünmeyen bir kaygıyı adlandırabildiğin bir an oldu mu?'
    ],
    Uranus: [
      'Hayatında kalıbı bozup bir şeye ilk başlayan sen olduğun an hangisiydi?',
      'Değer verdiğin bir şeyi bırakmak zorunda kaldığında yerine ne koydun?',
      'Bir fikir birdenbire geldiğinde onu ne kadar sürede uygulamaya dökebiliyorsun?',
      'Kendini ait hissettiğin yer ile özgür hissettiğin yer aynı mı?',
      'Alışılmış bir kalıba sığmadığını hissettiğinde bunu nasıl ifade ediyorsun?',
      'Rutini sıkıcı bulduğunda onu bozmak mı, yenilemek mi seni daha çok besliyor?',
      'İlişkide alan ihtiyacını karşındakine nasıl söylüyorsun?',
      'Yoğun bir duygu birdenbire yüzeye çıktığında ne yapıyorsun?',
      'Bir inancın ani biçimde değiştiği an hayatını nasıl etkiledi?',
      'Otoriteye karşı çıktığında bunu hangi bedelle ödedin ya da ödemek istersin?',
      'Gruplarda sıra dışı yerin sana ne kazandırıyor, ne kaybettiriyor?',
      'İçinden gelen ani bir sezgiyi ne zaman dinledin ve ne oldu?'
    ],
    Neptune: [
      'İlham geldiğinde hemen mi atılırsın, yoksa önce mi doğrulamaya çalışırsın?',
      'Para ve güzellik konusundaki sezgin seni ne zaman yanıltmıştı, ne zaman doğrulamıştı?',
      'Söylenenin ötesini sezdiğin bir an oldu mu, ve haklı çıktın mı?',
      'Aileyle ilgili hangi hayali ya da özlemi hâlâ taşıyorsun?',
      'Aşkı idealize ettiğini fark ettiğin son an neydi?',
      'Başkaları için yüklenirken kendi bedeninin sinyallerini ne kadar dinliyorsun?',
      'Karşındakini olmasını istediğin gibi mi, olduğu gibi mi görüyorsun?',
      'Sezgiyle okuduğun bir duygunun sonradan doğru çıktığı bir an var mı?',
      'Geniş bir inanç ile günlük hayatın arasındaki mesafeyi nasıl kapatıyorsun?',
      'Kariyerinde bir ideali mi temsil etmek istiyorsun, yoksa yönünü mü arıyorsun?',
      'Bir toplulukta aidiyet ile hayal kırıklığı arasında en son ne zaman gidip geldin?',
      'Sınırlarını koruyabildiğin ve koruyamadığın ortamlar arasındaki fark ne?'
    ],
    Pluto: [
      'Hayatında kendini sıfırdan kurduğun an hangisiydi, ve seni ne bunun için hazırladı?',
      'Sahip olduğun şeylerle ilişkin seni özgürleştiriyor mu, yoksa sıkıştırıyor mu?',
      'Bir konunun dibine inmek seni ne zaman aydınlattı, ne zaman takıntıya soktu?',
      'Ailede konuşulmayan bir şey, bugün sana ne gösteriyor?',
      'Kendini tamamen ifade ettiğin, hiçbir şeyi saklamadığın bir an oldu mu?',
      'Titizlik ve emek ne zaman seni dönüştürdü, ne zaman tükenmişliğe taşıdı?',
      'Yakın bir ilişkide güç dengesini fark ettiğin an neydi?',
      'Bir krizden güçlenerek çıktığın an sana ne öğretti?',
      'Bir inancını baştan kurmak zorunda kaldığında ne tuttun, ne bıraktın?',
      'Otorite ve etki konusunda hangi gücü taşımak istiyorsun, hangisini bırakmak?',
      'Bir grup içinde dönüştürücü bir rol aldığında bunu nasıl hissettin?',
      'İçinde yoğun bir değişim yaşarken bunu kimseyle paylaşabildin mi?'
    ]
  };

  // ------------------------------------------------------------------ doğum haritasında iki gezegen arası sıkı açı (orb < 1°)
  // NATAL_PAIR[a][b] = { conj, hard, soft }; a, b’den önce gelen gezegen (Güneş…Plüton sırası). hard = kare ve karşıt, soft = sekstil ve üçgen.
  // Her metin: ilişkinin gündelik görünüşü (olasılık kipi) + “Armağanı …; gölgesi …”. Aynı çiftin üç türü aynı kelimelerle başlamaz.
  const NATAL_PAIR = {
    Sun: {
      Moon: {
        conj: 'Ne olmak istediğin ile nasıl hissettiğin aynı yönü gösteriyor olabilir: isteklerinle ihtiyaçlarını ayırmak yerine tek parça yaşarsın. Armağanı içtenlik ve bütünlük; gölgesi, başkasının farklı hissedebileceğini unutup kendi duygusal hâlini ölçü saymaktır.',
        hard: 'İsteklerinle ihtiyaçların farklı yönlere çekiyor olabilir: kafan “şunu yapmalıyım” derken içinden başka bir şey gelir. Armağanı kendi içinde müzakere etmeyi öğrenmiş bir olgunluk; gölgesi bir tarafı bastırıp öbürünü yüksek sesle yaşamaktır.',
        soft: 'Hedeflerinle duyguların arasında kolay bir akış olabilir; iç dengen çoğu zaman uyumlu işler. Armağanı kendiyle barışık bir duruş; gölgesi bu kolaylığı fark etmeyip kendini gerektiğinden az sınamaktır.'
      },
      Mercury: {
        conj: 'Kimliğin ile düşünme biçimin iç içe geçmiş olabilir: fikirlerini “ben” gibi taşır, bir görüşe itiraz edildiğinde kendine itiraz edilmiş gibi hissedebilirsin. Armağanı net ve içten bir ifade; gölgesi kendi bakışından çıkıp başkasınınkine geçmenin zorlaşmasıdır.',
        hard: 'Ne düşündüğün ile kim olduğun arasında ara sıra bir gerilim yaşıyor olabilirsin: sözün kimliğine ters düşer ya da düşündüğünü söylemek cesaret ister. Armağanı kendi görüşünü sınama alışkanlığı; gölgesi sürekli iç tartışmadır.',
        soft: 'Fikirlerini kendin gibi, rahat ve açık ifade etmek sana kolay gelebilir. Armağanı doğal bir anlatım gücü; gölgesi kolay anlaşıldığını varsayıp ayrıntıyı atlamaktır.'
      },
      Venus: {
        conj: 'Kim olduğun ile neyi sevdiğin birbirine yakın olabilir: çekim ve keyif kimliğinin açık bir parçası. Armağanı çekicilik ve uyum; gölgesi onaylanma ihtiyacının kimliği yönlendirmesidir.',
        hard: 'Kendin olmak ile sevilmek bazen birbirine zıt görünüyor olabilir: uyum için kendinden bir şey vermen gerektiğini hissedebilirsin. Armağanı ilişkide dengeyi bilinçle kurmak; gölgesi sevilme uğruna kendinden ödün vermektir.',
        soft: 'Sevgi, zevk ve güzellik duygun kimliğinle rahat bir uyum içinde olabilir. Armağanı yumuşak bir çekim; gölgesi hoşa giden yoldan ayrılmayıp zor bir kararı geciktirmektir.'
      },
      Mars: {
        conj: 'İraden ve harekete geçme gücün aynı noktada toplanmış olabilir: ne istediğini bilir ve peşinden gidersin. Armağanı kararlılık ve cesaret; gölgesi sabırsızlık, çabuk alevlenen bir öfke ve her şeyi kendi hızında istemektir.',
        hard: 'Kim olduğunu kanıtlama isteği çevrendekilerle sürtüşmeye dönüşüyor olabilir: rekabet, itiraz ya da kendi içinde bir “yetmedi” baskısı. Armağanı zorlukta güçlenen bir irade; gölgesi gücü gereksiz yere savaşa çevirmektir.',
        soft: 'İsteğin ile eylemin arasında akıcı bir bağ olabilir: ne istediğini bildiğinde harekete geçmek zor gelmez. Armağanı gücünü verimli kullanmak; gölgesi çabuk kazanılan şeyi sınamadan ilerlemektir.'
      },
      Jupiter: {
        conj: 'Kimliğin iyimserlik, cömertlik ve inançla büyümüş olabilir: kendini geniş bir çerçevede ve şanslı hissedersin. Armağanı yaygın bir güven; gölgesi ölçüyü kaçırmak, kendinden fazlasını vaat etmektir.',
        hard: 'Büyük hedeflerin ile gerçek imkânların arasında bir gerilim olabilir: fazlasını isteyip üstlenir, sonra yetişmeye çalışırsın. Armağanı sınırlarını zorlayan bir hırs; gölgesi abartı ve taşınamayacak vaatlerdir.',
        soft: 'İnanç ve fırsat çoğu zaman sana kolay ulaşıyor olabilir; çevren seni destekleme eğiliminde. Armağanı doğal bir güven; gölgesi bu desteği kendiliğinden sürecekmiş gibi karşılamaktır.'
      },
      Saturn: {
        conj: 'Kimliğin sorumluluk, ciddiyet ve ölçüyle yoğrulmuş olabilir: kendini ancak emek verdiğinde “hak etmiş” sayarsın. Armağanı güvenilirlik ve dayanıklılık; gölgesi kendine karşı acımasız olmak ve parlamayı erteleyip durmaktır.',
        hard: 'Kendini gösterme isteğin ile “yeterli değilim” sesi arasında bir sürtünme olabilir: otorite figürleri ya da kendi iç eleştirmenin hep bir adım önünde gibi görünür. Armağanı emekle kazanılan kalıcı bir özgüven; gölgesi başlamadan vazgeçmektir.',
        soft: 'Sorumluluk almak ve sabırla ilerlemek kimliğine doğal olarak oturuyor olabilir. Armağanı güvenilir, planlı bir ilerleme; gölgesi riski gereğinden fazla ölçüp fırsatı kaçırmaktır.'
      },
      Uranus: {
        conj: 'Kimliğin bağımsızlık ve farklı olma ihtiyacıyla özdeşleşmiş olabilir: kalıba sığmamak sana “ben” hissi verir. Armağanı özgün bir duruş; gölgesi ani kopuşlar ve istikrarı baştan şüpheli görmektir.',
        hard: 'Özgürlüğe duyduğun ihtiyaç ile ait olma isteği çatışıyor olabilir: bir ilişkiyi ya da düzeni sıkıcı bulup sarsabilir, sonra yalnız kalmaktan çekinebilirsin. Armağanı yenilik cesareti; gölgesi öngörülemezliktir.',
        soft: 'Farklı olmak sana sancısız gelebilir: kendi yolunu çizmek ve yeni olana açık kalmak kimliğinle uyumlu. Armağanı özgün ama uyumlu bir tavır; gölgesi bu özgürlüğü bedelsiz sanmaktır.'
      },
      Neptune: {
        conj: 'Kimlik sınırların yumuşak olabilir: başkalarının duygusunu ve havasını kolayca üstlenir, kim olduğunu bazen belirsiz hissedersin. Armağanı sezgi, şefkat ve hayal gücü; gölgesi kaybolmak ve idealize ettiğin kişilerde erimektir.',
        hard: 'Ne olmak istediğin ile ne olabileceğin arasında bir sis olabilir: yön duygusu bulanıklaşır, kendine ya da başkasına dair ideallerin sınanır. Armağanı hayalini somutlaştırma çabası; gölgesi kaçış ve kendini kandırmadır.',
        soft: 'Hayal gücün ve sezgin kimliğini besliyor olabilir: sanat, şefkat ya da ruhsal alan sana kolay açılır. Armağanı ilham veren bir duruş; gölgesi hayalin gerçekle sınanmamasıdır.'
      },
      Pluto: {
        conj: 'Kimliğinin altında yoğun bir güç ve yenilenme ihtiyacı olabilir: dönüm noktalarında kendini yeniden kurarsın. Armağanı derin bir irade ve sahicilik; gölgesi kontrolü bırakamamak ve “her şeyi ya da hiçbir şeyi” demektir.',
        hard: 'Güç ve kontrol konularında kendini sınayan bir gerilim olabilir: güçlü figürlerle karşılaşma ya da bir rolü bırakma zorunluluğu. Armağanı krizden güçlü çıkma kapasitesi; gölgesi mücadeleyi kimliğin ana teması hâline getirmektir.',
        soft: 'Dönüşüm ve derinlik kimliğine sakin biçimde işleyebilir: zorluklardan sessizce güçlenerek çıkarsın. Armağanı sade bir içsel güç; gölgesi bu gücü kullanmadan beklemektir.'
      }
    },
    Moon: {
      Mercury: {
        conj: 'Düşünce ve duygu iç içe olabilir: ne hissettiğini söze dökmek rahatlatır, bir şeyi anlamak için önce hissetmen gerekebilir. Armağanı duygusal zekâ ve sözde sıcaklık; gölgesi duyguyla gerçeği karıştırmak, söylenenin her zaman kişisel alınmasıdır.',
        hard: 'Aklın ile kalbin farklı şeyler söylüyor olabilir: mantıklı bulduğun şey seni rahatlatmaz ya da hissettiğin şeyi anlatamazsın. Armağanı iki bakışı bir arada tutma becerisi; gölgesi duyguyu açıklamaya ve savunmaya çevirmektir.',
        soft: 'Hissettiklerini düşünmek ve söylemek sana kolay gelebilir; sohbet, yazı ya da anlatma bir tür duygusal rahatlama olabilir. Armağanı içten bir iletişim; gölgesi derin duyguları hafif bir konuşmayla geçiştirmektir.'
      },
      Venus: {
        conj: 'Güvende hissetmek ile sevilmek aynı kapıdan geçiyor olabilir: yakınlık, ev ve zevk seni besler. Armağanı sıcaklık ve uyum yeteneği; gölgesi çatışmadan kaçınıp kendi ihtiyacını erteleyen bir tatlılıktır.',
        hard: 'Ne hissettiğin ile ne istediğin ilişkide uyuşmuyor olabilir: sevildiğini hissetmek için bir şey yapman gerektiğini düşünür ya da yakınlığın bedelini sorgularsın. Armağanı ilişkide dürüst bir arayış; gölgesi duygusal tatmini harcamada ya da onay almada aramaktır.',
        soft: 'Duygusal ihtiyaçların ile sevgi anlayışın birbirini destekliyor olabilir: yakınlık kolay, uyum doğal gelir. Armağanı yumuşak bir sevecenlik; gölgesi rahatlığı bozmamak için gerekli sözü söylememektir.'
      },
      Mars: {
        conj: 'Duygu ve harekete geçme isteği hızla birleşiyor olabilir: hissettiğin anda tepki verirsin. Armağanı doğrudan, canlı bir içtenlik; gölgesi çabuk alevlenen alınganlık ve duygusal tepkilerin sonradan pişmanlığa dönmesidir.',
        hard: 'Güvende hissetmek ile istediğini söylemek arasında sürtünme olabilir: öfke ve incinme birbirine karışır, yakınında kimseyi kırmadan ihtiyacını söylemek zor gelir. Armağanı kendini savunma gücü; gölgesi sürtüşmeyi duygusal ortam hâline getirmektir.',
        soft: 'Duygularını harekete çevirmek sana kolay gelebilir: bir şey seni rahatsız ettiğinde ne yapacağını sezersin. Armağanı sağlıklı bir sınır koyma becerisi; gölgesi bunu bildiğin için hiç sorgulamamaktır.'
      },
      Jupiter: {
        conj: 'Duygusal dünyan geniş ve cömert olabilir: iyimserlik, ev ve yakın çevreden gelen destek seni besler. Armağanı sıcak bir güven; gölgesi duyguları büyütmek, rahatlık için fazlasına yönelmektir.',
        hard: 'Duygusal ihtiyacın abartıya kayabilir: ya fazla verir ya fazla bekler, ev ya da yemek, harcama gibi alanlarda ölçü kaçabilir. Armağanı büyük bir yürek; gölgesi dolmayan bir boşluğu büyüterek doldurmaya çalışmaktır.',
        soft: 'Duygusal güven ve inanç birbirini besliyor olabilir: umutlu kalmak ve destek bulmak sana doğal gelir. Armağanı rahat bir iyimserlik; gölgesi zor duyguyu “her şey yoluna girer” diyerek geçiştirmektir.'
      },
      Saturn: {
        conj: 'Duygularını ciddiyet ve kontrol altında taşıyor olabilirsin: yardım istemek ya da yumuşamak “hak edilmesi gereken” bir şey gibi görünür. Armağanı zor zamanda dağılmayan bir dayanıklılık; gölgesi ihtiyacını kimseye söylememek ve kendine soğuk davranmaktır.',
        hard: 'Rahatlamak ile sorumluluk arasında bir sürtünme olabilir: yorgunken bile bir yükü bırakamaz, sevgiyi kazanmak zorundaymış gibi hissedersin. Armağanı sözünde duran bir güvenilirlik; gölgesi duygusal ihtiyaçları ertelemektir.',
        soft: 'Duygularını sakin ve ölçülü taşımak sana doğal gelebilir: sıkıntıda toparlanmak kolaydır. Armağanı güvenilir bir duygusal zemin; gölgesi hassasiyeti kendine bile fazla göstermemektir.'
      },
      Uranus: {
        conj: 'Duygusal tepkilerin beklenmedik ve hızlı olabilir: yakınlık ile özgürlük ihtiyacı aynı anda devrede. Armağanı özgün bir duygusal zekâ; gölgesi çabuk kopan, sürprizlerle dolu bir iç iklimdir.',
        hard: 'Güvenli olan ile özgür olan birbirine tezat oluşturuyor olabilir: ev ya da yakın bir bağ bir anda sıkışma, ardından kopma isteği doğurur. Armağanı sarsıntıda esneme gücü; gölgesi yakınlığı sınamak için uzaklaşmaktır.',
        soft: 'Duygusal alanda yenilik ve bağımsızlık sana rahatsızlık vermeden gelebilir: farklı yaşam biçimlerine açıksın. Armağanı hafif ve esnek bir yakınlık; gölgesi derin bağı hafif tutup geçiştirmektir.'
      },
      Neptune: {
        conj: 'Duygusal gözeneklerin çok açık olabilir: çevrendeki ruh hâlini içine çeker, sezgiyle hissedersin. Armağanı şefkat ve ince bir duyarlılık; gölgesi sınırları kaybetmek ve başkasının yükünü kendininmiş gibi taşımaktır.',
        hard: 'Ne hissettiğin ile gerçeğin ne olduğu arasında bir sis olabilir: kaygı, belirsiz bir hüzün ya da bir ilişkinin idealleştirilip sonra hayal kırıklığına dönüşmesi. Armağanı derin bir empati; gölgesi duygusal kaçış ve kendini feda etmektir.',
        soft: 'Sezgin ve duygularının arasında yumuşak bir akış olabilir: müzik, doğa ve yalnız kalma seni iyileştirir. Armağanı yaratıcı bir duyarlılık; gölgesi hayalde dinlenirken pratik olanı ihmal etmektir.'
      },
      Pluto: {
        conj: 'Duygusal dünyan yoğun ve derin olabilir: güven kolay verilmez, bağlandığında tam bağlanırsın. Armağanı sarsıldıktan sonra yeniden doğabilme gücü; gölgesi kontrolü elde tutmak ve geçmiş kırgınlıkları saklamaktır.',
        hard: 'Güvende hissetme ihtiyacın ile kontrol ve kayıp korkusu birbirine dolanıyor olabilir: yakın ilişkilerde güç gerilimleri ya da ailede gizli bir yük. Armağanı duygusal derinlik; gölgesi tepkiyi bastırıp sonra patlamaktır.',
        soft: 'Duygusal derinlik sana ağır gelmeden, sakin bir içgörü olarak işleyebilir: kayıplardan ve krizlerden güçlenerek çıkarsın. Armağanı sessiz bir iç güç; gölgesi yoğun duyguyu kimseyle paylaşmamaktır.'
      }
    },
    Mercury: {
      Venus: {
        conj: 'Söz ve zevk iç içe olabilir: nazik, çekici ve ikna edici bir dil kurarsın. Armağanı sözde uyum ve estetik; gölgesi hoş görünmek için gerçeği yumuşatmaktır.',
        hard: 'Söylediklerin ile hissettiklerin arada uyuşmuyor olabilir: sevgiyi dile getirmekte zorlanır ya da düşünerek ilişki kurmaya çalışırsın. Armağanı sözü özenle seçmek; gölgesi duyguyu analiz ederek uzaklaşmaktır.',
        soft: 'İletişim ve yakınlık kolay akıyor olabilir: sohbet, yazı ya da müzik yoluyla bağ kurarsın. Armağanı zarif bir anlatım; gölgesi derin bir konuyu güzel sözle geçiştirmektir.'
      },
      Mars: {
        conj: 'Zihin ve eylem aynı hızda çalışıyor olabilir: düşündüğünü hemen söyler, tartışmaktan çekinmezsin. Armağanı keskin ve cesur bir ifade; gölgesi sivri söz, acele karar ve gereksiz itirazdır.',
        hard: 'Söz ve öfke birbirine karışıyor olabilir: tartışmalar çabuk gerilir, düşünmeden söylenen bir cümle sonradan sorun olur. Armağanı net ve açık konuşma cesareti; gölgesi kazanmak için tartışmak, anlamak için dinlememektir.',
        soft: 'Düşündüğünü harekete çevirmek ve savunmak sana kolay gelebilir: fikrini ortaya koyarken kendinden emin olursun. Armağanı hızlı ve net bir zihin; gölgesi rakip olmayan kişiyle de yarışmaktır.'
      },
      Jupiter: {
        conj: 'Zihin büyük resme yöneliyor olabilir: fikirler geniş, merak coşkulu ve anlatım cömert. Armağanı ilham veren bir anlatı gücü; gölgesi ayrıntıyı atlayıp fazla söz vermektir.',
        hard: 'Düşünce ile inanç arasında bir gerilim olabilir: aşırı iyimser planlar kurar, sonradan ayrıntıların seni yakaladığını görürsün. Armağanı büyük düşünme cesareti; gölgesi sözleşmeyi, rakamı ve ayrıntıyı hafife almaktır.',
        soft: 'Öğrenmek ve anlatmak sana genişleyen bir keyif verebilir: bilgi ve fırsat birlikte gelir. Armağanı doğal bir öğretme yeteneği; gölgesi yüzeyde kalıp derine inmemektir.'
      },
      Saturn: {
        conj: 'Zihin ciddi, planlı ve temkinli çalışıyor olabilir: konuşmadan önce tartar, söylediklerin ağırlık taşır. Armağanı derinlik ve güvenilirlik; gölgesi kendini fazla eleştirmek ve fikrini söylemeyi ertelemektir.',
        hard: 'Düşünce ile korku ya da kuşku arasında bir sürtünme olabilir: kendine “yanlış mı söylerim” diye sorar, konuşmak yerine susarsın. Armağanı titiz ve sağlam bir zihin; gölgesi olumsuz senaryoların zihni doldurmasıdır.',
        soft: 'Düşünceni derli toplu ve düzenli ifade edebilirsin: planlamak, çalışmak ve yazmak sana güç verir. Armağanı sabırlı bir üretkenlik; gölgesi esnekliği ve kendiliğindenliği geri plana atmaktır.'
      },
      Uranus: {
        conj: 'Zihin hızlı, özgün ve beklenmedik bağlantılar kurabilir: fikirler aniden gelir. Armağanı yenilikçi bir bakış; gölgesi sabırsızlık ve düşünceyi kimseye anlatamamaktır.',
        hard: 'Sıra dışı fikirlerin ile çevrenin beklentisi arasında gerilim olabilir: alışılmış bir görüşe itiraz edince tepki alırsın. Armağanı kalıbın dışında düşünebilmek; gölgesi karşı çıkmak için karşı çıkmaktır.',
        soft: 'Yeni fikirler ve ani kavrayışlar sana zorlanmadan gelebilir: teknoloji ve farklı bakış açıları ilgini çeker. Armağanı esnek bir zihin; gölgesi fikri uygulamaya dökmeden bırakmaktır.'
      },
      Neptune: {
        conj: 'Zihin sezgiyle, imgeyle ve müzikle çalışıyor olabilir: düşünce kolayca hayale dalar. Armağanı ince bir sezgi ve yaratıcı dil; gölgesi ayrıntıyı, tarihi ve belgeyi karıştırmak, belirsiz konuşmaktır.',
        hard: 'Ne düşündüğün ile gerçeğin ne olduğu arasında bir sis olabilir: yanlış anlaşılma, söylenenin farklı duyulması ya da kendini kandırma. Armağanı soyut ve derin düşünce; gölgesi önemli bilgiyi atlamak ya da gerçeği yumuşatmaktır.',
        soft: 'Sezgi ve mantık birbirine yumuşak biçimde karışabilir: hayal gücü düşünceyi besler. Armağanı şiirsel ve empatik bir anlatım; gölgesi netlik gereken yerde belirsiz kalmaktır.'
      },
      Pluto: {
        conj: 'Zihin bir konunun dibine inmek isteyebilir: gizli olanı, nedenleri ve güç ilişkilerini ararsın. Armağanı keskin bir içgörü ve ikna gücü; gölgesi takıntılı düşünce ve şüphedir.',
        hard: 'Söz ve güç konuları birbirine dolanıyor olabilir: bir sır ya da ikna savaşı zihni meşgul eder; söylenen bir söz hayatında beklenenden büyük bir etki yaratabilir. Armağanı gerçeğe ulaşma ısrarı; gölgesi manipülasyon ya da paranoyadır.',
        soft: 'Derin düşünmek ve araştırmak sana ağır gelmeden, sürekli bir merak olarak sürebilir. Armağanı sakin bir içgörü; gölgesi öğrendiğini paylaşmayıp elinde tutmaktır.'
      }
    },
    Venus: {
      Mars: {
        conj: 'Çekim ve arzu birbirine yakın olabilir: sevdiğine yönelir, istediğin için harekete geçersin. Armağanı canlı bir tutku; gölgesi sabırsız beklenti ve ilişkiyi kazanmak istediğin bir mücadeleye çevirmektir.',
        hard: 'Sevgi ile istek arasında bir sürtünme olabilir: yakınlık ve bağımsızlık, uyum ve öfke aynı ilişkide birlikte belirir. Armağanı canlı bir ilişki dinamiği; gölgesi sürtüşmeyle yakınlık sanmaktır.',
        soft: 'Sevgi ve arzu birbirine uyumlu işleyebilir: çekimini harekete çevirmek sana doğal gelir. Armağanı sıcak bir cazibe; gölgesi kolay kazanılan ilgiyi derinleştirmeden bırakmaktır.'
      },
      Jupiter: {
        conj: 'Sevgi, cömertlik ve bolluk duygusu birbirini büyütüyor olabilir: ilişkide, zevkte ve parada rahat bir akış. Armağanı sıcaklık ve çekim; gölgesi aşırıya kaçmak ve “biraz daha”nın hiç bitmemesidir.',
        hard: 'Zevk ve ölçü arasında bir gerilim olabilir: harcama, yemek ya da ilişkide fazlalığa yöneliş. Armağanı büyük bir kalp; gölgesi kısa süreli keyfi uzun vadeli denge pahasına seçmektir.',
        soft: 'Sevgi ve fırsatlar çoğu zaman sana kolay gelir: ilişkilerde ve güzel şeylerde şans seninle olabilir. Armağanı rahat bir cömertlik; gölgesi bu bolluğu hak edilmiş sanıp özen göstermemektir.'
      },
      Saturn: {
        conj: 'Sevgi ciddiyet ve zamanla kanıtlanan bir şey olabilir: bağlanmak ağır, ama bağlandığında kalıcı. Armağanı sadakat ve güvenilirlik; gölgesi sevilmeyi hak etmediğini düşünmek ve duyguyu göstermeyi ertelemektir.',
        hard: 'Sevgi ile sorumluluk ve ret korkusu arasında bir gerilim olabilir: ilişkide soğukluk, mesafe ya da yük hissi. Armağanı olgun bir bağlanma biçimi; gölgesi kendini sevgiden esirgemektir.',
        soft: 'Sevgiyi emek ve zamanla kurmak sana doğal gelebilir: ilişkide dengeli, güvenilir bir yapı oluşur. Armağanı sabırlı bir bağlılık; gölgesi duygusal sıcaklığı hesaplı tutmaktır.'
      },
      Uranus: {
        conj: 'İlişkide özgürlük ve çekim bir arada olabilir: ani aşklar, ilginç insanlar, alışılmadık bağlar. Armağanı canlı ve özgün bir çekim; gölgesi bağlanmakla bağımsızlık arasında gidip gelmek, ilişkiyi aniden bitirmektir.',
        hard: 'Yakınlık ile bağımsızlık ihtiyacı çatışıyor olabilir: bağlandığında sıkışır, uzaklaştığında yalnız hissedersin. Armağanı ilişkide yenilenme cesareti; gölgesi kararsız ya da öngörülemez bir tavırdır.',
        soft: 'Sevgide özgürlüğü ve yeniliği korumak sana kolay gelebilir: arkadaşlık temelli, esnek ilişkiler doğal akar. Armağanı hafif ve özgür bir yakınlık; gölgesi derin bağı sürekli ertelemektir.'
      },
      Neptune: {
        conj: 'Sevgi romantik, fedakâr ve idealize edici olabilir: sanat, müzik ve ruhsal yakınlık seni çeker. Armağanı şefkat ve hayal gücü; gölgesi karşındakini olduğu gibi değil olmasını istediğin gibi görmektir.',
        hard: 'Sevgide ideal ile gerçek arasında bir sis olabilir: hayal kırıklığı, belirsiz bağlar ya da kendini feda etme. Armağanı derin bir sevgi kapasitesi; gölgesi kurtarıcı rolü ya da aldanmaktır.',
        soft: 'Sevgi ve şefkat yumuşak bir akışla gelebilir: sanatsal ve ruhsal alan seni besler. Armağanı incelikli bir duyarlılık; gölgesi gerçek ihtiyaçları hayale ertelemektir.'
      },
      Pluto: {
        conj: 'Sevgi yoğun ve tamamlayıcı olabilir: bağlanma derin, kıskançlık ve kontrol de bu yoğunluğun yanındadır. Armağanı dönüştüren bir yakınlık; gölgesi sevgiyi sahiplenme ya da güç mücadelesine çevirmektir.',
        hard: 'Çekim ve kontrol aynı yerde buluşuyor olabilir: ilişkilerde yoğun çekim, güç oyunları ya da bir bağın yeniden yapılanması. Armağanı derin dürüstlük; gölgesi vermemek ya da kaybetmemek için kontrol etmektir.',
        soft: 'Yakınlık derinleştikçe seni korkutmayabilir: bağlanmak ve kaybetmek gibi konulara sakin bir olgunlukla yaklaşırsın. Armağanı sade ama derin bir bağlılık; gölgesi yoğun hislerini ketlemektir.'
      }
    },
    Mars: {
      Jupiter: {
        conj: 'Eylem ve inanç aynı yönde olabilir: büyük hedefler seni harekete geçirir. Armağanı cesur bir girişim; gölgesi fazla iddialı başlayıp ölçüyü kaçırmaktır.',
        hard: 'Hırs ile ölçü arasında bir gerilim olabilir: çok fazla işe girişir, sonra yetişemezsin ya da bir inancı savunurken fazla ileri gidersin. Armağanı sınırları zorlayan bir cesaret; gölgesi abartı ve kibirdir.',
        soft: 'Cesaretin ve iyimserliğin birbirini destekler: girişimlerin çoğu zaman beklediğinden kolay ilerler. Armağanı verimli bir heves; gölgesi kolaylığa güvenip özeni elden bırakmaktır.'
      },
      Saturn: {
        conj: 'Hareket etme isteğin ile fren birbirine karışıyor olabilir: harekete geçerken kendini denetler, öfkeni tutarsın. Armağanı disiplinli ve sabırlı bir güç; gölgesi bastırılmış öfke ve kendine sertliktir.',
        hard: 'Gaz ve fren aynı anda basılıyor olabilir: ne zaman harekete geçeceğini bilemez, engellenmiş hissedersin ya da öfke birikir. Armağanı zorluğa dayanan bir irade; gölgesi tükenmek ya da öfkeyi yanlış anda boşaltmaktır.',
        soft: 'Güç ve disiplin birbirine yakışır: bir hedefe sabırla yüklenmek, planlı biçimde ilerlemek sana doğal gelebilir. Armağanı verimli bir dayanıklılık; gölgesi çalışmayı dinlenmeden sürdürmektir.'
      },
      Uranus: {
        conj: 'Eylem ani ve özgün olabilir: bir fikir geldiği anda harekete geçersin. Armağanı hızlı ve cesur bir inisiyatif; gölgesi sabırsızlık, kaza ya da ani öfkedir.',
        hard: 'Sabırsızlık ile bağımsızlık ihtiyacı gerginlik doğuruyor olabilir: kurallara ve otoriteye itiraz, aniden başlayıp aniden bırakmak. Armağanı kalıp kırma cesareti; gölgesi öngörülemez bir öfke ve plansız hareketlerdir.',
        soft: 'Yenilik ve girişim sana kolay gelebilir: farklı bir şey denemek ve hızlı hareket etmek seni canlandırır. Armağanı özgün bir atılım; gölgesi bir şeyi bitirmeden yenisine geçmektir.'
      },
      Neptune: {
        conj: 'Eylem ilham ve sezgiyle beslenebilir ama yönün bulanık da kalabilir: ne istediğini bilmediğinde gücün dağılır. Armağanı ilhamla harekete geçmek; gölgesi kararsızlık ve kaçınmadır.',
        hard: 'İsteğin ile yön duygun arasında bir sis olabilir: doğrudan hareket etmek yerine dolaylı yollar seçer, ne istediğini söylemekte zorlanırsın. Armağanı şefkatle güçlenen bir irade; gölgesi pasif saldırganlık ya da kaçıştır.',
        soft: 'Güç ve hayal gücü birbirini destekleyebilir: yaratıcı ya da şefkatli bir amaç uğruna emek harcamak sana iyi gelir. Armağanı ilhamla çalışmak; gölgesi gücü bir hayale yatırıp gerçeğe dökmemektir.'
      },
      Pluto: {
        conj: 'İraden yoğun ve ısrarcı olabilir: bir hedefe kilitlendiğinde kolay vazgeçmezsin. Armağanı olağanüstü bir dayanma gücü; gölgesi kontrol, öfke ve “kazanmak zorunda” hissidir.',
        hard: 'Güç mücadelelerine sürükleniyor olabilirsin: bir otorite ya da rakiple yoğun bir gerilim, bastırılmış öfke. Armağanı krizde ayakta kalmak; gölgesi gücü yok edici biçimde kullanmak ya da başkasına bastırmaktır.',
        soft: 'Derin bir irade sana sessizce eşlik edebilir: sabırlı, stratejik ve ısrarlı hareket edersin. Armağanı dingin bir güç; gölgesi gücü saklayıp gerektiğinde kullanmamaktır.'
      }
    },
    Jupiter: {
      Saturn: {
        conj: 'Genişleme ile sınır, umut ile gerçekçilik aynı noktada buluşuyor olabilir: büyümek istersin ama ölçüyü de bilirsin. Armağanı emekle kurulan kalıcı büyüme; gölgesi iyimserlik ile kaygı arasında gidip gelmektir.',
        hard: 'Büyüme isteği ile temkin birbirini frenliyor olabilir: umut ettiğinde bir engel çıkar ya da temkinliyken fırsatı kaçırırsın. Armağanı gerçekçi bir iyimserlik; gölgesi ya hep “olmaz” ya hep “olur” demektir.',
        soft: 'Umut ve gerçekçilik uyum içinde olabilir: sabırla ve planla büyümek sana doğal gelir. Armağanı sağlam temelli bir genişleme; gölgesi riski gereğinden fazla ölçmektir.'
      },
      Uranus: {
        conj: 'İnanç ve yenilik aynı yerde olabilir: ufku genişleten ani fırsatlar ve özgürlük fikirleri. Armağanı cesur bir vizyon; gölgesi aşırı iddia ve ani yön değişikliğidir.',
        hard: 'Fırsat ve değişim arasında bir gerilim olabilir: büyük bir fırsat beklenmedik bir kopuşla gelir ya da yön değişimi inançlarını sorgulatır. Armağanı yeni bir yol açma cesareti; gölgesi radikal kararlardır.',
        soft: 'Fırsatlar ve yeni fikirler çoğu zaman sürpriz bir kolaylıkla gelebilir: özgürlük ve genişleme uyum içinde. Armağanı açık ve esnek bir inanç; gölgesi her yeni şeye atılıp derin bir şeyde kalmamaktır.'
      },
      Neptune: {
        conj: 'İnanç ve hayal gücü iç içe olabilir: ruhsal bir arayış, geniş bir şefkat ya da ideal. Armağanı ilham verici bir vizyon; gölgesi gerçekle bağın zayıflaması ve fazla güvenmektir.',
        hard: 'İdeallerin ile gerçek imkânlar arasında bir sis olabilir: fazla güvenip aldanmak ya da bir inancın sorgulanması. Armağanı derin bir anlam arayışı; gölgesi hayalleri sınamadan büyütmektir.',
        soft: 'İnanç ve sezgi birbirini destekliyor olabilir: ruhsal bir bakış ve cömertlik sana doğal gelir. Armağanı yumuşak bir bilgelik; gölgesi gerçek dünyada pratik adım atmamaktır.'
      },
      Pluto: {
        conj: 'İnanç ve güç yan yana olabilir: büyük hedefler, derin bir ikna gücü ve dönüştürücü bir anlam arayışı. Armağanı kitleleri ya da kendini dönüştüren bir vizyon; gölgesi bir ideal uğruna her şeyi göze almaktır.',
        hard: 'Anlam arayışı ve güç mücadelesi çakışıyor olabilir: inançların sarsılır, büyük bir hedef bir krizle sınanır. Armağanı yeniden doğan bir inanç; gölgesi hırs ve bir fikre körü körüne bağlanmaktır.',
        soft: 'Derin bir inanç ve dönüşüm gücü birbirini destekleyebilir: zorlukları bir anlama bağlamak sana kolay gelir. Armağanı sabırlı bir vizyon; gölgesi büyük hedefi küçük adıma bölmemektir.'
      }
    },
    Saturn: {
      Uranus: {
        conj: 'Yapı ile özgürlük aynı noktada olabilir: düzeni korumak ile onu yıkmak arasında gerilim. Armağanı kalıcı bir yenilik; gölgesi katılık ile isyan arasında gidip gelmektir.',
        hard: 'Kural ile özgürlük çatışıyor olabilir: geleneksel bir yapı ile yenilik isteği birbirini zorlar. Armağanı yapıyı yenileyen bir esneklik; gölgesi her iki uca da sert davranmaktır.',
        soft: 'Düzen ve yenilik birbirini destekliyor olabilir: kuralları esneterek ilerlemek sana doğal gelir. Armağanı yenilikçi bir disiplin; gölgesi radikal bir değişimi gereğinden fazla ertelemektir.'
      },
      Neptune: {
        conj: 'Hayal ile gerçek arasındaki sınır sorgulanıyor olabilir: ideallerini somut bir yapıya dökmek ya da bir hayal kırıklığını taşımak. Armağanı hayali gerçeğe çevirme sabrı; gölgesi belirsizlik ve kaygıdır.',
        hard: 'İdeal ile gerçeklik arasında bir gerilim olabilir: bir hayalin sınanması, belirsiz bir korku ya da sorumluluk ile ilham arasında sıkışma. Armağanı ideali sağlam kılmak; gölgesi karamsarlık ya da kaçıştır.',
        soft: 'Hayal gücü ve disiplin birbirini tamamlıyor olabilir: bir fikri sabırla biçimlendirmek sana doğal gelir. Armağanı yapıcı bir hayal gücü; gölgesi hayalleri ertelemektir.'
      },
      Pluto: {
        conj: 'Yapı ve dönüşüm birbirine yakın olabilir: sert bir sınav ya da kalıcı bir yeniden kuruluş. Armağanı sarsılmaz bir dayanıklılık; gölgesi kontrol, katılık ve ağır bir iç baskıdır.',
        hard: 'Sorumluluk ve güç aynı yerde sınanıyor olabilir: bir yapının çözülmesi ya da bir otoriteyle zorlu yüzleşme. Armağanı yıkımdan kalıcı bir yapı kurmak; gölgesi sertlik ve kontrolü bırakamamaktır.',
        soft: 'Yapı ve dönüşüm gücü uyum içinde olabilir: uzun vadeli, derin bir emek sana doğal gelir. Armağanı kalıcı bir güç; gölgesi kontrolü elden bırakmamaktır.'
      }
    },
    Uranus: {
      Neptune: {
        conj: 'Yenilik ve hayal gücü aynı noktada buluşuyor olabilir: aynı kuşakla paylaşılan bir ideal ve vizyon. Armağanı ilham veren bir yenilik; gölgesi gerçekle bağın kopmasıdır.',
        hard: 'Kuşağın ortak ideali ile bireysel özgürlük arasında bir gerilim olabilir: yenilik ve ruhsallık birbirini zorlar. Armağanı yeni bir bakış; gölgesi dağınıklık ve belirsizliktir.',
        soft: 'Yenilik ve sezgi birbirini destekliyor olabilir: kuşakla paylaşılan bir ilham sana doğal gelir. Armağanı ortak bir vizyonu hissedebilmek; gölgesi pratik adımı atmamaktır.'
      },
      Pluto: {
        conj: 'Kuşağın ortak dönüşüm teması senin haritanda birleşiyor olabilir: köklü bir yenilik ve yeniden doğuş. Armağanı toplumsal bir değişimin içinde kendini bulmak; gölgesi aşırı radikal tutumdur.',
        hard: 'Özgürlük ve güç temaları birbirini zorlayabilir: kuşağın sarsıntıları ve bireysel değişim ihtiyacı aynı anda belirir. Armağanı köklü bir yenilenme; gölgesi kopuş ve yıkım eğilimidir.',
        soft: 'Yenilik ve dönüşüm uyum içinde olabilir: kuşağının köklü değişimlerine uyum sağlamak sana doğal gelir. Armağanı dönüşüme açıklık; gölgesi değişimi izleyip içinde yer almamaktır.'
      }
    },
    Neptune: {
      Pluto: {
        conj: 'Uzun dönemli ortak bir kuşak teması: ideal ve dönüşüm iç içe. Armağanı derin bir ruhsal yenilenme; gölgesi toplumsal bir hayalin kontrol ya da yanılsamaya dönüşmesidir.',
        hard: 'Kuşağın ortak idealleri ile derin dönüşüm teması birbirini zorlayabilir. Armağanı yeniden doğuşa açık bir ruh; gölgesi kayıp ve yanılsamayı karıştırmaktır.',
        soft: 'Hayal ve dönüşüm uyum içinde olabilir: ruhsal bir derinlik sana sakin biçimde işler. Armağanı kuşağın ortak ilhamını taşımak; gölgesi bunu kişisel hayata dökmemektir.'
      }
    }
  };

  // Yükselen ve MC ile sıkı açı (orb < 1°): ANGLE_PAIR[nokta][gezegen] = { conj, hard, soft }
  const ANGLE_PAIR = {
    ASC: {
      Sun: {
        conj: 'Güneş Yükselen’in tam üzerinde: insanlar seni ilk tanıdıklarında kimliğini ve iradeni hemen fark ediyor olabilir. Armağanı görünür bir canlılık; gölgesi her ortamda öne çıkma beklentisidir.',
        hard: 'Kim olduğun ile dünyaya nasıl göründüğün arasında bir sürtünme olabilir: kendini göstermek ile uyum sağlamak aynı anda istenir. Armağanı bu gerilimle netleşen bir kimlik; gölgesi rol yapmaya kaymaktır.',
        soft: 'İçindeki ben ile dışarıya yansıyan ben birbirine yakın olabilir: kendini doğal ve rahat sunarsın. Armağanı tutarlı bir duruş; gölgesi bu rahatlığı kendiliğinden sürecek sanmaktır.'
      },
      Moon: {
        conj: 'Ay Yükselen’de: duygu hâlin yüzüne ve tavrına hemen yansıyor olabilir; insanlar ruh hâlini çabuk okur. Armağanı doğal bir sıcaklık; gölgesi dış dünyanın ruh hâlini fazla üstlenmektir.',
        hard: 'İçinde hissettiğin ile dışarı verdiğin arasında bir ayrılık olabilir: duygunu saklayıp başka bir yüz sunarsın. Armağanı kendini koruma esnekliği; gölgesi gerçek ihtiyacı kimseye göstermemektir.',
        soft: 'Duygusal dünyan ile dış görünüşün uyumlu olabilir: insanlar yakınlığını rahatça hisseder. Armağanı güven veren bir yumuşaklık; gölgesi çevrenin ruh hâline fazla uyum sağlamaktır.'
      },
      Mercury: {
        conj: 'Merkür Yükselen’de: konuşma ve düşünme biçimin ilk izlenimin olabilir; insanlar seni önce sözünden tanır. Armağanı canlı bir iletişim; gölgesi dikkatin dağılması ve fazla konuşmaktır.',
        hard: 'Ne düşündüğün ile nasıl göründüğün farklı olabilir: kendini ifade ederken yanlış anlaşıldığını hissedersin. Armağanı kendini anlatma çabası; gölgesi savunmacı ya da aşırı açıklayıcı bir dildir.',
        soft: 'Kendini ifade etmek ve ilk izlenim bırakmak sana kolay gelebilir. Armağanı rahat bir sohbet tarzı; gölgesi yüzeyde kalan bir ilişkidir.'
      },
      Venus: {
        conj: 'Venüs Yükselen’de: çekici, yumuşak ve uyumlu bir ilk izlenim bırakıyor olabilirsin. Armağanı doğal bir cazibe; gölgesi herkes tarafından sevilmek isteyip net bir şey söyleyememektir.',
        hard: 'Sevilmek isteği ile kendini olduğu gibi göstermek arasında bir sürtünme olabilir: hoş görünmek için bir şey saklarsın. Armağanı incelik; gölgesi ilişkide ödün verip birikmesine izin vermektir.',
        soft: 'İlişki kurmak ve uyum sağlamak sana doğal gelir; insanlar seni kolayca benimser. Armağanı zarif bir yaklaşım; gölgesi hoşa gitmeyi gerçeği söylemenin önüne koymaktır.'
      },
      Mars: {
        conj: 'Mars Yükselen’de: doğrudan, hızlı ve cesur bir ilk izlenim bırakıyor olabilirsin. Armağanı girişkenlik; gölgesi sabırsızlık, sert bir ton ve çabuk alevlenmedir.',
        hard: 'Hızlı hareket etme isteğin ile dış koşullar arasında gerginlik olabilir: itiraz, rekabet ya da bedende sıkışmış bir gerginlik. Armağanı kendini savunma gücü; gölgesi kavgacı bir tavra kaymaktır.',
        soft: 'Cesaretin ve doğrudanlığın seni dışarıda iyi temsil ediyor olabilir: girişimler ve ilk adımlar kolay gelir. Armağanı güvenle öne çıkmak; gölgesi karşısındakini dinlemeden ilerlemektir.'
      },
      Jupiter: {
        conj: 'Jüpiter Yükselen’de: sıcak, iyimser ve cömert bir hava taşıyor olabilirsin; insanlar sana güvenir. Armağanı yayılan bir güven; gölgesi gösterişe ve fazla vaat etmeye kaymaktır.',
        hard: 'Kendini büyük göstermek ile gerçek imkânların arasında bir gerilim olabilir: abartı ya da fazla yüklenme. Armağanı geniş bir bakış; gölgesi ölçüyü kaçırmak ve ağırlaşmaktır.',
        soft: 'Fırsatlar ve destek, dışarıya yansıttığın havayla kolay çekiliyor olabilir. Armağanı rahat bir güven; gölgesi bunu hak edilmiş saymaktır.'
      },
      Saturn: {
        conj: 'Satürn Yükselen’de: ciddi, ölçülü ve mesafeli görünüyor olabilirsin; gerçekte olduğundan daha yaşlı ya da sorumlu hissettirebilirsin. Armağanı güven veren bir ağırbaşlılık; gölgesi kendini açmaktan çekinmektir.',
        hard: 'Kendini dünyaya sunarken bir engel ya da çekingenlik hissediyor olabilirsin: yeterince iyi görünüp görünmediğin sorusu. Armağanı zamanla gelen sağlam bir otorite; gölgesi sertlik ve geri çekilmedir.',
        soft: 'Ağırbaşlı ve güvenilir bir ilk izlenim bırakmak sana doğal gelebilir. Armağanı sabırlı bir duruş; gölgesi fazla temkinli ve mesafeli kalmaktır.'
      },
      Uranus: {
        conj: 'Uranüs Yükselen’de: özgün, farklı ve biraz öngörülemez bir havan olabilir; insanlar seni sıra dışı bulabilir. Armağanı bağımsız bir kimlik; gölgesi ani değişimler ve yakınlık kurmakta zorluktur.',
        hard: 'Kendini sunarken bir yanın uyum sağlamaya çalışırken öbür yanın isyan ediyor olabilir. Armağanı kalıpları sorgulayan bir cesaret; gölgesi gergin ve ani tepkilerdir.',
        soft: 'Farklı olmak ve kendi tarzını sergilemek sana zorlanmadan gelebilir. Armağanı özgün bir ilk izlenim; gölgesi her ortamda “farklı” kalmaya çalışmaktır.'
      },
      Neptune: {
        conj: 'Neptün Yükselen’de: belirsiz, yumuşak ve ilham veren bir havan olabilir; insanlar seni farklı farklı algılayabilir. Armağanı sezgi ve empati; gölgesi kendini tanımlamakta zorlanmak ve çevreye fazla uyum sağlamaktır.',
        hard: 'Kim olduğun ve nasıl göründüğün konusunda bir sis olabilir: kendi sınırlarını netleştirmek zor gelir. Armağanı çok yönlü bir duyarlılık; gölgesi kimliğin bulanıklaşması ve kaçıştır.',
        soft: 'Yumuşak ve sezgisel bir havan olabilir: insanlar sana rahatça açılır. Armağanı empatik bir yakınlık; gölgesi çevrenin hayallerini üstlenmektir.'
      },
      Pluto: {
        conj: 'Plüton Yükselen’de: yoğun, etkileyici ve derin bir ilk izlenim bırakıyor olabilirsin. Armağanı sarsılıp yeniden doğma gücü; gölgesi kontrol ve sırların etrafında bir mesafedir.',
        hard: 'Kendini sunarken bir güç gerilimi yaşıyor olabilirsin: karşındakini etkilemek ya da kendini korumak. Armağanı yoğun bir irade; gölgesi korunma amaçlı sertlik ve gizlenmedir.',
        soft: 'Yoğun ve derin bir hava sana ağır gelmeden, doğal bir çekim olarak yansıyabilir. Armağanı sakin bir güç; gölgesi içini kimseye göstermemektir.'
      }
    },
    MC: {
      Sun: {
        conj: 'Güneş MC’de: kimliğin ve kariyerin iç içe olabilir; yaptığın işte “ben buradayım” demek sana önemli gelir. Armağanı görünür bir hedef; gölgesi tanınma ve onay arayışının işi yönlendirmesidir.',
        hard: 'Kim olduğun ile toplumdaki yerin arasında bir gerilim olabilir: istenilen rol ile kendi yönün çatışabilir. Armağanı emekle şekillenen bir yol; gölgesi onay için kendinden ödün vermektir.',
        soft: 'Kimliğin ile mesleki yön uyumlu işleyebilir: yaptığın işte kendin olabilirsin. Armağanı kendini ifade eden bir kariyer; gölgesi bu rahatlığı sorgulamamaktır.'
      },
      Moon: {
        conj: 'Ay MC’de: duygusal ihtiyaçların ve halkla ilişkin kariyerinde öne çıkıyor olabilir; bakım, hizmet ya da halkı ilgilendiren alanlar çekici. Armağanı insanlara dokunan bir iş; gölgesi duygusal dalgalanmaların itibara yansımasıdır.',
        hard: 'Ev ya da aile ile kariyer arasında bir gerilim olabilir: biri öncelik kazanınca öbürü ihmal edilmiş hissedilir. Armağanı iki alanı bilinçle dengelemek; gölgesi suçluluk ve kendini bölmektir.',
        soft: 'Duygusal sezgin kariyerini destekliyor olabilir: insanların ne istediğini sezmek işine yarar. Armağanı doğal bir ilgi ve bakım; gölgesi duygusal tatmini işte aramaktır.'
      },
      Mercury: {
        conj: 'Merkür MC’de: iletişim, yazı, ticaret ya da öğretme mesleki yönünde belirgin olabilir. Armağanı ifade becerisi ve esneklik; gölgesi çok işe dağılmak ve imza atmamaktır.',
        hard: 'Düşüncelerin ile mesleki beklentiler arasında bir gerilim olabilir: sözünün yanlış anlaşılması ya da bir iş yükünün zihni yorması. Armağanı kendini sürekli geliştirmek; gölgesi aşırı çalışmaktır.',
        soft: 'Zihinsel becerilerin kariyerini destekliyor olabilir: anlatmak, yazmak ve bağlantı kurmak işine yarar. Armağanı çok yönlülük; gölgesi derinleşmeden yüzeyde kalmaktır.'
      },
      Venus: {
        conj: 'Venüs MC’de: estetik, ilişki ya da uyum gerektiren bir alan kariyerinde çekici olabilir. Armağanı çekicilik ve diplomasi; gölgesi çatışmadan kaçınıp net karar vermemektir.',
        hard: 'Sevgi ya da zevk ile kariyer arasında bir gerilim olabilir: hoş görünmek ve istediğini yapmak arasında seçim. Armağanı işi güzelleştirme çabası; gölgesi onay için ödün vermektir.',
        soft: 'İlişki kurmak ve uyum sağlamak kariyerine yardımcı olabilir: insanlar seninle çalışmaktan hoşlanır. Armağanı doğal bir cazibe; gölgesi kolay kabulle yetinmektir.'
      },
      Mars: {
        conj: 'Mars MC’de: girişkenlik, rekabet ve mücadele kariyerinde belirgin olabilir; hızlı hareket etmeyi ve liderlik almayı seversin. Armağanı kararlı bir girişim; gölgesi sabırsızlık ve otoriteyle sürtüşmedir.',
        hard: 'Mesleki yönde sürtüşme ya da engeller olabilir: bir otoriteyle çatışma, rekabet ya da aşırı yüklenme. Armağanı zorlukta güçlenen bir irade; gölgesi öfke ve tükenmişliktir.',
        soft: 'Girişkenliğin ve cesaretin kariyerinde işine yarıyor olabilir: harekete geçmek sana kolay gelir. Armağanı verimli bir tempo; gölgesi rekabeti gereksiz yere büyütmektir.'
      },
      Jupiter: {
        conj: 'Jüpiter MC’de: kariyerinde büyüme, fırsat ve itibar eğilimi olabilir; öğretme, hukuk, yayın ya da yurtdışı bağlantılar çekici. Armağanı geniş bir vizyon; gölgesi abartı ve ölçüsüz üstlenmedir.',
        hard: 'Kariyer hedeflerin ile imkânlar arasında bir gerilim olabilir: fazla iddialı hedefler ya da fırsatı kullanırken ölçüyü kaçırma. Armağanı büyük düşünmek; gölgesi taşınamayacak sorumluluk almaktır.',
        soft: 'Fırsatlar ve destek mesleki yolunda kolay açılıyor olabilir: bir yardım eli ya da uygun bir zamanlama. Armağanı iyimser bir ilerleme; gölgesi kendiliğinden gelecek diye beklemektir.'
      },
      Saturn: {
        conj: 'Satürn MC’de: kariyerin ciddi, sorumluluk yüklü ve yavaş ama kalıcı kurulan bir yapı olabilir. Armağanı uzun vadeli bir otorite; gölgesi iş yükünün ve “yeterli olamama” baskısının ağırlaşmasıdır.',
        hard: 'Mesleki yönde engeller, gecikmeler ya da otorite figürleriyle gerilim olabilir: ilerlemek için fazla emek gerekir. Armağanı sabırla kazanılan bir saygınlık; gölgesi başarıyı hak etmediğini düşünmektir.',
        soft: 'Disiplinli ve düzenli çalışma kariyerine kalıcı bir zemin sağlıyor olabilir. Armağanı güvenilir bir itibar; gölgesi iş ile hayatı dengelemeyi ertelemektir.'
      },
      Uranus: {
        conj: 'Uranüs MC’de: kariyerin sıra dışı, değişken ve özgün olabilir; sabit bir kalıba sığmamak istersin. Armağanı yenilikçi bir yol; gölgesi ani iş değişiklikleri ve istikrarsızlıktır.',
        hard: 'Mesleki yönde beklenmedik değişimler olabilir: bir işin aniden bitmesi ya da yönünü değiştirmek isteme. Armağanı yenilenme cesareti; gölgesi kurumsal yapıya uyumsuzluktur.',
        soft: 'Farklı ve yenilikçi bir yol kariyerine kolay açılıyor olabilir: teknoloji ya da toplumsal bir alan. Armağanı özgür bir iş biçimi; gölgesi bir şeyi sonuna kadar götürmemektir.'
      },
      Neptune: {
        conj: 'Neptün MC’de: kariyerin sanat, şefkat, ruhsallık ya da belirsiz sınırlı bir alanla ilişkili olabilir; yönün bazen net olmayabilir. Armağanı ilham veren bir iş; gölgesi hedef belirsizliği ve idealize edilen bir rolde kaybolmaktır.',
        hard: 'Mesleki yönde bir sis olabilir: ne yapmak istediğini bilmemek ya da bir hayal kırıklığı. Armağanı derin bir anlam arayışı; gölgesi kaçış ve kararsızlıktır.',
        soft: 'Yaratıcılık ve sezgi kariyerini yumuşakça besliyor olabilir. Armağanı ilham veren bir yol; gölgesi hayalleri pratik adımlara dökmemektir.'
      },
      Pluto: {
        conj: 'Plüton MC’de: kariyerinde güç, dönüşüm ve derinlik teması olabilir; araştırma, kriz yönetimi ya da yeniden yapılandırma çekici. Armağanı etkili ve dönüştürücü bir rol; gölgesi güç mücadeleleri ve kontrol ihtiyacıdır.',
        hard: 'Mesleki yönde yoğun güç gerilimleri olabilir: bir yapıdan çıkmak ya da otorite ile sert bir yüzleşme. Armağanı krizden yeniden doğma; gölgesi güç kavgasında kendini aşındırmaktır.',
        soft: 'Derin bir irade ve dönüştürme gücü kariyerine sessizce eşlik ediyor olabilir. Armağanı sabırlı bir etki; gölgesi gücü kullanmaktan kaçınmaktır.'
      }
    }
  };

  // Kuzey Düğüm ve Kiron ile sıkı açı (orb < 1°): NODE_PAIR[nokta][gezegen] = { conj, hard, soft }
  const NODE_PAIR = {
    NorthNode: {
      Sun: {
        conj: 'Kimliğin ve iraden büyüme yönünün taşıyıcısı olabilir: kendin olmayı ne kadar cesaretle sürdürürsen yol o kadar açılır. Armağanı yönünü tanıyan bir özgüven; gölgesi alıştığın rolde kalıp çağrıyı ertelemektir.',
        hard: 'Bildiğin ve konforlu olduğun kimlik ile seni çağıran yön arasında bir sürtünme olabilir. Armağanı bu gerilimle netleşen bir hedef; gölgesi eski role son bir kez daha sarılmaktır.',
        soft: 'Kim olduğun ile gitmek istediğin yön arasında bir uyum olabilir; ilerlemek zorlanmadan gelebilir. Armağanı doğal bir yönelim; gölgesi bu kolaylığı sınamadan kullanmaktır.'
      },
      Moon: {
        conj: 'Duygusal ihtiyaçların büyüme yönünle iç içe olabilir: bakım vermek, bağ kurmak ve ait olmak seni çağıran alanın parçası. Armağanı sıcak bir bağ yeteneği; gölgesi geçmişin duygusal alışkanlıklarına dönmektir.',
        hard: 'Alışılmış duygusal güvenlik ile gitmen gereken yön birbirini zorluyor olabilir: rahat olan seni durdurur, çağıran ise huzursuz eder. Armağanı duygusal olgunlaşma; gölgesi eski güvenliğe geri çekilmektir.',
        soft: 'Duygusal sezgin seni doğru yöne yumuşakça taşıyor olabilir. Armağanı iç sesine güvenmek; gölgesi çağrıyı fark etmeden akıp gitmektir.'
      },
      Mercury: {
        conj: 'Düşünme ve anlatma biçimin büyüme yönünün parçası olabilir: öğrenmek, yazmak ve bağlantı kurmak seni ileri taşır. Armağanı sözün yönlendirici gücü; gölgesi konuşmayı yapmanın yerine koymaktır.',
        hard: 'Bildiğin ve ustalaştığın düşünce kalıpları ile seni çağıran yeni bakış birbirini zorluyor olabilir. Armağanı kendini sorgulayan bir zihin; gölgesi eski fikre inatla tutunmaktır.',
        soft: 'Fikirlerin ve iletişimin büyüme yönünü destekliyor olabilir; doğru insanlarla doğru sözü bulmak kolay gelir. Armağanı akıcı bir yönelim; gölgesi sözle yetinip adım atmamaktır.'
      },
      Venus: {
        conj: 'Sevgi, değer ve uyum büyüme yönünle iç içe olabilir: ilişkiler ve güzellik seni ileri taşır. Armağanı yönünü sevgiyle bulmak; gölgesi uyum uğruna kendi yönünü ertelemektir.',
        hard: 'Bildiğin sevgi kalıpları ile seni çağıran yön arasında bir gerilim olabilir: rahat ilişkiler büyütmez, büyüten ilişki rahatsız eder. Armağanı değer duygunu yeniden kurmak; gölgesi bildik olana geri dönmektir.',
        soft: 'İlişkilerin ve zevklerin seni doğru yöne taşıyor olabilir. Armağanı yumuşak bir ilerleyiş; gölgesi hoş olanı büyütenle karıştırmaktır.'
      },
      Mars: {
        conj: 'Cesaret ve girişim büyüme yönünle birleşiyor olabilir: harekete geçtiğin yerde yol açılır. Armağanı yönünü eylemle bulmak; gölgesi acele edip kendi yerine başkasının yolunda koşmaktır.',
        hard: 'Eylem tarzın ile seni çağıran yön birbirini zorluyor olabilir: alışık olduğun savaş biçimi artık seni büyütmez. Armağanı gücü yeni bir amaca çevirmek; gölgesi eski mücadelede ısrar etmektir.',
        soft: 'Harekete geçme gücün büyüme yönünle uyumlu olabilir; doğru yöne atılmak zor gelmez. Armağanı yönlü bir cesaret; gölgesi kolaylığa güvenip hedefi netleştirmemektir.'
      },
      Jupiter: {
        conj: 'İnanç ve genişleme büyüme yönünün kendisi olabilir: öğrenmek, öğretmek ve ufku açmak seni çağırıyor. Armağanı anlamlı bir yön; gölgesi büyük hedeflere bakıp bugünü atlamaktır.',
        hard: 'Bildiğin inançlar ile seni çağıran yön arasında bir gerilim olabilir: dünya görüşünün sorgulanması gerekebilir. Armağanı genişleyen bir bakış; gölgesi eski anlam sistemine tutunmaktır.',
        soft: 'İnancın ve fırsatların seni doğru yöne taşıyor olabilir; destek geldiğinde ilerlemek kolay. Armağanı güvenli bir genişleme; gölgesi desteği hafife almaktır.'
      },
      Saturn: {
        conj: 'Sorumluluk ve emek büyüme yönünün parçası olabilir: sabırla kurulan şey seni çağırdığın yere götürür. Armağanı olgunlaşan bir yön; gölgesi yükü fazla büyütüp adımı geciktirmektir.',
        hard: 'Güvenli olan yapılar ile seni çağıran yön birbirini zorluyor olabilir: bildik disiplin artık yetmeyebilir. Armağanı yapıyı yenilemek; gölgesi korkuyla yerinde saymaktır.',
        soft: 'Disiplin ve düzen büyüme yönünü destekliyor olabilir; sabırlı adımlar seni doğru yere taşır. Armağanı güvenilir bir ilerleme; gölgesi esnemeyi unutmaktır.'
      },
      Uranus: {
        conj: 'Özgürlük ve yenilik büyüme yönünle birleşiyor olabilir: kalıbı bozduğun yerde yol açılır. Armağanı özgün bir yön; gölgesi sürekli değişimi büyümeyle karıştırmaktır.',
        hard: 'Bağımsızlık isteğin ile seni çağıran yön arasında bir gerilim olabilir: ani kopuşlar gerekeni getirmez. Armağanı kalıbı bilinçle yenilemek; gölgesi her şeyi bir anda bırakmaktır.',
        soft: 'Yenilik ve farklılık seni doğru yöne taşıyor olabilir. Armağanı esnek bir ilerleyiş; gölgesi yeniye atılıp derinleşmemektir.'
      },
      Neptune: {
        conj: 'Sezgi ve ruhsal arayış büyüme yönünün parçası olabilir: şefkat ve hayal gücü seni çağırdığın yere götürür. Armağanı ilham veren bir yön; gölgesi yönü hayalde bırakıp somutlaştırmamaktır.',
        hard: 'İdealler ile seni çağıran gerçek yön birbirini zorluyor olabilir: sis ve kaçış yolu bulandırır. Armağanı hayalini gerçekle sınamak; gölgesi belirsizlikte oyalanmaktır.',
        soft: 'Sezgin ve şefkatin seni doğru yöne taşıyor olabilir. Armağanı ince bir yönelim; gölgesi sezgiyi eyleme dökmeden beklemektir.'
      },
      Pluto: {
        conj: 'Dönüşüm ve güç büyüme yönünün kendisi olabilir: derin bir yeniden yapılanma seni çağırdığın yere götürür. Armağanı yoğun bir amaç duygusu; gölgesi kontrolü elde tutmaktır.',
        hard: 'Bildiğin güç biçimleri ile seni çağıran yön arasında bir gerilim olabilir: eski yapı çözülür, yenisi henüz oturmaz. Armağanı krizden yön çıkarmak; gölgesi bırakmaya direnmektir.',
        soft: 'Derin bir dönüşüm gücü büyüme yönünü destekliyor olabilir. Armağanı sakin bir yeniden doğuş; gölgesi dönüşümü ertelemektir.'
      }
    },
    Chiron: {
      Sun: {
        conj: 'En hassas noktan kimlik ve özgüvenle iç içe olabilir: “yeterince ben olabildim mi” sorusu hayatın içinde yeniden belirir. Armağanı kendini bulmuş birinin başkalarına yol gösterebilmesi; gölgesi kırılganlığı güçle örtmektir.',
        hard: 'Kendini gösterme isteğin ile eski bir yara birbirine değiyor olabilir: görünür olmak incinme riskini de getirir. Armağanı bu yarayı bilinçle taşımak; gölgesi saklanmak ya da fazla kanıtlamaya çalışmaktır.',
        soft: 'Kimliğin ile hassas noktan arasında bir uyum olabilir: kırılganlığını kabul etmek sana daha kolay gelir. Armağanı sahici bir şefkat; gölgesi konuyu hiç açmamaktır.'
      },
      Moon: {
        conj: 'Duygusal güvenlik hassas noktanla iç içe olabilir: bakım görmek ve vermek konusu eski bir yarayı hatırlatır. Armağanı başkalarının duygusunu anlamak; gölgesi ihtiyacını gizleyip bakım vermeye sığınmaktır.',
        hard: 'Güvende hissetme ihtiyacın ile eski bir yara birbirini sınıyor olabilir: yakınlık hem çeker hem korkutur. Armağanı duygusal bir olgunluk; gölgesi tetiklendiğinde geri çekilmektir.',
        soft: 'Duygusal dünyan hassas noktana yumuşak bir alan açıyor olabilir: kırılganlığını paylaşmak iyileştirir. Armağanı güven veren bir sıcaklık; gölgesi yaranın varlığını yok saymaktır.'
      },
      Mercury: {
        conj: 'Söz ve düşünce hassas noktanla iç içe olabilir: anlaşılmama ya da yeterince “akıllı” bulunmama yarası. Armağanı şifa veren bir söz; gölgesi susmak ya da fazla açıklamaktır.',
        hard: 'Düşündüklerin ile eski bir yara birbirini sınıyor olabilir: konuşmak ya da yazmak bir yerde tetikleyici. Armağanı yarayı dile dökmek; gölgesi söylemekten kaçınmaktır.',
        soft: 'Anlatmak ve yazmak yaranı yumuşatabilir: kırılganlığını sözle işlemek sana iyi gelir. Armağanı iyileştirici bir iletişim; gölgesi derin olanı hafif bir dille geçmektir.'
      },
      Venus: {
        conj: 'Sevgi ve öz değer hassas noktanla iç içe olabilir: sevilmeye değer görülmeme yarası ilişkilerde yeniden belirebilir. Armağanı başkasının değerini görmek; gölgesi sevilmek için fazla vermektir.',
        hard: 'Sevgiye açılmak ile eski bir yara birbirini sınıyor olabilir: yakınlık istediğinde incinme korkusu araya girer. Armağanı ilişkide kendine şefkat; gölgesi geri çekilmek ya da fazla beklemektir.',
        soft: 'Sevgi ve yakınlık yaranı yumuşatıyor olabilir: ilişkilerde kırılganlığını paylaşmak kolay gelir. Armağanı şefkatli bir bağ; gölgesi eski yarayı hiç konuşmamaktır.'
      },
      Mars: {
        conj: 'Eylem ve öfke hassas noktanla iç içe olabilir: kendini savunma ya da harekete geçme yarası. Armağanı başkasının sınırını korumak; gölgesi öfkeyi içe çevirmek ya da yanlış kişiye yöneltmektir.',
        hard: 'Harekete geçme isteğin ile eski bir yara çatışıyor olabilir: bir şey istediğinde geçmişteki bir sınanma yeniden tetiklenir. Armağanı yarayı bilerek eyleme geçmek; gölgesi öfke patlaması ya da donup kalmaktır.',
        soft: 'Gücün ve cesaretin yaranı iyileştirmeye yardım ediyor olabilir: harekete geçmek kırılganlığı azaltır. Armağanı koruyucu bir güç; gölgesi güçle yaranın varlığını örtmektir.'
      },
      Jupiter: {
        conj: 'İnanç ve anlam hassas noktanla iç içe olabilir: güvenin kırıldığı bir yer ya da “şansım yok” duygusu. Armağanı başkalarına umut vermek; gölgesi fazla vaat edip kendi yarasını küçümsemektir.',
        hard: 'Büyüme isteğin ile eski bir yara birbirini sınıyor olabilir: umut ettiğin yerde kırgınlık da belirir. Armağanı yarayla birlikte genişlemek; gölgesi iyimserlikle derinliği geçiştirmektir.',
        soft: 'İnanç ve fırsatlar yaranı yumuşatıyor olabilir: anlam bulmak iyileştirir. Armağanı geniş bir şefkat; gölgesi yarayı bir hikâyeye çevirip yaşamamaktır.'
      },
      Saturn: {
        conj: 'Sorumluluk ve sınır hassas noktanla iç içe olabilir: “yeterli olamama” ya da erken yüklenmiş ağır bir yük. Armağanı yaradan doğan ustalık; gölgesi kendine karşı sertlik ve yardım istememektir.',
        hard: 'Sorumluluklar ile eski bir yara birbirini sınıyor olabilir: yük arttığında yara da yeniden uyanır. Armağanı kendine daha merhametli bir yapı kurmak; gölgesi fazla yüklenip tükenmektir.',
        soft: 'Disiplin ve düzen yaranı taşımayı kolaylaştırıyor olabilir. Armağanı yapıcı bir şifa; gölgesi duyguyu işlemeden sadece çalışmaktır.'
      },
      Uranus: {
        conj: 'Farklılık ve özgürlük hassas noktanla iç içe olabilir: dışlanma ya da “fazla farklıyım” duygusu. Armağanı farklı olanlara yol göstermek; gölgesi kopuşla yarayı kapatmaya çalışmaktır.',
        hard: 'Bağımsızlık isteğin ile eski bir yara çatışıyor olabilir: ani kopuşlar yarayı derinleştirebilir. Armağanı yarayla barışarak özgürleşmek; gölgesi yakınlıktan kaçmaktır.',
        soft: 'Farklı olmak yaranı yumuşatıyor olabilir: kendi tarzını kabul etmek iyileştirir. Armağanı özgün bir şifa; gölgesi yakın bağı hep ertelemektir.'
      },
      Neptune: {
        conj: 'Sezgi ve ruhsal duyarlılık hassas noktanla iç içe olabilir: sınırların bulanıklaştığı, kendini feda ettiğin ya da çaresiz kaldığın yer. Armağanı derin bir şefkat; gölgesi başkasının yarasında kaybolmaktır.',
        hard: 'İdealler ile eski bir yara birbirini sınıyor olabilir: hayal kırıklığı yarayı yeniden açar. Armağanı yarayı sezgiyle anlamak; gölgesi kaçış ve yanılsamadır.',
        soft: 'Şefkat ve sezgi yaranı yumuşatıyor olabilir: ruhsal bir pratik ya da sanat iyileştirir. Armağanı ince bir iyileştirici yeti; gölgesi sınır koymadan herkese şifa olmaya çalışmaktır.'
      },
      Pluto: {
        conj: 'Güç ve dönüşüm hassas noktanla iç içe olabilir: yoğun bir kayıp, kontrol ya da güçsüzlük yarası. Armağanı derinden dönüştürücü bir şifa; gölgesi yarayı güçle bastırmaktır.',
        hard: 'Güç ve kontrol konuları eski bir yarayı yeniden uyandırıyor olabilir. Armağanı krizden anlam çıkarmak; gölgesi kontrolü yaranın üstüne örtmektir.',
        soft: 'Derin bir iç güç yaranı sakince dönüştürüyor olabilir. Armağanı sessiz bir iyileşme; gölgesi derinde olanı hiç açmamaktır.'
      }
    }
  };

  // ------------------------------------------------------------------ natal yorum (kart anatomisi: bible 4.1)
  const CANON = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'];
  const canonIdx = k => { const i = CANON.indexOf(k); return i < 0 ? 100 : i; };
  const KIND_OF = { conj: 'conj', sq: 'hard', opp: 'hard', sext: 'soft', tri: 'soft' };
  const ASP_REF = { conj: 'kavuşum', sext: 'sekstil', sq: 'kare', tri: 'üçgen', opp: 'karşıt açı', qx: 'kuinkunks' };
  const firstSent = t => { const m = String(t).match(/^.+?[.!?](?=\s|$)/); return m ? m[0] : t; };

  // ---- Yorum hiyerarşisi (bible 2.7): her gezegen kartı puanlanır; ilk 3 ana tema, sonraki 5 eşlikçi, kalanı ayrıntı.
  // Ağırlıklar ilk taslaktır (bible 2.7 puan tablosu). “Sentez’de aynı temayı gösteren ek katman” henüz bağlı değil.
  const RANK_CLASSES = ['main', 'main', 'main', 'comp', 'comp', 'comp', 'comp', 'comp'];
  function rankSignals(n) {
    if (n._rank) return n._rank;
    const keys = CANON.filter(k => n.pts[k]);
    const sc = {}, asp = {}, ang = {}, dig = {}, why = {};
    keys.forEach(k => { sc[k] = 0; asp[k] = 0; ang[k] = 0; dig[k] = 0; why[k] = []; });
    const LIGHTS = ['Sun', 'Moon', 'ASC', 'MC'];
    for (const a of n.aspects) {
      if (a.dev >= 4) continue;
      let p = a.dev < 1 ? 4 : a.dev < 2 ? 2 : 1;
      if (LIGHTS.includes(a.a) || LIGHTS.includes(a.b)) p *= 1.5;
      for (const [k, o] of [[a.a, a.b], [a.b, a.a]]) if (sc[k] !== undefined) { sc[k] += p; asp[k] += p; why[k].push({ t: 'asp', o, asp: a.asp, dev: a.dev, p }); }
    }
    const PL = keys.filter(k => k !== 'NorthNode' && k !== 'Chiron');
    const byHouse = {}, bySign = {};
    PL.forEach(k => { const pt = n.pts[k]; (byHouse[pt.house] = byHouse[pt.house] || []).push(k); (bySign[pt.sign] = bySign[pt.sign] || []).push(k); });
    keys.forEach(k => {
      const pt = n.pts[k], d = n.dig[k];
      if ([1, 4, 7, 10].includes(pt.house)) { sc[k] += 2; ang[k] = 2; why[k].push({ t: 'angular' }); }
      if ((byHouse[pt.house] || []).length >= 3 && PL.includes(k)) { sc[k] += 3; why[k].push({ t: 'stellium' }); }
      else if ((bySign[pt.sign] || []).length >= 3 && PL.includes(k)) { sc[k] += 3; why[k].push({ t: 'stellium' }); }
      if (d && (d.domicile || d.exalt || d.detriment || d.fall)) { sc[k] += 2; dig[k] = 2; why[k].push({ t: 'dignity', d }); }
      if (k === n.chartRuler) { sc[k] += 2; why[k].push({ t: 'ruler' }); }
      if (k === (n.isDay ? 'Sun' : 'Moon')) { sc[k] += 2; why[k].push({ t: 'sect' }); }
    });
    // Eşit puanda sıra: açı > köşe ev > onur durumu > kanonik sıra (bible 2.7)
    const order = keys.slice().sort((x, y) => (sc[y] - sc[x]) || (asp[y] - asp[x]) || (ang[y] - ang[x]) || (dig[y] - dig[x]) || (canonIdx(x) - canonIdx(y)));
    const cls = {};
    order.forEach((k, i) => { cls[k] = RANK_CLASSES[i] || 'detail'; });
    // Orbu 1°'nin altındaki açının anlatılacağı ilk kart “ayrıntı” kalamaz: en az eşlikçi olur (bible 2.3: en sıkı açı kartta yer alır).
    for (const a of n.aspects) {
      if (a.dev >= 1) continue;
      const first = [a.a, a.b].filter(k => order.includes(k)).sort((x, y) => order.indexOf(x) - order.indexOf(y))[0];
      if (first && cls[first] === 'detail') cls[first] = 'comp';
    }
    const res = { order, score: sc, cls, why };
    try { Object.defineProperty(n, '_rank', { value: res, enumerable: false, configurable: true }); } catch (e) { /* donmuş nesne: önbelleksiz */ }
    return res;
  }
  const lcFirst = t => t.charAt(0).toLocaleLowerCase('tr-TR') + t.slice(1);
  // ---- Açı yorumunun 2. ve 4. seviyesi (bible 2.8): burç çiftinin element ve niteliği, açının kendi dinamiği.
  const EL_NAME = ['ateş', 'toprak', 'hava', 'su'], MOD_NAME = ['öncü', 'sabit', 'değişken'];
  // anahtar: küçük element no + büyük element no (0 ateş, 1 toprak, 2 hava, 3 su)
  const ELEMENT_PAIR = {
    '00': 'ikisi de ateş burcunda: tepki hızlı ve istekli, ama ikisi de beklemeyi sevmez',
    '01': 'ateş ile toprak: biri harekete geçmek, öteki somut sonuç görmek ister',
    '02': 'ateş ile hava: fikir ile istek birbirini kolayca besler, yeter ki biri diğerini söndürmesin',
    '03': 'ateş ile su: biri hızla atılır, öteki hissederek ilerler; ikisi arasında bir ritim aranır',
    '11': 'ikisi de toprak burcunda: sağlam ve yavaş, ama değişime geç açılır',
    '12': 'toprak ile hava: biri uygulamak, öteki düşünmek ister; fikir ile pratik arasında köprü gerekir',
    '13': 'toprak ile su: duygu ile emek birbirini besler, kolayca derinleşir',
    '22': 'ikisi de hava burcunda: düşünce ve söz öne çıkar, hissetmek geri planda kalabilir',
    '23': 'hava ile su: biri mesafeden düşünür, öteki derinden hisseder',
    '33': 'ikisi de su burcunda: duygu geçişkendir, sınırı çizmek zorlaşabilir'
  };
  const MODALITY_PAIR = {
    '00': 'ikisi de öncü burçta: başlatmak kolay, sürdürmek zor olabilir',
    '01': 'öncü ile sabit: biri başlatır, öteki tutunur',
    '02': 'öncü ile değişken: biri yön verir, öteki uyum sağlar',
    '11': 'ikisi de sabit burçta: iç tartışma kolay yumuşamayabilir, ikisi de fikrini zor değiştirir',
    '12': 'sabit ile değişken: biri direnir, öteki esner',
    '22': 'ikisi de değişken burçta: uyum güçlü, ama odak dağılabilir'
  };
  const ASPECT_DYN = {
    conj: 'Kavuşumda iki ilke ayrı iki ses gibi değil, tek bir ses gibi çalışır.',
    sext: 'Sekstilde iki ilke kolayca el sıkışır, ama fırsat kendiliğinden kullanılmaz.',
    sq: 'Karede iki ilke birbirini sürtünmeyle harekete geçirir.',
    tri: 'Üçgende iki ilke sürtünmesiz akar; bu kolaylık fark edilmeden geçip gidebilir.',
    opp: 'Karşıtlıkta iki ilke birbirinin aynası olur; denge, ikisini de görmekten geçer.',
    qx: 'Kuinkunksta iki ilke birbirini doğrudan anlamaz; ince ayar gerekir.'
  };
  function signLevel(n, a, b) {
    const sa = n.pts[a] && n.pts[a].sign, sb = n.pts[b] && n.pts[b].sign;
    if (sa == null || sb == null) return '';
    if (sa === sb) return `${NAME[a]} ile ${NAME[b]} aynı burçta: aynı dili konuştukları için kolay anlaşırlar, ama birbirinin kör noktasını görmeyebilirler.`;
    const key = f => { const x = [f(sa), f(sb)].sort((u, v) => u - v); return '' + x[0] + x[1]; };
    const e = ELEMENT_PAIR[key(v => v % 4)], m = MODALITY_PAIR[key(v => v % 3)];
    return e && m ? `${NAME[a]} ile ${NAME[b]} arasında burç düzeyinde ${e}; ${m}.` : '';
  }
  // ---- Açı yorumunun 5–7. seviyesi (bible 2.8, 2.9a; kaynak: Blaschke, bkz. bible 10)
  // Hız sırası: soldaki hızlı (klasik Keldani sıra). Düğüm ve Kiron ortalama hızlarına göre araya girer; Yükselen ve MC referans (yavaş) uçtur.
  const SPEED_ORDER = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'NorthNode', 'Saturn', 'Chiron', 'Uranus', 'Neptune', 'Pluto', 'ASC', 'MC'];
  const PHASE8_NAME = ['Yeni Ay', 'Hilal', 'İlk dördün', 'Şişkin Ay', 'Dolunay', 'Yayılan Ay', 'Son dördün', 'Balsamik Ay'];
  const PHASE8_TXT = [
    'bu tema henüz biçim arıyor, bir şeyi başlatma dürtüsü gibi yaşanıyor olabilir',
    'bu tema bir çağrı gibi yaşanıyor, ona kulak verdikçe yol açılıyor olabilir',
    'bu tema dış engelleri aşarak ilerlemeyi gerektiriyor olabilir',
    'bu temada anlam ve aydınlanma arayışı öne çıkıyor olabilir',
    'bu tema başkalarının aynasında netleşiyor, paylaştıkça farkındalık getiriyor olabilir',
    'öğrendiklerini özümseyip başkalarıyla paylaşmak bu temayı rahatlatıyor olabilir',
    'bu tema içsel dirençlerle yüzleşmeyi ve eskiyi gözden geçirmeyi gerektiriyor olabilir',
    'bu temada olgunlaşma, bırakma ve bir sonraki döngüye hazırlanma öne çıkıyor olabilir'
  ];
  // Yavaş gezegenden hızlı gezegene ileri ölçülen ayrıma göre evre: 0–180° artan, 180–360° azalan; sekiz evre 45°'lik adımlarla.
  // (Sitedeki Ay evresi kartlarının sınırları ortalı; burada kaynaktaki gibi 0°'den başlar, yalnız adlar aynıdır.)
  function aspectPhase(n, a) {
    const ia = SPEED_ORDER.indexOf(a.a), ib = SPEED_ORDER.indexOf(a.b);
    if (ia < 0 || ib < 0 || ia === ib || (ia > 11 && ib > 11)) return null;
    const slow = ia > ib ? a.a : a.b, fast = slow === a.a ? a.b : a.a;
    const pS = n.pts[slow], pF = n.pts[fast];
    if (!pS || !pF) return null;
    const sep = C.norm(pF.lon - pS.lon);
    return { slow, fast, sep, waxing: sep < 180, p8: Math.min(7, Math.floor(sep / 45)) };
  }
  // 5, 6 ve 7. seviye tek “dinamik” cümlede (bible 2.8). Yaklaşan/ayrılan bilgisini motor verir (applying; Yükselen/MC için null).
  function dynamicLine(n, a) {
    const ph = aspectPhase(n, a);
    if (!ph) return '';
    const parts = [`${PHASE8_NAME[ph.p8]} evresinde olduğu için ${PHASE8_TXT[ph.p8]}`];
    if (a.applying === true) parts.push(`açı henüz tam kapanmadı (${num(a.dev)}°), bu yüzden yoğunlaşıyor olabilir`);
    else if (a.applying === false) parts.push(`açı tam noktasını geçti (${num(a.dev)}°), bu yüzden yoğunluk boşalıyor olabilir`);
    const skip = ['NorthNode', 'ASC', 'MC'];
    if (!skip.includes(a.a) && !skip.includes(a.b)) {
      const ra = n.pts[a.a] && n.pts[a.a].retro, rb = n.pts[a.b] && n.pts[a.b].retro;
      if (ra && rb) parts.push('ikisi de geri harekette, yani bu kalıp uzun süredir sürdürdüğün tanıdık bir kalıbın devamı gibi yaşanabilir');
      else if (ra || rb) parts.push(`${NAME[ra ? a.a : a.b]} geri harekette, yani bu kalıp içe dönük, tanıdık bir kalıbın devamı gibi yaşanabilir`);
      else parts.push('ikisi de doğrudan harekette, yani bu kalıp tanıdık bir tekrardan çok yeni açılan bir alan gibi yaşanabilir');
    }
    return cap(parts.join('; ')) + '.';
  }
  // Gerekçe katmanı için yedi seviyenin 5–7. basamağı (teknik dil).
  function levelsWhy(n, a) {
    const ph = aspectPhase(n, a);
    if (!ph) return '';
    const o = [];
    { const sa = n.pts[a.a].sign, sb = n.pts[a.b].sign; if (sa != null && sb != null) o.push(`(2) ${C.SIGNS[sa]} ve ${C.SIGNS[sb]}: ${EL_NAME[sa % 4]}${EL_NAME[sa % 4] === EL_NAME[sb % 4] ? '' : ' ile ' + EL_NAME[sb % 4]}, ${MOD_NAME[sa % 3]}${MOD_NAME[sa % 3] === MOD_NAME[sb % 3] ? '' : ' ile ' + MOD_NAME[sb % 3]}`); }
    if (a.applying != null) o.push(`(5) ${a.applying ? 'Yaklaşan' : 'Ayrılan'}, tam açıya ${num(a.dev)}°`);
    o.push(`(6) ${ph.waxing ? 'Artan' : 'Azalan'} evre, ${PHASE8_NAME[ph.p8]}: yavaş gezegen ${NAME[ph.slow]}, hızlı gezegen ${NAME[ph.fast]}, ileri ayrım ${num(ph.sep)}°`);
    const r = [a.a, a.b].filter(k => n.pts[k] && n.pts[k].retro && !['NorthNode', 'ASC', 'MC'].includes(k));
    o.push(`(7) ${r.length ? NAME[r[0]] + (r.length > 1 ? ' ve ' + NAME[r[1]] : '') + ' geri harekette' : 'ikisi de doğrudan harekette'}`);
    return o.join('; ') + '.';
  }
  // a, b: ASPECT_KEYS sırasında (a önce). Metin yoksa boş döner.
  function pairText(a, b, asp) {
    const kind = KIND_OF[asp];
    if (!kind) return '';
    const e = (b === 'ASC' || b === 'MC') ? (ANGLE_PAIR[b] && ANGLE_PAIR[b][a]) : (b === 'NorthNode' || b === 'Chiron') ? (NODE_PAIR[b] && NODE_PAIR[b][a]) : (NATAL_PAIR[a] && NATAL_PAIR[a][b]);
    return (e && e[kind]) || '';
  }
  // ranked=true: kart sınıfına (ana tema, eşlikçi, ayrıntı) göre kısalır ve “önce gelen kart” sırası puan sırasıdır (bible 2.7);
  // yoksa tam metin ve kanonik sıra (Persona, Rapor ve diğer çağıranlar için).
  function natalPlanetParts(n, k, ranked) {
    const pt = n.pts[k];
    if (!pt || CANON.indexOf(k) < 0) return null;
    const sgName = C.SIGNS[pt.sign], h = pt.house;
    const rk = rankSignals(n), ord = ranked ? rk.order : CANON.filter(x => n.pts[x]);
    const pos = x => { const i = ord.indexOf(x); return i < 0 ? 100 : i; };
    const ci = pos(k);
    const cls = ranked ? rk.cls[k] : 'main';
    const out = { lead: '', body: [], pair: '', cond: '', ask: '', why: [], cls: rk.cls[k], rank: rk.order.indexOf(k) + 1 };
    const earlier = f => ord.filter(x => pos(x) < ci && n.pts[x] && f(n.pts[x]));
    const pairTx = (x, y, asp) => canonIdx(x) <= canonIdx(y) ? pairText(x, y, asp) : pairText(y, x, asp);
    // 1. açılış
    if (k === 'NorthNode') {
      const so = n.pts.SouthNode, h2 = so.house;
      out.lead = `Kuzey Düğüm ${sgName} burcunda, ${h}. evde: büyüme yönün ${HOUSE[h].topic} alanından geçiyor olabilir. Güney Düğüm ${C.SIGNS[so.sign]} burcunda, ${h2}. evde: ${HOUSE[h2].topic} alanında artık seni büyütmeyen, fazla alışılmış bir kalıp bulunabilir.`;
    } else {
      const ps = PS[k] && PS[k][pt.sign] || '';
      const fc = FOCUS[k] ? FOCUS[k].replace('{t}', HOUSE[h].topic) : '';
      out.lead = [ps, fc].filter(Boolean).join(' ');
    }
    // 2. gövde: burç ve ev anlatımı ilk kartta tam, sonrakilerde kısa bağ (bible 2.1)
    const sameSign = earlier(x => x.sign === pt.sign);
    if (k !== 'NorthNode') {
      out.body.push(sameSign.length
        ? `${cap(joinTr(sameSign.map(x => NAME[x])))} ile aynı burçta olduğu için ${sgName} tarzı burada da geçerli olabilir; bu kez ${KEY[k]} konusunda.`
        : `${sgName} burcunda ${KEY[k]} tarzın ${SIGN[pt.sign].light}; gölgede ${SIGN[pt.sign].shadow} olabilir.`);
    }
    const sameHouse = earlier(x => x.house === h);
    out.body.push(sameHouse.length
      ? `${cap(joinTr(sameHouse.map(x => NAME[x])))} ile aynı evde (${h}. ev, ${HOUSE[h].short}): bu alanda ikisi birlikte çalışıyor olabilir.`
      : HOUSE[h].long.replace(/^\d+\. ev /, `${h}. ev `).replace(/^(\d+)\. ev /, `$1. evde; bu ev `));
    // 3. sıkı açılar: orb < 1° paragraf, 1–4° kısa cümle; her çift yalnız önce gelen kartta anlatılır (bible 2.3)
    const asps = n.aspects.filter(a => (a.a === k || a.b === k) && a.dev <= 4).sort((x, y) => x.dev - y.dev);
    let para = '', shorts = [], paraA = null, paraRebuild = null, paraParts = null;
    for (const a of asps) {
      const o = a.a === k ? a.b : a.a;
      const mine = pos(o) > ci;
      const nm = `${NAME[k]}–${NAME[o]} ${ASP_REF[a.asp]} (${num(a.dev)}°)`;
      const t = mine ? pairTx(k, o, a.asp) : '';
      if (a.dev < 1) {
        if (!mine) { shorts.push(`${NAME[o]} ile ${ASP_REF[a.asp]} (${num(a.dev)}°) ${NAME[o]} kartında anlatıldı.`); continue; }
        if (!para) {
          const dyn = dynamicLine(n, a), base = t || cap(KEY[k]) + ' ile ' + KEY[o] + ' ' + ASPECT[a.asp].verb + '.';
          // Yedi seviye modülleri: 1 (çift metni) + 4 (açı dinamiği) + 2 (burç çifti) + 5–7 (dinamik cümle); 120 kelimeyi aşarsa önce 2, sonra 4 düşer (bible 2.6, 2.8)
          const wc = x => x.split(/\s+/).filter(Boolean).length;
          const parts = { dn: (ASPECT_DYN[a.asp] || '').replace('iki ilke', `${NAME[k]} ile ${NAME[o]}`), sg: signLevel(n, k, o), dyn: dyn || '' };
          const build = () => `${nm}, haritanın ana temalarından biri. ${[parts.dn, base, parts.sg, parts.dyn].filter(Boolean).join(' ')}`;
          if (wc(build()) > 120) parts.sg = '';
          if (wc(build()) > 120) parts.dn = '';
          para = build(); paraA = a; paraRebuild = () => { para = build(); return para; }; paraParts = parts; continue;
        }
      }
      if (!mine) continue;
      shorts.push(t ? `${NAME[o]} ile ${ASP_REF[a.asp]} (${num(a.dev)}°): ${firstSent(t)}` : `${NAME[o]} ile ${ASP_REF[a.asp]} (${num(a.dev)}°): ${cap(KEY[k])} ile ${KEY[o]} ${ASPECT[a.asp].verb}.`);
    }
    out.pair = para || shorts.slice(0, 2).join(' ');
    // 4. koşul cümlesi: onur, ana ışık (sekt), geri hareket, yöneticilik; hiyerarşi bible 2.4
    const cond = [];
    const d = n.dig[k];
    const cl = dignityClause(k, d);
    const dTxt = cl ? `${NAME[k]} bu burçta ${cl}` : '';
    const sTxt = SECT[n.isDay ? 'day' : 'night'][k] || '';
    const sw = (SECT_W[n.isDay ? 'day' : 'night'] || {})[k] || 0;
    const strong = d && (d.domicile || d.exalt), weak = d && (d.detriment || d.fall);
    if (dTxt) cond.push(dTxt);
    if (sTxt) cond.push(strong && sw < 0 ? 'Yine de ' + sTxt : weak && sw > 0 ? 'Buna karşılık ' + (/^(Gece|Gündüz)/.test(sTxt) ? lcFirst(sTxt) : sTxt) : sTxt);
    if (pt.retro && RETRO_TXT[k]) cond.push(RETRO_TXT[k]);
    if (C.CLASSICAL.includes(k)) {
      const rh = rulesHouses(n, k), own = rh.includes(h), others = rh.filter(x => x !== h);
      if (own) cond.push(`${NAME[k]} kendi yönettiği evde durduğu için bu alanı doğrudan ve kendi koşullarında taşır.`);
      else if (others.length && cond.length < 3) cond.push(`${others[0]}. evin (${HOUSE[others[0]].short}) yöneticisi olduğu için o alanın meseleleri de buraya karışıyor olabilir.`);
    }
    // Koşul cümleleri kart bütçesini aşmasın (bible 2.6): ilk cümle her zaman kalır, sonrakiler toplam ~40 kelimeye (sıkı açı paragrafı varsa ~24) sığdığı kadar; kalanı gerekçe katmanına iner.
    { const wc = t => t.split(/\s+/).filter(Boolean).length; let used = 0; const keep = [], spill = [];
      const lim = para ? 24 : 40;
      cond.forEach((c, i) => { if (i === 0 || used + wc(c) <= lim) { keep.push(c); used += wc(c); } else spill.push(c); });
      out.cond = keep.join(' ');
      if (spill.length && ranked) out.spill = spill; }
    // 5. gözlem sorusu: gezegen × burç
    out.ask = (ASK[k] && ASK[k][pt.sign]) || P[k].ask || '';
    // 6. gerekçe katmanı
    out.why.push(`${NAME[k]}, ${sgName} ${num(pt.deg, 0)}°, ${h}. ev (${angularity(h)}).`);
    if (d) out.why.push(dignityTxt(n, k));
    if (C.CLASSICAL.includes(k)) { const rh = rulesHouses(n, k); if (rh.length) out.why.push(`${cap(housesTxt(rh))} yönetir (${joinSemi(rh.map(x => HOUSE[x].short))}).`); }
    if (paraA) { const lw = levelsWhy(n, paraA); if (lw) out.why.push(`${NAME[paraA.a]}–${NAME[paraA.b]} ${ASP_REF[paraA.asp]}, yedi seviye: ${lw}`); }
    if (asps.length) out.why.push('Açılar: ' + asps.map(a => `${NAME[a.a === k ? a.b : a.a]} ${ASP_REF[a.asp]} ${num(a.dev)}°`).join(', ') + '.');
    if (P[k].core) out.why.push('Genel tanım: ' + (P[k].core.match(/^.+?[.!?](?=\s)(?:\s.+?[.!?](?=\s|$))?/) || [P[k].core])[0]);
    if (out.spill) { out.why.push('Ayrıntı: ' + out.spill.join(' ')); delete out.spill; }
    // Sıkı açı paragrafı varsa gövde tek cümleye iner (bible 2.6: kart ≤ 170 kelime); ev tanımı açılışta zaten var, uzun hâli gerekçeye gider.
    if (ranked && cls === 'main' && para && out.body.length > 1) { out.why.push('Ayrıntı: ' + out.body.slice(1).join(' ')); out.body = out.body.slice(0, 1); }
    // Kart 170 kelimeyi aşıyorsa önce 2. seviye (burç çifti), sonra 4. seviye cümlesi paragraftan çıkar; ikisi de gerekçe katmanında listelenir (bible 2.6, 2.8).
    if (ranked && cls === 'main' && paraRebuild) {
      const total = () => [out.lead, ...out.body, out.pair, out.cond, out.ask].join(' ').split(/\s+/).filter(Boolean).length;
      const hold = [];
      if (total() > 170 && paraParts.sg) { hold.push(paraParts.sg); paraParts.sg = ''; out.pair = paraRebuild(); }
      if (total() > 170 && paraParts.dn) { hold.push(paraParts.dn); paraParts.dn = ''; out.pair = paraRebuild(); }
      if (hold.length) out.why.push('Ayrıntı: ' + hold.join(' '));
    }
    // Sınıfa göre kısaltma (bible 2.7). Hiçbir şey silinmez: kartta susan metin gerekçe katmanına iner.
    if (ranked && cls !== 'main') {
      const dropped = [...out.body, out.cond, cls === 'detail' ? out.pair : ''].filter(Boolean);
      out.body = []; out.cond = '';
      if (cls === 'comp') {
        const a = asps.find(x => pos(x.a === k ? x.b : x.a) > ci);
        if (a) {
          const o = a.a === k ? a.b : a.a, t = pairTx(k, o, a.asp);
          const line = `${NAME[o]} ile ${ASP_REF[a.asp]} (${num(a.dev)}°): ${t ? firstSent(t) : cap(KEY[k]) + ' ile ' + KEY[o] + ' ' + ASPECT[a.asp].verb + '.'}`;
          if (out.pair && out.pair !== line) dropped.push(out.pair);
          out.pair = line;
        }
      } else out.pair = '';
      if (dropped.length) out.why.push('Ayrıntı: ' + dropped.join(' '));
    }
    out.why.push(`Kart sırası: ${out.rank}/${rk.order.length}, ${{ main: 'ana tema', comp: 'eşlikçi', detail: 'ayrıntı' }[out.cls]} (puan ${num(rk.score[k], 1).replace(',0', '')}).`);
    return out;
  }
  // Geriye dönük uyumluluk (kalıcı metin): Persona ve diğer çağıranlar tek dize bekler.
  function natalPlanetLegacy(n, k) {
    const pt = n.pts[k];
    const parts = [];
    parts.push(P[k].core);
    parts.push(`Senin haritanda ${C.SIGNS[pt.sign]} burcunda ${SIGN[pt.sign].light} bir nitelik kazanır; gölgede ${SIGN[pt.sign].shadow} olabilir.`);
    if (PS[k] && PS[k][pt.sign]) parts.push(PS[k][pt.sign]);
    parts.push(HOUSE[pt.house].long.replace(/^\d+\. ev /, `${pt.house}. evde; bu ev `));
    const dg = dignityTxt(n, k); if (dg) parts.push(dg);
    const st = SECT[n.isDay ? 'day' : 'night'][k]; if (st) parts.push(st);
    if (P[k].ask) parts.push('Gözlem sorusu: ' + P[k].ask);
    return parts.join(' ');
  }
  function natalPlanet(n, k) {
    const p = natalPlanetParts(n, k);
    if (!p) return natalPlanetLegacy(n, k);
    return [p.lead, p.body.join(' '), p.pair, p.cond, p.ask ? 'Gözlem sorusu: ' + p.ask : ''].filter(Boolean).join(' ');
  }
  // Haritanın üç ana teması (bible 4.2): rankSignals çıktısının ilk üçü, her biri tek cümle.
  function themesPara(n) {
    const rk = rankSignals(n), top = rk.order.slice(0, 3);
    const DG = d => d.exalt ? 'yücelimde' : d.domicile ? 'kendi burcunda' : d.fall ? 'düşüşte' : d.detriment ? 'zararda' : '';
    const one = k => {
      const pt = n.pts[k], w = rk.why[k], r = [];
      const a = w.filter(x => x.t === 'asp').sort((x, y) => x.dev - y.dev)[0];
      if (a) r.push(`${NAME[a.o] || a.o} ile ${num(a.dev)}° ${ASP_REF[a.asp]} yapması`);
      if (w.some(x => x.t === 'ruler')) r.push('haritanın yöneticisi olması');
      if (w.some(x => x.t === 'sect')) r.push('haritanın ana ışığı olması');
      const dg = w.find(x => x.t === 'dignity'); if (dg && DG(dg.d)) r.push(DG(dg.d) + ' durması');
      if (w.some(x => x.t === 'angular')) r.push('köşe evde durması');
      if (w.some(x => x.t === 'stellium')) r.push('kalabalık bir alanda olması');
      return `${NAME[k]} ${C.SIGNS[pt.sign]} burcunda, ${pt.house}. evde: ${joinTr(r.slice(0, 3))} onu öne çıkarıyor olabilir.`;
    };
    return `Haritanın üç ana teması: ${top.map(one).join(' ')} Ayrıntıları aşağıda, ilgili gezegen kartlarında.`;
  }
  function natalSummary(n) {
    const cr = n.chartRuler;
    const asc = n.pts.ASC;
    const s = [];
    s.push(`Yükselen ${C.SIGNS[asc.sign]} burcunda: dünyaya ${SIGN[asc.sign].light} bir duruşla çıkıyor olabilirsin; gölgede ${SIGN[asc.sign].shadow} bir tarza kayabilir. Haritanın yöneticisi ${NAME[cr]} ${placement(n, cr)}; hayatının genel gidişatını ve bedeninin yönünü en çok bu gezegenin durumundan okuruz. ${dignityTxt(n, cr)}`.trim());
    s.push(n.isDay
      ? 'Gündüz haritası: haritanın dayandığı ana ışık Güneş. İyicil (iyilik getiren) gezegenlerin en güvenilir olanı Jüpiter; kötücül (emek isteyen) gezegenlerden Satürn daha yönetilebilir, Mars ise en çok emek isteyen alanı gösteriyor olabilir.'
      : 'Gece haritası: haritanın dayandığı ana ışık Ay. İyicil (iyilik getiren) gezegenlerin en güvenilir olanı Venüs; kötücül (emek isteyen) gezegenlerden Mars daha yönetilebilir, Satürn ise en çok emek isteyen alanı gösteriyor olabilir.');
    s.push(`Talih Noktan ${placement(n, 'Fortune')}: beden ve koşulların en rahat aktığı alan olabilir. Ruh Noktan ${placement(n, 'Spirit')}: iradenin ve mesleki yönelimin en çok görünür olduğu yer olabilir.`);
    return [themesPara(n), ...s];
  }

  // ------------------------------------------------------------------ ev yöneticileri: 12 × 12 kombinasyon
  const HR_ISSUE = [null, 'kimlik ve beden', 'para ve öz değer', 'iletişim ve yakın çevre', 'ev, aile ve kökler', 'yaratıcılık, aşk ve keyif', 'günlük düzen, iş ve sağlık',
    'ilişkiler ve ortaklıklar', 'ortak kaynaklar, kriz ve dönüşüm', 'inanç, eğitim ve uzak ufuklar', 'kariyer ve toplumsal yer', 'arkadaşlar, topluluk ve umutlar', 'iç dünya, yalnızlık ve görünmeyen olan'];
  const HR_ARENA = [null, 'kendi kimliğin ve bedenin üzerinden', 'paran ve değer duygun üzerinden', 'konuşma, yazı ve yakın çevre üzerinden', 'ev, aile ve kökler üzerinden',
    'yaratıcılık, aşk ve oyun üzerinden', 'günlük işler ve sağlık rutini üzerinden', 'ilişkiler ve karşındaki insanlar üzerinden', 'ortak kaynaklar ve derin dönüşümler üzerinden',
    'öğrenme, inanç ve yolculuk üzerinden', 'kariyer ve görünür başarı üzerinden', 'arkadaşlar ve topluluklar üzerinden', 'iç dünya, yalnızlık ve geri plan üzerinden'];
  // Ev yöneticisi: [yönetilen ev][yöneticinin evi]. Her bileşim ayrı yazıldı; aynı haritada cümle tekrarlanmaz.
  const HR_MAIN = [null,
    [ // 1: kimlik ve beden
      'Kendini en çok kendi başına karar alırken tanıyor olabilirsin; duruşun niyetini açıkça gösterebilir. Armağanı tutarlı bir kimlik, gölgesi başka bakışlara yer açmamak olabilir. Kendin hakkında hangi fikri yeniden sınamak istersin?',
      'Kim olduğunu emeğinle ürettiğin şeyler üzerinden hissediyor olabilirsin. Armağanı ayakları yere basan bir özgüven, gölgesi değerini kazancınla ölçmek olabilir. Hiçbir şey üretmediğin bir günde kendine nasıl bakıyorsun?',
      'Kendini konuşarak, yazarak ve sorarak kuruyor olabilirsin. Armağanı çevik bir ifade, gölgesi anlattığın kişiyle yaşadığın kişinin ayrışması olabilir. Kendinden söz ederken en sık hangi cümleyi kuruyorsun?',
      'Kimliğin evinden ve ailenden güçlü izler taşıyor olabilir. Armağanı köklü bir duruş, gölgesi eski rolü her yerde sürdürmek olabilir. Ailende sana verilen hangi sıfat artık sana uymuyor?',
      'Kendin olduğunu en çok yaratırken, oynarken ya da severken duyuyor olabilirsin. Armağanı canlı bir ifade, gölgesi alkış gelmeyince sönmek olabilir. Kimse bakmasa da neyi yapmayı sürdürürdün?',
      'Kendini işlerini yoluna koyarak ve işe yarayarak tanımlıyor olabilirsin. Armağanı güvenilir bir disiplin, gölgesi kendini hiç bitmeyen bir yapılacaklar listesi gibi görmek olabilir. Dinlenirken de kendin gibi hissedebiliyor musun?',
      'Kim olduğunu karşındaki insanlarda gördüğün yansımadan öğreniyor olabilirsin. Armağanı ilişki içinde olgunlaşmak, gölgesi karşındakine göre biçim değiştirmek olabilir. Yalnızken hangi tercihin değişmiyor?',
      'Hayatındaki sarsıcı eşikler seni her seferinde biraz yeniden kuruyor olabilir. Armağanı derin bir dayanıklılık, gölgesi sürekli tetikte yaşamak olabilir. Hangi eski hâlini geride bıraktığını fark ediyorsun?',
      'Kendini öğrendikçe, yol aldıkça ve bir anlam aradıkça buluyor olabilirsin. Armağanı geniş bir bakış, gölgesi bulunduğun yeri hep küçük görmek olabilir. Bugünkü hayatında merakını en çok ne uyandırıyor?',
      'Kimliğin yaptığın işle ve taşıdığın unvanla iç içe geçmiş olabilir. Armağanı güçlü bir yön duygusu, gölgesi başarı durunca boşluğa düşmek olabilir. İşin dışında seni sen yapan ne?',
      'Kim olduğunu dostlarının ve ait olduğun toplulukların içinde keşfediyor olabilirsin. Armağanı ortak bir amaca katılmak, gölgesi grubun sesini kendi sesin sanmak olabilir. Hangi ortamda en rahat kendin oluyorsun?',
      'Kendinin büyük bir bölümünü sessizlikte ve perde arkasında yaşıyor olabilirsin. Armağanı zengin bir iç dünya, gölgesi görünmez kalmayı güvenli saymak olabilir. Kimin seni gerçekten tanımasını isterdin?'
    ],
    [ // 2: para ve öz değer
      'Kazancın doğrudan kendi çabana, görünüşüne ve girişimine bağlı gibi hissedilebilir. Armağanı kendi ayakları üzerinde durmak, gölgesi her geliri tek başına sırtlamak olabilir. Hangi becerinin bedelini istemekte zorlanıyorsun?',
      'Para konusunda kendi düzenini kurmak sana iyi geliyor olabilir. Armağanı sağlam bir kaynak duygusu, gölgesi güvenlik uğruna hiçbir şeyi riske etmemek olabilir. Ne kadarının sana yeteceğini biliyor musun?',
      'Gelirin sözünle, yazınla ya da yakın çevrenle kurduğun bağlardan besleniyor olabilir. Armağanı fikri kazanca çevirmek, gölgesi dağınık küçük işlerde tükenmek olabilir. Bildiğin neyi karşılığını alarak anlatabilirsin?',
      'Güven duygun evin, ailen ve birikimin arasında sıkıca bağlı olabilir. Armağanı kalıcı bir temel kurmak, gölgesi ailenin para korkusunu devralmak olabilir. Para hakkında evde duyduğun hangi söz hâlâ seninle?',
      'Parayı keyif aldığın, ürettiğin ya da sevdiğin şeylerle ilişkilendiriyor olabilirsin. Armağanı yeteneğini değere çevirmek, gölgesi hevesle ölçüsüz harcamak olabilir. Sana en çok sevinç veren harcama hangisi?',
      'Kazancın düzenli emeğine ve ince işçiliğine bağlı ilerliyor olabilir. Armağanı adım adım biriken güven, gölgesi değerini yalnız yorulunca hak edilmiş saymak olabilir. Yaptığın hangi işe karşılık biçmeyi unutuyorsun?',
      'Para ve değer meseleleri ortaklıklar üzerinden şekilleniyor olabilir. Armağanı birlikte büyütmek, gölgesi kendi değerini karşındakinin onayına bırakmak olabilir. Paylaşırken hangi sınırı baştan konuşmak sana yarar?',
      'Kendi kaynağın ile başkalarıyla ortak olan birbirine karışabiliyor olabilir. Armağanı krizde bile kaynak bulabilmek, gölgesi borç ve güven konularını konuşmadan taşımak olabilir. Hangi hesabı açık açık görmek istiyorsun?',
      'Değer duygun bildiklerin, inandıkların ve uzakla kurduğun bağlarla büyüyor olabilir. Armağanı bilgiyi geçime katmak, gölgesi şans döner diye plansız kalmak olabilir. Öğrendiğin hangi şey sana yeni bir kapı açabilir?',
      'Kazancın mesleğindeki yerine ve itibarına yakından bağlı olabilir. Armağanı emeğini görünür bir değere dönüştürmek, gölgesi kendini maaşın ya da unvanın kadar saymak olabilir. İşinde neyin karşılığını henüz istemedin?',
      'Gelirin ve güven duygun çevren, ekibin ve ortak projelerle genişliyor olabilir. Armağanı dayanışmadan doğan fırsatlar, gölgesi gruba ayak uydurmak için fazla harcamak olabilir. Kimlerle çalışmak sana bereketli geliyor?',
      'Parayla ilişkinin bir bölümü kimsenin görmediği kaygılarda yaşanıyor olabilir. Armağanı sade yaşayabilme gücü, gölgesi hesaplara bakmaktan kaçınmak olabilir. Bakmayı ertelediğin hangi rakam var?'
    ],
    [ // 3: iletişim ve yakın çevre
      'Zihnin ve dilin kişiliğinin en görünür parçalarından biri olabilir. Armağanı kendini açıkça anlatmak, gölgesi her konuda ilk sözü almak istemek olabilir. En son ne zaman yalnızca dinledin?',
      'Konuşma ve yazı becerin geçiminle bağlantılı bir kaynak olabilir. Armağanı somut ve işe yarar bir anlatım, gölgesi yalnız karşılığı olan şeyi öğrenmek olabilir. Karşılıksız merak ettiğin ne kaldı?',
      'Yakın çevrende haberi taşıyan, bağlantıyı kuran kişi sen olabilirsin. Armağanı canlı bir merak, gölgesi her şeyden biraz bilip derine inmemek olabilir. Hangi konuyu sonuna kadar okumak isterdin?',
      'Düşünme biçimin evde öğrendiğin konuşma ve susma alışkanlıklarından izler taşıyabilir. Armağanı sıcak ve hafızası güçlü bir dil, gölgesi aile içi tartışmaları dışarıda yinelemek olabilir. Evinizde hangi konu hiç açılmazdı?',
      'Fikirlerini oyunla, hikâyeyle ve yaratıcı işlerle paylaşmayı seviyor olabilirsin. Armağanı eğlendirerek anlatmak, gölgesi etkileyici olsun diye süslemek olabilir. Anlatmaktan en çok keyif aldığın hikâye hangisi?',
      'Zihnin işleri sıralamak, düzeltmek ve takip etmekle sürekli meşgul olabilir. Armağanı pratik çözümler, gölgesi küçük ayrıntılara takılıp yorulmak olabilir. Aklında dönen hangi işi kâğıda bırakabilirsin?',
      'En iyi düşüncelerin birisiyle karşılıklı konuşurken çıkıyor olabilir. Armağanı uzlaştıran bir dil, gölgesi fikrini karşındakine göre değiştirmek olabilir. Hangi konuda kendi görüşünü henüz söylemedin?',
      'Sohbetlerde yüzeyin altını merak ediyor, söylenmeyeni duyuyor olabilirsin. Armağanı derin bir kavrayış, gölgesi her sözde gizli niyet aramak olabilir. Hangi kuşkunu doğrudan sorarak giderebilirsin?',
      'Gündelik merakın büyük sorulara ve uzak dünyalara açılıyor olabilir. Armağanı öğrendiğini aktaran bir dil, gölgesi her sohbeti derse çevirmek olabilir. Kimden öğrenmek istediğin bir şey var?',
      'Sözün ve kalemin mesleğinde öne çıkan bir araç olabilir. Armağanı fikirlerinle tanınmak, gölgesi her cümleyi itibar hesabıyla kurmak olabilir. İşinde açıkça savunmak istediğin görüş ne?',
      'Haberleşme ağın dostluklar ve topluluklar içinde genişliyor olabilir. Armağanı insanları birbirine bağlamak, gölgesi çok yazışıp az görüşmek olabilir. Hangi arkadaşını arayıp sesini duymak istersin?',
      'Söylemek istediklerinin bir kısmı içinde ya da defterlerinde kalıyor olabilir. Armağanı sezgisel bir yazı gücü, gölgesi anlaşılmayacağını varsayıp susmak olabilir. Söylenmemiş hangi cümleyi önce kendine yazabilirsin?'
    ],
    [ // 4: ev, aile ve kökler
      'Ailenden aldığın izler duruşunda ve davranışında hemen görünüyor olabilir. Armağanı içten bir sağlamlık, gölgesi evdeki yükü kendi kimliğin sanmak olabilir. Hangi tavrın sana, hangisi ailene ait?',
      'Ev ve güven ihtiyacın para ve birikim konularıyla yakından bağlı olabilir. Armağanı sığınacağın bir temel kurmak, gölgesi huzuru yalnız mülkle ölçmek olabilir. Evini sana ev yapan ne?',
      'Aile bağların konuşmalar, ziyaretler ve yakın çevre üzerinden canlı kalıyor olabilir. Armağanı hatıraları söze dökmek, gölgesi derin konuları havadan sudan sohbetle örtmek olabilir. Büyüklerine sormak istediğin soru ne?',
      'Kendi köşene çekilmek sana güç toplatıyor olabilir. Armağanı sarsılmaz bir iç yuva, gölgesi tanıdık olanın dışına çıkmak istememek olabilir. Evden uzaklaşınca en çok neyi özlüyorsun?',
      'Ev senin için oyun, yaratma ve sevgi alanı olabilir. Armağanı neşeli bir yuva kurmak, gölgesi sevdiklerinden hep aynı coşkuyu beklemek olabilir. Evinde neyi birlikte yapmak istersin?',
      'Ev hayatı bakım, düzen ve gündelik sorumluluklarla örülü olabilir. Armağanı sevdiklerine somut destek, gölgesi evde hiç dinlenememek olabilir. Hangi ev işini paylaşmayı isteyebilirsin?',
      'Yuva duygusunu bir eşin ya da yakın bir ortağın yanında kuruyor olabilirsin. Armağanı ilişkide kök salmak, gölgesi aile kalıplarını partnerine yansıtmak olabilir. Karşındakinden hangi eski ihtiyacı karşılamasını bekliyorsun?',
      'Aile konuları miras, sır ya da büyük değişimlerle derinleşmiş olabilir. Armağanı zorluktan güçlenerek çıkmak, gölgesi eski kırgınlığı sessizce taşımak olabilir. Aileden gelen hangi yükü artık bırakmak istersin?',
      'Köklerinden uzaklaşmak ya da başka bir kültürde yuva kurmak sana anlamlı gelebilir. Armağanı geniş bir aidiyet, gölgesi hiçbir yere tam yerleşememek olabilir. Kendini nerede evinde hissediyorsun?',
      'Ailenin beklentileri meslek seçimine ve toplumdaki yerine karışıyor olabilir. Armağanı köklerinden güç alarak yükselmek, gölgesi başkasının hayalini gerçekleştirmek olabilir. Bu hedef en çok kimi sevindiriyor?',
      'Dostların zamanla seçtiğin bir aileye dönüşmüş olabilir. Armağanı geniş bir yuva duygusu, gölgesi kendi ailenle konuşulmayanları grupta unutmak olabilir. Zor bir gecede ilk kimi arardın?',
      'Ailene dair bazı duygular ancak yalnız kaldığında yüzeye çıkıyor olabilir. Armağanı sessizce onaran bir şefkat, gölgesi aile hikâyesini içine gömmek olabilir. Geçmişten hangi sahne hâlâ aklına geliyor?'
    ],
    [ // 5: yaratıcılık, aşk ve keyif
      'Neşen ve yaratıcılığın doğrudan kişiliğinden taşıyor olabilir. Armağanı bulunduğun yeri canlandırmak, gölgesi her anda ilgi merkezi olmayı beklemek olabilir. Kimseyi eğlendirmek zorunda olmadığında ne yaparsın?',
      'Zevklerin ve yeteneklerin kazanca dönüşme potansiyeli taşıyor olabilir. Armağanı sevdiğin işten değer üretmek, gölgesi her hobiyi gelir hesabına sokmak olabilir. Yalnız keyif için ayırdığın ne var?',
      'Yaratıcılığın söz, yazı ve küçük gündelik oyunlarla akıyor olabilir. Armağanı esprili bir anlatım, gölgesi duyguyu şakayla geçiştirmek olabilir. Ciddiye alınmasını istediğin hangi duygunu güldürerek söylüyorsun?',
      'En çok evde, tanıdık insanların arasında yaratıp rahatlıyor olabilirsin. Armağanı içten ve sıcak üretim, gölgesi yaptıklarını dışarıya hiç göstermemek olabilir. Hangi çalışmanı artık paylaşabilirsin?',
      'Yaratmak ve sevmek hayatında kendi başına bir merkez olabilir. Armağanı cömert bir yaşama sevinci, gölgesi heyecan azalınca ilgiyi yitirmek olabilir. Sıkıldığın hâlde sürdürmek istediğin şey ne?',
      'Yaratıcılığın düzenli çalışma ve ustalaşma isteğiyle birleşiyor olabilir. Armağanı yeteneği emekle geliştirmek, gölgesi oyunu göreve çevirmek olabilir. En son ne zaman kötü yapmaya izin vererek denedin?',
      'Neşen ve ilhamın biriyle paylaşıldığında artıyor olabilir. Armağanı birlikte üretmek, gölgesi keyfini karşındakinin havasına bağlamak olabilir. Tek başına da seni sevindiren ne?',
      'Aşk ve yaratım sende yoğun, her şeyi içine alan bir hâl alabilir. Armağanı derinden dönüştüren üretim, gölgesi tutkuyu denetim isteğine çevirmek olabilir. Hangi duygunu bir esere dökebilirsin?',
      'Seni neşelendiren şeyler yolculuk, öğrenme ve yeni kültürler olabilir. Armağanı merakla beslenen yaratıcılık, gölgesi heyecanı hep uzakta aramak olabilir. Yakınında keşfetmediğin ne var?',
      'Yaratıcılığın mesleğinde görünür olmak isteyebilir. Armağanı imzanla tanınmak, gölgesi beğenilmeyen işi kişisel yenilgi saymak olabilir. Adının hangi çalışmayla anılmasını istersin?',
      'En keyifli anların arkadaş topluluklarında ve ortak etkinliklerde doğuyor olabilir. Armağanı neşeyi çoğaltmak, gölgesi kalabalıkta yakın bir bağı ihmal etmek olabilir. Hangi grupta gerçekten oynayabiliyorsun?',
      'Yaratıcı tarafın gözden uzakta, sessiz saatlerde açılıyor olabilir. Armağanı derin bir hayal gücü, gölgesi sevgini ve işini saklı tutmak olabilir. Kimseye göstermediğin hangi şey gün ışığını hak ediyor?'
    ],
    [ // 6: günlük düzen, iş ve sağlık
      'Gündelik düzenin ve bedenine verdiğin özen kimliğinin parçası olabilir. Armağanı kendini toparlayabilen bir disiplin, gölgesi aksayan her günde kendini suçlamak olabilir. Düzenin bozulunca ilk neyi bırakıyorsun?',
      'Çalışma alışkanlıkların gelirini ve güven duygunu doğrudan etkiliyor olabilir. Armağanı istikrarlı emek, gölgesi para kaygısıyla molaları silmek olabilir. Hangi işin harcadığın zamana değmiyor?',
      'İş günün yazışmalar, kısa yollar ve çok sayıda küçük görevle dolu olabilir. Armağanı çevik bir organizasyon, gölgesi aynı anda her şeyi yapmaya çalışmak olabilir. Hangi bildirimi kapatmak gününü rahatlatır?',
      'Gündelik işlerin evle iç içe geçiyor olabilir. Armağanı huzurlu bir ritim kurmak, gölgesi iş ile dinlenmenin sınırını yitirmek olabilir. Evde yalnız dinlenmeye ayrılmış bir köşen var mı?',
      'Rutinine oyun ve yaratıcılık kattığında daha iyi çalışıyor olabilirsin. Armağanı sıradan işi keyifli kılmak, gölgesi sıkıcı görevleri son ana bırakmak olabilir. Ertelediğin işi nasıl daha eğlenceli kurarsın?',
      'İşini iyi yapmak ve düzeni korumak sana derinden önemli gelebilir. Armağanı ustalık, gölgesi kusur ararken iyi yapılanı görmemek olabilir. Bugün neyi yeterince iyi sayabilirsin?',
      'İş düzenin birlikte çalıştığın insanlarla belirleniyor olabilir. Armağanı karşılıklı destekle verim, gölgesi herkesin açığını kapatan kişi olmak olabilir. Kimden yardım istemeyi hiç düşünmüyorsun?',
      'Çalışma hayatın yoğun dönemler ve köklü düzen değişiklikleriyle ilerliyor olabilir. Armağanı krizde serinkanlı kalmak, gölgesi sakin zamanda bile acil durum aramak olabilir. Hangi alışkanlığı baştan kurmak istiyorsun?',
      'Gündelik işine bir anlam bulduğunda emeğin kolaylaşıyor olabilir. Armağanı öğrenerek gelişen bir düzen, gölgesi büyük fikir uğruna küçük işi küçümsemek olabilir. Yaptığın sıradan iş neye hizmet ediyor?',
      'Günlük emeğin mesleki itibarına doğrudan yansıyor olabilir. Armağanı ayrıntıda güvenilir olmak, gölgesi kendini işe feda etmek olabilir. Takvimine kendin için ne zaman yer açacaksın?',
      'İş düzeninde ekip, dostlar ve ortak hedefler belirleyici olabilir. Armağanı paylaşılan emek, gölgesi topluluk işleri yüzünden kendi görevini sıkıştırmak olabilir. Hangi gönüllü yükü yeniden tartman gerekiyor?',
      'Çalışırken yalnızlığa ve geri planda kalmaya ihtiyaç duyuyor olabilirsin. Armağanı sessizce yürütülen sağlam iş, gölgesi yorgunluğunu fark edilmeden biriktirmek olabilir. Günün hangi saati yalnız sana ait?'
    ],
    [ // 7: ilişkiler ve ortaklıklar
      'İlişkilerinde yönü çoğu zaman senin tavrın belirliyor olabilir. Armağanı ne istediğini açıkça ortaya koymak, gölgesi ortaklığı kendi uzantın gibi görmek olabilir. Karşındakine seçim payını nerede bırakıyorsun?',
      'İlişkilerde güven, para ve değer görme konuları ağırlık taşıyor olabilir. Armağanı somut bir sadakat, gölgesi sevgiyi verilen ve alınan üzerinden saymak olabilir. Değer gördüğünü en çok nereden anlıyorsun?',
      'Bir ilişkinin canlı kalması sana konuşabilmekle mümkün gibi gelebilir. Armağanı arkadaşlık gibi akan bir bağ, gölgesi duyguyu tartışmaya çevirmek olabilir. Karşındakine en son neyi merakla sordun?',
      'Yakın ortaklıklar senin için bir aile kurma isteği taşıyor olabilir. Armağanı sığınılacak bir bağ, gölgesi karşındakinden ebeveyn gibi davranmasını beklemek olabilir. İlişkide evin sana ne ifade ediyor?',
      'İlişkide neşe, ilgi ve canlılık arıyor olabilirsin. Armağanı sevgiyi oyunla taze tutmak, gölgesi heyecan düşünce bağı sorgulamak olabilir. Sakin bir akşamı birlikte nasıl güzelleştirirsin?',
      'Sevgini yardım ederek ve gündelik işleri paylaşarak gösteriyor olabilirsin. Armağanı hizmet eden bir bağlılık, gölgesi karşındakini düzeltilecek bir iş gibi görmek olabilir. Yardım etmeden de yanında durabiliyor musun?',
      'Ortaklık hayatının kendi başına büyük bir öğretmeni olabilir. Armağanı eşitliği ciddiye almak, gölgesi tek başınayken eksik hissetmek olabilir. İlişki dışında hangi yanını beslemek istiyorsun?',
      'İlişkilerin seni derinden değiştiren, yoğun bağlar olabilir. Armağanı saklısız bir yakınlık, gölgesi kaybetme korkusuyla denetlemek olabilir. Güvenmek için neyin konuşulması gerekiyor?',
      'Sana yeni bir bakış açan, farklı bir dünyadan gelen insanlara çekilebilirsin. Armağanı birlikte büyümek, gölgesi karşındakini bir fikir ya da kaçış gibi idealleştirmek olabilir. Bu bağ sana ne öğretiyor?',
      'Ortaklıkların mesleğin ve toplumdaki yerinle iç içe olabilir. Armağanı birlikte yükselmek, gölgesi ilişkiyi vitrin gibi yönetmek olabilir. Kimse görmediğinde bu bağ nasıl görünüyor?',
      'İlişkilerin dostluktan doğuyor ya da dostluk gibi yaşanıyor olabilir. Armağanı özgür bırakan bir yoldaşlık, gölgesi yakınlığı mesafede tutmak olabilir. Hangi duyguyu arkadaşça tavrın örtüyor?',
      'Bazı bağların sessiz, gizli ya da tam adı konmamış bir yanı olabilir. Armağanı sözsüz bir anlayış, gölgesi belirsizliği fedakârlıkla taşımak olabilir. Hangi ilişkide durumun adını koymak istiyorsun?'
    ],
    [ // 8: ortak kaynaklar, kriz ve dönüşüm
      'Büyük değişimleri bedeninde ve görünüşünde taşıyor olabilirsin. Armağanı küllerinden toparlanma gücü, gölgesi herkese karşı zırh giymek olabilir. Zırhını kimin yanında indirebiliyorsun?',
      'Ortak para, borç ya da miras konuları kendi kaynağınla yakından bağlı olabilir. Armağanı zor zamanda bile hesap tutabilmek, gölgesi bağımlı kalmamak için her desteği reddetmek olabilir. Hangi desteği kabul etmek sana güç katar?',
      'Zor konuları konuşarak, okuyarak ve araştırarak sindiriyor olabilirsin. Armağanı karanlık meseleye kelime bulmak, gölgesi hissetmek yerine bilgi toplamak olabilir. Hangi konuyu biliyor ama henüz hissetmiyorsun?',
      'En derin dönüşümlerin aile ve ev konularından başlıyor olabilir. Armağanı kuşaktan gelen yarayı fark etmek, gölgesi evin sırlarını bekçi gibi saklamak olabilir. Hangi aile hikâyesi yeniden anlatılmayı bekliyor?',
      'Yoğunluğunu yaratıcılığa ve aşka akıtıyor olabilirsin. Armağanı kaybı bile üretime çevirmek, gölgesi sakin sevgiyi sığ bulmak olabilir. Dram olmadan da sevildiğine inanabiliyor musun?',
      'Büyük meselelerle düzenli işe ve küçük alışkanlıklara tutunarak baş ediyor olabilirsin. Armağanı adım adım onarım, gölgesi kaygıyı meşguliyetle bastırmak olabilir. Durduğunda aklına ilk ne geliyor?',
      'Güven, paylaşım ve güç konuları yakın ilişkilerinde sınanıyor olabilir. Armağanı birlikte dönüşmek, gölgesi ortak kaynakta sessiz hesap tutmak olabilir. Hangi para ya da güven konuşması gecikti?',
      'Hayatın görünmeyen akışlarını sezmekte güçlü olabilirsin. Armağanı kriz anında soğukkanlılık, gölgesi sürekli en derine inip hafifliği unutmak olabilir. Seni en kolay ne güldürüyor?',
      'Sarsıcı deneyimler inançlarını ve hayata bakışını yeniliyor olabilir. Armağanı yaşanandan anlam çıkarmak, gölgesi acıyı hemen bir derse bağlamak olabilir. Henüz açıklayamadığın hangi olayı açık bırakabilirsin?',
      'Dönüşüm ve ortak kaynak meseleleri mesleğine karışıyor olabilir. Armağanı zor işleri yönetebilmek, gölgesi gücü elden bırakamamak olabilir. İşinde hangi yetkiyi devretmek seni rahatlatır?',
      'Arkadaşlıklar ve topluluklar seni beklenmedik biçimde değiştirebilir. Armağanı birlikte zorluk aşmak, gölgesi güven sarsılınca bütün çevreden çekilmek olabilir. Hangi dostluk seni sahiden dönüştürdü?',
      'En köklü değişimlerin kimse fark etmeden, içeride yaşanıyor olabilir. Armağanı sessiz bir yenilenme, gölgesi ağır yükü yalnız taşımayı güç saymak olabilir. Bunu güvendiğin kime anlatabilirsin?'
    ],
    [ // 9: inanç, eğitim ve uzak ufuklar
      'Dünya görüşün kişiliğinde ve tavrında açıkça okunuyor olabilir. Armağanı ilham veren bir inanç, gölgesi herkesi aynı yola çağırmak olabilir. Fikrini değiştiren son deneyim neydi?',
      'Öğrendiklerin ve uzak bağlantıların geçimine kaynak olabilir. Armağanı bilgiden değer üretmek, gölgesi inandığın şeyi kazanca göre eğmek olabilir. Hangi eğitime yatırım yapmak içine siniyor?',
      'Büyük fikirleri sade bir dille yakınındakilere taşıyor olabilirsin. Armağanı köprü kuran bir öğreticilik, gölgesi okuduğunu yaşamış gibi anlatmak olabilir. Hangi bildiğini kendin denemek istersin?',
      'İnançların aile ocağında şekillenmiş ya da evde sınanmış olabilir. Armağanı kökü olan bir anlam duygusu, gölgesi ailenin doğrularını sorgusuz sürdürmek olabilir. Hangi değer gerçekten senin seçimin?',
      'Öğrenmek sana oyun gibi, yaratmak da keşif gibi gelebilir. Armağanı coşkulu bir arayış, gölgesi heyecanı geçen konuyu yarım bırakmak olabilir. Hangi yarım merakına dönmek istersin?',
      'Büyük hedeflerini gündelik çalışmaya indirdiğinde ilerliyor olabilirsin. Armağanı bilgiyi uygulamaya dökmek, gölgesi ufku yapılacak işlerin altında yitirmek olabilir. Hayalin için bu haftaki yarım saat nerede?',
      'Anlam arayışın ilişkiler ve karşılaşmalar yoluyla genişliyor olabilir. Armağanı başkasının dünyasından öğrenmek, gölgesi yol gösterecek birini hep beklemek olabilir. Kimin fikrine katılmadan da değer veriyorsun?',
      'İnançların zor eşiklerden geçerek derinleşiyor olabilir. Armağanı sınanmış bir anlam, gölgesi her umuda kuşkuyla bakmak olabilir. Neye hâlâ güvenebildiğini fark ediyor musun?',
      'Keşfetmek ve anlamak hayatının sürekli yenilenen bir damarı olabilir. Armağanı ufuk açan bir merak, gölgesi bir sonraki yolculuk için bugünü atlamak olabilir. Öğrendiklerini nerede yaşıyorsun?',
      'Bilgin ve görüşün mesleğinde öne çıkmanı sağlayabilir. Armağanı yol gösteren bir uzmanlık, gölgesi bilmiyorum demeyi itibarsızlık saymak olabilir. İşinde hâlâ öğrenci olduğun alan hangisi?',
      'Aynı ideali paylaşan topluluklar ufkunu büyütüyor olabilir. Armağanı ortak bir vizyon, gölgesi farklı düşüneni dışarıda bırakmak olabilir. Çevrende sana karşı çıkabilen kim var?',
      'İnancını ve arayışını sessizce, kendi içinde yaşıyor olabilirsin. Armağanı gösterişsiz bir bilgelik, gölgesi hiç sınanmayan bir iç dünyaya sığınmak olabilir. Bu düşüncelerini kiminle tartmak istersin?'
    ],
    [ // 10: kariyer ve toplumsal yer
      'Mesleğin kişiliğinden ayrı düşünülemeyecek kadar sana ait olabilir. Armağanı kendi adınla bir yol açmak, gölgesi işteki eleştiriyi kimliğine saymak olabilir. Unvanın olmasa kendini nasıl tanıtırdın?',
      'Kariyer hedeflerin gelir ve güvenlik ihtiyacıyla birlikte yürüyor olabilir. Armağanı ölçülü ve sağlam yükseliş, gölgesi sevmediğin işte güvence için kalmak olabilir. Para dışında işinden ne bekliyorsun?',
      'Mesleki yolun iletişim, yazı, ticaret ya da yakın bağlantılarla açılıyor olabilir. Armağanı doğru kişiye doğru sözü iletmek, gölgesi çok işe bölünüp yönünü yitirmek olabilir. Hangi tek alanda söz sahibi olmak istersin?',
      'Kariyerin aile, ev ya da köklerinle ilgili bir temele dayanıyor olabilir. Armağanı içten gelen bir meslek seçimi, gölgesi evin onayı için çalışmak olabilir. Başarını ilk kime göstermek istiyorsun?',
      'Yaratıcılığın ve sevdiğin şeyler mesleğe dönüşmek isteyebilir. Armağanı neşeyle yapılan görünür iş, gölgesi alkış azalınca yönü sorgulamak olabilir. İşinde sana en çok keyif veren an hangisi?',
      'Toplumdaki yerin gündelik emeğin ve işe yararlığınla kuruluyor olabilir. Armağanı sessizce biriken itibar, gölgesi görünmek için hep daha çok çalışmak olabilir. Yaptığın hangi işi artık anlatmalısın?',
      'Kariyerin ortaklar, müşteriler ya da eşin etkisiyle yön buluyor olabilir. Armağanı birlikte güçlenen bir meslek, gölgesi kendi hedefini karşındakine bırakmak olabilir. Bu yolda hangi karar yalnız senin?',
      'Mesleğin kriz, araştırma, ortak kaynak ya da dönüşüm gerektiren alanlara değebilir. Armağanı baskı altında yön vermek, gölgesi güç oyunlarına fazla gömülmek olabilir. İşinde neye ortak olmak istemiyorsun?',
      'Kariyer yolun öğrenme, öğretme ya da uzak coğrafyalarla genişliyor olabilir. Armağanı vizyonla ilerlemek, gölgesi hazırlığı bitmeyen bir eğitime çevirmek olabilir. Bildiklerinle bugün neye başlayabilirsin?',
      'İşin ve toplumdaki sorumluluğun hayatında büyük yer tutabilir. Armağanı kalıcı bir eser bırakmak, gölgesi yakınlarını takvimde sona atmak olabilir. Zirveye vardığında yanında kim olsun istersin?',
      'Meslekte ilerlemen çevren, ekibin ve ortak hedeflerle hızlanıyor olabilir. Armağanı birlikte etki yaratmak, gölgesi popüler olanın peşinde yön değiştirmek olabilir. Hangi topluluk için çalışmak seni heyecanlandırır?',
      'Mesleğinde perde arkası, yalnız çalışma ya da görünmeyen emek ağır basabilir. Armağanı gösterişsiz derinlik, gölgesi katkını başkasının üstlenmesine ses çıkarmamak olabilir. Emeğinin hangi kısmı bilinsin istiyorsun?'
    ],
    [ // 11: arkadaşlar, topluluk ve umutlar
      'Arkadaş ortamlarında öne çıkan, hevesi başlatan kişi sen olabilirsin. Armağanı çevreni harekete geçirmek, gölgesi grubu kendi planına çekmek olabilir. Umutlarından hangisi yalnız sana ait?',
      'Dostlukların ve hedeflerin gelirinle ilişkili fırsatlar taşıyor olabilir. Armağanı ortak emekten kazanç, gölgesi arkadaşlığı yarar hesabıyla tartmak olabilir. Hiçbir çıkar olmadan kimi arıyorsun?',
      'Çevren sık yazışmalar, haberler ve kısa buluşmalarla canlı kalıyor olabilir. Armağanı geniş bir bağlantı ağı, gölgesi tanıdık çok, sırdaş az kalması olabilir. İçini dökebildiğin kaç kişi var?',
      'Dostlarını evine almak, onları aileden saymak sana doğal gelebilir. Armağanı sıcak ve sadık bir çevre, gölgesi yeni insanlara kapıyı kapalı tutmak olabilir. Kime yer açmaya hazırsın?',
      'Umutların yaratıcılığın ve sevdiğin işlerle canlanıyor olabilir. Armağanı çevrene neşe ve ilham vermek, gölgesi grupta beğeni yarışına girmek olabilir. Hayalini kime süslemeden anlatabilirsin?',
      'Arkadaşlıkların iş yeri, ortak görevler ya da birine yardım etme üzerinden kurulabilir. Armağanı emekle pekişen dostluk, gölgesi çevrenin yapılacaklarını üstlenmek olabilir. Yalnız vakit geçirmek için kiminle buluşuyorsun?',
      'Yakın ilişkilerin ile arkadaş çevren birbirine karışıyor olabilir. Armağanı ortak bir sosyal hayat, gölgesi eşin ya da ortağın çevresinde erimek olabilir. Kendi dostluklarına ne kadar zaman ayırıyorsun?',
      'Bir topluluğa girdiğinde yüzeyde kalamıyor, derin bağ arıyor olabilirsin. Armağanı zor günde yanda duran dostluk, gölgesi sadakati sınavlarla ölçmek olabilir. Güvenini kim emekle kazandı?',
      'Seni heyecanlandıran çevreler fikir, eğitim ya da farklı kültür etrafında toplanabilir. Armağanı geleceğe dair canlı bir umut, gölgesi insanları fikirlerine göre elemek olabilir. Hangi yeni çevreyi tanımak istersin?',
      'Dostlukların ve hayallerin mesleki hedeflerine hizmet ediyor olabilir. Armağanı doğru insanlarla büyümek, gölgesi her tanışmayı kariyer fırsatı gibi görmek olabilir. Kim seni başarından bağımsız seviyor?',
      'Ait olduğun topluluklar geleceğe bakışını belirgin biçimde besleyebilir. Armağanı paylaşılan bir amaç, gölgesi grubun hayali yavaşlayınca kendi umudunu da askıya almak olabilir. Tek başına da sürdüreceğin dilek hangisi?',
      'Umutlarını uluorta söylemek yerine içinde büyütüyor olabilirsin. Armağanı sessiz ve inatçı bir hayal, gölgesi kalabalıkta yalnız hissetmek olabilir. Bir dileğini kime fısıldayabilirsin?'
    ],
    [ // 12: iç dünya, yalnızlık ve görünmeyen olan
      'İç dünyan yüzünden ve tavrından sezilebiliyor olabilir. Armağanı ince bir duyarlılık, gölgesi başkalarının havasını kendi ruh hâlin sanmak olabilir. Üzerindeki duygu bugün gerçekten kime ait?',
      'Görünmeyen kaygıların para ve değer konularında kendini gösterebilir. Armağanı sezgiyle kaynak bulmak, gölgesi hesapları belirsiz bırakıp rahatlamaya çalışmak olabilir. Neyin karşılığını sessizce veriyorsun?',
      'İçinde konuşulanlar zamanla söze ve yazıya dökülmek isteyebilir. Armağanı derinden gelen bir anlatım, gölgesi düşüncelerin gece boyunca dönüp durması olabilir. Zihnini boşaltmak için neyi yazabilirsin?',
      'Huzurun için evde kapıyı kapatıp yalnız kalmaya ihtiyaç duyabilirsin. Armağanı kendini onaran bir sessizlik, gölgesi sevdiklerinden habersizce uzaklaşmak olabilir. Yalnızlık ihtiyacını evdekilere nasıl anlatırsın?',
      'Gizli duyguların yaratıcı işlere ve gönül meselelerine sızıyor olabilir. Armağanı düşsel bir üretkenlik, gölgesi ulaşılamayanı sevmeyi güvenli bulmak olabilir. Hangi duygun karşılık beklemeden de yaratıma dönüşebilir?',
      'İç yorgunluğun gündelik düzenine ve çalışma temposuna yansıyabilir. Armağanı sessiz hizmet ve şefkat, gölgesi tükendiğini ancak iş aksayınca fark etmek olabilir. Dinlenmeye ihtiyacın olduğunu nereden anlıyorsun?',
      'Kendinde görmediğin yanlar yakın ilişkilerde karşına çıkabilir. Armağanı ayna tutan bağlardan öğrenmek, gölgesi kurtarıcı ya da kurtarılan rolüne girmek olabilir. Karşında seni en çok ne rahatsız ediyor?',
      'Sezgilerin gizli ve derin konularda güçlü çalışabilir. Armağanı başkasının acısını sözsüz anlamak, gölgesi korkuları kimseye açmadan büyütmek olabilir. Hangi korkun konuşulunca küçülebilir?',
      'İç huzurunu inanç, öğrenme ya da uzaklara çekilme ile buluyor olabilirsin. Armağanı sessizlikten doğan anlam, gölgesi zorluktan yüksek fikirlerle kaçmak olabilir. Hangi gerçek mesele seni burada bekliyor?',
      'Perde arkasında olgunlaşan şeyler zamanla mesleğinde görünür olabilir. Armağanı derinliği işe taşımak, gölgesi görünür olunca açığa düşmüş hissetmek olabilir. Hangi saklı yeteneğine iş hayatında yer açabilirsin?',
      'Sessiz yanın güvendiğin dostların arasında açılabiliyor olabilir. Armağanı şefkatli bir arkadaşlık, gölgesi herkesin derdini dinleyip kendininkini saklamak olabilir. Seni kim soru sorarak dinliyor?',
      'Yalnız kaldığında kendine döndüğün zengin bir alan olabilir. Armağanı dışarıya ihtiyaç duymayan bir dinginlik, gölgesi dünyayla temasın giderek seyrelmesi olabilir. Sessizlikten sonra ilk kime dönmek istiyorsun?'
    ]
  ];
  const HOUSE_RULER = {};
  for (let f = 1; f <= 12; f++) for (let t = 1; t <= 12; t++) HOUSE_RULER[f + '>' + t] = HR_MAIN[f][t - 1];
  // 1. ev yöneticisi 7. evde: "ev yöneticisi" = evin tepe noktasındaki burcun yöneticisi gezegen
  function houseRulers(n) {
    const out = [];
    for (let h = 1; h <= 12; h++) {
      const r = C.RULER[C.signOf(n.houses.cusps[h])], p = n.pts[r];
      if (!p) continue;
      out.push({ house: h, ruler: r, inHouse: p.house, head: `${h}. evin yöneticisi ${NAME[r]}, ${p.house}. evde`, text: HOUSE_RULER[h + '>' + p.house] });
    }
    return out;
  }


  // ------------------------------------------------------------------ ev yöneticisine gelen açılar: ev × ev × gezegen × açı
  const HR_PLANET = {
    Sun: [
      'Güneş’in kavuşumu {I} konularını hayatının merkezine yaklaştırabilir ve görünür kılabilir.',
      'Güneş’in sert açısı {I} konularında kendini kanıtlama baskısı ya da gurur sürtüşmesi doğurabilir.',
      'Güneş’in destekleyici açısı {I} konularında canlılık ve rahat bir özgüven verebilir.',
      'Güneş’le ince ayar isteyen temas {I} konularında kendini ifade etmek için küçük düzeltmeler gerektirebilir.'
    ],
    Moon: [
      'Ay’ın kavuşumu {I} konularını hassaslaştırabilir; ruh hâlin burada yönü belirleyebilir.',
      'Ay’ın sert açısı {I} konularında duygusal dalgalanma ve huzursuzluk yaratabilir.',
      'Ay’ın destekleyici açısı {I} konularında sezgisel bir rahatlık sağlayabilir; bu alan seni besleyebilir.',
      'Ay’la ince ayar isteyen temas {I} konularında ihtiyaçların ile alışkanlıkların arasında bir boşluk bırakabilir.'
    ],
    Mercury: [
      'Merkür’ün kavuşumu {I} konularını zihnine taşıyabilir; bu alanı çok düşünüp konuşabilirsin.',
      'Merkür’ün sert açısı {I} konularında yanlış anlaşılma ve tekrar tekrar tartılan kararlar getirebilir.',
      'Merkür’ün destekleyici açısı {I} konularında anlatmayı, öğrenmeyi ve çözüm bulmayı kolaylaştırabilir.',
      'Merkür’le ince ayar isteyen temas {I} konularında niyetin ile sözün arasında küçük kaymalara yol açabilir.'
    ],
    Venus: [
      'Venüs’ün kavuşumu {I} konularına yumuşaklık, çekim ve keyif katabilir.',
      'Venüs’ün sert açısı {I} konularında fazla uzlaşma ya da hoşnutsuzlukla değer sorusunu açabilir.',
      'Venüs’ün destekleyici açısı {I} konularında incelik getirebilir; insanlar sana sıcak yaklaşabilir.',
      'Venüs’le ince ayar isteyen temas {I} konularında verdiğin ile aldığının tam örtüşmediğini hissettirebilir.'
    ],
    Mars: [
      'Mars’ın kavuşumu {I} konularında atılganlığı artırabilir; sabırsızlık da yanında gelebilir.',
      'Mars’ın sert açısı {I} konularında çatışma ve öfke doğurabilir; gücü bir hedefe vermek yardımcı olabilir.',
      'Mars’ın destekleyici açısı {I} konularında cesaretle karar vermeyi ve girişmeyi kolaylaştırabilir.',
      'Mars’la ince ayar isteyen temas {I} konularında çabanın hedefe tam oturmadığı hissini verebilir.'
    ],
    Jupiter: [
      'Jüpiter’in kavuşumu {I} konularını genişletebilir; cömertlikle birlikte aşırılık da artabilir.',
      'Jüpiter’in sert açısı {I} konularında abartıya ve tutulması zor vaatlere yol açabilir.',
      'Jüpiter’in destekleyici açısı {I} konularında destek, iyimserlik ve yeni fırsatlar getirebilir.',
      'Jüpiter’le ince ayar isteyen temas {I} konularında büyüme isteği ile koşulların uyuşmadığını gösterebilir.'
    ],
    Saturn: [
      'Satürn’ün kavuşumu {I} konularına ciddiyet ve sınır getirebilir; emek zamanla kalıcılaşabilir.',
      'Satürn’ün sert açısı {I} konularında gecikme ve yük hissettirebilir; sabır burada olgunlaşabilir.',
      'Satürn’ün destekleyici açısı {I} konularında istikrar ve dayanıklılık sağlayabilir.',
      'Satürn’le ince ayar isteyen temas {I} konularında sorumluluk ile ihtiyaç arasında sürekli bir baskı yaratabilir.'
    ],
    Uranus: [
      'Uranüs’ün kavuşumu {I} konularında alışılmadık bir yol ve ani değişim isteği uyandırabilir.',
      'Uranüs’ün sert açısı {I} konularında beklenmedik kopuşlar ve istikrarsızlık hissi doğurabilir.',
      'Uranüs’ün destekleyici açısı {I} konularında yeniliği denemeyi ve özgürleşmeyi kolaylaştırabilir.',
      'Uranüs’le ince ayar isteyen temas {I} konularında değişim isteği ile düzen arasında huzursuzluk bırakabilir.'
    ],
    Neptune: [
      'Neptün’ün kavuşumu {I} konularını hayalle sarabilir; sınırlar burada bulanıklaşabilir.',
      'Neptün’ün sert açısı {I} konularında yanılsama ve hayal kırıklığı yaratabilir; doğrulamak işe yarayabilir.',
      'Neptün’ün destekleyici açısı {I} konularında sezgi, şefkat ve yaratıcı ilham verebilir.',
      'Neptün’le ince ayar isteyen temas {I} konularında ne istediğini belirsiz bırakan bir sis yaratabilir.'
    ],
    Pluto: [
      'Plüton’un kavuşumu {I} konularını yoğunlaştırabilir ve derinden dönüştürebilir.',
      'Plüton’un sert açısı {I} konularında güç mücadelesi ve denetim isteği ortaya çıkarabilir.',
      'Plüton’un destekleyici açısı {I} konularında sessizce güçlenme ve yenilenme imkânı sunabilir.',
      'Plüton’la ince ayar isteyen temas {I} konularında ertelenen bir değişimi tekrar tekrar hatırlatabilir.'
    ],
    Chiron: [
      'Kiron’un kavuşumu {I} konularında eski bir kırılganlığa dokunabilir ve onarma fırsatı açabilir.',
      'Kiron’un sert açısı {I} konularında yetersizlik hissini tetikleyebilir; kendine şefkat iyi gelebilir.',
      'Kiron’un destekleyici açısı {I} konularındaki hassasiyeti başkalarına da yarayan bir anlayışa çevirebilir.',
      'Kiron’la ince ayar isteyen temas {I} konularında tam anlaşılmadığın duygusunu uyandırabilir.'
    ],
    NorthNode: [
      'Kuzey Düğüm’ün kavuşumu {I} konularını büyüme yönünle birleştirebilir.',
      'Kuzey Düğüm’ün sert açısı {I} konularında alışkanlık ile yeni yön arasında gerilim doğurabilir.',
      'Kuzey Düğüm’ün destekleyici açısı {I} konularında anlamlı karşılaşmalara ve yön duygusuna kapı açabilir.',
      'Kuzey Düğüm’le ince ayar isteyen temas {I} konularında yönünden küçük sapmaları fark ettirebilir.'
    ]
  };
  const HR_KIND = { conj: 0, hard: 1, soft: 2, adj: 3 };
  // elle yazılmış özel yorumlar: anahtar "yönetilen ev>yöneticinin evi|gezegen|açı|gezegenin evi"
  const HR_SPECIFIC = {};
  function houseRulerAspectCore(h, planet, asp, z, inHouse) {
    const key = h + '>' + inHouse + '|' + planet + '|' + asp + '|' + z;
    if (inHouse && z && HR_SPECIFIC[key]) return HR_SPECIFIC[key];
    return HR_PLANET[planet][HR_KIND[kindOf(asp)]].replace('{I}', HR_ISSUE[h]);
  }
  function houseRulerAspectText(h, inHouse, planet, asp, z) {
    if (z && HR_SPECIFIC[h + '>' + inHouse + '|' + planet + '|' + asp + '|' + z]) return houseRulerAspectCore(h, planet, asp, z, inHouse);
    return `${cap(HR_ISSUE[h])} konuları ${HR_ARENA[inHouse]} yürür. ${houseRulerAspectCore(h, planet, asp, z, inHouse)}`;
  }
  function houseRulerAspects(n) {
    const out = [];
    const bodies = Object.keys(HR_PLANET);
    for (const r of houseRulers(n)) {
      const list = [];
      for (const a of n.aspects) {
        const other = a.a === r.ruler ? a.b : a.b === r.ruler ? a.a : null;
        if (!other || !HR_PLANET[other]) continue;
        const asp = a.asp;
        if (other === 'NorthNode' && !['conj', 'opp', 'sext', 'tri', 'sq'].includes(asp)) continue;
        list.push({ planet: other, asp, dev: a.dev, head: `${NAME[other]} (${n.pts[other].house}. evde) ${C.ASP[asp].name.toLocaleLowerCase('tr-TR')} (${num(a.dev)}°)`, text: houseRulerAspectCore(r.house, other, asp, n.pts[other].house, r.inHouse), full: houseRulerAspectText(r.house, r.inHouse, other, asp, n.pts[other].house), pHouse: n.pts[other].house, specific: !!HR_SPECIFIC[r.house + '>' + r.inHouse + '|' + other + '|' + asp + '|' + n.pts[other].house] });
      }
      list.sort((x, y) => x.dev - y.dev);
      out.push({ house: r.house, ruler: r.ruler, inHouse: r.inHouse, aspects: list });
    }
    return out;
  }

  // ------------------------------------------------------------------ konverjans
  const GROUP = e => e.tech === 'transit' ? (e.fast ? 'fast' : 'transit') : (e.tech === 'house' || e.tech === 'ingress') ? 'ingress' : e.tech.indexOf('prog') === 0 ? 'prog' : e.tech.indexOf('prof') === 0 ? 'prof' : e.tech;
  function tags(n, e) {
    const t = [];
    const add = (h, w) => { if (h >= 1 && h <= 12) t.push([h, w]); };
    const pointHouse = k => n.pts[k] ? n.pts[k].house : null;
    const ruled = k => C.CLASSICAL.includes(k) ? rulesHouses(n, k) : [];
    const wsOf = s => ((s - C.signOf(n.houses.asc) + 12) % 12) + 1;
    switch (e.tech) {
      case 'transit': case 'prog': case 'sa': case 'progAngle':
        add(pointHouse(e.target), 1); ruled(e.target).forEach(h => add(h, 0.6));
        if (e.target === 'ASC') add(1, 0.6); if (e.target === 'MC') add(10, 0.6);
        if (e.tech === 'transit') ruled(e.body).forEach(h => add(h, 0.4));
        break;
      case 'station': case 'eclipse':
        if (e.house) add(e.house, 1);
        (e.contacts || []).forEach(c => { add(pointHouse(c.target), 0.8); ruled(c.target).forEach(h => add(h, 0.5)); });
        break;
      case 'house': add(e.house, 1); break;
      case 'ingress': add(wsOf(e.sign), 0.6); break;
      case 'progHouse': add(e.house, 0.8); break;
      case 'progIngress': add(wsOf(e.sign), 0.6); break;
      case 'profYear': add(e.house, 1.5); add(pointHouse(e.lord), 1); break;
      case 'profMonth': add(e.house, 0.3); break;
      case 'zr': add(wsOf(e.sign), e.level <= 2 ? 1 : 0.3); add(pointHouse(e.lord), e.level <= 2 ? 0.5 : 0.15); break;
      case 'firdar': add(pointHouse(e.sub || e.major), 1); ruled(e.sub || e.major).forEach(h => add(h, 0.5)); break;
    }
    return t;
  }
  function themes(n, events) {
    // Aynı teknikten gelen çok sayıda olay tek bir katkı sayılır (en yükseği); puan, aynı eve değen
    // farklı tekniklerin toplamıdır. Böylece kalabalık bir natal ev değil, tekniklerin buluşması öne çıkar.
    const H = {};
    for (const e of events) {
      if (e.w < 2) continue;
      const g = GROUP(e);
      if (g === 'fast') continue;
      for (const [h, w] of tags(n, e)) {
        H[h] = H[h] || { house: h, byTech: {}, n: 0 };
        H[h].byTech[g] = Math.max(H[h].byTech[g] || 0, w * Math.pow(e.w / 3, 2));
        H[h].n++;
      }
    }
    return Object.values(H).map(x => {
      const techs = Object.keys(x.byTech);
      return { house: x.house, score: techs.reduce((a, g) => a + x.byTech[g], 0), techs: new Set(techs), techCount: techs.length, n: x.n, topic: HOUSE[x.house].topic, short: HOUSE[x.house].short };
    }).sort((a, b) => b.score - a.score);
  }
  function themeSentence(th) {
    if (!th.length) return '';
    const top = th.slice(0, 2);
    const t = top.map(x => `${x.house}. ev (${x.short})`);
    const k = Math.max(...top.map(x => x.techCount));
    return `${t.join(' ve ')}${k >= 3 ? ` · ${k} farklı teknik aynı alana değiyor` : ''}`;
  }

  // ------------------------------------------------------------------ derin sentez istemi
  function fmtDate(ut) { return C.dateFromUt(ut).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function posTxt(lon) { const s = C.signOf(lon), d = C.norm(lon) - s * 30; return `${C.SIGNS[s]} ${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`; }
  function natalBrief(n) {
    const keys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'ASC', 'MC', 'Fortune', 'Spirit'];
    const lines = keys.map(k => {
      const p = n.pts[k], d = n.dig[k];
      const rh = C.CLASSICAL.includes(k) ? rulesHouses(n, k) : [];
      return `- ${NAME[k]}: ${posTxt(p.lon)}${p.retro ? ' (geri)' : ''}, ${p.house}. ev${rh.length ? `, ${rh.join('/')}. ev yöneticisi` : ''}${d ? `, dignity puanı ${d.score}` : ''}`;
    });
    const asp = n.aspects.filter(a => a.dev <= 3).slice(0, 12).map(a => `${NAME[a.a]} ${C.ASP[a.asp].name.toLocaleLowerCase('tr-TR')} ${NAME[a.b]} (${num(a.dev)}°)`);
    return `${n.isDay ? 'Gündüz' : 'Gece'} haritası, harita yöneticisi ${NAME[n.chartRuler]}, ev sistemi ${({ P: 'Placidus', K: 'Koch', W: 'burç evleri', O: 'Porphyry', E: 'eşit ev', R: 'Regiomontanus' })[n.houses.hsys]}.\n${lines.join('\n')}\nSıkı natal açılar: ${asp.join('; ')}.`;
  }
  function lordsBrief(n, sn) {
    const p = sn.profection, f = sn.firdar;
    const zr = lot => sn.zr[lot].slice(0, 3).map(x => `L${x.level} ${C.SIGNS[x.sign]} (${NAME[x.lord]}, ${fmtDate(x.start)}–${fmtDate(x.end)}${x.peak ? `, Talih'ten ${x.peak}.` : ''}${x.lb ? ', bağın çözülmesi' : ''})`).join(' / ');
    return [
      `Profeksiyon: ${p.age} yaş, ${p.house}. ev (${C.SIGNS[p.sign]}), yılın lordu ${NAME[p.lord]}; ay: ${p.month.house}. ev (${C.SIGNS[p.month.sign]}), ay lordu ${NAME[p.month.lord]}.`,
      `Zodyakal salınım, Ruh: ${zr('Spirit')}.`,
      `Zodyakal salınım, Talih: ${zr('Fortune')}.`,
      f ? `Firdar: ${NAME[f.major.lord]}${f.sub ? ' / ' + NAME[f.sub.lord] : ''}.` : ''
    ].filter(Boolean).join('\n');
  }
  function eventLine(n, e) {
    const d = fmtDate(e.ut);
    let t = '';
    switch (e.tech) {
      case 'transit': t = `Transit ${NAME[e.body]} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} haritandaki ${NAME[e.target]}${e.passes > 1 ? ` (geçiş ${e.pass}/${e.passes})` : ''}${e.retro ? ', geri' : ''}`; break;
      case 'ingress': t = `${NAME[e.body]} ${C.SIGNS[e.sign]} burcuna girer`; break;
      case 'house': t = `${NAME[e.body]} haritanın ${e.house}. evine girer`; break;
      case 'station': t = `${NAME[e.body]} ${e.dir === 'R' ? 'geri' : 'ileri'} istasyon, ${posTxt(e.lon)}${e.contacts.length ? `, haritandaki ${e.contacts.map(c => NAME[c.target]).join('/')} ile temas` : ''}`; break;
      case 'eclipse': t = `${({ total: 'Tam', annular: 'Halkalı', partial: 'Parçalı', penumbral: 'Yarıgölge' })[e.kind]} ${e.solar ? 'Güneş' : 'Ay'} tutulması, ${posTxt(e.lon)}, haritanın ${e.house}. evi${e.contacts.length ? `, haritandaki ${e.contacts.map(c => NAME[c.target]).join('/')} ile temas` : ''}`; break;
      case 'prog': case 'progAngle': t = `${PROG_NAME[e.body]} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} haritandaki ${NAME[e.target]}`; break;
      case 'progIngress': t = `${PROG_NAME[e.body]} ${C.SIGNS[e.sign]} burcuna geçer`; break;
      case 'progHouse': t = `İlerletilmiş Ay haritanın ${e.house}. evine geçer`; break;
      case 'progPhase': t = `İlerletilmiş ${e.phase}`; break;
      case 'sa': t = `Güneş arkı ${NAME[e.body]} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} haritandaki ${NAME[e.target]}`; break;
      case 'profYear': t = `Yeni profeksiyon yılı: ${e.house}. ev (${C.SIGNS[e.sign]}), yılın lordu ${NAME[e.lord]}`; break;
      case 'profMonth': t = `Aylık profeksiyon: ${e.house}. ev (${C.SIGNS[e.sign]}), ay lordu ${NAME[e.lord]}`; break;
      case 'firdar': t = `Firdar: ${NAME[e.major]}${e.sub && e.sub !== e.major ? ' / ' + NAME[e.sub] : ''} başlar`; break;
      case 'zr': t = `ZR ${e.lot === 'Spirit' ? 'Ruh' : 'Talih'} L${e.level}: ${C.SIGNS[e.sign]} (${NAME[e.lord]})${e.peak ? `, Talih'ten ${e.peak}.` : ''}${e.lb ? ', bağın çözülmesi' : ''}`; break;
    }
    return `- ${d}: ${t}${e.lordHit ? ' [yılın lorduna değiyor]' : ''} (öncelik ${e.w})`;
  }
  function synthesisPrompt(n, opt) {
    // opt: { title, sn (anlık görünüm), events, themes }
    const ev = (opt.events || []).filter(e => e.w >= 2).slice(0, 40);
    const th = (opt.themes || []).slice(0, 4).map(x => `${x.house}. ev (${x.topic}): puan ${num(x.score)}, ${x.techCount} teknik`).join('; ');
    return [
      'Sen deneyimli bir astrologsun. Helenistik zaman lordu tekniklerini (profeksiyon, zodyakal salınım, firdar) modern transit, progresyon ve güneş arkıyla birleştiriyor; Bruno ve Louise Huber okulunun psikolojik derinliğiyle yorumluyorsun.',
      'Aşağıdaki veriler hesaplanmıştır. Yeni hesap yapma ve verilmeyen bir konum, tarih ya da açı uydurma. Kesin hüküm verme: eğilim ve tema dilinde yaz. Korkutucu ya da kaderci dil kullanma. Sağlık, hukuk ve para konusunda somut tavsiye verme. Tekniklerin aynı konuda üst üste bindiği yerleri özellikle işaretle, çelişen sinyalleri de söyle.',
      'Türkçe yaz, ikinci tekil şahıs kullan. Biçim (Markdown): "## Ana tema" (2–3 cümle), "## Zamanlama" (en çok 6 madde, her biri tarihle başlasın), "## İç dünya" (psikolojik katman, tek paragraf), "## Somut alanlar" (ev konuları üzerinden, tek paragraf), "## Dikkat ve fırsat" (iki madde). Toplam 350–500 kelime.',
      '',
      `DÖNEM: ${opt.title}`,
      '',
      'NATAL HARİTA',
      natalBrief(n),
      '',
      'ZAMAN LORDLARI (dönem başında)',
      lordsBrief(n, opt.sn),
      '',
      'KONVERJANS (kural tabanlı ev puanları)',
      th || 'belirgin bir yoğunlaşma yok',
      '',
      'DÖNEMDEKİ TETİKLEYİCİLER',
      ev.length ? ev.map(e => eventLine(n, e)).join('\n') : '- bu dönemde öncelikli tetikleyici yok',
      '',
      'ŞU AN ORB İÇİNDEKİ TEMASLAR',
      (opt.sn.transitAspects || []).filter(a => !['Moon'].includes(a.body)).slice(0, 10).map(a => `- Transit ${NAME[a.body]} ${C.ASP[a.asp].name.toLocaleLowerCase('tr-TR')} haritandaki ${NAME[a.target]} (${num(a.dev)}°)`).join('\n') || '- yok'
    ].join('\n');
  }


  // ------------------------------------------------------------------ güneş dönüşü yorumu
  const SR_ANGLE = {
    Sun: 'yılın merkezinde kimlik ve görünürlük durur',
    Moon: 'duygular, beden ve ev konuları yıl boyunca öne çıkar',
    Mercury: 'yazı, belge, sınav ve yolculuk yoğunlaşır',
    Venus: 'ilişkiler ve keyif yılın tonunu yumuşatır',
    Mars: 'canlılık ve mücadele yüksek; aceleci kararlar ve sürtüşmeye dikkat',
    Jupiter: 'büyüme, destek ve fırsat yılı',
    Saturn: 'sorumluluk, sınav ve yapı kurma yılı; emek uzun vadede kalıcı sonuç verir',
    Uranus: 'beklenmedik değişim ve özgürleşme yılı',
    Neptune: 'belirsizlik ve ilham yılı; belgeleri ve vaatleri iki kez kontrol et',
    Pluto: 'köklü dönüşüm ve güç ilişkileri yılı'
  };
  function srText(n, sr, prof) {
    const out = [];
    const a = sr.houses.asc, as = C.signOf(a), nh = sr.natalHouseOfAsc;
    out.push(`Dönüş Yükselen’i ${C.SIGNS[as]} burcunda ve doğum haritanın ${nh}. evine düşüyor: bu yaş yılında ${HOUSE[nh].topic} konuları ön plandadır. ${C.SIGNS[as]} yükselen yıla ${SIGN[as].light} bir tavır verir.`);
    const sh = sr.pts.Sun.house;
    out.push(`Dönüş Güneş’i dönüş haritasının ${sh}. evinde: yılın gücü ve emeği en çok ${HOUSE[sh].topic} alanına akar. ${[1, 4, 7, 10].includes(sh) ? 'Köşe evde olduğu için yıl dışa dönük ve olaylı geçme eğilimindedir.' : [3, 6, 9, 12].includes(sh) ? 'Düşen evde olduğu için yıl daha çok hazırlık, öğrenme ve iç düzenleme yılıdır.' : 'Ardıl evde olduğu için yıl birikim ve sağlamlaştırma yılıdır.'}`);
    const mh = sr.pts.Moon.house, ms = sr.pts.Moon.sign;
    out.push(`Dönüş Ay’ı ${C.SIGNS[ms]} burcunda, ${mh}. evde: duygusal ihtiyaçlar ve gündelik değişkenlik ${HOUSE[mh].short} alanında yaşanır; Ay ${SIGN[ms].light} bir ruh hâli getirir.`);
    const lord = C.RULER[as], lp = sr.pts[lord];
    out.push(`Dönüş yükseleninin yöneticisi ${NAME[lord]}, dönüş haritasının ${lp.house}. evinde (${HOUSE[lp.house].short})${lp.retro ? ' ve geri harekette; yılın işleri gözden geçirme ve gecikmeyle ilerleyebilir' : ''}. Yılın yönünü bu alan belirler.`);
    const ang = [];
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      for (const [lab, lon] of [['Yükselen', sr.houses.asc], ['MC', sr.houses.mc], ['Alçalan', C.norm(sr.houses.asc + 180)], ['IC', C.norm(sr.houses.mc + 180)]]) {
        if (Math.abs(C.sdiff(sr.pts[k].lon, lon)) <= 5) ang.push(`${NAME[k]} ${lab} üzerinde: ${SR_ANGLE[k]}`);
      }
    }
    if (ang.length) out.push(`Köşelerdeki gezegenler yılın en belirgin imzasıdır. ${cap(joinSemi(ang))}.`);
    const angular = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].filter(k => [1, 4, 7, 10].includes(sr.pts[k].house)).length;
    out.push(angular >= 4 ? 'Kişisel gezegenlerin çoğu köşe evlerde: hareketli, görünür ve kararların hızlı alındığı bir yıl.' : angular <= 1 ? 'Kişisel gezegenlerin azı köşe evlerde: dış olaylardan çok iç süreçlerin ağır bastığı bir yıl.' : '');
    if (prof && (prof.sign === as || C.RULER[prof.sign] === lord)) out.push(`Dönüş yükseleni profeksiyon yılıyla aynı yönü gösteriyor (yılın lordu ${NAME[prof.lord]}): iki teknik aynı konuyu vurguluyor.`);
    return out.filter(Boolean);
  }

  // Ay dönüşü: Ay'ın doğum konumuna döndüğü anın haritası, yaklaşık bir ayı anlatır
  function lrText(n, lr) {
    const out = [];
    const a = lr.houses.asc, as = C.signOf(a), nh = lr.natalHouseOfAsc;
    out.push(`Ay dönüşü Yükselen’i ${C.SIGNS[as]} burcunda ve doğum haritanın ${nh}. evine düşüyor: bu ay ${HOUSE[nh].topic} konuları ön plana çıkabilir. ${C.SIGNS[as]} yükselen aya ${SIGN[as].light} bir ton verir.`);
    const mh = lr.pts.Moon.house, ms = lr.pts.Moon.sign;
    out.push(`Dönüş Ay’ı doğum konumunda, yani ${C.SIGNS[ms]} burcunda ve dönüş haritasının ${mh}. evinde: bu ay duygusal ihtiyaçlar ${HOUSE[mh].short} alanında hissedilir. Ay doğum haritandaki yerine döndüğü için kendini tanıdık, “evde” hissedebilir ya da eski kalıplar yeniden canlanabilir.`);
    const sh = lr.pts.Sun.house;
    out.push(`Dönüş Güneş’i ${C.SIGNS[lr.pts.Sun.sign]} burcunda, ${sh}. evde: bu ayın bilinçli odağı ve emeği ${HOUSE[sh].topic} tarafına akabilir.`);
    const lord = C.RULER[as], lp = lr.pts[lord];
    out.push(`Dönüş yükseleninin yöneticisi ${NAME[lord]}, ${lp.house}. evde (${HOUSE[lp.house].short})${lp.retro ? ' ve geri harekette; bu ayın işleri gözden geçirme ve gecikmeyle ilerleyebilir' : ''}. Ayın yönünü bu alan ve bu gezegenin durumu belirler.`);
    const ang = [];
    for (const k of ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      for (const [lab, lon] of [['Yükselen', lr.houses.asc], ['MC', lr.houses.mc], ['Alçalan', C.norm(lr.houses.asc + 180)], ['IC', C.norm(lr.houses.mc + 180)]]) {
        if (Math.abs(C.sdiff(lr.pts[k].lon, lon)) <= 5) ang.push(`${NAME[k]} ${lab} üzerinde: ${SR_ANGLE[k]}`);
      }
    }
    if (ang.length) out.push(`Köşelerdeki gezegenler ayın en belirgin imzasıdır. ${cap(joinSemi(ang))}.`);
    const angular = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].filter(k => [1, 4, 7, 10].includes(lr.pts[k].house)).length;
    out.push(angular >= 4 ? 'Kişisel gezegenlerin çoğu köşe evlerde: hareketli, görünür ve olaylı bir ay.' : angular <= 1 ? 'Kişisel gezegenlerin azı köşe evlerde: dış olaylardan çok iç süreçlerin ağır bastığı, sakin bir ay.' : 'Köşe evlerdeki gezegen sayısı orta düzeyde: ay hem iç hem dış olaylarla dengeli geçebilir.');
    out.push('Ay dönüşü haritası kısa vadeli bir göstergedir ve yaklaşık 27 gün geçerlidir; yıllık çerçeve için Güneş dönüşüne, günlük ritim için Bugün sen sekmesine bak.');
    return out.filter(Boolean);
  }

  // ---------------------------------------------------------------- dönüş haritaları: katmanlı okuma (Güneş ve Ay dönüşü ortak)
  // Dönüş evi ile doğum evi arasındaki bağ: aynı ev, karşıt, kare, üçgen, sekstil ya da yan yana
  function houseLink(h, nh, span) {
    const d = (h - nh + 12) % 12, a = `${HOUSE[h].short}`, b = `${HOUSE[nh].short}`;
    if (d === 0) return `Dönüş evi ile doğum evi aynı (${h}. ev): ${a} konusu doğum haritandaki asıl sahnesine geri dönüyor; bu ${span} o alanda tanıdık kalıplar yeniden canlanır ve konu normalden daha belirgin yaşanır.`;
    const rel = { 6: 'karşıt iki alan: biri öbürünü dengeler ya da çekiştirir, ikisi arasında gidip gelebilirsin', 3: 'kare ilişkisi: ikisi sürtünerek ilerler, bu da seni harekete geçiren bir gerilim üretir', 9: 'kare ilişkisi: ikisi sürtünerek ilerler, bu da seni harekete geçiren bir gerilim üretir', 4: 'üçgen ilişkisi: iki alan birbirini akıcı biçimde besler', 8: 'üçgen ilişkisi: iki alan birbirini akıcı biçimde besler', 2: 'sekstil ilişkisi: iki alan birbirini destekler, fırsatı sen çevirirsen verimli olur', 10: 'sekstil ilişkisi: iki alan birbirini destekler, fırsatı sen çevirirsen verimli olur', 1: 'yan yana evler: konu bir sonraki evin gündemine kayar', 11: 'yan yana evler: konu bir önceki evin gündemine yaslanır', 5: 'kuinkunks ilişkisi: iki alan birbirine uymuyor, ayarlama gerektirir', 7: 'kuinkunks ilişkisi: iki alan birbirine uymuyor, ayarlama gerektirir' }[d];
    return `Dönüşte ${h}. evde (${a}), doğum haritanda ise ${nh}. eve (${b}) denk geliyor: ${rel}. ${HOUSE[h].topic} meselelerini bu ${span} ${HOUSE[nh].topic} alanının kalıplarıyla yaşaman olası.`;
  }
  const RET_ASP = {
    conj: ['kavuşum', 'bu iki konu içiçe geçiyor; ayrı ayrı ele almak zor olabilir ve etkisi yoğun hissedilir.'],
    opp: ['karşıt', 'bu iki konu karşılıklı duruyor; birini öbürüne karşı tutma ya da ikisi arasında gidip gelme eğilimi olabilir.'],
    sq: ['kare', 'bu iki konu sürtünüyor; gerilim bir şeyleri harekete geçirir ama yorabilir.'],
    tri: ['üçgen', 'bu iki konu birbirini kolayca besliyor; akıcı bir destek var, ama kendiliğinden gelen şeyi değerlendirmek sana kalıyor.'],
    sext: ['sekstil', 'bu iki konu arasında bir fırsat kapısı var; harekete geçersen işe yarar.']
  };
  const EL_T = [
    ['ateş', 'Kişisel gezegenlerde ateş ağır basıyor: girişim, heves ve hız öne çıkar; sabır ve bitirme disiplini dengeleyici olur.'],
    ['toprak', 'Kişisel gezegenlerde toprak ağır basıyor: somut iş, para, beden ve düzen öne çıkar; fazla temkin hareketi yavaşlatabilir.'],
    ['hava', 'Kişisel gezegenlerde hava ağır basıyor: konuşma, bağlantı, fikir ve planlar öne çıkar; fikirlerin eyleme dönmesi için ayrıca çaba gerekir.'],
    ['su', 'Kişisel gezegenlerde su ağır basıyor: duygular, sezgi ve ilişkiler öne çıkar; sınır koymak ve duyguyu somut bir işe bağlamak dengeleyici olur.']
  ];
  const MOD_T = [
    ['öncü', 'Öncü (hareketli) burçlar çoğunlukta: yeni başlangıçlar ve kararlar vurgulanıyor.'],
    ['sabit', 'Sabit burçlar çoğunlukta: süregiden işler, direnç ve sürdürme vurgulanıyor; değişim yavaş gelir.'],
    ['değişken', 'Değişken burçlar çoğunlukta: uyum, geçiş ve esneklik vurgulanıyor; yönün sık ayarlanması gerekebilir.']
  ];
  const PHASE_T = {
    'Yeni Ay': 'Güneş ve Ay kavuşmada: yeni bir döngünün tohumu atılıyor; başlangıçlar öne çıkar.',
    'Hilal': 'Hilal evresi: bir niyetin ilk adımları ve ilk dirençler.',
    'İlk dördün': 'İlk dördün evresi: karar ve eylem gerektiren bir kriz noktası; engeller aşılırsa ivme kazanılır.',
    'Şişkin Ay': 'Şişkin Ay evresi: çalışma, ayrıntı ve olgunlaştırma zamanı.',
    'Dolunay': 'Dolunay evresi: sonuçların göründüğü, ilişkilerin ve karşıtlıkların netleştiği bir doruk.',
    'Yayılan Ay': 'Yayılan Ay evresi: öğrenileni paylaşma, anlatma ve dağıtma zamanı.',
    'Son dördün': 'Son dördün evresi: gözden geçirme ve eskiyi bırakma kriz noktası.',
    'Balsamik Ay': 'Balsamik evre: dinlenme, bırakma ve yeni döngüye hazırlanma zamanı.'
  };
  /* Dönüş gezegeni ↔ doğum noktası temasları (liste-deste için; metinler returnReading ile aynı) */
  function returnContacts(kind, n, c) {
    const yr = kind === 'year', out = [];
    const orbs = { conj: yr ? 3 : 2, opp: yr ? 3 : 2, sq: yr ? 3 : 2, tri: yr ? 2 : 1.5, sext: yr ? 2 : 1.5 }, asp = { 0: 'conj', 60: 'sext', 90: 'sq', 120: 'tri', 180: 'opp' };
    const RK = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], NK = RK.concat(['ASC', 'MC']);
    for (const a of RK) for (const b of NK) {
      if (a === b || (a === 'Moon' && b === 'Moon')) continue;
      if (!yr && ['Uranus', 'Neptune', 'Pluto'].includes(a)) continue;
      if (!n.pts[b]) continue;
      const dd = Math.abs(C.sdiff(c.pts[a].lon, n.pts[b].lon));
      for (const ang of [0, 60, 90, 120, 180]) { const dv = Math.abs(dd - ang); if (dv <= orbs[asp[ang]]) out.push({ a, b, asp: asp[ang], dev: dv }); }
    }
    out.sort((x, y) => x.dev - y.dev);
    return out.map(x => {
      const [an, tail] = RET_ASP[x.asp];
      const theme = (URA[x.a] && URA[x.b]) ? uraTheme(x.a, x.b) : `${HKEY(x.a)} (${KEY[x.a] || 'bir nokta'}) ile ${HKEY(x.b)} (${KEY[x.b] || 'bir nokta'}) aynı konuda karşılaşıyor.`;
      return { a: x.a, b: x.b, asp: x.asp, dev: x.dev, an, text: `${theme} ${cap(tail)}` };
    });
  }
  function returnReading(kind, n, c, prof) {
    const yr = kind === 'year', span = yr ? 'yıl' : 'ay', out = [], B = (l, t) => `<b>${l}.</b> ${t}`;
    const as = C.signOf(c.houses.asc), nh = c.natalHouseOfAsc, lord = C.RULER[as], lp = c.pts[lord];
    const frame = [
      `${C.SIGNS[as]} yükselen ${span === 'yıl' ? 'yıla' : 'aya'} ${SIGN[as].light} bir tavır veriyor ve doğum haritandaki ${nh}. evi (${HOUSE[nh].short}) sahneye çıkarıyor: bu ${span} ${HOUSE[nh].topic} konuları gündemde.`,
      `Dönüş Yükselen’i ${C.SIGNS[as]} burcunda; haritanın başlangıç noktası doğum haritandaki ${nh}. eve (${HOUSE[nh].short}) düşüyor. Bu ${span} ${HOUSE[nh].topic} konuları ilk sırada karşına çıkabilir ve dünyaya ${SIGN[as].light} bir yüzle çıkarsın.`,
      `Bu ${span}ın kapısı ${C.SIGNS[as]} yükselenle açılıyor (${SIGN[as].light} bir ton) ve doğum haritandaki ${nh}. evde (${HOUSE[nh].short}) duruyor: ${HOUSE[nh].topic} konuları bu ${span} ilk dikkat çeken alan.`
    ][(as + nh) % 3];
    out.push(B('Çerçeve', frame + (yr ? '' : ' Ay dönüşü kısa vadelidir (yaklaşık 27 gün); yıllık çerçeve Güneş dönüşündedir.')));
    out.push(B('Yönetici', `Yükselenin yöneticisi ${NAME[lord]}, dönüş haritasında ${lp.house}. evde (${HOUSE[lp.house].short}), doğum haritandaki ${lp.natalHouse}. eve denk geliyor${lp.retro ? ' ve geri harekette; işler gözden geçirme ve gecikmeyle ilerleyebilir' : ''}. ${houseLink(lp.house, lp.natalHouse, span)} ${[1, 4, 7, 10].includes(lp.house) ? 'Köşe evde olduğu için bu ' + span + ' yönü kolay fark edilir.' : ''}`));
    const sun = c.pts.Sun, moon = c.pts.Moon;
    out.push(B('Odak (Güneş)', `Dönüş Güneş’i ${C.SIGNS[sun.sign]} burcunda ve ${sun.house}. evde: bilinçli çaba ve görünürlük ${HOUSE[sun.house].topic} tarafına akıyor, ${SIGN[sun.sign].light} bir üslupla. ${houseLink(sun.house, sun.natalHouse, span)}`));
    out.push(B('Duygu (Ay)', `Dönüş Ay’ı ${C.SIGNS[moon.sign]} burcunda ve ${moon.house}. evde: duygusal ihtiyaçlar ${HOUSE[moon.house].short} alanında hissedilir, ${SIGN[moon.sign].light} bir ruh hâliyle. ${houseLink(moon.house, moon.natalHouse, span)}`));
    const roles = [['Mercury', 'Zihin ve iletişim'], ['Venus', 'Sevgi ve değer'], ['Mars', 'Canlılık ve eylem']].concat(yr ? [['Jupiter', 'Büyüme ve destek'], ['Saturn', 'Sorumluluk ve sınav']] : []);
    for (const [k, lab] of roles) {
      const p = c.pts[k];
      out.push(B(lab, `Dönüş ${NAME[k]} ${C.SIGNS[p.sign]} burcunda, ${p.house}. evde${p.retro ? ' (geri hareket)' : ''}: ${cap(P[k].target)} bu ${span} ${HOUSE[p.house].topic} alanında ${SIGN[p.sign].light} bir biçimde öne çıkar. ${houseLink(p.house, p.natalHouse, span)}${p.retro ? ' Geri hareket nedeniyle konu içe döner, yeniden ele alınır.' : ''}`));
    }
    if (yr) {
      const outers = ['Uranus', 'Neptune', 'Pluto'].filter(k => [1, 4, 7, 10].includes(c.pts[k].house) || [c.houses.asc, c.houses.mc].some(l => Math.abs(C.sdiff(c.pts[k].lon, l)) <= 5));
      if (outers.length) out.push(B('Yavaş gezegenler', outers.map(k => `${NAME[k]} dönüşte ${c.pts[k].house}. evde (${HOUSE[c.pts[k].house].short}): ${SR_ANGLE[k]}`).join('; ') + '. Bu gezegenler yavaş hareket ettiği için etkileri yıldan yıla sürer; dönüş haritası yalnızca hangi alana denk geldiklerini gösterir.'));
    }
    const ang = [];
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      for (const [lab, lon] of [['Yükselen', c.houses.asc], ['MC', c.houses.mc], ['Alçalan', C.norm(c.houses.asc + 180)], ['IC', C.norm(c.houses.mc + 180)]]) {
        if (Math.abs(C.sdiff(c.pts[k].lon, lon)) <= 5 && !(k === 'Moon' && !yr && false)) ang.push(`${NAME[k]} ${lab} üzerinde: ${SR_ANGLE[k].replace(/yıl/g, span)}`);
      }
    }
    if (ang.length) out.push(B('Köşeler', `Köşelerdeki gezegenler bu ${span}ın en belirgin imzasıdır. ${cap(joinSemi(ang))}.`));
    // doğum haritasıyla açılar (dönüş gezegeni → doğum noktası)
    const orbs = { conj: yr ? 3 : 2, opp: yr ? 3 : 2, sq: yr ? 3 : 2, tri: yr ? 2 : 1.5, sext: yr ? 2 : 1.5 }, asp = { 0: 'conj', 60: 'sext', 90: 'sq', 120: 'tri', 180: 'opp' };
    const hits = [], RK = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], NK = RK.concat(['ASC', 'MC']);
    for (const a of RK) for (const b of NK) {
      if (a === b || (a === 'Moon' && b === 'Moon')) continue;
      if (!yr && ['Uranus', 'Neptune', 'Pluto'].includes(a)) continue;
      if (!n.pts[b]) continue;
      const dd = Math.abs(C.sdiff(c.pts[a].lon, n.pts[b].lon));
      for (const ang of [0, 60, 90, 120, 180]) { const dv = Math.abs(dd - ang); if (dv <= orbs[asp[ang]]) hits.push({ a, b, asp: asp[ang], dev: dv }); }
    }
    hits.sort((x, y) => x.dev - y.dev);
    const top = hits.slice(0, yr ? 6 : 4);
    if (top.length) {
      out.push(B('Doğum haritanla temaslar', `Dönüş haritasındaki gezegenler, doğum haritandaki noktalarla ${yr ? '3' : '2'}° içinde ${top.length > 1 ? top.length + ' belirgin temas' : 'bir belirgin temas'} kuruyor (en sıkısı başta). Bu, bu ${span}ın doğum haritandaki hangi temalara dokunduğunu gösterir.`));
      for (const x of top) {
        const [an, tail] = RET_ASP[x.asp];
        const theme = (URA[x.a] && URA[x.b]) ? uraTheme(x.a, x.b) : `${HKEY(x.a)} (${KEY[x.a] || 'bir nokta'}) ile ${HKEY(x.b)} (${KEY[x.b] || 'bir nokta'}) aynı konuda karşılaşıyor.`;
        out.push(B(`Dönüş ${HKEY(x.a)} · doğum ${HKEY(x.b)} · ${an}`, `${fm(x.dev, 1)}° sapmayla: ${theme} ${cap(tail)}`));
      }
    }
    // ev bağlantıları özeti
    const same = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].filter(k => c.pts[k].house === c.pts[k].natalHouse);
    out.push(B('Ev bağlantıları', same.length
      ? `${same.map(k => NAME[k]).join(', ')} dönüş ve doğum haritasında aynı evde: ${same.length > 2 ? 'bu ' + span + ' doğum haritandaki temel sahnelerin çoğuna geri dönüyor; tanıdık konular yinelenir.' : 'bu gezegenlerin konuları doğum haritandaki yerlerinde vurgulanır.'}`
      : `Kişisel gezegenlerin hiçbiri dönüşte doğum evinde durmuyor: bu ${span} konular doğum haritandaki alışılmış sahnelerden başka alanlara taşınıyor; yenilik ve alışılmadık alanlarla temas ön planda.`));
    // denge: element ve nitelik
    const pk = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'], el = [0, 0, 0, 0], md = [0, 0, 0];
    for (const k of pk) { el[c.pts[k].sign % 4]++; md[c.pts[k].sign % 3]++; }
    const ie = el.indexOf(Math.max(...el)), im = md.indexOf(Math.max(...md));
    out.push(B('Denge', `${el[ie] >= 3 ? EL_T[ie][1] : 'Elementler dengeli dağılmış: hiçbir öğe baskın değil.'} ${md[im] >= 3 ? MOD_T[im][1] : ''}`.trim()));
    const retro = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].filter(k => c.pts[k].retro);
    if (retro.length) out.push(B('Geri hareket', `${retro.map(k => NAME[k]).join(', ')} dönüşte geri hareketli: ${retro.length > 2 ? 'bu ' + span + ' içe dönük, gözden geçirmeli ve yavaşlatıcı; yeni işler yerine yarım kalanlar tamamlanır.' : 'ilgili konular bu ' + span + ' aceleyle değil, yeniden bakarak ilerler.'}`));
    const el0 = C.norm(moon.lon - sun.lon), pn = phaseName(el0);
    out.push(B('Evre', `${PHASE_T[pn]} (dönüş anında Güneş–Ay açısı ${Math.round(el0)}°).`));
    if (yr && prof && (prof.sign === as || C.RULER[prof.sign] === lord)) out.push(B('Profeksiyonla bağ', `Dönüş yükseleni profeksiyon yılıyla aynı yönü gösteriyor (yılın lordu ${NAME[prof.lord]}): iki teknik aynı konuyu vurguluyor.`));
    out.push(B('Gözlem sorusu', yr ? `Bu yaş yılında ${HOUSE[sun.house].topic} konusunda neyi bilinçli olarak farklı yapmak istiyorsun ve doğum haritandaki ${HOUSE[sun.natalHouse].short} alanından ne taşıyorsun?` : `Bu ay ${HOUSE[sun.house].topic} konusunda küçük ama somut hangi adımı atabilirsin, ${HOUSE[moon.house].short} alanındaki duygunu nasıl beslersin?`));
    return out.filter(Boolean);
  }

  // ---------------------------------------------------------------- draconic harita yorumları
  const DRAC = {
    Sun: 'ruhun merkezi, kendin için asıl ne olmak istediğin', Moon: 'ruhun duygusal ihtiyacı ve en derin güvenlik arayışı', Mercury: 'ruhun düşünme ve anlama biçimi',
    Venus: 'ruhun sevgi, değer ve uyum arayışı', Mars: 'ruhun istek ve eylem dürtüsü', Jupiter: 'ruhun inanç ve anlam arayışı', Saturn: 'ruhun ders, sorumluluk ve sınır alanı',
    Uranus: 'ruhun özgürleşme ve kalıp kırma isteği', Neptune: 'ruhun ideal, ilham ve aşkınlık özlemi', Pluto: 'ruhun dönüşüm ve vazgeçme alanı', Chiron: 'ruhun yara ve şifa alanı',
    ASC: 'ruhun dışa vurmak istediği yüz', MC: 'ruhun yaşam amacı ve çağrısı'
  };
  const DRAC_ASP = {
    conj: ['kavuşum', 'ruhsal eğilimle yaşanan hayat bu noktada üst üste biniyor: içinden gelen ile dışarıda yaşadığın aynı yönde; bu alan senin için güçlü ve tutarlı bir imza olabilir.'],
    opp: ['karşıt', 'ruhsal eğilimle yaşanan hayat karşılıklı duruyor: içinden gelenin tersini yaşıyor olabilirsin; denge ancak ikisini birlikte görünce kurulur.'],
    sq: ['kare', 'ruhsal eğilimle yaşanan hayat sürtünüyor: iç çağrı ile dış davranış arasındaki gerilim, seni zorlayan ama geliştiren bir ders olabilir.'],
    tri: ['üçgen', 'ruhsal eğilimle yaşanan hayat uyum içinde: yeteneğin doğal akıyor; bunu fark etmek ve bilinçli kullanmak sana kalıyor.'],
    sext: ['sekstil', 'bir fırsat kapısı: ruhsal eğilimle yaşanan hayat arasında köprü kurmak için küçük bir adım yeterli olabilir.']
  };
  function dracSignRel(ds, ns) {
    const d = (ds - ns + 12) % 12;
    if (d === 0) return 'ikisi aynı burçta: ruhsal eğilim ile yaşanan kişilik aynı çizgide, içte ve dışta tutarlılık yüksek.';
    if (d === 4 || d === 8) return 'ikisi aynı elementten (üçgen): ruhsal eğilim ile kişilik uyumlu, doğal bir akış var.';
    if (d === 6) return 'ikisi karşıt burçlarda: içinden gelenle yaşadığın birbirini tamamlıyor ya da çekiştiriyor; bu alanda bir denge arayışı olabilir.';
    if (d === 3 || d === 9) return 'ikisi kare burçlarda: iç çağrı ile dış davranış arasında bir gerilim var; bu alan seni geliştiren bir ders gibi çalışır.';
    if (d === 2 || d === 10) return 'ikisi sekstil burçlarda: iki çizgi birbirini destekler, köprüyü sen kurarsan verimli olur.';
    return 'ikisi arasında doğrudan bir uyum ya da gerilim ilişkisi yok: ruhsal eğilim, günlük kişilikten ayrı bir yön gösteriyor olabilir.';
  }
  function dracHouseLink(on, h) {
    if (on === h) return `İkisi aynı evde (${h}. ev): ruhsal eğilim ile yaşanan hayat aynı sahnede buluşuyor; ${HOUSE[h].topic} alanı senin için tutarlı ve belirgin.`;
    const d = (on - h + 12) % 12;
    const rel = { 6: 'karşıt iki alan: biri öbürünü dengeler ya da çekiştirir', 3: 'sürtünen iki alan: gerilim seni harekete geçirir', 9: 'sürtünen iki alan: gerilim seni harekete geçirir', 4: 'birbirini akıcı biçimde besleyen iki alan', 8: 'birbirini akıcı biçimde besleyen iki alan', 2: 'birbirini destekleyen iki alan', 10: 'birbirini destekleyen iki alan', 1: 'yan yana alanlar: iç çağrı bir sonraki evin gündemine kayıyor', 11: 'yan yana alanlar: iç çağrı bir önceki evin gündemine yaslanıyor', 5: 'birbirine uymayan iki alan: ayarlama gerektirir', 7: 'birbirine uymayan iki alan: ayarlama gerektirir' }[d];
    return `Ruhsal eğilim (${HOUSE[on].topic}) ile yaşanan hayat (${HOUSE[h].topic}) arasında ${rel}.`;
  }
  function draconicReading(n, D, asps, noT) {
    const out = [], B = (l, t) => `<b>${l}.</b> ${t}`, nsn = C.signOf(n.pts.NorthNode.lon);
    out.push(B('Draconic nedir', `Draconic harita, zodyağın Kuzey Düğüm’den başlatılmasıyla kurulur: her noktadan düğümün boylamı çıkarılır, düğüm 0° Koç’a oturur. Doğum haritan ${C.SIGNS[nsn]} burcundaki Kuzey Düğüm’ü taşıyor; bu yüzden tüm noktalar ${Math.round(n.pts.NorthNode.lon)}° geriye kayıyor. Gelenek bu haritayı ruhun eğilimi, doğum haritasını ise bu eğilimin hayatta yaşanan hâli olarak okur. Bu bir gözlem hipotezidir; bilimsel olarak sınanmış değildir, okumayı bir ayna gibi kullan.`));
    const planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].concat(noT ? [] : ['ASC', 'MC']);
    for (const k of planets) {
      const p = D.pts[k]; if (!p) continue;
      const ns = C.signOf(p.nat), ds = p.sign;
      out.push(B(`Draconic ${HKEY(k)}`, `${C.SIGNS[ds]} burcunda. Bu, ${DRAC[k]} alanının ${SIGN[ds].light} bir tonda olduğunu söyler. Doğum haritanda ${HKEY(k)} ${C.SIGNS[ns]} burcunda, yani yaşanan hâli ${SIGN[ns].light}; ${dracSignRel(ds, ns)}`));
    }
    if (!noT) {
      out.push(B('Ev bağlantıları', 'Aşağıdaki kartlar, draconic noktaların doğum haritanın hangi evine düştüğünü ve doğum haritandaki gerçek yerleriyle ilişkisini gösterir. Draconic noktanın düştüğü ev ruhsal eğilimin sahnesini, doğum haritandaki ev ise yaşadığın sahneyi anlatır.'));
      for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
        const p = D.pts[k];
        out.push(B(`Draconic ${HKEY(k)} · ev`, `Draconic ${HKEY(k)} doğum haritanın ${p.onNatal}. evine (${HOUSE[p.onNatal].short}) düşüyor; doğum haritasında ${HKEY(k)} ${p.house}. evde (${HOUSE[p.house].short}). ${dracHouseLink(p.onNatal, p.house)}`));
      }
      const ac = D.pts.ASC, mcp = D.pts.MC;
      out.push(B('Draconic köşeler · ev', `Draconic Yükselen doğum haritanın ${ac.onNatal}. evine (${HOUSE[ac.onNatal].short}), draconic MC ${mcp.onNatal}. evine (${HOUSE[mcp.onNatal].short}) düşüyor: ruhun dışa vurmak istediği yüz ${HOUSE[ac.onNatal].topic} alanında, yaşam çağrısı ise ${HOUSE[mcp.onNatal].topic} alanında karşılık buluyor.`));
    }
    const top = asps.filter(x => !x.same).slice(0, 10);
    if (top.length) out.push(B('Doğum haritanla açılar', `Draconic noktalar doğum haritandaki noktalarla ${top.length} belirgin açı kuruyor (kavuşum, karşıt, kare 2°; üçgen, sekstil 1,5° orb; en sıkısı başta). Her açı, ruhsal eğilimin hayatındaki hangi alanla buluştuğunu gösterir.`));
    for (const x of top) {
      const [an, tail] = DRAC_ASP[x.asp];
      const theme = (URA[x.a] && URA[x.b]) ? uraTheme(x.a, x.b) : `${HKEY(x.a)} (${KEY[x.a] || 'bir nokta'}) ile ${HKEY(x.b)} (${KEY[x.b] || 'bir nokta'}) aynı konuda karşılaşıyor.`;
      out.push(B(`Draconic ${HKEY(x.a)} · doğum ${HKEY(x.b)} · ${an}`, `${fm(x.dev, 1)}° sapmayla: ${theme} ${cap(tail)}`));
    }
    const same = asps.filter(x => x.same && ['conj', 'opp'].includes(x.asp));
    if (same.length) out.push(B('Aynı gezegen, iki harita', `${same.map(x => `Draconic ${HKEY(x.a)} doğum ${HKEY(x.b)} ile ${DRAC_ASP[x.asp][0]} (${fm(x.dev, 1)}°)`).join('; ')}: bu gezegen için ruhsal eğilim ve yaşanan hâl doğrudan birleşiyor ya da karşılıklı duruyor; bu konu ruhsal çizginin merkezinde olabilir.`));
    const nodeNear = [];
    for (const k of planets) { const p = D.pts[k]; if (!p) continue; const a = Math.abs(C.sdiff(p.lon, 0)), b = Math.abs(C.sdiff(p.lon, 180)); if (a <= 5) nodeNear.push(`${HKEY(k)} Kuzey Düğüm’e ${fm(a, 1)}° mesafede`); else if (b <= 5) nodeNear.push(`${HKEY(k)} Güney Düğüm’e ${fm(b, 1)}° mesafede`); }
    if (nodeNear.length) out.push(B('Düğüm ekseni', `Draconic haritada düğüm ekseni 0° Koç / 0° Terazi’dedir. ${cap(nodeNear.join('; '))}: bu noktalar ruhun yönüyle (Kuzey Düğüm) ya da geride bıraktığı alışkanlıkla (Güney Düğüm) doğrudan ilişkili okunur.`));
    const el = [0, 0, 0, 0];
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) el[D.pts[k].sign % 4]++;
    const ie = el.indexOf(Math.max(...el));
    out.push(B('Denge', el[ie] >= 3 ? `Draconic haritada ${EL_T[ie][1].replace('Kişisel gezegenlerde ', '').replace(/^./, c => c)}` : 'Draconic haritada elementler dengeli dağılmış: ruhsal eğilimde baskın bir öğe yok.'));
    const sd = D.pts.Sun.sign;
    out.push(B('Gözlem sorusu', `Draconic Güneş’inin işaret ettiği ${SIGN[sd].light} çizgi ile bugünkü hayatın arasındaki en büyük fark ne ve o çizgiye bir adım yaklaşmak neye benzer?`));
    return out.filter(Boolean);
  }

  // ------------------------------------------------------------------ Huber yaş noktası
  const HUBER = [null,
    { age: '0–6', t: 'benliğin doğuşu', d: 'beden, ilk çevre ve kendini ayrı bir varlık olarak fark etme' },
    { age: '6–12', t: 'güven ve sahip olma', d: 'okul çağı, kendi değerini, yeteneklerini ve maddi güvenliği keşfetme' },
    { age: '12–18', t: 'öğrenme ve iletişim', d: 'ergenlik, akranlar, bilgi ve toplumsal normlarla tanışma' },
    { age: '18–24', t: 'kendi yuvası', d: 'aileden ayrışma, kendi yerini ve aidiyetini kurma' },
    { age: '24–30', t: 'kendini ifade', d: 'deneme cesareti, yaratıcılık, aşk ve risk alma' },
    { age: '30–36', t: 'varoluş ve emek', d: 'iş, beceri ve hizmet üzerinden kendini kanıtlama; sağlık ve düzenle hesaplaşma' },
    { age: '36–42', t: 'senle karşılaşma', d: 'ortaklıklar, sözleşmeler ve toplum içinde başkalarıyla eşit düzeyde yer alma' },
    { age: '42–48', t: 'dönüşüm', d: 'kurumlar, ortak kaynaklar ve güç ilişkileri; eski kimliklerin ölümü ve yeniden doğuş' },
    { age: '48–54', t: 'kendi dünya görüşü', d: 'inanç, eğitim ve yolculuk; kendi bakış açısını özgürce kurma' },
    { age: '54–60', t: 'bireyselleşme ve yetki', d: 'mesleki doruk, otorite ve hayat emeğinin toplumsal karşılığı' },
    { age: '60–66', t: 'seçilmiş bağlar', d: 'dostluklar, idealler ve topluluk; zorunluluktan seçime geçiş' },
    { age: '66–72', t: 'içe dönüş', d: 'bilgelik, inziva ve maneviyat; döngünün tamamlanması' }
  ];
  const AP_ZONE = {
    cusp: 'Ev başlangıcına yakın bölgede: dışa dönük, hareketli ve yeni başlangıçlara açık bir evre.',
    mid: 'Denge noktası ile düşük nokta arasında: evin konusu olgunlaşır, kazanılan dengenin üzerine iç değerlendirme başlar.',
    low: 'Düşük noktadan sonra: Huber okulunda dışarıdaki başarının yavaşladığı, gücün içe çekildiği ve bir sonraki ev başlangıcına hazırlık yapılan evre. Kriz gibi hissedilebilir; bırakılması gerekeni bırakmak kolaylaştırır.'
  };
  const AP_ASP_TXT = {
    conj: 'gezegenin konusu doğrudan etkinleşir ve hayatın merkezine yerleşir',
    opp: 'konu karşıdaki birisi ya da bir durum üzerinden fark edilir; denge ister',
    sq: 'gerilim ve harekete geçme baskısı; ertelenen bir konu çözülmek ister',
    tri: 'akış ve bütünleşme; yetenek kolayca kullanılır',
    sext: 'öğrenme fırsatı; çaba gösterirsen kapı açılır',
    qx: 'özlem, arayış ve karar ihtiyacı; neyi istediğini netleştirme',
    ss: 'küçük bir büyüme adımı; yeni bir şeyin ilk işareti'
  };
  const AP_ASP_NAME = { conj: 'kavuşum', opp: 'karşıt', sq: 'kare', tri: 'üçgen', sext: 'sekstil', qx: 'kuinkunks', ss: 'yarım sekstil' };
  function apNow(n, ap) {
    const h = HUBER[ap.house];
    return [`Yaş noktası ${ap.house}. evde (${h.age} yaş: ${h.t}). Bu ev ${h.d} dönemidir; senin haritanda bu ev ${C.SIGNS[C.signOf(ap.c0)]} burcundan başlar ve ${HOUSE[ap.house].topic} konularını taşır.`, AP_ZONE[ap.zone]];
  }
  function apEventText(n, e) {
    if (e.type === 'cusp') { const h = HUBER[e.house]; return `Yaş noktası ${e.house}. evin başlangıcına geçer: ${h.age} yaşları ${h.t} dönemidir (${h.d}). Ev başlangıçları Huber okulunda yeni bir hayat bölümünün en güçlü eşikleridir.`; }
    if (e.type === 'lp') return `Yaş noktası ${e.house}. evin düşük noktasına gelir (altın oran, 0,618): bu evin dış dünyadaki atılımı yavaşlar, içe dönüş ve yeniden değerlendirme başlar. Bir sonraki ev başlangıcına hazırlık evresidir.`;
    if (e.type === 'bp') return `Yaş noktası ${e.house}. evin denge noktasına gelir (0,382): evin konusu oturur, kazanılan deneyim sağlamlaşır.`;
    if (e.type === 'sign') return `Yaş noktası ${C.SIGNS[e.sign]} burcuna geçer: aynı ev konusu bundan sonra ${SIGN[e.sign].light} bir tonda yaşanır.`;
    return `Yaş noktası doğum haritandaki ${e.asp === 'conj' ? (NAME[e.target] + ' ile kavuşur') : (DAT[e.target] || NAME[e.target]) + ' ' + AP_ASP_NAME[e.asp] + ' açı yapar'}: ${AP_ASP_TXT[e.asp]}. ${cap(P[e.target] ? P[e.target].target : KEY[e.target])} bu aylarda daha görünür hâle gelebilir.`;
  }

  // ------------------------------------------------------------------ sinastri ve kompozit
  const SYN_PAIR = {
    'Moon|Sun': 'Güneş ile Ay teması ilişkilerin klasik imzasıdır: biri yön verir, öbürü besler; birlikte “tamamlanmış” hissetme eğilimi.',
    'Mars|Venus': 'Venüs ile Mars arasındaki temas çekimin ve arzunun en bilinen göstergesidir; kıvılcım güçlüdür, sürtünme de olabilir.',
    'Moon|Moon': 'İki Ay arasındaki temas duygusal ritimlerin uyumunu anlatır: birlikte rahat etme ve aynı şeylere ihtiyaç duyma.',
    'Sun|Sun': 'İki Güneş arasındaki temas kimliklerin ve hedeflerin buluşmasıdır.',
    'Venus|Venus': 'İki Venüs arasındaki temas zevklerin ve sevgi dilinin benzerliğini gösterir.',
    'Mercury|Mercury': 'İki Merkür arasındaki temas düşünme ve konuşma biçimlerinin buluşmasıdır: anlaşma kolaylığı ya da tartışma tarzı.',
    'Moon|Venus': 'Ay ile Venüs teması şefkat ve yakınlık getirir: birlikte yumuşayan, birbirini kollayan bir bağ.',
    'Moon|Mars': 'Ay ile Mars teması duygusal heyecan ve tepkisellik getirir: canlı ama alıngan bir bağ.',
    'Sun|Venus': 'Güneş ile Venüs teması hayranlık ve sıcaklık getirir: biri öbürünü değerli hissettirir.',
    'Mars|Sun': 'Güneş ile Mars teması ortak canlılık ve rekabet getirir: birlikte iş yaparken itici güç, gerilimde inat.',
    'Mercury|Moon': 'Ay ile Merkür teması duyguları konuşabilmeyi kolaylaştırır.',
    'ASC|Venus': 'Venüs’ün Yükselen’e teması fiziksel ve estetik çekimi güçlendirir.',
    'ASC|Sun': 'Güneş’in Yükselen’e teması tanınma ve hemen “görme” duygusu verir.',
    'ASC|Moon': 'Ay’ın Yükselen’e teması yakınlığı ve rahatlığı bedensel düzeyde hissettirir.',
    'ASC|Mars': 'Mars’ın Yükselen’e teması canlandırır ama sertlik de getirebilir.',
    'Mercury|Sun': "Güneş ile Merkür teması fikirlerin ve kimliğin buluşmasıdır: biri öbürünün söylediğini ciddiye alır, birlikte düşünmek ve plan yapmak kolaylaşır; ya da anlatılan ile anlaşılan arasında fark açılır.",
    'Jupiter|Sun': "Güneş ile Jüpiter teması cömert bir destektir: biri öbürünün kendine güvenini büyütür, yola cesaret katar; abartı ve fazla vaat riski de taşır.",
    'Saturn|Sun': "Güneş ile Satürn teması ciddiyet ve sorumluluk getirir: bir taraf kendini denetlenmiş ya da sınanmış hissedebilir; sabırla kurulursa sağlam bir zemine dönüşür.",
    'Sun|Uranus': "Güneş ile Uranüs teması heyecan ve özgürlük çekimidir: kıvılcım hızlı çıkar, kalıpları sarsar; istikrar ve alan ihtiyacı arasında denge ister.",
    'Neptune|Sun': "Güneş ile Neptün teması romantik ve ilham verici bir sis getirir: biri öbürünü olduğundan daha ideal görebilir; gerçekle hayal arasındaki mesafe zamanla görünür olur.",
    'Pluto|Sun': "Güneş ile Plüton teması yoğun ve dönüştürücü bir bağdır: birbirini derinden etkilerler; güç ve kontrol konuları dürüstçe konuşulmazsa baskıya dönüşebilir.",
    'NorthNode|Sun': "Güneş ile Kuzey Düğüm teması anlamlı bir karşılaşma duygusu verir: biri öbürünün yolunda kendini daha belirgin bulur.",
    'Chiron|Sun': "Güneş ile Kiron teması kimlik ve özdeğer konusundaki hassas noktalara dokunur: ilişki hem eski bir yarayı hatırlatabilir hem iyileştirmeye alan açabilir.",
    'MC|Sun': "Güneş ile MC teması hedeflerin ve görünürlüğün buluşmasıdır: biri öbürünün yönünü destekler, birlikte dışarıya karşı güçlü bir imge oluşur.",
    'Mars|Moon': "Ay ile Mars teması duygu ile eylemin buluşmasıdır: ilişkiye canlılık ve tepkisellik katar; öfke ve alınganlık hızlı yükselebilir.",
    'Jupiter|Moon': "Ay ile Jüpiter teması duygusal cömertlik ve güven getirir: biri öbürünün kendini evinde ve yeterli hissetmesini sağlar; fazla rahatlık sorumluluğu erteletebilir.",
    'Moon|Saturn': "Ay ile Satürn teması duygusal ciddiyet getirir: sadakat ve güven kurulabilir; bir taraf kendini soğuk, kısıtlanmış ya da yeterince şefkat görmemiş hissedebilir.",
    'Moon|Uranus': "Ay ile Uranüs teması duygusal dalgalanma ve heyecan getirir: ilişki sıkıcı olmaz, ama güvenlik ihtiyacı ile özgürlük ihtiyacı çarpışabilir.",
    'Moon|Neptune': "Ay ile Neptün teması ruhsal yakınlık ve empati getirir: biri öbürünün duygusunu söylenmeden sezer; sınırlar belirsizleşir, fedakârlık ve idealizasyon dikkat ister.",
    'Moon|Pluto': "Ay ile Plüton teması duygusal olarak çok yoğun bir bağdır: derin bağlılık ve sahiplenme duygusu getirir; kıskançlık ve kontrol kaygısı bastırılmamalıdır.",
    'Moon|NorthNode': "Ay ile Kuzey Düğüm teması duygusal bir tanıdıklık ve “bu insanla büyüyorum” hissi verir.",
    'Chiron|Moon': "Ay ile Kiron teması duygusal yaralara dokunur: biri öbürünün çocukluk ve aidiyet hassasiyetini tetikleyebilir ve şefkatle karşılarsa iyileştirebilir.",
    'MC|Moon': "Ay ile MC teması duygusal destek ve hedeflerin buluşmasıdır: biri öbürünün yolunu hissederek destekler, duygular kariyer ve yön konularına karışır.",
    'Mercury|Venus': "Merkür ile Venüs teması sevgi dolu bir iletişim getirir: nazik sözler, ortak zevkler ve keyifli sohbetler; ilişkiye hafiflik ve zarafet katar.",
    'Mars|Mercury': "Merkür ile Mars teması hızlı, keskin ve canlı bir konuşma tarzıdır: tartışmalar kolay alevlenir, ama aynı güç birlikte karar almak ve harekete geçmek için kullanılabilir.",
    'Jupiter|Mercury': "Merkür ile Jüpiter teması geniş bir düşünce alışverişi getirir: ortak plan, öğrenme ve yolculuk heyecanı; ayrıntıları gözden kaçırma eğilimi de olabilir.",
    'Mercury|Saturn': "Merkür ile Satürn teması ciddi ve ölçülü bir iletişim getirir: sözlerin ağırlığı vardır; bir taraf eleştirildiğini hissedebilir, ama düşünceler sağlam temele oturur.",
    'Mercury|Uranus': "Merkür ile Uranüs teması zihinsel bir kıvılcımdır: beklenmedik fikirler, ani haberler ve hızlı bağlantılar; sinirleri geren ani sözlere de açıktır.",
    'Mercury|Neptune': "Merkür ile Neptün teması sezgisel ama bulanık bir anlaşmadır: sözsüz anlaşma güçlüdür, açık söylenmeyen şey yanlış anlaşılmaya, belirsizliğe dönüşebilir.",
    'Mercury|Pluto': "Merkür ile Plüton teması derin ve araştırıcı konuşmalar getirir: sırlar, gerçekler, tabular konuşulabilir; ikna etme ve manipülasyon sınırları dikkat ister.",
    'Mercury|NorthNode': "Merkür ile Kuzey Düğüm teması fikirler üzerinden anlamlı bir bağ kurar: biri öbürünün söylediğiyle yolunu bulur.",
    'Chiron|Mercury': "Merkür ile Kiron teması söz yaralanmasına açıktır: söylenenler ya da söylenmeyenler hassas bir yere dokunur; dikkatli ve nazik konuşmak iyileştirici olur.",
    'ASC|Mercury': "Yükselen ile Merkür teması kolay bir iletişim verir: ilk tanışmada sohbet akar, biri öbürünün zihnine hemen ilgi duyar.",
    'MC|Mercury': "Merkür ile MC teması ortak işlerde, yazışmada ve planlamada uyumdur: fikirler dışarıya birlikte taşınır.",
    'Jupiter|Venus': "Venüs ile Jüpiter teması sevgi, cömertlik ve sıcaklık getirir: birlikte keyif almak, paylaşmak kolaydır; fazlalık ve beklentiyi şişirme eğilimi dikkat ister.",
    'Saturn|Venus': "Venüs ile Satürn teması sevgiye ciddiyet ve sadakat getirir: ağırlaşma, mesafe ya da değer görmeme hissi de olabilir; sabırla büyürse kalıcı bir bağa dönüşür.",
    'Uranus|Venus': "Venüs ile Uranüs teması ani çekim ve heyecandır: ilişki sıra dışı başlar; bağlanma ile özgürlük arasındaki gerilim yönetilmelidir.",
    'Neptune|Venus': "Venüs ile Neptün teması romantik, idealize edilmiş bir sevgidir: ruhsal bir yakınlık verir; gerçekle hayal arasındaki fark ortaya çıktığında hayal kırıklığı riski taşır.",
    'Pluto|Venus': "Venüs ile Plüton teması çekimin yoğun ve tutkulu olduğu bir bağdır: sahiplenme, kıskançlık ve derin dönüşüm temaları birlikte gelir.",
    'NorthNode|Venus': "Venüs ile Kuzey Düğüm teması sevginin ve değerlerin büyüme yönüyle örtüştüğü anlamlı bir karşılaşmadır.",
    'Chiron|Venus': "Venüs ile Kiron teması sevilme ve değer görme konusundaki yaralara dokunur: bu bağ dürüstçe işlenirse iyileştirici olabilir.",
    'MC|Venus': "Venüs ile MC teması ilişkinin dışarıya uyumlu ve çekici görünmesidir: biri öbürünün yolunu zarafetle destekler.",
    'Mars|Mars': "İki Mars arasındaki temas istek ve eylem ritimlerinin buluşmasıdır: ya birlikte güçlü bir ekip olunur ya da rekabet ve sürtüşme çıkar.",
    'Jupiter|Mars': "Mars ile Jüpiter teması coşku ve girişim getirir: birlikte büyük işlere girişmek kolaydır; sabırsızlık ve fazla iddia riskine dikkat.",
    'Mars|Saturn': "Mars ile Satürn teması güce frenle birlikte yön verir: bir taraf öbürünün hızını kısıtlıyor hissedebilir; disiplinle birlikte çalışılırsa kalıcı bir verim doğar.",
    'Mars|Uranus': "Mars ile Uranüs teması elektrik gibi bir canlılık getirir: ani kıvılcımlar, hız ve sabırsızlık; kazaya ve ani çatışmaya açık, ama özgürleştirici de olabilir.",
    'Mars|Neptune': "Mars ile Neptün teması eylem ile hayalin karışmasıdır: ilham ve fedakârlık da olabilir, belirsizlik ve motivasyon kaybı da; niyetler açık konuşulmalıdır.",
    'Mars|Pluto': "Mars ile Plüton teması yoğun bir güç ve arzu bağıdır: tutku ve dönüştürücü bir güç verir; güç mücadelesi ve öfke kontrolü dikkat ister.",
    'Mars|NorthNode': "Mars ile Kuzey Düğüm teması eyleme geçmek için bir itki verir: biri öbürünü yoluna doğru harekete geçirir.",
    'Chiron|Mars': "Mars ile Kiron teması öfke ve eylem konusundaki yaralara dokunur: sert çıkışlar eski bir hassasiyeti tetikleyebilir, nazik bir sınır koymak iyileştirir.",
    'MC|Mars': "Mars ile MC teması hedefler uğruna ortak çaba ve rekabet getirir: birlikte etkili bir ekip olunabilir ya da kimin yön vereceği konusunda çekişilebilir.",
    'Jupiter|Jupiter': "İki Jüpiter arasındaki temas inançların ve hayat görüşünün buluşmasıdır: ortak bir ufuk, iyimserlik ve paylaşılan değerler getirir.",
    'Jupiter|Saturn': "Jüpiter ile Satürn teması büyüme ile sınır arasında denge kurar: biri heyecanlanır, öbürü ölçüler; birlikte kalıcı bir yapı kurmak mümkün olur.",
    'Jupiter|Uranus': "Jüpiter ile Uranüs teması şans, fırsat ve ani açılımlar getirir: birlikte yeni bir şeye atlamak kolay; sürekliliği korumak için bilinçli çaba ister.",
    'Jupiter|Neptune': "Jüpiter ile Neptün teması manevi ve idealist bir yakınlık getirir: ortak ilham ve şefkat; gerçeklikten kopma ve abartı riskine dikkat.",
    'Jupiter|Pluto': "Jüpiter ile Plüton teması büyük dönüşüm ve güçlenme potansiyeli taşır: birlikte derin bir büyüme yaşanabilir; hırs ve aşırılık dengelenmelidir.",
    'Jupiter|NorthNode': "Jüpiter ile Kuzey Düğüm teması şanslı ve anlamlı bir karşılaşma hissi verir: biri öbürünün gelişimine cömertçe destek olur.",
    'Chiron|Jupiter': "Jüpiter ile Kiron teması inanç ve umut konusundaki yaralara dokunur: bu bağ iyimserliği geri kazandırabilir.",
    'ASC|Jupiter': "Yükselen ile Jüpiter teması sıcak ve güven veren bir ilk izlenimdir: biri öbürünün yanında kendini kabul görmüş hisseder.",
    'Jupiter|MC': "Jüpiter ile MC teması ortak hedeflerde destek ve fırsat getirir: biri öbürünün kariyerine ve yönüne cömertçe katkı verir.",
    'Saturn|Saturn': "İki Satürn arasındaki temas sorumluluk ve sınırların buluşmasıdır: ortak bir yapı kurmak için sağlam bir temel, ama zorluk anlarında ağırlaşma da olabilir.",
    'Saturn|Uranus': "Satürn ile Uranüs teması düzen ile değişimin çekişmesidir: yapı kurmak ve özgür kalmak arasında bir gerilim verir; sabırla çözüldüğünde yenilikçi ama sağlam bir bağ doğar.",
    'Neptune|Saturn': "Satürn ile Neptün teması hayalleri somut bir zemine oturtma çabasıdır: ortak bir ideali gerçekleştirmek mümkün, ama belirsizlik ve hayal kırıklığı riski de taşır.",
    'Pluto|Saturn': "Satürn ile Plüton teması ağır, yoğun ve dönüştürücü bir bağdır: sınavlar ve ortak mücadeleler getirir; dayanıklılık kurar, ama baskı hissini hafifletmeyi gerektirir.",
    'NorthNode|Saturn': "Satürn ile Kuzey Düğüm teması ciddi, karmik bir karşılaşma hissi verir: biri öbürünün sorumluluk dersinde yer alır.",
    'Chiron|Saturn': "Satürn ile Kiron teması yetersizlik ve güvensizlik yaralarına dokunur: sabırlı ve güvenilir olmak bu bağı iyileştirici kılar.",
    'ASC|Saturn': "Yükselen ile Satürn teması ciddi ve ölçülü bir ilk izlenim verir: biri öbürünü hem güvenilir hem mesafeli bulabilir.",
    'MC|Saturn': "Satürn ile MC teması ortak hedeflerde ciddiyet ve emek getirir: birlikte kalıcı bir yapı kurulabilir; biri öbürünü kısıtlıyor hissedebilir.",
    'NorthNode|Uranus': "Uranüs ile Kuzey Düğüm teması beklenmedik, özgürleştirici bir karşılaşmadır: biri öbürünün yolunu sarsıp yeniler.",
    'Chiron|Uranus': "Uranüs ile Kiron teması aykırılık ve dışlanma yaralarına dokunur: bu bağ ani ama iyileştirici bir özgürleşme getirebilir.",
    'ASC|Uranus': "Yükselen ile Uranüs teması ani ve elektrik gibi bir ilk çekimdir: ilişki sıra dışı başlar, sürpriz taşır.",
    'MC|Uranus': "Uranüs ile MC teması ortak hedeflerde yenilik ve sıra dışılık getirir: yol beklenmedik biçimde değişebilir.",
    'Neptune|NorthNode': "Neptün ile Kuzey Düğüm teması ruhsal ve ilham verici bir karşılaşma hissi verir: biri öbürünün yoluna sezgiyle dokunur.",
    'Chiron|Neptune': "Neptün ile Kiron teması derin şefkat ve fedakârlık getirir: acıyı paylaşma ve iyileştirme isteği; sınır koymak ve kendini kaybetmemek önemlidir.",
    'ASC|Neptune': "Yükselen ile Neptün teması büyülü ve belirsiz bir ilk izlenim verir: biri öbürünü olduğundan farklı, idealize görebilir.",
    'MC|Neptune': "Neptün ile MC teması ortak bir ideal ya da ilham üzerinden bağdır: hedefler sisli kalabilir, net konuşmak gerekir.",
    'NorthNode|Pluto': "Plüton ile Kuzey Düğüm teması yoğun, çok anlamlı hissedilen bir karşılaşmadır: biri öbürünün dönüşüm yoluna girer.",
    'Chiron|Pluto': "Plüton ile Kiron teması derin yaraları ve güç meselelerini açığa çıkarır: ağır ama dönüştürücü bir şifa potansiyeli taşır.",
    'ASC|Pluto': "Yükselen ile Plüton teması ilk andan itibaren yoğun bir çekim ya da gerilim getirir: biri öbürünün üzerinde güçlü bir iz bırakır.",
    'MC|Pluto': "Plüton ile MC teması ortak hedeflerde güç ve etki meselelerini öne çıkarır: biri öbürünün yönünü güçlü biçimde etkileyebilir.",
    'ASC|NorthNode': "Yükselen ile Kuzey Düğüm teması ilk anda “bu insanı tanıyorum” duygusu verir: karşılaşma anlamlı hissedilir.",
    'MC|NorthNode': "Kuzey Düğüm ile MC teması ortak bir yol ve amaç duygusu verir: biri öbürünün yönünü anlamlı bulur.",
    'ASC|Chiron': "Yükselen ile Kiron teması ilk görüşmede hassas bir noktaya dokunur: biri öbürünün yanında savunmasızlık ya da şefkat hisseder.",
    'Chiron|MC': "Kiron ile MC teması hedeflerde ve görünürlükte hassas noktaları açar: biri öbürünün kendini kanıtlama yarasını görür.",
    'ASC|ASC': "İki Yükselen arasındaki temas ilk izlenim ve tavırların örtüşmesidir: birbirini tanıdık, hatta aynalar gibi bulma eğilimi.",
    'ASC|MC': "Yükselen ile MC teması kişisel tarz ile dış hedeflerin buluşmasıdır: biri öbürünün yönünü doğal bir biçimde destekler.",
    'MC|MC': "İki MC arasındaki temas hedeflerin ve toplumsal yönün örtüşmesidir: ortak bir yol, ortak bir görünürlük ya da kariyer çekişmesi getirir."
  };
  const SYN_BODY = {
    Saturn: 'Satürn teması bağlılık ve ciddiyet getirir; zamanla ağırlaşan bir sorumluluk ya da kısıtlanma duygusu da olabilir.',
    Pluto: 'Plüton teması yoğunluk ve dönüştürücü bir bağ getirir; güç ve kontrol temaları dikkat ister.',
    Uranus: 'Uranüs teması heyecan ve özgürlük getirir; istikrarsızlık ve ani kopuş riski de taşır.',
    Neptune: 'Neptün teması romantizm ve ruhsal yakınlık getirir; idealize etme ve hayal kırıklığı riski de taşır.',
    Jupiter: 'Jüpiter teması cömertlik, destek ve iyimserlik getirir.',
    NorthNode: 'Düğüm teması ilişkiye “anlamlı karşılaşma” duygusu katar: birbirinin büyüme yönüne dokunmak.',
    Chiron: 'Kiron teması hassas noktalara dokunur: biri öbürünün eski yarasını hem tetikleyebilir hem iyileştirebilir.'
  };
  const POSS2 = { Sun: 'Güneş’in', Moon: 'Ay’ın', Mercury: 'Merkür’ün', Venus: 'Venüs’ün', Mars: 'Mars’ın', Jupiter: 'Jüpiter’in', Saturn: 'Satürn’ün', Uranus: 'Uranüs’ün', Neptune: 'Neptün’ün', Pluto: 'Plüton’un', NorthNode: 'Kuzey Düğüm’ün', Chiron: 'Kiron’un', ASC: 'Yükselen’in', MC: 'MC’n' };
  const POSS3 = { Sun: 'Güneş’i', Moon: 'Ay’ı', Mercury: 'Merkür’ü', Venus: 'Venüs’ü', Mars: 'Mars’ı', Jupiter: 'Jüpiter’i', Saturn: 'Satürn’ü', Uranus: 'Uranüs’ü', Neptune: 'Neptün’ü', Pluto: 'Plüton’u', NorthNode: 'Kuzey Düğüm’ü', Chiron: 'Kiron’u', ASC: 'Yükselen’i', MC: 'MC’si' };
  function synLine(x) {
    const key = [x.a, x.b].sort().join('|');
    const base = `Senin ${POSS2[x.a]} ile onun ${POSS3[x.b]} arasında`;
    const verb = C.ASP[x.asp].name.toLocaleLowerCase('tr-TR');
    let t = SYN_PAIR[key];
    if (!t) { const outer = ['Saturn', 'Pluto', 'Uranus', 'Neptune', 'Jupiter', 'NorthNode', 'Chiron'].find(k => k === x.a || k === x.b); if (outer) t = SYN_BODY[outer]; }
    if (!t) t = `${cap(KEY[x.a])} ile ${KEY[x.b]} arasında ${ASPECT[x.asp].rel}.`;
    return { head: `${base} ${verb} (${num(x.dev)}°)`, text: `${ASPECT[x.asp].tone} ${t}` };
  }
  function overlayText(planet, house, owner) {
    return owner === 'me'
      ? `Senin ${POSS2[planet]} onun ${house}. evine düşüyor: ${KEY[planet]}, onun ${HOUSE[house].topic} alanını canlandırır.`
      : `Onun ${POSS3[planet]} senin ${house}. evine düşüyor: ${KEY[planet]}, senin ${HOUSE[house].topic} alanını canlandırır.`;
  }
  function compositeText(c) {
    const out = [], KN = c.davison ? 'Davison' : 'Kompozit';
    const s = c.pts.Sun, m = c.pts.Moon, v = c.pts.Venus, a = c.pts.ASC;
    out.push(`${c.davison ? 'Davison haritası iki doğum anının ve iki doğum yerinin tam orta noktası için kurulan gerçek bir gökyüzü haritasıdır; ilişkinin “doğum anı” gibi okunur.' : 'Kompozit harita iki haritanın orta noktalarından kurulur ve ilişkinin kendisini ayrı bir varlık gibi anlatır.'} ${KN} Güneş ${C.SIGNS[s.sign]} burcunda, ${s.house}. evde: ilişkinin amacı ve merkezi ${HOUSE[s.house].topic} alanındadır; ${SIGN[s.sign].light} bir ortak kimlik.`);
    out.push(`${KN} Ay ${C.SIGNS[m.sign]} burcunda, ${m.house}. evde: birlikteyken duygusal ihtiyaçlar ${HOUSE[m.house].short} üzerinden karşılanır.`);
    out.push(`${KN} Venüs ${C.SIGNS[v.sign]} burcunda, ${v.house}. evde: sevgi ve uyum ${HOUSE[v.house].short} alanında beslenir. ${KN} Yükselen ${C.SIGNS[a.sign]}: ilişki dışarıya ${SIGN[a.sign].light} görünür.`);
    const hard = c.aspects.filter(x => ['Saturn', 'Pluto', 'Mars'].includes(x.a) || ['Saturn', 'Pluto', 'Mars'].includes(x.b)).filter(x => ['sq', 'opp', 'conj'].includes(x.asp) && x.dev <= 4).slice(0, 2);
    if (hard.length) out.push('Dikkat isteyen bağlar: ' + hard.map(x => `${NAME[x.a]} ile ${NAME[x.b]} ${C.ASP[x.asp].name.toLocaleLowerCase('tr-TR')} (${KEY[x.a]} ile ${KEY[x.b]} arasında ${ASPECT[x.asp].rel})`).join('; ') + '.');
    return out;
  }

  // ------------------------------------------------------------------ Ay evreleri (günlük)
  function phaseName(el) {
    const N = ['Yeni Ay', 'Hilal', 'İlk dördün', 'Şişkin Ay', 'Dolunay', 'Yayılan Ay', 'Son dördün', 'Balsamik Ay'];
    return N[Math.floor(((el + 22.5) % 360) / 45)];
  }


  // ------------------------------------------------------------------ uranyen kadran yorumları (özgün metinler)
  // n: ad, k: kısa konu adı, as: "bu konu … kendini gösterebilir" cümlesine uyan ifade, d: noktanın ne anlattığı
  const URA = {
    AriesPoint: { n: 'Koç noktası', k: 'dünya ve kamuoyu', as: 'toplumun gözü önünde, başkalarının da fark edeceği bir biçimde', d: 'Koç noktası (0° Koç), kişisel hayatın dışındaki dünyayı, yani toplumu ve kamuoyunu temsil eder. Bir gezegen resmi buraya değdiğinde konu özel olmaktan çıkıp başkalarının da gördüğü bir olaya dönüşebilir.' },
    MC: { n: 'MC', k: 'benlik ve hedefler', as: 'kimliğini, hedeflerini ve kendini nasıl gördüğünü doğrudan etkileyerek', d: 'Uranyen yorumda MC “ben”dir: bilincin, kişiliğin ve hayattan ne istediğin. Buraya değen bir resim çoğu zaman içeriden gelen bir karar ya da yön değişikliği gibi hissedilebilir.' },
    ASC: { n: 'Yükselen', k: 'çevre ve karşılaşmalar', as: 'yakın çevrende, yeni karşılaşmalarda ve insanların seni gördüğü biçimde', d: 'Yükselen “burası”dır: yaşadığın yer, yakın çevren ve insanlarla ilk temasın. Buraya değen bir resim genellikle dışarıdan, çevreyle ilgili bir gelişme olarak yaşanabilir.' },
    Sun: { n: 'Güneş', k: 'canlılık, beden ve yön', as: 'bedeninde, dinçliğinde, hayatının yönünde ya da hayatındaki erkeklerle ilişkilerde', d: 'Güneş canlılığı, bedeni ve hayatın genel gidişatını anlatır; hayatındaki önemli erkekleri de temsil edebilir.' },
    Moon: { n: 'Ay', k: 'duygular ve gündelik hayat', as: 'duygularında, ev hayatında ya da hayatındaki kadınlarla ilişkilerde', d: 'Ay ruh hâlini, duyguları, ev hayatını ve gündelik düzeni anlatır; hayatındaki önemli kadınları da temsil edebilir.' },
    NorthNode: { n: 'Ay düğümü', k: 'bağlantılar ve birliktelikler', as: 'insanlarla kurduğun bağlarda, birlikteliklerde ya da ortak işlerde', d: 'Ay düğümü Uranyen yorumda bağlantı noktasıdır: ilişkiler, ortaklıklar, topluluklar ve birlikte yürütülen işler.' },
    Mercury: { n: 'Merkür', k: 'düşünce, söz ve haber', as: 'bir düşünce, konuşma, yazışma ya da haber biçiminde', d: 'Merkür düşünmeyi, konuşmayı, yazmayı, haberleşmeyi ve kısa yolculukları anlatır.' },
    Venus: { n: 'Venüs', k: 'sevgi, uyum ve sanat', as: 'sevgi ilişkilerinde, zevklerinde ya da uyum arayışında', d: 'Venüs sevgiyi, çekimi, güzellik anlayışını, sanatı ve insanlar arasındaki uyumu anlatır.' },
    Mars: { n: 'Mars', k: 'eylem, güç ve mücadele', as: 'eylem, girişim ya da bir mücadele biçiminde', d: 'Mars harekete geçme gücünü anlatır: girişim, kas gücü, hırs, öfke ve mücadele.' },
    Jupiter: { n: 'Jüpiter', k: 'mutluluk, büyüme ve kazanç', as: 'bir genişleme, destek, şans ya da kazanç biçiminde', d: 'Jüpiter genişlemeyi, iyimserliği, desteği, şansı ve kazancı anlatır.' },
    Saturn: { n: 'Satürn', k: 'sınır, ayrılık ve sorumluluk', as: 'bir sınır, gecikme, ayrılık ya da ağır bir sorumluluk biçiminde', d: 'Satürn sınırı, yoğunlaşmayı, gecikmeyi, ayrılığı ve sorumluluğu anlatır.' },
    Uranus: { n: 'Uranüs', k: 'ani değişim ve özgürlük', as: 'ani, beklenmedik ve heyecan veren bir gelişme biçiminde', d: 'Uranüs ani olayları, gerilimi, değişimi, buluşları ve özgürleşme isteğini anlatır.' },
    Neptune: { n: 'Neptün', k: 'çözülme, sezgi ve belirsizlik', as: 'bir belirsizlik, sezgi, ilham ya da yanılsama biçiminde', d: 'Neptün çözülmeyi, sezgiyi, ilhamı, belirsizliği ve yanılsamayı anlatır.' },
    Pluto: { n: 'Plüton', k: 'güç ve dönüşüm', as: 'güçlü, kalıcı ve dönüştürücü bir değişim biçiminde', d: 'Plüton büyük gücü, zorunlu dönüşümü, bitip yeniden başlamayı ve kitlesel etkileri anlatır.' },
    Cupido: { n: 'Kupido', k: 'aile, topluluk ve sanat', as: 'aile, topluluk ya da sanat çevresinde', d: 'Kupido varsayımsal bir noktadır; aileyi, evliliği, toplulukları, dernekleri ve sanatı anlatır.' },
    Hades: { n: 'Hades', k: 'geçmiş, eskime ve gizli kalan', as: 'geçmişten gelen, ihmal edilmiş ya da gizli kalmış bir konu biçiminde', d: 'Hades varsayımsal bir noktadır; eskiyen ve bozulan şeyleri, geçmişi, gizli kalanı ve derinlemesine araştırmayı anlatır.' },
    Zeus: { n: 'Zeus', k: 'yönlendirilmiş güç ve yaratıcılık', as: 'amaca yönelik, yaratıcı bir çaba ve öncülük biçiminde', d: 'Zeus varsayımsal bir noktadır; yönlendirilmiş gücü, yaratıcılığı, öncülüğü ve makineleşmeyi anlatır.' },
    Kronos: { n: 'Kronos', k: 'otorite ve uzmanlık', as: 'otorite, uzmanlık ya da yukarıdan gelen bir onay biçiminde', d: 'Kronos varsayımsal bir noktadır; otoriteyi, yönetimi, uzmanlığı ve “en üstte olanı” anlatır.' },
    Apollon: { n: 'Apollon', k: 'genişleme, bilim ve ticaret', as: 'bilgi, ticaret ya da tanınma yoluyla genişleme biçiminde', d: 'Apollon varsayımsal bir noktadır; çoğalmayı, genişlemeyi, bilimi, ticareti ve tanınmayı anlatır.' },
    Admetos: { n: 'Admetos', k: 'derinlik, sabır ve durma', as: 'yavaşlama, derinleşme ya da bir tıkanma biçiminde', d: 'Admetos varsayımsal bir noktadır; derinliği, dayanıklılığı, ham maddeyi, durgunluğu ve bir şeyin sonu ile başlangıcını anlatır.' },
    Vulkanus: { n: 'Vulkanus', k: 'büyük güç ve yoğunluk', as: 'çok güçlü ve yoğun, kontrolü zor bir kuvvet biçiminde', d: 'Vulkanus varsayımsal bir noktadır; çok büyük gücü, yoğunluğu ve baskıyı anlatır.' },
    Poseidon: { n: 'Poseidon', k: 'ruh, fikir ve hakikat', as: 'manevi bir anlam, bir aydınlanma ya da hakikat arayışı biçiminde', d: 'Poseidon varsayımsal bir noktadır; ruhu, fikirleri, hakikat arayışını, aydınlanmayı ve maneviyatı anlatır.' }
  };
  // Her çift için kısa açıklama: iki noktanın birleşimi hayatta nasıl bir konuya karşılık gelebilir.
  const URA_PAIR_SRC = {
    'Sun/Moon': 'Güneş ile Ay, beden ile ruhun, eril ile dişil olanın buluşmasıdır. Bu birleşim çoğunlukla evlilik, ortaklık ve kendi içindeki uyum ya da uyumsuzlukla ilgilidir.',
    'Sun/MC': 'Güneş ile MC, kendini tanımayı ve hayatta ne yapmak istediğini bilinçli olarak seçmeyi anlatır. Bu birleşim kişinin kim olduğuyla ne istediğinin aynı çizgiye gelmesi ya da ayrışması olarak yaşanabilir.',
    'Moon/MC': 'Ay ile MC, duyguların hedeflere yön verdiği bir birleşimdir. Ruh hâlinin kararlarını ne kadar belirlediğini fark ettiğin dönemlerde bu tema öne çıkabilir.',
    'Sun/ASC': 'Güneş ile Yükselen, bedenin ve canlılığının çevreyle nasıl buluştuğunu anlatır. Kendini dışarıya nasıl gösterdiğin ve insanların sana nasıl tepki verdiği bu temanın içindedir.',
    'Moon/ASC': 'Ay ile Yükselen, duygusal çevreyi anlatır: ev, aile ve kadınlarla gündelik ilişkiler. Yakın çevredeki duygusal hava bu dönemde daha belirgin hissedilebilir.',
    'MC/ASC': 'MC ile Yükselen, içte olan “ben” ile dışarıya yansıyan “ben” arasındaki bağdır. Kim olduğun ile çevrenin seni nasıl gördüğü arasındaki uyum ya da fark gündeme gelebilir.',
    'Sun/NorthNode': 'Güneş ile Ay düğümü, kişisel düzeyde kurulan bağları anlatır. Bu birleşim çoğunlukla erkeklerle ilişkiler ve birlikte hareket etmekle ilgili olur.',
    'Moon/NorthNode': 'Ay ile Ay düğümü, duygusal bağları anlatır. Kadınlarla, aileyle ve yakın çevreyle kurulan ilişkiler bu temanın içine girer.',
    'MC/NorthNode': 'MC ile Ay düğümü, kimliğinin başkalarıyla kurduğu ilişkiyi anlatır. Kendini başkalarının yanında nasıl konumlandırdığın bu dönemde sorgulanabilir.',
    'ASC/NorthNode': 'Yükselen ile Ay düğümü, çevredeki ilişkileri ve yerel bağlantıları anlatır. Komşuluk, iş çevresi ve yeni tanışmalar bu temanın alanıdır.',
    'AriesPoint/MC': 'Koç noktası ile MC, kişinin kendini topluma kabul ettirmesini anlatır. Kamusal bir kimlik kurmak ya da bu kimliğin sınanması bu temayla ilgilidir.',
    'AriesPoint/ASC': 'Koç noktası ile Yükselen, dünyayla doğrudan temasın nasıl olduğunu anlatır. İnsanların seni kamuoyunda nasıl gördüğü bu temada öne çıkabilir.',
    'AriesPoint/Sun': 'Koç noktası ile Güneş, kamusal görünürlüğü anlatır. Ün, tanınma ve insanların önünde olma durumu bu birleşimle ilgilidir.',
    'AriesPoint/Moon': 'Koç noktası ile Ay, halkla ve kitlelerle duygusal bağı anlatır. Kamuoyunun sana gösterdiği ilgi ya da duyarlılık bu temanın içindedir.',
    'AriesPoint/NorthNode': 'Koç noktası ile Ay düğümü, toplumsal bağlantıları anlatır. Bir topluluğa katılmak, bir ağın parçası olmak ya da kamusal ilişkiler bu temayla ilgilidir.',
    'Sun/Mercury': 'Güneş ile Merkür, düşünce ve konuşmanın kişiyi nasıl etkilediğini anlatır. Zihinsel canlılık, öğrenme isteği ve söyleyecek bir şeyin olması bu temanın içindedir.',
    'Sun/Venus': 'Güneş ile Venüs, sevgi duygusunu, güzellik zevkini ve hoşnutluğu anlatır. Bu birleşim çoğunlukla bedensel ve duygusal bir çekim, kendini iyi hissetme hâli olarak yaşanabilir.',
    'Sun/Mars': 'Güneş ile Mars, canlılığı, bedensel gücü ve girişim cesaretini anlatır. Bir işe girişmek ya da gücünü bir şeye yönlendirmek bu temanın doğal sonucudur.',
    'Sun/Jupiter': 'Güneş ile Jüpiter, mutluluğu, sağlığı ve başarıyı anlatır. Hayata karşı iyimser, geniş bir bakışın öne çıkabileceği bir birleşimdir.',
    'Sun/Saturn': 'Güneş ile Satürn, kısıtlanma ve sorumluluk duygusunu anlatır. Bedensel yorgunluk, yalnızlık ya da kendini olgunlaştıran bir sınav bu temayla yaşanabilir.',
    'Sun/Uranus': 'Güneş ile Uranüs, ani değişiklikleri, heyecanı ve bağımsızlık isteğini anlatır. Hayatın yönünü birden değiştirmek isteyebileceğin bir birleşimdir.',
    'Sun/Neptune': 'Güneş ile Neptün, duyarlılığı ve sezgiyi anlatır. Aynı birleşim güç kaybı, dağınıklık ya da kendini kaybetme duygusu olarak da yaşanabilir.',
    'Sun/Pluto': 'Güneş ile Plüton, büyük bir güç isteğini anlatır. Kalıcı bir dönüşümün, bir şeyin bitip yeniden başlamasının izleri bu temada görülebilir.',
    'Moon/Mercury': 'Ay ile Merkür, duyguların düşünceye ve söze dönüşmesini anlatır. İçinden geleni konuşma ya da yazma ihtiyacı bu temanın içindedir.',
    'Moon/Venus': 'Ay ile Venüs, şefkati, nezaketi ve sevgi dolu duyguları anlatır. Yumuşak, ilişkiye açık bir duygusal hava bu birleşimin tonudur.',
    'Moon/Mars': 'Ay ile Mars, duygusal heyecanı ve tepkiselliği anlatır. Bir duygunun hemen harekete dönüştüğü, tutkulu ya da çabuk alevlenen anlar bu temada yaşanabilir.',
    'Moon/Jupiter': 'Ay ile Jüpiter, duygusal mutluluğu, cömertliği ve iyi niyeti anlatır. İçten gelen bir rahatlama ve insanlara açılma isteği bu temaya eşlik edebilir.',
    'Moon/Saturn': 'Ay ile Satürn, duygusal yükü, hüznü ya da yalnızlığı anlatır. Aynı zamanda ev ve aile konusunda sorumluluk hissini de gösterebilir.',
    'Moon/Uranus': 'Ay ile Uranüs, ruh hâlindeki ani değişimleri ve duygusal gerilimi anlatır. Sakin giden bir günün bir anda tersine dönebildiği bir birleşimdir.',
    'Moon/Neptune': 'Ay ile Neptün, hayal gücünü ve aşırı duyarlılığı anlatır. Duygular net olmayabilir; bu dönemde hissettiğin şeyin kaynağını ayırt etmek zorlaşabilir.',
    'Moon/Pluto': 'Ay ile Plüton, yoğun duyguları anlatır. Duygusal bir sarsıntı yaşanabilir; ama bu sarsıntı çoğunlukla bir şeyi geride bırakmanın başlangıcı olur.',
    'MC/Mercury': 'MC ile Merkür, düşünceleri ve planları anlatır. Kendini yazı ve konuşmayla ifade etmek, bir fikri açıklamak bu temanın içindedir.',
    'MC/Venus': 'MC ile Venüs, sevilme ve beğenilme isteğini, sanat zevkini anlatır. Kendini daha çekici ya da uyumlu göstermek isteyebileceğin bir birleşimdir.',
    'MC/Mars': 'MC ile Mars, amaca yönelik eylemi anlatır. Bir hedefe ulaşmak için harcanan çaba ve girişim bu temanın içindedir.',
    'MC/Jupiter': 'MC ile Jüpiter, hedeflere ulaşmanın sevincini ve başarıyı anlatır. İçindeki iyimserlik ve kendine güven artabilir.',
    'MC/Saturn': 'MC ile Satürn, ağırbaşlılığı ve sorumluluğu anlatır. Kendini kısıtlama ya da yalnız hissetme olabilir; ama aynı birleşim olgunlaşmaya da işaret eder.',
    'MC/Uranus': 'MC ile Uranüs, bağımsızlık ve özgünlük isteğini anlatır. Hedeflerin ani biçimde değişebilir ya da bir fikir aniden netleşebilir.',
    'MC/Neptune': 'MC ile Neptün, belirsiz hedefleri ve hayalleri anlatır. Ruhsal bir arayışa da işaret edebilir; ama kendini kandırma riskine de açıktır.',
    'MC/Pluto': 'MC ile Plüton, güç isteğini ve kendi hayatını yeniden kurmayı anlatır. Eski bir kimliğin bırakılıp yenisine geçildiği dönemlerde bu temayla karşılaşabilirsin.',
    'ASC/Mercury': 'Yükselen ile Merkür, çevreyle düşünce alışverişini anlatır. Konuşmalar, haberler ve kısa yolculuklar bu temanın içindedir.',
    'ASC/Venus': 'Yükselen ile Venüs, çevredeki sevgi ve uyumu anlatır. Hoş bir ortam, ilişkilerde yumuşama ve sosyal çevrede sıcaklık bu birleşimin tonudur.',
    'ASC/Mars': 'Yükselen ile Mars, çevreyle mücadeleyi ya da birlikte çaba göstermeyi anlatır. Yakın ortamda gerginlik de, ortak bir işe girişmek de bu temayla yaşanabilir.',
    'ASC/Jupiter': 'Yükselen ile Jüpiter, destekleyici bir çevreyi anlatır. Yakın ortamda mutluluk, yardım ve iyi haberler bu birleşimin tonudur.',
    'ASC/Saturn': 'Yükselen ile Satürn, kısıtlayıcı bir çevreyi anlatır. Çevreden gelen bir yük, soğukluk ya da sorumluluk bu temayla hissedilebilir.',
    'ASC/Uranus': 'Yükselen ile Uranüs, çevrede ani değişiklikleri anlatır. Beklenmedik karşılaşmalar, taşınma ya da düzenin birdenbire değişmesi bu temayla ilgilidir.',
    'ASC/Neptune': 'Yükselen ile Neptün, belirsiz ya da hassas bir çevreyi anlatır. Etrafında olanları net görmekte zorlanabilir, yanlış anlaşılmaya açık bir dönem yaşayabilirsin.',
    'ASC/Pluto': 'Yükselen ile Plüton, çevre üzerinde güç kurmayı ya da çevrenin köklü biçimde değişmesini anlatır. Yakın ortamda yoğun bir dönüşüm bu temayla yaşanabilir.',
    'Mercury/Venus': 'Merkür ile Venüs, güzel düşünceleri, sanatsal ifadeyi ve nazik bir konuşmayı anlatır. Söz ve zevk bir araya gelir; yazışmalarda ve konuşmalarda tatlı bir hava olabilir.',
    'Mercury/Mars': 'Merkür ile Mars, keskin düşünceyi, tartışmayı ve karar vermeyi anlatır. Fikirlerini hızlı ve net biçimde savunmak istediğin bir birleşimdir.',
    'Mercury/Jupiter': 'Merkür ile Jüpiter, iyimser düşünceyi ve başarılı planları anlatır. Eğitim, yayın, sözleşme ve geniş çaplı haberler bu temayla ilgili olabilir.',
    'Mercury/Saturn': 'Merkür ile Satürn, ciddi ve derin düşünmeyi anlatır. Aynı birleşim kaygıyı, ağır haberleri ya da yazışmalarda gecikmeyi de gündeme getirebilir.',
    'Mercury/Uranus': 'Merkür ile Uranüs, hızlı kavrayışı ve sezgisel düşünceyi anlatır. Ani haberler, beklenmedik telefonlar ya da bir anda gelen fikirler bu temada yaşanabilir.',
    'Mercury/Neptune': 'Merkür ile Neptün, hayal gücünü ve sezgiyi anlatır. Yanlış anlama ya da yanıltıcı bir haber de bu birleşimde görülebilir; bu yüzden önemli bilgileri ikinci kez kontrol etmek işe yarar.',
    'Mercury/Pluto': 'Merkür ile Plüton, ikna gücünü ve derin araştırmayı anlatır. Bir konuyu kökünden kavramak ya da gizli kalan bir bilgiye ulaşmak bu temayla ilgilidir.',
    'Venus/Mars': 'Venüs ile Mars, aşkı, cinselliği ve tutkuyu anlatır. Arzu ve yaratıcı güç aynı anda öne çıkabilir.',
    'Venus/Jupiter': 'Venüs ile Jüpiter, mutlu aşkı, keyfi ve bolluğu anlatır. Sanatta ya da ilişkilerde başarı bu birleşimin alanına girer.',
    'Venus/Saturn': 'Venüs ile Satürn, sınanan sevgiyi anlatır. Sadakat, fedakârlık ya da sevgide mesafe ve ayrılık bu temada yaşanabilir.',
    'Venus/Uranus': 'Venüs ile Uranüs, ani aşkı ve heyecan arayışını anlatır. Alışılmadık bir ilişki ya da bir ilişkide ansızın gelen değişim bu temayla ilgili olabilir.',
    'Venus/Neptune': 'Venüs ile Neptün, romantik hayalleri ve sanatsal ilhamı anlatır. Sevgide gerçek ile hayalin birbirine karışması ve hayal kırıklığı riski de bu birleşimin parçasıdır.',
    'Venus/Pluto': 'Venüs ile Plüton, güçlü ve tutkulu sevgiyi anlatır. Bir ilişkide köklü bir dönüşüm ya da yoğun bir bağlanma bu temayla yaşanabilir.',
    'Mars/Jupiter': 'Mars ile Jüpiter, başarılı girişimi anlatır. Doğru zamanda doğru eylemde bulunmak ve bunun karşılığını görmek bu birleşimin tonudur.',
    'Mars/Saturn': 'Mars ile Satürn, engellenen çabayı anlatır. Zor koşullarda direnç göstermek, bir şeyin yarıda kalması ya da bir kayıp bu temayla yaşanabilir.',
    'Mars/Uranus': 'Mars ile Uranüs, ani eylemi ve sinirsel gerginliği anlatır. Aşırı zorlanma ve kazaya yatkınlık bu birleşimde dikkat gerektirir; aceleyle atılan adımlar sorun çıkarabilir.',
    'Mars/Neptune': 'Mars ile Neptün, gücün zayıflamasını, hedeflerin bulanıklaşmasını ya da gizli işleri anlatır. Güçlü bir ivme yerine dağınık ve yönsüz bir çaba yaşanabilir.',
    'Mars/Pluto': 'Mars ile Plüton, aşırı gücü ve hırsı anlatır. Zorlu bir çaba, büyük bir hedef için tüm gücünü toplamak bu temayla yaşanabilir.',
    'Jupiter/Saturn': 'Jüpiter ile Satürn, genişleme ile sınırlama arasındaki dengeyi anlatır. Talih değişebilir; sabırla gelen bir başarı ya da huzursuzluk bu temada görülebilir.',
    'Jupiter/Uranus': 'Jüpiter ile Uranüs, beklenmedik şansı ve mutlu sürprizleri anlatır. Hiç hesapta olmayan bir fırsat ortaya çıkabilir.',
    'Jupiter/Neptune': 'Jüpiter ile Neptün, idealizmi ve maneviyatı anlatır. Hayal edilen bir kazanç bu birleşimde gerçeğe oranla büyük görünebilir.',
    'Jupiter/Pluto': 'Jüpiter ile Plüton, büyük başarı isteğini anlatır. Güç ve itibar kazanmak, bunun için büyük bir yatırım yapmak bu temayla ilgili olabilir.',
    'Saturn/Uranus': 'Satürn ile Uranüs, sabır ile özgürlük arasındaki çatışmayı anlatır. Bu gerilim ani bir kopuşa ya da uzun süredir biriken bir değişime yol açabilir.',
    'Saturn/Neptune': 'Satürn ile Neptün, yorgunluğu, hastalığı ya da kaybı anlatır. Sessiz bir fedakârlık ve kabullenme de bu birleşimin parçası olabilir.',
    'Saturn/Pluto': 'Satürn ile Plüton, ağır sınavları anlatır. Sert bir disiplin ve dayanıklılık gerektiren bir dönem bu temayla yaşanabilir.',
    'Uranus/Neptune': 'Uranüs ile Neptün, sezgi ile ilhamın birleşmesini anlatır. Mistik ya da kafa karıştırıcı deneyimler bu temada yaşanabilir.',
    'Uranus/Pluto': 'Uranüs ile Plüton, devrimci bir dönüşümü anlatır. Ani ve köklü bir yeniden yapılanma bu birleşimin tonudur.',
    'Neptune/Pluto': 'Neptün ile Plüton, kolektif dönüşümü ve gizemli olana duyulan ilgiyi anlatır. Kişisel olandan çok, çağın büyük akıntılarıyla ilgili olabilir.',
    'NorthNode/Mercury': 'Ay düğümü ile Merkür, düşünce ortaklığını ve yazışmaları anlatır. Birlikte plan yapmak, bir ekiple haberleşmek bu temanın içindedir.',
    'NorthNode/Venus': 'Ay düğümü ile Venüs, sevgi bağlarını ve hoş birlikteliklerini anlatır. Yeni bir yakınlık ya da mevcut bir bağın güçlenmesi bu temayla ilgilidir.',
    'NorthNode/Mars': 'Ay düğümü ile Mars, birlikte çalışmayı ve ortak çabayı anlatır. Bir ekiple harekete geçmek ya da birine karşı birlikte durmak bu temayla yaşanabilir.',
    'NorthNode/Jupiter': 'Ay düğümü ile Jüpiter, mutlu birlikteliklerini ve destek gören bağları anlatır. Birinin sana el uzatması ya da bir ortaklığın büyümesi bu birleşimin tonudur.',
    'NorthNode/Saturn': 'Ay düğümü ile Satürn, kısıtlanan ilişkileri anlatır. Mesafe, ayrılık ya da yalnızlık bu temayla yaşanabilir; aynı zamanda sağlamlaşan bir bağa da işaret edebilir.',
    'NorthNode/Uranus': 'Ay düğümü ile Uranüs, ani tanışmaları ve kopuşları anlatır. Beklenmedik biriyle karşılaşmak ya da bir bağın birdenbire sona ermesi bu temada görülebilir.',
    'NorthNode/Neptune': 'Ay düğümü ile Neptün, belirsiz ya da hayal kırıklığı yaratan ilişkileri anlatır. Karşındakini olduğundan farklı görmek bu birleşimde sık görülen bir durumdur.',
    'NorthNode/Pluto': 'Ay düğümü ile Plüton, güçlü ve yoğun bağları anlatır. Bir ilişkinin seni derinden değiştirmesi ya da kopması mümkün olmayan bir bağ kurulması bu temayla ilgilidir.'
  };
  const URA_PAIR = {};
  for (const k in URA_PAIR_SRC) URA_PAIR[k.split('/').sort().join('|')] = URA_PAIR_SRC[k];
  // Tabloda olmayan çiftler (özellikle varsayımsal noktalar) için iki noktanın kendi açıklamasından cümle kurulur.
  const uraTheme = (a, b) => URA_PAIR[[a, b].sort().join('|')] || `${URA[a].n} ile ${URA[b].n} bir araya geldiğinde şu iki konu birbirine bağlanır: “${URA[a].k}” ile “${URA[b].k}”. Bu dönemde ikisi aynı olayın içinde birlikte görünebilir; birinin gündeme gelmesi öbürünü de harekete geçirebilir.`;
  const URA_PERS = ['AriesPoint', 'MC', 'ASC', 'Sun', 'Moon', 'NorthNode'];
  function uraPicture(a, b, c) {
    return `${uraTheme(a, b)} Resmi tamamlayan nokta ${URA[c].n}, bu yüzden konu çoğunlukla ${URA[c].as} kendini gösterebilir.`;
  }
  function uraArcText(e) {
    if (e.kind === 'f') return `Güneş arkıyla ilerleyen ${URA[e.dir].n}, doğum haritandaki ${URA[e.key].n} üzerine geliyor. ${uraTheme(e.dir, e.key)} Etki doğum haritandaki ${URA[e.key].n} alanına dokunduğu için olay çoğunlukla ${URA[e.key].as} yaşanabilir. Bu tür temaslar genellikle tam isabet tarihinin çevresinde birkaç ay boyunca hissedilir.`;
    return `Güneş arkıyla ilerleyen ${URA[e.dir].n}, doğum haritandaki ${URA[e.a].n} ile ${URA[e.b].n} arasındaki orta noktaya geliyor. ${uraTheme(e.a, e.b)} Bu tema şimdi ${URA[e.dir].n} üzerinden harekete geçiyor; yani konu çoğunlukla ${URA[e.dir].as} kendini gösterebilir. Etki genellikle tam isabet tarihinin çevresinde birkaç ay boyunca sürer.`;
  }
  function uraTransitText(e) {
    const tgt = e.kind === 'f' ? uraTheme(e.body, e.key) : uraTheme(e.a, e.b);
    const where = e.kind === 'f' ? `doğum haritandaki ${URA[e.key].n} noktasının üzerine geliyor` : `doğum haritandaki ${URA[e.a].n} ile ${URA[e.b].n} arasındaki orta noktaya değiyor`;
    return `Transit ${URA[e.body].n} ${where}. ${tgt} Bu dönemde konu çoğunlukla ${URA[e.body].as} gündeme gelebilir.${e.retro ? ' Gezegen geri harekette olduğu için aynı temaya bir süre sonra yeniden dönülebilir.' : ''}`;
  }

  // ---------------------------------------------------------------- harmonik haritalar
  const fm = (x, d) => (+x).toFixed(d == null ? 1 : d).replace('.', ',');
  const HARM = {
    2: { t: 'İkilik ve karşılıklılık', p: 'İkinci harmonik haritayı ikiye katlar: doğum haritasında karşıt olan iki nokta burada kavuşuma dönüşür. Harmonik astrolojide bu katman ikilik, karşılıklılık, iki kutup arasında gidip gelme ve karşı tarafa duyulan ihtiyaçla ilişkilendirilir.', k: 'Bu iki konu doğum haritanda karşı karşıya duruyor; birini yaşarken ötekini karşındaki kişide ya da dışarıda arıyor olabilirsin.', q: 'Bu iki konunun biri hayatında hep başkasının üstünde mi duruyor?' },
    3: { t: 'Akış ve uyum', p: 'Üçüncü harmonik, 120°’lik üçgen ilişkisinin katmanıdır. Kolaylık, doğal akış, iletişim ve paylaşma isteğiyle ilişkilendirilir. Kolay gelen şey çoğu zaman fark edilmediği için bu katmanın armağanı, kullanılmadan kalmasıdır.', k: 'Bu iki konu birbirini zorlamadan besliyor olabilir; asıl soru, bu kolaylığı bilerek kullanıp kullanmadığın.', q: 'Hangisi sana hiç emek vermeden geliyor ve sen bunu fark etmeden harcıyor olabilirsin?' },
    4: { t: 'Yapı ve çaba', p: 'Dördüncü harmonik, 90°’lik kare ilişkisinin katmanıdır; Uranyen kadrandaki 90° kadranla aynı katlamadır. Somutlaştırma, engele çarpıp yön bulma ve bir şeyi inşa etme ile ilişkilendirilir.', k: 'Bu iki konu doğum haritanda birbirine sürtünen ya da birbirini sıkıştıran bir ilişki kuruyor; çaba gerektirdiği için çoğu zaman en çok emek verdiğin yer olabilir.', q: 'Bu iki konunun kesiştiği yerde hangi işi sonuna kadar götürmek zorunda kaldın?' },
    5: { t: 'Beceri ve yaratıcı biçim', p: 'Beşinci harmonik, 72°’lik beşte bir ilişkinin (kuintil) katmanıdır. Bu gelenekte yaratıcılık, beceri, üslup ve bir işi kendi tarzında yapabilme ile ilişkilendirilir.', k: 'Bu iki konu birlikte bir beceri ya da üslup biçiminde görünüyor olabilir: ikisini aynı işin içinde kullandığında kendine özgü bir iz bırakıyor olabilirsin.', q: 'Bu iki konuyu birlikte kullandığın bir iş ya da uğraş var mı, ve onu başkalarından ayıran şey ne?' },
    6: { t: 'Rahat işleyiş ve iş birliği', p: 'Altıncı harmonik, 2 ile 3’ün birleşimidir ve 60°’lik sekstilin katmanı sayılır. Fırsat, iş birliği ve işe yarayan bağlantılarla ilişkilendirilir.', k: 'Bu iki konu birbirine kolayca yaslanıyor olabilir; biri harekete geçtiğinde öteki de çoğu zaman kendiliğinden devreye giriyor olabilir.', q: 'Bu iki konudan biri işe başladığında öteki kendiliğinden yardıma geliyor mu?' },
    7: { t: 'İlham ve içe dönük arayış', p: 'Yedinci harmonik, 51°26′’lik aralıkların (septil) katmanıdır. Harmonik astrolojide ilham, hayal gücü, içsel arayış ve açıklaması zor bir çekimle ilişkilendirilir. Bu katmanın yorumu en az sınanmış olanlardandır; gözlem hipotezi olarak oku.', k: 'Bu iki konu birlikte, mantıkla açıklaması zor bir çekim ya da esin kaynağı gibi çalışıyor olabilir.', q: 'Bu iki konunun birleştiği yerde, nedenini bilmeden çekildiğin bir şey var mı?' },
    8: { t: 'Sürtünme ve ince ayar', p: 'Sekizinci harmonik, 45°’lik yarım karenin katmanıdır; 2 ile 4’ün birleşimidir ve Uranyen kadrandaki 45° kadranla aynı katlamadır. Küçük ama sürekli bir gerilim, sabırsızlık ve bir işi bitirmek için gereken ince ayarla ilişkilendirilir.', k: 'Bu iki konu arasında ince ama sürekli bir sürtünme olabilir; büyük bir kavga değil, çözülmeden kalan küçük bir uyumsuzluk gibi.', q: 'Bu iki konu arasında seni ara ara rahatsız eden, ama bir türlü adını koyamadığın bir uyumsuzluk var mı?' },
    9: { t: 'Bütünlük ve olgunlaşma', p: 'Dokuzuncu harmonik, 40°’lik aralıkların katmanıdır. Hint astrolojisindeki navamsa haritası da 9 katlamasıdır (orada yıldız zodyağıyla); orada ilişkiler, inanç ve olgunlaşan potansiyelin ikinci okuması sayılır. Burada aynı çizgide, doğum haritasının olgun hâli olarak okunabilir.', k: 'Bu iki konu zamanla birbirine yaklaşıyor olabilir; gençken ayrı yürüyen iki parça, olgunlaştıkça aynı işte buluşuyor olabilir.', q: 'Bu iki konu yıllar içinde birbirine yaklaştı mı, yoksa hâlâ ayrı mı yürüyor?' },
    10: { t: 'Görünür çaba', p: 'Onuncu harmonik, 2 ile 5’in birleşimidir: beceri katmanının iki yönlü hâli ve 36°’lik aralıkların katmanı. Üretken emeğin toplum karşısında görünür olmasıyla ilişkilendirilir. Kaynakları ince olduğu için çok temkinli oku.', k: 'Bu iki konu birlikte bir emeğin karşıdan görünür hâle gelmesinde rol oynuyor olabilir.', q: 'Bu iki konu birlikte çalıştığında, emeğin başkaları tarafından fark ediliyor mu?' },
    11: { t: 'Sıra dışı bağ', p: 'Onbirinci harmonik, 32°44′’lik aralıkların katmanıdır. 11 asal sayı olduğu için başka bir katmanla örtüşmez. Sıra dışı bağlar, grup içinde farklı durmak ve beklenmedik bağlantılarla ilişkilendirilir. Kaynağı çok sınırlıdır; yalnızca merak için oku.', k: 'Bu iki konu birlikte alışılmış kalıpların dışında bir biçimde çalışıyor olabilir.', q: 'Bu iki konuyu başkalarının kullandığından farklı bir yolla mı kullanıyorsun?' },
    12: { t: 'Çok yönlü uyum', p: 'Onikinci harmonik, 30°’lik aralığın (burç aralığı) katmanıdır; 3 ile 4’ün birleşimidir, yani akış ile yapı bir arada. Bir işte hem rahatlık hem sağlamlıkla ilişkilendirilir.', k: 'Bu iki konu birbirini hem rahatlatıyor hem sağlamlaştırıyor olabilir.', q: 'Bu iki konunun birlikte çalıştığı bir alanda kendini hem rahat hem güvende hissediyor musun?' }
  };
  const HKEY = k => (NAME[k] || k);
  function harmonicIntro(H) {
    const m = HARM[H.n], out = [];
    out.push(`<b>${H.n}. harmonik: ${m.t}.</b> ${m.p}`);
    const c = H.contacts.length, ex = H.expected;
    const hi = c >= ex + 2 * Math.sqrt(ex) + 1;
    out.push(`Orb ${fm(H.orb, 0)}° alındığında (doğum haritasında ${fm(H.orb / H.n, 1)}° karşılığı) ${c} temas çıkıyor. Yalnızca rastlantıyla yaklaşık ${fm(ex, 1)} temas beklenir. ${hi ? 'Bu, beklentinin belirgin üstünde; bu harmoniği okumak anlamlı olabilir.' : c <= ex + 1 ? 'Bu, rastlantı düzeyinde; bu harmonik haritanda özellikle vurgulu görünmüyor, kartları yalnızca merak için oku.' : 'Bu, beklentinin biraz üstünde ama güçlü bir vurgu sayılmaz.'}`);
    for (const g of H.clusters) out.push(`Üç ya da daha fazla nokta aynı yere toplanıyor: ${g.map(HKEY).join(', ')}. Bu harmonikte bu konular aynı dürtünün parçaları gibi birlikte okunabilir.`);
    return out;
  }
  function harmonicPair(H, x) {
    const m = HARM[H.n], a = x.a, b = x.b;
    const theme = (URA[a] && URA[b]) ? uraTheme(a, b) : `${HKEY(a)} (${KEY[a] || 'bir nokta'}) ile ${HKEY(b)} (${KEY[b] || 'bir nokta'}) bu katmanda aynı konuda buluşuyor.`;
    const mult = fm(x.mult, x.mult % 1 ? 1 : 0), st = fm(x.step, 1).replace(/,0$/, '');
    return `${HKEY(a)} ile ${HKEY(b)} bu harmonikte ${x.kind === 'conj' ? 'aynı noktaya düşüyor' : 'karşıt noktalara düşüyor'} (${fm(x.dev, 1)}° sapma). Doğum haritanda aralarında ${fm(x.nat, 1)}° var; bu, ${st}° aralığın ${mult} katına yakın. ${theme} ${m.k}`;
  }

  const HN_ASP = {
    conj: ['kavuşum', t => `Bu harmonikteki ${t} teması, doğum haritandaki bu konuyla örtüşüyor; bu konuda katmanın etkisini doğrudan hissedebilirsin.`],
    opp: ['karşıt', t => `Bu harmonikteki ${t} teması, doğum haritandaki bu konunun karşısında duruyor; katmanın temasını bu konuyla karşılaştırarak, ikisi arasında gidip gelerek yaşıyor olabilirsin.`],
    sq: ['kare', t => `Bu harmonikteki ${t} teması, doğum haritandaki bu konuyla sürtünüyor; katmanın temasını bu konuda emek vererek öğreniyor olabilirsin.`]
  };
  function harmonicNatalText(H, x) {
    const [an, tail] = HN_ASP[x.asp], t = HARM[H.n].t.toLocaleLowerCase('tr-TR');
    const theme = x.a === x.b ? `${HKEY(x.a)} (${KEY[x.a] || 'bir nokta'}) hem doğum haritanda hem bu harmonikte aynı çizgiye basıyor.` : (URA[x.a] && URA[x.b]) ? uraTheme(x.a, x.b) : `${HKEY(x.a)} (${KEY[x.a] || 'bir nokta'}) ile ${HKEY(x.b)} (${KEY[x.b] || 'bir nokta'}) aynı konuda karşılaşıyor.`;
    return `${H.n}. harmonikteki ${HKEY(x.a)}, doğum haritandaki ${HKEY(x.b)} ile ${an} yapıyor (${fm(x.dev, 1)}° sapma). ${theme} ${tail(t)}`;
  }

  // ---------------------------------------------------------------- katmanlar arası sentez
  const SYN_TH = { Sun: 'Kimliğin ve özgüvenin', Moon: 'Duyguların ve güven ihtiyacın', Mercury: 'Kafan ve konuşma biçimin', Venus: 'İlişkilerin ve değer verdiklerin', Mars: 'Hevesin ve öfken', Jupiter: 'Umutların ve büyüme isteğin', Saturn: 'Sorumlulukların ve sınırların', Uranus: 'Değişim ve özgürlük isteğin', Neptune: 'Hayallerin ve belirsizliklerin', Pluto: 'İçindeki yoğun değişim isteği', NorthNode: 'Gideceğin yön', Chiron: 'Hassas yerlerin', ASC: 'Dışarıya verdiğin imaj', MC: 'İş hayatın ve hedeflerin' };
  const cap1 = t => t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1);
  const SYN_PLAIN = {
    Sun: 'Kim olduğun ve nerede göründüğün sorusu, hayatında farklı dönemlerde farklı biçimlerde sana geri dönebilir. Kendini ortaya koymakla geri çekilmek arasında gidip geliyor olabilirsin.',
    Moon: 'Güvende hissetmek, gündelik kararlarının arkasındaki sessiz ölçü olabilir. Moralin ve ortamın, yaptığın işlerden daha çok seni etkiliyor olabilir.',
    Mercury: 'Kafandaki ses, söylediğin ve söyleyemediğin şeyler sık sık gündeme geliyor olabilir. Düşünmek, yazmak ve anlatmak sana hem güç hem yük olabilir.',
    Venus: 'Neye değer verdiğin ve kimi yakın tuttuğun hayatında tekrar tekrar karşına çıkıyor olabilir. İlişkilerde, parada ve zevklerde “bu bana değer mi” sorusu sık gelebilir.',
    Mars: 'Harekete geçmek, istediğini söylemek ve öfkeni yönetmek senin için belirgin bir konu olabilir. Hevesin hızlı yükselip hızlı düşebilir.',
    Jupiter: 'Umut etmek, büyümek ve “işler yoluna girer” duygusu hayatında belirleyici olabilir. Bazen fazla iyimserlik, bazen yeterince inanamamak seni sınayabilir.',
    Saturn: 'Sorumluluk, sınırlar ve kendine koyduğun kurallar hayatında ağır basıyor olabilir. Sabırla kurduğun şeyler seni taşıyabilir, ama kendine fazla yüklenebilirsin.',
    Uranus: 'Özgür kalmak ve kalıpları bozmak isteği hayatında tekrar eden bir tema olabilir. Ani değişiklikler seni hem heyecanlandırıp hem şaşırtabilir.',
    Neptune: 'Hayal ile gerçek arasındaki çizgi senin için bulanık olabilir; sezgilerin güçlü ama net karar vermek zor gelebilir.',
    Pluto: 'Derinde yoğun bir değişim ve kontrol konusu çalışıyor olabilir. Bırakmakta zorlandığın şeyler hayatının dönüm noktalarını belirleyebilir.',
    NorthNode: 'Alışkanlıklarının dışında, seni ileri taşıyacak bir yön duygusu hayatında tekrar tekrar belirebilir.',
    Chiron: 'Eskiden kalan hassas bir nokta hayatında beklenmedik yerlerde dokunuyor olabilir; aynı yer zamanla başkalarına yardım ettiğin yer de olabilir.',
    ASC: 'Dışarıya nasıl göründüğün ve insanlarla ilk temasın, hayatında beklediğinden çok iş görüyor olabilir.',
    MC: 'İşte ne yapmak istediğin ve toplum içinde nasıl bir yerin olacağı sorusu hayatında sık sık gündeme geliyor olabilir.'
  };
  // Aynı sıralamanın gündelik dille anlatımı: teknik terim yok, her kart teknik kartın karşılığıdır.
  // Bir noktanın hangi katmanlardan geldiğini anlatan teknik gerekçe
  function synthesisEvidence(r) {
    const k = r.key, ev = [];
    const nat = r.natal.slice().sort((a, b) => a.dev - b.dev).slice(0, 3).map(x => `${HKEY(x.other)} ile ${AP_ASP_NAME[x.asp] || x.asp} (${fm(x.dev, 1)}°)`);
    const extra = [r.angular ? `${r.angular}. evde (açı evi)` : '', r.ruler ? 'harita yöneticisi' : '', r.dignity ? 'burcunda güçlü' : ''].filter(Boolean);
    if (nat.length || extra.length) ev.push(`<b>Doğum haritasında:</b> ${nat.concat(extra).join(', ')}.`);
    const hh = r.harm.slice().sort((a, b) => a.dev - b.dev).slice(0, 3).map(x => `${x.n}. harmonikteki ${HKEY(x.other)} (${HN_ASP[x.asp][0]})`);
    if (r.harm.length >= 2) ev.push(`<b>Harmoniklerde:</b> ${r.harm.length} yerde bu noktayla temas var; örneğin ${hh.join(', ')}.`);
    const pp = r.per.slice().sort((a, b) => a.dev - b.dev).slice(0, 3).map(x => `${PERSONA[x.persona].n.replace(' personası', '')} personasındaki ${HKEY(x.src)} (${PN_ASP[x.asp][0]})`);
    if (r.per.length >= 2) ev.push(`<b>Persona haritalarında:</b> ${r.per.length} yerde bu noktayla temas var; örneğin ${pp.join(', ')}.`);
    const yy = [r.yearLord ? 'yılın lordu' : '', r.yearHouse ? `profeksiyonun ${r.yearHouse}. evinde` : '', ...(r.yr || []).slice(0, 2).map(x => `geçen ${HKEY(x.body)} ile ${AP_ASP_NAME[x.asp] || x.asp} (${fm(x.dev, 1)}°)`)].filter(Boolean);
    if (yy.length) ev.push(`<b>Bu yıl:</b> ${yy.join(', ')}.`);
    return ev.join(' ');
  }

  // Tek deste: her kart gündelik dille başlar, teknik gerekçe "Gerekçeyi göster" ile açılır
  function synthesisDeck(res) {
    const top = res.filter(r => r.layers >= 2).slice(0, 5), out = [];
    if (!top.length) { out.push('<b>Öne çıkan bir konu yok.</b> Haritanda hiçbir konu birden fazla yerde belirgin biçimde tekrar etmiyor; yorumları tek tek okumak daha verimli olabilir.'); return out; }
    out.push(`<b>Kısaca.</b> Haritanın birbirinden bağımsız birkaç yerinde aynı konular tekrar ediyor: ${top.map(r => (SYN_TH[r.key] || HKEY(r.key)).toLocaleLowerCase('tr-TR')).join('; ')}. Bu bir kehanet değil, “nereye bakmalı” ipucu: doğum haritan, harmonikler, persona haritaları ve bu yılın zaman lordları birlikte taranıyor; tekrar eden konular hayatında sana daha sık geri dönmüş olabilir. Bazı temaslar rastlantıyla da çıkar; bu yüzden kartları kesin hüküm gibi değil, gözlem için bir başlangıç olarak oku.`);
    for (const r of top) {
      const yr = (r.yearLord || r.yearHouse || (r.yr && r.yr.length)) ? ' <b>Bu yıl</b> bu konu özellikle gündemde olabilir.' : '';
      const why = synthesisEvidence(r);
      out.push(`<b>${SYN_TH[r.key] || HKEY(r.key)} haritanda sık sık öne çıkıyor.</b> ${SYN_PLAIN[r.key] || ''}${yr} <b>Gözlem sorusu.</b> ${P[r.key].ask || ''}` +
        '');
    }
    out.push('<b>Nereden başlamalı?</b> İlk iki konuyu geçen yıllarına bakarak kendine sor: gerçekten tekrar eden bir hikâye var mı? Varsa o konu sana ait bir tema olabilir; yoksa bu sıralama sana yalnızca bir fikir vermiştir.');
    return out;
  }


  // ---------------------------------------------------------------- persona haritaları
  const PERSONA = {
    Moon: { n: 'Ay personası', who: 'güvende ve sevilmiş hissetmek isteyen, bakım veren ve bakım bekleyen iç ses', ask: 'Kendini güvende hissetmek için en çok neye ihtiyacın var ve bunu kime ya da neye bırakıyorsun?' },
    Mercury: { n: 'Merkür personası', who: 'merak eden, anlatan, sorgulayan, kafasında konuşan iç ses', ask: 'Kafanın içindeki ses sana nasıl hitap ediyor: arkadaşça mı, sorgulayarak mı, eleştirerek mi?' },
    Venus: { n: 'Venüs personası', who: 'beğenen, bağ kuran, neyin değerli olduğuna karar veren iç ses', ask: 'Neyi güzel bulduğunu ve kimi yakın tuttuğunu kim seçiyor, sen mi yoksa başkalarının beğenisi mi?' },
    Mars: { n: 'Mars personası', who: 'harekete geçen, kendini savunan, istediğinin peşine düşen iç ses', ask: 'İstediğin bir şey için ne zaman açıkça harekete geçiyorsun, ne zaman içine atıp bekliyorsun?' },
    Jupiter: { n: 'Jüpiter personası', who: 'inanan, büyümek ve anlam bulmak isteyen, işlerin yoluna gireceğine güvenen iç ses', ask: 'Hangi inancın ya da umudun seni ayakta tutuyor ve onu en son ne zaman sorguladın?' },
    Saturn: { n: 'Satürn personası', who: 'kendine sorumluluk yükleyen, sınır koyan, kendini denetleyen iç ses', ask: 'Kendine koyduğun kuralların hangisi gerçekten senin, hangisi eskiden size öğretilmiş?' },
    Uranus: { n: 'Uranüs personası', who: 'bağımsız kalmak isteyen, kalıpları bozan, farklı olmak isteyen iç ses', ask: 'Hangi kalıbı bozmak istiyorsun ve onu bozduğunda en çok neyi kaybetmekten korkuyorsun?' },
    Neptune: { n: 'Neptün personası', who: 'hayal eden, sezen, kaçmak ya da karışıp kaybolmak isteyen iç ses', ask: 'Hayalin ne zaman sana yol gösteriyor, ne zaman gerçeklikten kaçmanın yolu oluyor?' },
    Pluto: { n: 'Plüton personası', who: 'kontrol, kayıp, güç ve yeniden doğuşla uğraşan, en derindeki yoğun iç ses', ask: 'Hayatında bırakmakta en çok zorlandığın şey ne ve onu tutmak sana ne kazandırıyor?' }
  };
  const PN_ASP = {
    conj: ['kavuşum', 'Bu iç ses, doğum haritandaki bu konuyla iç içe çalışıyor; ikisini birbirinden ayırmak zor olabilir.'],
    opp: ['karşıt', 'Bu iç ses, doğum haritandaki bu konuya karşı taraftan bakıyor; ikisi arasında gidip gelebilir, birini öbürüne karşı tutabilirsin.'],
    sq: ['kare', 'Bu iç ses, doğum haritandaki bu konuyla sürtünüyor; bu gerilim çoğu zaman seni harekete geçiren, bazen yoran bir çaba üretir.']
  };
  function personaAspectText(c, x) {
    const [an, tail] = PN_ASP[x.asp];
    const theme = (URA[x.a] && URA[x.b]) ? uraTheme(x.a, x.b) : `${HKEY(x.a)} (${KEY[x.a] || 'bir nokta'}) ile ${HKEY(x.b)} (${KEY[x.b] || 'bir nokta'}) aynı konuda karşılaşıyor.`;
    return `<b>Persona ${HKEY(x.a)} · doğum ${HKEY(x.b)} · ${an}.</b> ${PERSONA[c.persona].n} haritasındaki ${HKEY(x.a)}, doğum haritandaki ${HKEY(x.b)} ile ${an} yapıyor (${fm(x.dev, 1)}° sapma). ${theme} ${tail}`;
  }
  function personaText(c, k, dateTxt) {
    const p = PERSONA[k];
    const sw = t => t.replace(/\s*Gözlem sorusu:.*$/s, '').replace('Senin haritanda', 'Bu iç sesin haritasında');
    const nat = q => { try { return sw(natalPlanet(c, q)).trim(); } catch (e) { return ''; } };
    const out = [];
    out.push(`<b>${p.n}.</b> Doğumundan ${Math.round(c.days)} gün sonra, ${dateTxt}, Güneş doğum haritandaki ${GEN[k]} konumuna ilk kez geldi. O anın haritası, bu konumun temsil ettiği iç ses için kurulmuş bir harita gibi okunabilir: ${p.who}. Bu, doğum haritanın yerine geçen bir harita değil; senin içinde konuşan bir parçanın haritası. Persona haritaları astrolojide yeni ve az sınanmış bir kavram; bir hipotez olarak, kendini tanıma sorusu olarak oku.`);
    const pl = nat(k); if (pl) out.push(`<b>${HKEY(k)} bu haritada.</b> ${pl}`);
    const asc = nat('ASC'); if (asc) out.push(`<b>Dışarıya görünen yüzü (Yükselen).</b> ${asc}`);
    out.push(`<b>Gözlem sorusu.</b> ${p.ask}`);
    return out;
  }

  return {
    HOUR_TXT, RETRO_NOW, NAME, GEN, DAT, KEY, P, SIGN, PS, HOUSE, ASPECT, TONE, PAIR, ZR, FIRDAR, PHASE,
    explain, lunationText, NEW_HOUSE, HOUSE_RULER, houseRulers, HR_PLANET, HR_SPECIFIC, houseRulerAspectText, houseRulerAspects, FULL_HOUSE, zrPeriodText, PAIR_CONJ, ELEMENT_PAIR, MODALITY_PAIR, ASPECT_DYN, natalPlanet, natalPlanetParts, rankSignals, aspectPhase, dynamicLine, SPEED_ORDER, NATAL_PAIR, ANGLE_PAIR, NODE_PAIR, ASK, natalSummary, planetCondition, natalContext, dignityTxt, rulesHouses,
    themes, themeSentence, synthesisPrompt, tags,
    srText, lrText, returnReading, returnContacts, draconicReading, HUBER, apNow, apEventText, AP_ASP_NAME, synLine, overlayText, compositeText, phaseName, SYN_PAIR, POSS2, POSS3,
    URA, uraTheme, uraPicture, uraArcText, uraTransitText,
    HARM, harmonicIntro, harmonicPair, PERSONA, personaText, personaAspectText, harmonicNatalText, synthesisDeck
  };
});
