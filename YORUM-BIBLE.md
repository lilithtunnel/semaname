# Semaname Yorum Bible

Semaname'deki bütün yorum metinlerinin (doğum haritası kartları, transitler, dönüşler, zaman lordları, deneysel katmanlar) nasıl yazılacağını tanımlar. Metin yazan ya da düzelten herkes (Claude modelleri dahil) önce bunu okur, işi bitince `tools/yorum-denetim.js` ile ölçer.

**Güncel durum, karara bağlanan sorular ve ölçüm tabanı için `YORUM-DURUM.md`'ye bak; bu belgeyle çelişirse o geçerlidir.**

Karar geçmişi için ayrıca Claude Project'teki `karar-defteri.md`'ye bakılır. Bu belge onunla çelişirse karar defterindeki daha yeni karar geçerlidir ve bu belge güncellenir.

---

## 1. Site sesi

Semaname bir haber ajansı gibi konuşur: sakin, açık, abartısız. Okura "sen" diye hitap eder. Astrolojiyi bilmeyen biri her cümleyi anlayabilmelidir; teknik bilgi silinmez ama okura gösterilmez.

**Gerekçe kuralı (değişmez):** Her yorumun gerekçesi vardır ve hesapta tutulur; ancak hiçbir yorumda okura gerekçe sunmayız ("Gerekçeyi göster" düğmesi, gerekçe katmanı, teknik dökümler yok). Aşağıda geçen "gerekçe katmanı" ifadeleri, kodda tutulan ama arayüzde gösterilmeyen veri anlamına gelir.

**Temel ölçüt (değişmez):** Okur, kartın ilk cümlesini bir iş arkadaşına aynı kelimelerle aktarabilmeli. "Venüs Oğlak'ta peregrin" aktarılamaz; "Sevgiyi zamanla ve emekle kanıtlanacak bir şey gibi yaşıyor olabilirim" aktarılır.

**Ton üçlüsü:**
- **Eğilim, hüküm değil.** Davranış, duygu ve olay iddiaları olasılık kipiyle yazılır: "-ebilir", "olabilir", "eğilimindedir", "çoğu zaman".
- **Gözlem, kehanet değil.** Her kart okura kendi hayatında sınayabileceği bir şey bırakır (gözlem sorusu).
- **Armağan ve gölge birlikte.** Hiçbir yerleşim yalnız iyi ya da yalnız kötü anlatılmaz. Zor yerleşimlerde korkutma yok; kolay yerleşimlerde övgü yok.

**Kesin dil nerede serbest:** Teknik olgular kesin yazılır, çünkü hesaplanmış bilgidir: "Mars Yengeç'te düşüşte", "Satürn 4. evde", "açı 0,5° orbla tam". Olasılık kipi bu olgulardan çıkan *anlama* uygulanır.

---

## 2. Yazım kuralları

### 2.1 Bir bilgi, bir yer
Aynı haritanın kartlarında aynı cümle iki kez geçmez. Bugünkü en büyük okur sorunu budur: aynı evde üç gezegen varsa ev tanımı üç kez, aynı burçta iki gezegen varsa burç kalıbı iki kez okunuyor.

- Ev ve burç anlatımı o ev/burçtaki **ilk** kartta tam yazılır. Sonraki kartlar kısa bir bağla geçer: "Güneş'le aynı alanda, kaynaklar ve öz değer evinde…".
- Onur durumu cümleleri (düşüş, zarar, gezgin) **gezegene özgü** yazılır. "Değeri kolay görülmez, gücünü zorlukla kazanılan bir olgunlukla bulur" hem Ay'a hem Mars'a uyuyorsa ikisine de tam uymuyordur.
- "Doğumda geri harekette…" cümlesi gezegene göre ayrışır: geri Merkür düşünme biçimini, geri Venüs değer ve yakınlığı, geri Satürn sorumlulukla ilişkiyi anlatır.

### 2.2 Önce kişisel, sonra genel
Bir kart asla gezegenin ansiklopedik tanımıyla açılmaz. Tanım ("Güneş haritanın merkezidir…") her ziyarette aynıdır ve okura kendisi hakkında bir şey söylemez. O haritaya özgü sentez cümlesi kartın ilk cümlesidir. Genel tanım gerekçe katmanına ya da "Teknik açıklamalar" sekmesine gider.

### 2.3 Ağırlık orbla orantılı
Bir haritanın ana temaları en sıkı açılardır. Orbu 1°'nin altındaki bir açıya kendi paragrafı verilir; 1–4° arası kısa bir cümle alır; 4°'nin üstü kartta yer almaz. Bugün en sıkı açı da gevşek bir açı da aynı kalıp cümleyle geçiyor ("X ile Y arasında uyumlu bir akış var"). Bu kalıp yalnızca gerekçe katmanında kalabilir.

### 2.4 Tek hiyerarşi, çelişki yok
Aynı haritada iki farklı şeye "hayatın yönünü en çok o belirler" denmez. Rol dağılımı:

| Kavram | Okura söylenen | Söylenmeyen |
|---|---|---|
| Harita yöneticisi (Yükselen'in yöneticisi) | hayatın genel gidişatı, bedenin ve yönün taşıyıcısı | "her şeyi belirler" |
| Sekt ışığı (gündüz Güneş, gece Ay) | haritanın dayandığı ana ışık, en çok güvenilen kaynak | "hayatın yönünü belirler" |
| Sekt içi iyicil (gündüz Jüpiter, gece Venüs) | iyiliğin en güvenilir geldiği yol | "şans gezegeni" |
| Sekt dışı kötücül (gündüz Mars, gece Satürn) | en çok emek isteyen alan | "en zorlayıcı etki" (tek başına, kesin) |

İki bilgi aynı gezegende çatışıyorsa bir cümlede birleştirilir. Örnek: kendi evinde ama sekt dışı kötücül olan Satürn için "Satürn burada güçlü ve kendi kurallarıyla çalışıyor; yine de haritada en çok emek isteyen gezegen o olabilir: yükü ağır ama taşınabilir."

### 2.5 Başlık gövdeyle aynı yöne bakar
Transit kartında manşet "Kafan toparlanabilir" (üçgen) iken gövde "Zihinsel yük ve ciddiyet artar" (kare dili) diye başlayamaz. Bugün `PAIR` tablosu yalnızca gezegen × hedef olarak tutuluyor ve her açı türünde aynı metin kullanılıyor. Bkz. 4.3.

### 2.6 Uzunluk bütçesi
| Metin | Hedef | Üst sınır |
|---|---|---|
| Doğum haritası gezegen kartı (okur katmanı) | 90–140 kelime | 170 |
| Gerekçe katmanı | 40–80 kelime | 120 |
| Transit kartı gövdesi | 60–100 kelime | 130 |
| Manşet | 4–9 kelime | 12 |
| Gözlem sorusu | tek soru, 10–22 kelime | — |

Uzun kart kart okuyucuda kaydırma yaratır; site anayasası kaydırmaya izin vermez.

---

## 3. Dil ve yazım

- **Hitap:** "sen". Saygılı ama samimi; "siz" yok, argo yok.
- **Kesme işareti ve tırnak:** Kodda tipografik işaretler kullanılır: ’ (Venüs’ün), “ ” (iç tırnak). Düz ' ve " metin içinde kullanılmaz.
- **Sayılar:** Ondalıkta virgül (0,5°), derece işareti bitişik. Tarihler `tr-TR` biçiminde.
- **İtalik yok.** Vurgu gerekirse cümle yeniden kurulur.
- **Büyük harf:** Gezegen, burç ve nokta adları büyük harfle (Ay, Talih Noktası, Yükselen). Ev numarası rakamla ("4. ev").
- **Terim tutarlılığı (sitede kullanılan biçim):** Talih Noktası, Ruh Noktası, salınım (zodyakal salınım; "salıverme" değil), profeksiyon, firdar, yılın lordu, Kuzey/Güney Düğüm, Yükselen, MC (tepe noktası), geri hareket, istasyon.
- **Okur katmanında teknik terim:** İlk geçtiği yerde parantezle açıklanır, sonra kullanılmaz ya da gerekçeye iner. "Peregrin", "benefik", "malefik", "sekt" okur cümlesinde tek başına durmaz.
- **Yasak sözcükler ve klişeler:** enerji, kozmik, evren (özne olarak: "evren sana…"), titreşim, kader, ruh eşi, mutlaka, kesinlikle, asla, şanssız, uğursuz, felaket. Ayrıca "yıldızlar diyor ki", "gezegenler hizalanıyor", "Merkür retrosu her şeyi bozar" türü kalıplar. Denetim betiği bunları sayar.
- **Yasak içerik:** Ölüm, hastalık, kaza, boşanma, iflas tahmini yok. Sağlık, hukuk ya da yatırım tavsiyesi yok. Tutulma, Satürn ve Plüton anlatımında korku dili yok.

---

## 4. Kart anatomisi

### 4.1 Doğum haritası gezegen kartı (`Y.natalPlanet`)

**Bugünkü sıra** (`yorum.js` → `natalPlanet`): `P[k].core` (genel tanım) → burç kalıbı (`SIGN.light/shadow`) → `PS[k][burç]` → ev tanımı (`HOUSE.long`) → onur (`dignityTxt`) → sekt (`SECT`) → yöneticilik ("…evin alanına taşır") → geri hareket → açılar (kalıp cümle) → gözlem sorusu.

**Yeni sıra:**

1. **Açılış (1–2 cümle, olasılık kipi).** Burç × ev × en güçlü koşul (onur ya da 1° altındaki açı) birleşerek yazılır. Kaynak: `PS[k][burç]` cümlesinin özü ve ev alanı. Kalıbı yan yana koymak yetmez; tek cümlede kaynaşmalıdır.
2. **Gövde (2–4 cümle).** Burcun ve evin bu gezegende nasıl çalıştığı; armağan ve gölge.
3. **Sıkı açı paragrafı (varsa, orb < 1°).** İki gezegen çiftine özgü metin (yeni `NATAL_PAIR` tablosu, bkz. 5).
4. **Koşul cümlesi (gerekiyorsa tek cümle).** Onur, sekt ve geri hareketin okura ne anlama geldiği, 2.4'teki hiyerarşiyle.
5. **Gözlem sorusu.** `P[k].ask`; mümkünse burca ya da eve göre çeşitlenir.
6. **Gerekçe katmanı (`Gerekçeyi göster`).** Genel tanım (`P[k].core`'un kısaltılmışı), teknik durum (onur ve skor, sekt, köşe/ardıl/düşen ev), yönettiği evler ve 1–4° arası açıların kısa listesi.

**Kod sözleşmesi (önerilen):** `natalPlanetParts(n, k)` adında yeni bir fonksiyon `{ lead, body: [], pair: '', cond: '', ask, why: [] }` döndürür. `natalPlanet(n, k)` geriye dönük uyumluluk için bunları birleştirir (Rapor ve diğer çağıranlar bozulmasın). `app.js` → `natalCardHtml` okur katmanını `<p>`, gerekçeyi Sentez'deki desenle (`.stz-btn` / `.stz-why`) basar. Tekrar engeli için `natalPlanetParts(n, k, seen)` imzası: `seen` aynı harita için ev ve burç anlatımlarının hangi kartta verildiğini tutar.

**Örnek: önce/sonra.** Ay Akrep'te, 2. evde, düşüşte, gece haritasının sekt ışığı, Satürn'le 0,5° kare.

Bugün (kısaltılmış, 170+ kelime):
> Ay haritanın gündelik, bedensel ve duygusal tabanıdır: güvende hissetmek için neye ihtiyaç duyduğun… Senin haritanda Akrep burcunda yoğun, derin ve stratejik bir nitelik kazanır; gölgede gizli, kontrolcü ve tavizsiz olabilir. Duygular derin, yoğun ve çoğu zaman gizli yaşanır; güven kolay verilmez… 2. evde; bu ev kaynaklarındır… Ay Akrep burcunda düşüşte: değeri kolay görülmez… Gece haritasında sekt ışığı Ay'dır: hayatın yönünü en çok o belirler… Satürn ile kare (0,5°): Duygusal ihtiyaçlar ile sorumluluk ve sınır arasında sürtünme var…

Hedef (okur katmanı, ~120 kelime):
> Duygularını derinde ve kendine saklayarak yaşıyor olabilirsin; güvende hissetmek senin için çoğu zaman elindekileri, parayı ve kaynakları sağlam tutmakla bağlantılı. Güven kolay verilmeyebilir, ama verildiğinde uzun soluklu olur.
>
> Ay'ın Satürn'le neredeyse tam karesi haritanın ana temalarından biri: rahatlamayı hak edilmesi gereken bir şey gibi görmeye, yorgunken bile sorumluluğu bırakmamaya eğilimli olabilirsin. Armağanı zor zamanda dağılmayan bir dayanıklılık; gölgesi ihtiyacını kimseye söylememek.
>
> Gece doğduğun için haritanın dayandığı ışık Ay: duygusal ritmine kulak verdiğinde işlerin daha kolay yürüdüğünü fark edebilirsin.
>
> Gözlem sorusu: Yorulduğunda ya da incindiğinde ilk neye sarılıyorsun, ve bu seni gerçekten besliyor mu?

Gerekçe katmanı:
> Ay, Akrep 13°, 2. ev (ardıl ev). Düşüşte (burç gücü −4). Gece haritasının sekt ışığı. 10. evi yönetir. Açılar: Satürn kare 0,5°, MC üçgen 1,5°, Uranüs sekstil 2,0°.

### 4.2 Harita özeti (`Y.natalSummary`)
- Yükselen paragrafında "hayatın genel yönünü bu gezegenin durumu belirler" yerine 2.4'teki rol dili kullanılır.
- Sekt paragrafı kesin hüküm vermez: "Satürn haritanın en zorlayıcı etkisidir" → "Satürn'ün işaret ettiği alan en çok emek isteyen alan olabilir". Satürn ya da Mars kendi evinde veya yücelimdeyse bu cümle o bilgiyle birleşir.
- Talih ve Ruh Noktası tanımları her haritada aynı; tanım gerekçeye iner, okura yalnızca onun haritasındaki yer ve anlamı kalır.

### 4.3 Transit kartı (`Y.explain`, `case 'transit'`)
**Bugünkü yapı:** `PAIR[transit][natal]` (açı türünden bağımsız) + `TONE[transit][conj|hard|soft]` + geçiş notu (`PASS`).

**Sorun:** `PAIR` metinlerinin çoğu sert açı diliyle yazılmış ve üçgende de aynen kullanılıyor (örn. `PAIR.Saturn.Mercury`).

**Kural:**
- `PAIR` girdileri açı türüne göre üçe ayrılır: `{ conj, hard, soft }`. Eski tek metinli girdiler geçiş döneminde `hard` sayılır.
- Kod: `const pair = PAIR[b] && PAIR[b][t]; const lead = typeof pair === 'string' ? pair : pair && (pair[k] || pair.hard);` (kuinkunks `kindOf` ile `adj` döner; ayrı metin yoksa `hard` kullanılır.)
- Gövdenin ilk cümlesi manşetin yönünü taşır. Manşet `app.js` → `VERBS[hedef][0|1|2]` ile açı türüne göre seçiliyor (0 kavuşum, 1 sert, 2 akışlı); gövde de aynı türe göre seçilmeli.
- `TONE` cümlesi gövdeyi tekrar etmez; transit gezegeninin o açı türündeki genel karakterini tek cümleyle verir.
- `bodyRuleContext` ("Satürn senin haritanda 1., 11. ve 12. evleri yönetir…") okur katmanına girebilir, ama ev adları parantez içinde listelenmez; en ilgili tek alan seçilir.

### 4.4 Diğer katmanlar
- **Güneş ve Ay dönüşü** (`returnReading`, `srText`, `lrText`): yıl ya da ay için tek bir ana tema cümlesiyle açılır. Katman listesi (çerçeve, yönetici, köşeler…) gerekçeye iner.
- **Zaman lordları** (`ZR`, `FIRDAR`, profeksiyon `HOUSE[].year`): dönemin adı değil, dönemin okura sorusu öne çıkar ("Bu dönemde neyi kalıcı hâle getiriyorsun?").
- **Deneysel** (harmonik, persona, drakonik, Uranyen, sentez): "gözlem hipotezi" tonu korunur; az sınanmış teknik olduğu açıkça söylenir (karar defterindeki karar). Bu katmanlarda olasılık kipi oranı daha da yüksek olmalı.
- **Rapor kartı başlıkları** ("Dönüşüm dönemi", "Kader dönemi", "Belirsizlik dönemi"): karar defterine göre hitap eden biçimde yeniden yazılması onaylı, henüz yapılmadı. "Kader" yasak sözcük listesinde.

---

## 5. Yazılacak yeni metinler

| Tablo | İçerik | Adet | Öncelik |
|---|---|---|---|
| `NATAL_PAIR[a][b] = { conj, hard, soft }` | doğum haritasında iki gezegen arası sıkı açı paragrafı (Güneş…Plüton + Yükselen, MC; sıra bağımsız, `a` önce gelen) | 10 gezegen için 45 çift × 3 = 135; köşelerle +60 | 1 |
| `PAIR[transit][natal]` → `{ conj, hard, soft }` | mevcut 90 girdinin açı türüne göre ayrılması | 90 × 3 = 270 (mevcut metin `hard` olarak kalır, 180 yeni) | 2 |
| `FALL_TXT`, `DETR_TXT`, `DOM_TXT`, `EXALT_TXT` | gezegene özgü onur cümleleri (7 klasik gezegen) | 28 | 1 |
| `RETRO_TXT[k]` | gezegene özgü geri hareket cümlesi (Merkür…Plüton, Kiron) | 9 | 1 |
| `SECT` | 2.4'e göre yeniden yazım | 12 | 1 |
| `P[k].lead` (yok) | kart açılışlarında kullanılacak kısa bağlayıcı ifadeler | gerekirse | 3 |
| Rapor kartı başlıkları | `rapor.js` | ~10 | 3 |

**NATAL_PAIR yazım kalıbı (her girdi 2–3 cümle):**
1. İki ilkenin bu açıdaki ilişkisi, okurun gündelik hayatında nasıl görünebileceği (olasılık kipi).
2. "Armağanı …; gölgesi …" (mevcut `PAIR` metinlerindeki iyi kalıp, korunur).
3. İsteğe bağlı somut bir sahne ("toplantıda söz almadan önce…").

Aynı çiftin üç türü aynı kelimelerle başlamaz.

---

## 6. Önce düzeltilecek hatalar

1. **Kısırdöngü cümlesi.** `natalPlanet` içinde gezegen kendi bulunduğu evi de yönetiyorsa "X. evin konularını X. evin alanına taşır" çıkıyor (30 haritada 24 kez). Kendi evi listeden çıkarılır; kalan yoksa cümle yazılmaz. Kendi evini yönetiyorsa ayrı bir cümle: "Kendi yönettiği evde durduğu için bu alanın meselelerini doğrudan ve kendi koşullarında taşır."
2. **SECT çelişkisi.** `SECT.night.Moon` ve `SECT.day.Sun` "hayatın yönünü en çok o belirler" diyor; `natalSummary` aynı şeyi harita yöneticisi için söylüyor. 2.4'e göre düzeltilir.
3. **Kesin "en zorlayıcı" hükmü.** `SECT.night.Saturn`, `SECT.day.Mars` ve `natalSummary`.
4. **Transit gövde–manşet uyumsuzluğu.** 4.3.
5. **Ortak düşüş cümlesi.** `dignityTxt` düşüş, zarar ve gezgin dalları gezegene özgü tablolara bağlanır.

---

## 7. Çalışma yöntemi

1. **Oku:** bu belge, karar defteri, ilgili tablo (`yorum.js` satır numaraları değişebilir; `grep -n "const PAIR"` gibi arayın).
2. **Yaz, küçük partilerle:** bir tablo ya da bir gezegen grubu, commit başına en fazla ~30 metin. Her partiyi bitirince ölç.
3. **Ölç:** `node tools/yorum-denetim.js 30` (gerekirse `npm i astronomy-engine` ya da `NODE_PATH` ile). Sonucu commit mesajına yaz.
4. **Sına:** en az şu haritalarda metni gözle oku: gündüz ve gece haritası; kendi evinde, yücelimde, düşüşte, zararda gezegen; geri Merkür; aynı evde 3+ gezegen; sıkışmış burçlu Placidus haritası (yüksek enlem); doğum saati bilinmeyen harita (`noTime`).
5. **Yayınla:** değişiklik doğrudan `main`'e (kullanıcı tercihi, ayrı dal yok). `sw.js` içindeki `VER` sürümünü bir artır; yoksa ziyaretçiler eski metni önbellekten görür. `node --check yorum.js app.js` geçmeden gönderme.
6. **Kaydet:** yapısal bir karar alındıysa (yeni tablo, yeni kart sırası) karar defterine tek satır ekle.

**Dokunulmayacaklar:** `engine.js` hesapları (Swiss Ephemeris'e karşı doğrulandı), manşet seçim mantığı (karar defterindeki manşet önceliği), kart okuyucu (`initDecks`) ve "kaydırma yok, kart kart" kuralı.

---

## 8. Kabul ölçütleri

`tools/yorum-denetim.js 30` çıktısında:

| Ölçüt | Taban (4 Aralık 2026) | Hedef |
|---|---|---|
| Aynı haritada tekrar eden cümle | 261 (metnin %5,3'ü) | 0 |
| Olasılık kipi içeren cümle oranı | %18,6 | ≥ %45 (okur katmanında) |
| Kısırdöngü cümlesi | 24 | 0 |
| 220 kelimeyi aşan kart | 33 / 450 | 0 (yeni bütçeyle hedef ≤ 170) |
| Yasak sözcük | 0 | 0 |

Gözle okuma listesi (her kart için):
- [ ] İlk cümle iş arkadaşına aktarılabilir mi?
- [ ] İlk cümle bu haritaya özgü mü (başka bir haritada aynen çıkamaz mı)?
- [ ] Manşet ve gövde aynı yöne mi bakıyor?
- [ ] En sıkı açı kartta en çok yeri alıyor mu?
- [ ] Armağan ve gölge birlikte var mı?
- [ ] Teknik terimler okur katmanında açıklanmış ya da gerekçeye inmiş mi?
- [ ] Gözlem sorusu var mı ve tek soru mu?

---

## 9. Karar bekleyenler (kullanıcıya sorulacak)

- **Terimler:** okur katmanında "benefik/malefik" yerine "iyilik getiren / emek isteyen gezegen" mi, yoksa Türkçe gelenek terimi "sa'd / nahs" ya da "iyicil / kötücül" mü?
- **Gerekçe katmanı:** Doğum haritası kartlarında Sentez'deki "Gerekçeyi göster" deseni mi, yoksa kart okuyucuda ayrı bir "teknik" kartı mı?
- **Gözlem soruları:** gezegen başına tek soru mu kalsın, yoksa burca ya da eve göre çeşitlensin mi (en fazla 10 × 12 = 120 soru)?
