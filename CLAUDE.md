# Semaname

Statik site (Cloudflare Workers statik dosyaları, semaname.com). Hesap motoru `engine.js`, yorum metinleri `yorum.js`, arayüz `app.js`.

- Yorum metni yazmadan, değiştirmeden ya da düzeltmeden önce `YORUM-BIBLE.md`'yi oku; işi bitince `node tools/yorum-denetim.js 30` ile ölç.
- Değişiklikler doğrudan `main`'e gider (ayrı dal yok). Her yayından önce `node tools/surum.js` çalıştır (sw.js sürümünü ve index.html betik adreslerindeki ?v= değerini birlikte artırır).
- `engine.js` hesapları Swiss Ephemeris'e karşı doğrulandı; yorum işi için dokunma.
- Gönderimden önce: `node --check engine.js yorum.js app.js`.
- Yayında görünmemesi gereken dosyalar `.assetsignore`'da tutulur. `index.html`'deki satır içi tema betiği değişirse `_headers` içindeki CSP `sha256` değerini de güncelle.
