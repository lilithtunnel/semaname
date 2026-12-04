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
      core: 'Güneş yaşam gücünün, iradenin ve kimliğin merkezidir: neyle parladığın, seni neyin görünür kıldığı. Gelenekte otoriteyi, babayı ve itibarı; psikolojik düzeyde bilinçli benliği temsil eder.',
      target: 'kimliğin, iraden ve görünürlüğün',
      lord: 'Güneş’in yönettiği dönemlerde görünürlük, onay ve yön meseleleri öne çıkar: neyi temsil ettiğin, kimin önünde durduğun, emeğinin tanınıp tanınmadığı.',
      prog: 'İlerletilmiş Güneş, kimliğinin yıllar içinde olgunlaşan yönünü gösterir.'
    },
    Moon: {
      core: 'Ay bedenin, duyguların ve gündelik ihtiyaçların gezegenidir: güvende hissetmek için neye ihtiyaç duyduğun, nasıl beslendiğin, nasıl tepki verdiğin. Gelenekte anneyi, evi, halkı ve değişken koşulları; psikolojik düzeyde duygusal hafızayı ve alışkanlıkları temsil eder.',
      target: 'duygusal güvenliğin, beden ritmin ve aidiyet ihtiyacın',
      lord: 'Ay’ın yönettiği dönemlerde duygusal iklim, beden, ev ve yakın ilişkiler öne çıkar; koşullar daha hızlı değişir, ruh hâli olayların pusulası olur.',
      prog: 'İlerletilmiş Ay, birkaç yıllık duygusal odağını gösterir: neye ihtiyaç duyduğunu ve ilginin nereye aktığını.'
    },
    Mercury: {
      core: 'Merkür zihnin, dilin ve alışverişin gezegenidir: nasıl düşündüğün, öğrendiğin, yazdığın ve pazarlık ettiğin. Gelenekte kardeşleri, belgeleri, ticareti ve gençleri; psikolojik düzeyde algı ve bağlantı kurma biçimini temsil eder.',
      target: 'düşünme biçimin, sözün, yazışmaların ve belgelerin',
      lord: 'Merkür’ün yönettiği dönemlerde yazı, sözleşme, sınav, eğitim, yol ve haberleşme yoğunlaşır; zihin meşguldür, karar için bilgi toplanır.',
      prog: 'İlerletilmiş Merkür, düşünme ve konuşma biçimindeki yavaş dönüşümü gösterir.'
    },
    Venus: {
      core: 'Venüs çekimin, uyumun ve değerin gezegenidir: neyi sevdiğin, kimi yakın tuttuğun, güzellik ve keyifle ilişkin. Gelenekte aşkı, evliliği, sanatı ve kazancı; psikolojik düzeyde ilişki kurma ve değer verme kapasitesini temsil eder.',
      target: 'ilişkilerin, sevgi ve değer duygun, zevkin ve kazancın',
      lord: 'Venüs’ün yönettiği dönemlerde ilişkiler, uzlaşma, estetik ve keyif alanları, bazen de para ve kazanç öne çıkar; insanlar ve bağlar belirleyici olur.',
      prog: 'İlerletilmiş Venüs, sevgi ve değer anlayışının olgunlaşan yönünü gösterir.'
    },
    Mars: {
      core: 'Mars eylemin, cesaretin ve kesip ayırmanın gezegenidir: nasıl istediğin, nasıl mücadele ettiğin, öfkeyi nasıl taşıdığın. Gelenekte çatışmayı, ateşi, kazayı ve rekabeti; psikolojik düzeyde iradenin dışa dönük gücünü ve sınır çizme kapasitesini temsil eder.',
      target: 'eyleme geçme gücün, cesaretin ve öfkeyle ilişkin',
      lord: 'Mars’ın yönettiği dönemlerde hız, rekabet, çatışma ve cesaret isteyen kararlar öne çıkar; enerji yüksektir, acelecilik ve sürtüşme riski de.',
      prog: 'İlerletilmiş Mars, arzunun ve mücadele tarzının yavaş yön değiştirmesini gösterir.'
    },
    Jupiter: {
      core: 'Jüpiter büyümenin, anlamın ve korumanın gezegenidir: nerede genişlediğin, neye inandığın, kimden destek gördüğün. Gelenekte bolluğu, hukuku, yüksek öğrenimi, yolculuğu ve hamileri; psikolojik düzeyde güveni ve anlam arayışını temsil eder.',
      target: 'inançların, büyüme alanın ve seni koruyan yapılar',
      lord: 'Jüpiter’in yönettiği dönemlerde genişleme, öğrenme, yolculuk, hukuki ve kurumsal destek, akıl hocaları ve anlam arayışı öne çıkar.'
    },
    Saturn: {
      core: 'Satürn zamanın, sınırın ve yapının gezegenidir: neyin kalıcı olduğu, neyi taşıyabildiğin, nerede yük ve sorumluluk hissettiğin. Gelenekte gecikmeyi, kaybı, yaşlıları, otoriteyi ve disiplini; psikolojik düzeyde korkuyu, olgunluğu ve ustalığı temsil eder.',
      target: 'sorumlulukların, sınırların ve uzun vadeli yapıların',
      lord: 'Satürn’ün yönettiği dönemlerde ciddiyet, sorumluluk, kurumsal yapı, sınav ve uzun soluklu emek öne çıkar; ödül gecikebilir ama kalıcıdır.'
    },
    Uranus: { core: 'Uranüs ani değişimin, özgürleşmenin ve kopuşun gezegenidir: beklenmedik olan, kalıbı bozan, bireyselliği uyandıran.', target: 'özgürlük ve değişim ihtiyacın' },
    Neptune: { core: 'Neptün çözülmenin, hayalin ve teslimiyetin gezegenidir: sınırların eridiği, ilhamla yanılsamanın aynı kaynaktan beslendiği yer.', target: 'ideallerin, hayal gücün ve sezgin' },
    Pluto: { core: 'Plüton dönüşümün, gücün ve derinliğin gezegenidir: yıkıp yeniden kurduğu, saklı olanı yüzeye çıkardığı alan.', target: 'güç ilişkilerin, kontrol ihtiyacın ve dönüşüm kapasiten' },
    NorthNode: {
      core: 'Ay düğümleri tutulma eksenidir: Kuzey Düğüm büyütür ve ileri çeker, Güney Düğüm eksiltir ve bıraktırır.',
      target: 'büyüme yönün ve bırakman gerekenler',
      lord: 'Kuzey Düğüm dönemi kısa bir yükseliş ve artış geçişidir: yeni bağlantılar, büyüme fırsatları ve öne çıkma.'
    },
    SouthNode: { core: '', target: 'bırakman gerekenler', lord: 'Güney Düğüm dönemi kısa bir azalma, arınma ve kapanış geçişidir: sadeleşme, vedalaşma ve yük atma.' },
    Chiron: {
      core: 'Kiron, Satürn ile Uranüs arasında dolanan küçük bir gök cismidir (1977’de keşfedildi). Modern astrolojide yarayı ve o yaradan doğan şifa becerisini temsil eder: tam iyileşmeyen ama başkalarına yol göstermeyi öğreten hassas nokta.',
      target: 'en hassas noktan ve oradan doğan şifa becerin'
    },
    ASC: { target: 'bedenin, kimliğin ve hayata yön veren tavrın' },
    MC: { target: 'kariyerin, statün ve toplum içindeki yerin' },
    Fortune: {
      core: 'Talih Noktası, Güneş ile Ay arasındaki mesafenin Yükselen’den ölçülmesiyle bulunur: beden, sağlık, maddi koşullar ve başına gelenler; seçmediğin ama yaşadığın akış.',
      target: 'bedenin, maddi koşulların ve talihin akışı'
    },
    Spirit: {
      core: 'Ruh Noktası aynı mesafenin ters yönden ölçülmesidir: irade, zihin, mesleki yönelim ve eylem; ne yapmayı seçtiğin.',
      target: 'iraden, mesleki yönelimin ve bilinçli seçimlerin'
    }
  };

  // ------------------------------------------------------------------ burçlar
  const SIGN = [
    { light: 'atılgan, hızlı ve öncü', shadow: 'sabırsız ve aceleci', zr: 'başlatma, cesaret ve rekabet; kendini ortaya koyma' },
    { light: 'sabırlı, duyusal ve sağlam', shadow: 'inatçı ve değişime kapalı', zr: 'kaynak biriktirme, istikrar ve maddi güvenliği sağlamlaştırma' },
    { light: 'meraklı, çok yönlü ve iletişimsel', shadow: 'dağınık ve kararsız', zr: 'öğrenme, yazışma, çoklu ilgiler ve bağlantı ağları' },
    { light: 'koruyucu, duygusal ve besleyici', shadow: 'alıngan ve kabuğuna çekilen', zr: 'aile, ev, kökler ve duygusal güvenlik; bir topluluk içinde yer edinme' },
    { light: 'cömert, yaratıcı ve görünür', shadow: 'gururlu ve onaya bağımlı', zr: 'görünürlük, yaratıcılık, liderlik ve tanınma' },
    { light: 'analitik, titiz ve hizmet odaklı', shadow: 'eleştirel ve endişeli', zr: 'beceri, düzen, ayrıntı işi ve hizmet; yeteneklerin inceltilmesi' },
    { light: 'dengeli, ilişkisel ve estetik', shadow: 'kararsız ve fazla uzlaşmacı', zr: 'ortaklıklar, sözleşmeler, uzlaşma ve sosyal denge' },
    { light: 'yoğun, derin ve stratejik', shadow: 'gizli ve tavizsiz', zr: 'derinleşme, kriz ve dönüşüm, ortak kaynaklar ve güç ilişkileri' },
    { light: 'geniş görüşlü, inançlı ve maceracı', shadow: 'abartılı ve sabırsız', zr: 'yolculuk, eğitim, inanç, hukuk ve ufuk genişletme' },
    { light: 'yapı kuran, hırslı ve sabırlı', shadow: 'mesafeli ve kontrolcü', zr: 'kurumsal emek, sorumluluk, uzun vadeli hedefler ve otoriteyle ilişki' },
    { light: 'bağımsız, ilkeli ve topluluk odaklı', shadow: 'mesafeli ve inatçı', zr: 'gruplar, ağlar, ilkeler, yenilik ve kolektif projeler' },
    { light: 'sezgisel, şefkatli ve sınırsız', shadow: 'dağınık ve kaçışa yatkın', zr: 'sezgi, inziva, şefkat, ruhsal arayış ve belirsizlikle barışma' }
  ];

  // ------------------------------------------------------------------ evler
  const HOUSE = [null,
    { short: 'beden ve kimlik', topic: 'beden, kimlik ve yön',
      long: '1. ev bedenin, mizacın ve hayata başlama biçimindir: insanlar seni nasıl görür, sen kendini nasıl ortaya koyarsın.',
      year: '1. ev yılı yeni bir on iki yıllık döngünün başlangıcıdır. Odak sensin: beden, görünüş, kimlik ve hayatına vereceğin yön. Bu yıl atılan adımlar sonraki on iki yılın tonunu belirler.' },
    { short: 'para ve kaynaklar', topic: 'para, kaynaklar ve geçim',
      long: '2. ev kaynaklarındır: gelir, birikim, sahip olduğun şeyler ve bunları nasıl kazandığın; psikolojik düzeyde öz değer duygusu.',
      year: '2. ev yılı para, gelir, birikim ve öz değer konularını öne çıkarır. Neye sahip olduğun ve neye değer verdiğin sorgulanır; kazanç yolları ve harcamalar belirleyici olur.' },
    { short: 'yakın çevre ve iletişim', topic: 'kardeşler, yakın çevre ve iletişim',
      long: '3. ev yakın çevrendir: kardeşler, komşular, kısa yolculuklar, yazışma ve gündelik öğrenme; gelenekte gündelik inanç ve ritüellerin de yeri.',
      year: '3. ev yılı iletişim, yazı, kısa yollar, kardeşler ve yakın çevreyle yoğunlaşır. Kurslar, belgeler ve yazışmalar gündeme gelir; zihin her zamankinden hareketlidir.' },
    { short: 'ev ve aile', topic: 'ev, aile ve kökler',
      long: '4. ev temelindir: ev, aile, baba (gelenekte), mülk ve kökler; ayrıca işlerin nasıl sonlandığı. Psikolojik düzeyde iç güvenliğin ve özel alanın.',
      year: '4. ev yılı ev, aile, taşınma, mülk ve kökler etrafında döner. Dışarıdan çok içeriye bakılan, temelin sağlamlaştırıldığı ya da sarsıldığı bir yıldır.' },
    { short: 'aşk, çocuklar ve keyif', topic: 'aşk, çocuklar, keyif ve yaratıcılık',
      long: '5. ev keyfin ve yaratıcılığındır: aşk ilişkileri, çocuklar, oyun, sanat ve kendini ifade etme; gelenekte iyi talihin evi.',
      year: '5. ev yılı keyif, aşk, yaratıcılık ve çocuklarla ilgilidir. Oyuna, sanata ve kalbine alan açman istenir; risk alma ve kendini ifade etme isteği artar.' },
    { short: 'iş yükü ve sağlık', topic: 'iş yükü, sağlık ve hizmet',
      long: '6. ev gündelik yükündür: iş rutini, rahatsızlıklar, hizmet ilişkileri ve çalışanlar; gelenekte yorgunluk ve aksaklıkların yeri.',
      year: '6. ev yılı iş yükünü, rutini, sağlığı ve hizmet ilişkilerini öne çıkarır. Bedenin sinyallerine, çalışma koşullarına ve sürdürülebilir alışkanlıklara dikkat isteyen bir yıldır.' },
    { short: 'ortaklıklar', topic: 'ortaklık, evlilik ve karşı taraf',
      long: '7. ev ötekidir: evlilik, ortaklıklar, sözleşmeler, açık rakipler ve dava karşı tarafları. Psikolojik düzeyde kendinde göremediğini başkasında buluşun.',
      year: '7. ev yılı ilişkiler, ortaklıklar, evlilik, sözleşmeler ve karşı taraflarla geçer. Önemli kararlar başkalarıyla birlikte alınır; ilişkiler senin aynan olur.' },
    { short: 'ortak para ve kriz', topic: 'ortak para, borç, kriz ve dönüşüm',
      long: '8. ev başkalarının kaynaklarıdır: ortak para, borç, miras, vergi ve sigorta; gelenekte ölüm ve korku. Psikolojik düzeyde kriz, yakınlık ve dönüşüm.',
      year: '8. ev yılı ortak kaynaklar, borç ve alacak, vergi, miras ve krizlerle sınanır. Bırakma ve dönüşüm temaları güçlüdür; derin ve içe dönük bir yıl olabilir.' },
    { short: 'yolculuk, eğitim ve hukuk', topic: 'yolculuk, eğitim, inanç ve hukuk',
      long: '9. ev uzaktır: yabancı ülkeler, uzun yolculuklar, yüksek öğrenim, yayın, hukuk ve inanç; gelenekte anlamın ve kehanetin evi.',
      year: '9. ev yılı yolculuk, yabancı bağlantılar, yüksek öğrenim, hukuk, yayın ve inanç konularını getirir. Ufuk genişler; dünya görüşünü sınayan deneyimler yaşanır.' },
    { short: 'kariyer', topic: 'kariyer, statü ve itibar',
      long: '10. ev en görünür olduğun yerdir: kariyer, statü, itibar, otorite ve yaptığın iş; gelenekte eylemlerin ve başarıların evi.',
      year: '10. ev yılı kariyeri, statüyü, görünürlüğü ve otoriteyle ilişkiyi öne çıkarır. Emeğin kamusal sonuçları ortaya çıkar; yeni görev, terfi ya da hesap verme anları yaşanabilir.' },
    { short: 'dostlar ve destekçiler', topic: 'dostlar, destekçiler ve umutlar',
      long: '11. ev iyi ruhun evidir: dostlar, destekçiler, gruplar, umutlar ve emekten gelen kazanç.',
      year: '11. ev yılı dostlar, destekçiler, gruplar ve gelecek planlarıyla ilgilidir. Bağlantılar kapı açar; hedefler ve ait olunan topluluklar yeniden şekillenir.' },
    { short: 'kapalı alanlar ve iç dünya', topic: 'kapalı alanlar, kurumlar ve iç dünya',
      long: '12. ev görünmeyendir: inziva, hastaneler ve kurumlar, gizli düşmanlar, kayıplar ve kendini sabote etme; aynı zamanda ruhsal iç dünya.',
      year: '12. ev yılı bir döngünün kapanışıdır. Geri çekilme, dinlenme, iç hesaplaşma ve perde arkası çalışma öne çıkar; gizli meseleler ve kurumlarla ilgili konular belirginleşir.' }
  ];

  // ------------------------------------------------------------------ açılar
  const ASPECT = {
    conj: { tone: 'Kavuşum iki ilkeyi birleştirir: etki doğrudan ve yoğundur.', verb: 'birbirine kaynaşır', phrase: 'ile kavuşur' },
    sext: { tone: 'Sekstil bir fırsat açısıdır: çaba gösterirsen kapı açılır, kendiliğinden gelmez.', verb: 'birbirini destekleme fırsatı taşır', phrase: 'sekstil' },
    sq: { tone: 'Kare sürtünme ve karar baskısıdır: rahatsızlık seni eyleme zorlar, ertelenen bir konu çözülmek ister.', verb: 'sürtünme içindedir; biri diğerini harekete zorlar', phrase: 'kare' },
    tri: { tone: 'Üçgen akış ve destektir: işler kolaylaşır, ama kolaylık fark edilmeden geçip gidebilir.', verb: 'uyum içinde akar', phrase: 'üçgen' },
    opp: { tone: 'Karşıt açı bir karşılaşmadır: konu çoğu zaman bir başkası ya da karşı taraf üzerinden yaşanır, denge kurman istenir.', verb: 'karşı karşıyadır; denge ister', phrase: 'karşıt' }    ,
    qx: { tone: 'Kuinkunks iki alanın birbirini doğrudan anlamadığı bir uyum açısıdır: ortak bir dil yoktur, ince ayar ve esneklik gerekir; küçük uyarlamalar büyük fark yaratır.', verb: 'birbirine yabancıdır; ince ayar ister', phrase: 'kuinkunks' }
  };
  // "X natal Y’ye kare açı yapar" / "X natal Y ile kavuşur"
  const aspSentence = (x, y, asp) => asp === 'conj' ? `${x}, natal ${NAME[y]} ile kavuşur` : `${x}, natal ${DAT[y]} ${ASPECT[asp].phrase} açı yapar`;
  const kindOf = asp => asp === 'conj' ? 'conj' : asp === 'qx' ? 'adj' : (asp === 'sq' || asp === 'opp') ? 'hard' : 'soft';

  // transit gezegeninin açı türüne göre tonu
  const TONE = {
    Pluto: {
      conj: 'Plüton kavuşumu bir dönüşüm eşiğidir: eski biçim çözülür, yerine daha derin ve dürüst bir biçim gelir. Kontrol etmeye çalıştıkça baskı artar.',
      hard: 'Plüton’un sert açısı güç mücadelesi ve zorunlu değişim getirir: bastırılan şey yüzeye çıkar, ödün vermeden yüzleşmek gerekir.',
      soft: 'Plüton’un akışlı açısı derin bir güçlenme fırsatıdır: kaynaklarını yoğunlaştırıp kalıcı bir dönüşümü sakin biçimde yapabilirsin.'
    },
    Neptune: {
      conj: 'Neptün kavuşumu alanı inceltir ve bulanıklaştırır: ilham, şefkat ve sezgi artar, sınırlar ve netlik azalır.',
      hard: 'Neptün’ün sert açısı kafa karışıklığı, yanılsama ya da hayal kırıklığı riski taşır: belgeleri ve vaatleri iki kez kontrol et, idealize ettiğin şeyi gerçekçi tart.',
      soft: 'Neptün’ün akışlı açısı sezgiyi ve ilhamı destekler: sanat, ruhsal pratik ve şefkat bu dönemde kolay akar.'
    },
    Uranus: {
      conj: 'Uranüs kavuşumu ani bir uyanış ve kopuş getirir: beklenmedik bir değişim seni daha özgür bir biçime zorlar.',
      hard: 'Uranüs’ün sert açısı sarsıntı ve ani değişim getirir: plansız gelişmeler, kopuşlar ve özgürlük isteği; esnek kalan kazanır.',
      soft: 'Uranüs’ün akışlı açısı yenilik ve özgürleşme için uygun bir rüzgârdır: değişimi zorlanmadan başlatabilirsin.'
    },
    Saturn: {
      conj: 'Satürn kavuşumu bir sınav ve yeniden yapılanma dönemidir: yük ağırlaşır, ama sabırla kurulan şey kalıcı olur.',
      hard: 'Satürn’ün sert açısı baskı, gecikme ve sorumluluk getirir: neyin taşınamaz olduğu ortaya çıkar; ya yapı kurulur ya yük bırakılır.',
      soft: 'Satürn’ün akışlı açısı istikrar ve olgunluk getirir: disiplinli emeğin karşılığını almak ve sağlam adımlar atmak için iyi bir dönem.'
    },
    Jupiter: {
      conj: 'Jüpiter kavuşumu genişleme ve fırsat getirir: bu alan büyür, destek ve iyimserlik artar; ölçüyü kaçırma riski de.',
      hard: 'Jüpiter’in sert açısı büyüme isteğini aşırılığa itebilir: fırsat vardır ama abartı, fazla vaat ya da savruklukla birlikte gelir.',
      soft: 'Jüpiter’in akışlı açısı şans ve destek getirir: kapılar daha kolay açılır, yardım eli uzanır.'
    },
    Chiron: {
      conj: 'Kiron kavuşumu eski bir yarayı görünür kılar: hassasiyet artar, ama bu farkındalık kalıcı bir iyileşmenin ve başkalarına yol göstermenin de kapısıdır.',
      hard: 'Kiron’un sert açısı hassas bir noktaya basar: kırgınlık ya da yetersizlik duygusu yüzeye çıkabilir; üzerine yumuşak ama dürüst gitmek iyileştirir.',
      soft: 'Kiron’un akışlı açısı şifa ve öğretme becerisini destekler.'
    },
    NorthNode: {
      conj: 'Bu nokta kader gündemine girer: konu büyür ve öne çıkar, bu dönemdeki karşılaşmalar anlam taşır.',
      hard: 'Bu nokta bırakma gündemine girer: sadeleşme, yük atma ve eski bir kalıbın tamamlanması.',
      soft: ''
    },
    Sun: { conj: 'Güneş kavuşumu bu noktayı birkaç gün aydınlatır: görünürlük ve farkındalık artar.', hard: 'Güneş’in sert açısı birkaç günlük bir gerilim ve dikkat çağrısıdır.', soft: 'Güneş’in akışlı açısı birkaç gün destekleyici bir canlılık verir.' },
    Moon: { conj: 'Ay birkaç saatlik bir duygusal vurgu getirir.', hard: 'Ay’ın sert açısı kısa süreli bir duygusal dalgalanmadır.', soft: 'Ay’ın akışlı açısı kısa süreli bir rahatlık getirir.' },
    Mercury: { conj: 'Merkür kavuşumu bu konuyu konuşmaya, yazışmaya ve plana taşır.', hard: 'Merkür’ün sert açısı yanlış anlama ve aceleci kararlar için birkaç günlük bir uyarıdır.', soft: 'Merkür’ün akışlı açısı iletişim ve anlaşma için kolaylık getirir.' },
    Venus: { conj: 'Venüs kavuşumu bu alana uyum, çekim ve keyif getirir.', hard: 'Venüs’ün sert açısı ilişkilerde ve harcamalarda küçük sürtüşmeler getirebilir.', soft: 'Venüs’ün akışlı açısı ilişkiler ve keyif için birkaç günlük bir kolaylıktır.' },
    Mars: {
      conj: 'Mars kavuşumu enerjiyi bu alana yığar: hız, cesaret ve girişim getirir; acele ve sürtüşme riski de.',
      hard: 'Mars’ın sert açısı gerginlik ve sürtüşme getirir: öfke kolay alevlenir, enerjiyi bilinçli bir hedefe yönlendirmek gerekir.',
      soft: 'Mars’ın akışlı açısı harekete geçmek için uygun bir enerji verir: girişimler daha kolay ilerler.'
    }
  };

  // en önemli transit çiftleri için özel çekirdek metinler
  const PAIR = {
    Pluto: {
      Sun: 'Kimlik ve irade derinden yeniden biçimlenir: güçle, otoriteyle ve kendi gücünle ilişkin sınanır; eski bir benlik tanımı bırakılır.',
      Moon: 'Duygusal hayat ve aidiyet köklü bir dönüşümden geçer: ev, aile ya da yakın bağlarda yoğun duygular ve bastırılmış ihtiyaçların yüzeye çıkışı.',
      Mercury: 'Düşünme biçimi ve söz derinleşir: araştırma, sırlar ve ikna gücü; takıntılı düşünceler ya da bilgi üzerinden güç mücadeleleri.',
      Venus: 'İlişkiler ve değerler yoğunlaşır: tutkulu bağlar, kıskançlık ya da kontrol temaları; neyi gerçekten değerli bulduğun dönüşür.',
      Mars: 'Eylem gücü yoğunlaşır: büyük bir hedefe kilitlenme ve güç mücadeleleri; öfkenin bilinçli yönetimi kritik hâle gelir.',
      ASC: 'Beden ve kimlik bir dönüşüm sürecine girer: görünüşün, tavrın ve hayattaki yönün köklü biçimde değişebilir.',
      MC: 'Kariyer ve statüde köklü bir dönüşüm: güç yapılarıyla karşılaşma, otorite değişimleri, mesleki yönün yeniden tanımlanması.',
      Jupiter: "İnançlar, büyüme alanı ve seni koruyan yapılar derinden sınanır: neye güvendiğin ve neyi büyütmek istediğin yeniden tartılır; aşırılık bırakılıp sahici olana dönülür.",
      Saturn: "Sorumluluklar, sınırlar ve uzun vadeli yapılar köklü bir yeniden kuruluştan geçer: dayanmayan çöker, dayanıklı olan daha sağlam biçimde yeniden inşa edilir.",
      Uranus: "Özgürlük ve değişim ihtiyacı yoğun bir dönüşüm yaşar: uzun süredir bastırılan bir kopuş ya da sıçrama olgunlaşır; değişimin yönü bilinçle seçilirse yıkıcı olmaktan çıkar.",
      Neptune: "İdealler, hayal gücü ve sezgi derin bir arınmaya girer: yanılsamalar çözülür, ruhsal arayış daha sahici ve daha sade bir yere oturur.",
      Pluto: "Güç ilişkilerin ve dönüşüm kapasiten kendi eksenine döner: hayatın en derin yeniden yapılanma dönemlerinden biridir; kontrol bırakıldıkça süreç kolaylaşır.",
      NorthNode: "Büyüme yönün ve bırakman gerekenler yoğun biçimde gündeme gelir: kaderi andıran karşılaşmalar ve köklü kararlar yolu netleştirir.",
      Fortune: "Beden ve yaşam koşullarında köklü bir yeniden düzenlenme: maddi ve fiziksel zeminin dönüşür, neyin sana gerçekten iyi geldiği ortaya çıkar.",
      Spirit: "İrade ve mesleki yön derinden yeniden tanımlanır: hangi işe ve hangi amaca gerçekten kendini verdiğin sorgulanır."
    },
    Neptune: {
      Sun: 'Kimlik duygusu incelir: yön kaybı ya da ilham dolu bir arayış; ideal bir benlik ile gerçek arasında gidip gelme.',
      Moon: 'Duygusal hassasiyet ve sezgi artar: evde ya da ailede belirsizlik, şefkat ve fedakârlık temaları; sınır koymak zorlaşır.',
      Mercury: 'Zihin sezgisel ve dağınık olur: yaratıcı yazı için güçlü, belge ve sözleşmeler için dikkat isteyen bir dönem.',
      Venus: 'Aşk ve değerler idealize edilir: romantik ilham ve ruhsal bağlar; hayal kırıklığı ve yanlış yere yatırım riski.',
      Mars: 'Eylem enerjisi dağılır ya da yön değiştirir: motivasyon kaybı ve belirsiz hedefler; şefkatli eylem ve sanat için iyi.',
      ASC: 'Kişisel sınırlar ve beden hassaslaşır: başkalarının seni farklı algılaması, yorgunluk ya da ilham; kimlik bulanıklaşır.',
      MC: 'Kariyer yönü belirsizleşir ya da idealize edilir: yaratıcı, ruhsal ya da hizmet odaklı yönelim; kurumsal belirsizlik ve dedikodu riski.',
      Jupiter: "İnançlar ve umutlar bulanıklaşır ya da ruhsal bir derinlik kazanır: büyük vaatlere ve idealizme karşı dikkatli olmak, ama ilhama da açık kalmak gerekir.",
      Saturn: "Sorumluluklar ve sınırlar çözülme eğilimi gösterir: eski yapılar belirsizleşir, neyin gerçekten sana ait olduğunu yeniden sezmen gerekir; sınırları bilinçle korumak önemlidir.",
      Uranus: "Özgürlük ve değişim ihtiyacı sezgisel bir hâl alır: yön belirsiz ama ilham doludur; kopuşlar hayalle karışabilir, kararları somut verilere dayandırmak iyi olur.",
      Neptune: "İdealler ve sezgi kendi eksenine döner: hayallerin ve ruhsal arayışın yeniden gözden geçirildiği, nesiller arası bir dönüm noktasıdır.",
      Pluto: "Güç ve dönüşüm temaları ruhsal bir derinlik kazanır: kontrol bırakılıp teslimiyet öğrenilirken çözülmeler yoğun ve sessiz yaşanır.",
      NorthNode: "Büyüme yönün sisli ama ilham vericidir: yolun nereye gittiğini mantıktan çok sezgiyle hissedersin; gerçek ile hayali ayırmak için sakin kalmak gerekir.",
      Fortune: "Beden ve yaşam koşullarında belirsizlik ve hassasiyet artar: sağlık, enerji ve maddi düzen dikkatle izlenmeli, aşırı fedakârlıktan kaçınılmalıdır.",
      Spirit: "İrade ve mesleki yön bulanıklaşır ya da ilham kazanır: ne istediğini net söylemek zorlaşır, ama yaratıcı ve hizmet odaklı bir arayış açılabilir."
    },
    Uranus: {
      Sun: 'Kimlik ani biçimde özgürleşmek ister: beklenmedik değişimler, otoriteyle kopuş ya da yeni bir yön.',
      Moon: 'Duygusal hayatta ve evde ani değişim: taşınma, aile düzeninde sarsıntı, duygusal özgürlük ihtiyacı.',
      Mercury: 'Zihin hızlanır ve yenilenir: yeni fikirler, teknoloji, ani haberler ve düşünce kalıplarının kırılması.',
      Venus: 'İlişkilerde ani gelişmeler: beklenmedik çekim, ayrılık ya da ilişkide özgürlük talebi; değerlerin yenilenmesi.',
      Mars: 'Ani eylem ve sabırsızlık: beklenmedik girişimler ve cesur değişimler; kazalara ve öfke patlamalarına dikkat.',
      ASC: 'Kimlik ve görünüşte ani değişim: yeni bir tarz, beklenmedik başlangıçlar, özgürleşme isteği.',
      MC: 'Kariyerde ani dönüşler: iş değişikliği, beklenmedik fırsatlar ya da kopuşlar; mesleki özgürlük ihtiyacı.',
      Jupiter: "İnançlar ve büyüme alanı beklenmedik fırsatlarla sarsılır: ufku açan ani gelişmeler, yeni görüşler; aşırı iddialı kararlardan kaçınmak gerekir.",
      Saturn: "Sorumluluklar ve sabit yapılar özgürlük ihtiyacıyla çatışır: eski düzen çatırdar, yeni bir yapı için esneklik gerekir; sabırla kurulan değişim kalıcı olur.",
      Uranus: "Özgürlük ve değişim ihtiyacı kendi eksenine döner: hayatın ortasındaki büyük sorgulama dönemi; neyi hâlâ yaşamak istediğine dair köklü bir yeniden doğuş.",
      Neptune: "İdealler ve sezgi beklenmedik biçimde uyanır: ani ilhamlar ve yanılsamalar birlikte gelir; sezgiyi sağlam bir pratik adımla taşımak gerekir.",
      Pluto: "Güç ve dönüşüm temaları ani gelişmelerle hızlanır: bastırılmış bir şey beklenmedik biçimde yüzeye çıkar, kopuş ve yenilenme iç içedir.",
      NorthNode: "Büyüme yönün sürprizlerle belirginleşir: beklenmedik karşılaşmalar ve kopuşlar seni yeni bir yola iter.",
      Fortune: "Beden ve yaşam koşullarında ani değişimler: rutin bozulur, yaşam tarzında ya da maddi zeminde beklenmedik bir yenilenme gündeme gelir.",
      Spirit: "İrade ve mesleki yön beklenmedik bir şekilde değişebilir: ani bir iş ya da amaç değişikliği, yeni bir meslek fikri belirir."
    },
    Saturn: {
      Sun: 'Kimlik ve iradede bir olgunlaşma sınavı: yorgunluk, sorumluluk ve otoriteyle hesaplaşma; gerçekçi hedefler ve kalıcı başarı için yapı kurma.',
      Moon: 'Duygusal ağırlık ve yalnızlık hissi: ev ve ailede sorumluluk, bedenin dinlenme ihtiyacı; duygusal olgunlaşma.',
      Mercury: 'Zihinsel yük ve ciddiyet: sınavlar, belgeler ve sözleşmeler; yavaş ama sağlam düşünme, eleştiriyle başa çıkma.',
      Venus: 'İlişkilerde ciddiyet ve sınav: bağlılık ya da ayrılık kararları, mesafe; değer ve para konularında gerçekçilik.',
      Mars: 'Eylem engelle karşılaşır: hayal kırıklığı, sabırsızlık ve bastırılmış öfke; disiplinli, uzun soluklu çaba.',
      ASC: 'Beden ve kimlik ağırlaşır: yorgunluk, sorumluluk ve ciddi kararlar; kişisel sınırların ve hayat yönünün yeniden yapılanması.',
      MC: 'Kariyerde hesap verme dönemi: emeğin karşılığı ya da eksikliği görünür olur; otoriteyle ilişki, sorumluluk ve yapısal değişiklikler.',
      Saturn: 'Satürn döngüsünün dönüm noktası: hayatın yapısı, sorumluluklar ve olgunluk düzeyi gözden geçirilir; son yedi yılın emeği sınanır.',
      Uranus: "Özgürlük ve değişim ihtiyacı sorumlulukla yüzleşir: yenilik için somut bir düzen kurma sınavı; aceleyle kopmak yerine planlı bir değişim sağlam sonuç verir.",
      Neptune: "İdealler ve hayal gücü gerçekle sınanır: hayallerin somutlaşması ya da çözülmesi gündemdedir; neyin gerçekten inşa edilebilir olduğu görünür.",
      Pluto: "Güç ilişkilerin ve dönüşüm kapasiten ağır bir sınavdan geçer: kontrol ve sorumluluk meseleleri yoğunlaşır, dayanıklılık kazandıran sabırlı bir yeniden yapılanma.",
      NorthNode: "Büyüme yönün sorumluluk gerektirir: yolun kararlılık ve emek istediği, ertelenen bir görevin yüzleştirildiği bir dönem.",
      Fortune: "Beden ve yaşam koşulları ciddiyet ister: düzen, enerji yönetimi ve maddi sınırlar gündeme gelir; sabırla kurulan rutinler karşılığını verir.",
      Spirit: "İrade ve mesleki yön sınanır: emek ve disiplin gerektiren bir sorumluluk, kariyerde gerçekçi bir yeniden değerlendirme.",
      Jupiter: "İnançlar ve büyüme alanı gerçeklikle sınanır: umutların emekle desteklenmesi gerekir; sabırla kurulan büyüme kalıcı olur."
    },
    Jupiter: {
      Sun: 'Kimlik ve iradede genişleme: tanınma, güven artışı ve fırsatlar; görünürlük artar.',
      Moon: 'Duygusal ferahlama ve destek: ev, aile ve bedende iyileşme; cömertlik ve koruma.',
      Mercury: 'Zihinsel genişleme: öğrenme, yayın, yolculuk, iyi haberler ve olumlu sözleşmeler.',
      Venus: 'İlişkilerde ve keyifte bolluk: yeni bağlar, uzlaşma, kazanç ve sanatsal fırsatlar.',
      Mars: 'Eylemde güven ve atılım: girişimler desteklenir, cesur adımlar karşılık bulur.',
      ASC: 'Kişisel genişleme ve iyimserlik: yeni başlangıçlar, destekçiler, beden ve kimlikte ferahlık.',
      MC: 'Kariyerde büyüme ve tanınma: yeni görev, terfi, mesleki destek ve itibar artışı.',
      Jupiter: 'Jüpiter döngüsünün dönüm noktası: büyüme, inanç ve fırsat anlayışın yeni bir evreye geçer.',
      Saturn: "Sorumluluklar ve uzun vadeli yapılar için destek ve fırsat gelir: emeğin görünür olur, kalıcı bir adım için uygun bir dönem.",
      Uranus: "Özgürlük ve değişim ihtiyacı büyüyerek yeni fırsatlar açar: beklenmedik, ufuk açıcı gelişmeler; fazla heyecanla verilen kararlara dikkat.",
      Neptune: "İdealler ve sezgi genişler: ruhsal ve yaratıcı bir ilham dönemi; hayalleri somut bir adıma bağlamak ve abartıdan kaçınmak iyi olur.",
      Pluto: "Güç ve dönüşüm kapasitesi destek bulur: derin bir değişimi cesaretle başlatmak için uygun bir pencere; hırs ve aşırılık dengelenmelidir.",
      NorthNode: "Büyüme yönün destek görür: anlamlı karşılaşmalar ve fırsatlar yolu aydınlatır, doğru kapıları açar.",
      Fortune: "Beden ve yaşam koşullarında iyileşme ve genişleme: kaynaklar artar, hayat daha konforlu ve esnek hâle gelir; aşırıya kaçmamak gerekir.",
      Spirit: "İrade ve mesleki yön büyür: yeni bir amaç ya da iş fırsatı belirir, emeğinin karşılığını almak için uygun bir dönem."
    },
    Chiron: {
      Sun: "Kimlik ve özdeğer duygusundaki hassas bir nokta öne çıkar: kendini gösterme konusundaki eski bir yara görünür olur ve şefkatle ele alınırsa iyileşir.",
      Moon: "Duygusal güvenlik ve aidiyet yaraları gündeme gelir: çocukluktan gelen bir hassasiyet tetiklenir; kendine bakım ve nazik bir yaklaşım iyileştiricidir.",
      Mercury: "Düşünme ve söz konusundaki hassas noktalar açılır: kendini ifade etme, anlaşılmama ya da eleştirilme yaraları; açık ve yumuşak konuşmak şifa verir.",
      Venus: "Sevgi, değer ve ilişkilerdeki hassasiyetler gündeme gelir: sevilmeye değer olma duygusu sınanır; kendine duyulan şefkat ilişkileri de iyileştirir.",
      Mars: "Eylem ve öfke konusundaki yaralar görünür olur: kendini ortaya koyma, sınır çizme ve sinirle başa çıkma biçimi gözden geçirilir.",
      Jupiter: "İnanç ve umut konusundaki hassasiyetler öne çıkar: neye inandığın ve neyi hak ettiğin sorgulanır; yeniden güven kurmak iyileştiricidir.",
      Saturn: "Sorumluluk, yetersizlik ve otorite yaraları gündeme gelir: kendini yeterli görme konusunda eski bir kalıp yüzleşilir ve olgunlaşır.",
      Uranus: "Aykırılık, dışlanma ve özgürlük yaraları açılır: farklı olmanın bedeli ve armağanı birlikte görünür.",
      Neptune: "Hayal ve sezgi konusundaki hassas noktalar yüzeye çıkar: hayal kırıklıkları ve fedakârlık kalıpları fark edilir, şefkatle ele alınır.",
      Pluto: "Güç, kontrol ve dönüşüm yaraları derinden dokunulur: yoğun ama iyileştirici bir yüzleşme; bastırılmış olan nazikçe açığa çıkar.",
      NorthNode: "Büyüme yönün bir yarayla ilişkilidir: yolunu açan şey, uzun süredir kaçınılan bir hassasiyetin farkına varmaktır.",
      Fortune: "Beden ve yaşam koşulları konusunda hassas bir nokta öne çıkar: sağlığa, enerjiye ve maddi güvenliğe nazik bir dikkat gerekir.",
      Spirit: "İrade ve mesleki yön konusundaki yaralar görünür olur: kendini kanıtlama ve amaç duygusu üzerine bir yeniden değerlendirme.",
      ASC: "Beden ve kimlik hassasiyetleri öne çıkar: kendini nasıl gösterdiğin ve dünyaya nasıl göründüğün konusunda eski bir yara fark edilir, nazikçe ele alınır.",
      MC: "Kariyer, statü ve toplum içindeki yer konusunda hassasiyetler gündeme gelir: tanınma ve kendini kanıtlama yaraları görünür olur."
    }
  };

  const HOUSE_TRANSIT = {
    Jupiter: 'Jüpiter yaklaşık bir yıl boyunca {n}. evinden geçer: {t} alanında genişleme, destek ve fırsat dönemi.',
    Saturn: 'Satürn yaklaşık iki buçuk yıl {n}. evinde kalır: {t} alanında sorumluluk, sınır ve sabırla yapı kurma dönemi.',
    Uranus: 'Uranüs yıllarca {n}. evinde kalır: {t} alanında beklenmedik değişimler ve özgürleşme.',
    Neptune: 'Neptün uzun süre {n}. evinde kalır: {t} alanı incelir; ilham ve şefkat de, belirsizlik ve hayal kırıklığı da buradan gelir.',
    Pluto: 'Plüton uzun süre {n}. evinde kalır: {t} alanında köklü dönüşüm, güç ve kontrol temaları.',
    NorthNode: 'Kuzey Düğüm yaklaşık bir buçuk yıl {n}. evinde ilerler: {t} alanı büyüme gündemine girer; karşı evdeki Güney Düğüm bırakmayı öğretir.'
  };
  const PASS = {
    first: 'Bu ilk geçiş: konu gündeme girer, ilk işaretler görünür.',
    middle: 'Bu, geri harekette gelen ara geçiş: konu yeniden ele alınır, ilk geçişte açılanı içselleştirme zamanı.',
    last: 'Bu son geçiş: süreç tamamlanır, kalıcı sonuç ortaya çıkar.',
    single: 'Tek geçiş: etki daha kısa ve doğrudandır.',
    near: 'Tam kesinleşmeden geri döner: konu yoklanır ama tamamen açılmaz.'
  };

  // ------------------------------------------------------------------ zaman lordu metinleri
  const ZR = {
    lot: {
      Spirit: 'Ruh salınımı kariyerin, eylemin ve bilinçli seçimlerin anlatısıdır.',
      Fortune: 'Talih salınımı bedenin, koşulların ve başına gelenlerin anlatısıdır.'
    },
    level: { 1: 'on yıllar süren ana bölüm', 2: 'aylardan yıllara uzanan alt bölüm', 3: 'haftalar süren kısa evre', 4: 'birkaç günlük vurgu' },
    angular: {
      10: 'Talih’ten 10. burç: zirve dönemi. Eylemler görünür olur; kariyer ve itibar açısından en belirleyici anlar çoğunlukla buraya düşer, yük de en ağır burada olabilir.',
      1: 'Talih’in kendi burcu: güçlü bir başlangıç ve görünürlük dönemi; beden ve kimlik öne çıkar.',
      7: 'Talih’ten 7. burç: ilişkiler ve karşı taraflar üzerinden yaşanan bir zirve; ortaklıklar ve anlaşmalar öne çıkar.',
      4: 'Talih’ten 4. burç: içe dönük köşe. Temel, ev ve özel hayat odaklı bir güçlenme; dışa dönük atılımdan çok sağlamlaştırma.'
    },
    succedent: 'Talih’ten {n}. burç: hazırlık ve birikim dönemi; bir sonraki köşeye doğru inşa edilen şeyler.',
    cadent: 'Talih’ten {n}. burç: geri planda, geçiş niteliğinde bir dönem; dışa dönük büyük adımlardan çok iç hazırlık ve yeniden düzenleme.',
    lb: 'Bağın çözülmesi: alt dönemler karşı burca sıçrar. Gelenekte bu an yön değişiminin, beklenmedik bir kopuşun ya da anlatıda yeni bir sayfanın tipik işaretidir.'
  };
  const FIRDAR = {
    Sun: 'Güneş dönemi görünürlük, otorite ve kimlik inşası dönemidir; yöneticiler, baba ve itibar meseleleri öne çıkar.',
    Moon: 'Ay dönemi beden, ev, aile ve duygusal ihtiyaçlar dönemidir; hayatın ritmi ve yakın çevre belirleyicidir.',
    Mercury: 'Merkür dönemi eğitim, ticaret, yazı ve beceri dönemidir; zihinsel üretkenlik ve iletişim öne çıkar.',
    Venus: 'Venüs dönemi ilişkiler, evlilik, sanat ve keyif dönemidir; bağlar ve uzlaşma belirleyici olur.',
    Mars: 'Mars dönemi mücadele, rekabet ve cesaret dönemidir; enerji yüksektir, sürtüşme de.',
    Jupiter: 'Jüpiter dönemi büyüme, eğitim, inanç ve destek dönemidir; hamiler ve kurumlar yardımcı olur.',
    Saturn: 'Satürn dönemi sorumluluk, yapı ve olgunlaşma dönemidir; zorluklar karakteri sağlamlaştırır.',
    NorthNode: P.NorthNode.lord, SouthNode: P.SouthNode.lord
  };
  const PHASE = {
    'Yeni Ay': 'İlerletilmiş Yeni Ay yaklaşık otuz yıllık döngünün başlangıcıdır: yeni bir hayat evresinin tohumu atılır. Dışarıdan sakin görünebilir, ama iç yön değişir.',
    'İlk Dördün': 'İlerletilmiş İlk Dördün yeni döngünün eylem krizidir: kurulan şeyin sınandığı, kararlılık isteyen bir eşik.',
    'Dolunay': 'İlerletilmiş Dolunay döngünün doruğudur: on beş yıldır büyüyen şeyler görünür olur, ilişkiler ve sonuçlar netleşir.',
    'Son Dördün': 'İlerletilmiş Son Dördün döngünün değerlendirme evresidir: işe yaramayanı bırakma ve deneyimden anlam süzme zamanı.',
    'Hilal': 'İlerletilmiş Hilal yeni döngünün filizlenme evresidir: başlangıcın ilk tereddütleri yaşanır, eski alışkanlıkların çekimiyle yeni yön arasında gidip gelinir. Küçük ama kararlı adımlar bu dönemde kalıcı olur.',
    'Şişkin Ay': 'İlerletilmiş Şişkin Ay döngünün olgunlaşma evresidir: doruğa yaklaşırken ayrıntıya, emeğe ve inceltmeye dönülür. Neyi ortaya koyacağın ve neyi hâlâ eksik bulduğun netleşir.',
    'Yayılan Ay': 'İlerletilmiş Yayılan Ay döngünün paylaşma evresidir: doruktan sonra öğrendiklerini başkalarına aktarma, anlatma ve yayma isteği öne çıkar. Edindiğin deneyim, çevrene karşılık bulur.',
    'Balsamik Ay': 'İlerletilmiş Balsamik Ay döngünün kapanış evresidir: arınma, bırakma ve sadeleşme zamanı. Bir sonraki başlangıç için yer açılır; sessizlik ve iç hazırlık bu dönemin işidir.'
  };
  const PROG_NAME = { Sun: 'İlerletilmiş Güneş', Moon: 'İlerletilmiş Ay', Mercury: 'İlerletilmiş Merkür', Venus: 'İlerletilmiş Venüs', Mars: 'İlerletilmiş Mars', ASC: 'İlerletilmiş Yükselen', MC: 'İlerletilmiş MC' };
  const STATION = {
    R: 'Geri istasyon: gezegen durup geri dönerken etkisi yoğunlaşır; ilgili konular gözden geçirme ve içe dönüş evresine girer.',
    D: 'İleri istasyon: gezegen durup yeniden ilerlerken etkisi yoğunlaşır; bekleyen konular harekete geçer.',
    MercuryR: 'Merkür geri hareketi yaklaşık üç hafta sürer: belgeler, yolculuklar, cihazlar ve iletişimde gözden geçirme dönemi; yeni imzalardan çok eksikleri tamamlamaya uygun.',
    VenusR: 'Venüs geri hareketi yaklaşık altı hafta sürer: ilişkiler ve değerler gözden geçirilir, geçmişten insanlar geri dönebilir.',
    MarsR: 'Mars geri hareketi yaklaşık on hafta sürer: enerji içe döner, ertelenen mücadeleler yeniden ele alınır; aceleci girişimler takılabilir.'
  };

  // ------------------------------------------------------------------ natal bağlam yardımcıları
  const SECT = {
    night: {
      Moon: 'Gece haritasında sekt ışığı Ay’dır: hayatın yönünü en çok o belirler.',
      Venus: 'Sekt içindeki benefiktir: iyiliği en kolay ve en güvenilir biçimde getiren gezegen.',
      Mars: 'Sekt içindeki malefiktir: zorluk getirir, ama yönetilebilir ve yapıcı biçimde.',
      Jupiter: 'Sekt dışındaki benefiktir: iyilik getirir, ama daha koşullu ve dalgalı.',
      Saturn: 'Sekt dışındaki malefiktir: haritadaki en zorlayıcı etki; sınırları ve yükleri daha sert hissettirebilir.',
      Sun: 'Gece haritasında Güneş ikinci plandadır: kimlik meseleleri Ay’ın gündelik ritmi üzerinden yaşanır.'
    },
    day: {
      Sun: 'Gündüz haritasında sekt ışığı Güneş’tir: hayatın yönünü en çok o belirler.',
      Jupiter: 'Sekt içindeki benefiktir: iyiliği en kolay ve en güvenilir biçimde getiren gezegen.',
      Saturn: 'Sekt içindeki malefiktir: zorluk getirir, ama yönetilebilir ve yapıcı biçimde.',
      Venus: 'Sekt dışındaki benefiktir: iyilik getirir, ama daha koşullu ve dalgalı.',
      Mars: 'Sekt dışındaki malefiktir: haritadaki en zorlayıcı etki; çatışmayı ve aceleciliği daha sert hissettirebilir.',
      Moon: 'Gündüz haritasında Ay ikinci plandadır: duygusal ihtiyaçlar Güneş’in hedefleri içinde şekillenir.'
    }
  };
  function rulesHouses(n, p) {
    const out = [];
    for (let i = 1; i <= 12; i++) if (C.RULER[C.signOf(n.houses.cusps[i])] === p) out.push(i);
    return out;
  }
  const housesTxt = hs => hs.length === 1 ? `${hs[0]}. evi` : `${joinTr(hs.map(h => h + '.'))} evleri`;
  function dignityTxt(n, p) {
    const d = n.dig[p];
    if (!d) return '';
    const pt = n.pts[p], sg = C.SIGNS[pt.sign];
    const minor = [];
    if (d.trip) minor.push('üçlük'); if (d.term) minor.push('sınır'); if (d.face) minor.push('dekan');
    const minorTxt = minor.length ? ` ${minor.length === 1 ? cap(minor[0]) : cap(joinTr(minor))} yöneticiliğinden kısmi destek alır.` : '';
    if (d.domicile) return `${NAME[p]} ${sg} burcunda kendi evinde: güçlü ve kaynaklarına sahip, işlerini kendi koşullarında yürütür.`;
    if (d.exalt) return `${NAME[p]} ${sg} burcunda yücelimde: onurlandırılmış ve desteklenen bir konumda.`;
    if (d.detriment) return `${NAME[p]} ${sg} burcunda zararında: kendi doğasına ters bir ortamda çalışır, çaba ve uyum ister.${minorTxt}`;
    if (d.fall) return `${NAME[p]} ${sg} burcunda düşüşte: değeri kolay görülmez, gücünü zorlukla kazanılan bir olgunlukla bulur.${minorTxt}`;
    if (d.peregrine) return `${NAME[p]} ${sg} burcunda peregrin, yani esas bir dignity’si yok: yolunu burcun yöneticisi ${NAME[C.RULER[pt.sign]]} üzerinden bulur.`;
    return `${NAME[p]} ${sg} burcunda büyük bir dignity taşımaz.${minorTxt}`;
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

  // ------------------------------------------------------------------ olay yorumu
  function explain(n, e) {
    const out = { text: '', note: '' };
    const notes = [];
    switch (e.tech) {
      case 'transit': {
        const k = kindOf(e.asp);
        const pair = PAIR[e.body] && PAIR[e.body][e.target];
        let lead;
        if (e.body === 'NorthNode') {
          lead = e.asp === 'conj'
            ? `Transit Kuzey Düğüm natal ${DAT[e.target]} kavuşur.`
            : `Transit Güney Düğüm natal ${DAT[e.target]} kavuşur; Kuzey Düğüm karşısındadır.`;
        } else if (pair) lead = pair;
        else lead = `${cap(P[e.target].target)} bu dönemde ${GEN[e.body]} etkisine açılır.`;
        const tone = e.body === 'NorthNode' ? TONE.NorthNode[e.asp === 'conj' ? 'conj' : 'hard'] : TONE[e.body][k];
        const pass = e.pass === 0 ? PASS.near : e.passes <= 1 ? PASS.single : e.pass === 1 ? PASS.first : e.pass === e.passes ? PASS.last : PASS.middle;
        out.text = [lead, tone, (e.fast || e.nopass) ? '' : pass].filter(Boolean).join(' ');
        notes.push(natalContext(n, e.target));
        const br = bodyRuleContext(n, e.body); if (br) notes.push(br);
        break;
      }
      case 'ingress': {
        const ws = ((e.sign - C.signOf(n.houses.asc) + 12) % 12) + 1;
        out.text = `${NAME[e.body]} ${C.SIGNS[e.sign]} burcuna ${e.retro ? 'geri hareketle döner' : 'girer'}. Senin haritanda ${C.SIGNS[e.sign]} ${ws}. ev (burç evi sistemiyle: ${HOUSE[ws].topic}); ${NAME[e.body]} bu burçta kaldıkça bu alan onun gündeminde olur.`;
        break;
      }
      case 'house': {
        const tpl = HOUSE_TRANSIT[e.body] || '{n}. eve geçiş: {t}.';
        out.text = tpl.replace('{n}', e.house).replace('{t}', HOUSE[e.house].topic) + (e.retro ? ' Geri hareketle önceki eve dönüş: konu bir süre daha önceki alanda işlenir.' : '');
        notes.push(HOUSE[e.house].long);
        break;
      }
      case 'station': {
        const spec = e.dir === 'R' && STATION[e.body + 'R'];
        const parts = [`${NAME[e.body]} ${e.dir === 'R' ? 'geri' : 'ileri'} istasyon yapar.`, spec || STATION[e.dir]];
        if (e.contacts.length) {
          const c0 = e.contacts[0];
          parts.push(`İstasyon natal ${DAT[c0.target]} değdiği için (${C.ASP[c0.asp].name.toLocaleLowerCase('tr-TR')}, ${num(c0.dev)}°) ${P[c0.target].target} bu günlerde belirgin biçimde vurgulanır.`);
          notes.push(natalContext(n, c0.target));
        }
        out.text = parts.join(' ');
        break;
      }
      case 'eclipse': {
        const h = e.house;
        const base = e.solar
          ? `Güneş tutulması bir başlangıç tohumudur: natal ${h}. evinde (${HOUSE[h].topic}) yeni bir sayfa açılır; etkisi aylara yayılır.`
          : `Ay tutulması bir doruk ve bırakma anıdır: natal ${h}. evinde (${HOUSE[h].topic}) bir konu sonuçlanır ya da duygusal olarak tamamlanır.`;
        const parts = [base];
        if (e.kind === 'penumbral') parts.push('Yarıgölge tutulma olduğu için etkisi daha hafif kabul edilir.');
        if (e.contacts.length) {
          const c0 = e.contacts[0];
          parts.push(`Natal ${DAT[c0.target]} değdiği için ${P[c0.target].target} doğrudan etkilenir.`);
          notes.push(natalContext(n, c0.target));
        }
        out.text = parts.join(' ');
        break;
      }
      case 'prog': {
        const span = e.body === 'Moon' ? 'birkaç hafta' : 'bir iki yıl';
        const meaning = P[e.body].prog ? P[e.body].prog + ' ' : '';
        out.text = `${meaning}${aspSentence(PROG_NAME[e.body], e.target, e.asp)}: ${P[e.target].target} ${span} boyunca öne çıkar. ${ASPECT[e.asp].tone}`;
        notes.push(natalContext(n, e.target));
        break;
      }
      case 'progAngle': {
        const what = e.body === 'ASC' ? 'kişisel yönün ve kendini ortaya koyma biçimin' : 'mesleki yönün ve toplumsal rolün';
        out.text = `${aspSentence(PROG_NAME[e.body], e.target, e.asp)}: ${what}, ${P[e.target].target} ile buluşur; yaklaşık bir yıl hissedilir. ${ASPECT[e.asp].tone}`;
        notes.push(natalContext(n, e.target));
        break;
      }
      case 'progIngress': {
        const ws = ((e.sign - C.signOf(n.houses.asc) + 12) % 12) + 1;
        if (e.body === 'Moon') out.text = `İlerletilmiş Ay ${C.SIGNS[e.sign]} burcuna geçer ve yaklaşık iki buçuk yıl orada kalır: duygusal ihtiyaçların ${SIGN[e.sign].light} bir tona bürünür. Bu burç senin haritanda ${ws}. ev (${HOUSE[ws].short}).`;
        else out.text = `${PROG_NAME[e.body]} ${C.SIGNS[e.sign]} burcuna geçer: ${e.body === 'ASC' ? 'kendini ortaya koyma biçimin' : 'mesleki yönün'} uzun bir süre ${SIGN[e.sign].light} bir nitelik kazanır.`;
        break;
      }
      case 'progHouse':
        out.text = `İlerletilmiş Ay natal ${e.house}. evine girer ve yaklaşık iki buçuk yıl orada kalır: ilgin ve duygusal enerjin ${HOUSE[e.house].topic} alanına akar.`;
        notes.push(HOUSE[e.house].long);
        break;
      case 'progPhase':
        out.text = PHASE[e.phase] || '';
        break;
      case 'sa': {
        const who = e.body === 'ASC' || e.body === 'MC' ? `Güneş arkıyla ilerleyen ${e.body === 'ASC' ? 'Yükselen' : 'MC'}` : `Güneş arkıyla ilerleyen ${NAME[e.body]}`;
        out.text = `${aspSentence(who, e.target, e.asp)}: ${KEY[e.body]} ile ${KEY[e.target]} buluşur. Güneş arkı yavaş ve kesin işler; tema yaklaşık bir yıl, en çok kesinleşme ayları çevresinde hissedilir. ${ASPECT[e.asp].tone}`;
        notes.push(natalContext(n, e.target));
        break;
      }
      case 'profYear': {
        out.text = `${HOUSE[e.house].year} Yılın lordu ${NAME[e.lord]}: ${P[e.lord].lord}`;
        notes.push(planetCondition(n, e.lord));
        notes.push(`Yıl boyunca ${GEN[e.lord]} transitleri ve ona gelen açılar yılın ana tetikleyicileridir.`);
        break;
      }
      case 'profMonth':
        out.text = `Aylık profeksiyon ${C.SIGNS[e.sign]} burcuna, ${e.house}. eve gelir: bu ay ${HOUSE[e.house].topic} konuları ve ay lordu ${NAME[e.lord]} öne çıkar.`;
        break;
      case 'firdar': {
        if (e.sub && e.sub !== e.major) {
          out.text = `Alt dönem lordu ${NAME[e.sub]}, ana dönemin ${NAME[e.major]} temasını kendi rengine boyar: ${KEY[e.sub]} öne çıkar. ${FIRDAR[e.sub]}`;
          const r = C.aspectOf(n.pts[e.major].lon, n.pts[e.sub].lon, 1);
          notes.push(r ? `Natal haritanda ${NAME[e.major]} ile ${NAME[e.sub]} arasında ${C.ASP[r.asp.key].name.toLocaleLowerCase('tr-TR')} var (${num(r.dev)}°): ikisi ${ASPECT[r.asp.key].verb}.` : `Natal haritanda ${NAME[e.major]} ile ${NAME[e.sub]} arasında açı yok: iki tema ayrı kanallardan işler.`);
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
    if (e.lordHit) notes.push(`O tarihte yılın lordu ${NAME[e.yearLord]}: tetikleyici doğrudan yılın lorduna dokunduğu için ağırlığı artar.`);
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
    if (natalIn.length) parts.push(`Natal ${joinTr(natalIn.map(k => NAME[k]))} bu burçta; dönem ${natalIn.length > 1 ? 'onların' : 'onun'} temalarını da taşır.`);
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
    'kendinle ilgili bir konu netleşir; beden ve enerji sinyallerine dikkat',
    'para ile ilgili bir sonuç: ödeme, kazanç ya da harcama dengesi görünür olur',
    'bir haber, sözleşme ya da konuşma sonuçlanır; yakın çevreyle açık konuşma zamanı',
    'ev ve aile meselesi doruğa çıkar; iş ile özel hayat dengesi sorgulanır',
    'bir ilişki, yaratıcı iş ya da çocuklarla ilgili bir konu görünür olur',
    'yorgunluk ya da iş yükü zirve yapar; sağlık ve düzen gözden geçirilir',
    'bir ilişki ya da ortaklıkta netleşme; karşı tarafın tavrı açığa çıkar',
    'ortak para, borç ya da duygusal yakınlıkta bir hesaplaşma',
    'bir eğitim, yolculuk ya da hukuki süreçle ilgili sonuç; inançlar sınanır',
    'kariyerde görünür bir sonuç: takdir, değerlendirme ya da hesap verme',
    'arkadaşlıklar ve hedefler sınanır; bir grup ilişkisi netleşir',
    'bastırılmış bir duygu ya da gizli bir mesele yüzeye çıkar; geri çekilme ihtiyacı'];
  function lunationText(n, e, ctx) {
    ctx = ctx || {};
    const sg = C.SIGNS[e.sign], h = e.house, h2 = e.oppHouse, ruler = C.RULER[e.sign], rh = n.pts[ruler].house;
    const parts = [];
    if (e.type === 'new') {
      parts.push(`Yeni Ay ${sg} burcunda, natal ${h}. evinde (${HOUSE[h].topic}). Yeni Ay bir tohum anıdır: önümüzdeki iki hafta, ${NEW_HOUSE[h]} için uygun bir başlangıç penceresidir.`);
      parts.push(`${sg} burcunda başlayan şeyler ${SIGN[e.sign].light} bir tonda ilerler; gölgede ${SIGN[e.sign].shadow} olabilir. Bu tohumun karşılığı yaklaşık altı ay sonra, aynı burçtaki Dolunay’da görünür olur.`);
    } else {
      parts.push(`Dolunay ${sg} burcunda, natal ${h}. evinde (${HOUSE[h].topic}); Güneş karşısında, ${h2}. evde (${HOUSE[h2].short}). Dolunay bir doruk ve görünürlük anıdır: ${FULL_HOUSE[h]}.`);
      parts.push(`Bu Dolunay iki alanı karşı karşıya getirir: ${HOUSE[h].short} ile ${HOUSE[h2].short}. Birini öbürüne feda etmeden denge kurmak gerekir. ${sg} burcunda duygular ${SIGN[e.sign].light} biçimde yüzeye çıkar; gölgede ${SIGN[e.sign].shadow} olabilir.`);
    }
    parts.push(`${sg} burcunu ${NAME[ruler]} yönetir; senin haritanda ${NAME[ruler]} ${rh}. evde (${HOUSE[rh].short}), bu yüzden gelişmeler o alan üzerinden de tetiklenebilir.`);
    if (e.eclipse) {
      const kind = ({ total: 'tam', annular: 'halkalı', partial: 'parçalı', penumbral: 'yarıgölge' })[e.eclipse];
      parts.push(e.type === 'new'
        ? `Bu Yeni Ay aynı zamanda ${kind} bir Güneş tutulması. Gelenekte tutulmalar sıradan Ay evrelerinden çok daha güçlü sayılır: başlattıkları süreç aylarca, bazen bir yıl boyunca hissedilir ve çoğu zaman kişinin kontrolü dışında gelişir. Tutulma günlerinde büyük kararları birkaç gün ertelemek geleneksel bir öneridir.`
        : `Bu Dolunay aynı zamanda ${kind} bir Ay tutulması. Gelenekte Ay tutulmaları bir şeyin bitmesi, açığa çıkması ya da bırakılmasıyla ilişkilendirilir; etkisi aylara yayılır.`);
      if (e.eclipse === 'penumbral') parts.push('Yarıgölge tutulma olduğu için etkisi daha hafif kabul edilir.');
    }
    if (ctx.yearSign === e.sign || ctx.yearLord === ruler) parts.push(`Bu Ay evresi yılın ana konusuna doğrudan değiyor (yılın lordu ${NAME[ctx.yearLord]}); ağırlığı artar.`);
    if (e.contacts.length) {
      parts.push(e.contacts.slice(0, 3).map(c => `Natal ${DAT[c.target]} ${c.asp === 'conj' ? 'kavuşur' : C.ASP[c.asp].name.toLocaleLowerCase('tr-TR') + ' açı yapar'} (${num(c.dev)}°): ${P[c.target].target} bu dönemde doğrudan etkilenir.`).join(' '));
    } else parts.push('Natal haritandaki önemli noktalara yakın değil; etkisi genel ve hafif kabul edilir.');
    parts.push(e.type === 'new'
      ? `Öneri: bu hafta ${HOUSE[h].short} alanında küçük ama somut bir adım at ve niyetini yaz.`
      : `Öneri: ${HOUSE[h].short} alanında neyin tamamlandığına bak; bırakılması gerekeni bırak.`);
    return parts.join(' ');
  }

  // ------------------------------------------------------------------ natal yorum
  function natalPlanet(n, k) {
    const pt = n.pts[k];
    const parts = [];
    parts.push(P[k].core);
    if (k === 'NorthNode') {
      const h2 = n.pts.SouthNode.house;
      parts.push(`Senin haritanda Kuzey Düğüm ${C.SIGNS[pt.sign]} burcunda, ${pt.house}. evde: büyüme yönün ${HOUSE[pt.house].topic} alanından geçer. Güney Düğüm ${C.SIGNS[n.pts.SouthNode.sign]} burcunda, ${h2}. evde: ${HOUSE[h2].topic} alanında fazla alışılmış, bırakılması gereken bir kalıp.`);
      return parts.join(' ');
    }
    parts.push(`Senin haritanda ${C.SIGNS[pt.sign]} burcunda ${SIGN[pt.sign].light} bir nitelik kazanır; gölgede ${SIGN[pt.sign].shadow} olabilir.`);
    parts.push(HOUSE[pt.house].long.replace(/^\d+\. ev /, `${pt.house}. evde; bu ev `));
    const dg = dignityTxt(n, k); if (dg) parts.push(dg);
    const st = SECT[n.isDay ? 'day' : 'night'][k]; if (st) parts.push(st);
    if (C.CLASSICAL.includes(k)) {
      const rh = rulesHouses(n, k);
      if (rh.length) parts.push(`${cap(housesTxt(rh))} yönettiği için ${joinIle(rh.map(h => HOUSE[h].short))} konularını ${pt.house}. evin alanına taşır.`);
    }
    if (pt.retro) parts.push('Doğumda geri harekette: bu ilke içe dönük, düşünülerek ve zaman içinde olgunlaşarak işler.');
    const asp = n.aspects.filter(a => (a.a === k || a.b === k) && a.dev <= 4).slice(0, 3).map(a => {
      const o = a.a === k ? a.b : a.a;
      return `${NAME[o]} ile ${C.ASP[a.asp].name.toLocaleLowerCase('tr-TR')} (${num(a.dev)}°): ${KEY[k]} ile ${KEY[o]} ${ASPECT[a.asp].verb}.`;
    });
    if (asp.length) parts.push('Öne çıkan açılar: ' + asp.join(' '));
    return parts.join(' ');
  }
  function natalSummary(n) {
    const cr = n.chartRuler, crp = n.pts[cr];
    const asc = n.pts.ASC;
    const s = [];
    s.push(`Yükselen ${C.SIGNS[asc.sign]} burcunda: ${SIGN[asc.sign].light} bir duruş; gölgede ${SIGN[asc.sign].shadow} olabilir. Harita yöneticisi ${NAME[cr]} ${placement(n, cr)}; hayatın genel yönünü bu gezegenin durumu belirler. ${dignityTxt(n, cr)}`);
    s.push(n.isDay
      ? 'Gündüz haritası: sekt ışığı Güneş. Jüpiter en güvenilir iyiliği, Satürn yönetilebilir zorluğu getirir; Mars haritanın en zorlayıcı etkisidir.'
      : 'Gece haritası: sekt ışığı Ay. Venüs en güvenilir iyiliği, Mars yönetilebilir zorluğu getirir; Satürn haritanın en zorlayıcı etkisidir.');
    s.push(`${P.Fortune.core} Senin Talih Noktan ${placement(n, 'Fortune')}. ${P.Spirit.core} Ruh Noktan ${placement(n, 'Spirit')}.`);
    return s;
  }


  // ------------------------------------------------------------------ ev yöneticileri: 12 × 12 kombinasyon
  const HR_ISSUE = [null, 'kimlik ve beden', 'para ve öz değer', 'iletişim ve yakın çevre', 'ev, aile ve kökler', 'yaratıcılık, aşk ve keyif', 'günlük düzen, iş ve sağlık',
    'ilişkiler ve ortaklıklar', 'ortak kaynaklar, kriz ve dönüşüm', 'inanç, eğitim ve uzak ufuklar', 'kariyer ve toplumsal yer', 'arkadaşlar, topluluk ve umutlar', 'iç dünya, yalnızlık ve görünmeyen olan'];
  const HR_ARENA = [null, 'kendi kimliğin ve bedenin üzerinden', 'paran ve değer duygun üzerinden', 'konuşma, yazı ve yakın çevre üzerinden', 'ev, aile ve kökler üzerinden',
    'yaratıcılık, aşk ve oyun üzerinden', 'günlük işler ve sağlık rutini üzerinden', 'ilişkiler ve karşındaki insanlar üzerinden', 'ortak kaynaklar ve derin dönüşümler üzerinden',
    'öğrenme, inanç ve yolculuk üzerinden', 'kariyer ve görünür başarı üzerinden', 'arkadaşlar ve topluluklar üzerinden', 'iç dünya, yalnızlık ve geri plan üzerinden'];
  const HR_REL = [
    'Konu kendi zemininde durur: doğrudan, odaklı ve kolay tanınır; kendi içine kapanma eğilimi dengelenmelidir.',
    'Konu bir sonraki hayat alanına doğal biçimde taşar: önce ince bir eğilim olarak belirir, sonra somutlaşır.',
    'İki alan arasında destekleyici ve kolay bir köprü var: çaba gösterirsen verimli bir bağ kurulur.',
    'İki alan arasında sürtünme var: konu seni harekete zorlar, ertelenen bir yüzleşme çözülmek ister.',
    'İki alan arasında uyumlu bir akış var: işler kolay ilerler, ama kolaylık fark edilmeden geçip gidebilir.',
    'İki alan birbirini doğrudan anlamaz: ince ayar ve esneklik gerekir; küçük uyarlamalar büyük fark yaratır.',
    'Karşı kutup bir aynadır: konu çoğu zaman bir başkasından ya da karşı taraftan yansır, denge kurman istenir.',
    'İki alan birbirini doğrudan anlamaz ve ince ayar ister; konu geriye bakıp yaşananı yeniden düzenledikçe olgunlaşır.',
    'İki alan arasında uyumlu bir akış var: geçmişte kurulan bir temel burada karşılığını verir.',
    'İki alan arasında sürtünme var: yük ağırlaşır, ama baskı seni olgunlaştırır; ertelenen bir sorumluluk çözülmek ister.',
    'İki alan arasında destekleyici bir köprü var: geçmişte atılan küçük adımlar burada işe yarar.',
    'Bir önceki alandan gelen birikim burada karşılık bulur: geçmişte atılan adımın sonucu burada görünür olur.'
  ];
  const HOUSE_RULER = {};
  for (let f = 1; f <= 12; f++) for (let t = 1; t <= 12; t++) {
    HOUSE_RULER[f + '>' + t] = `${cap(HR_ISSUE[f])} konuları ${HR_ARENA[t]} yürür. ${HR_REL[(t - f + 12) % 12]}`;
  }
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
  "Sun": [
    "Güneş’in kavuşması {I} konularına kimlik ve irade katar: bu alan hayatının merkezî bir meselesi olur, görünürlük kazanır.",
    "Güneş’in sert açısı {I} konularında benlik ile ihtiyaçlar arasında bir sınav getirir: kendini kanıtlama baskısı ve gurur sürtüşmesi öne çıkabilir.",
    "Güneş’in destekleyici açısı {I} konularına canlılık ve özgüven verir: kendini bu alanda rahat ve görünür biçimde ortaya koyarsın.",
    "Güneş’in kuinkunks açısı {I} konularında kimlik ile ihtiyaçların birbirine tam oturmadığını gösterir: kendini bu alanda ifade etmek için sürekli küçük ayarlamalar gerekir."
  ],
  "Moon": [
    "Ay’ın kavuşması {I} konularını duygusal olarak hassaslaştırır: bu alanda ihtiyaçlar, tepkiler ve ruh hâli olayların pusulası olur.",
    "Ay’ın sert açısı {I} konularında duygusal dalgalanma ve huzursuzluk getirir: alışkanlıklar ve güvenlik ihtiyacı sınanır.",
    "Ay’ın destekleyici açısı {I} konularında duygusal rahatlık ve sezgisel bir güven sağlar: bu alan seni besler.",
    "Ay’ın kuinkunks açısı {I} konularında duygu ile alışkanlıkların uyuşmadığı bir huzursuzluk getirir: ihtiyaçlarını nazikçe yeniden düzenlemek rahatlatır."
  ],
  "Mercury": [
    "Merkür’ün kavuşması {I} konularını zihne ve söze taşır: bu alan çok düşünülür, konuşulur, yazılır ve planlanır.",
    "Merkür’ün sert açısı {I} konularında zihinsel gerilim ve yanlış anlaşılma getirir: kararlar sürekli yeniden tartılır.",
    "Merkür’ün destekleyici açısı {I} konularını kolay anlatır ve çözer: görüşmeler, yazışmalar ve öğrenme verimli ilerler.",
    "Merkür’ün kuinkunks açısı {I} konularında düşünce ile söz arasında uyumsuzluk getirir: ne demek istediğini ayarlayarak anlatman gerekir."
  ],
  "Venus": [
    "Venüs’ün kavuşması {I} konularına uyum, çekim ve keyif katar: bu alanda yumuşaklık ve ilişki kurma kolaylığı olur.",
    "Venüs’ün sert açısı {I} konularında değer ve ilişki sorularını gündeme getirir: aşırı uzlaşma ya da hoşnutsuzluk, neyi hak ettiğin sınanır.",
    "Venüs’ün destekleyici açısı {I} konularına zarafet ve kolaylık getirir: insanlar bu alanda sana sıcak yaklaşır.",
    "Venüs’ün kuinkunks açısı {I} konularında ilişki ve değer dengesini sürekli ayarlamayı gerektirir: ne verdiğin ile ne aldığın tam örtüşmez."
  ],
  "Mars": [
    "Mars’ın kavuşması {I} konularına enerji ve atılganlık katar: bu alanda harekete geçme isteği yüksektir, sabırsızlık da olabilir.",
    "Mars’ın sert açısı {I} konularında çatışma ve gerilim getirir: öfke ve rekabet yükselir, enerjiyi bilinçle yönlendirmek gerekir.",
    "Mars’ın destekleyici açısı {I} konularında cesaret ve verimli bir eylem gücü verir: girişim ve karar kolaylaşır.",
    "Mars’ın kuinkunks açısı {I} konularında enerji ile hedefin uyuşmadığı bir hissi verir: eylem biçimini küçük adımlarla uyarlamak gerekir."
  ],
  "Jupiter": [
    "Jüpiter’in kavuşması {I} konularını genişletir: bu alanda şans, cömertlik ve büyüme potansiyeli yüksektir; aşırılığa dikkat.",
    "Jüpiter’in sert açısı {I} konularında abartı ve fazla vaat riski taşır: büyüme isteği ölçüyü aşabilir.",
    "Jüpiter’in destekleyici açısı {I} konularına koruma, destek ve iyimserlik getirir: fırsatlar kolay açılır.",
    "Jüpiter’in kuinkunks açısı {I} konularında büyüme isteği ile gerçek koşulların örtüşmediğini gösterir: ölçüyü ayarlamak fırsatı verimli kılar."
  ],
  "Saturn": [
    "Satürn’ün kavuşması {I} konularına ciddiyet, sorumluluk ve sınır getirir: bu alanda emek ve sabır gerekir, ödül kalıcıdır.",
    "Satürn’ün sert açısı {I} konularında gecikme, kısıtlanma ve yük getirir: bu alan seni olgunlaştıran bir sınav olur.",
    "Satürn’ün destekleyici açısı {I} konularına istikrar ve dayanıklılık verir: emekle kurulan yapılar sağlam kalır.",
    "Satürn’ün kuinkunks açısı {I} konularında sorumluluk ile ihtiyaçların çatıştığı bir sürekli ayar baskısı getirir: yapı esnetilmeden sağlam kalmaz."
  ],
  "Uranus": [
    "Uranüs’ün kavuşması {I} konularına özgürlük ve ani değişim katar: bu alanda sıra dışı bir yol ve beklenmedik gelişmeler olur.",
    "Uranüs’ün sert açısı {I} konularında ani kopuş ve istikrarsızlık getirir: kalıplar sarsılır, esneklik gerekir.",
    "Uranüs’ün destekleyici açısı {I} konularına yenilik ve özgürleşme getirir: farklı bir yaklaşım denemek kolaylaşır.",
    "Uranüs’ün kuinkunks açısı {I} konularında değişim ihtiyacı ile mevcut düzen arasında huzursuz bir uyumsuzluk getirir: yenilik ince ayarla yerleşir."
  ],
  "Neptune": [
    "Neptün’ün kavuşması {I} konularını hayal ve ilhamla sarar: bu alan idealize edilir, sınırlar belirsizleşir.",
    "Neptün’ün sert açısı {I} konularında belirsizlik, yanılsama ve hayal kırıklığı riski taşır: gerçeği doğrulamak önemlidir.",
    "Neptün’ün destekleyici açısı {I} konularına sezgi, şefkat ve yaratıcı ilham verir: bu alan ruhsal olarak besler.",
    "Neptün’ün kuinkunks açısı {I} konularında hayal ile gerçek arasında bulanık bir aralık açar: neyi gerçekten istediğini netleştirmek gerekir."
  ],
  "Pluto": [
    "Plüton’un kavuşması {I} konularını yoğunlaştırır ve dönüştürür: bu alan hayatın derin, belirleyici bir meselesi olur.",
    "Plüton’un sert açısı {I} konularında güç mücadelesi, kontrol ve zorunlu değişim getirir: bastırılan şey yüzeye çıkar.",
    "Plüton’un destekleyici açısı {I} konularında derin bir güçlenme ve dönüşüm fırsatı sunar: kaynaklar sessizce toplanır.",
    "Plüton’un kuinkunks açısı {I} konularında derin bir dönüşüm ihtiyacını sürekli ertelenmiş bir ayar olarak hissettirir: küçük ama kararlı değişimler yoğunluğu çözer."
  ],
  "Chiron": [
    "Kiron’un kavuşması {I} konularındaki hassas noktaya dokunur: bu alanda eski bir yara hem acır hem iyileşme fırsatı taşır.",
    "Kiron’un sert açısı {I} konularındaki yarayı tetikler: yetersizlik ya da eksiklik hissi gündeme gelir, şefkatle ele alınmalıdır.",
    "Kiron’un destekleyici açısı {I} konularındaki hassasiyeti nazikçe şifaya çevirir: deneyimin başkalarına da dokunur.",
    "Kiron’un kuinkunks açısı {I} konularındaki hassasiyetin tam anlaşılamadığı bir yaralanma hissi verir: kendine şefkatle uyum sağlamak iyileştirir."
  ],
  "NorthNode": [
    "Kuzey Düğüm’ün kavuşması {I} konularını büyüme yönünle birleştirir: bu alan hayatının anlamlı bir yolu olur.",
    "Kuzey Düğüm’ün karşıtlığı {I} konularında geçmişe tutunma ile büyüme yönü arasında bir gerilim getirir.",
    "Kuzey Düğüm’ün destekleyici açısı {I} konularında anlamlı karşılaşmalar ve doğru yön hissi verir.",
    "Kuzey Düğüm’ün kuinkunks açısı {I} konularında büyüme yönü ile mevcut alışkanlıklar arasında ayar gerektiren bir sapma gösterir."
  ]
};
  const HR_KIND = { conj: 0, hard: 1, soft: 2, adj: 3 };
  // gelen gezegenin kendi evi: "kariyer ve toplumsal yer alanından" gibi
  const HR_FROM = [null, 'kimlik ve beden alanından', 'para ve değer alanından', 'iletişim ve yakın çevreden', 'ev, aile ve köklerden', 'yaratıcılık, aşk ve keyif alanından',
    'günlük düzen, iş ve sağlık alanından', 'ilişkiler ve ortaklıklardan', 'ortak kaynaklar ve dönüşüm alanından', 'inanç, eğitim ve uzak ufuklardan', 'kariyer ve toplumsal yer alanından',
    'arkadaşlar ve topluluklardan', 'iç dünya ve geri plandan'];
  // elle yazılmış özel yorumlar: anahtar "yönetilen ev>yöneticinin evi|gezegen|açı|gezegenin evi"
  const HR_SPECIFIC = {};
  function houseRulerAspectCore(h, planet, asp, z, inHouse) {
    const key = h + '>' + inHouse + '|' + planet + '|' + asp + '|' + z;
    if (inHouse && z && HR_SPECIFIC[key]) return HR_SPECIFIC[key];
    const pl = z ? ` ${NAME[planet]} ${z}. evde olduğu için bu etki ${HR_FROM[z]} gelir.` : '';
    return `${HR_PLANET[planet][HR_KIND[kindOf(asp)]].replace('{I}', HR_ISSUE[h])}${pl} ${ASPECT[asp].tone}`;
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
    return `${n.isDay ? 'Gündüz' : 'Gece'} haritası, harita yöneticisi ${NAME[n.chartRuler]}, ev sistemi ${({ P: 'Placidus', K: 'Koch', W: 'burç evleri', O: 'Porphyry' })[n.houses.hsys]}.\n${lines.join('\n')}\nSıkı natal açılar: ${asp.join('; ')}.`;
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
      case 'transit': t = `Transit ${NAME[e.body]} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} natal ${NAME[e.target]}${e.passes > 1 ? ` (geçiş ${e.pass}/${e.passes})` : ''}${e.retro ? ', geri' : ''}`; break;
      case 'ingress': t = `${NAME[e.body]} ${C.SIGNS[e.sign]} burcuna girer`; break;
      case 'house': t = `${NAME[e.body]} natal ${e.house}. eve girer`; break;
      case 'station': t = `${NAME[e.body]} ${e.dir === 'R' ? 'geri' : 'ileri'} istasyon, ${posTxt(e.lon)}${e.contacts.length ? `, natal ${e.contacts.map(c => NAME[c.target]).join('/')} ile temas` : ''}`; break;
      case 'eclipse': t = `${({ total: 'Tam', annular: 'Halkalı', partial: 'Parçalı', penumbral: 'Yarıgölge' })[e.kind]} ${e.solar ? 'Güneş' : 'Ay'} tutulması, ${posTxt(e.lon)}, natal ${e.house}. ev${e.contacts.length ? `, natal ${e.contacts.map(c => NAME[c.target]).join('/')} ile temas` : ''}`; break;
      case 'prog': case 'progAngle': t = `${PROG_NAME[e.body]} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} natal ${NAME[e.target]}`; break;
      case 'progIngress': t = `${PROG_NAME[e.body]} ${C.SIGNS[e.sign]} burcuna geçer`; break;
      case 'progHouse': t = `İlerletilmiş Ay natal ${e.house}. eve geçer`; break;
      case 'progPhase': t = `İlerletilmiş ${e.phase}`; break;
      case 'sa': t = `Güneş arkı ${NAME[e.body]} ${C.ASP[e.asp].name.toLocaleLowerCase('tr-TR')} natal ${NAME[e.target]}`; break;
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
      (opt.sn.transitAspects || []).filter(a => !['Moon'].includes(a.body)).slice(0, 10).map(a => `- Transit ${NAME[a.body]} ${C.ASP[a.asp].name.toLocaleLowerCase('tr-TR')} natal ${NAME[a.target]} (${num(a.dev)}°)`).join('\n') || '- yok'
    ].join('\n');
  }


  // ------------------------------------------------------------------ güneş dönüşü yorumu
  const SR_ANGLE = {
    Sun: 'yılın merkezinde kimlik ve görünürlük durur',
    Moon: 'duygular, beden ve ev konuları yıl boyunca öne çıkar',
    Mercury: 'yazı, belge, sınav ve yolculuk yoğunlaşır',
    Venus: 'ilişkiler ve keyif yılın tonunu yumuşatır',
    Mars: 'enerji ve mücadele yüksek; aceleci kararlar ve sürtüşmeye dikkat',
    Jupiter: 'büyüme, destek ve fırsat yılı',
    Saturn: 'sorumluluk, sınav ve yapı kurma yılı; emek uzun vadede kalıcı sonuç verir',
    Uranus: 'beklenmedik değişim ve özgürleşme yılı',
    Neptune: 'belirsizlik ve ilham yılı; belgeleri ve vaatleri iki kez kontrol et',
    Pluto: 'köklü dönüşüm ve güç ilişkileri yılı'
  };
  function srText(n, sr, prof) {
    const out = [];
    const a = sr.houses.asc, as = C.signOf(a), nh = sr.natalHouseOfAsc;
    out.push(`Dönüş Yükselen’i ${C.SIGNS[as]} burcunda ve natal ${nh}. evine düşüyor: bu yaş yılında ${HOUSE[nh].topic} konuları ön plandadır. ${C.SIGNS[as]} yükselen yıla ${SIGN[as].light} bir tavır verir.`);
    const sh = sr.pts.Sun.house;
    out.push(`Dönüş Güneş’i dönüş haritasının ${sh}. evinde: yılın enerjisi ve emeği en çok ${HOUSE[sh].topic} alanına akar. ${[1, 4, 7, 10].includes(sh) ? 'Köşe evde olduğu için yıl dışa dönük ve olaylı geçme eğilimindedir.' : [3, 6, 9, 12].includes(sh) ? 'Düşen evde olduğu için yıl daha çok hazırlık, öğrenme ve iç düzenleme yılıdır.' : 'Ardıl evde olduğu için yıl birikim ve sağlamlaştırma yılıdır.'}`);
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
    cusp: 'Ev başlangıcına yakın bölgede: dışa dönük, enerjik ve yeni başlangıçlara açık bir evre.',
    mid: 'Denge noktası ile düşük nokta arasında: evin konusu olgunlaşır, kazanılan dengenin üzerine iç değerlendirme başlar.',
    low: 'Düşük noktadan sonra: Huber okulunda dışarıdaki başarının yavaşladığı, enerjinin içe çekildiği ve bir sonraki ev başlangıcına hazırlık yapılan evre. Kriz gibi hissedilebilir; bırakılması gerekeni bırakmak kolaylaştırır.'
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
    return `Yaş noktası natal ${DAT[e.target] || NAME[e.target]} ${AP_ASP_NAME[e.asp]} açı yapar: ${AP_ASP_TXT[e.asp]}. ${cap(P[e.target] ? P[e.target].target : KEY[e.target])} bu aylarda bilinç düzeyine çıkar.`;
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
    'Mars|Sun': 'Güneş ile Mars teması ortak enerji ve rekabet getirir: birlikte iş yaparken itici güç, gerilimde inat.',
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
    'Jupiter|Moon': "Ay ile Jüpiter teması duygusal cömertlik ve güven getirir: biri öbürünü kendini evinde ve yeterli hissettirir; fazla rahatlık sorumluluğu erteletebilir.",
    'Moon|Saturn': "Ay ile Satürn teması duygusal ciddiyet getirir: sadakat ve güven kurulabilir; bir taraf kendini soğuk, kısıtlanmış ya da yeterince şefkat görmemiş hissedebilir.",
    'Moon|Uranus': "Ay ile Uranüs teması duygusal dalgalanma ve heyecan getirir: ilişki sıkıcı olmaz, ama güvenlik ihtiyacı ile özgürlük ihtiyacı çarpışabilir.",
    'Moon|Neptune': "Ay ile Neptün teması ruhsal yakınlık ve empati getirir: biri öbürünün duygusunu söylenmeden sezer; sınırlar belirsizleşir, fedakârlık ve idealizasyon dikkat ister.",
    'Moon|Pluto': "Ay ile Plüton teması duygusal olarak çok yoğun bir bağdır: derin bağlılık ve sahiplenme duygusu getirir; kıskançlık ve kontrol kaygısı bastırılmamalıdır.",
    'Moon|NorthNode': "Ay ile Kuzey Düğüm teması duygusal bir tanıdıklık ve “bu insanla büyüyorum” hissi verir.",
    'Chiron|Moon': "Ay ile Kiron teması duygusal yaralara dokunur: biri öbürünün çocukluk ve aidiyet hassasiyetini tetikleyebilir ve şefkatle karşılarsa iyileştirebilir.",
    'MC|Moon': "Ay ile MC teması duygusal destek ve hedeflerin buluşmasıdır: biri öbürünün yolunu hissederek destekler, duygular kariyer ve yön konularına karışır.",
    'Mercury|Venus': "Merkür ile Venüs teması sevgi dolu bir iletişim getirir: nazik sözler, ortak zevkler ve keyifli sohbetler; ilişkiye hafiflik ve zarafet katar.",
    'Mars|Mercury': "Merkür ile Mars teması hızlı, keskin ve canlı bir konuşma tarzıdır: tartışmalar kolay alevlenir, ama aynı enerji birlikte karar almak ve harekete geçmek için kullanılabilir.",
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
    'Mars|Mars': "İki Mars arasındaki temas enerji ve eylem ritimlerinin buluşmasıdır: ya birlikte güçlü bir ekip olunur ya da rekabet ve sürtüşme çıkar.",
    'Jupiter|Mars': "Mars ile Jüpiter teması coşku ve girişim getirir: birlikte büyük işlere girişmek kolaydır; sabırsızlık ve fazla iddia riskine dikkat.",
    'Mars|Saturn': "Mars ile Satürn teması enerjiye frenle birlikte yön verir: bir taraf öbürünün hızını kısıtlıyor hissedebilir; disiplinle birlikte çalışılırsa kalıcı bir verim doğar.",
    'Mars|Uranus': "Mars ile Uranüs teması elektrik gibi bir canlılık getirir: ani kıvılcımlar, hız ve sabırsızlık; kazaya ve ani çatışmaya açık, ama özgürleştirici de olabilir.",
    'Mars|Neptune': "Mars ile Neptün teması eylem ile hayalin karışmasıdır: ilham ve fedakârlık da olabilir, belirsizlik ve motivasyon kaybı da; niyetler açık konuşulmalıdır.",
    'Mars|Pluto': "Mars ile Plüton teması yoğun bir güç ve arzu bağıdır: tutku ve dönüştürücü bir enerji verir; güç mücadelesi ve öfke kontrolü dikkat ister.",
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
    'NorthNode|Pluto': "Plüton ile Kuzey Düğüm teması yoğun, kader gibi hissedilen bir karşılaşmadır: biri öbürünün dönüşüm yoluna girer.",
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
    if (!t) t = `${cap(KEY[x.a])} ile ${KEY[x.b]} ${ASPECT[x.asp].verb}.`;
    return { head: `${base} ${verb} (${num(x.dev)}°)`, text: `${ASPECT[x.asp].tone} ${t}` };
  }
  function overlayText(planet, house, owner) {
    return owner === 'me'
      ? `Senin ${POSS2[planet]} onun ${house}. evine düşüyor: ${KEY[planet]}, onun ${HOUSE[house].topic} alanını canlandırır.`
      : `Onun ${POSS3[planet]} senin ${house}. evine düşüyor: ${KEY[planet]}, senin ${HOUSE[house].topic} alanını canlandırır.`;
  }
  function compositeText(c) {
    const out = [];
    const s = c.pts.Sun, m = c.pts.Moon, v = c.pts.Venus, a = c.pts.ASC;
    out.push(`Kompozit harita iki haritanın orta noktalarından kurulur ve ilişkinin kendisini ayrı bir varlık gibi anlatır. Kompozit Güneş ${C.SIGNS[s.sign]} burcunda, ${s.house}. evde: ilişkinin amacı ve merkezi ${HOUSE[s.house].topic} alanındadır; ${SIGN[s.sign].light} bir ortak kimlik.`);
    out.push(`Kompozit Ay ${C.SIGNS[m.sign]} burcunda, ${m.house}. evde: birlikteyken duygusal ihtiyaçlar ${HOUSE[m.house].short} üzerinden karşılanır.`);
    out.push(`Kompozit Venüs ${C.SIGNS[v.sign]} burcunda, ${v.house}. evde: sevgi ve uyum ${HOUSE[v.house].short} alanında beslenir. Kompozit Yükselen ${C.SIGNS[a.sign]}: ilişki dışarıya ${SIGN[a.sign].light} görünür.`);
    const hard = c.aspects.filter(x => ['Saturn', 'Pluto', 'Mars'].includes(x.a) || ['Saturn', 'Pluto', 'Mars'].includes(x.b)).filter(x => ['sq', 'opp', 'conj'].includes(x.asp) && x.dev <= 4).slice(0, 2);
    if (hard.length) out.push('Dikkat isteyen bağlar: ' + hard.map(x => `${NAME[x.a]} ile ${NAME[x.b]} ${C.ASP[x.asp].name.toLocaleLowerCase('tr-TR')} (${KEY[x.a]} ile ${KEY[x.b]} ${ASPECT[x.asp].verb})`).join('; ') + '.');
    return out;
  }

  // ------------------------------------------------------------------ Ay evreleri (günlük)
  function phaseName(el) {
    const N = ['Yeni Ay', 'Hilal', 'İlk dördün', 'Şişkin Ay', 'Dolunay', 'Yayılan Ay', 'Son dördün', 'Balsamik Ay'];
    return N[Math.floor(((el + 22.5) % 360) / 45)];
  }


  // ------------------------------------------------------------------ uranyen kadran yorumları (özgün metinler)
  const URA = {
    AriesPoint: { n: 'Koç noktası', k: 'dünya ve kamuoyu', as: 'toplumun gözü önünde, kamusal alanda', d: '0° Koç: dış dünya, toplum ve kamuoyu. Bir resim buraya değdiğinde konu kişisel olmaktan çıkar, başkalarının da gördüğü bir olaya dönüşür.' },
    MC: { n: 'MC', k: 'benlik ve hedefler', as: 'kimliğinin, bilincinin ve hedeflerinin merkezinde', d: 'Uranyen astrolojide MC “ben”dir: bilinç, kişilik ve hayattan ne istediğin.' },
    ASC: { n: 'Yükselen', k: 'çevre ve karşılaşmalar', as: 'çevrende, karşılaşmalarında ve başkalarının seni gördüğü biçimde', d: 'Yükselen “burası”dır: yakın çevre, yaşadığın yer ve insanlarla karşılaşma biçimin.' },
    Sun: { n: 'Güneş', k: 'canlılık, beden ve yön', as: 'bedeninde, canlılığında ve hayatının yönünde', d: 'Bedenin, canlılığın ve günün aydınlığı; hayatında rol oynayan erkekler.' },
    Moon: { n: 'Ay', k: 'duygular ve gündelik hayat', as: 'duygularında, ev hayatında ve kadınlarla ilişkilerinde', d: 'Ruh hâli, duygular, ev ve hayatındaki kadınlar.' },
    NorthNode: { n: 'Ay düğümü', k: 'bağlantılar ve birliktelikler', as: 'kurduğun bağlarda ve birlikteliklerde', d: 'İnsanlarla kurulan bağlar, birliktelikler ve ortak işler.' },
    Mercury: { n: 'Merkür', k: 'düşünce, söz ve haber', as: 'düşüncelerinde, yazışmalarında ve haberlerde', d: 'Düşünce, konuşma, yazı, haber ve yol.' },
    Venus: { n: 'Venüs', k: 'sevgi, uyum ve sanat', as: 'sevgi ilişkilerinde, zevkinde ve uyum arayışında', d: 'Sevgi, çekim, güzellik, sanat ve uyum.' },
    Mars: { n: 'Mars', k: 'eylem, güç ve mücadele', as: 'eylemlerinde, enerjinde ve mücadelende', d: 'Eylem, kas gücü, girişim, öfke ve mücadele.' },
    Jupiter: { n: 'Jüpiter', k: 'mutluluk, büyüme ve kazanç', as: 'mutluluk ve başarı getirerek, büyüyerek', d: 'Mutluluk, genişleme, kazanç, iyimserlik.' },
    Saturn: { n: 'Satürn', k: 'sınır, ayrılık ve sorumluluk', as: 'sınır, gecikme ya da ayrılıkla; ağır bir sorumlulukla', d: 'Sınır, yoğunlaşma, gecikme, ayrılık ve sorumluluk.' },
    Uranus: { n: 'Uranüs', k: 'ani değişim ve özgürlük', as: 'ani, beklenmedik ve heyecanlı biçimde', d: 'Ani olaylar, değişim, gerilim, buluş ve özgürleşme.' },
    Neptune: { n: 'Neptün', k: 'çözülme, sezgi ve belirsizlik', as: 'belirsizlik, sezgi ya da yanılsamayla', d: 'Çözülme, sezgi, ilham, belirsizlik ve yanılsama.' },
    Pluto: { n: 'Plüton', k: 'güç ve dönüşüm', as: 'büyük bir güçle ve kalıcı bir dönüşümle', d: 'Kitlesel güç, zorunlu dönüşüm ve yeniden doğuş.' },
    Cupido: { n: 'Kupido', k: 'aile, topluluk ve sanat', as: 'aile, topluluk ya da sanat çevresinde', d: 'Varsayımsal nokta. Aile, evlilik, topluluk, dernek ve sanat.' },
    Hades: { n: 'Hades', k: 'geçmiş, eskime ve gizli kalan', as: 'geçmişle, ihmal edilmiş ya da gizli kalmış konular üzerinden', d: 'Varsayımsal nokta. Eskiyen ve çürüyen, geçmiş, gizli kalan, yoksunluk; derinlemesine araştırma.' },
    Zeus: { n: 'Zeus', k: 'yönlendirilmiş enerji ve yaratıcılık', as: 'yaratıcı, amaca yönelik bir çabayla ve öncülükle', d: 'Varsayımsal nokta. Yönlendirilmiş güç, yaratıcılık, önderlik, ateş ve makineler.' },
    Kronos: { n: 'Kronos', k: 'otorite ve uzmanlık', as: 'otorite, uzmanlık ya da yukarıdan gelen bir onayla', d: 'Varsayımsal nokta. Otorite, yönetim, uzmanlık ve “en üst” olan.' },
    Apollon: { n: 'Apollon', k: 'genişleme, bilim ve ticaret', as: 'genişleyerek ve çoğalarak; bilgi, ticaret ya da başarı üzerinden', d: 'Varsayımsal nokta. Genişleme, çokluk, bilim, ticaret ve tanınma.' },
    Admetos: { n: 'Admetos', k: 'derinlik, sabır ve durma', as: 'yavaşlayarak ve derinleşerek; bazen bir bekleme ya da tıkanmayla', d: 'Varsayımsal nokta. Derinlik, dayanıklılık, ham madde, durgunluk ve başlangıç-son.' },
    Vulkanus: { n: 'Vulkanus', k: 'büyük güç ve yoğunluk', as: 'çok güçlü ve yoğun biçimde, kontrolü zor bir kuvvetle', d: 'Varsayımsal nokta. Muazzam güç, yoğunluk ve kuvvet.' },
    Poseidon: { n: 'Poseidon', k: 'ruh, fikir ve hakikat', as: 'manevi bir anlamla, bir aydınlanma ya da hakikat arayışıyla', d: 'Varsayımsal nokta. Ruh, fikirler, hakikat, aydınlanma ve maneviyat.' }
  };
  const URA_PAIR_SRC = {
    'Sun/Moon': 'beden ile ruhun, eril ile dişil olanın birliği; evlilik, ortaklık ve iç uyum',
    'Sun/MC': 'kendini tanıma ve hayat amacını bilinçle seçme',
    'Moon/MC': 'duygularını tanıma; ruh hâlinin hedeflere yön vermesi',
    'Sun/ASC': 'bedenin çevreyle ilişkisi; kendini dışarıya gösterme biçimi',
    'Moon/ASC': 'duygusal çevre; ev, aile ve kadınlarla gündelik ilişkiler',
    'MC/ASC': 'kişiliğin kendisi ile çevredeki yansıması arasındaki bağ',
    'Sun/NorthNode': 'kişisel düzeyde kurulan bağlantılar; erkeklerle ilişkiler',
    'Moon/NorthNode': 'duygusal bağlar; kadınlarla ve aileyle bağlantılar',
    'MC/NorthNode': 'kişisel bağlantılar; kimliğin başkalarıyla kurduğu ilişkiler',
    'ASC/NorthNode': 'çevredeki ilişkiler; yerel bağlantılar ve birliktelikler',
    'AriesPoint/MC': 'kişinin kendini topluma kabul ettirmesi; kamusal kimlik',
    'AriesPoint/ASC': 'kamuoyundaki görünüm; dünyayla doğrudan temas',
    'AriesPoint/Sun': 'kamusal görünürlük; ün ve tanınma',
    'AriesPoint/Moon': 'halkla ve kitlelerle duygusal bağ; kamuoyunun ilgisi',
    'AriesPoint/NorthNode': 'toplumsal bağlantılar ve kamusal ilişkiler',
    'Sun/Mercury': 'düşünce ve konuşmanın kişiye etkisi; zihinsel canlılık',
    'Sun/Venus': 'sevgi duygusu, güzellik ve hoşnutluk; bedensel çekicilik',
    'Sun/Mars': 'canlılık, bedensel güç ve girişimcilik',
    'Sun/Jupiter': 'mutluluk, sağlık ve başarı; iyimser bir yaşam duygusu',
    'Sun/Saturn': 'kısıtlama ve sorumluluk; bedensel zorlanma, yalnızlık ya da olgunlaşma',
    'Sun/Uranus': 'ani değişiklikler, heyecan ve bağımsızlık isteği',
    'Sun/Neptune': 'duyarlılık ve sezgi; güç kaybı ya da kendini kaybetme eğilimi',
    'Sun/Pluto': 'büyük bir güç isteği; kalıcı dönüşüm ve yeniden doğuş',
    'Moon/Mercury': 'duyguların düşünceye dönüşmesi; konuşma ve haberleşme ihtiyacı',
    'Moon/Venus': 'şefkat, nezaket ve sevgi dolu duygular',
    'Moon/Mars': 'duygusal heyecan ve tepkisellik; tutkuyla hareket etme',
    'Moon/Jupiter': 'duygusal mutluluk, cömertlik ve iyi niyet',
    'Moon/Saturn': 'duygusal yük, hüzün ya da yalnızlık; sorumluluk duygusu',
    'Moon/Uranus': 'ani ruh hâli değişimleri ve duygusal gerilim',
    'Moon/Neptune': 'hayal gücü ve aşırı duyarlılık; duygusal belirsizlik',
    'Moon/Pluto': 'yoğun duygular; duygusal sarsıntı ve dönüşüm',
    'MC/Mercury': 'düşünce ve planlar; yazı ve konuşmayla kendini ifade',
    'MC/Venus': 'sevgi ve sanat zevki; sevilmek ve beğenilmek isteği',
    'MC/Mars': 'amaca yönelik eylem; hedeflere ulaşmak için harcanan enerji',
    'MC/Jupiter': 'mutluluk ve başarı; hedeflere ulaşmanın sevinci',
    'MC/Saturn': 'ağırbaşlılık ve sorumluluk; bazen kendini kısıtlama ya da yalnızlaşma',
    'MC/Uranus': 'bağımsızlık ve özgünlük; ani hedef değişiklikleri',
    'MC/Neptune': 'belirsiz hedefler ve hayaller; ruhsal arayış ya da kendini kandırma',
    'MC/Pluto': 'güç isteği; kendi hayatını yeniden kurma',
    'ASC/Mercury': 'çevreyle düşünce alışverişi; konuşmalar ve haberler',
    'ASC/Venus': 'çevredeki sevgi ve uyum; hoş bir ortam',
    'ASC/Mars': 'çevreyle mücadele; yakın ortamdaki gerilim ya da ortak çaba',
    'ASC/Jupiter': 'destekleyici bir çevre; yakın ortamda mutluluk',
    'ASC/Saturn': 'kısıtlayıcı bir çevre; çevreden gelen yük',
    'ASC/Uranus': 'çevrede ani değişiklikler; beklenmedik karşılaşmalar',
    'ASC/Neptune': 'belirsiz ya da hassas bir çevre; yanılsamaya açık ortam',
    'ASC/Pluto': 'çevre üzerinde güç kurma; ortamı köklü biçimde değiştirme',
    'Mercury/Venus': 'güzel düşünceler ve sanatsal ifade; zarif konuşma',
    'Mercury/Mars': 'keskin düşünce, tartışma ve karar gücü',
    'Mercury/Jupiter': 'iyimser düşünce ve başarılı planlar; eğitim ve yayın',
    'Mercury/Saturn': 'ciddi ve derin düşünce; kaygı ya da ayrılık haberleri',
    'Mercury/Uranus': 'hızlı kavrayış ve sezgisel düşünce; ani haberler',
    'Mercury/Neptune': 'hayal gücü ve sezgi; yanlış anlama ya da yanıltıcı haberler',
    'Mercury/Pluto': 'ikna gücü; derin araştırma',
    'Venus/Mars': 'aşk ve cinsellik; tutku, arzu ve yaratıcı güç',
    'Venus/Jupiter': 'mutlu aşk, keyif ve bolluk; sanatta başarı',
    'Venus/Saturn': 'sınanan sevgi; sadakat, fedakârlık ya da sevgide ayrılık',
    'Venus/Uranus': 'ani aşk ve heyecan arayışı; alışılmadık ilişkiler',
    'Venus/Neptune': 'romantik hayaller ve sanatsal ilham; sevgide hayal kırıklığı riski',
    'Venus/Pluto': 'güçlü ve tutkulu sevgi; ilişkide dönüşüm',
    'Mars/Jupiter': 'başarılı girişim; doğru zamanda doğru eylem',
    'Mars/Saturn': 'engellenen enerji; zor koşullarda direnç, ayrılık ya da kayıp',
    'Mars/Uranus': 'ani eylem ve sinirsel gerginlik; aşırı zorlanma ve kaza riski',
    'Mars/Neptune': 'zayıflayan enerji; belirsiz hedefler ya da gizli işler',
    'Mars/Pluto': 'aşırı güç ve hırs; zorlu çaba',
    'Jupiter/Saturn': 'değişen talih; sabırla gelen başarı ya da huzursuzluk',
    'Jupiter/Uranus': 'beklenmedik şans ve mutlu sürprizler',
    'Jupiter/Neptune': 'idealizm ve maneviyat; hayal edilen kazanç',
    'Jupiter/Pluto': 'büyük başarı isteği; güç ve itibar kazanma',
    'Saturn/Uranus': 'gerilim ve ani kopuş; sabır ile özgürlük arasındaki çatışma',
    'Saturn/Neptune': 'yorgunluk, hastalık ya da kayıp; sessiz fedakârlık',
    'Saturn/Pluto': 'ağır sınavlar; sert disiplin ve dayanıklılık',
    'Uranus/Neptune': 'sezgi ile ilhamın birleşmesi; mistik ya da kafa karıştırıcı deneyimler',
    'Uranus/Pluto': 'devrimci dönüşüm; ani yeniden yapılanma',
    'Neptune/Pluto': 'kolektif dönüşüm; gizemli olana ilgi',
    'NorthNode/Mercury': 'düşünce ortaklığı ve yazışmalar',
    'NorthNode/Venus': 'sevgi bağları; hoş birliktelikler',
    'NorthNode/Mars': 'birlikte çalışma ve ortak çaba',
    'NorthNode/Jupiter': 'mutlu birliktelikler; destek gören bağlar',
    'NorthNode/Saturn': 'kısıtlanan ilişkiler; ayrılık ya da yalnızlık',
    'NorthNode/Uranus': 'ani tanışmalar ve kopuşlar',
    'NorthNode/Neptune': 'belirsiz ya da hayal kırıklığı yaratan ilişkiler',
    'NorthNode/Pluto': 'güçlü ve kaderci bağlar'
  };
  const URA_PAIR = {};
  for (const k in URA_PAIR_SRC) URA_PAIR[k.split('/').sort().join('|')] = URA_PAIR_SRC[k];
  const uraTheme = (a, b) => URA_PAIR[[a, b].sort().join('|')] || `${URA[a].k} ile ${URA[b].k} arasındaki bağ`;
  const URA_PERS = ['AriesPoint', 'MC', 'ASC', 'Sun', 'Moon', 'NorthNode'];
  function uraPicture(a, b, c) {
    return `${cap(uraTheme(a, b))}; bu tema ${URA[c].as} yaşanır.`;
  }
  function uraArcText(e) {
    if (e.kind === 'f') return `Güneş arkıyla ${URA[e.dir].n} natal ${URA[e.key].n} üzerine gelir: ${uraTheme(e.dir, e.key)} bu aylarda gündeme gelir; olay ${URA[e.key].as} yaşanır.`;
    return `Güneş arkıyla ${URA[e.dir].n} natal ${URA[e.a].n}/${URA[e.b].n} orta noktasına gelir: ${uraTheme(e.a, e.b)} bu aylarda ${URA[e.dir].as} etkinleşir.`;
  }
  function uraTransitText(e) {
    const tgt = e.kind === 'f' ? uraTheme(e.body, e.key) : uraTheme(e.a, e.b);
    return `${cap(tgt)} temasına transit ${URA[e.body].n} değiyor: konu ${URA[e.body].as} gündeme gelir${e.retro ? '; gezegen geri harekette olduğu için temas tekrar edebilir' : ''}.`;
  }

  return {
    NAME, GEN, DAT, KEY, P, SIGN, HOUSE, ASPECT, TONE, PAIR, ZR, FIRDAR, PHASE,
    explain, lunationText, NEW_HOUSE, HOUSE_RULER, houseRulers, HR_PLANET, HR_SPECIFIC, houseRulerAspectText, houseRulerAspects, FULL_HOUSE, zrPeriodText, natalPlanet, natalSummary, planetCondition, natalContext, dignityTxt, rulesHouses,
    themes, themeSentence, synthesisPrompt, tags,
    srText, HUBER, apNow, apEventText, AP_ASP_NAME, synLine, overlayText, compositeText, phaseName, SYN_PAIR, POSS2, POSS3,
    URA, uraTheme, uraPicture, uraArcText, uraTransitText
  };
});
