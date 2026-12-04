/* Semaname — doğum yeri listesi: 81 il, büyük ilçeler ve dünya şehirleri.
 * Satır biçimi: "Ad|enlem|boylam|saat dilimi (IANA, boşsa Europe/Istanbul)|takma adlar". Saat farkı tarihe göre Intl ile hesaplanır. */
(function () {
  const TR = `Adana|37.00|35.32
Adıyaman|37.76|38.28
Afyonkarahisar|38.76|30.54|||Afyon
Ağrı|39.72|43.05
Aksaray|38.37|34.03
Amasya|40.65|35.83
Ankara|39.93|32.86
Antalya|36.90|30.71
Ardahan|41.11|42.70
Artvin|41.18|41.82
Aydın|37.85|27.85
Balıkesir|39.65|27.89
Bartın|41.64|32.34
Batman|37.88|41.13
Bayburt|40.26|40.23
Bilecik|40.14|29.98
Bingöl|38.88|40.50
Bitlis|38.40|42.11
Bolu|40.74|31.61
Burdur|37.72|30.29
Bursa|40.18|29.07
Çanakkale|40.15|26.41
Çankırı|40.60|33.62
Çorum|40.55|34.95
Denizli|37.78|29.09
Diyarbakır|37.91|40.23
Düzce|40.84|31.16
Edirne|41.68|26.56
Elazığ|38.67|39.22
Erzincan|39.75|39.49
Erzurum|39.90|41.27
Eskişehir|39.78|30.52
Gaziantep|37.07|37.38|||Antep
Giresun|40.91|38.39
Gümüşhane|40.46|39.48
Hakkâri|37.58|43.74|||Hakkari
Hatay|36.20|36.16|||Antakya
Iğdır|39.92|44.05
Isparta|37.76|30.56
İstanbul|41.01|28.98|||Istanbul
İzmir|38.42|27.14|||Izmir
Kahramanmaraş|37.58|36.94|||Maraş
Karabük|41.20|32.62
Karaman|37.18|33.23
Kars|40.60|43.10
Kastamonu|41.38|33.78
Kayseri|38.73|35.48
Kırıkkale|39.85|33.51
Kırklareli|41.74|27.22
Kırşehir|39.15|34.16
Kilis|36.72|37.12
Kocaeli|40.77|29.94|||İzmit
Konya|37.87|32.48
Kütahya|39.42|29.98
Malatya|38.35|38.31
Manisa|38.61|27.43
Mardin|37.31|40.74
Mersin|36.80|34.63|||İçel
Muğla|37.22|28.36
Muş|38.74|41.49
Nevşehir|38.62|34.71
Niğde|37.97|34.68
Ordu|40.98|37.88
Osmaniye|37.07|36.25
Rize|41.02|40.52
Sakarya|40.78|30.40|||Adapazarı
Samsun|41.29|36.33
Siirt|37.93|41.94
Sinop|42.03|35.15
Sivas|39.75|37.02
Şanlıurfa|37.16|38.80|||Urfa
Şırnak|37.52|42.46
Tekirdağ|40.98|27.51
Tokat|40.31|36.55
Trabzon|41.00|39.72
Tunceli|39.11|39.55
Uşak|38.68|29.41
Van|38.49|43.38
Yalova|40.65|29.27
Yozgat|39.82|34.81
Zonguldak|41.46|31.80
Kadıköy, İstanbul|40.99|29.03
Üsküdar, İstanbul|41.02|29.02
Beşiktaş, İstanbul|41.04|29.01
Şişli, İstanbul|41.06|28.99
Fatih, İstanbul|41.02|28.95
Beyoğlu, İstanbul|41.03|28.98
Bakırköy, İstanbul|40.98|28.87
Bahçelievler, İstanbul|40.99|28.85
Esenyurt, İstanbul|41.03|28.67
Başakşehir, İstanbul|41.09|28.80
Pendik, İstanbul|40.88|29.23
Kartal, İstanbul|40.89|29.19
Maltepe, İstanbul|40.93|29.15
Ataşehir, İstanbul|40.99|29.12
Ümraniye, İstanbul|41.02|29.12
Sarıyer, İstanbul|41.17|29.05
Beylikdüzü, İstanbul|41.00|28.64
Avcılar, İstanbul|40.98|28.72
Küçükçekmece, İstanbul|41.00|28.78
Bağcılar, İstanbul|41.03|28.86
Gaziosmanpaşa, İstanbul|41.07|28.91
Eyüpsultan, İstanbul|41.05|28.93
Zeytinburnu, İstanbul|41.00|28.90
Sultanbeyli, İstanbul|40.97|29.27
Tuzla, İstanbul|40.82|29.30
Çekmeköy, İstanbul|41.03|29.18
Silivri, İstanbul|41.07|28.25
Büyükçekmece, İstanbul|41.02|28.58
Esenler, İstanbul|41.04|28.88
Güngören, İstanbul|41.02|28.88
Kâğıthane, İstanbul|41.08|28.97
Beykoz, İstanbul|41.13|29.10
Adalar, İstanbul|40.87|29.09
Çankaya, Ankara|39.90|32.86
Keçiören, Ankara|39.98|32.86
Yenimahalle, Ankara|39.97|32.80
Mamak, Ankara|39.93|32.92
Etimesgut, Ankara|39.95|32.68
Sincan, Ankara|39.97|32.58
Polatlı, Ankara|39.58|32.15
Beypazarı, Ankara|40.17|31.92
Karşıyaka, İzmir|38.46|27.11
Bornova, İzmir|38.47|27.22
Buca, İzmir|38.39|27.18
Konak, İzmir|38.42|27.13
Bayraklı, İzmir|38.46|27.16
Çiğli, İzmir|38.50|27.07
Karabağlar, İzmir|38.39|27.12
Gaziemir, İzmir|38.32|27.13
Menemen, İzmir|38.61|27.07
Torbalı, İzmir|38.16|27.36
Çeşme, İzmir|38.32|26.30
Bergama, İzmir|39.12|27.18
Ödemiş, İzmir|38.23|27.97
Tire, İzmir|38.09|27.74
Aliağa, İzmir|38.80|26.97
Alanya, Antalya|36.54|32.00
Manavgat, Antalya|36.79|31.44
Kaş, Antalya|36.20|29.64
Bodrum, Muğla|37.04|27.43
Marmaris, Muğla|36.85|28.27
Fethiye, Muğla|36.62|29.12
Milas, Muğla|37.32|27.78
Kuşadası, Aydın|37.86|27.26
Nazilli, Aydın|37.91|28.33
Söke, Aydın|37.75|27.41
Didim, Aydın|37.38|27.27
Tarsus, Mersin|36.92|34.89
Silifke, Mersin|36.38|33.93
Anamur, Mersin|36.08|32.84
Ceyhan, Adana|37.03|35.82
Kozan, Adana|37.45|35.82
Ereğli, Konya|37.51|34.05
Akşehir, Konya|38.36|31.42
Beyşehir, Konya|37.68|31.73
Karadeniz Ereğli, Zonguldak|41.28|31.42|||Ereğli
Safranbolu, Karabük|41.25|32.69
Bandırma, Balıkesir|40.35|27.97
Edremit, Balıkesir|39.59|27.02
Ayvalık, Balıkesir|39.32|26.69
Gebze, Kocaeli|40.80|29.43
Darıca, Kocaeli|40.77|29.38
Gölcük, Kocaeli|40.72|29.82
Çorlu, Tekirdağ|41.16|27.80
Çerkezköy, Tekirdağ|41.29|28.00
Lüleburgaz, Kırklareli|41.40|27.36
Mudanya, Bursa|40.38|28.88
İnegöl, Bursa|40.08|29.51
Gemlik, Bursa|40.43|29.15
Orhangazi, Bursa|40.49|29.31
Karacabey, Bursa|40.21|28.36
İskenderun, Hatay|36.59|36.17
Siverek, Şanlıurfa|37.76|39.32
Viranşehir, Şanlıurfa|37.23|39.76
Bafra, Samsun|41.57|35.91
Çarşamba, Samsun|41.20|36.73
Ünye, Ordu|41.13|37.28
Fatsa, Ordu|41.03|37.50
Akçaabat, Trabzon|41.02|39.60
Of, Trabzon|40.95|40.26
Nizip, Gaziantep|37.01|37.79
Tosya, Kastamonu|41.02|34.04
Elbistan, Kahramanmaraş|38.20|37.19
Afşin, Kahramanmaraş|38.25|36.91
Develi, Kayseri|38.39|35.49
Turgutlu, Manisa|38.50|27.70
Akhisar, Manisa|38.92|27.84
Salihli, Manisa|38.48|28.14
Soma, Manisa|39.19|27.61
Bor, Niğde|37.89|34.56
Cizre, Şırnak|37.33|42.19
Silvan, Diyarbakır|38.14|41.01
Kızıltepe, Mardin|37.19|40.59
Midyat, Mardin|37.42|41.37
Patnos, Ağrı|39.23|42.86
Ergani, Diyarbakır|38.27|39.76
Doğubayazıt, Ağrı|39.55|44.08
Akyazı, Sakarya|40.68|30.62
Erbaa, Tokat|40.70|36.57
Niksar, Tokat|40.59|36.95
Turhal, Tokat|40.39|36.08
Suşehri, Sivas|40.16|38.09
Gürün, Sivas|38.72|37.28
Bolvadin, Afyonkarahisar|38.71|31.05
Sandıklı, Afyonkarahisar|38.46|30.27
Tavşanlı, Kütahya|39.54|29.50
Gediz, Kütahya|39.05|29.42
Lapseki, Çanakkale|40.34|26.69
Biga, Çanakkale|40.23|27.24
Keşan, Edirne|40.85|26.63
Uzunköprü, Edirne|41.27|26.69
Lefkoşa|35.19|33.38|Asia/Nicosia|Nicosia,KKTC
Girne|35.34|33.32|Asia/Nicosia|Kyrenia,KKTC
Gazimağusa|35.12|33.94|Asia/Nicosia|Famagusta,KKTC`;
  const W = `Londra|51.51|-0.13|Europe/London|London
Edinburgh|55.95|-3.19|Europe/London
Manchester|53.48|-2.24|Europe/London
Birmingham|52.49|-1.89|Europe/London
Dublin|53.35|-6.26|Europe/Dublin
Paris|48.86|2.35|Europe/Paris
Marsilya|43.30|5.37|Europe/Paris|Marseille
Lyon|45.76|4.84|Europe/Paris
Brüksel|50.85|4.35|Europe/Brussels|Brussels
Amsterdam|52.37|4.90|Europe/Amsterdam
Berlin|52.52|13.41|Europe/Berlin
Münih|48.14|11.58|Europe/Berlin|Munich,München
Hamburg|53.55|9.99|Europe/Berlin
Köln|50.94|6.96|Europe/Berlin|Cologne
Frankfurt|50.11|8.68|Europe/Berlin
Stuttgart|48.78|9.18|Europe/Berlin
Düsseldorf|51.23|6.78|Europe/Berlin
Dortmund|51.51|7.47|Europe/Berlin
Essen|51.46|7.01|Europe/Berlin
Hannover|52.37|9.74|Europe/Berlin
Nürnberg|49.45|11.08|Europe/Berlin|Nuremberg
Bremen|53.08|8.80|Europe/Berlin
Viyana|48.21|16.37|Europe/Vienna|Vienna,Wien
Zürih|47.38|8.54|Europe/Zurich|Zurich
Cenevre|46.20|6.14|Europe/Zurich|Geneva
Roma|41.90|12.50|Europe/Rome|Rome
Milano|45.46|9.19|Europe/Rome|Milan
Napoli|40.85|14.27|Europe/Rome|Naples
Madrid|40.42|-3.70|Europe/Madrid
Barselona|41.39|2.17|Europe/Madrid|Barcelona
Lizbon|38.72|-9.14|Europe/Lisbon|Lisbon
Kopenhag|55.68|12.57|Europe/Copenhagen|Copenhagen
Stockholm|59.33|18.07|Europe/Stockholm|Stokholm
Oslo|59.91|10.75|Europe/Oslo
Helsinki|60.17|24.94|Europe/Helsinki
Varşova|52.23|21.01|Europe/Warsaw|Warsaw
Prag|50.08|14.44|Europe/Prague|Prague
Budapeşte|47.50|19.04|Europe/Budapest|Budapest
Bükreş|44.43|26.10|Europe/Bucharest|Bucharest
Sofya|42.70|23.32|Europe/Sofia|Sofia
Atina|37.98|23.73|Europe/Athens|Athens
Selanik|40.64|22.94|Europe/Athens|Thessaloniki
Belgrad|44.79|20.45|Europe/Belgrade|Belgrade
Saraybosna|43.86|18.41|Europe/Sarajevo|Sarajevo
Üsküp|42.00|21.43|Europe/Skopje|Skopje
Priştine|42.66|21.17|Europe/Belgrade|Pristina
Tiran|41.33|19.82|Europe/Tirane|Tirana
Zagreb|45.81|15.98|Europe/Zagreb
Ljubljana|46.06|14.51|Europe/Ljubljana
Bratislava|48.15|17.11|Europe/Bratislava
Kiev|50.45|30.52|Europe/Kyiv|Kyiv,Kyev
Moskova|55.76|37.62|Europe/Moscow|Moscow
Sankt Petersburg|59.93|30.34|Europe/Moscow|Saint Petersburg
Minsk|53.90|27.57|Europe/Minsk
Riga|56.95|24.11|Europe/Riga
Vilnius|54.69|25.28|Europe/Vilnius
Tallinn|59.44|24.75|Europe/Tallinn
Tiflis|41.72|44.79|Asia/Tbilisi|Tbilisi
Erivan|40.18|44.51|Asia/Yerevan|Yerevan
Bakü|40.41|49.87|Asia/Baku|Baku
Taşkent|41.30|69.24|Asia/Tashkent|Tashkent
Almatı|43.24|76.89|Asia/Almaty|Almaty
Astana|51.17|71.43|Asia/Almaty
Bişkek|42.87|74.59|Asia/Bishkek|Bishkek
Aşkabat|37.95|58.38|Asia/Ashgabat|Ashgabat
Tahran|35.69|51.39|Asia/Tehran|Tehran
Tebriz|38.08|46.29|Asia/Tehran|Tabriz
Bağdat|33.31|44.37|Asia/Baghdad|Baghdad
Erbil|36.19|44.01|Asia/Baghdad|Hewlêr
Şam|33.51|36.29|Asia/Damascus|Damascus
Halep|36.20|37.16|Asia/Damascus|Aleppo
Beyrut|33.89|35.50|Asia/Beirut|Beirut
Kudüs|31.77|35.21|Asia/Jerusalem|Jerusalem
Tel Aviv|32.09|34.78|Asia/Jerusalem
Amman|31.95|35.93|Asia/Amman
Riyad|24.71|46.68|Asia/Riyadh|Riyadh
Cidde|21.54|39.17|Asia/Riyadh|Jeddah
Mekke|21.39|39.86|Asia/Riyadh|Mecca
Medine|24.47|39.61|Asia/Riyadh|Medina
Kuveyt|29.38|47.99|Asia/Kuwait|Kuwait
Doha|25.29|51.53|Asia/Qatar
Dubai|25.20|55.27|Asia/Dubai
Abu Dabi|24.45|54.38|Asia/Dubai|Abu Dhabi
Muskat|23.59|58.41|Asia/Muscat|Muscat
Sana|15.37|44.19|Asia/Aden|Sanaa
Kahire|30.04|31.24|Africa/Cairo|Cairo
İskenderiye|31.20|29.92|Africa/Cairo|Alexandria
Trablus|32.89|13.19|Africa/Tripoli|Tripoli
Tunus|36.81|10.18|Africa/Tunis|Tunis
Cezayir|36.75|3.06|Africa/Algiers|Algiers
Kazablanka|33.57|-7.59|Africa/Casablanca|Casablanca
Rabat|34.02|-6.84|Africa/Casablanca
Lagos|6.52|3.38|Africa/Lagos
Nairobi|-1.29|36.82|Africa/Nairobi
Addis Ababa|9.03|38.74|Africa/Addis_Ababa
Johannesburg|-26.20|28.05|Africa/Johannesburg
Cape Town|-33.92|18.42|Africa/Johannesburg|Kapstadt
Mogadişu|2.05|45.32|Africa/Mogadishu|Mogadishu
Hartum|15.50|32.56|Africa/Khartoum|Khartoum
Dakar|14.72|-17.47|Africa/Dakar
Accra|5.60|-0.19|Africa/Accra
Delhi|28.61|77.21|Asia/Kolkata|Yeni Delhi
Mumbai|19.08|72.88|Asia/Kolkata|Bombay
Karaçi|24.86|67.01|Asia/Karachi|Karachi
İslamabad|33.68|73.05|Asia/Karachi|Islamabad
Lahor|31.55|74.34|Asia/Karachi|Lahore
Dakka|23.81|90.41|Asia/Dhaka|Dhaka
Kabil|34.53|69.17|Asia/Kabul|Kabul
Bangkok|13.76|100.50|Asia/Bangkok
Singapur|1.35|103.82|Asia/Singapore|Singapore
Kuala Lumpur|3.14|101.69|Asia/Kuala_Lumpur
Cakarta|-6.21|106.85|Asia/Jakarta|Jakarta
Manila|14.60|120.98|Asia/Manila
Hanoi|21.03|105.85|Asia/Ho_Chi_Minh
Ho Chi Minh|10.82|106.63|Asia/Ho_Chi_Minh|Saygon
Hong Kong|22.32|114.17|Asia/Hong_Kong
Şanghay|31.23|121.47|Asia/Shanghai|Shanghai
Pekin|39.90|116.41|Asia/Shanghai|Beijing
Guangzhou|23.13|113.26|Asia/Shanghai|Kanton
Taipei|25.03|121.57|Asia/Taipei
Seul|37.57|126.98|Asia/Seoul|Seoul
Tokyo|35.68|139.65|Asia/Tokyo
Osaka|34.69|135.50|Asia/Tokyo
Sidney|-33.87|151.21|Australia/Sydney|Sydney
Melbourne|-37.81|144.96|Australia/Melbourne
Perth|-31.95|115.86|Australia/Perth
Auckland|-36.85|174.76|Pacific/Auckland
New York|40.71|-74.01|America/New_York|Nev York
Washington|38.91|-77.04|America/New_York
Boston|42.36|-71.06|America/New_York
Atlanta|33.75|-84.39|America/New_York
Miami|25.76|-80.19|America/New_York
Toronto|43.65|-79.38|America/Toronto
Montreal|45.50|-73.57|America/Toronto
Chicago|41.88|-87.63|America/Chicago
Houston|29.76|-95.37|America/Chicago
Dallas|32.78|-96.80|America/Chicago
Denver|39.74|-104.99|America/Denver
Phoenix|33.45|-112.07|America/Phoenix
Los Angeles|34.05|-118.24|America/Los_Angeles
San Francisco|37.77|-122.42|America/Los_Angeles
Seattle|47.61|-122.33|America/Los_Angeles
Las Vegas|36.17|-115.14|America/Los_Angeles
Vancouver|49.28|-123.12|America/Vancouver
Mexico City|19.43|-99.13|America/Mexico_City|Meksiko
Havana|23.11|-82.37|America/Havana
Bogota|4.71|-74.07|America/Bogota
Lima|-12.05|-77.04|America/Lima
Santiago|-33.45|-70.67|America/Santiago
Buenos Aires|-34.60|-58.38|America/Argentina/Buenos_Aires
Sao Paulo|-23.55|-46.63|America/Sao_Paulo|São Paulo
Rio de Janeiro|-22.91|-43.17|America/Sao_Paulo|Rio
Caracas|10.48|-66.90|America/Caracas`;
  const fold = s => String(s || '').replace(/İ/g, 'i').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').replace(/[âÂ]/g, 'a').replace(/[îÎ]/g, 'i').replace(/[ûÛ]/g, 'u').replace(/[^a-z0-9, ]/g, '').replace(/\s+/g, ' ').trim();
  const parse = (txt, tr) => txt.split('\n').map(l => { const p = l.split('|'); const name = p[0]; return { name, lat: +p[1], lon: +p[2], zone: p[3] || 'Europe/Istanbul', tr, key: fold(name), alt: (p[4] || '').split(',').filter(Boolean).map(fold), prov: tr && name.includes(',') ? 0 : 1 }; });
  const ALL = parse(TR, true).concat(parse(W, false));
  // Dakikalık UTC farkı: IANA bölgesinde, o yerel tarih ve saat için (geçmiş yaz saati dahil)
  const dtf = {};
  function offAt(zone, ms) {
    const f = dtf[zone] || (dtf[zone] = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const o = {}; for (const p of f.formatToParts(new Date(ms))) o[p.type] = +p.value;
    return (Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - Math.floor(ms / 1000) * 1000) / 60000;
  }
  function tzHours(zone, dateStr, timeStr) {
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || ''), t = /^(\d{1,2}):(\d{2})/.exec(timeStr || '12:00');
    if (!d) return null;
    try {
      const local = Date.UTC(+d[1], +d[2] - 1, +d[3], t ? +t[1] : 12, t ? +t[2] : 0);
      let off = offAt(zone, local); off = offAt(zone, local - off * 60000);
      return Math.round(off / 60 * 100) / 100;
    } catch (e) { return null; }
  }
  const byKey = new Map(); for (const c of ALL) { byKey.set(c.key, c); for (const a of c.alt) if (!byKey.has(a)) byKey.set(a, c); }
  function find(text) {
    const k = fold(text); if (!k) return null;
    const hit = byKey.get(k); if (hit) return hit;
    // "Kadıköy" yazıldıysa ve tek eşleşme varsa
    const part = ALL.filter(c => c.key.split(',')[0].trim() === k);
    if (part.length === 1) return part[0];
    // il adı öncelikli
    return part.find(c => c.prov) || null;
  }
  function suggest(text, n) {
    const k = fold(text); if (k.length < 1) return [];
    const sc = [];
    for (const c of ALL) {
      const first = c.key.split(',')[0].trim();
      let s = -1;
      if (c.key === k || first === k) s = 0; else if (c.key.startsWith(k)) s = 1; else if (c.alt.some(a => a.startsWith(k))) s = 2; else if (first.split(' ').some(w => w.startsWith(k))) s = 3; else if (k.length >= 3 && c.key.includes(k)) s = 4;
      if (s >= 0) sc.push([s * 2 + (c.prov ? 0 : 1) + (c.tr ? 0 : 0.5), c]);
    }
    sc.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name, 'tr'));
    return sc.slice(0, n || 8).map(x => x[1]);
  }
  window.SemPlaces = { all: ALL, find, suggest, fold, tzHours };
})();
