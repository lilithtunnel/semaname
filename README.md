# Semaname

Doğum haritası, geçişler, güneş dönüşü ve kayıtlı tahmin günlüğü. Hesaplar tamamen tarayıcıda çalışır; sunucuya veri gönderilmez.

## Çalıştırma
Bu klasörü herhangi bir statik barındırmaya (GitHub Pages, Cloudflare Pages, Netlify) yükle. `index.html` giriş sayfasıdır. Yerelde denemek için:

    python3 -m http.server 8000

## Gizlilik
- Sayfa boş açılır, örnek veri yoktur. "Hesapla" ile girdiğin doğum bilgisi yalnızca bu tarayıcının yerel belleğinde durur; depoya ve sunucuya gitmez.
- Günlük ve olay kayıtları yalnızca kullanıcının kendi tarayıcısında (localStorage) tutulur. Tarayıcı verisi silinirse kayıtlar gider; "Yedek" bölümünden düzenli yedek al.
- Kişisel kayıt dosyaları (`seed.js`, yedek `.json` dosyaları) `.gitignore` ile depo dışında tutulur. Bunları depoya ekleme.

## Dosyalar
- `engine.js`: hesap motoru (astronomy-engine tabanlı)
- `yorum.js`: yorum metinleri
- `lab.js`: doğrulama, permütasyon testi, rektifikasyon ve seçim katmanı
- `satranc.js`: Genel ve Kişisel satranç sekmelerinin tahtası (28 Ay menzili + 36 dekan); saf hesap ve SVG
- `app.js`: arayüz
- `lib/`: astronomy-engine (MIT lisanslı) yerel kopyası

## Lisans
Henüz lisans eklenmedi; lisans yoksa tüm haklar saklıdır. Açık kaynak yapmak istersen bir `LICENSE` dosyası ekle.

## Kullanım
- Mobilde alt çubuk (Genel, Kişisel, Araçlar, Ayarlar). Ayarlar paneli: doğum bilgilerim, yedek, yazı boyutu, koyu tema, okuma biçimi (Kart kart / Düz liste), teknik sekmeler (Uzman). Masaüstünde aynı panel "Görünüm" düğmesiyle açılır.
- Doğum bilgisi formu Kişisel grubundaki "Hesapla" (veri girildikten sonra "Bilgilerim") sekmesindedir; Ayarlar'da yalnızca yedek ile teknik açıklamalar kalır; yöntem anlatımı Teknik açıklamalar sekmesindedir.
- Doğum yeri yazarken il, ilçe ve dünya şehirleri önerilir; enlem, boylam ve doğum tarihindeki UTC farkı (geçmiş yaz saati dahil) kendiliğinden dolar.
- Genel sekmelerdeki kartlar görsel olarak paylaşılabilir (kişisel veri içermez).
- Ana ekrana eklenebilir ve çevrimdışı açılır (`manifest.webmanifest`, `sw.js`). Dosyalar değişince `sw.js` içindeki `VER` değerini artır.
- Kullanıcı testi protokolü: `KULLANICI-TESTI.md`.
