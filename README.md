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
- `app.js`: arayüz
- `lib/`: astronomy-engine (MIT lisanslı) yerel kopyası

## Lisans
Henüz lisans eklenmedi; lisans yoksa tüm haklar saklıdır. Açık kaynak yapmak istersen bir `LICENSE` dosyası ekle.
