# Yorum Bible: uygulama durumu ve kararlar (5 Aralık 2026)

Bu belge `YORUM-BIBLE.md`'nin (ve Project'teki `claude/yorum-bible.md`'nin) 2.7, 2.8, 2.9, 8 ve 9. bölümlerini tamamlar. Çelişki olursa bu belge geçerlidir. Bible'ın yedi seviye, puan tablosu ve dil kuralları aynen geçerli kalır.

## 1. Karara bağlananlar (bible 9'daki açık sorular)

| Soru | Karar |
|---|---|
| Terimler | okur katmanında "iyicil (iyilik getiren)" ve "kötücül (emek isteyen)"; kod böyle |
| Gerekçe katmanı | Sentez'deki "Gerekçeyi göster" deseni (kart okuyucuda ayrı teknik kart yok) |
| Gözlem soruları | gezegen × burç tablosu (`ASK`) |
| Sekiz evre (2.9a) | evet, 6. seviye sekiz evre olarak yazılır; adlar sitedeki Ay evresi adlarıdır |
| Derece sembolü (2.9b) | evet, yalnız Deneysel'de, özgün metinlerle, "gözlem hipotezi" tonunda |
| Düğüm, Kiron, Yükselen, MC hız sırası | Düğüm Jüpiter ile Satürn arasında, Kiron Satürn ile Uranüs arasında; Yükselen ve MC yavaş uçta (referans) |
| Puan tablosu | bible 2.7'deki ağırlıklar 30 harita ölçümüyle korundu; tek ek kural: orb < 1° açının ilk kartı en az "eşlikçi" olur |

## 2. Koda girenler

- `rankSignals(n)`: puan, sınıf (ana tema 3, eşlikçi 5, ayrıntı), gerekçe; sonuç `n._rank` içinde önbellekte.
- `natalPlanetParts(n, k, ranked)`: sınıfa göre kart; ana tema açı paragrafı ≤ 120 kelime; kart 170 kelimeyi aşarsa önce `sg`, sonra `dn` gerekçeye taşınır ("Ayrıntı:"). Son gerekçe satırı "Kart sırası: …".
- `themesPara(n)`: harita özetinin ilk paragrafı ("Haritanın üç ana teması").
- Seviye 2, 4: `ELEMENT_PAIR` (10), `MODALITY_PAIR` (6), `ASPECT_DYN` (6), `signLevel`.
- Seviye 5–7: `SPEED_ORDER`, `aspectPhase`, `PHASE8_NAME`, `PHASE8_TXT`, `dynamicLine`, `levelsWhy`. Yaklaşan/ayrılan, motorun `a.applying` değerinden okunur; bağımsız göreli hız kuralıyla 1071 rastgele açıda 0 fark.
- Transit: `PAIR_CONJ` (6 transit gezegeni × 15 hedef = 90 kavuşum metni); sert ve akışlı açılar mevcut `PAIR`/`alt` metnini kullanır.
- Rapor kartı başlıkları açı türüne göre hitap eden cümleler (`BODYP[k].h`); istasyon ve tutulma başlıkları olasılık kipinde.
- Yasak sözcük taraması `app.js`'te yapıldı ("Kader Çarkı" tarot kart adı olarak kaldı).
- Sınama: `tools/aci-sinama.js` (11 test + 60 haritada motor/göreli hız tutarlılığı), `tools/yorum-denetim.js 30`.

## 3. Ölçüm tabanı (30 harita, 480 kart)

| Ölçüt | Eski taban | Şimdi |
|---|---|---|
| Aynı haritada tekrar eden cümle | 261 | 0 |
| Olasılık kipi oranı | %18,6 | %55,2 |
| Kısırdöngü cümlesi | 24 | 0 |
| 220 kelimeyi aşan kart | 33 / 450 | 0 |
| 170 kelimeyi aşan kart | (ölçülmüyordu) | 1 / 360 (171 kelime) |
| Yasak sözcük | 0 | 0 |
| Tam 3 ana tema | (yok) | 30 / 30 |
| Ana tema açı paragrafı | (yok) | ort. 81, en çok 107 kelime |

## 4. Açık kalanlar

- `NATAL_PAIR` (135 + 60 metin), onur ve geri hareket tabloları: bu çalışmada yazılmadı; bible 5'teki öncelik sırası geçerli.
- Derece sembolleri (`SABIAN_DEG[1..360]`): yazım sürüyor, bölüm 5.
- `YORUM-BIBLE.md` ana metni (repo ve Project) hâlâ 2.7 öncesi taban ölçümlerini ve "karar bekliyor" ifadelerini taşır; ana metne bu belge işlenecek.

## 5. Sabian derece katmanı: yazım kuralları

- Dizin `d = ⌊ayrım⌋ + 1` (bible 2.9b); yalnız Deneysel sekmede ve yalnız orb < 1° ana tema açılarında gösterilir.
- Metinler özgündür; Jones ya da Rudhyar'ın yayımlı metinleri kopyalanmaz ya da yakın çevrilmez. Telif durumu incelenmedi, hukuki görüş değildir.
- Ton: "gözlem hipotezi", olasılık kipi, geçmiş yaşam ve kader dili yok.
- Beşli diziler hâlinde, commit başına en fazla ~30 metin.

## 6. Kademe 1 · İç cephen (5 Aralık 2026)

- DURUM: siteden kaldırıldı (5 Aralık 2026), şimdilik defter olarak duruyor; sayfaya bağlı değil. Yeniden açmak için a22e7b5 commit'indeki index.html, app.js ve sw.js bağlantıları geri alınır. Dosyalar: `kademe.js` (seçim ve metin kurma), `kademe-banka.js` (Ortak Anlam Bankası verisi, üretilmiştir), kaynak `tools/kaynak/anlam-bankasi.md`; yeniden üretmek için `node tools/banka-uret.js`.
- Dokuz persona haritası dokuz iç yan; her yanda üç rol: kendisi (persona gezegeni), dışarı çıkışı (persona Yükselen'i), iç zemini (persona Ay'ı; Ay yanında atlanır). Her rolde doğum haritasındaki 12 noktayla 3° içindeki en sıkı kavuşum, kare ya da karşıt seçilir; aynı çift ve aynı başlık açılışı bir haritada bir kez kullanılır.
- Kart: başlık (bankadan), cümle 1 (yan + temas türü + bankadaki ilişki), cümle 2 (sahne), cümle 3 (persona noktasının doğum evi → alan, burcu → üslup; tekrarlarda kısa bağ), soru; gerekçe katmanında adlar, orb, konum ve öteki temaslar.
- Saat bilinmiyorsa Yükselen rolü, MC hedefi ve alan cümlesi üretilmez.
- Ölçüm: `node tools/kademe-denetim.js 60` (yasak sözcük 0, okur katmanında teknik terim 0, soru tam 1, tekrar eden cümle 1/677). Bankadan gelen: 3 başlık 3 kelime, bazı başlıklar aynı iki sözcükle açılıyor ("İşinde …", "İnsanlar seni …").
- Açık: alanın hangi noktadan geleceği (şimdi persona noktasının doğum evi), kare ve karşıtta bankadaki ilişki cümlesinin yönü, haritada ortalama 13 rolün boş kalması.
