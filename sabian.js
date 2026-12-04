// Ayrım derecesi sembolleri (bible 2.9b). Özgün metinler; yalnız Deneysel > Sentez içinde, orb < 1° açılar için gösterilir.
// d = ⌊ileri ayrım⌋ + 1 (1–360). Metinler beşli diziler hâlinde yazılır; yazılmamış derece boş kalır.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SABIAN = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const SIGNS = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];
  const T = {};
  // 1–30
  [
    'Kıyıdan yeni ayrılan bir sandal: bu açıda bir şeye ilk adımı atma isteği güçlü yaşanıyor olabilir.',
    'Sabah sisinde yolu henüz seçilmemiş bir kavşak: başlangıç var, yön arayışı da onunla birlikte gelebilir.',
    'Taze kar üzerinde tek bir iz: ilk hamleyi yapan taraf olmak bu açının armağanı, görünür olmak da gölgesi olabilir.',
    'Kapısı yarı aralık bir atölye: yeni bir beceri denemek için içeriden bir çağrı duyuyor olabilirsin.',
    'Ateşi yeni yakılmış bir kamp yeri: heves hızlı yükselebilir, beslenmezse çabuk sönebilir.',
    'Kapıda bekleyen bir ziyaretçi: dışarıdan gelen bir davet bu açının işleyişini harekete geçiriyor olabilir.',
    'Rüzgâra karşı açılan bir yelken: direnç, ilerlemenin biçimini öğretiyor olabilir.',
    'Yeni taşınılmış bir evde ilk gece: alışılmadık olan, tanıdık hâle geldikçe rahatlıyor olabilir.',
    'Haritasız çıkılan kısa bir yürüyüş: merak, planın yerini tutuyor olabilir.',
    'Uzun bir merdivenin ilk basamağı: büyük bir hedef küçük bir başlangıçla somutlaşıyor olabilir.',
    'İki yol arasında duran bir gezgin: seçmek, vazgeçmeyi de öğretiyor olabilir.',
    'Elinde tohum olan bir bahçıvan: sabır gerektiren bir emek başlıyor olabilir, sonuç hemen görünmeyebilir.',
    'Alacakaranlıkta yakılan bir fener: belirsiz bir zamanda küçük bir ışık yol gösteriyor olabilir.',
    'Pazarda pazarlık eden iki kişi: karşılıklı ödünle varılan denge bu açının sınavı olabilir.',
    'İlk kez yüksek sesle söylenen bir söz: sesini duyurmak burada hem cesaret hem incelik isteyebilir.',
    'Yarısı yapılmış bir köprü: iki taraf arasındaki bağ henüz tamamlanmadı, ama kurulabilir görünüyor olabilir.',
    'Eski bir defterin yeni sayfası: tanıdık kalıp sürerken yeni bir anlatım biçimi denemek mümkün olabilir.',
    'Yağmurdan sonra dolan bir dere yatağı: birikmiş gerilim akmaya başlıyor olabilir.',
    'Tek başına dolaşan bir çocuk: bağımsızlık ve yalnızlık aynı sahnede durabilir.',
    'Kabuğunu çatlatan bir tohum: içeride olgunlaşan şey dışarı çıkmak için zorlanıyor olabilir.',
    'Dağ yolunda mola veren bir yolcu: durmak, ilerlemenin bir parçası olarak görülebilir.',
    'Işığa dönen bir saksı bitkisi: ihtiyaç duyulan şeye yönelmek doğal bir eğilim olabilir.',
    'Sınır kapısında beklenen bir evrak: bir izin ya da onay ilerlemeyi belirliyor olabilir.',
    'Kalabalıkta fark edilen tek bir yüz: ortak alanda öne çıkmak bu açıda hem çekici hem zor olabilir.',
    'Tezgâhın başındaki usta: tekrar eden emek zamanla ustalığa dönüşüyor olabilir.',
    'Öğle sıcağında gölgeye çekilen bir yolcu: dinlenmek, yarım kalan işin sürmesi için gerekli olabilir.',
    'Dolmak üzere olan bir su kabı: biriken şey taşma noktasına yaklaşıyor olabilir.',
    'Kapanmak üzere olan bir dükkân: gün bitmeden yapılması gerekenler öne çıkıyor olabilir.',
    'Yola çıkmadan önce son kez bakılan bir harita: hazırlık, kararlılığı besliyor olabilir.',
    'Bir sonraki burcun eşiğinde duran yürüyüşçü: bir bölüm tamamlanırken yenisi kapıyı çalıyor olabilir.'
  ].forEach((s, i) => { T[i + 1] = s; });

  function index(sep) { return Math.min(360, Math.floor(sep) + 1); }
  function label(d) { return `${SIGNS[Math.floor((d - 1) / 30)]} ${((d - 1) % 30) + 1}°`; }
  function text(d) { return T[d] || ''; }
  return { index, label, text, count: () => Object.keys(T).length };
});
