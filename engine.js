/* AstroCore — Semaname hesap motoru (v0.1)
 * Gezegen konumları: astronomy-engine (VSOP87/ELP, ~1 yay dakikası), görünür (apparent) geosentrik,
 * gerçek ekinoks ve ekliptik (tropikal). Evler, partlar, dignity'ler ve zaman lordu teknikleri bu dosyada.
 * Hem tarayıcıda (window.AstroCore) hem Node'da (require) çalışır.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('astronomy-engine'));
  else root.AstroCore = factory(root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';

  // ---------------------------------------------------------------- temel yardımcılar
  const DEG = Math.PI / 180, RAD = 180 / Math.PI;
  const norm = x => ((x % 360) + 360) % 360;
  const sdiff = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
  const TROPICAL_YEAR = 365.24219;
  const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
  const utFromDate = d => (d.getTime() - J2000_MS) / 86400000;
  const dateFromUt = ut => new Date(J2000_MS + ut * 86400000);
  const T = ut => A.MakeTime(ut);
  const signOf = lon => Math.floor(norm(lon) / 30);

  const settings = { node: 'true', zrYear: 360, firdarYear: 365.2425, hsys: 'P' };
  function configure(o) { Object.assign(settings, o || {}); }

  // ---------------------------------------------------------------- isimler ve semboller
  const SIGNS = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];
  const SIGN_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map(g => g + '︎');
  const NAMES = {
    Sun: 'Güneş', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter',
    Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton', NorthNode: 'Kuzey Ay Düğümü',
    SouthNode: 'Güney Ay Düğümü', Lilith: 'Lilith', Chiron: 'Kiron', ASC: 'Yükselen', MC: 'Tepe Noktası', DSC: 'Alçalan', IC: 'Dip Noktası',
    Fortune: 'Talih Noktası', Spirit: 'Ruh Noktası', AriesPoint: 'Koç noktası',
    Cupido: 'Kupido', Hades: 'Hades', Zeus: 'Zeus', Kronos: 'Kronos', Apollon: 'Apollon', Admetos: 'Admetos', Vulkanus: 'Vulkanus', Poseidon: 'Poseidon'
  };
  const SHORT = {
    Sun: 'Güneş', Moon: 'Ay', Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter',
    Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton', NorthNode: 'K. Düğüm',
    SouthNode: 'G. Düğüm', Lilith: 'Lilith', Chiron: 'Kiron', ASC: 'ASC', MC: 'MC', Fortune: 'Talih', Spirit: 'Ruh', AriesPoint: 'Koç n.',
    Cupido: 'Kupido', Hades: 'Hades', Zeus: 'Zeus', Kronos: 'Kronos', Apollon: 'Apollon', Admetos: 'Admetos', Vulkanus: 'Vulkanus', Poseidon: 'Poseidon'
  };
  const GLYPH = {
    Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅',
    Neptune: '♆', Pluto: '♇', NorthNode: '☊', SouthNode: '☋', Lilith: '⚸', Chiron: '⚷', ASC: 'AC', MC: 'MC', Fortune: '⊗', Spirit: ''
  };
  for (const k in GLYPH) if (GLYPH[k].length === 1) GLYPH[k] += '︎';

  const ASPECTS = [
    { key: 'conj', angle: 0, name: 'Kavuşum', glyph: '☌', orb: 8, kind: 'conj' },
    { key: 'sext', angle: 60, name: 'Sekstil', glyph: '⚹', orb: 5, kind: 'soft' },
    { key: 'sq', angle: 90, name: 'Kare', glyph: '□', orb: 7, kind: 'hard' },
    { key: 'tri', angle: 120, name: 'Üçgen', glyph: '△', orb: 7, kind: 'soft' },
    { key: 'opp', angle: 180, name: 'Karşıt', glyph: '☍', orb: 8, kind: 'hard' },
    { key: 'qx', angle: 150, name: 'Kuinkunks', glyph: '⚻', orb: 3, kind: 'minor' }
  ];
  const ASP = Object.fromEntries(ASPECTS.map(a => [a.key, a]));

  // ---------------------------------------------------------------- geleneksel tablolar
  const RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const MODERN_RULER = { 7: 'Pluto', 10: 'Uranus', 11: 'Neptune' };
  const EXALT = { Sun: [0, 19], Moon: [1, 3], Mercury: [5, 15], Venus: [11, 27], Mars: [9, 28], Jupiter: [3, 15], Saturn: [6, 21] };
  // Doroteus üçlük yöneticileri: [gündüz, gece, katılımcı]
  const TRIP = { 0: ['Sun', 'Jupiter', 'Saturn'], 1: ['Venus', 'Moon', 'Mars'], 2: ['Saturn', 'Mercury', 'Jupiter'], 3: ['Venus', 'Mars', 'Moon'] };
  // Mısır sınırları (terms/bounds): [yönetici, bitiş derecesi]
  const TERMS = [
    [['Jupiter', 6], ['Venus', 12], ['Mercury', 20], ['Mars', 25], ['Saturn', 30]],
    [['Venus', 8], ['Mercury', 14], ['Jupiter', 22], ['Saturn', 27], ['Mars', 30]],
    [['Mercury', 6], ['Jupiter', 12], ['Venus', 17], ['Mars', 24], ['Saturn', 30]],
    [['Mars', 7], ['Venus', 13], ['Mercury', 19], ['Jupiter', 26], ['Saturn', 30]],
    [['Jupiter', 6], ['Venus', 11], ['Saturn', 18], ['Mercury', 24], ['Mars', 30]],
    [['Mercury', 7], ['Venus', 17], ['Jupiter', 21], ['Mars', 28], ['Saturn', 30]],
    [['Saturn', 6], ['Mercury', 14], ['Jupiter', 21], ['Venus', 28], ['Mars', 30]],
    [['Mars', 7], ['Venus', 11], ['Mercury', 19], ['Jupiter', 24], ['Saturn', 30]],
    [['Jupiter', 12], ['Venus', 17], ['Mercury', 21], ['Saturn', 26], ['Mars', 30]],
    [['Mercury', 7], ['Jupiter', 14], ['Venus', 22], ['Saturn', 26], ['Mars', 30]],
    [['Mercury', 7], ['Venus', 13], ['Jupiter', 20], ['Mars', 25], ['Saturn', 30]],
    [['Venus', 12], ['Jupiter', 16], ['Mercury', 19], ['Mars', 28], ['Saturn', 30]]
  ];
  const CHALDEAN = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
  const FACE_SEQ = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'];
  const CLASSICAL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  const ZR_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
  const FIRDAR_DAY = [['Sun', 10], ['Venus', 8], ['Mercury', 13], ['Moon', 9], ['Saturn', 11], ['Jupiter', 12], ['Mars', 7], ['NorthNode', 3], ['SouthNode', 2]];
  const FIRDAR_NIGHT = [['Moon', 9], ['Saturn', 11], ['Jupiter', 12], ['Mars', 7], ['Sun', 10], ['Venus', 8], ['Mercury', 13], ['NorthNode', 3], ['SouthNode', 2]];

  function termRuler(lon) {
    const s = signOf(lon), d = norm(lon) - s * 30;
    for (const [p, end] of TERMS[s]) if (d < end) return p;
    return TERMS[s][4][0];
  }
  const faceRuler = lon => FACE_SEQ[Math.floor(norm(lon) / 10) % 7];

  function dignities(planet, lon, isDay) {
    const s = signOf(lon), d = norm(lon) - s * 30;
    const out = { domicile: RULER[s] === planet, exalt: false, trip: false, term: termRuler(lon) === planet, face: faceRuler(lon) === planet, detriment: RULER[(s + 6) % 12] === planet, fall: false };
    if (EXALT[planet]) { out.exalt = EXALT[planet][0] === s; out.fall = (EXALT[planet][0] + 6) % 12 === s; }
    const tr = TRIP[s % 4];
    out.trip = (isDay ? tr[0] : tr[1]) === planet;
    out.tripPart = tr[2] === planet;
    let score = 0;
    if (out.domicile) score += 5; if (out.exalt) score += 4; if (out.trip) score += 3; if (out.term) score += 2; if (out.face) score += 1;
    out.peregrine = !(out.domicile || out.exalt || out.trip || out.term || out.face);
    if (out.detriment) score -= 5; if (out.fall) score -= 4; if (out.peregrine) score -= 5;
    out.score = score;
    out.termRuler = termRuler(lon); out.faceRuler = faceRuler(lon); out.ruler = RULER[s];
    out.exaltRuler = Object.keys(EXALT).find(p => EXALT[p][0] === s) || null;
    out.tripRulers = tr;
    void d;
    return out;
  }

  // ---------------------------------------------------------------- Kiron tablosu
  /* Kiron (2060 Chiron) görünür geosentrik boylamı, 1900-01-01 00:00 UT'den itibaren 8 günde bir, 0,01° biriminde (Swiss Ephemeris seas_18) */
  const CHIRON_JD0 = 2415020.5, CHIRON_STEP = 8, CHIRON_B64 = 'ImV5Zc1lHGZlZqhm4mYVZz5nX2d1Z4Fng2d7Z2lnTmcrZwJn0mafZmlmMmb9ZcplnWV0ZVNlOmUqZSRlJmUzZUllaGWQZcBl+GU3ZnxmxmYVZ2dnvGcTaGtowmgZaW1pv2kMalVqmWrWagtrOWtfa3trj2uZa5lrkGt+a2RrQmsZa+xqumqHalNqH2rvacJpm2l7aWJpUWlJaUppVGlnaYNpqGnUaQhqQmqCashqEWtea61r/mtQbKFs8mxAbYtt020VblNuim66buNuBG8cbyxvMm8wbyVvEm/3btVurW6AblFuH27tbbxtjW1jbT5tH20Hbfds8GzxbPtsDW0obUptdW2mbd1tGm5bbqBu6W40b4BvzG8YcGJwq3DwcDJxb3GmcddxAnIlckFyVHJgcmJyXXJPcjpyHXL7cdNxp3F4cUhxGHHpcL5wlnBzcFdwQnA0cC5wMHA7cE5waHCKcLRw43AZcVNxknHUcRlyYHKncu9yNnN8c79z/nM6dHF0o3TOdPN0EXUndTV1PHU6dTF1IHUIdep0x3SfdHN0RXQXdOlzvXOUc29zT3M2cyRzGXMVcxpzJnM7c1ZzeXOic9FzBXQ+dHt0u3T9dEB1hHXIdQp2S3aJdsN2+XYqd1Z3fHebd7N3xHfNd893yXe8d6h3jndud0l3IHf1dsh2nHZwdkZ2IHb/deN1zXW+dbZ1tnW+dc1143UAdiR2TnZ9drF26XYkd2J3oXfidyJ4YnigeNx4FXlKeXt5pnnMeex5BnoYeiR6KHoleht6CnrzedZ5tHmOeWV5OnkPeeR4uniUeHF4U3g7eCl4HngaeB54KHg6eFN4cniYeMJ48ngmeV15l3nUeRF6TnqLesd6AXs5e217nXvIe+57D3wpfD18SnxQfFB8SHw6fCV8C3zse8h7oXt4e057JHv7etR6sXqSenh6ZHpWek96T3pXemV6enqVerd63noKezt7b3ule957GXxUfI98yXwBfTd9an2ZfcR96n0LfiZ+O35JflF+Un5MfkB+Ln4Wfvl9132yfYt9Yn05fRB96nzGfKZ8i3x1fGZ8XXxafF98anx8fJR8s3zXfP98LX1efZJ9yH0Afjl+cn6qfuF+FX9Hf3Z/oH/Gf+d/A4AYgCeAMIAzgC+AJIAUgP5/43/Df6B/en9Sfyp/An/cfrh+mH58fmV+U35JfkR+Rn5Pfl5+dH6QfrF+134CfzF/Yn+Wf8x/A4A6gHCApoDZgAqBOIFigYiBqYHEgdqB6oH0gfiB9YHtgd6ByYGwgZKBcIFMgSWB/oDXgLCAjYBsgE+AN4AlgBmAEoATgBmAJ4A6gFSAc4CXgL+A64AbgU2BgYG2geuBIYJVgoeCt4Lkgg6DM4NUg3CDh4OXg6KDp4Olg56DkIN9g2WDSYMogwWD34K5gpKCbYJJgiiCC4Lygd+B0YHKgciBzYHZgeuBAoIfgkGCaIKSgsCC8IIig1aDioO+g/GDIoRShH6Ep4TNhO6ECoUghTKFPYVChUKFO4UvhR6FB4XrhMyEqoSFhGCEOoQUhPGDz4Oyg5mDhYN2g22Da4Nug3iDiIOeg7qD2oP/gyiEVISDhLSE5oQZhUuFfYWuhd2FCYYyhleGeIaUhquGvYbJhs+Gz4bKhr6GroaYhn6GYIY+hhuG9YXQhauFh4VmhUiFL4UahQqFAYX9hACFCIUXhSuFRYVkhYiFr4XahQiGN4ZohpqGzIb9hi2HW4eHh6+H1If1hxGIKYg7iEeITohPiEuIQIgxiByIA4jlh8WHood9h1iHM4cQh++G0Ya3hqGGkYaHhoKGhIaLhpmGrIbFhuKGBYcrh1WHgYewh+CHEYhCiHKIoojPiPqII4lIiWiJhYmdia+JvInEicWJwYm4iamJlYl9iWCJQIkeifqI1YixiI2IbIhOiDOIHogNiAGI/If8hwOIEIgiiDmIVoh3iJ2IxYjxiB+JTol+ia6J3okNijuKZoqOirOK04rwigiLG4soizCLM4swiyeLGYsFi+6K0oqzipGKbYpJiiSKAYrgicGJp4mQiX+Jc4ltiWyJcol+iY+JponCieKJBoouilmKhoq1iuSKFItEi3KLn4vKi/KLF4w4jFWMbYyAjI6Ml4yajJeMj4yBjG+MWIw8jB6M/IvZi7WLkYtti0yLLYsSi/uK6YrditaK1YraiuWK9YoLiyaLRotqi5GLu4vnixWMRYx0jAMAMgBeAIkAsQDWAPcAFAEtAUEBTwFYAVwBWgFSAUUBMwEdAQIB5ADDAKAAfABXADQAEwCUjHiMYYxPjEGMOow4jD2MR4xXjGyMhowFACgATwB4AKQA0gABATABXwGNAboB5QENAjICUwJxAooCngKtArYCugK5ArICpgKUAn4CZAJGAiUCAwLfAboBlwF1AVYBOgEjARABAgH6APgA+wAFARQBKQFDAWEBhAGqAdMB/wEsAlsCigK4AucCEwM+A2cDjAOuA8sD5QP5AwkEEwQYBBcEEQQFBPQD3gPEA6cDhgNkA0ADHAP4AtYCtgKaAoICbwJhAlgCVQJYAmECcAKEAp0CuwLeAgMDLANYA4UDswPiAxEEPwRsBJcEwATmBAgFJgVABVUFZQVwBXUFdQVvBWQFVAU+BSUFCAXnBMUEoQR9BFkENwQXBPoD4QPNA78DtgOyA7UDvQPMA98D+AMWBDgEXQSGBLEE3gQNBTwFawWZBccF8gUbBkEGZAaDBp0GswbDBs8G1QbVBtAGxQa2BqEGiAZrBkoGKAYEBuAFvAWZBXkFWwVCBS4FHwUVBREFEwUbBSkFPAVVBXIFlAW5BeIFDQY6BmkGmAbHBvYGJAdPB3kHoAfDB+IH/gcUCCUIMgg4CDkINQgrCBwIBwjuB9IHsgePB2sHRgciB/8G3gbBBqcGkgaCBncGcwZ1BnwGiQacBrUG0gbzBhkHQQdtB5oHyQf4BygIVwiFCLII3AgDCScJRwljCXsJjQmaCaIJowmgCZYJhwl0CVsJPwkfCfwI2AizCI4IawhJCCsIEQj7B+oH3wfaB9sH4gfvBwIIGgg3CFgIfgimCNII/wgvCV4Jjwm+Ce0JGgpFCm4Kkgq0CtEK6Qr8CgoLEwsVCxILCgv8CugK0Aq0CpQKcQpNCigKAgreCbwJnQmCCWwJWwlPCUkJSglQCV0JbwmHCaMJxQnqCRMKPwptCpwKzQr+Ci4LXguMC7gL4QsHDCkMRwxhDHUMhAyODJEMjwyHDHoMZwxPDDMMFAzxC8wLpwuBC1wLOQsaC/4K5grUCsgKwQrBCscK0wrlCv0KGQs7C2ALiQu1C+QLFAxFDHcMqAzZDAgNNQ1fDYYNqg3JDeQN+g0KDhUOGg4ZDhIOBQ7zDdwNwA2gDX4NWQ0zDQwN5wzDDKIMhgxtDFoMTQxGDEUMSgxVDGcMfgybDLwM4gwLDTgNZw2XDckN/A0uDmAOkA6/DuoOEw84D1kPdQ+ND54Pqw+xD7EPqw+gD44PeA9cDz0PGg/1Ds4Opw6BDlwOOg4cDgMO7w3gDdgN1g3bDeYN9w0ODioOTA5xDpsOyA74DikPXA+QD8QP9w8oEFgQhhCwENcQ+RAYETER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HmH7YNBgnmBoYC9g9l+9X4hfWF8uXwxf817jXt5e417zXgxfMF9dX5Nf0V8XYGNgtWAMYWZhxGEkYoVi5mJGY6VjAGRYZKxk+WRAZYBluGXmZQtmJ2Y3Zj5mOmYsZhRm82XMZZ1lamU0Zf1kxmSRZGFkNmQSZPdj5GPaY9pj5GP4YxZkPGRsZKNk4WQmZXFlwWUUZmtmxGYeZ3hn0mcqaH9o0WgeaWZpqGnjaRZqQWpjanxqimqPaotqfWpmakdqIGr0acNpj2laaSZp82jEaJpodmhaaEVoOmg4aD9oUGhpaItotmjoaCJpYWmnafBpPmqPauFqNWuJa91rLmx9bMlsEG1SbY9txG3ybRhuNm5KblZuWW5SbkNuK24MbuZtu22MbVptJ231bMRsl2xubExsMWwdbBJsD2wVbCRsPGxcbIRss2zpbCVtZm2rbfRtQG6NbtxuKm94b8NvDHBScJNwz3AGcTVxXnF/cZdxqHGwca9xpXGUcXtxW3E1cQtx3XCscHtwS3AdcPJvzG+sb5NvgW93b3VvfG+Lb6Nvwm/obxZwSnCDcMFwA3FIcZBx2XEjcmxytHL6cj5zfXO5c+9zH3RJdGx0h3SbdKZ0qnSldJl0hXRqdEl0I3T4c8tznHNtcz9zE3Prcshyq3KUcoVyfnJ+coZyl3Kvcs9y9XIic1VzjHPIcwh0SnSOdNN0GXVedaF14nUgdlp2j3bAdup2Dncrd0F3UHdWd1Z3TXc9dyZ3CXfndsB2lXZpdjt2Dnbidbp1lXV1dVt1SHU8dTh1O3VGdVh1cnWSdbp153UZdk92inbIdgd3SXeKd8x3DHhLeId4wHj1eCR5T3l0eZJ5qnm6ecN5xXnAebN5oHmGeWd5Q3kbefF4xXiZeG54RXggeP534nfMd713tHezd7p3x3fcd/h3G3hDeHB4o3jZeBJ5TnmMecp5CXpHeoN6vnr1eil7WHuCe6d7xnvfe/F7/HsAfP1783vje8x7sHuPe2l7QXsXe+x6wnqZenN6UXozeht6CXr+efp5/XkHehh6L3pOenJ6m3rKevx6Mntre6V74XsdfFh8k3zLfAF9NH1jfY19sn3Rfet9/n0KfhB+D34Hfvl95X3Lfax9iX1jfTt9EX3ofL98mXx2fFh8PnwqfB18FnwWfB18K3w/fFp8e3yhfMx8+3wufWR9m33UfQ5+SH6Afrd+7H4df0t/dX+af7p/1H/of/V//X/9f/d/63/Zf8F/pH+Df19/OH8Qf+d+v36ZfnZ+V348fid+GH4Pfgx+EX4cfi1+RX5jfod+r37bfgx/P390f6t/4n8agFGAhoC6gOuAGIFBgWaBhoGggbWBw4HMgc6ByYG/ga6BmIF9gV6BO4EVge6Ax4CfgHqAVoA3gBuABYD0f+l/5X/nf/B/AIAVgDGAUoB3gKKAz4AAgTSBaIGegdSBCoI+gnCCoILNgvaCGoM6g1WDaoN5g4KDhYOCg3mDaoNWgzyDHoP9gtiCsoKLgmWCP4IcgvyB4IHJgbeBq4GlgaaBrYG6gc6B54EGgiqCUoJ+gq2C3oIRg0WDeoOug+GDEoRChG6EloS7hNuE9YQLhRuFJYUphSeFH4URhf6E5YTJhKmEhYRghDqEFITvg8yDq4OPg3eDZINXg1CDT4NVg2GDcoOKg6eDyYPvgxmER4R3hKiE24QOhUGFc4WkhdKF/oUmhkqGaoaFhpuGrIa2hruGuoazhqaGlIZ9hmKGQoYghvyF1oWxhYyFaYVIhSuFE4X/hPGE6YTnhOuE9oQGhRyFOIVYhX2FpoXRhQCGMIZihpSGxob3hieHVYeAh6iHzIfshweIHoguiDqIP4g/iDmILYgciAaI64fNh6uHiIdjhz6HGYf2htWGuIafhouGfIZzhnCGc4Z8hoyGoIa7htqG/YYlh0+HfYesh9yHDog/iG+In4jMiPeIHolCiWKJfomUiaaJsYm3ibiJsomniZeJgoloiUuJKokHieOIvoiZiHaIVog4iB+ICoj7h/GH7Yfvh/eHBYgZiDKIUIhyiJmIwojviB2JTYl9ia6J3okMijmKZIqLiq+Kz4rrigKLE4sfiyaLJ4siixiLCYv0ituKvoqeinyKWIozig+K7InLia6JlIl/iW+JZIlfiWGJaIl1iYiJoIm9id6JBIotiliKhoq1iuSKFItEi3KLn4vJi/CLFIw1jFCMZ4x5jIaMjYyPjIuMgYxyjF+MRowqjAuM6YvFi6GLfItZizmLG4sBi+uK2orPisqKyorRit2K74oGiyKLQ4toi5CLu4voixaMRYx1jAQAMgBfAIkAsADUAPQAEAEoAToBRwFPAVEBTgFFATcBIwEMAfAA0QCvAIwAaABEACEAAACCjGeMUYxAjDSMLowujDSMP4xRjGeMg4wDACcATgB5AKUA0wACATEBYAGOAboB5AEMAjACUQJtAoUClwKlAq0CsAKtAqUClwKFAm0CUgIzAhIC7wHLAacBhAFjAUQBKQETAQEB9QDuAO4A8wD+AA4BJAE/AV8BggGpAdMB/wEtAlwCiwK5AucCEwM+A2UDigOrA8cD3wPzAwEECgQNBAsEAwT2A+QDzQOyA5QDcwNQAywDCAPlAsMCpAKJAnICYAJTAkwCSwJQAloCagJ/ApoCuQLcAgMDLANYA4YDtAPjAxIEQARsBJYEvgTjBAQFIQU6BU4FXQVmBWoFaAVhBVQFQwUtBRIF9ATTBLAEjARoBEUEIwQEBOkD0QO/A7EDqgOoA6wDtgPFA9oD9AMTBDYEXASFBLEE3gQNBTwFawWZBcUF8AUYBj4GXwZ9BpYGqga6BsQGyAbHBsEGtQakBo4GdAZWBjUGEgbuBcoFpwWFBWUFSQUxBR4FEAUIBQYFCQUSBSIFNgVQBW4FkQW3BeAFDAY5BmgGlwbGBvQGIQdMB3UHmwe9B9sH9QcKCBoIJQgqCCoIJAgZCAgI8wfZB7sHmwd4B1QHLwcLB+kGyQatBpQGgAZyBmkGZgZpBnIGgQaVBq8GzQbvBhUHPgdqB5cHxgf1ByUIVAiBCK0I1gj8CB8JPglZCW8JgAmLCZEJkgmMCYIJcQlcCUMJJgkFCeIIvgiZCHUIUggyCBUI/AfnB9gHzwfLB84H1gflB/gHEggwCFIIeAihCM0I+wgqCVkJiQm4CecJEwo9CmQKiAqoCsMK2grsCvgK/woAC/wK8griCs4KtAqXCncKVAowCgoK5gnCCaEJgwlqCVUJRQk7CTcJOAlACU4JYgl7CZkJuwnhCQoKNgpkCpQKxAr0CiQLUwuAC6sL0wv4CxkMNgxNDGAMbgx2DHgMdAxrDFwMSAwvDBIM8gvPC6oLhAtfCzsLGQv7CuAKygq6Cq8KqgqrCrMKwArTCuwKCgssC1ILfAuoC9YLBgw3DGgMmQzJDPcMIw1MDXINlA2yDcsN3w3uDfcN+g33De8N4A3NDbUNmA13DVQNLw0JDeMMvgycDHwMYQxKDDkMLQwnDCgMLww8DE8MZwyFDKcMzQz3DCQNUw2EDbUN5w0ZDkoOeQ6mDtEO+A4bDzsPVQ9qD3oPhQ+JD4cPgA9zD2APSA8rDwsP6A7CDpwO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81YMVzBXXleWV9dXIFhwWMdYJFmFWepZU1q9Widbklv8W2RcyVwqXYVd210pXnBerV7hXgtfKV89X0RfQV8yXxlf9l7LXppeY14pXu5dtV1+XU1dIl3/XOVc1VzPXNRc5Fz+XCNdUV2IXcddD15cXrBeCV9mX8dfKWCNYPFgVWG2YRZicWLIYhpjZWOpY+RjFmQ/ZF5kcmR7ZHpkbmRYZDlkEWTjY7BjeWNBYwlj02KhYnRiT2IxYh1iEmIRYhtiLmJLYnJioWLZYhhjXmOqY/tjUWSqZAVlYmW/ZRtmd2bQZiVnd2fDZwloSGh/aK5o1GjxaANpDGkKaf9o6mjNaKhofGhMaBdo4merZ3dnRmcaZ/Rm1Wa/ZrJmrmazZsJm2mb8ZiZnWGeRZ9FnF2hiaLFoBGlYaa5pBWpbarBqA2tSa51r42skbF1skGy6bNxs9WwFbQttCG37bOZsyWylbHtsTGwabOZrs2uAa1FrJmsCa+NqzWq/arpqvmrLauFqAGsma1VrimvGawdsTWyXbORsM22DbdRtJG5zbr9uCG9Nb41vyG/8bylwTnBrcIBwjHCPcIlwe3BkcEdwI3D5b8tvm29pbzhvCG/bbrJuj25zbl5uUW5NblFuXm5zbpButW7hbhRvTW+Lb81vE3BbcKZw8XA9cYhx0XEXclpymXLUcghzNnNdc31zlXOlc61zrHOjc5JzenNbczZzDXPgcrFygXJSciRy+nHUcbRxmnGIcX1xenGAcY1xo3HAceVxEHJCcnlytHL0cjdzfHPCcwl0UHSWdNl0G3VYdZF1xnX0dRx2PnZYdmt2dnZ5dnR2aHZUdjp2GXb0dcp1nnVwdUJ1FXXqdMN0oHSDdG10XXRVdFV0XXRsdIN0oXTGdPJ0I3VZdZN10HUQdlJ2lXbZdht3XHebd9d3D3hDeHF4mni9eNh47Xj7eAB5/3j2eOZ4z3izeJF4anhBeBV46He8d5F3aXdFdyZ3DXf6du526nbtdvd2CXcid0J3aHeUd8R3+nczeG94rXjseCx5bHmqeed5IXpYeot6uXriegV7Ins4e0d7T3tQe0p7PXsqexB78XrOeqZ6fXpSeid6/HnUebB5j3l0eV55T3lHeUd5TXlbeXB5i3mtedR5AXoyemd6n3raehZ7U3uQe8x7B3xAfHV8p3zVfP18IX0+fVZ9Zn1wfXN9b31lfVR9PX0gff982nyzfIl8X3w1fA586HvHe6p7k3uCe3d7dHt3e4F7knuqe8h77HsVfEN8dXyqfOF8Gn1VfY99yX0Cfjl+bX6efsx+9H4XfzV/TX9ff2p/b39tf2R/VX9BfyZ/B3/lfr9+l35ufkV+HX74fdZ9uX2gfY19gH16fXt9gn2RfaV9wH3hfQd+Mn5hfpN+yH7+fjZ/b3+nf95/FIBHgHeApIDMgO+ADYEmgTiBRYFLgUqBQ4E2gSOBC4HugMyAqICBgFqAMoALgOV/w3+lf4t/d39pf2F/X39kf3B/gn+bf7l/3H8EgDGAYICTgMiA/YA0gWuBoIHVgQeCNoJigoqCrYLLguSC94IEgwuDDIMGg/uC6YLTgreCmIJ1gk+CKIIBgtqBtYGTgXSBWoFFgTWBK4EogSuBNYFFgVuBd4GZgb6B6YEWgkeCeYKuguOCGINMg3+DsIPfgwqEMoRVhHOEjISghK6EtoS3hLOEqISYhIOEaYRLhCmEBYTfg7iDkoNtg0uDLIMRg/qC6oLfgtqC3ILkgvKCBoMgg0CDZIOMg7iD54MYhEqEfoSyhOWEF4VHhXWFoIXHheqFCIYihjaGRIZNhk+GTIZDhjSGIIYHhuqFyYWmhYCFWoU1hRCF7oTOhLOEnISKhH+EeYR5hICEjISfhLeE1YT4hB6FSIV2haWF14UJhjyGboafhs+G/IYmh02HcIeOh6iHvIfLh9WH2IfVh82Hv4esh5SHeIdYhzaHEYfshsaGooaAhmCGRIYthhuGDoYHhgaGC4YXhiiGP4Zchn2GoobLhveGJYdWh4eHuIfqhxqISYh2iKCIx4jpiAiJIok2iUaJT4lTiVKJSok9iSuJFIn5iNqIuIiUiG+ISogmiASI5IfIh7CHnYePh4iHhoeKh5WHpYe7h9aH9ocaiEKIbYiaiMmI+ogqiVuJi4m5ieaJD4o2ilmKd4qRiqaKtorAisWKxIq9irGKn4qJim6KUIovigyK54nDiZ+JfIlciUCJKIkUiQaJ/oj7iP6ICIkXiSyJRolliYiJr4nZiQWKNIpjipSKxIrziiGLTYt3i52LwIvei/mLDowejCmMLowujCiMHIwLjPaL3Iu+i56Le4tXizKLDovsisyKr4qXioOKdIprimiKaopzioGKlYqvis2K74oViz6LaouYi8eL9osmjFWMg4wOADgAXgCBAKAAugDQAOEA7ADxAPIA7ADhANEAvACjAIYAZgBEACAAnIx4jFWMNYwYjP+L64vci9KLzovQi9iL5Yv5ixGMLoxQjHWMnowpAFYAhQC0AOMAEgFAAWsBlQG7Ad4B/QEYAi4CPwJLAlECUgJNAkMCMwIfAgYC6gHKAagBhAFgATwBGgH6ANwAwwCuAJ4AlACQAJEAmAClALgA0ADsAA0BMgFaAYUBsgHgAQ8CPgJsApoCxgLvAhUDOQNYA3MDigObA6cDrgOwA6sDogOTA38DZwNLAysDCgPmAsICngJ8AlsCPgIkAg8C/gH0Ae4B7wH2AQICFAIsAkgCaAKNArQC3wILAzkDaAOXA8UD8wMfBEgEbwSTBLIEzgTlBPcEBAULBQ0FCQUABfIE3wTHBKsEjARrBEcEIwT/A90DvAOeA4QDbgNdA1IDTANNA1MDXwNwA4cDowPDA+cDDgQ4BGUEkgTBBPAEHwVMBXgFogXJBe0FDQYpBkEGUwZhBmkGawZoBmAGUgY/BigGDQbuBcwFqQWFBWEFPgUdBf8E5ATOBL0EsQSqBKoEsAS7BMwE4wT+BB4FQQVpBZMFvwXtBRsGSgZ5BqcG0wb+BiUHSgdqB4cHnweyB8AHyQfMB8oHwge1B6MHjAdwB1IHMQcNB+kGxQaiBoAGYQZGBjAGHgYRBgoGCgYPBhoGKgZABlsGewaeBsUG7wYcB0kHeAeoB9cHBQgyCFwIhAiqCMsI6AgBCRUJJAktCTEJMAkoCRwJCgnzCNkIugiZCHYIUQgtCAkI5wfIB6wHlQeCB3UHbgdsB3EHeweMB6EHvAfbB/8HJghQCHwIqgjZCAkJOAlnCZQJwAnpCQ4KMQpPCmgKfQqNCpcKnAqbCpQKiAp3CmEKRgooCgcK4wm/CZoJdglTCTMJFwn/COwI3gjWCNQI2AjiCPIIBwkiCUEJZAmLCbYJ4gkRCkAKcAqgCs8K/QoqC1MLegudC7wL1wvtC/0LCAwODA4MCAz9C+wL1gu8C54LfAtZCzQLDwvqCscKpgqJCnAKXApOCkUKQgpGClAKXwp0Co4KrQrRCvgKIgtPC34LrgvfCxAMQAxuDJsMxgzuDBINMg1ODWUNdw2DDYoNig2FDXsNaw1VDTsNHQ38DNgMswyNDGgMRAwjDAUM6wvWC8cLvQu6C70LxgvVC+oLBAwjDEYMbgyYDMYM9QwmDVcNiQ26DekNFw5DDmwOkg6zDtAO6A78DgkPEQ8TDw8PBQ/2DuEOxw6pDogOZA4+DhgO8g3NDasNjA1xDVsNSw1BDT0NPw1HDVYNag2EDaMNxw3vDRoORw53DqkO2w4OD0APcQ+gD80P+A8eEEEQYBB6EI4QnRCnEKoQpxCeEJAQfBBiEEUQIxD/D9kPsg+LD2UPQg8iDwYP7w7eDtMOzg7PDtcO5Q75DhMPMg9VD30PqQ/XDwgQOhBuEKEQ1RAHETgRZxGTEbsR4BEAEhwSMhJDEk4SUxJREkoSPBIpEhAS8xHSEa0RhxFfETcREBHsEMsQrRCVEIIQdhBwEHAQdxCFEJgQshDREPUQHRFJEXgRqhHdERISRxJ7ErAS4hITE0ETaxOSE7UT0hPrE/4TChQRFBEUCxT/E+wT1RO4E5cTchNLEyIT+hLSEqwSiRJqElESPRIvEicSJxItEjkSTBJmEoUSqRLREv4SLhNgE5UTyxMBFDgUbhSjFNUUBRUyFVwVgRWhFbwV0RXgFekV6xXnFdwVyxW0FZgVdxVSFSsVAhXYFK8UhxRjFEIUJxQRFAEU+BP2E/sTBxQZFDIUURR1FJ4UyxT8FDAVZhWdFdUVDhZGFn0WshblFhUXQRdpF4wXqhfCF9QX3xfkF+IX2RfKF7QXmRd4F1QXLBcCF9cWrBaDFl0WOxYdFgUW8xXpFeUV6BXzFQUWHRY7Fl8WiRa2FugWHRdUF40XyBcDGD0YdxivGOUYGBlHGXIZmRm6GdYZ6xn6GQEaAhr8Ge8Z2xnBGaIZfRlVGSsZ/xjSGKcYfxhaGDoYIBgMGP4X+Rf6FwMYFBgrGEkYbRiXGMUY+BguGWcZohneGRwaWRqWGtEaCxtBG3QbpBvOG/QbExwtHD8cSxxPHEwcQhwxHBkc+xvXG68bhBtXGykb/BrRGqkahhppGlIaQho6GjkaQBpPGmUaghqmGs8a/hoyG2kbpBvhGyAcYByhHOEcIB1dHZgd0B0EHjMeXh6CHqEeuB7JHtIe0x7MHr4eqR6NHmoeQx4YHuoduh2LHV0dMx0MHesc0Ry+HLIcrhyzHL8c1BzwHBIdPB1rHZ8d2B0UHlMelR7YHhwfYB+kH+YfJiBjIJwg0SABISwhUCFuIYQhkyGZIZghjiF9IWMhQyEeIfMgxCCTIGIgMiADINkftB+VH34fbh9nH2gfcR+DH50fvh/nHxYgSiCEIMIgBCFIIY8h1iEfImciriLzIjYjdiOyI+kjGyRHJGwkiSSfJK0ksSSuJKIkjSRxJE4kJCT2I8UjkSNeIywj/iLUIrAikyJ+InIibiJzIoIimSK4It8iDSNBI3wjuyP/I0YkjyTbJCgldSXCJQ4mWCafJuMmIidcJ5EnviflJwQoGigoKCwoJygaKAMo5Ce+J5InYSctJ/cmwiaOJl8mNSYSJvYl4yXaJdol4yX1JREmNSZhJpUmzyYPJ1QnnSfqJzooiyjeKDEphCnVKSQqcSq5Kv0qPCt1K6Yr0CvyKwosGSwfLBosDCz1K9QrrCt+K0orFCvbKqQqbyo+KhQq8CnVKcQpvCm+Kcop4CkAKigqWSqRKtAqFithK7ArAyxZLLEsCi1kLb0tFS5rLr4uDS9XL5wv2i8SMEEwZzCEMJcwnzCdMJEwejBaMDEwATDML5MvWS8fL+gutS6ILmQuSC42Li4uMS4/LlcueS6lLtkuFi9aL6Qv9C9JMKIw/jBdMb0xHjJ+Mt4yOzOWM+0zPzSMNNM0ETVINXY1mTWyNcA1wzW7Nag1ijVjNTQ1/jTENIg0SzQRNNszrDOEM2UzUTNIM0kzVjNuM5EzvjP0MzM0ejTINBw1djXUNTY2mzYCN2k30jc5OJ84AjliOb45FDpkOqw67DojO1A7cjuJO5Q7kzuGO247SzsfO+s6sTp0OjY6+Tm/OYs5Xzk7OSI5FDkSORs5MDlQOXs5sTnvOTc6hjrcOjk7mjsAPGo81jxDPbI9IT6OPvo+Yj/HPydAgUDUQB5BYEGYQcZB50H9QQZCA0LzQdhBskGDQUxBEEHSQJJAVUAcQOo/wD+gP4o/gT+DP5E/qz/RPwFAPECAQM1AIkF+Qd9BRkKyQiBDkUMERHdE6kRcRctFN0afRgJHXkezR/9HQkh7SKhIykjeSOZI4kjQSLRIjEhcSCRI50eoR2lHLEf0RsNGmkZ8RmlGYUZlRnZGkka6Ru1GKkdwR79HFkh0SNhIQUmuSR5KkUoFS3pL7kthTNFMPk2mTQlOZU65TgVPR09+T6lPyU/cT+JP3E/JT6tPg09RTxpP3U6fTmBOJE7tTb1Nlk14TWZNX01kTXVNkU25TetNKE5uTrxOEk9vT9JPOlCmUBVRhlH4UWtS3VJNU7tTJFSJVOhUQFWRVdhVFVZIVm9WilaZVpxWklZ9Vl1WM1YCVspVjlVRVRRV2lSlVHdUUVQ1VCRUHlQjVDNUT1R2VKdU4lQmVXNVxlUgVoBW5FZNV7hXJFiSWABZbVnXWT9aoloAW1hbqVvyWzFcZ1ySXLJcxlzPXMxcvVykXIBcVVwiXOpbsFt0WzpbA1vRWqZag1pqWltaV1pdWm9ai1qyWuJaHFteW6hb+VtPXKtcC11vXdRdO16jXglfb1/RXzBgi2DgYC5hdWGzYelhFGI1YkxiV2JXYkxiN2IYYvFhw2GPYVhhHmHlYK5ge2BOYChgCmD1X+pf6l/0XwhgJmBOYH9guGD5YEJhkGHkYTxil2L2YlVjtmMWZHVk0WQqZYBlz2UZZlxml2bKZvRmE2cpZzRnNWcsZxln/WbYZq1mfGZIZhFm2mWkZXJlRGUdZf1k5WTXZNJk12TmZP5kIGVKZX1luGX5ZUFmjWbeZjNnimfjZz1olmjuaERpl2nnaTFqdWqzaulqGGs+a1prbmt3a3drbWtaaz9rHGvzasRqkmpdailq9WnEaZhpcWlRaTlpKWkiaSVpMWlGaWNpimm4ae5pKmpsarNq/2pNa59r8WtFbJhs6mw6bYdtz20UblJuim67buVuBm8fby5vNW8zbydvE2/4btVurW5/bk9uHG7qbbhtiW1fbTptG20EbfVs7mzwbPtsDm0qbU5tem2sbeVtI25mbq1u925Db5Fv328scHhwwnAJcUxxinHDcfVxIHJEcmFydXKAcoNyfnJwclpyPXIacvJxxnGWcWZxNXEGcdpwsnCPcHNwXXBQcEpwTXBZcGxwiHCrcNVwBnE8cXhxuHH7cUFyiXLSchtzZHOrc+9zMHRtdKV02HQEdSp1SHVfdW51dXV0dWt1W3VDdSV1AXXYdKx0fnRPdCF09HPLc6ZzhnNsc1pzT3NLc1BzXXNyc45zsXPbcwt0QHR6dLh0+HQ7dYB1xXUKdk12j3bOdgl3QXdzd6B3x3fndwB4EXgbeB54GHgMePh33ne+d5l3cHdEdxd36na+dpR2bXZMdi92GXYKdgJ2AnYJdhh2L3ZMdnB2m3bKdv92OHd0d7J383c0eHV4tnj1eDJ5bHmiedR5AXooekl6Y3p3eoN6iHqGenx6bHpVejh6Fnrwecd5nHlweUV5G3n0eNF4s3iaeIh4fHh4eHt4hniXeLB4z3j1eCB5UHmFebx593k0enJ6sHrueit7Znufe9R7BXwxfFh8enyVfKp8uHy/fL98uHyqfJZ8fHxdfDp8E3zqe797lXtre0R7IHsBe+Z60nrDerx6vHrDetF65XoBeyJ7Snt2e6Z723sSfEx8h3zCfP58OX1yfal93X0Nfjl+YH6Cfp5+tH7Dfst+zX7Ifr1+q36Tfnd+VX4xfgl+4H23fY59Z31CfSJ9Bn3wfOB81nzTfNd84nzzfAt9KX1NfXZ9pH3VfQl+QH54frJ+634kf1t/kX/Ef/N/H4BGgGeAhICagKqAtIC4gLSAq4CbgIWAa4BLgCiAAoDbf7J/in9jfz9/Hn8Bf+l+2H7Mfsd+yH7Qft9+9X4QfzF/V3+Cf7B/4n8WgE2AhIC7gPKAKIFdgY6BvYHogQ+CMYJNgmSCdYKAgoSCg4J7gmyCWYJAgiKCAILcgbWBjoFmgUCBG4H6gN2AxICxgKSAnYCcgKOAr4DCgNuA+oAdgUaBcoGigdSBCII9gnOCqYLdghCDQYNvg5qDwIPig/+DFoQohDOEOYQ4hDGEJIQShPuD3oO+g5uDdoNPgyiDAoPegryCnoKFgnGCYoJagliCXIJngniCj4Ksgs2C9IIeg0uDfIOug+KDFoRLhH6EsITghA2FN4VdhX+FnIW0hcaF0oXZhdmF04XIhbeFoIWFhWaFRIUghfqE1ISuhIqEaIRKhDCEG4QMhAKE/4MChAuEGoQvhEqEaoSPhLeE44QShUOFdYWohdyFDoY/hm6Gm4bFhuuGDIcph0GHVIdhh2iHaYdkh1qHSoc0hxuH/YbchriGk4ZthkiGJIYChuSFyoW0haSFmYWUhZaFnoWshcCF2YX3hRqGQoZshpqGyYb6hiyHXoeQh8CH74cbiESIaoiMiKmIwYjUiOGI6YjriOeI3YjOiLqIoYiFiGSIQYgdiPiH04evh42Hb4dUhz6HLYchhxyHHIcjhzCHQodah3iHmYe/h+mHFYhDiHSIpYjWiAeJNolkiZCJuYnfiQCKHYo2ikmKV4pfimKKX4pWikiKNYodigCK4Ym/iZuJdolRiS6JDIntiNKIvIiqiJ6Il4iXiJ2IqYi6iNGI7YgOiTOJW4mGibSJ44kTikSKdIqjitGK/Ioli0qLbIuJi6KLtovEi82L0IvOi8aLuIumi46Lc4tUizOLD4vrisaKo4qBimKKR4owih2KEYoKigmKDYoYiimKP4painqKnorFivCKHItLi3qLqovaiwmMNoxijIqMEAAxAE8AaAB8AIoAlACYAJYAjgCCAHAAWQA/ACAAn4x8jFiMNIwQjO6Lz4u0i5yLiot8i3SLc4t3i4GLkIumi8CL34sCjCmMU4x/jA0APABrAJsAyQD2ACIBSgFvAZEBrwHIAd0B7AH2AfoB+QHyAeYB1QG/AaUBhwFmAUQBIAH8ANgAtgCXAHsAYwBQAEIAOgA3ADsARABTAGcAgQCfAMIA6AARAT0BagGZAcgB9wEmAlMCfgKmAswC7gIMAyYDOwNKA1UDWgNZA1MDRwM3AyEDCAPqAsoCpwKEAmACPAIaAvoB3gHGAbIBpAGbAZgBmwGjAbIBxgHfAfwBHgJEAm0CmALFAvQCIwNSA4ADrQPYAwEEJwRJBGcEgQSXBKcEsgS3BLcEsgSnBJcEggRoBEsEKwQJBOUDwQOeA3wDXAM/AyYDEgMDA/oC9gL4AgADDgMiAzoDVwN5A54DxwPyAx8ETQR8BKsE2QQGBTEFWgWABaMFwgXcBfIFAwYPBhUGFQYQBgYG9gXiBckFrAWNBWoFRwUjBf8E3AS8BJ8EhgRxBGIEWARTBFUEXQRqBH0ElQSyBNME+AQgBUsFeAWmBdUFBAYyBmAGiwa1BtsG/gYeBzkHTwdgB20Hcwd1B3AHZgdXB0MHKwcOB+8GzQapBoUGYQY+Bh0GAAbmBdEFwQW2BbEFswW6BccF2QXxBQ0GLgZTBnsGpgbTBgEHMAdfB44HuwfnBxEIOAhcCHwImAivCMEIzgjVCNcI0wjKCLsIqAiQCHQIVAgyCA4I6gfFB6IHgQdjB0kHMwcjBxcHEgcTBxkHJgc4B08HaweMB7EH2QcECDEIXwiOCL4I7QgbCUcJcgmZCb4J3gn7CRMKJgozCjwKPgo7CjMKJQoRCvoJ3gm+CZwJeAlUCS8JCwnqCMsIsAiaCIkIfQh3CHcIfQiJCJsIsgjOCO8IEwk7CWYJkwnCCfEJIQpRCoAKrQrYCgALJgtHC2QLfQuRC6ALqQusC6oLoguVC4ILawtPCzALDgvpCsQKnwp7ClkKOgoeCgcK9QnoCeIJ4QnnCfMJBAobCjcKVwp8CqQKzwr8CiwLXAuMC7wL7AsaDEYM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';
  let CHIRON_ARR = null;
  function chironDecode() {
    if (CHIRON_ARR) return CHIRON_ARR;
    let bin;
    if (typeof atob === 'function') bin = atob(CHIRON_B64);
    else bin = Buffer.from(CHIRON_B64, 'base64').toString('binary');
    const n = bin.length / 2, arr = new Float64Array(n);
    for (let i = 0; i < n; i++) arr[i] = (bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8)) / 100;
    return (CHIRON_ARR = arr);
  }
  function chironLon(ut) {
    const arr = chironDecode(), jd = ut + 2451545.0;
    const t = (jd - CHIRON_JD0) / CHIRON_STEP, i = Math.floor(t), f = t - i;
    if (i < 1 || i + 2 >= arr.length) return NaN;
    const p = [arr[i - 1], arr[i], arr[i + 1], arr[i + 2]];
    for (let k = 1; k < 4; k++) { while (p[k] - p[k - 1] > 180) p[k] -= 360; while (p[k] - p[k - 1] < -180) p[k] += 360; }
    const x = f, L = [-x * (x - 1) * (x - 2) / 6, (x + 1) * (x - 1) * (x - 2) / 2, -(x + 1) * x * (x - 2) / 2, (x + 1) * x * (x - 1) / 6];
    return norm(L[0] * p[0] + L[1] * p[1] + L[2] * p[2] + L[3] * p[3]);
  }

  // ---------------------------------------------------------------- Hamburg okulunun varsayımsal noktaları (1900–2100, 30 günlük tablo)
  const TNP_JD0 = 2415020.5, TNP_STEP = 30, TNP_N = 2437;
  const TNP_B64 = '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MFFgUW1RVlEjUeZQslCZUKFQzFAQUWBRrFHjUflR6VG7UX5RR1EmUSdRSlGKUdlRKFJlUoJSelJSUhdS3VG2Ua9Ry1EFUlJSolLkUgpTClPoUq9Sc1JHUjhSTVKBUstSHFNjU5BTmFN9U0hTC1PaUsRS0FL+UkRTlVPgUxNUJVQRVOBTo1NuU1FTVVN8U75TDlRcVJZUr1SjVHdUPFQDVN9T3FP8UzlUh1TXVBdVOFU0VQ5V1FSZVHBUZVR9VLRUAFVRVZZVv1XDVaRVbVUxVQJV71QAVTFVelXLVRRWRFZRVjlWBlbJVZZVfFWEVa9V9FVEVpFWx1bcVsxWnlZiVitWClYLVi5Wbla+VgxXSVdmV15XNlf7VsFWmlaTVq9W6VY3V4hXylfvV+9XzFeUV1hXLFcdVzFXZlewVwJYSVh1WH1YYlgtWPBXv1epV7VX41cqWHxYxlj6WApZ9ljGWIlYVFg3WDtYYlilWPVYQ1l9WZZZiVleWSJZ6ljGWMNY4lggWW9Zvln+WR9aG1r1WbtZgVlXWUxZZFmcWehZOVp+WqZaqlqLWlVaGFrqWddZ51kZWmJas1r8WixbOFsgW+5asVp+WmRabFqXWtxaLVt5W7BbxFu0W4ZbSlsTW/Ja81oWW1Zbplv1WzJcT1xGXB5c41upW4Jbe1uXW9JbIFxwXLJc11zXXLRcfFxAXBRcBVwZXE5cmVzrXDFdXV1lXUpdFV3ZXKdckVydXMtcE11kXa9d4l3yXd5drl1xXTxdH10jXUpdjV3eXSxeZV5+XnFeRl4KXtJdrl2qXcpdCF5XXqde5l4HXwNf3V6kXmleP140XkxehF7QXiJfZl+PX5Jfc189XwFf0l6/Xs9eAV9KX5xf5V8UYCFgCWDWX5lfZl9MX1Rff1/EXxZgYmCYYK1gnWBvYDNg/F/bX9tf/18/YJBg32AbYTdhL2EHYcxgkmBrYGRggGC7YAlhWmGcYcBhwGGeYWZhKmH+YO5gA2E4YYNh1WEcYkdiT2I0Yv9hw2GSYXthh2G1Yf1hT2KaYs1i3WLJYphiXGInYgliDWI1YnhiyWIXY1BjaWNcYzFj9mK9YplilWK1YvNiQ2OTY9Jj8mPuY8ljj2NVYytjH2M3Y3BjvWMOZFNke2R+ZF9kKWTtY75jq2O7Y+1jN2SJZNFkAWUNZfVkwmSGZFNkOGRAZGtksWQDZU9lhWWZZYllW2UfZehkx2THZOtkLGV9ZcxlCGYkZhxm82W5ZX9lWGVQZWxlqGX2ZUdmiWatZq1mimZTZhdm6mXbZe9lJGZwZsJmCWc0ZzxnIGfsZrBmfmZnZnNmombqZjxnh2e5Z8lntWeFZ0lnE2f1ZvpmIWdkZ7ZnBGg9aFVoSGgdaOJnqmeFZ4FnoWfgZzBogGi/aN9o2mi1aHxoQWgXaAtoI2hcaKlo+2g/aWdpamlMaRZp2WiqaJdop2jZaCNpdWm+ae1p+Wnhaa9pc2k/aSRpLGlYaZ5p8Gk8anJqhmp1akhqDGrVabRptGnXaRlqamq5avRqEWsIa+BqpmpsakVqPWpZapVq42o0a3ZrmmuZa3hrQGsEa9dqyGrcahFrXWuwa/ZrIWwpbA5s2muda2xrVWtha49r2GsqbHVsp2y3bKNsc2w3bAFs42vnaw9sU2ykbPJsK21DbTdtDG3RbJhsdGxwbJBszmwebW9trW3NbcltpG1rbTBtBm36bBJtS22YbeptLm5WblluO24FbsltmW2GbZZtyG0TbmVurW7cbuhu0W6fbmJuLm4UbhxuR26Nbt9uLG9hb3VvZW84b/xuxW6jbqNux24Ib1lvqG/kbwBw+G/Qb5ZvXG80byxvSG+Eb9NvJHBlcIlwiXBncDBw9G/Hb7dvy28BcE1wn3DlcBBxGHH9cMlwjXBbcERwUHB/cMdwGnFkcZZxpnGScWNxJnHxcNJw1nD+cEJxlHHhcRpyMnImcvtxwHGHcWJxXnF+cb1xDnJecpxyvHK3cpNyWnIfcvRx6HEBcjpyh3LZch1zRHNIcypz9HK4cohydHKEcrdyAXNUc5xzynPWc79zjXNRcx1zAnMKczVzfHPOcxp0T3RjdFN0JnTrc7NzkXORc7Vz93NIdJd00nTudOZ0v3SFdEp0InQadDd0c3TCdBN1VHV4dXd1VnUfdeN0tXSldLp08HQ8dY511HX/dQd27HW5dXx1SnUydT91bnW3dQl2U3aFdpV2gXZSdhZ24HXBdcV17XUydoN20XYJdyF3FXfrdrB2d3ZSdk52bnatdv52TXeMd6t3p3eDd0p3D3fkdth28HYqd3h3yXcNeDR4OHgaeOR3qHd4d2R3dHend/J3RHiMeLt4xniweH54QXgNePJ3+ncmeG14v3gKeT95U3lEeRd523ijeIF4gXimeOh4OXmHecN53nnXea95dXk7eRN5C3kneWR5s3kDekR6aHpoekd6D3rTeaZ5lXmqeeB5LXp/esR673r3et16qXpsejp6Inovel56p3r5ekN7dXuFe3F7QnsGe9B6sXq1et16Intze8B7+HsQfAV823uge2Z7QXs9e157nXvtez18e3yafJZ8cnw6fP5703vHe997GXxnfLh8+3wifSd9CX3TfJd8ZnxSfGN8lnzhfDN9e32pfbV9nn1tfTB9+3zgfOh8FH1bfa19+X0ufkJ+Mn4Gfsp9kn1wfXB9lH3WfSd+dn6xfsx+xX6efmR+KX4Bfvl9FX5SfqF+8n4yf1Z/Vn81f/5+wn6UfoR+mH7Pfht/bX+yf91/5X/Lf5h/W38ofxB/HX9Nf5Z/6H8xgGOAc4BggDGA9H++f59/o3/MfxCAYoCvgOeA/4DzgMmAjoBVgDCAK4BMgIyA3IArgWmBiYGFgWGBKYHtgMKAtYDOgAiBVoGngeqBEYIVgviBw4GGgVWBQYFSgYaB0IEigmqCmIKkgo2CXIIfguqBz4HYgQSCS4KdguiCHIMxgyKD9YK5goGCX4JfgoSCxoIXg2WDn4O7g7SDjYNTgxiD8ILoggWDQoORg+GDIYREhEWEJITtg7GDgoNyg4eDvoMLhFyEoYTMhNSEuoSGhEmEF4T/gwyEPISFhNaEH4VRhWGFToUfheOErISNhJGEuoT/hFCFnYXUhe2F4YW4hXyFQ4UdhRmFOoV6hcqFGYZWhnaGc4ZPhhaG2oWvhaOFvIX2hUSGlIbXhv6GAoflhrCGc4ZChi6GP4Zzhr2GD4dWh4SHkId6h0mHDIfXhruGxIbxhjiHiYfUhwiIHYgOiOGHpYdth0qHS4dwh7KHA4hRiIuIp4igiHmIP4gEiNuH04fxhy6IfYjMiAyJMIkxiRCJ2YiciG6IXohziKqI9ohHiYyJt4m/iaaJcok1iQKJ6oj3iCiJcYnCiQuKPIpNijqKC4rOiZeJeYl9iaaJ64k8ioiKwIrYis2Ko4poii6KCYoFiiaKZoq2igWLQotii1+LO4sCi8aKmoqPiqiK4oowi4CLw4vqi+6L0Yuci1+LLosaiyuLX4uqi/uLQoxwjHyMZow1jPiLw4uni7CL3YskjHWMIABUAGkAWgAtAJGMWYw2jDeMXIyfjE8AnADXAPMA7ADFAIsAUAAnAB8APQB6AMkAGAFYAXwBfAFcASQB6AC5AKoAvwD2AEIBkwHYAQICCwLxAb4BgAFNATYBQwFzAbwBDQJWAocCmAKFAlYCGQLiAcMByAHyATYChwLTAgoDIwMYA+4CswJ4AlMCTwJxArECAANPA4wDrAOpA4UDTAMQA+QC2ALyAiwDegPKAwwEMwQ4BBsE5QOoA3cDYwN1A6kD8wNEBIsEuQTFBK8EfgRABAsE8AP5AyYEbQS+BAgFPAVRBUIFFgXZBKEEfgR/BKUE5wQ3BYQFvwXbBdQFrQVzBTcFDwUHBSUFYgWxBQAGPwZjBmQGRAYMBs8FoQWRBacF3gUqBnsGvwbpBvIG2QalBmcGNAYdBisGWwakBvUGPQduB38HbQc+BwAHyQarBrAG2QYeB24HugfxBwoI/wfVB5oHXwc6BzcHWQeZB+gHNghzCJMIkAhsCDMI9wfLB8AH2gcUCGEIsQjzCBoJHwkCCcwIjwheCEsIXQhlg5mD2YMYhEeEX4RZhDqEC4Tag7eDroPDg/KDMYRxhKWEwoTChKiEe4RKhCOEE4QihEyEiYTKhAKFJIUrhRWF64S5hI+EeoSChKeE4YQjhV2FhYWRhYKFW4UqhfyE4oTkhAOFOoV7hbiF5IX3he2FyoWahWqFS4VHhWCFk4XThRKGQ4ZbhleGOYYKhtmFtYWrhb6F7YUrhmuGoIa+hsCGp4Z7hkmGIYYQhh6GR4aDhsSG/IYghyiHFIfrhrmGjYZ3hn6Goobbhh2HWIeAh46HgIdahymH+4bfhuCG/oY0h3WHsofgh/SH64fKh5mHaYdJh0OHXIeOh82HDIg+iFiIVYg4iAqI2Ye0h6iHuofohyWIZoibiLuIvoimiHqISIggiA6IGohCiH6Iv4j4iByJJokTieuIuYiNiHWIe4ieiNaIGIlTiX2JjIl/iVqJKYn7iN6I3Yj7iC+JcImuidyJ8YnqicqJmolpiUiJQYlYiYmJyIkIijqKVYpUijiKCorZibOJpom3ieOJIIphipeKuIq9iqaKe4pJih+KDIoXij6KeYq6ivOKGYskixOL64q5ioyKdIp4ipqK0YoSi06LeYuKi36LWospi/qK3IraivaKKotqi6mL2Ivui+mLyYuai2mLRos+i1SLhIvDiwKMNYxSjFKMN4wKjNiLsYuji7OL3osajFuMkowUABoABAB6jEiMHYwJjBOMOYxzjBQATgB1AIEAcQBKABgAioxxjHSMlIwrAGwAqADUAOYA3AC5AIgAWAA6ADYAUQCEAMQAAgEyAUoBRgEnAfgAxwCkAJoArwDeABwBXAGQAa0BrwGVAWkBNgEPAf8ADgE4AXQBtQHsAQ8CFwICAtkBpgF7AWYBbgGTAcwBDQJIAnACfQJuAkgCFwLpAc4BzwHvASUCZQKiAs8C4wLaArgChwJXAjcCMgJMAn4CvgL8Ai0DRwNEAyYD9wLGAqIClwKqAtgCFgNWA4sDqgOsA5QDaAM2Aw0D/AIJAzMDbgOvA+cDCwQUBAEE2AOmA3oDYwNqA44DxwMHBEMEbAR7BG0ESAQWBOgDzAPMA+oDIARgBJ0EywTgBNgEtwSHBFYENQQvBEgEeQS4BPcEKQVDBUIFJQX3BMUEoASUBKYE0wQQBVAFhgWmBaoFkwVnBTUFDAX6BAYFLQVoBakF4gUHBhIGAAbXBaUFeQVhBWYFiQXBBQIGPQZnBncGawZHBhUG5gXJBcgF5QUaBloGlwbGBtwG1ga2BoYGVQYzBiwGQgZzBrIG8QYjBz8HPwckB/YGxAaeBpAGoQbNBgkHSgeAB6EHpweRB2YHMwcJB/YGAAcnB2EHogfcBwIIDgj9B9UHowd2B10HYQeDB7oH+gc2CGEIcwhoCEUIEwjkB8YHwwffBxMIUgiQCMAI1wjSCLMIhAhSCC8IJwg8CGwIqgjqCB0JOgk7CSEJ9AjBCJoIjAibCMYIAglCCXkJnAmjCY4JZAkxCQYJ8gj7CCEJWgmbCdUJ/AkJCvoJ0wmhCXQJWQlcCXwJswnzCTAKXApvCmUKQwoSCuIJwgm/CdkJDApLCooKugrTCs8KsQqCClAKLQojCjcKZgqjCuMKFws2CzgLHwvyCsAKmAqICpYKwAr8CjwLdAuXC6ALjAtiCzALBAvvCvcKGwtUC5ULzwv4CwYM+AvSC6ALcgtXC1gLdwutC+0LKgxXDGsMYwxBDBEM4AvAC7sL1AsGDEUMhAy1DM8MzQywDIEMTwwqDB8MMgxgDJ0M3QwSDTENNQ0dDfEMvgyWDIUMkQy6DPUMNQ1uDZINnA2KDWENLg0CDesM8gwVDU0Njg3JDfINAg71DdANng1wDVMNUw1xDaYN5g0jDlEOZw5gDj8ODw7eDbwNtg3ODf8NPQ58Dq4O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SSpUKnUqpircKgwrLCs1KyQrACvUKq4qmyqgKr0q7CoiK1QreCuFK3orWSstKwUr7SrtKgYrMitnK5srwyvVK84rsSuGK1wrQCs7K08reCusK+IrDSwkLCIsCSzgK7QrlSuLK5orvyvyKygsVixxLHUsYCw5LA0s6ivbK+UrByw3LG4sniy+LMcstiySLGYsQCwtLDIsTyx9LLMs5iwKLRgtDC3rLL8slyx/LH8smCzDLPksLS1VLWctYS1ELRkt7yzTLM4s4iwKLT4tdC2fLbYttS2bLXItRy0nLR0tLC1RLYQtui3oLQQuCC7zLcwtoC19LW4teC2ZLcktAC4wLlAuWS5JLiUu+S3TLb8txC3hLQ8uRS54Lpwuqi6fLn4uUi4qLhIuEi4qLlUuii6/Lucu+i7zLtYuqy6BLmUuYC5zLpsu0C4FLzAvSC9HLy4vBS/ZLroury6+LuIuFS9LL3kvlS+ZL4UvXi8yLw8vAC8JLyovWi+RL8Ev4i/rL9svty+LL2UvUS9VL3IvoC/WLwkwLTA7MDAwDzDkL7svoy+jL7sv5i8bME8weDCLMIUwZzA9MBMw9y/xLwQwLDBgMJYwwTDZMNgwvzCWMGswSzBAME8wczClMNwwCjEmMSsxFjHvMMMwoDCRMJowujDrMCExUjFzMXwxbDFIMRwx9jDiMOcwAzExMWcxmTG+Mc0xwjGhMXYxTTE1MTQxTDF3Mawx4DEJMhwyFjL5Mc8xpTGIMYMxljG9MfExJzJTMmsyajJRMigy/THdMdIx4DEEMjcybTKcMrgyvTKoMoIyVjIyMiMyLDJMMnwyszLkMgUzDjP/MtsyrzKJMnUyeTKVMsIy+DIrM1AzXzNUMzQzCDPgMscyxjLeMgkzPjNyM5szrzOpM4wzYjM4MxszFTMoM08zgzO5M+Uz/TP9M+QzuzOQM3AzZTNzM5YzyTP/My40SzRPNDs0FTTpM8UztTO+M94zDjRFNHY0lzShNJE0bjRCNBs0BzQLNCc0VDSKNL004jTxNOc0xjSbNHI0WjRYNHA0mjTPNAQ1LTVBNTs1HjX0NMo0rTSnNLk04TQUNUo1djWPNY81djVNNSI1AjX2NAQ1KDVaNZA1vzXcNeE1zTWmNXo1VzVHNU81bzWfNdU1BzYoNjI2Izb/NdM1rTWYNZw1tzXlNRs2TjZzNoM2eDZYNiw2BDbrNek1ADYrNmA2lTa+NtI2zDawNoY2WzY/Njg2SjZxNqU22zYHNyA3IDcHN982szaTNog2lTa4Nuo2ITdQN203cjdeNzg3DDfpNtg24TYANzA3ZjeYN7o3xDe1N5E3ZTc/Nyo3LTdJN3Y3rDffNwU4FDgKOOo3vzeWN303ezeSN7w38TcmOE84ZDhfOEI4GDjuN9E3yjfcNwM4NzhsOJk4sjiyOJo4cjhGOCY4GjgnOEo4fDizOOI4ADkFOfE4yzifOHs4azhzOJI4wjj4OCo5TDlWOUc5JDn4ONI4vTjAONs4CDk+OXE5lzmnOZ05fTlSOSk5EDkOOSQ5TjmDObg54jn2OfE51TmrOYE5ZDldOW45lTnJOf85KzpFOkU6LToEOtk5uDmtObk53DkOOkQ6dDqSOpc6hDpeOjI6Djr9OQU6JDpUOoo6vDreOuk62jq3Oos6ZDpPOlI6bDqZOs86AzspOzk7LzsPO+Q6uzqiOqA6tjrfOhQ7SjtzO4g7gztnOz07Ezv1Ou46ADsmO1o7kDu8O9Y71ju/O5Y7aztKOz47SjttO5871TsFPCM8KTwVPO87wzufO487lju1O+Q7GzxNPG88ejxrPEg8HDz2O+A74zv9Oyo8YDyUPLo8yjzAPKE8dTxNPDM8MTxHPHA8pTzaPAQ9GT0VPfk8zzylPIc8gDyRPLc86zwhPU49Zz1oPVA9KD39PNw80DzcPP48MD1mPZY9tT27Pac9gj1WPTI9IT0oPUY9dj2sPd49AT4MPv492z2vPYg9cz11PY89vD3yPSY+TD5cPlM+Mz4IPt89xj3DPdk9Aj43Pmw+lj6sPqc+jD5iPjc+Gj4SPiM+ST59PrM+4D76Pvs+4z67PpA+bz5iPm4+kT7CPvk+KT9HP00/Oj8VP+k+xT60Pro+2T4IPz4/cT+TP58/kT9uP0I/Gz8GPwg/IT9OP4Q/uD/fP+8/5j/GP5s/cz9ZP1Y/az+UP8k//z8pQD5AOkAfQPU/yj+tP6U/tT/bPw5ARUByQIxAjUB2QE5AI0ACQPU/AEAiQFRAikC7QNlA4EDNQKdAe0BXQEZATEBqQJlA0EACQSVBMUEjQQBB1ECuQJhAmUCzQN9AFUFJQXBBgUF4QVhBLUEFQetA50D8QCVBWkGQQbpB0EHMQbBBh0FcQT9BNkFGQWxBn0HWQQNCHkIfQghC4EG1QZNBhkGSQbNB5UEbQkxCa0JxQl5COUINQulB10HeQftBKkJhQpNCt0LCQrRCkkJmQj9CKUIrQkRCcEKmQtpCAkMTQwpD6kLAQpdCfUJ5Qo5Ct0LrQiFDTENiQ15DQ0MZQ+9C0ULIQthC/kIxQ2dDlUOwQ7FDmkNyQ0dDJkMYQyRDRUN2Q61D3kP9QwRE8UPMQ6BDfENqQ3BDjUO8Q/NDJkRJRFVER0QlRPlD0kO8Q71D1kMCRDhEbUSURKVEnUR+RFNEKkQQRAxEIERJRH5EtETeRPVE8UTWRKxEgkRkRFtEa0SQRMNE+kQoRUNFREUtRQZF2kS5RKxEtkTYRAlFQEVwRZBFl0WERV9FM0UPRf1EA0UgRU9FhUW4RdxF6EXaRbhFjUVmRU9FUEVpRZVFy0X/RSdGOEYwRhFG5kW9RaJFnkWzRdtFEEZGRnFGh0aERmlGP0YVRvdF7kX9RSJGVUaMRrpG1UbXRsBGmUZtRkxGPkZIRmlGmkbRRgJHIkcpRxdH8kbGRqFGj0aVRrFG4EYXR0pHbkd6R2xHSkcfR/hG4UbiRvpGJkdcR5FHuEfKR8FHo0d4R09HNEcwR0RHbEehR9dHAkgZSBVI+0fRR6dHiUd/R45Hs0fmRx1IS0hnSGlIUkgrSP9H3kfQR9pH+0csSGNIlEizSLtIqUiESFhINEghSCZIQ0hxSKhI20j/SAxJ/0jdSLFIikhzSHRIjEi3SO1IIklKSVxJVEk1SQtJ4kjHSMJI1kj+SDNJaUmUSatJqEmNSWRJOkkbSRJJIUlFSXhJr0neSflJ+0nlSb5Jk0lxSWJJbEmNSb5J9UkmSkZKTko8ShdK7EnHSbRJuUnVSQRKO0puSpJKn0qSSnBKRUoeSgdKB0ofSkpKgEq1St1K70rnSslKnkp1SlpKVUppSpFKxUr8SidLPks7SyFL+ErOSq9KpUq0SthKC0tCS3BLjEuPS3hLUUsmSwRL9kr/SiBLUUuIS7lL2UvhS89Lq0t/S1pLR0tMS2hLlkvNSwBMJUwyTCVMA0zYS7FLmkuZS7FL3EsSTEdMcEyCTHpMXEwyTAhM7UvoS/tLI0xYTI5MukzRTM5MtEyLTGBMQkw3TEZMakydTNRMA00eTSFNC03kTLlMl0yITJFMsUziTBlNS01rTXNNYk09TRJN7UzZTN5M+kwoTV9Nkk23TcRNt02WTWtNQ00sTStNQ01uTaRN2U0BThRODE7uTcRNm01/TXpNjU20TelNH05LTmNOYE5GTh1O803UTclN1037TS5OZU6UTrBOs06dTndOS04pThpOI05DTnROq07dTv1OBU/0TtBOpE5/TmxOcE6MTrpO8U4kT0lPVk9KTylP/k7WTr9Ovk7VTgBPNk9rT5RPp0+fT4FPV08uTxNPDU8fT0dPe0+yT95P9k/zT9lPsU+GT2dPXU9qT45PwU/4TydQRFBHUDFQClDfT71Prk+2T9ZPB1A+UHBQkFCZUIhQZFA4UBNQAFADUB9QTVCDULdQ3FDqUN5QvVCSUGpQUlBRUGhQk1DJUP5QJ1E6UTNRFVHrUMJQplCgULJQ2lAOUUVRcVGJUYdRbVFFURpR+1DwUP1QIVFUUYtRulHXUdpRxVGeUXNRUFFBUUlRaVGZUdFRAlIjUixSG1L3UcxRp1GTUZZRsVHfURZSSlJvUn1ScVJQUiVS/lHlUeRR+1ElUltSkVK6Us1SxlKoUn5SVVI5UjNSRVJsUqBS11IDUxtTGlMAU9hSrVKOUoJSkFKzUuZSHVNMU2lTbFNXUzFTBlPjUtNS21L7UitTYlOUU7ZTvlOuU4pTX1M5UyVTKFNDU3FTqFPcUwFUD1QDVONTuFOQU3hTdlOMU7dT7VMjVExUX1RYVDtUEVToU8xTxVPXU/5TMlRpVJZUrlSsVJNUa1RAVCBUFVQiVEVUeFSvVN9U+1T/VOpUxFSZVHZUZlRuVI1UvVT1VCdVSFVRVUFVHVXyVM1UuFS7VNZUA1U6VW9VlFWiVZdVdlVMVSRVC1UJVR9VSlWAVbZV31XyVexVz1WlVXxVX1VYVWpVkVXFVfxVKVZBVkBWJ1b/VdRVtFWpVbVV2FULVkJWclaPVpNWflZYVi1WClb6VQFWIFZRVohWulbcVuVW1VaxVoZWYVZMVk9WaVaXVs5WAlcoVzZXK1cKV+BWuFafVp1Ws1bdVhNXSVdyV4ZXgFdjVzlXEFfzVuxW/VYkV1hXj1e8V9VX1Fe7V5NXaFdIVzxXSFdrV55X1VcFWCJYJlgSWOxXwVeeV41XlFezV+NXG1hNWG9YeFhoWEVYGlj0V99X4lf8VylYYFiUWLpYyVi+WJ5Yc1hLWDJYMFhFWG9YpVjbWAVZGVkSWfZYzFijWIZYf1iPWLZY6lghWU5ZZ1lmWU5ZJln7WNtYz1jbWP1YMFlnWZdZtVm5WaVZf1lUWTFZIFknWUVZdVmtWd9ZAVoLWvtZ2FmtWYdZcll0WY5Zu1nyWSdaTVpcWlFaMVoGWt5ZxVnCWdhZAlo3Wm5al1qrWqVaiVpgWjZaGVoRWiJaSFp9WrRa4Vr6Wvla4Vq5Wo9ablpiWm1akFrCWvpaKltIW0xbOFsTW+haxFqzWrpa2FoIW0BbcluVW55bj1tsW0FbG1sGWwdbIVtOW4VbulvgW+9b5VvFW5tbc1tZW1Zba1uVW8tbAVwrXD9cOlwdXPRby1uuW6VbtlvcWxBcSFx1XI5cjlx1XE5cI1wDXPZbAVwkXFZcjly+XNxc4FzNXKdcfFxZXEdcTlxsXJxc01wGXShdMl0jXQBd1lywXJpcm1y1XOJcGV1OXXRdg115XVldL10HXe1c6lz+XChdXl2UXb9d013NXbFdiF1fXUFdOV1JXW9do13bXQheIV4hXgle4l23XZddiV2UXbZd6V0hXlFeb150XmBeO14QXuxd213hXf9dLl5mXpleu17FXrZelF5pXkNeLV4uXkdedF6rXuBeB18WXwxf7F7CXppegF58XpFeu17wXidfUV9mX2BfRV8cX/Je1F7MXtteAV82X21fm1+0X7RfnF91X0tfKl8cXydfSV97X7Nf418BYAdg81/OX6NfgF9uX3NfkV/BX/hfK2BOYFhgSmAnYP1f1l/AX8Ff2l8HYD5gc2CZYKlgn2CAYFZgLmAUYA9gJGBNYINgumDkYPlg9GDYYLBghmBoYF9gb2CUYMlgAGEuYUdhSGEwYQlh32C+YLBgumDcYA5hRmF3YZVhm2GHYWNhOGEUYQJhB2ElYVRhjGG/YeJh7GHeYbxhkWFrYVRhVWFuYZth0mEHYi1iPWI0YhVi62HDYahhpGG4YeFhF2JOYnhijWKIYm1iRGIbYv1h82EDYihiXWKUYsJi3GLcYsVinmJ0YlJiRGJOYnBiomLaYgtjKWMvYxxj92LNYqhilmKbYrhi6GIgY1NjdmOBY3JjUGMmY/9i6WLpYgFjLmNlY5pjwWPRY8hjqWN/Y1djPGM3Y0tjdGOqY+FjC2QhZBxkAWTZY69jkWOHY5Zju2PwYydkVWRvZHBkWWQyZAdk5mPXY+FjA2Q1ZG1knmS8ZMJkr2SLZGBkPGQpZC5kS2R7ZLJk5mQIZRRlBmXkZLlkk2R8ZHxklGTAZPhkLWVUZWRlW2U8ZRNl6mTPZMpk3mQHZT1lc2WeZbNlr2WVZWxlQmUkZRplKWVOZYJlumXoZQJmA2bsZcZlm2V5ZWtldGWWZchlAGYwZk9mVWZDZh9m9GXQZbxlwWXeZQ1mRWZ5Zpxmp2aZZnhmTWYnZg9mD2YnZlRmi2bAZudm+GbvZtFmp2Z+ZmNmXmZxZppm0GYHZzJnR2dDZylnAWfXZrhmrma8ZuJmFmdNZ3xnlmeXZ4FnWmcwZw5n/2YIZylnW2eTZ8Rnrwa7BtwGCwc8B2YHfweDB3EHTwcnBwYH9gb9BhoHRwd5B6UHwgfKB7wHnQd1B1EHPQdAB1kHgwe1B+MHBAgQCAcI6gfDB50HhQeDB5gHwAfxByEIRQhVCFAINwgRCOoHzwfIB9gH/QctCF4IhQiaCJkIgwhfCDcIGAgNCBkIOghpCJoIxAjdCOEIzwitCIUIYwhTCFsIeAilCNcIAwkgCSgJGgn6CNIIrwibCJ0ItwjhCBMJQQliCW4JZAlHCSAJ+wjjCOEI9ggeCU8JfwmjCbMJrgmUCW4JSAksCSYJNglbCYsJvAnjCfgJ9wnhCb0JlQl2CWsJdwmZCccJ+QkjCjwKPwotCgsK4wnBCbIJuQnXCQQKNgpiCn4Khgp4ClgKMQoNCvkJ/AkWCkAKcgqgCsAKzQrDCqYKfwpZCkIKQApVCn0KrgreCgILEgsNC/MKzQqmCosKhQqWCrsK6wobC0ILVwtWC0ALGwv0CtUKygrXCvgKJwtYC4ILmwueC4wLaQtBCyALEQsZCzcLYwuVC8EL3gvlC9cLtwuPC2wLWAtbC3ULoAvSC/8LIAwsDCIMBQzdC7gLoQufC7UL3QsODD0MYQxxDGwMUgwsDAUM6gvjC/ULGgxKDHoMoQy2DLQMngx6DFIMNAwpDDYMVwyGDLcM4Qz5DP0M6gzIDJ8MfgxvDHcMlQzCDPQMHw08DUQNNQ0VDe0Mygy2DLoM1Az+DDANXg1+DYoNgA1iDTsNFg3+DP0MEw07DWwNmw2/Dc8NyQ2vDYkNYg1HDUENUw14DagN2A3/DRQOEg78DdcNrw2RDYcNkw21DeQNFQ4/DlcOWg5IDiUO/Q3cDc0N1Q3zDSAOUg59DpoOoQ6TDnMOSw4nDhQOGA4yDl0Ojg68DtwO6A7dDsAOmQ5zDlwOWw5xDpkOyg76Dh0PLQ8nDw0P5w7ADqUOoA6xDtYOBw83D14Pcg9wD1oPNQ8ND+8O5Q7yDhQPQw90D50Ptg+5D6YPgw9bDzoPLA80D1IPfw+xD9wP+Q8AEPIP0Q+pD4YPcw93D5EPvA/tDxsQOxBHEDwQHxD3D9IPuw+6D9EP+Q8qEFkQfBCNEIYQbBBGEB8QBBD/DxEQNhBmEJcQvRDRENAQuRCUEGwQThBEEFIQdBCiENQQ/RAVERgRBRHiELoQmRCLEJMQshDfEBARPBFYEV8RUBEwEQgR5RDSENYQ8BAbEU0RehGaEaYRmxF9EVYRMREaERkRMBFYEYkRuBHbEesR5RHKEaQRfRFjEV0RbxGVEcUR9REcEjASLhIXEvIRyhGtEaMRsBHSEQESMhJbEnMSdhJjEkASGBL3EekR8hEQEj0SbxKaErYSvRKuEo4SZRJCEjASNBJOEnkSqxLYEvgSBBP5EtsSsxKOEngSdxKOErYS5xIWEzkTSRNDEygTARPbEsASuxLNEvMSIxNTE3oTjhOME3UTTxMoEwoTABMOEzATXxOQE7kT0RPUE8ETnRN1E1UTRxNQE24TmxPNE/gTFBQbFAwU6xPDE6ATjhOSE60T2BMKFDcUVxRiFFcUORQRFOwT1hPWE+wTFRRGFHUUmBSoFKEUhhRgFDkUHxQaFCwUUhSCFLIU2RTtFOoU0xSuFIYUaRRfFG0UkBS/FPAUGBUxFTMVHxX8FNQUtBSmFK8UzhT7FCwVWBV0FXoVaxVKFSIV/xTtFPIUDRU4FWkVlhW2FcEVthWYFXAVSxU1FTUVTBV0FaUV1BX3FQcWABblFb8VmBV+FXkVjBWyFeIVEhY4FkwWSRYyFg0W5RXIFb8VzRXvFR4WTxZ4FpAWkhZ+FlsWMxYSFgUWDhYtFloWjBa3FtMW2RbKFqkWgBZeFkwWUBZsFpcWyBb1FhUXIBcVF/YWzhaqFpQWlBarFtMWBBczF1YXZRdeF0MXHRf2FtwW2BbqFhAXQBdxF5YXqheoF5AXaxdDFyYXHRcrF04XfBetF9YX7hfwF9wXuReQF3AXYxdsF4sXuRfqFxUYMRg3GCgYBhjeF7sXqhevF8oX9RcmGFQYcxh+GHIYVBgsGAcY8RfyFwkYMhhjGJEYtBjEGLwYoRh6GFQYOhg2GEkYbxifGM8Y9RgIGQYZ7hjIGKEYhBh7GIoYrBjbGAwZNRlMGU4ZOhkXGe4YzhjBGMsY6hgYGUkZdBmQGZYZhhllGTwZGhkIGQ4ZKRlUGYYZsxnSGd0Z0RmzGYsZZhlQGVEZaBmRGcIZ8RkTGiMaGxoAGtkZsxmZGZUZqBnOGf4ZLxpUGmgaZRpNGicaABrjGdoZ6RkMGjsabBqUGqwarhqaGnYaThouGiEaKxpKGncaqRrUGu8a9RrlGsQanBp5GmgabRqJGrQa5RoSGzIbPBswGxIb6hrFGrAasBrIGvEaIhtRG3Mbght7G18bOBsSG/ga9RoIGy4bXhuOG7QbxxvEG6wbhhtfG0IbOhtIG2sbmhvLG/QbCxwNHPgb1BusG4wbgBuKG6kb1xsIHDMcThxUHEQcIhz6G9gbxhvMG+gbExxEHHEckBybHI8ccBxIHCMcDhwPHCccUByBHK8c0hzhHNkcvRyWHHAcVxxTHGYcjRy9HO0cEh0lHSIdCh3kHL0coByYHKccyhz5HCodUh1pHWsdVh0yHQod6hzeHOgcCB01HWYdkR2tHbIdoh2AHVgdNh0lHSodRh1yHaMd0B3vHfkd7R3OHaYdgR1sHW4dhR2uHd8dDh4wHj8eNx4cHvQdzh21HbIdxR3sHRweTB5xHoQegR5pHkMeGx7/HfcdBh4pHlgeiR6xHskeyh61HpEeaR5JHj0eSB5nHpUexh7xHgwfEh8BH98etx6VHoQeih6mHtEeAx8wH08fWR9MHy0fBR/hHswezR7lHg4fPx9uH5Afnx+XH3sfVB8tHxUfER8lH0wffB+sH9Ef5B/hH8gfoh97H14fVx9mH4kfuB/pHxEgKSAqIBUg8B/IH6kfnR+oH8cf9R8mIFEgbCBxIGEgPyAWIPQf5B/qHwYgMSBjIJAgriC4IKwgjSBkIEAgKyAtIEUgbiCfIM4g8CD+IPYg2iCzIIwgdCBxIIUgqyDbIAshMSFEIUAhJyEBIdkgvSC2IMUg6SAYIUghcSGIIYkhdCFPISchCCH8IAchJiFUIYUhsCHLIdAhvyGdIXUhUyFCIUkhZSGQIcIh7yENIhciCiLrIcMhniGKIYwhpCHNIf4hLSJPIl0iVSI4IhEi6yHSIdAh5CEKIjoiaiKPIqIiniKFIl8iOCIcIhQiJCJIIncipyLQIuYi5yLSIq0ihSJmIloiZSKFIrMi5CIPIyoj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UDd3N4w3ijdyN0w3JTcIN/82DDctN1w3jTe3N9A30ze/N5s3czdTN0U3TjdsN5k3yjf3NxQ4GzgLOOo3wTefN403kTesN9Y3Bzg1OFY4YjhXODg4EDjrN9Y31jfsNxM4RDh0OJg4qTiiOIY4Xzg4OB84GjgsOFE4gTiyONk47jjsONQ4rjiGOGk4YDhuOJA4vjjvOBk5Mjk1OSE5/TjUOLU4pziwOM44+zgtOVk5djl9OW05SzkjOQA57zj0OA45ODlqOZg5uTnEObk5mjlxOU05ODk4OU45djmmOdY5+jkLOgQ66DnAOZo5gTl8OY85sznjORQ6OzpQOk06NToPOug5yznCOdA58jkgOlE6ezqUOpc6gjpeOjY6FjoJOhI6MDpdOo46uzrYOt86zjqsOoQ6YjpQOlU6bzqaOss6+ToaOyY7Gjv7OtI6rjqZOpk6rzrXOgg7ODtcO2w7ZDtIOyE7+zriOt468DoVO0Q7dTucO7E7rjuWO3A7SDssOyM7MTtTO4E7sjvcO/U79zvjO747ljt3O2o7czuRO7478DscPDk8PzwvPA085DvCO7E7tjvQO/s7LDxbPHs8hzx7PFs8MzwPPPo7+jsQPDg8aTyZPL08zTzFPKk8gjxcPEM8PzxRPHY8pjzXPP48Ej0QPfc80TypPI08hTyTPLQ84zwUPT49Vz1ZPUQ9ID34PNg8yzzVPPM8ID1SPX49mz2hPZE9bz1GPSQ9Ez0YPTM9XT2PPb093T3pPdw9vT2VPXE9XD1cPXM9mz3MPfs9Hz4vPig+Cz4gNv412TW8NbE1ujXXNQA2LjZWNm82dDZkNkQ2Hjb/NfA19TUONjY2YzaNNqo2szanNok2ZDZDNjA2MTZHNmw2mTbENuQ28jbpNs82qjaHNnE2bjZ/NqI2zjb7Nh43LzcrNxM38DbLNrI2qza5Ntk2BDcxN1Y3bDdsN1g3NTcQN/Q26TbzNhA3OTdnN443pzesN5s3ezdWNzc3KDcuN0c3bzecN8Y34zfrN983wTebN3o3aDdpN383pTfSN/03HTgqOCE4BjjhN743qDemN7g32zcHODQ4VjhoOGM4SzgnOAM46jfjN/I3Ejg9OGo4jzikOKQ4kDhtOEg4LDgiOCw4SThzOKA4yDjhOOU41DizOI44bzhhOGc4gTipONY4ADkcOSQ5Fzn5ONQ4szihOKM4uTjfOAw5NzlXOWM5Wjk/ORo59zjiOOA48jgVOUI5bjmQOaE5nDmEOWA5PDkjOR05LDlMOXc5pTnKOd453TnIOaY5gTllOVs5ZjmDOa052zkCOho6HjoNOuw5xzmoOZo5oTm7OeM5ETo6OlY6XjpQOjI6DDrsOdo53TnzORk6RjpxOpA6nTqTOnc6UjowOhs6GTosOk86fDqoOso62jrVOrw6mDp0Olw6VjplOoY6sTreOgM7FzsWOwE73jq5Op46lDqfOr065zoUOzw7VDtXO0U7JDv+OuA60zraOvQ6HDtKO3M7jzuWO4g7aTtEOyQ7EjsVOyw7UjuAO6o7yTvVO8s7rzuKO2c7UztRO2U7iDu1O+E7AzwTPA089DvPO6w7lDuOO547vzvqOxc8PDxQPE48ODwVPPE71jvMO9g79jsgPE08dDyMPI88fDxbPDY8GDwLPBI8LTxWPIM8rDzHPM48wDyhPHs8WzxLPE48ZTyLPLk85DwCPQ09Az3mPME8nzyLPIo8njzCPO48Gz08PUs9RT0sPQc95DzMPMc81zz4PCQ9UT11PYk9hz1wPU09KT0OPQU9ET0vPVo9hz2uPcU9yD21PZM9bj1RPUQ9TD1nPZA9vT3mPQE+CD75Pdk9tD2UPYQ9iD2fPcY98z0ePjw+Rz48Ph8++j3YPcQ9xD3YPfw9KT5VPnY+hT5+PmQ+QD4dPgU+AT4RPjM+Xz6LPrA+wz7APqk+hj5iPkc+Pz5LPmo+lD7CPug+/z4BP+4+zD6nPoo+fj6GPqE+yj74PiA/Oz9BPzE/Ej/tPs0+vT7BPtk+AD8tP1g/dj+AP3Q/Vz8yPxE//T79PhE/Nj9jP48/sD++P7c/nT94P1U/Pj86P0o/bD+YP8U/6T/7P/g/4T++P5o/gD94P4Q/oz/OP/s/IUA4QDlAJUAEQN8/wj+2P74/2j8DQDFAWUBzQHlAaUBJQCRABUD1P/o/EkA5QGZAkUCuQLhArECPQGpASEA1QDVASkBvQJxAyEDoQPZA70DUQK9AjUB2QHJAg0ClQNFA/kAiQTRBMEEZQfVA0UC3QLBAvUDcQAdBNEFaQXBBcUFdQTtBFkH6QO5A90ATQTxBakGTQaxBsUGhQYFBXEE9QS5BMkFLQXJBoEHKQedB8UHkQcdBokGBQW5Bb0GEQalB1kEBQiJCL0InQgxC6EHFQa9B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7FPPU8JTyFPjUwtUOVRjVH5UhFR2VFdUMlQSVAFUBFQbVEFUb1SbVLlUxFS5VJxUeFRXVEJUQVRUVHdUpVTSVPNUAlX7VOJUvlSbVINUflSNVK5U2lQIVS1VQFU9VSZVBFXgVMVUvFTHVOVUEFU+VWVVfFV+VWtVSlUlVQhV+1QCVR1VRlV0VZ1VuFW+Va9VkFVrVUxVO1U+VVVVfFWqVdVV81X9VfJV1VWxVY9Ve1V6VY1VslXfVQxWLVY7VjRWGlb2VdRVvFW3VcdV6FUUVkJWZlZ5VnZWX1Y8VhhW/lX1VQFWH1ZKVnhWn1a1VrZWo1aCVl1WQFY0VjtWVlZ/Vq5W11bxVvZW5lbHVqNWg1ZzVnZWjla1VuNWDlcsVzVXKVcNV+hWx1azVrNWxlbrVhhXRVdmV3RXbFdSVy5XC1f0VvBW/1YhV05Xe1efV7FXrVeWV3RXUFc2Vy1XOVdYV4NXsVfYV+5X7lfbV7lXlVd4V2xXdFePV7lX51cQWCpYL1geWP9X2le8V6tXr1fHV+5XHVhHWGVYblhiWEVYIFj/V+xX61cAWCRYUlh+WJ9YrVikWIpYZlhEWC1YKVg5WFtYiFi1WNlY6ljmWM9YrFiIWG9YZ1hzWJJYvVjrWBJZJ1knWRNZ8ljOWLFYpViuWMlY81ghWUpZZFloWVdZOFkTWfVY5VjpWAFZKVlXWYJZn1moWZtZfVlZWThZJVklWTpZX1mNWblZ2VnmWd5Zw1mfWX1ZZlliWXNZlVnCWfBZE1okWiBaCFrlWcFZqFmgWa1ZzFn4WSZaTFphWmFaTForWgda6lnfWedZA1otWlxahFqdWqFakFpwWkxaLVoeWiNaO1pjWpFavFrYWuFa01q2WpFacVpeWl9ac1qZWsda81oTWx9bFlv7WtdatVqfWptarFrPWvxaKVtMW11bWFtAWx1b+VrgWtla5loFWzFbX1uFW5pbmVuEW2JbPlsiWxdbIFs8W2dblVu9W9Zb2VvIW6hbg1tlW1ZbW1t0W5xby1v1WxFcGVwLXO1byVupW5Zbl1usW9JbAFwsXEtcV1xOXDNcD1ztW9db1FvlWwhcNVxiXIVclVyQXHdcVFwxXBhcEVwfXD9ca1yZXL5c0lzRXLxcmlx2XFtcUFxZXHZcoFzPXPdcD10SXQBd4Fy8XJ5cj1yUXK5c1lwEXS9dSl1SXURdJl0BXeFcz1zQXOZcDF06XWZdhV2RXYdda11HXSVdEF0NXR9dQl1wXZ1dv13PXcldsF2NXWpdUl1LXVldeV2lXdNd+F0MXgpe9V3TXa9dlF2JXZNdsF3bXQleMV5JXkteOV4ZXvVd113IXc5d6F0RXj9eaV6EXotefV5fXjpeGl4IXgpeIF5GXnVeoF6/XspewF6kXoBeXl5JXkdeWV59Xqpe1175XghfAl/pXsZeo16LXoRekl6zXuBeDV8yX0ZfQ18uXwxf6F7NXsJezV7qXhVfQ19rX4JfhF9yX1FfLV8PXwFfB18iX0pfeV+jX75fxF+1X5dfcl9TX0FfQ19ZX4Bfrl/aX/hfA2D4X9xfuF+WX4Fff1+SX7Zf5F8QYDJgQWA6YCFg/V/bX8NfvV/LX+xfGWBHYGtgfmB7YGVgQ2AfYAVg+18FYCNgTmB9YKRgu2C8YKlgiWBlYEdgOWBAYFtghGCyYNxg9mD8YO1gzmCqYIpgeWB8YJJguWDoYBNhMWE7YTBhFGHwYM5gumC4YMtg72AdYUpha2F6YXJhWWE1YRNh+2D1YAVhJmFTYYBhpWG3YbRhnmF7YVhhPWE0YT9hXWGIYbdh3mH0YfVh4mHBYZ1hgGFzYXphlGG+Ye1hFmIwYjViJmIHYuNhw2GyYbVhzWH0YSJiTWJrYnViaWJNYihiB2LzYfJhBWIqYlhihGKlYrNirGKSYm5iTGI0Yi9iP2JgYo1iu2LfYvFi7WLXYrRikWJ2Ym1ieWKXYsNi8WIYYy5jLmMbY/pi1mK5YqxitGLPYvhiJ2NQY2pjb2NfY0BjG2P8Yuxi72IHYy5jXWOIY6VjrmOiY4VjYWNAYyxjK2M/Y2RjkmO/Y99j7GPkY8pjp2OEY21jaGN4Y5pjx2P1YxlkKmQmZA9k7WPJY69jpmOyY9Fj/WMrZFFkZ2RnZFNkMmQOZPFj5WPsYwhkMmRhZIlko2SnZJdkeGRTZDRkJGQoZEBkZ2SWZMFk3mTmZNpkvWSZZHhkZGRkZHhknWTLZPhkGGUlZRxlAmXeZLxkpWShZLFk02QBZS5lUWViZV5lR2UkZQFl52TeZOtkCmU2ZWRlimWfZZ9li2VqZUZlKWUdZSVlQWVrZZplw2XbZd9lz2WvZYtlbGVdZWFleWWhZdBl+mUXZh9mEmb1ZdFlsGWdZZ1lsWXXZQVmMWZRZl5mVWY6Zhdm9WXeZdpl62UNZjtmaGaLZpxml2Z/Zl1mOWYgZhhmJWZEZnBmn2bEZtlm2GbEZqNmf2ZiZlZmX2Z8ZqZm1Wb9ZvaIEYk5iWWJi4mjiaeJmYl8iViJOokpiS2JRYlriZeJv4naieKJ14m8iZqJeYlliWWJeYmdicmJ8okQih2KFYr9iduJuYmiiZ6JronQifuJJYpGilaKUoo9ihyK+YngideJ5IkCiiyKWIp7io+Kj4p9il2KOooeihKKGoo2il6KioqwiseKy4q8ip6Ke4pdik2KUYppipCKvIrkiv6KBov6it+KvIqciomKiYqeisKK7ooXizWLQIs4iyCL/orcisaKworTivWKIItKi2qLeot2i2CLP4sciwOL+4oIiyeLUot9i6CLs4uzi6CLgItdi0GLNos/i1uLhIuvi9WL64vvi9+Lwouei4CLcYt2i4+LtoviiwmMI4wqjB6MA4zgi8CLrYuui8OL6IsUjD2MWoxljF2MRIwhjACM6ovni/iLG4xGjHCMkIyfjJqMhIxjjECMKIwgjC6MTox4jAMAJgA4ADcAJAAEAIGMZoxbjGSMgYwKADYAWwBxAHQAZABGACMABQCWjJuMFQA8AGgAjwCoAK8AowCHAGQARAAyADMASQBuAJoAwwDfAOoA4QDIAKUAhABuAGwAfgChAMwA9gAVASQBHwEIAecAxACsAKUAswDTAP4AKQFLAV0BXAFIASgBBQHqAN8A6QAGATABWwGAAZUBmAGIAWkBRgEoARoBIAE6AWEBjQG0Ac0B0wHGAaoBhwFnAVYBWAFuAZMBvwHoAQQCDgIFAusByAGnAZIBkAGiAcYB8QEbAjoCSAJCAisCCQLnAc8ByQHYAfgBIwJOAm8CgQJ/AmsCSwIoAg0CAwIOAisCVAKAAqQCuQK7AqsCjAJpAksCPgJEAl8ChgKyAtkC8QL3AuoCzQKqAooCeQJ8ApMCuALkAgwDKAMyAygDDgPrAsoCtQK0AscC6wIWA0ADXgNsA2YDTgMtAwoD8wLtAv0CHQNIA3MDlAOlA6MDjwNuA0sDMQMnAzMDUQN6A6YDyQPeA+ADzgOwA4wDbwNiA2kDhAOsA9gD/gMWBBwEDgTxA84DrwOeA6EDuAPeAwoEMgROBFcETAQyBA8E7gPaA9kD7QMRBDwEZgSEBJEEiwRzBFEELwQXBBIEIgREBG4EmQS6BMsEyASzBJIEbwRVBEwEWAR3BKAEzATvBAQFBQXzBNQEsASUBIcEjwSqBNIE/gQkBTwFQAUyBRUF8QTTBMIExgTeBAQFMAVYBXMFewVxBVYFMwUSBf4E/gQSBTcFYgWLBakFtgWvBZYFdAVSBTsFNwVHBWkFlAW+Bd8F7wXsBdYFtQWTBXkFcQV9BZwFxgXxBRQGKAYoBhYG9wXTBbcFqwWzBc8F9wUjBkkGYAZkBlUGOAYUBvYF5gXqBQMGKQZVBnwGlwafBpQGeQZVBjUGIgYiBjcGWwaHBrAGzQbZBtIGuQaXBnUGXwZbBmwGjga5BuMGAwcTBw8H+QbYBrUGnAaUBqEGwQbrBhYHOQdMB0wHOQcaB/YG2gbPBtgG9AYcB0gHbQeEB4gHeQdbBzcHGQcKBw8HKAdPB3oHoQe8B8MHtwecB3kHWQdGB0cHXAeBB6wH1QfyB/4H9gfdB7oHmQeDB38HkQezB98HCQgpCDgIMwgdCPwH2QfAB7kHxwfmBxEIPAheCHEIcAhdCD0IGgj+B/MH/QcaCEMIbgiTCKkIrQidCH8IWwg9CC8INAhOCHUIoQjHCOEI6AjcCMAInQh9CGsIbAiCCKcI0wj7CBgJIwkaCQEJ3gi9CKcIpQi3CNoIBQkvCU4JXQlYCUEJIAn9COUI3gjsCAwJNwlhCYQJlgmVCYEJYQk+CSMJGAkiCUAJaAmUCbgJzgnRCcEJogl/CWEJUwlZCXMJmgnGCe0JBgoNCgAK4wnACaAJjwmRCacJzAn4CSAKPQpHCj4KJAoBCuAJywnJCdwJ/wkqClQKcwqBCnwKZQpDCiAKCAoCChEKMQpcCoYKqAq6CrgKpAqECmEKRgo8CkcKZAqNCrkK3QryCvUK5ArFCqIKhAp3Cn0KmAq/CusKEQsqCzALIwsGC+MKwwqyCrUKzArxCh0LRQthC2sLYQtHCyQLAwvuCu0KAAskC08LeAuXC6ULnwuIC2ULQwsrCyYLNgtWC4ELqwvNC94L3AvIC6cLhAtpC2ALawuJC7ML3gsCDBcMGQwHDOgLxQuoC5sLogu9C+ULEAw2DE8MVAxHDCoMBgznC9YL2gvxCxcMQwxrDIYMkAyFDGsMSAwnDBMMEgwmDEoMdQyeDL0MygzDDKwMiQxnDFAMSwxbDHwMpwzRDPIMAw0BDewMywyoDI4MhQyRDK8M2QwEDSgNPA09DSwNDQ3pDMwMwAzIDOMMCw03DVwNdA15DWsNTg0qDQsN+wz/DBcNPQ1pDZANqw20DaoNjw1sDUsNNw03DUsNbw2bDcQN4g3vDegNzw2tDYsNdA1wDYENog3NDfcNGA4oDiUOEA7uDcsNsg2qDbYN1Q3+DSoOTQ5hDmIOTw4wDgwO8A3kDewNCA4wDlwOgQ6ZDp0Ojw5xDk0OLw4fDiMOPA5iDo4OtQ7QDtgOzQ6yDo4Obg5bDlsOcA6UDsAO6Q4GDxIPCw/yDtAOrg6XDpQOpQ7HDvEOHA88D0wPSA8yDxEP7g7VDs0O2g76DiMPTg9xD4UPhQ9yD1IPLw8TDwcPEQ8tD1UPgQ+mD70PwQ+yD5QPcA9SD0MPSA9hD4cPsw/aD/QP/A/wD9UPsQ+RD34PgA+VD7kP5Q8OECsQNxAvEBYQ8w/RD7sPuA/KD+wPFxBBEGEQcBBsEFYQNBASEPkP8g8AEB8QSRB0EJYQqhCpEJYQdhBTEDcQLBA2EFIQexCmEMsQ4hDlENYQtxCUEHYQZxBtEIYQrRDZEAARGhEhERUR+RDVELUQoxClELsQ4BALETQRUBFcEVMROhEXEfUQ4BDdEPAQEhE9EWcRhxGWEZERehFYETYRHREXESURRRFvEZoRvBHPEc4RuhGaEXcRWxFREVsReBGhEcwR8REHEgoS+hHbEbgRmhGMEZIRrBHTEf8RJRI/EkYSORIcEvkR2RHHEcoR4BEFEjESWRJ1EoASdxJdEjoSGRIEEgISFRI4EmMSjBKrEroStRKeEnwSWRJBEjsSShJqEpQSvxLhEvMS8hLeEr0SmRJ/EnUSgBKdEsYS8RIWEysTLhMdE/4S2hK9Eq8SthLREvgSIxNKE2MTaRNcEz8TGxP8EusS7hIFEyoTVRN9E5oTpBOaE4ATXRM8EycTJhM5E1wThxOxE9AT3hPYE8ATnhN8E2QTXxNuE48TuRPkEwUUFxQVFAEU4BO8E6ITmROkE8IT6xMWFDoUTxRRFEAUIRT9E+AT0xPbE/YTHRRJFG8UhxSNFH8UYhQ/FB8UDxQSFCoUTxR7FKMUvhTIFL4UoxSAFF8USxRLFF4UghStFNYU9RQCFfwU5BTCFKAUiBSEFJQUtRTfFAkVKxU8FToVJRUDFeAUxhS+FMoU6BQRFTwVYBV1FXYVZRVFFSEVBRX4FAAVHBVDFW8VlRWtFbIVpBWGFWMVRBU0FTgVUBV2FaEVyRXkFe0V4xXIFaQVgxVwFXAVhBWoFdMV/BUaFicWIRYIFuYVxBWtFakVuRXbFQUWLxZQFmEWXhZJFicWBBbqFeIV7xUOFjcWYhaFFpoWmhaIFmkWRRYoFh0WJRZBFmkWlBa6FtEW1hbHFqoWhhZnFlgWXBZ1FpsWxhbuFgkXERcGF+sWxxanFpQWlBapFs0W+BYhFz8XSxdEFysXCBfmFtAWzRbeFv8WKhdUF3UXhReBF2sXShcnFw0XBhcTFzIXXBeHF6oXvRe+F6sXixdnF0sXQBdKF2UXjhe5F94X9Rf6F+oXzBeoF4oXexeAF5kXwBfrFxIYLRg1GCkYDRjqF8oXtxe4F84X8hcdGEYYYxhvGGcYThgrGAkY9BfxFwIYJRhPGHkYmRipGKUYjxhtGEoYMRgqGDgYVxiBGKwYzxjiGOIYzxiuGIsYbxhlGG4YixizGN8YAxkaGR4ZDhnwGMwYrhigGKYYvxjlGBEZOBlSGVkZTRkxGQ0Z7hjcGN0Y8xgYGUMZbBmJGZQZjBlyGU8ZLhkYGRYZKBlLGXUZnxm/Gc4ZyhmzGZEZbhlWGU8ZXhl+GacZ0hn0GQcaBxrzGdIZrxmUGYoZlBmxGdkZBRopGkAaQxozGhQa8BnSGcQZyxnlGQsaNxpeGncafhpyGlUaMRoSGgAaAhoZGj4aaRqRGq4auRqwGpYacxpRGjwaOxpNGnAamxrEGuQa8xruGtYatBqRGnkadBqDGqMazRr3GhkbLBsqGxYb9RrSGrcarhq5GtYa/xoqG04bZBtnG1YbNxsTG/Ya6BrvGgkbMBtcG4IbmxuiG5UbeBtUGzUbJBsnGz0bYxuOG7Yb0hvdG9MbuRuVG3QbYBtfG3IblRvAG+kbCBwWHBEc+RvXG7QbnRuYG6cbxxvxGxwcPhxQHE4cORwYHPUb2hvRG90b+xsjHE4ccxyIHIoceRxZHDYcGRwMHBQcLhxVHIEcpxzAHMYcuBybHHccWBxHHEscYhyIHLMc2xz3HAEd9xzcHLgclxyEHIMclxy6HOUcDh0tHTsdNR0dHfoc2BzBHLwczBztHBcdQR1jHXQdch1dHTwdGB3+HPYcAh0gHUkddB2YHa0drx2dHX0dWR09HTEdOR1UHXsdpx3NHeUd6x3cHb8dmx18HWwdcB2IHa4d2R0BHhweJh4bHgAe3B28HagdqB29HeAdCx40HlMeYB5ZHkEeHh78HeUd4R3yHRMePR5nHokemR6XHoEeYB48HiMeGx4oHkYebx6aHr4e0h7THsEeoR59HmEeVR5eHnkeoR7NHvIeCh8PHwAf4h6+HqAekB6VHq0e0x7/HiYfQR9KHz8fIx8AH98ezB7NHuIeBh8xH1kfdx+EH30fZB9BHx8fCR8GHxcfOB9iH4wfrR++H7ofpB+CH18fRh8/H0wfax+UH78f4h/2H/cf5B/EH6AfhB95H4Ifnh/GH/EfFyAuIDIgIyAFIOEfwx+0H7kf0h/4HyMgSyBlIG4gYiBGICIgAiDwH/EfBiAqIFUgfiCcIKggoCCHIGQgQiAsICkgOyBdIIcgsSDSIOEg3SDHIKUggiBpIGMgcSCQILkg5CAHIRohGiEHIecgwyCnIJ0gpyDDIOsgFiE8IVMhViFHISghBCHmINgg3iD3IB0hSSFwIYohkiGGIWkhRiEmIRQhFiErIVAheyGkIcEhzSHEIaohhyFmIVAhTiFgIYMhrSHXIfchBiICIushySGmIY4hiCGWIbYh3yEKIi0iQCI/IisiCyLnIcwhwiHMIekhESI9ImEieCJ7ImsiTCIoIgsi/SEDIh0iRCJvIpYisCK3IqoijSJpIkoiOSI7IlEidiKhIski5iLxIukiziKrIooidSJzIoYiqCLTIv0iHCMrIyYjDyPsIsoisiKsIrsi2yIFIy8jUiNkI2MjTyMuIwoj8CLmIvEiDiM3I2IjhiOdI58jjiNvI0sjLiMhIygjQiNpI5QjuyPUI9sjzSOwI4wjbSNcI18jdiObI8Yj7iMLJBUkDCTxI84jrSOYI5cjqiPNI/gjISRBJE8kSSQyJA8k7SPVI9Aj4CMAJCokVCR2JIgkhiRyJFAkLSQTJAokFSQzJFwkhySrJMAkwySxJJIkbiRRJEQkTCRmJI4kuSTfJPgk/iTwJNMkrySQJIAkgySaJMAk6yQTJS8lOSUvJRQl8CTQJLwkvCTPJPIkHSVGJWUlcyVtJVUlMiUQJfkk9SQEJSUlTyV5JZslrSWqJZUldCVQJTclLiU6JVglgSWsJdAl5SXnJdUltSWRJXUlaSVxJYwlsyXfJQUmHSYjJhUm9yXTJbQlpCWpJcAl5iURJjkmVCZeJlMmOCYUJvQl4SXhJfUlGCZDJmwmiyaYJpImeSZWJjQmHSYaJiomSyZ1Jp8mwSbSJs8muSaYJnUmWyZTJmAmfianJtIm9iYLJwwn+SbZJrUmmSaOJpcmsibZJgUnKidDJ0gnOScbJ/cm2CbJJs4m5iYLJzcnXid6J4MndydcJzgnGCcFJwYnGic+J2knkiewJ70ntSecJ3knVydBJz4nTydwJ5snxSfmJ/Yn8yfdJ7snmCd/J3gnhSejJ8wn9ycbKC8oLygcKPwn2Ce9J7InuyfWJ/4nKShPKGcoayhcKD0oGSj7J+wn8icKKDAoXCiDKJ4opiiaKH4oWig6KCgoKSg/KGIojSi2KNQo4CjZKL8onCh6KGUoYihzKJUovyjpKAopGikWKf8o3Si6KKIomyipKMgo8SgcKT8pUylTKT8pHyn7KOAo1SjfKPsoIylOKXQpiymPKX8pYCk8KR4pECkWKS8pVSmBKagpwinKKb4poSl+KV4pTClOKWQpiCmzKdwp+SkFKvwp4ym/KZ4piSmHKZkpuynlKQ8qLyo/KjoqIyoBKt4pxinAKc4p7ikXKkIqZSp4KncqYypDKh8qoxWUFZgVrxXTFf0VIhY8FkQWOhYgFv4V3xXMFcwV4BUCFisWUhZvFnsWdBZcFjsWGhYFFgEWERYxFlkWgRahFrAWrRaYFngWVhY+FjcWQxZgFogWsRbSFuUW5RbTFrUWkxZ4Fm0WdRaQFrYW3xYDFxkXHRcOF/IWzxayFqQWqRbAFuQWDhczF0wXVBdJFy4XDBftFtwW3BbxFhMXPBdjF38XiheDF2sXSRcpFxQXERciF0IXaxeSF7EXwBe8F6cXhhdlF00XRxdUF3EXmRfCF+MX9Rf1F+IXxBeiF4cXfReGF6EXxxfxFxQYKRgtGB4YARjeF8IXtBe5F9EX9hcfGEQYXRhkGFgYPRgbGP0X7BftFwIYJRhOGHUYkBibGJMYehhZGDkYJBgiGDMYVBh9GKQYwxjRGMwYthiWGHUYXRhYGGUYgxirGNQY9BgGGQUZ8hjTGLEYlxiOGJgYsxjaGAMZJhk7GT4ZLhkQGe4Y0hjFGMsY4xgJGTIZVxlvGXUZaRlNGSsZDRn8GP8YFBk3GWEZhxmiGawZoxmKGWgZSRk1GTMZRRlmGY8ZtxnUGeIZ3RnGGaYZhRluGWkZdxmWGb4Z5hkGGhcaFhoCGuMZwRmoGZ8ZqRnFGewZFRo3GkwaTho+GiAa/hniGdUZ3Bn1GRoaRBpoGoAahRp4Gl0aOhodGgwaEBolGkkachqYGrMavBqzGpkadxpYGkQaRBpWGngaoBrIGuUa8hrsGtUatBqUGn0aeRqIGqcazxr3GhcbJxslGxEb8RrQGrcarhq6GtYa/RomG0gbXBtdG00bLhsMG/Ea5RrsGgYbKxtVG3kbkBuVG4cbaxtJGysbHBsgGzYbWhuDG6kbwxvMG8IbqBuGG2cbVBtUG2cbiRuyG9kb9hsCHPwb5BvDG6IbjRuJG5gbuBvgGwgcKBw4HDUcIBwAHN8bxhu/G8sb5xsPHDgcWRxtHG4cXBw+HBscABz1G/0bFxw9HGccihyhHKUclxx7HFgcOxwsHDEcSBxsHJUcuxzUHN0c0hy4HJYcdxxlHGUceRybHMQc6xwHHRMdDB30HNMcshydHJocqhzKHPMcGx06HUkdRh0xHRAd7xzXHNAc3Bz6HCEdSh1rHX4dfh1sHU0dKx0RHQYdDx0qHVAdeR2cHbIdth2oHYsdaB1LHT0dQh1aHX4dqB3NHeYd7h3iHccdpR2HHXUddh2LHa0d1h39HRkeJB4cHgQe4h3CHa4dqx28HdwdBR4sHkseWh5WHkAeHx7+Hecd4B3uHQseMx5cHn0ejx6OHnweXR46HiAeFh4gHjseYR6KHq0ewx7GHrcemR53HlseTR5THmsekB65Ht4e9h79HvEe1h60HpUehR6HHpsevh7nHg4fKR80HysfEx/xHtEevR67Hswe7R4WHz0fWx9qH2UfTx8uHw0f9h7wHv4eHB9EH2wfjR+fH54fih9rH0kfLx8mHzAfTB9yH5sfvh/TH9Yfxh+oH4Yfah9dH2MffB+hH8of7x8HIA0gASDlH8MfpR+UH5cfrR/QH/kfHyA6IEQgOyAiIAAg4B/NH8wf3h//HycgTyBtIHogdSBeID0gHCAGIAEgDyAuIFYgfiCfILAgriCaIHsgWSBAIDcgQiBeIIUgriDQIOQg5iDWILggliB6IG4gdSCOILMg3SABIRkhHiERIfUg0yC1IKUgqSC/IOIgCyExIUwhVSFMITIhECHwIN0g3SDwIBEhOiFhIX8hjCGFIW4hTSEsIRYhEiEhIUAhaCGRIbEhwSG/IaohiiFpIVAhSCFTIXAhlyHAIeIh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IzlNOXM5jzmYOY85dDlTOTM5ITkgOTI5Ujl7OaM5wTnOOcg5sTmQOW85WTlVOWM5gjmpOdI58zkEOgE67TnNOas5kzmLOZY5sTnYOQE6JDo4Ojo6KDoKOug5zTnBOcg54TkGOi86VDpsOnE6YzpHOiQ6Bzr4Ofw5Ejo1Ol46hDqfOqg6njqDOmE6QjowOjA6QjpjOow6tDrROt462DrAOp46fjppOmU6dDqTOro64zoDOxQ7ETv8Ots6ujqiOps6pjrCOuk6Ejs0O0g7STs3Oxg79jrcOtE62TryOhc7QTtlO3w7gTtyO1U7MzsWOwg7DDsiO0Y7bzuVO7A7uDutO5I7cDtSO0A7QDtTO3U7njvFO+I77zvnO887rTuNO3k7dTuFO6Q7zDv1OxU8JDwhPAs86jvJO7I7qzu3O9Q7+zskPEY8WTxaPEc8KDwGPOw74jvqOwQ8KTxTPHc8jjySPII8ZTxDPCc8GTwePDQ8WDyCPKg8wTzJPL08ojyAPGI8UTxSPGU8hzywPNg89DwAPfg83zy9PJ08iTyHPJc8tzzfPAc9Jz02PTE9Gz36PNk8wzy8PMk85jwNPTY9WD1rPWo9Vz04PRY9/DzzPPw8Fj08PWU9iT2fPaI9kz11PVM9Nz0qPS89Rj1qPZQ9uT3TPdo9zT2yPY89cj1hPWM9dz2ZPcI96T0GPhA+CD7uPcw9rT2ZPZc9qD3IPfA9GT44PkY+QT4qPgk+6T3SPc092j33PR8+SD5pPns+ej5mPkY+JT4MPgM+DD4nPk0+dj6aPq8+sj6hPoM+YT5GPjk+Pz5XPns+pT7KPuM+6T7cPsA+nj6APnE+cz6IPqo+0z76PhY/ID8XP/0+2z68Pqk+pz65Ptk+Aj8qP0g/Vj9QPzk/GD/3PuI+3T7rPgg/MD9ZP3o/iz+JP3U/VT80Pxs/Ez8dPzg/Xj+IP6s/wD/CP7E/kj9wP1U/ST9QP2g/jT+3P9w/9D/6P+w/zz+tP5A/gT+EP5k/vD/lPwxAJ0AxQCdADEDqP8s/uT+4P8o/6z8UQDxAWkBnQGFASUAoQAdA8j/uP/w/G0BCQGtAjECdQJpAhUDmQNRAtkCXQIBAd0B/QJhAu0DhQAJBFkEYQQlB7UDNQLRAqECtQMNA5EAKQS1BREFJQT1BI0EDQehA2UDbQO5ADUEzQVdBcUF6QXFBWUE6QR1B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Q08mTxJPDk8bTzZPW0+BT59Prk+rT5dPeU9bT0VPPU9HT2FPhE+rT8tP3U/dT8xPsE+RT3lPbk90T4tPrU/UT/ZPC1APUAFQ5k/HT61Pn0+iT7ZP10/9TyFQOVBAUDVQHFD9T+FP0U/RT+FPAFAmUEtQZlBxUGlQUlA0UBZQA1AAUA1QKlBPUHVQklCgUJxQiFBqUExQNlAwUDpQVFB4UJ5QvlDQUM9QvVChUIJQalBgUGdQf1ChUMhQ6lD+UAFR8lDXULhQnlCRUJVQqlDLUPFQFVEsUTNRJ1EOUe5Q01DDUMRQ1VD0UBtRP1FaUWNRW1FEUSVRCFH2UPNQAVEeUURRaVGGUZRRj1F6UVxRPlEpUSNRLlFIUW1Rk1GyUcNRwlGvUZJRdFFcUVNRW1FzUZZRvVHeUfJR9FHlUclRqlGRUYRRiVGeUcBR5lEJUiBSJlIZUv9R4FHFUbZRt1HJUelRD1I0Uk1SV1JNUjZSF1L6UehR5lH1URNSOFJeUnpSh1KBUmtSTVIwUhtSFlIiUj1SYVKIUqZStlK0UqFShFJlUk5SRlJOUmdSilKxUtJS5VLmUtZSulKbUoJSd1J8UpJStFLaUv1SE1MYUwtT8FLRUrZSqFKqUr1S3VIDUydTQFNJUz9TJlMHU+tS2lLYUuhSBlMsU1FTbVN5U3JTXFM+UyBTDFMIUxRTMFNVU3tTmVOoU6VTklN0U1ZTP1M4U0FTWlN+U6RTxVPXU9hTx1OrU4xTc1NoU25ThVOnU85T8FMFVAlU/FPhU8JTp1OaU5xTsFPQU/dTG1QzVDtUMFQXVPhT3FPLU8tT21P6UyBURVRgVGtUZFRNVC9UEVT+U/pTCFQkVElUb1SNVJtUl1SDVGVUR1QxVCpUNFROVHJUmVS5VMpUylS4VJxUfVRlVFtUYlR5VJxUwlTkVPlU/FTuVNJUs1SZVIxUkFSkVMVU7FQPVSdVLlUiVQlV6lTOVL5UvlTQVO9UFVU6VVRVXlVWVT9VIFUEVfFU7lT8VBlVPlVkVYFVj1WKVXVVV1U5VSRVHlUoVUNVZ1WOVa1VvlW9VapVjlVvVVhVTlVWVW1VkFW3VdhV7VXvVeBVxFWlVYxVf1WDVZhVulXgVQNWG1YgVhRW+lXbVcBVsVWyVcRV41UJVi5WSFZRVkhWMFYSVvVV41XgVe9VDVYyVlhWdFaBVnxWZlZIVipWFlYQVhxWN1ZbVoFWoFawVq5WnFZ+VmBWSVZAVkhWYVaEVqtWzFbfVuBW0Fa1VpZWfVZxVnZWi1atVtRW91YNVxJXBVfrVsxWsVaiVqRWtlbWVv1WIVc6V0NXOVchVwJX5lbUVtNW4lYAVyZXS1dnV3NXbVdXVzlXG1cHVwJXDlcqV09XdVeTV6NXoFeMV29XUVc6VzJXO1dUV3hXn1e/V9JX0lfCV6ZXh1duV2NXaVd/V6FXyFfqVwBYBFj2V9xXvVejV5RXl1eqV8tX8VcVWC5YNVgrWBJY81fXV8ZXxlfWV/RXGlhAWFtYZlhfWEhYKlgNWPlX9VcCWB5YRFhqWIdYlliSWH5YYVhDWC1YJVgvWElYbViTWLNYxVjFWLRYl1h5WGBYVlhcWHNYlli9WN9Y9Fj3WOlYzlivWJVYh1iLWJ9Yv1jmWApZIlkoWR1ZBFnlWMpYuVi5WMpY6VgPWTRZT1lZWVFZOlkcWf9Y7FjoWPZYE1k4WV5Ze1mJWYVZcFlSWTRZH1kYWSNZPVlhWYhZp1m4WbdZpVmJWWpZUllJWVBZZ1mKWbFZ01nnWelZ2lm/WaBZhll6WX1Zklm0WdpZ/VkVWhtaD1r1WdZZu1mrWaxZvVndWQNaKFpCWktaQ1orWgxa8FndWdtZ6VkGWixaUlpuWntadlphWkNaJVoQWgpaFVowWlVae1qaWqtaqVqWWnlaW1pDWjpaQlpbWn5apVrGWtla21rLWrBakVp3WmtacFqFWqdazlrxWgdbDFsAW+Zax1qsWp1anlqwWtBa91obWzVbPVs0Wxxb/VrhWs9azVrcWvpaIFtFW2JbbltnW1JbNFsWWwJb/VoJWyRbSVtvW45bnVubW4dbaltMWzVbLVs2W09bcluZW7pbzFvNW71boVuCW2lbXltjW3lbnFvCW+Vb+1v/W/Jb11u4W55bj1uSW6VbxVvsWxBcKVwwXCZcDlzvW9NbwlvAW9Bb71sVXDpcVlxhXFpcRFwmXAhc9FvwW/1bGVw+XGRcglyRXI1celxcXD5cKFwgXCpcQ1xnXI5crlzAXMBcr1yTXHRcXFxRXFdcblyQXLdc2VzuXPJc5FzJXKpckFyCXIVcmVy6XOBcBF0cXSNdGF3/XOFcxVy0XLRcxFzjXAldLl1JXVRdTF01XRdd+lznXONc8FwNXTJdWF12XYNdf11rXU1dL10aXRNdHV03XVtdgl2hXbNdsl2gXYRdZV1NXUNdSl1hXYRdq13NXeFd5F3VXbpdm12BXXRdd12MXa1d1F33XQ9eFV4JXvBd0V22XaZdpl23Xddd/V0iXjxeRl49XiZeB17rXdhd1V3jXQBeJl5MXmhedl5wXltePl4gXgteBF4PXipeT151XpVepV6jXpFedF5WXj5eNV49XlVeeF6fXsBe1F7VXsZeq16MXnJeZl5qXn9eoV7IXuteAl8HX/te4V7CXqdemF6ZXqtey17xXhZfL184Xy9fF1/5Xtxeyl7IXtde9F4aX0BfXF9oX2JfTV8vXxJf/V73XgNfH19EX2pfiV+YX5Zfg19mX0hfMV8oXzBfSV9tX5RftF/HX8hfuF+cX35fZV9ZX15fdF+WX71f4F/2X/pf7V/TX7RfmV+LX4xfn1/AX+ZfCmAjYCtgIWAJYOpfzl+9X7tfy1/pXw9gNWBQYFxgVWA/YCFgBGDwX+tf918TYDlgX2B9YItgiGB1YFdgOWAjYBtgJGA9YGJgiGCoYLtgu2CqYI5gb2BXYEtgUWBoYItgsmDUYOlg7GDfYMRgpWCLYH1gf2CTYLRg22D+YBZhHmETYfpg22DAYK9grmC+YN1gA2EoYUNhTmFGYTBhEmH1YOFg3WDqYAdhLGFSYXBhfmF6YWVhSGEqYRRhDWEXYTFhVWF8YZthrWGsYZthfmFgYUhhPWFEYVthfmGlYcdh22HeYc9htWGWYXxhbmFyYYZhp2HOYfJhCWIPYgRi62HMYbFhoGGgYbFh0WH3YRxiNmJAYjhiIWICYuZh02HPYd1h+mEgYkZiY2JwYmtiV2I5YhtiBmL/YQpiJGJJYnBij2KgYp5ijGJwYlFiOWIwYjdiT2JyYpliu2LOYtBiwWKmYodibmJhYmViemKcYsNi5mL9YgJj9mLcYr5iomKTYpNipWLFYuxiEGMqYzNjKmMTY/Ri2GLFYsNi0WLvYhVjO2NXY2NjXmNJYytjDWP4YvJi/mIZYz5jZWODY5NjkWN+Y2FjQ2MsYyNjK2NEY2djjmOvY8Jjw2OzY5hjeWNgY1RjWWNuY5FjuGPaY/Bj9WPoY85jr2OVY4Zjh2OaY7pj4WMFZB5kJmQcZARk5mPKY7hjtmPFY+RjCmQvZEtkVmRQZDpkHGT/Y+pj5WPxYw1kM2RZZHdkhmSDZHBkU2Q0ZB5kFWQeZDdkXGSCZKNktWS1ZKVkiWRqZFFkRmRLZGJkhGSrZM5k42TnZNlkv2SgZIZkd2R5ZI1krmTUZPhkEWUYZQ1l9WTWZLpkqWSoZLhk12T9ZCJlPWVIZUFlK2UNZe9k3GTXZORkAWUmZUxlamV4ZXRlYGVDZSVlD2UHZRFlK2VPZXZllmWnZadllWV5ZVtlQ2U4ZT5lVWV4ZZ9lwWXWZdllymWwZZFld2VpZWxlgGWhZchl7GUEZgpm/2XmZcdlrGWbZZtlrGXLZfJlFmYxZjtmM2YcZv5l4WXOZcpl2GX1ZRtmQWZeZmtmZmZSZjVmF2YBZvplBWYfZkRmamaKZppmmWaHZmtmTWY1ZitmMmZKZm1mlGa1Zg==';
  const TNP = ['Cupido', 'Hades', 'Zeus', 'Kronos', 'Apollon', 'Admetos', 'Vulkanus', 'Poseidon'];
  let TNP_ARR = null;
  function tnpLon(i, ut) {
    if (!TNP_ARR) {
      const bin = typeof atob === 'function' ? atob(TNP_B64) : Buffer.from(TNP_B64, 'base64').toString('binary');
      TNP_ARR = new Float64Array(bin.length / 2);
      for (let k = 0; k < TNP_ARR.length; k++) TNP_ARR[k] = (bin.charCodeAt(2 * k) | (bin.charCodeAt(2 * k + 1) << 8)) / 100;
    }
    const t = (ut + 2451545.0 - TNP_JD0) / TNP_STEP, j = Math.floor(t), f = t - j;
    if (j < 1 || j + 2 >= TNP_N) return NaN;
    const o = i * TNP_N, p = [TNP_ARR[o + j - 1], TNP_ARR[o + j], TNP_ARR[o + j + 1], TNP_ARR[o + j + 2]];
    for (let k = 1; k < 4; k++) { while (p[k] - p[k - 1] > 180) p[k] -= 360; while (p[k] - p[k - 1] < -180) p[k] += 360; }
    const L = [-f * (f - 1) * (f - 2) / 6, (f + 1) * (f - 1) * (f - 2) / 2, -(f + 1) * f * (f - 2) / 2, (f + 1) * f * (f - 1) / 6];
    return norm(L[0] * p[0] + L[1] * p[1] + L[2] * p[2] + L[3] * p[3]);
  }

  // ---------------------------------------------------------------- gezegen konumları
  function meanNode(t) {
    const c = t.tt / 36525;
    return norm(125.0445479 - 1934.1362891 * c + 0.0020754 * c * c + c * c * c / 467441 - c * c * c * c / 60616000);
  }
  function meanApogee(t) {
    const c = t.tt / 36525;
    return norm(83.3532465 + 4069.0137287 * c - 0.0103200 * c * c - c * c * c / 80053 + c * c * c * c / 18999000 + 180);
  }
  function trueNode(t) {
    const st = A.RotateState(A.Rotation_EQJ_ECT(t), A.GeoMoonState(t));
    const hx = st.y * st.vz - st.z * st.vy;
    const hy = st.z * st.vx - st.x * st.vz;
    return norm(Math.atan2(hx, -hy) * RAD);
  }
  function bodyLon(body, ut) {
    const t = T(ut);
    switch (body) {
      case 'Sun': return norm(A.SunPosition(t).elon);
      case 'Moon': return norm(A.EclipticGeoMoon(t).lon);
      case 'NorthNode': return settings.node === 'mean' ? meanNode(t) : trueNode(t);
      case 'SouthNode': return norm((settings.node === 'mean' ? meanNode(t) : trueNode(t)) + 180);
      case 'TrueNode': return trueNode(t);
      case 'MeanNode': return meanNode(t);
      case 'Lilith': return meanApogee(t);
      case 'Chiron': return chironLon(ut);
      case 'AriesPoint': return 0;
      case 'Cupido': case 'Hades': case 'Zeus': case 'Kronos': case 'Apollon': case 'Admetos': case 'Vulkanus': case 'Poseidon': return tnpLon(TNP.indexOf(body), ut);
      default: return norm(A.Ecliptic(A.GeoVector(body, t, true)).elon);
    }
  }
  function bodySpeed(body, ut) {
    const h = body === 'Moon' ? 0.02 : 0.25;
    return sdiff(bodyLon(body, ut + h), bodyLon(body, ut - h)) / (2 * h);
  }

  /* Güneş merkezli ekliptik boylam (tarihin ekliptiği); 'Earth' Dünya'nın Güneş'ten görünen konumudur. Ay yoktur. */
  function helioLon(body, ut) {
    return norm(A.Ecliptic(A.HelioVector(body, T(ut))).elon);
  }
  /* Ayanamşa: tropikal boylamdan çıkarılacak derece (Lahiri ya da Fagan–Bradley); yıllık ≈ 50,29" ilerleme */
  const AYANAMSA = {
    lahiri: { ad: 'Lahiri', at: ut => 23.857 + (ut / 365.25) * 0.013970 },
    fagan: { ad: 'Fagan–Bradley', at: ut => 24.042 + ((ut / 365.25) - (-50)) * 0.013970 }
  };
  function ayanamsa(ut, mode) { return (AYANAMSA[mode] || AYANAMSA.lahiri).at(ut); }

  // ---------------------------------------------------------------- evler
  function ascFromRamc(ramc, eps, lat) {
    const r = ramc * DEG, e = eps * DEG, f = lat * DEG;
    return norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(f) * Math.sin(e))) * RAD);
  }
  function eclFromRa(ra, eps) {
    const a = ra * DEG, e = eps * DEG;
    return norm(Math.atan2(Math.sin(a), Math.cos(a) * Math.cos(e)) * RAD);
  }
  function raFromEcl(lon, eps) {
    const l = lon * DEG, e = eps * DEG;
    return norm(Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)) * RAD);
  }
  const declOfEcl = (lon, eps) => Math.asin(Math.sin(eps * DEG) * Math.sin(lon * DEG)) * RAD;

  function placidusCusp(ramc, eps, lat, frac, upper) {
    const tf = Math.tan(lat * DEG);
    let lon = eclFromRa(upper ? ramc + frac * 90 : ramc + 180 - frac * 90, eps);
    for (let i = 0; i < 100; i++) {
      const x = tf * Math.tan(declOfEcl(lon, eps) * DEG);
      if (Math.abs(x) >= 1) return NaN;
      const ad = Math.asin(x) * RAD;
      const ra = upper ? ramc + frac * (90 + ad) : ramc + 180 - frac * (90 - ad);
      const nl = eclFromRa(ra, eps);
      const done = Math.abs(sdiff(nl, lon)) < 1e-10;
      lon = nl;
      if (done) break;
    }
    return lon;
  }
  function porphyry(asc, mc) {
    const c = new Array(13);
    const q1 = norm(asc - mc), q2 = norm(norm(mc + 180) - asc);
    c[10] = mc; c[11] = norm(mc + q1 / 3); c[12] = norm(mc + 2 * q1 / 3); c[1] = asc;
    c[2] = norm(asc + q2 / 3); c[3] = norm(asc + 2 * q2 / 3);
    return c;
  }
  function houses(ut, lat, lon, hsys) {
    const t = T(ut);
    return housesFromRamc(norm(A.SiderealTime(t) * 15 + lon), A.e_tilt(t).tobl, lat, hsys);
  }
  // Regiomontanus: ekvator MC noktasından başlayarak 30°lik eşit yaylara bölünür; her yayın ucu ile ufkun kuzey-güney noktalarından geçen daire ekliptiği keser.
  function regioCusp(ramc, eps, lat, off, asc, mc) {
    const f = lat * DEG, th = off * DEG, ep = eps * DEG, q = (270 - ramc) * DEG;
    const N = [-Math.sin(f), 0, Math.cos(f)], E = [Math.cos(th), Math.sin(th), 0], P = [Math.sin(ep) * Math.cos(q), Math.sin(ep) * Math.sin(q), Math.cos(ep)];
    const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const d = cr(cr(N, E), P), m = Math.hypot(d[0], d[1], d[2]);
    if (!(m > 1e-9)) return NaN;
    const ra = (Math.atan2(d[1], d[0]) * RAD + ramc), dec = Math.asin(d[2] / m);
    const lam = norm(Math.atan2(Math.sin(ra * DEG) * Math.cos(ep) + Math.tan(dec) * Math.sin(ep), Math.cos(ra * DEG)) * RAD);
    // iki karşıt noktadan, beklenen yaydaki olanı seç (11 ve 12: MC–Yükselen arası; 2 ve 3: Yükselen–IC arası)
    const lo = off < 90 ? mc : asc, hi = off < 90 ? asc : norm(mc + 180), span = norm(hi - lo);
    const inArc = x => norm(x - lo) <= span;
    return inArc(lam) ? lam : norm(lam + 180);
  }
  function housesFromRamc(ramc, eps, lat, hsys) {
    hsys = hsys || settings.hsys;
    const asc = ascFromRamc(ramc, eps, lat), mc = eclFromRa(ramc, eps);
    let c = new Array(13), used = hsys, fallback = false;
    if (hsys === 'W') {
      const s0 = signOf(asc) * 30;
      for (let i = 1; i <= 12; i++) c[i] = norm(s0 + (i - 1) * 30);
    } else if (hsys === 'E') {
      for (let i = 1; i <= 12; i++) c[i] = norm(asc + (i - 1) * 30);
    } else {
      if (hsys === 'P') {
        c[11] = placidusCusp(ramc, eps, lat, 1 / 3, true); c[12] = placidusCusp(ramc, eps, lat, 2 / 3, true);
        c[2] = placidusCusp(ramc, eps, lat, 2 / 3, false); c[3] = placidusCusp(ramc, eps, lat, 1 / 3, false);
      } else if (hsys === 'K') {
        const x = Math.tan(lat * DEG) * Math.tan(declOfEcl(mc, eps) * DEG);
        if (Math.abs(x) < 1) {
          const dsa = 90 + Math.asin(x) * RAD;
          c[11] = ascFromRamc(ramc - 2 * dsa / 3, eps, lat); c[12] = ascFromRamc(ramc - dsa / 3, eps, lat);
          c[2] = ascFromRamc(ramc + dsa / 3, eps, lat); c[3] = ascFromRamc(ramc + 2 * dsa / 3, eps, lat);
        } else c[11] = NaN;
      } else if (hsys === 'O') {
        c = porphyry(asc, mc);
      } else if (hsys === 'R') {
        c[11] = regioCusp(ramc, eps, lat, 30, asc, mc); c[12] = regioCusp(ramc, eps, lat, 60, asc, mc);
        c[2] = regioCusp(ramc, eps, lat, 120, asc, mc); c[3] = regioCusp(ramc, eps, lat, 150, asc, mc);
      }
      if ([c[11], c[12], c[2], c[3]].some(v => !Number.isFinite(v))) { c = porphyry(asc, mc); used = 'O'; fallback = true; }
      c[1] = asc; c[10] = mc; c[4] = norm(mc + 180); c[7] = norm(asc + 180);
      c[5] = norm(c[11] + 180); c[6] = norm(c[12] + 180); c[8] = norm(c[2] + 180); c[9] = norm(c[3] + 180);
    }
    return { asc, mc, ramc, eps, cusps: c, hsys: used, fallback };
  }
  function houseOf(lon, cusps) {
    for (let i = 1; i <= 12; i++) {
      const a = cusps[i], b = cusps[i === 12 ? 1 : i + 1];
      if (norm(lon - a) < norm(b - a)) return i;
    }
    return 1;
  }
  const wsHouse = (lon, asc) => ((signOf(lon) - signOf(asc) + 12) % 12) + 1;

  // ---------------------------------------------------------------- harita
  const POINT_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'SouthNode', 'Lilith', 'Chiron'];
  const ASPECT_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'ASC', 'MC'];

  function mkPoint(key, lon, speed, h) {
    return { key, lon, speed, retro: speed != null && speed < 0 && key !== 'NorthNode' && key !== 'SouthNode', sign: signOf(lon), deg: norm(lon) - signOf(lon) * 30, house: houseOf(lon, h.cusps), ws: wsHouse(lon, h.asc) };
  }

  function chart(inp) {
    // inp: { ut, lat, lon, hsys }
    const h = houses(inp.ut, inp.lat, inp.lon, inp.hsys);
    const pts = {};
    for (const k of POINT_KEYS) { const L = bodyLon(k, inp.ut); if (Number.isFinite(L)) pts[k] = mkPoint(k, L, bodySpeed(k, inp.ut), h); }
    pts.ASC = mkPoint('ASC', h.asc, null, h);
    pts.MC = mkPoint('MC', h.mc, null, h);
    const isDay = norm(pts.Sun.lon - h.asc) > 180;
    const sun = pts.Sun.lon, moon = pts.Moon.lon;
    pts.Fortune = mkPoint('Fortune', norm(isDay ? h.asc + moon - sun : h.asc + sun - moon), null, h);
    pts.Spirit = mkPoint('Spirit', norm(isDay ? h.asc + sun - moon : h.asc + moon - sun), null, h);
    const dig = {};
    for (const p of CLASSICAL) dig[p] = dignities(p, pts[p].lon, isDay);
    const c = { inp, ut: inp.ut, lat: inp.lat, lon: inp.lon, houses: h, pts, isDay, dig };
    c.aspects = chartAspects(c);
    c.chartRuler = RULER[signOf(h.asc)];
    return c;
  }

  function aspectOf(l1, l2, scale) {
    const d = Math.abs(sdiff(l1, l2));
    let best = null;
    for (const a of ASPECTS) {
      const dev = Math.abs(d - a.angle);
      if (dev <= a.orb * (scale || 1) && (!best || dev < best.dev)) best = { asp: a, dev };
    }
    return best;
  }
  function chartAspects(c) {
    const out = [];
    for (let i = 0; i < ASPECT_KEYS.length; i++) {
      for (let j = i + 1; j < ASPECT_KEYS.length; j++) {
        const a = c.pts[ASPECT_KEYS[i]], b = c.pts[ASPECT_KEYS[j]];
        if (!a || !b || (a.key === 'ASC' && b.key === 'MC')) continue;
        const scale = (a.key === 'NorthNode' || b.key === 'NorthNode' || a.key === 'Chiron' || b.key === 'Chiron') ? 0.5 : (['ASC', 'MC'].includes(a.key) || ['ASC', 'MC'].includes(b.key) ? 0.75 : 1);
        const r = aspectOf(a.lon, b.lon, scale);
        if (!r) continue;
        let applying = null;
        if (a.speed != null && b.speed != null) {
          const dt = 0.01;
          const now = Math.abs(Math.abs(sdiff(a.lon, b.lon)) - r.asp.angle);
          const later = Math.abs(Math.abs(sdiff(a.lon + a.speed * dt, b.lon + b.speed * dt)) - r.asp.angle);
          applying = later < now;
        }
        out.push({ a: a.key, b: b.key, asp: r.asp.key, dev: r.dev, applying });
      }
    }
    out.sort((x, y) => x.dev - y.dev);
    return out;
  }

  // ---------------------------------------------------------------- kök bulma
  function bisect(f, a, b, fa) {
    if (fa === undefined) fa = f(a);
    const fb0 = f(b);
    if ((fa < 0) === (fb0 < 0)) {
      // işaret değişmiyor: eski ikiye bölme davranışı korunur
      for (let i = 0; i < 60; i++) {
        const m = (a + b) / 2, fm = f(m);
        if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m;
        if (b - a < 1e-5) break;
      }
      return (a + b) / 2;
    }
    // Illinois (kirişli regula falsi): kök aralıkta kalır, aynı kesinliğe ~3 kat az hesapla ulaşır.
    let fb = fb0, side = 0, x = (a + b) / 2, px = Infinity;
    for (let i = 0; i < 60; i++) {
      x = (a * fb - b * fa) / (fb - fa);
      if (!(x > a && x < b)) x = (a + b) / 2;
      const fx = f(x);
      if (fx === 0) return x;
      if ((fx < 0) === (fa < 0)) { a = x; fa = fx; if (side === -1) fb /= 2; side = -1; }
      else { b = x; fb = fx; if (side === 1) fa /= 2; side = 1; }
      if (Math.abs(x - px) < 2e-6 || b - a < 1e-5) break;
      px = x;
    }
    return x;
  }
  function crossings(uts, vals, fn, aim) {
    const out = [];
    let prev = sdiff(vals[0], aim);
    for (let i = 1; i < uts.length; i++) {
      const cur = sdiff(vals[i], aim);
      if (((prev < 0 && cur >= 0) || (prev >= 0 && cur < 0)) && Math.abs(cur - prev) < 90) {
        out.push(bisect(u => sdiff(fn(u), aim), uts[i - 1], uts[i], prev));
      }
      prev = cur;
    }
    return out;
  }
  function windows(uts, vals, fn, aim, orb) {
    const out = [];
    let inside = Math.abs(sdiff(vals[0], aim)) <= orb, start = inside ? uts[0] : null, open = inside;
    for (let i = 1; i < uts.length; i++) {
      const v = Math.abs(sdiff(vals[i], aim)) <= orb;
      if (v !== inside) {
        const b = bisect(u => Math.abs(sdiff(fn(u), aim)) - orb, uts[i - 1], uts[i]);
        if (v) { start = b; open = false; } else { out.push({ start, end: b, openStart: open, openEnd: false }); }
        inside = v;
      }
    }
    if (inside) out.push({ start, end: uts[uts.length - 1], openStart: open, openEnd: true });
    return out;
  }
  function range(u0, u1, step) { const a = []; for (let u = u0; u <= u1 + 1e-9; u += step) a.push(u); return a; }
  function aimsFor(target, aspKeys) {
    const res = [];
    for (const k of aspKeys) {
      const a = ASP[k];
      if (a.angle === 0 || a.angle === 180) res.push({ asp: k, aim: norm(target + a.angle) });
      else { res.push({ asp: k, aim: norm(target + a.angle) }); res.push({ asp: k, aim: norm(target - a.angle) }); }
    }
    return res;
  }

  // ---------------------------------------------------------------- transitler
  const TRANSIT_BODIES = [
    { key: 'Pluto', orb: 1, gap: 330, w: 3 }, { key: 'Neptune', orb: 1, gap: 330, w: 3 }, { key: 'Uranus', orb: 1, gap: 330, w: 3 },
    { key: 'Saturn', orb: 1, gap: 300, w: 3 }, { key: 'Jupiter', orb: 1, gap: 250, w: 2 },
    { key: 'NorthNode', orb: 1, gap: 120, w: 1, aspects: ['conj', 'opp'] }, { key: 'Mars', orb: 1, gap: 110, w: 1, fast: true }
  ];
  const TARGET_W = { Sun: 2, Moon: 2, ASC: 2, MC: 2, Mercury: 1, Venus: 1, Mars: 1, Jupiter: 1, Saturn: 1, Uranus: 0, Neptune: 0, Pluto: 0, NorthNode: 0, Fortune: 1, Spirit: 1 };
  function transitTargets(natal) {
    const all = ['conj', 'sext', 'sq', 'tri', 'opp'];
    const t = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'ASC', 'MC'].map(k => ({ key: k, lon: natal.pts[k].lon, aspects: all }));
    t.push({ key: 'NorthNode', lon: natal.pts.NorthNode.lon, aspects: ['conj', 'opp'] });
    t.push({ key: 'Fortune', lon: natal.pts.Fortune.lon, aspects: ['conj'] });
    t.push({ key: 'Spirit', lon: natal.pts.Spirit.lon, aspects: ['conj'] });
    return t;
  }
  function transitEvents(natal, u0, u1, opts) {
    const pad = opts && opts.pad != null ? opts.pad : 420, uts = range(Math.floor(u0) - pad, Math.ceil(u1) + pad, 1);
    const targets = transitTargets(natal);
    const ev = [];
    for (const tb of TRANSIT_BODIES) {
      if (opts && opts.skipFast && tb.fast) continue;
      if (opts && opts.only && !opts.only.includes(tb.key)) continue;
      const fn = u => bodyLon(tb.key, u);
      const vals = uts.map(fn);
      const orb = settings.transitOrb || tb.orb;
      for (const tg of targets) {
        if (tb.key === 'NorthNode' && tg.key === 'NorthNode') continue;
        const aspKeys = tg.aspects.filter(a => !tb.aspects || tb.aspects.includes(a));
        for (const { asp, aim } of aimsFor(tg.lon, aspKeys)) {
          const ws = windows(uts, vals, fn, aim, orb);
          if (!ws.length) continue;
          const roots = crossings(uts, vals, fn, aim);
          // pencereleri seriye grupla (retro döngüsü)
          const series = [];
          for (const w of ws) {
            const last = series[series.length - 1];
            if (last && w.start - last.end < tb.gap) { last.end = w.end; last.wins.push(w); } else series.push({ start: w.start, end: w.end, wins: [w] });
          }
          for (const s of series) {
            if (s.end < u0 || s.start > u1) continue;
            const rs = roots.filter(r => r >= s.start - 1e-4 && r <= s.end + 1e-4);
            const a = ASP[asp];
            const base = tb.w + (TARGET_W[tg.key] || 0) + (a.kind !== 'soft' ? 1 : 0);
            rs.forEach((r, i) => {
              ev.push({ tech: 'transit', fast: !!tb.fast, ut: r, body: tb.key, target: tg.key, asp, pass: i + 1, passes: rs.length, hits: rs, retro: bodySpeed(tb.key, r) < 0, win: [s.start, s.end], wins: s.wins.map(w => [w.start, w.end]), w: base });
            });
            if (!rs.length) {
              // kesinleşmeden dönen temas: en yakın an
              let best = null;
              for (let i = 0; i < uts.length; i++) if (uts[i] >= s.start && uts[i] <= s.end) { const d = Math.abs(sdiff(vals[i], aim)); if (!best || d < best.d) best = { u: uts[i], d }; }
              if (best) ev.push({ tech: 'transit', fast: !!tb.fast, ut: best.u, body: tb.key, target: tg.key, asp, pass: 0, passes: 0, near: best.d, retro: bodySpeed(tb.key, best.u) < 0, win: [s.start, s.end], wins: s.wins.map(w => [w.start, w.end]), w: base - 1 });
            }
          }
        }
      }
    }
    return ev.filter(e => e.ut >= u0 - 1e-6 && e.ut <= u1 + 1e-6);
  }

  // giriş (burç ve natal ev) ve istasyonlar
  function ingressEvents(natal, u0, u1) {
    const ev = [];
    const uts = range(Math.floor(u0) - 1, Math.ceil(u1) + 1, 1);
    const cusps = natal.houses.cusps;
    for (const key of ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode']) {
      const fn = u => bodyLon(key, u);
      const vals = uts.map(fn);
      for (let i = 1; i < uts.length; i++) {
        const s1 = signOf(vals[i - 1]), s2 = signOf(vals[i]);
        if (s1 !== s2) {
          const bd = s2 === (s1 + 1) % 12 ? s2 * 30 : s1 * 30;
          const u = bisect(x => sdiff(fn(x), bd), uts[i - 1], uts[i]);
          if (u >= u0 && u <= u1) ev.push({ tech: 'ingress', ut: u, body: key, sign: s2, retro: s2 !== (s1 + 1) % 12, w: key === 'NorthNode' ? 1 : (['Uranus', 'Neptune', 'Pluto'].includes(key) ? 3 : 2) });
        }
        const h1 = houseOf(vals[i - 1], cusps), h2 = houseOf(vals[i], cusps);
        if (h1 !== h2) {
          const nextH = h1 === 12 ? 1 : h1 + 1;
          const bd = h2 === nextH ? cusps[h2] : cusps[h1];
          const u = bisect(x => sdiff(fn(x), bd), uts[i - 1], uts[i]);
          if (u >= u0 && u <= u1) ev.push({ tech: 'house', ut: u, body: key, house: h2, retro: h2 !== nextH, w: key === 'NorthNode' ? 1 : (key === 'Jupiter' ? 2 : 3) });
        }
      }
    }
    return ev;
  }
  function stationEvents(natal, u0, u1) {
    const ev = [];
    const uts = range(Math.floor(u0) - 1, Math.ceil(u1) + 1, 1);
    const targets = transitTargets(natal);
    for (const key of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      const sp = uts.map(u => bodySpeed(key, u));
      for (let i = 1; i < uts.length; i++) {
        if ((sp[i - 1] < 0) !== (sp[i] < 0)) {
          const u = bisect(x => bodySpeed(key, x), uts[i - 1], uts[i], sp[i - 1]);
          if (u < u0 || u > u1) continue;
          const lon = bodyLon(key, u);
          const contacts = [];
          for (const tg of targets) {
            const r = aspectOf(lon, tg.lon, 1);
            if (!r) continue;
            const lim = r.asp.angle === 0 ? 2 : 1;
            if (r.dev <= lim && tg.aspects.includes(r.asp.key)) contacts.push({ target: tg.key, asp: r.asp.key, dev: r.dev });
          }
          const slow = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(key);
          ev.push({ tech: 'station', ut: u, body: key, dir: sp[i - 1] > 0 ? 'R' : 'D', lon, contacts, w: contacts.length ? (slow ? 4 : 3) : 1 });
        }
      }
    }
    return ev;
  }
  function eclipseEvents(natal, u0, u1) {
    const ev = [];
    const targets = transitTargets(natal);
    const d0 = dateFromUt(u0);
    const contactsFor = lon => {
      const cs = [];
      for (const tg of targets) {
        const r = aspectOf(lon, tg.lon, 1);
        if (!r) continue;
        if ((r.asp.angle === 0 || r.asp.angle === 180) && r.dev <= 3) cs.push({ target: tg.key, asp: r.asp.key, dev: r.dev });
        else if (r.asp.angle === 90 && r.dev <= 1.5 && ['Sun', 'Moon', 'ASC', 'MC'].includes(tg.key)) cs.push({ target: tg.key, asp: 'sq', dev: r.dev });
      }
      return cs;
    };
    let le = A.SearchLunarEclipse(d0);
    while (le && le.peak.ut <= u1) {
      const lon = bodyLon('Moon', le.peak.ut);
      const cs = contactsFor(lon);
      ev.push({ tech: 'eclipse', ut: le.peak.ut, body: 'Moon', kind: le.kind, solar: false, lon, house: houseOf(lon, natal.houses.cusps), contacts: cs, w: cs.length ? (cs.some(c => ['Sun', 'Moon', 'ASC', 'MC'].includes(c.target)) ? 5 : 4) : 1 });
      le = A.NextLunarEclipse(le.peak);
    }
    let se = A.SearchGlobalSolarEclipse(d0);
    while (se && se.peak.ut <= u1) {
      const lon = bodyLon('Sun', se.peak.ut);
      const cs = contactsFor(lon);
      ev.push({ tech: 'eclipse', ut: se.peak.ut, body: 'Sun', kind: se.kind, solar: true, lon, house: houseOf(lon, natal.houses.cusps), contacts: cs, w: cs.length ? (cs.some(c => ['Sun', 'Moon', 'ASC', 'MC'].includes(c.target)) ? 5 : 4) : 1 });
      se = A.NextGlobalSolarEclipse(se.peak);
    }
    return ev;
  }

  function lunations(natal, u0, u1) {
    const out = [], targets = transitTargets(natal);
    const ecl = eclipseEvents(natal, u0 - 2, u1 + 2);
    for (const [ang, type] of [[0, 'new'], [180, 'full']]) {
      let t = T(u0);
      for (let guard = 0; guard < 20; guard++) {
        const r = A.SearchMoonPhase(ang, t, 40);
        if (!r || r.ut > u1) break;
        const lon = bodyLon('Moon', r.ut);
        const contacts = [];
        for (const tg of targets) {
          const a = aspectOf(lon, tg.lon, 1);
          if (!a) continue;
          if ((a.asp.angle === 0 || a.asp.angle === 180) && a.dev <= 3 && tg.aspects.includes(a.asp.key)) contacts.push({ target: tg.key, asp: a.asp.key, dev: a.dev });
          else if (a.asp.angle === 90 && a.dev <= 1.5 && ['Sun', 'Moon', 'ASC', 'MC'].includes(tg.key)) contacts.push({ target: tg.key, asp: 'sq', dev: a.dev });
        }
        contacts.sort((x, y) => x.dev - y.dev);
        const e = ecl.find(x => Math.abs(x.ut - r.ut) < 1);
        out.push({ tech: 'lunation', type, ut: r.ut, lon, sign: signOf(lon), house: houseOf(lon, natal.houses.cusps), oppHouse: houseOf(norm(lon + 180), natal.houses.cusps), contacts, eclipse: e ? e.kind : null, w: e ? 5 : (contacts.length ? 3 : 1) });
        t = r.AddDays(2);
      }
    }
    return out.sort((a, b) => a.ut - b.ut);
  }

  // ---------------------------------------------------------------- progresyon ve güneş arkı
  const progUt = (natal, ut) => natal.ut + (ut - natal.ut) / TROPICAL_YEAR;
  function progAngles(natal, ut) {
    const sa = norm(bodyLon('Sun', progUt(natal, ut)) - natal.pts.Sun.lon);
    const mc = norm(natal.houses.mc + sa);
    const asc = ascFromRamc(raFromEcl(mc, natal.houses.eps), natal.houses.eps, natal.lat);
    return { sa, mc, asc };
  }
  function progressedChart(natal, ut) {
    const pu = progUt(natal, ut);
    const pts = {};
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      const lon = bodyLon(k, pu), sp = bodySpeed(k, pu);
      pts[k] = { key: k, lon, speed: sp, retro: sp < 0, sign: signOf(lon), deg: lon - signOf(lon) * 30, house: houseOf(lon, natal.houses.cusps) };
    }
    const ang = progAngles(natal, ut);
    pts.ASC = { key: 'ASC', lon: ang.asc, sign: signOf(ang.asc), deg: ang.asc - signOf(ang.asc) * 30, house: houseOf(ang.asc, natal.houses.cusps) };
    pts.MC = { key: 'MC', lon: ang.mc, sign: signOf(ang.mc), deg: ang.mc - signOf(ang.mc) * 30, house: houseOf(ang.mc, natal.houses.cusps) };
    const phase = norm(pts.Moon.lon - pts.Sun.lon);
    return { ut, pu, pts, sa: ang.sa, phase };
  }
  const NATAL_TARGETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'ASC', 'MC'];
  function progressionEvents(natal, u0, u1) {
    const ev = [];
    const uts = range(Math.floor(u0) - 2, Math.ceil(u1) + 2, 1);
    const all = ['conj', 'sext', 'sq', 'tri', 'opp'];
    const movers = [
      { key: 'Moon', w: 2 }, { key: 'Sun', w: 4 }, { key: 'Mercury', w: 3 }, { key: 'Venus', w: 3 }, { key: 'Mars', w: 4 }
    ];
    for (const m of movers) {
      const fn = u => bodyLon(m.key, progUt(natal, u));
      const vals = uts.map(fn);
      for (const tk of NATAL_TARGETS) {
        if (tk === m.key && m.key !== 'Moon') continue; // ilerletilmiş Ay natal Ay'a açı yapabilir (ör. ilerletilmiş Ay dönüşü)
        for (const { asp, aim } of aimsFor(natal.pts[tk].lon, all)) {
          for (const r of crossings(uts, vals, fn, aim)) {
            if (r < u0 || r > u1) continue;
            ev.push({ tech: 'prog', ut: r, body: m.key, target: tk, asp, w: m.w + ((TARGET_W[tk] || 0) >= 2 ? 1 : 0) });
          }
        }
      }
      if (m.key === 'Moon') {
        for (let i = 1; i < uts.length; i++) {
          const s1 = signOf(vals[i - 1]), s2 = signOf(vals[i]);
          if (s1 !== s2) { const u = bisect(x => sdiff(fn(x), s2 * 30), uts[i - 1], uts[i]); if (u >= u0 && u <= u1) ev.push({ tech: 'progIngress', ut: u, body: 'Moon', sign: s2, w: 3 }); }
          const h1 = houseOf(vals[i - 1], natal.houses.cusps), h2 = houseOf(vals[i], natal.houses.cusps);
          if (h1 !== h2) { const u = bisect(x => sdiff(fn(x), natal.houses.cusps[h2]), uts[i - 1], uts[i]); if (u >= u0 && u <= u1) ev.push({ tech: 'progHouse', ut: u, body: 'Moon', house: h2, w: 2 }); }
        }
        // ilerletilmiş ay evreleri (Güneş-Ay)
        const ph = u => sdiff(fn(u), bodyLon('Sun', progUt(natal, u)));
        const pv = uts.map(ph);
        for (const [ang, name] of [[0, 'Yeni Ay'], [45, 'Hilal'], [90, 'İlk Dördün'], [135, 'Şişkin Ay'], [180, 'Dolunay'], [-135, 'Yayılan Ay'], [-90, 'Son Dördün'], [-45, 'Balsamik Ay']]) {
          for (let i = 1; i < uts.length; i++) {
            const a = sdiff(pv[i - 1], ang), b = sdiff(pv[i], ang);
            if (a < 0 && b >= 0 && Math.abs(b - a) < 90) {
              const u = bisect(x => sdiff(ph(x), ang), uts[i - 1], uts[i], a);
              if (u >= u0 && u <= u1) ev.push({ tech: 'progPhase', ut: u, phase: name, lon: fn(u), w: ang % 90 === 0 ? 3 : 2 });
            }
          }
        }
      }
    }
    // ilerletilmiş ASC ve MC → natal gezegenler
    for (const ak of ['ASC', 'MC']) {
      const fn = u => progAngles(natal, u)[ak === 'ASC' ? 'asc' : 'mc'];
      const vals = uts.map(fn);
      for (const tk of NATAL_TARGETS) {
        if (tk === 'ASC' || tk === 'MC') continue;
        for (const { asp, aim } of aimsFor(natal.pts[tk].lon, ['conj', 'sq', 'opp', 'tri', 'sext'])) {
          for (const r of crossings(uts, vals, fn, aim)) if (r >= u0 && r <= u1) ev.push({ tech: 'progAngle', ut: r, body: ak, target: tk, asp, w: 4 + ((TARGET_W[tk] || 0) >= 2 ? 1 : 0) });
        }
      }
      for (let i = 1; i < uts.length; i++) {
        const s1 = signOf(vals[i - 1]), s2 = signOf(vals[i]);
        if (s1 !== s2) { const u = bisect(x => sdiff(fn(x), s2 * 30), uts[i - 1], uts[i]); if (u >= u0 && u <= u1) ev.push({ tech: 'progIngress', ut: u, body: ak, sign: s2, w: 4 }); }
      }
    }
    return ev;
  }
  function solarArcEvents(natal, u0, u1) {
    const ev = [];
    const uts = range(Math.floor(u0) - 2, Math.ceil(u1) + 2, 1);
    const saFn = u => norm(bodyLon('Sun', progUt(natal, u)) - natal.pts.Sun.lon);
    const saVals = uts.map(saFn);
    const keys = NATAL_TARGETS;
    for (const dk of keys) {
      const base = natal.pts[dk].lon;
      const fn = u => norm(base + saFn(u));
      const vals = saVals.map(s => norm(base + s));
      for (const tk of keys) {
        if (tk === dk) continue;
        if ((dk === 'ASC' && tk === 'MC') || (dk === 'MC' && tk === 'ASC')) continue;
        for (const { asp, aim } of aimsFor(natal.pts[tk].lon, ['conj', 'sq', 'opp', 'tri', 'sext'])) {
          for (const r of crossings(uts, vals, fn, aim)) {
            if (r < u0 || r > u1) continue;
            const strong = ['Sun', 'Moon', 'ASC', 'MC'];
            ev.push({ tech: 'sa', ut: r, body: dk, target: tk, asp, w: 3 + (strong.includes(dk) || strong.includes(tk) ? 1 : 0) + (ASP[asp].kind !== 'soft' ? 1 : 0) });
          }
        }
      }
    }
    return ev;
  }

  // ---------------------------------------------------------------- zaman lordları
  function birthParts(natal) { const d = dateFromUt(natal.ut); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), ms: d.getTime() - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) }; }
  function anniversaryUt(natal, n) {
    const b = birthParts(natal);
    let day = b.d;
    const y = b.y + n;
    if (b.m === 1 && b.d === 29 && !((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0)) day = 28;
    return utFromDate(new Date(Date.UTC(y, b.m, day) + b.ms));
  }
  function ageAt(natal, ut) {
    let n = Math.floor((ut - natal.ut) / 365.2425);
    while (anniversaryUt(natal, n + 1) <= ut) n++;
    while (n > 0 && anniversaryUt(natal, n) > ut) n--;
    return n;
  }
  function profectionAt(natal, ut) {
    const age = ageAt(natal, ut);
    const ys = anniversaryUt(natal, age), ye = anniversaryUt(natal, age + 1);
    const ascS = signOf(natal.houses.asc);
    const sign = (ascS + age) % 12;
    const mi = Math.min(11, Math.floor((ut - ys) / (ye - ys) * 12));
    const msign = (sign + mi) % 12;
    return { age, house: (age % 12) + 1, sign, lord: RULER[sign], start: ys, end: ye, month: { index: mi, sign: msign, lord: RULER[msign], house: ((age + mi) % 12) + 1, start: ys + (ye - ys) * mi / 12, end: ys + (ye - ys) * (mi + 1) / 12 } };
  }
  function firdaria(natal, years) {
    const Y = settings.firdarYear;
    const seq = natal.isDay ? FIRDAR_DAY : FIRDAR_NIGHT;
    const out = [];
    let t = natal.ut;
    for (let cyc = 0; t - natal.ut < (years || 110) * Y; cyc++) {
      for (const [lord, yrs] of seq) {
        const end = t + yrs * Y;
        const subs = [];
        if (lord !== 'NorthNode' && lord !== 'SouthNode') {
          const len = yrs * Y / 7, i0 = CHALDEAN.indexOf(lord);
          for (let k = 0; k < 7; k++) subs.push({ lord: CHALDEAN[(i0 + k) % 7], start: t + k * len, end: t + (k + 1) * len });
        }
        out.push({ lord, years: yrs, start: t, end, subs, cycle: cyc });
        t = end;
      }
    }
    return out;
  }
  function firdarAt(natal, ut) {
    for (const p of firdaria(natal)) if (ut >= p.start && ut < p.end) return { major: p, sub: p.subs.find(s => ut >= s.start && ut < s.end) || null };
    return null;
  }

  // Zodyakal salınım
  function zrSubs(parent, level) {
    const unit = settings.zrYear / Math.pow(12, level - 1);
    const out = [];
    let t = parent.start, s = parent.sign, n = 0, lb = false;
    while (t < parent.end - 1e-9) {
      const len = ZR_YEARS[s] * unit;
      out.push({ level, sign: s, lord: RULER[s], start: t, end: Math.min(t + len, parent.end), full: t + len, lb, truncated: t + len > parent.end + 1e-9 });
      t += len; n++;
      lb = false;
      s = (s + 1) % 12;
      if (n === 12) { s = (parent.sign + 6) % 12; lb = true; }
    }
    return out;
  }
  function zrL1(natal, lotKey, years) {
    const sign0 = natal.pts[lotKey].sign;
    return zrSubs({ sign: sign0, start: natal.ut, end: natal.ut + (years || 110) * settings.zrYear * 1.02 }, 1);
  }
  function zrPeak(natal, sign) {
    const rel = (sign - natal.pts.Fortune.sign + 12) % 12;
    return { 0: 1, 3: 4, 6: 7, 9: 10 }[rel] || null;
  }
  function zrAt(natal, lotKey, ut) {
    const chain = [];
    let list = zrL1(natal, lotKey);
    for (let level = 1; level <= 4; level++) {
      const p = list.find(x => ut >= x.start && ut < x.end);
      if (!p) break;
      chain.push(Object.assign({}, p, { peak: zrPeak(natal, p.sign) }));
      if (level < 4) list = zrSubs(p, level + 1);
    }
    return chain;
  }
  function zrPeriodsIn(natal, lotKey, u0, u1, maxLevel) {
    const out = [];
    const walk = (list, level) => {
      for (const p of list) {
        if (p.end < u0 || p.start > u1) continue;
        out.push(Object.assign({}, p, { lot: lotKey, peak: zrPeak(natal, p.sign) }));
        if (level < maxLevel) walk(zrSubs(p, level + 1), level + 1);
      }
    };
    walk(zrL1(natal, lotKey), 1);
    return out;
  }
  function timeLordEvents(natal, u0, u1) {
    const ev = [];
    // yıllık ve aylık profeksiyon
    for (let n = ageAt(natal, u0); anniversaryUt(natal, n) <= u1; n++) {
      const ys = anniversaryUt(natal, n), ye = anniversaryUt(natal, n + 1);
      const pr = profectionAt(natal, ys + 0.01);
      if (ys >= u0 && ys <= u1) ev.push({ tech: 'profYear', ut: ys, age: n, house: pr.house, sign: pr.sign, lord: pr.lord, w: 5 });
      for (let k = 1; k < 12; k++) {
        const u = ys + (ye - ys) * k / 12;
        if (u < u0 || u > u1) continue;
        const ms = (pr.sign + k) % 12;
        ev.push({ tech: 'profMonth', ut: u, sign: ms, lord: RULER[ms], house: ((n + k) % 12) + 1, w: 1 });
      }
    }
    // firdar
    for (const p of firdaria(natal)) {
      if (p.start >= u0 && p.start <= u1) ev.push({ tech: 'firdar', ut: p.start, major: p.lord, sub: p.subs.length ? p.subs[0].lord : null, w: 5 });
      for (const s of p.subs.slice(1)) if (s.start >= u0 && s.start <= u1) ev.push({ tech: 'firdar', ut: s.start, major: p.lord, sub: s.lord, w: 3 });
    }
    // ZR (Ruh: L1-L3, Talih: L1-L3)
    for (const lot of ['Spirit', 'Fortune']) {
      for (const p of zrPeriodsIn(natal, lot, u0, u1, 3)) {
        if (p.start < u0 || p.start > u1) continue;
        let w = p.level === 1 ? 6 : p.level === 2 ? 4 : 1;
        if (p.peak === 10 && p.level <= 2) w += 1;
        if (p.lb && p.level <= 2) w += 2;
        if (lot === 'Fortune' && p.level === 3) w = 0;
        ev.push({ tech: 'zr', ut: p.start, lot, level: p.level, sign: p.sign, lord: p.lord, peak: p.peak, lb: p.lb, end: p.end, w });
      }
    }
    return ev;
  }

  // ---------------------------------------------------------------- güneş dönüşü
  function solarReturn(natal, year, lat, lon, hsys) {
    const b = birthParts(natal);
    const start = utFromDate(new Date(Date.UTC(year, b.m, b.d))) - 4;
    const t = A.SearchSunLongitude(natal.pts.Sun.lon, T(start), 10);
    if (!t) return null;
    const c = chart({ ut: t.ut, lat, lon, hsys });
    c.natalHouseOfAsc = houseOf(c.houses.asc, natal.houses.cusps);
    for (const k in c.pts) c.pts[k].natalHouse = houseOf(c.pts[k].lon, natal.houses.cusps);
    return c;
  }
  function solarReturnFor(natal, ut, lat, lon, hsys) {
    const y = dateFromUt(ut).getUTCFullYear();
    let sr = solarReturn(natal, y, lat, lon, hsys);
    if (sr && sr.ut > ut) sr = solarReturn(natal, y - 1, lat, lon, hsys);
    return sr;
  }


  // ---------------------------------------------------------------- draconic harita
  // Zodyak Kuzey Düğüm'den başlatılır: her boylamdan Kuzey Düğüm boylamı çıkarılır. Evler aynı kaydırmayla döner.
  const DRAC_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron', 'ASC', 'MC'];
  function draconicChart(natal, noAngles) {
    const nn = natal.pts.NorthNode.lon, pts = {}, keys = [];
    for (const k of DRAC_KEYS) {
      const p = natal.pts[k]; if (!p || (noAngles && (k === 'ASC' || k === 'MC'))) continue;
      const lon = norm(p.lon - nn);
      pts[k] = { key: k, nat: p.lon, lon, sign: signOf(lon), deg: lon - signOf(lon) * 30, house: p.house, onNatal: houseOf(lon, natal.houses.cusps), retro: p.retro };
      keys.push(k);
    }
    const cusps = natal.houses.cusps.map((x, i) => i === 0 ? 0 : norm(x - nn));
    return { nn, pts, keys, asc: norm(natal.houses.asc - nn), mc: norm(natal.houses.mc - nn), cusps };
  }
  // draconic noktası ile doğum noktası arasındaki kavuşum, karşıt, kare, üçgen, sekstil
  function draconicNatalAspects(natal, D, noAngles) {
    const orb = { 0: 2, 180: 2, 90: 2, 120: 1.5, 60: 1.5 }, nm = { 0: 'conj', 180: 'opp', 90: 'sq', 120: 'tri', 60: 'sext' }, out = [];
    const NK = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].concat(noAngles ? [] : ['ASC', 'MC']);
    for (const a of D.keys) for (const b of NK) {
      const q = natal.pts[b]; if (!q) continue;
      const d = Math.abs(sdiff(D.pts[a].lon, q.lon));
      for (const ang of [0, 60, 90, 120, 180]) { const dv = Math.abs(d - ang); if (dv <= orb[ang]) out.push({ a, b, asp: nm[ang], dev: dv, same: a === b }); }
    }
    out.sort((x, y) => x.dev - y.dev);
    return out;
  }

  // ---------------------------------------------------------------- ay dönüşü
  // Ay'ın doğum haritasındaki konumuna döndüğü an (yaklaşık 27,3 günde bir)
  function lunarReturnAfter(natal, from, lat, lon, hsys) {
    const aim = natal.pts.Moon.lon, f = u => sdiff(bodyLon('Moon', u), aim);
    let a = from, fa = f(a);
    for (let i = 0; i < 70; i++) {
      const b = a + 0.5, fb = f(b);
      if (fa < 0 && fb >= 0 && Math.abs(fb - fa) < 90) {
        const ut = bisect(f, a, b, fa), c = chart({ ut, lat, lon, hsys });
        c.natalHouseOfAsc = houseOf(c.houses.asc, natal.houses.cusps);
        for (const k in c.pts) c.pts[k].natalHouse = houseOf(c.pts[k].lon, natal.houses.cusps);
        return c;
      }
      a = b; fa = fb;
    }
    return null;
  }
  // ut anında yürürlükte olan (önceki) ve sonraki ay dönüşü
  function lunarReturns(natal, ut, lat, lon, hsys) {
    let prev = lunarReturnAfter(natal, ut - 29, lat, lon, hsys);
    if (prev && prev.ut > ut) prev = lunarReturnAfter(natal, ut - 58, lat, lon, hsys);
    let cur = prev; const list = [];
    for (let i = 0; i < 4 && cur; i++) { list.push(cur); cur = lunarReturnAfter(natal, cur.ut + 20, lat, lon, hsys); }
    const idx = list.filter(x => x.ut <= ut).length - 1;
    return { prev: idx >= 0 ? list[idx] : null, next: list[idx + 1] || null };
  }
  // Davison: iki doğum anının ve iki doğum yerinin orta noktası için kurulan gerçek harita
  function davison(a, b, hsys) {
    const ut = (a.ut + b.ut) / 2, lat = (a.lat + b.lat) / 2, lon = ((a.lon + sdiff(b.lon, a.lon) / 2 + 540) % 360) - 180;
    const c = chart({ ut, lat, lon, hsys });
    c.davison = true;
    return c;
  }

  // ---------------------------------------------------------------- Huber yaş noktası (Koch evleri, ev başına 6 yıl)
  const GOLD = (Math.sqrt(5) - 1) / 2; // 0,618: düşük nokta; 0,382: denge noktası
  const AP_ASP = { 0: 'conj', 30: 'ss', 60: 'sext', 90: 'sq', 120: 'tri', 150: 'qx', 180: 'opp' };
  const AP_TARGETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'];
  function kochOf(natal) {
    if (!natal._koch) natal._koch = houses(natal.ut, natal.lat, natal.lon, 'K');
    return natal._koch;
  }
  function apHouse(natal, cyc, hi) {
    const cu = kochOf(natal).cusps, c0 = cu[hi], c1 = cu[hi === 12 ? 1 : hi + 1], span = norm(c1 - c0);
    const a0 = cyc * 72 + (hi - 1) * 6;
    return { house: hi, cycle: cyc + 1, c0, span, a0, a1: a0 + 6, start: natal.ut + a0 * TROPICAL_YEAR, end: natal.ut + (a0 + 6) * TROPICAL_YEAR,
      lp: norm(c0 + GOLD * span), bp: norm(c0 + (1 - GOLD) * span), lpUt: natal.ut + (a0 + 6 * GOLD) * TROPICAL_YEAR, bpUt: natal.ut + (a0 + 6 * (1 - GOLD)) * TROPICAL_YEAR };
  }
  function agePoint(natal, ut) {
    const age = (ut - natal.ut) / TROPICAL_YEAR;
    if (age < 0) return null;
    const cyc = Math.floor(age / 72), hi = Math.floor((age - cyc * 72) / 6) + 1;
    const H = apHouse(natal, cyc, hi), f = (age - H.a0) / 6;
    const lon = norm(H.c0 + f * H.span);
    const zone = f < 1 - GOLD ? 'cusp' : f < GOLD ? 'mid' : 'low';
    return Object.assign(H, { age, frac: f, lon, sign: signOf(lon), deg: norm(lon) - signOf(lon) * 30, speed: H.span / 6, zone, hsys: kochOf(natal).hsys });
  }
  // yaş noktasının [u0,u1] içindeki eşikleri: ev başlangıcı, denge ve düşük nokta, burç değişimi ve natal noktalara 30°'nin katı açılar
  function apEvents(natal, u0, u1) {
    const out = [];
    const ageOf = u => (u - natal.ut) / TROPICAL_YEAR, utOf = a => natal.ut + a * TROPICAL_YEAR;
    const g0 = Math.max(0, ageOf(u0)), g1 = ageOf(u1);
    if (g1 <= 0) return out;
    for (let b = Math.floor(g0 / 6) * 6; b < g1; b += 6) {
      const cyc = Math.floor(b / 72), hi = Math.floor((b - cyc * 72) / 6) + 1;
      const H = apHouse(natal, cyc, hi);
      const push = (a, o) => { if (a >= g0 && a < g1) out.push(Object.assign({ tech: 'ap', ut: utOf(a), house: hi, cycle: H.cycle, speed: H.span / 6 }, o)); };
      push(H.a0, { type: 'cusp', lon: H.c0, w: [1, 4, 7, 10].includes(hi) ? 4 : 3 });
      push(H.a0 + 6 * (1 - GOLD), { type: 'bp', lon: H.bp, w: 2 });
      push(H.a0 + 6 * GOLD, { type: 'lp', lon: H.lp, w: 3 });
      for (let k = 1; k <= 12; k++) { const f = norm(k * 30 - H.c0) / H.span; if (f > 0 && f < 1) push(H.a0 + 6 * f, { type: 'sign', sign: signOf(k * 30 + 0.001), lon: norm(k * 30), w: 1 }); }
      for (const tk of AP_TARGETS) {
        const tp = natal.pts[tk]; if (!tp) continue;
        for (let k = 0; k < 12; k++) {
          const aim = norm(tp.lon + k * 30), f = norm(aim - H.c0) / H.span;
          if (f >= 1) continue;
          const ang = Math.min(k, 12 - k) * 30, asp = AP_ASP[ang];
          const tw = ['Sun', 'Moon'].includes(tk) ? 1.5 : ['Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].includes(tk) ? 0.75 : 1;
          const aw = { conj: 3, opp: 2, sq: 2, tri: 2, sext: 1, qx: 1, ss: 0.5 }[asp];
          push(H.a0 + 6 * f, { type: 'asp', target: tk, asp, lon: aim, w: Math.round(aw * tw * 10) / 10 });
        }
      }
    }
    return out.sort((a, b) => a.ut - b.ut);
  }

  // ---------------------------------------------------------------- Ay: burç aralığı ve boşlukta Ay
  const VOC_BODIES = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const VOC_ANG = [0, 60, 90, 120, 180, 240, 270, 300];
  function moonSignSpan(ut) {
    const lon = bodyLon('Moon', ut), s = signOf(lon), d = norm(lon) - s * 30;
    const fs = u => sdiff(bodyLon('Moon', u), s * 30), fe = u => sdiff(bodyLon('Moon', u), (s + 1) * 30);
    const a = ut - d / 11 - 0.05, b = ut + (30 - d) / 11 + 0.05;
    return { sign: s, start: d < 1e-9 ? ut : bisect(fs, a, ut), end: bisect(fe, ut, b) };
  }
  // burç içindeki tüm Ptolemaik Ay açıları (gezegenler aralık boyunca doğrusal), son açıdan burç sonuna kadar boşluk
  function moonAspectsIn(t0, t1) {
    const n = Math.max(8, Math.ceil((t1 - t0) / 0.1)), uts = [];
    for (let i = 0; i <= n; i++) uts.push(t0 + (t1 - t0) * i / n);
    const mo = uts.map(u => bodyLon('Moon', u)), out = [];
    for (const b of VOC_BODIES) {
      const p0 = bodyLon(b, t0), p1 = bodyLon(b, t1), dp = sdiff(p1, p0);
      const pl = u => p0 + dp * (u - t0) / (t1 - t0);
      const rel = uts.map((u, i) => norm(mo[i] - pl(u)));
      for (const ang of VOC_ANG) {
        for (const u of crossings(uts, rel, x => norm(bodyLon('Moon', x) - pl(x)), ang)) out.push({ body: b, ut: u, asp: AP_ASP[Math.min(ang, 360 - ang)] });
      }
    }
    return out.sort((a, b) => a.ut - b.ut);
  }
  function moonVOC(ut) {
    const sp = moonSignSpan(ut), asp = moonAspectsIn(sp.start, sp.end);
    const last = asp.length ? asp[asp.length - 1] : null, start = last ? last.ut : sp.start;
    const next = asp.find(a => a.ut > ut) || null;
    return { sign: sp.sign, signStart: sp.start, signEnd: sp.end, start, end: sp.end, voc: ut >= start, last, next, aspects: asp };
  }
  function vocPeriods(u0, u1) {
    const out = [];
    let u = u0, guard = 0;
    while (u < u1 && guard++ < 400) {
      const v = moonVOC(u);
      out.push({ start: v.start, end: v.end, sign: v.sign, nextSign: (v.sign + 1) % 12, last: v.last, aspects: v.aspects, signStart: v.signStart });
      u = v.end + 0.01;
    }
    return out;
  }
  function moonPhaseAt(ut) {
    const el = norm(bodyLon('Moon', ut) - bodyLon('Sun', ut));
    return { elong: el, illum: (1 - Math.cos(el * DEG)) / 2, waxing: el < 180 };
  }

  // ---------------------------------------------------------------- sinastri ve kompozit
  const SYN_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'ASC', 'MC'];
  const SYN_W = { Sun: 3, Moon: 3, Venus: 3, Mars: 2.5, ASC: 2.5, Mercury: 1.5, Jupiter: 1.5, Saturn: 2, MC: 1.5, NorthNode: 1, Uranus: 1, Neptune: 1, Pluto: 1, Chiron: 1 };
  const OUTER = ['Uranus', 'Neptune', 'Pluto'];
  function synastry(a, b, opt) {
    opt = opt || {};
    const skip = c => k => (c && c.noTime && ['ASC', 'MC'].includes(k));
    const sa = skip(opt.aNoTime ? { noTime: true } : null), sb = skip(opt.bNoTime ? { noTime: true } : null);
    const out = [];
    for (const ka of SYN_KEYS) for (const kb of SYN_KEYS) {
      const pa = a.pts[ka], pb = b.pts[kb];
      if (!pa || !pb || sa(ka) || sb(kb)) continue;
      if (OUTER.includes(ka) && OUTER.includes(kb)) continue;
      if ((ka === 'NorthNode' || ka === 'Chiron') && (kb === 'NorthNode' || kb === 'Chiron')) continue;
      const sc = ['NorthNode', 'Chiron'].includes(ka) || ['NorthNode', 'Chiron'].includes(kb) ? 0.4 : ['ASC', 'MC'].includes(ka) || ['ASC', 'MC'].includes(kb) ? 0.6 : 0.75;
      const r = aspectOf(pa.lon, pb.lon, sc);
      if (!r) continue;
      const orb = r.asp.orb * sc, tight = 1 - r.dev / orb * 0.6;
      out.push({ a: ka, b: kb, asp: r.asp.key, dev: r.dev, w: Math.round((SYN_W[ka] + SYN_W[kb]) * tight * 10) / 10 });
    }
    out.sort((x, y) => y.w - x.w || x.dev - y.dev);
    const ov = (src, dst, noTime) => {
      const o = {};
      if (noTime) return o;
      for (const k of SYN_KEYS) if (src.pts[k] && !['ASC', 'MC'].includes(k)) o[k] = houseOf(src.pts[k].lon, dst.houses.cusps);
      return o;
    };
    return { aspects: out, aInB: ov(a, b, opt.bNoTime), bInA: ov(b, a, opt.aNoTime) };
  }
  const midpoint = (l1, l2) => norm(l1 + sdiff(l2, l1) / 2);
  function composite(a, b, hsys) {
    const eps = (a.houses.eps + b.houses.eps) / 2, lat = (a.lat + b.lat) / 2;
    const mc = midpoint(a.houses.mc, b.houses.mc);
    const h = housesFromRamc(raFromEcl(mc, eps), eps, lat, hsys);
    const pts = {};
    for (const k of POINT_KEYS) if (a.pts[k] && b.pts[k] && k !== 'SouthNode' && k !== 'Lilith') pts[k] = mkPoint(k, midpoint(a.pts[k].lon, b.pts[k].lon), null, h);
    if (pts.NorthNode) pts.SouthNode = mkPoint('SouthNode', norm(pts.NorthNode.lon + 180), null, h);
    pts.ASC = mkPoint('ASC', h.asc, null, h);
    pts.MC = mkPoint('MC', h.mc, null, h);
    const c = { composite: true, lat, lon: null, houses: h, pts, isDay: norm(pts.Sun.lon - h.asc) > 180 };
    c.aspects = chartAspects(c);
    c.chartRuler = RULER[signOf(h.asc)];
    return c;
  }

  // ---------------------------------------------------------------- ilerletilmiş güneş dönüşü (Solar Fire yöntemi: yıl = 1 gün)
  const psrUt = (sr, ut) => sr.ut + (ut - sr.ut) / 365.2422;
  function progressedSR(natal, ut, lat, lon, hsys) {
    const sr = solarReturnFor(natal, ut, lat, lon, hsys);
    if (!sr) return null;
    const c = chart({ ut: psrUt(sr, ut), lat, lon, hsys });
    c.sr = sr; c.pu = c.ut; c.at = ut;
    for (const k in c.pts) c.pts[k].natalHouse = houseOf(c.pts[k].lon, natal.houses.cusps);
    return c;
  }
  // ilerletilmiş dönüş Yükselen'i ve MC'sinin natal ve dönüş noktalarına kavuşum/karşıtları
  function psrContacts(natal, u0, u1, lat, lon, hsys) {
    const out = [];
    let sr = solarReturnFor(natal, u0, lat, lon, hsys), guard = 0;
    while (sr && sr.ut < u1 && guard++ < 5) {
      const nx = solarReturn(natal, dateFromUt(sr.ut).getUTCFullYear() + 1, lat, lon, hsys);
      const a = Math.max(u0, sr.ut), b = Math.min(u1, nx ? nx.ut : u1);
      if (b - a > 0.6) {
        const uts = range(a, b, 0.5), cur = sr;
        const ang = (u, which) => { const h = houses(psrUt(cur, u), lat, lon, hsys); return which === 'ASC' ? h.asc : h.mc; };
        const tg = [];
        for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
          tg.push({ src: 'natal', key: k, lon: natal.pts[k].lon });
          tg.push({ src: 'sr', key: k, lon: cur.pts[k].lon });
        }
        tg.push({ src: 'natal', key: 'ASC', lon: natal.houses.asc }, { src: 'natal', key: 'MC', lon: natal.houses.mc });
        for (const which of ['ASC', 'MC']) {
          const vals = uts.map(u => ang(u, which));
          for (const t of tg) for (const [asp, d] of [['conj', 0], ['opp', 180]]) {
            for (const u of crossings(uts, vals, x => ang(x, which), norm(t.lon + d))) out.push({ tech: 'psr', angle: which, src: t.src, target: t.key, asp, ut: u, srUt: cur.ut });
          }
        }
      }
      sr = nx;
    }
    return out.sort((a, b) => a.ut - b.ut);
  }


  // ---------------------------------------------------------------- Uranyen astroloji: 90° kadran, orta noktalar, gezegen resimleri
  const URA_PERSONAL = ['AriesPoint', 'MC', 'ASC', 'Sun', 'Moon', 'NorthNode'];
  const URA_PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const modp = (x, m) => ((x % m) + m) % m;
  const dmod = (a, b, m) => { const d = modp(a - b, m); return d > m / 2 ? d - m : d; };
  function uranianFactors(natal, withTnp) {
    const F = [{ key: 'AriesPoint', lon: 0 }, { key: 'MC', lon: natal.houses.mc }, { key: 'ASC', lon: natal.houses.asc }];
    for (const k of ['Sun', 'Moon', 'NorthNode'].concat(URA_PLANETS)) F.push({ key: k, lon: natal.pts[k].lon });
    if (withTnp) for (const k of TNP) { const L = bodyLon(k, natal.ut); if (Number.isFinite(L)) F.push({ key: k, lon: L }); }
    return F;
  }
  function midpointsOf(F) {
    const out = [];
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) out.push({ a: F[i].key, b: F[j].key, lon: midpoint(F[i].lon, F[j].lon) });
    return out;
  }
  // A/B = C resimleri: orta nokta, modülde (varsayılan 45°: kavuşum, yarım kare, kare, bir buçuk kare, karşıt) C'ye orb içinde
  function uranianPictures(F, orb, m) {
    m = m || 45;
    const out = [];
    for (const mp of midpointsOf(F)) for (const c of F) {
      if (c.key === mp.a || c.key === mp.b) continue;
      const d = dmod(mp.lon, c.lon, m);
      if (Math.abs(d) <= orb) out.push({ a: mp.a, b: mp.b, c: c.key, dev: d, mp: mp.lon });
    }
    return out.sort((x, y) => Math.abs(x.dev) - Math.abs(y.dev));
  }
  // kadranda bir noktanın ağacı: o noktaya modülde denk gelen etkenler ve orta noktalar
  function midpointTree(F, lon, orb, m, self) {
    m = m || 45;
    const direct = F.filter(f => f.key !== self && Math.abs(dmod(f.lon, lon, m)) <= orb).map(f => ({ key: f.key, dev: dmod(f.lon, lon, m) }));
    const mids = midpointsOf(F).filter(x => x.a !== self && x.b !== self && Math.abs(dmod(x.lon, lon, m)) <= orb).map(x => ({ a: x.a, b: x.b, dev: dmod(x.lon, lon, m) }));
    return { direct: direct.sort((x, y) => Math.abs(x.dev) - Math.abs(y.dev)), mids: mids.sort((x, y) => Math.abs(x.dev) - Math.abs(y.dev)) };
  }
  // anlık transitler: yavaş gezegenlerin natal kişisel noktalara ve kişisel noktalı orta noktalara modüldeki temasları
  function uranianTransits(natal, F, ut, orb, m) {
    m = m || 45;
    const out = [];
    const targets = F.filter(f => URA_PERSONAL.includes(f.key)).map(f => ({ kind: 'f', key: f.key, lon: f.lon }))
      .concat(midpointsOf(F).filter(x => URA_PERSONAL.includes(x.a) || URA_PERSONAL.includes(x.b)).map(x => ({ kind: 'm', a: x.a, b: x.b, lon: x.lon })));
    for (const k of ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
      const L = bodyLon(k, ut), sp = bodySpeed(k, ut);
      for (const t of targets) {
        const d = dmod(L, t.lon, m);
        if (Math.abs(d) <= orb) out.push(Object.assign({ body: k, dev: d, applying: Math.abs(dmod(L + sp * 2, t.lon, m)) < Math.abs(d), retro: sp < 0 }, t));
      }
    }
    return out.sort((x, y) => Math.abs(x.dev) - Math.abs(y.dev));
  }
  // güneş arkı: yönlendirilmiş etken → natal kişisel nokta; yönlendirilmiş MC ve Güneş → natal orta noktalar
  function uranianArcEvents(natal, F, u0, u1, m) {
    m = m || 45;
    const ts = range(u0 - 40, u1 + 40, 10), arcs = ts.map(u => norm(bodyLon('Sun', progUt(natal, u)) - natal.pts.Sun.lon));
    const a0 = arcs[0], a1 = arcs[arcs.length - 1], out = [];
    const when = need => {
      for (let i = 1; i < ts.length; i++) if (arcs[i - 1] <= need && arcs[i] > need) return ts[i - 1] + (need - arcs[i - 1]) / (arcs[i] - arcs[i - 1]) * (ts[i] - ts[i - 1]);
      return null;
    };
    const hits = (from, to) => { const res = []; let need = a0 + modp(to - from - a0, m); while (need <= a1) { const t = when(need); if (t != null && t >= u0 && t <= u1) res.push(t); need += m; } return res; };
    const pers = F.filter(f => URA_PERSONAL.includes(f.key) && f.key !== 'AriesPoint');
    for (const x of F) for (const p of F.filter(f => URA_PERSONAL.includes(f.key))) {
      if (x.key === p.key) continue;
      for (const t of hits(x.lon, p.lon)) out.push({ ut: t, dir: x.key, kind: 'f', key: p.key });
    }
    for (const x of pers.filter(f => f.key === 'MC' || f.key === 'Sun')) for (const mp of midpointsOf(F)) {
      if (mp.a === x.key || mp.b === x.key) continue;
      for (const t of hits(x.lon, mp.lon)) out.push({ ut: t, dir: x.key, kind: 'm', a: mp.a, b: mp.b });
    }
    return out.sort((x, y) => x.ut - y.ut);
  }

  // ---------------------------------------------------------------- anlık görünüm
  function snapshot(natal, ut, opts) {
    opts = opts || {};
    const trKeys = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'];
    const tr = {};
    for (const k of trKeys) {
      const lon = bodyLon(k, ut); if (!Number.isFinite(lon)) continue;
      const sp = bodySpeed(k, ut);
      tr[k] = { key: k, lon, speed: sp, retro: sp < 0 && k !== 'NorthNode', sign: signOf(lon), deg: lon - signOf(lon) * 30, house: houseOf(lon, natal.houses.cusps) };
    }
    const targets = transitTargets(natal);
    const trAsp = [];
    for (const k of trKeys) {
      if (!tr[k] || !Number.isFinite(tr[k].lon)) continue;
      const orb = ['Moon'].includes(k) ? 3 : k === 'Chiron' ? 1 : 2;
      for (const tg of targets) {
        if (k === 'NorthNode' && tg.key === 'NorthNode') continue;
        if (k === 'Chiron' && !['conj', 'opp', 'sq'].includes((aspectOf(tr[k].lon, tg.lon, 1) || { asp: {} }).asp.key)) continue;
        const r = aspectOf(tr[k].lon, tg.lon, 1);
        if (!r || r.dev > orb || !tg.aspects.includes(r.asp.key)) continue;
        if (k === 'NorthNode' && !['conj', 'opp'].includes(r.asp.key)) continue;
        const later = Math.abs(Math.abs(sdiff(tr[k].lon + tr[k].speed * 0.01, tg.lon)) - r.asp.angle);
        trAsp.push({ body: k, target: tg.key, asp: r.asp.key, dev: r.dev, applying: later < r.dev });
      }
    }
    trAsp.sort((a, b) => a.dev - b.dev);
    const prog = progressedChart(natal, ut);
    const progAsp = [];
    for (const k of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'ASC', 'MC']) {
      for (const tk of NATAL_TARGETS) {
        if (tk === k) continue;
        const r = aspectOf(prog.pts[k].lon, natal.pts[tk].lon, 1);
        if (r && r.dev <= 1) progAsp.push({ body: k, target: tk, asp: r.asp.key, dev: r.dev });
      }
    }
    progAsp.sort((a, b) => a.dev - b.dev);
    const saAsp = [];
    for (const dk of NATAL_TARGETS) {
      const dl = norm(natal.pts[dk].lon + prog.sa);
      for (const tk of NATAL_TARGETS) {
        if (tk === dk || (dk === 'ASC' && tk === 'MC') || (dk === 'MC' && tk === 'ASC')) continue;
        const r = aspectOf(dl, natal.pts[tk].lon, 1);
        if (r && r.dev <= 1) saAsp.push({ body: dk, target: tk, asp: r.asp.key, dev: r.dev });
      }
    }
    saAsp.sort((a, b) => a.dev - b.dev);
    return {
      ut, age: (ut - natal.ut) / TROPICAL_YEAR,
      profection: profectionAt(natal, ut),
      zr: { Spirit: zrAt(natal, 'Spirit', ut), Fortune: zrAt(natal, 'Fortune', ut) },
      firdar: firdarAt(natal, ut),
      transit: tr, transitAspects: trAsp,
      prog, progAspects: progAsp, saAspects: saAsp,
      sr: opts.srLat != null ? solarReturnFor(natal, ut, opts.srLat, opts.srLon, opts.hsys) : null
    };
  }

  // Olay hesabının parçaları: arayüz bunları sırayla, araya nefes payı koyarak çalıştırabilir (eventParts + finishEvents).
  function eventParts(natal, u0, u1) {
    return TRANSIT_BODIES.map(tb => () => transitEvents(natal, u0, u1, { only: [tb.key] })).concat([
      () => ingressEvents(natal, u0, u1), () => stationEvents(natal, u0, u1), () => eclipseEvents(natal, u0, u1),
      () => progressionEvents(natal, u0, u1), () => solarArcEvents(natal, u0, u1), () => timeLordEvents(natal, u0, u1)
    ]);
  }
  function allEvents(natal, u0, u1) {
    return finishEvents(natal, [].concat(...eventParts(natal, u0, u1).map(f => f())));
  }
  function finishEvents(natal, ev) {
    // yıl lordu etkileşimi: olayın gezegeni ya da hedefi o anki profeksiyon yılının lorduysa işaretle
    for (const e of ev) {
      const pr = profectionAt(natal, e.ut);
      e.yearLord = pr.lord;
      if (['transit', 'station', 'ingress', 'house', 'prog', 'sa'].includes(e.tech) && (e.body === pr.lord || e.target === pr.lord)) { e.lordHit = true; e.w += 1; }
    }
    ev.sort((a, b) => a.ut - b.ut);
    return ev;
  }

  // ---------------------------------------------------------------- harmonik haritalar (boylam × n)
  const HARM_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron', 'ASC', 'MC'];
  // n. harmonik: her noktanın boylamı n ile çarpılıp 360'a göre alınır. Burada yalnız kavuşum ve karşıt aranır (orb harmonik derece cinsinden;
  // doğum haritasındaki karşılığı orb / n). Doğum haritasında 360/n derecenin katı olan her açı, harmonikte kavuşuma dönüşür.
  function harmonicChart(c, n, orb, noAngles) {
    const pts = {}, keys = [], step = 360 / n;
    for (const k of HARM_KEYS) {
      const p = c.pts[k]; if (!p || (noAngles && (k === 'ASC' || k === 'MC'))) continue;
      const lon = norm(p.lon * n);
      pts[k] = { key: k, nat: p.lon, lon, sign: signOf(lon), deg: lon - signOf(lon) * 30 };
      keys.push(k);
    }
    const contacts = [], parent = {};
    const find = x => parent[x] === x ? x : (parent[x] = find(parent[x]));
    for (const k of keys) parent[k] = k;
    let pairs = 0;
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i], b = keys[j];
      if (a === 'ASC' && b === 'MC') continue; // eksenler birbirine bağlı: sayılmaz
      pairs++;
      const d = Math.abs(sdiff(pts[a].lon, pts[b].lon));
      const kind = d <= orb ? 'conj' : (180 - d) <= orb ? 'opp' : null;
      if (!kind) continue;
      const nat = Math.abs(sdiff(pts[a].nat, pts[b].nat));
      const m = kind === 'conj' ? Math.round(nat / step) : Math.round(nat / step - 0.5) + 0.5;
      contacts.push({ a, b, kind, dev: kind === 'conj' ? d : 180 - d, nat, mult: m, step });
      if (kind === 'conj') parent[find(a)] = find(b);
    }
    contacts.sort((x, y) => x.dev - y.dev);
    const groups = {};
    for (const k of keys) (groups[find(k)] = groups[find(k)] || []).push(k);
    const clusters = Object.values(groups).filter(g => g.length >= 3);
    return { n, orb, step, pts, keys, contacts, clusters, pairs, expected: pairs * 4 * orb / 360 };
  }

  // ---------------------------------------------------------------- persona haritaları (Astro-Seek)
  // Doğumdan sonra Güneş'in her doğum gezegeninin konumuna ilk gelişi (ilk yıl içinde); o anın haritası, doğum yerinde kurulur.
  const PERSONA_KEYS = ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  function personaCharts(natal, lat, lon, hsys) {
    const out = [];
    for (const k of PERSONA_KEYS) {
      const p = natal.pts[k]; if (!p) continue;
      // SearchSunLongitude hedefin en çok 180° ilerisinden başlamayı bekler: başlangıcı tahmini varış günüyle yaklaştır.
      const est = norm(p.lon - natal.pts.Sun.lon) / 0.9856;
      const t = A.SearchSunLongitude(p.lon, T(natal.ut + Math.max(0, est - 25)), 80);
      if (!t) continue;
      const c = chart({ ut: t.ut, lat, lon, hsys });
      c.persona = k; c.days = t.ut - natal.ut;
      for (const q in c.pts) c.pts[q].natalHouse = houseOf(c.pts[q].lon, natal.houses.cusps);
      out.push(c);
    }
    return out;
  }

  // Harmonik haritadaki noktaların doğum haritasındaki noktalarla kavuşum, karşıt ve kare temasları.
  function harmonicNatalAspects(natal, H, orb, noAngles) {
    const TGT = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'ASC', 'MC'];
    const out = [];
    for (const a of H.keys) for (const b of TGT) {
      if (!natal.pts[b] || (noAngles && (b === 'ASC' || b === 'MC'))) continue;
      const d = Math.abs(sdiff(H.pts[a].lon, natal.pts[b].lon));
      const cand = [['conj', d], ['sq', Math.abs(d - 90)], ['opp', 180 - d]].filter(x => x[1] <= orb).sort((x, y) => x[1] - y[1])[0];
      if (cand) out.push({ a, b, asp: cand[0], dev: cand[1] });
    }
    return out.sort((x, y) => x.dev - y.dev);
  }

  // Persona haritasındaki noktaların doğum haritasındaki noktalarla kavuşum, karşıt ve kare temasları.
  // Aynı gezegenin kendisiyle temas ve persona Güneşi'nin kendi gezegenine tam kavuşumu (kuruluş gereği) sayılmaz.
  function personaNatalAspects(natal, c, orb, noAngles) {
    const SRC = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'ASC', 'MC'];
    const TGT = SRC.concat(['NorthNode']);
    const out = [];
    for (const a of SRC) for (const b of TGT) {
      if (a === b || !c.pts[a] || !natal.pts[b]) continue;
      if (noAngles && (a === 'ASC' || a === 'MC' || b === 'ASC' || b === 'MC')) continue;
      if (a === 'Sun' && b === c.persona) continue;
      const d = Math.abs(sdiff(c.pts[a].lon, natal.pts[b].lon));
      const cand = [['conj', d], ['sq', Math.abs(d - 90)], ['opp', 180 - d]].filter(x => x[1] <= orb).sort((x, y) => x[1] - y[1])[0];
      if (cand) out.push({ a, b, asp: cand[0], dev: cand[1] });
    }
    return out.sort((x, y) => x.dev - y.dev);
  }

  // ---------------------------------------------------------------- katmanlar arası sentez
  // Doğum haritası, 2–12. harmonikler ve dokuz persona haritası birlikte taranır: hangi nokta kaç katmanda öne çıkıyor?
  // Her katmanın katkısı sınırlıdır; yalnızca birden fazla katmanda tekrar eden noktalar öne alınır.
  function crossSynthesis(natal, lat, lon, hsys, noAngles, yr) {
    const KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Chiron'].concat(noAngles ? [] : ['ASC', 'MC']);
    const R = {};
    for (const k of KEYS) if (natal.pts[k]) R[k] = { key: k, natal: [], harm: [], per: [], yr: [], sN: 0, sH: 0, sP: 0, sY: 0 };
    // doğum
    for (const x of natal.aspects) {
      const A = ASP[x.asp]; if (!A) continue;
      const w = (1 - x.dev / A.orb * 0.6) * (A.kind === 'soft' ? 0.5 : 1);
      for (const [k, o] of [[x.a, x.b], [x.b, x.a]]) if (R[k] && R[o]) { R[k].natal.push({ other: o, asp: x.asp, dev: x.dev }); R[k].sN += w * 0.6; }
    }
    for (const k in R) {
      const p = natal.pts[k];
      if (k !== 'ASC' && k !== 'MC' && [1, 4, 7, 10].includes(p.house)) { R[k].sN += 0.8; R[k].angular = p.house; }
      if (natal.chartRuler === k) { R[k].sN += 1; R[k].ruler = true; }
      const d = natal.dig[k]; if (d && (d.domicile || d.exalt)) { R[k].sN += 0.5; R[k].dignity = d.domicile ? 'domicile' : 'exalt'; }
    }
    // harmonikler (harmonik derece cinsinden 1° içindeki temaslar; doğum noktasına düşenler)
    for (let n = 2; n <= 12; n++) {
      const H = harmonicChart(natal, n, 3, noAngles);
      for (const x of harmonicNatalAspects(natal, H, 1, noAngles)) {
        if (!R[x.b]) continue;
        R[x.b].harm.push({ n, other: x.a, asp: x.asp, dev: x.dev });
        R[x.b].sH += 0.15 * (1 - x.dev * 0.5);
      }
    }
    // persona
    for (const c of personaCharts(natal, lat, lon, hsys)) {
      for (const x of personaNatalAspects(natal, c, 2, noAngles)) {
        if (!R[x.b]) continue;
        R[x.b].per.push({ persona: c.persona, src: x.a, asp: x.asp, dev: x.dev });
        R[x.b].sP += 0.25 * (1 - x.dev / 2 * 0.6);
      }
    }
    // bu yıl: yılın lordu, profeksiyon evindeki noktalar, yavaş gezegenlerin 2° içindeki geçiş temasları
    if (yr) {
      const SLOW = ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Chiron'];
      for (const k in R) {
        const p = natal.pts[k];
        if (yr.lord === k) { R[k].sY += 1; R[k].yearLord = true; }
        if (k !== 'ASC' && k !== 'MC' && p.house === yr.house) { R[k].sY += 0.5; R[k].yearHouse = yr.house; }
      }
      for (const x of yr.hits || []) {
        if (!R[x.target] || !SLOW.includes(x.body) || x.dev > 2) continue;
        R[x.target].yr.push({ body: x.body, asp: x.asp, dev: x.dev });
        R[x.target].sY += 0.5 * (1 - x.dev / 2 * 0.6);
      }
    }
    const out = Object.values(R);
    for (const r of out) {
      r.sY = Math.min(r.sY, 2);
      r.sH = Math.min(r.sH, 1); r.sP = Math.min(r.sP, 1.5);
      r.layers = (r.sN >= 1 ? 1 : 0) + (r.harm.length >= 2 ? 1 : 0) + (r.per.length >= 2 ? 1 : 0) + (r.sY >= 1 ? 1 : 0);
      r.score = r.sN + r.sH + r.sP + r.sY;
    }
    out.sort((a, b) => b.score - a.score);
    return out;
  }

  return {
    crossSynthesis, harmonicChart, harmonicNatalAspects, personaCharts, personaNatalAspects, PERSONA_KEYS, HARM_KEYS,
    A, settings, configure, norm, sdiff, utFromDate, dateFromUt, signOf, TROPICAL_YEAR,
    SIGNS, SIGN_GLYPH, NAMES, SHORT, GLYPH, ASPECTS, ASP, RULER, MODERN_RULER, CLASSICAL, ZR_YEARS, TERMS, EXALT,
    bodyLon, bodySpeed, helioLon, ayanamsa, AYANAMSA, houses, houseOf, chart, dignities, aspectOf,
    transitEvents, ingressEvents, stationEvents, eclipseEvents, lunations, progressionEvents, solarArcEvents, timeLordEvents, allEvents, eventParts, finishEvents,
    progressedChart, profectionAt, firdaria, firdarAt, zrL1, zrSubs, zrAt, zrPeak, zrPeriodsIn, solarReturn, solarReturnFor, lunarReturns, lunarReturnAfter, davison, draconicChart, draconicNatalAspects, snapshot,
    anniversaryUt, ageAt, meanNode, trueNode, meanApogee,
    housesFromRamc, ascFromRamc, raFromEcl, bisect, crossings, range, POINT_KEYS, GOLD, AP_ASP,
    TNP, URA_PERSONAL, uranianFactors, midpointsOf, uranianPictures, midpointTree, uranianTransits, uranianArcEvents, dmod,
    agePoint, apEvents, kochOf, moonSignSpan, moonAspectsIn, moonVOC, vocPeriods, moonPhaseAt, synastry, composite, midpoint, progressedSR, psrContacts, psrUt
  };
});
