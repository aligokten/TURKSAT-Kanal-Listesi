/* Türksat 42°E sıralama şablonu.
 *
 * Buradaki liste teknik (frekans/SR) verisi değil, SIRALAMA ŞABLONUDUR:
 * TV'nizden okunan gerçek kanal listesi bu isim sırasına göre otomatik dizilir.
 * Şablonda olmayan kanallar, seçtiğiniz kurala göre listenin sonuna eklenir.
 */
var TK = window.TK = window.TK || {};

TK.TURKSAT_GRUPLAR = [
  { id: 'ulusal',    ad: 'Ulusal Kanallar',        renk: '#e11d48' },
  { id: 'haber',     ad: 'Haber',                  renk: '#0ea5e9' },
  { id: 'spor',      ad: 'Spor',                   renk: '#16a34a' },
  { id: 'belgesel',  ad: 'Belgesel & Kültür',      renk: '#a855f7' },
  { id: 'cocuk',     ad: 'Çocuk',                  renk: '#f59e0b' },
  { id: 'muzik',     ad: 'Müzik',                  renk: '#ec4899' },
  { id: 'dini',      ad: 'Dini Yayınlar',          renk: '#14b8a6' },
  { id: 'sinema',    ad: 'Sinema & Dizi',          renk: '#6366f1' },
  { id: 'yerel',     ad: 'Yerel & Bölgesel',       renk: '#78716c' },
  { id: 'meclis',    ad: 'Kurumsal & Meclis',      renk: '#64748b' },
  { id: 'alisveris', ad: 'Alışveriş',              renk: '#94a3b8' },
  { id: 'yabanci',   ad: 'Yabancı & Diğer',        renk: '#475569' },
  { id: 'radyo',     ad: 'Radyo',                  renk: '#0f766e' }
];

TK.TURKSAT_SABLON = {
  ulusal: [
    'TRT 1', 'TRT 1 HD', 'Kanal D', 'ATV', 'Show TV', 'Star TV', 'Fox TV', 'Now TV',
    'TV8', 'TV8.5', 'Kanal 7', 'Beyaz TV', 'Teve2', 'DMAX', 'TLC',
    'TRT 2', 'TRT 4K', 'TRT Avaz', 'TRT Türk', 'TRT Kurdi', 'TRT Arapça', 'TRT World',
    'Show Max', 'Star Max', 'Kanal D Yerli', 'ATV Avrupa', 'TV 4', 'Fox Türkiye'
  ],
  haber: [
    'TRT Haber', 'A Haber', 'NTV', 'CNN Türk', 'Habertürk', 'TGRT Haber', 'Halk TV',
    'Sözcü TV', 'Tele1', 'Ulusal Kanal', 'KRT TV', 'TV100', '24 TV', 'Akit TV',
    'Ekotürk', 'Bloomberg HT', 'A Para', 'TRT Spor Haber', 'Haber Global', 'Now Haber'
  ],
  spor: [
    'TRT Spor', 'TRT Spor Yıldız', 'A Spor', 'Sports TV', 'TJK TV', 'S Sport',
    'S Sport 2', 'Spor Smart', 'Tivibu Spor', 'Fenerbahçe TV', 'GS TV', 'Beşiktaş TV',
    'Trabzonspor TV', 'Sport Klub'
  ],
  belgesel: [
    'TRT Belgesel', 'TRT Kültür', 'National Geographic', 'Discovery Channel',
    'Animal Planet', 'History', 'Da Vinci', 'Ülke TV', 'Semerkand TV', 'İz TV'
  ],
  cocuk: [
    'TRT Çocuk', 'Minika Çocuk', 'Minika Go', 'Kanal 7 Avrupa Çocuk', 'Cartoon Network',
    'Nickelodeon', 'Disney Channel', 'Yumurcak TV', 'Planet Çocuk', 'Bebe TV'
  ],
  muzik: [
    'TRT Müzik', 'Kral TV', 'Kral Pop', 'Number One', 'Number One Türk', 'Power Türk',
    'Power TV', 'Dream TV', 'Dream Türk', 'TV Melodi', 'Nihavent TV', 'Vatan TV'
  ],
  dini: [
    'TRT Diyanet', 'Diyanet TV', 'Diyanet Kur\'an', 'Semerkand TV', 'Hilal TV',
    'Mesaj TV', 'Rahmet TV', 'Kanal Hayat', 'Dost TV', 'Lalegül TV'
  ],
  sinema: [
    'TRT Sinema', 'Sinema TV', 'Show Türk', 'Star Life', 'Kanal D Drama',
    'Fox Movies', 'Dizi Smart', 'Movie Smart', 'Salon 1', 'Salon 2'
  ],
  yerel: [
    'Kanal 34', 'TV 5', 'Kanal B', 'Kon TV', 'Çay TV', 'Kanal 3', 'Kanal 15',
    'Kanal 23', 'Kanal 33', 'Kanal 42', 'Kanal 58', 'Kanal Fırat', 'Ege TV',
    'Kanal Urfa', 'Bengütürk', 'ART Televizyonu'
  ],
  meclis: [
    'TBMM TV', 'TRT EBA TV İlkokul', 'TRT EBA TV Ortaokul', 'TRT EBA TV Lise',
    'Meteoroloji TV', 'AFAD TV', 'Anadolu Ajansı'
  ],
  alisveris: [
    'Show TV Shop', 'Morningstar TV', 'Shopping TV', 'Ekol TV Shop', 'Merter TV'
  ],
  yabanci: [],
  radyo: [
    'TRT Radyo 1', 'TRT FM', 'TRT Radyo 3', 'TRT Nağme', 'TRT Türkü', 'TRT Radyo Haber',
    'Radyo Spor', 'Kral FM', 'Power FM', 'Number One FM', 'Slow Türk', 'Metro FM',
    'Süper FM', 'Best FM', 'Radyo D', 'Alem FM', 'Radyo 7', 'Radyo Fenomen'
  ]
};

/* Şablonu düz sıralı diziye çevirir: [{ad, grup, sira}] */
TK.turksatDuzSablon = function () {
  var out = [], sira = 1;
  TK.TURKSAT_GRUPLAR.forEach(function (g) {
    (TK.TURKSAT_SABLON[g.id] || []).forEach(function (ad) {
      out.push({ ad: ad, grup: g.id, sira: sira++ });
    });
  });
  return out;
};
