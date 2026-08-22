/* Türkiye pazarında satılan TV markaları ve model serileri.
 *
 * Model listeleri "seri" düzeyinde tutulur: her seri, o markanın model kodunda
 * geçen kalıpla (regex) eşleşir. Böylece kullanıcı tam model kodunu yazdığında
 * (ör. UE55TU8500, 55NANO796NE, TX-55JZ1500) doğru format profili bulunur.
 * Seri bulunamazsa markanın varsayılan formatı kullanılır.
 */
var TK = window.TK = window.TK || {};

/* p(): ikili format profili kısayolu.
 * kayitBoyutu 0 => dosya yüklendiğinde otomatik analiz edilir. */
function p(o) {
  return Object.assign({
    kayitBoyutu: 0, baslikBoyutu: 0, numAdres: 0, numBayt: 2, endian: 'le',
    adAdres: 0, adBayt: 0, adKodlama: 'utf-16le', crc: 'yok', siralama: 'kayit'
  }, o || {});
}

TK.MARKALAR = [
  /* ------------------------------------------------------------------ Samsung */
  { ad: 'Samsung', kategori: 'tv', format: 'samsung-clone', seriler: [
    { ad: 'C serisi (2010)', yil: '2010', kalip: /^(UE|UN|LE|PS)\d{2}C/i, format: 'samsung-scm',
      profil: p({ kayitBoyutu: 124, numAdres: 8, adAdres: 20, adBayt: 100 }) },
    { ad: 'D serisi (2011)', yil: '2011', kalip: /^(UE|UN|PS)\d{2}D/i, format: 'samsung-scm',
      profil: p({ kayitBoyutu: 168, numAdres: 8, adAdres: 24, adBayt: 100 }) },
    { ad: 'E serisi (2012)', yil: '2012', kalip: /^(UE|UN|PS|ES)\d{2}E/i, format: 'samsung-scm',
      profil: p({ kayitBoyutu: 292, numAdres: 8, adAdres: 36, adBayt: 200 }) },
    { ad: 'F serisi (2013)', yil: '2013', kalip: /^(UE|UN|PS)\d{2}F/i, format: 'samsung-scm',
      profil: p({ kayitBoyutu: 320, numAdres: 8, adAdres: 36, adBayt: 200 }) },
    { ad: 'H / HU serisi (2014)', yil: '2014', kalip: /^(UE|UN)\d{2}H/i, format: 'samsung-scm',
      profil: p({ kayitBoyutu: 448, numAdres: 8, adAdres: 44, adBayt: 200 }) },
    { ad: 'J / JU / JS serisi (2015)', yil: '2015', kalip: /^(UE|UN)\d{2}J/i, format: 'samsung-scm',
      profil: p({ kayitBoyutu: 476, numAdres: 8, adAdres: 44, adBayt: 200 }) },
    { ad: 'K / KU / KS serisi (2016)', yil: '2016', kalip: /^(UE|QE|UN)\d{2}K/i, format: 'samsung-clone' },
    { ad: 'M / MU / Q (2017)', yil: '2017', kalip: /^(UE|QE|UN)\d{2}(M|Q\d{1,2}F)/i, format: 'samsung-clone' },
    { ad: 'N / NU / Q (2018)', yil: '2018', kalip: /^(UE|QE|UN)\d{2}(N|Q\d{1,2}FN)/i, format: 'samsung-clone' },
    { ad: 'R / RU / Q (2019)', yil: '2019', kalip: /^(UE|QE|UN)\d{2}(R|Q\d{1,2}R)/i, format: 'samsung-clone' },
    { ad: 'T / TU / Q (2020)', yil: '2020', kalip: /^(UE|QE|UN)\d{2}(T|Q\d{1,2}T)/i, format: 'samsung-clone' },
    { ad: 'A / AU / QN (2021)', yil: '2021', kalip: /^(UE|QE|QN|UN)\d{2}(A|Q\d{1,2}A)/i, format: 'samsung-clone' },
    { ad: 'B / BU / QN (2022)', yil: '2022', kalip: /^(UE|QE|QN|UN)\d{2}(B|Q\d{1,2}B)/i, format: 'samsung-clone' },
    { ad: 'C / CU / QN (2023)', yil: '2023', kalip: /^(UE|QE|QN|UN)\d{2}(C|Q\d{1,2}C)/i, format: 'samsung-clone' },
    { ad: 'D / DU / QN (2024)', yil: '2024', kalip: /^(UE|QE|QN|UN)\d{2}(D|Q\d{1,2}D)/i, format: 'samsung-clone' },
    { ad: 'F / U / QN (2025)', yil: '2025', kalip: /^(UE|QE|QN|UN)\d{2}(F|U\d)/i, format: 'samsung-clone' }
  ]},

  /* ---------------------------------------------------------------------- LG */
  { ad: 'LG', kategori: 'tv', format: 'lg-tll-xml', seriler: [
    { ad: 'LE / LD / LX (2010)', yil: '2010', kalip: /\d{2}(LE|LD|LX|PK)\d/i, format: 'lg-tll-bin',
      profil: p({ kayitBoyutu: 0, adKodlama: 'utf-8' }) },
    { ad: 'LV / LW / PZ (2011)', yil: '2011', kalip: /\d{2}(LV|LW|PZ)\d/i, format: 'lg-tll-bin',
      profil: p({ adKodlama: 'utf-8' }) },
    { ad: 'LM / LS / PM (2012)', yil: '2012', kalip: /\d{2}(LM|LS|PM)\d/i, format: 'lg-tll-bin',
      profil: p({ adKodlama: 'utf-8' }) },
    { ad: 'LA / LN / PN (2013)', yil: '2013', kalip: /\d{2}(LA|LN|PN|PH)\d/i, format: 'lg-tll-bin',
      profil: p({ adKodlama: 'utf-8' }) },
    { ad: 'LB / UB (2014)', yil: '2014', kalip: /\d{2}(LB|UB)\d/i, format: 'lg-tll-bin',
      profil: p({ adKodlama: 'utf-8' }) },
    { ad: 'LF / UF / EG webOS 2.0 (2015)', yil: '2015', kalip: /\d{2}(LF|UF|EG)\d/i, format: 'lg-tll-xml' },
    { ad: 'LH / UH / EG webOS 3.0 (2016)', yil: '2016', kalip: /\d{2}(LH|UH)\d/i, format: 'lg-tll-xml' },
    { ad: 'LJ / UJ / SJ / OLED B7-W7 (2017)', yil: '2017', kalip: /\d{2}(LJ|UJ|SJ|E7|C7|B7|G7|W7)/i, format: 'lg-tll-xml' },
    { ad: 'LK / UK / SK / OLED B8-W8 (2018)', yil: '2018', kalip: /\d{2}(LK|UK|SK|B8|C8|E8|G8|W8)/i, format: 'lg-tll-xml' },
    { ad: 'LM / UM / SM NanoCell / OLED x9 (2019)', yil: '2019', kalip: /\d{2}(LM|UM|SM|B9|C9|E9|W9)/i, format: 'lg-tll-xml' },
    { ad: 'UN / NANO / BX-GX (2020)', yil: '2020', kalip: /\d{2}(UN|NANO\d{2}\w?N|BX|CX|GX|WX|ZX)/i, format: 'lg-tll-xml' },
    { ad: 'UP / NANO / A1-Z1 (2021)', yil: '2021', kalip: /\d{2}(UP|NANO\d{2}\w?P|A1|B1|C1|G1|Z1)/i, format: 'lg-tll-xml' },
    { ad: 'UQ / NANO / A2-Z2 (2022)', yil: '2022', kalip: /\d{2}(UQ|NANO\d{2}\w?Q|A2|B2|C2|G2|Z2)/i, format: 'lg-tll-xml' },
    { ad: 'UR / QNED / A3-Z3 (2023)', yil: '2023', kalip: /\d{2}(UR|QNED\d{2}\w?R|A3|B3|C3|G3|Z3)/i, format: 'lg-tll-xml' },
    { ad: 'UT / QNED / B4-G4 (2024)', yil: '2024', kalip: /\d{2}(UT|QNED\d{2}\w?T|B4|C4|G4|M4)/i, format: 'lg-tll-xml' },
    { ad: 'UA / QNED / B5-G5 (2025)', yil: '2025', kalip: /\d{2}(UA|QNED\d{2}\w?A|B5|C5|G5|M5)/i, format: 'lg-tll-xml' }
  ]},

  /* -------------------------------------------------------------------- Sony */
  { ad: 'Sony', kategori: 'tv', format: 'sony-chmgt-db', seriler: [
    { ad: 'Bravia W / EX / HX (2011-2014)', yil: '2011-2014', kalip: /^KDL-\d{2}(EX|HX|W\d{3})/i, format: 'sony-sdb-xml' },
    { ad: 'Bravia W / X Android TV (2015-2017)', yil: '2015-2017', kalip: /^(KDL|KD)-\d{2}(W7|W8|X8|XD|XE|WD|WE)/i, format: 'sony-sdb-xml' },
    { ad: 'Bravia XF / XG / XH (2018-2020)', yil: '2018-2020', kalip: /^KD-\d{2}(XF|XG|XH|AG|AF|AH|ZG)/i, format: 'sony-chmgt-db' },
    { ad: 'Bravia X8x / A8x (2021-2022)', yil: '2021-2022', kalip: /^(XR|KD)-\d{2}(X7|X8|X9|A8|A9)/i, format: 'sony-chmgt-db' },
    { ad: 'Bravia 3/5/7/8/9 (2023-2025)', yil: '2023-2025', kalip: /^(K|XR)-\d{2}(S|X|L|W)/i, format: 'sony-chmgt-db' }
  ]},

  /* ----------------------------------------------------------------- Philips */
  { ad: 'Philips', kategori: 'tv', format: 'philips-chanmap', seriler: [
    { ad: 'PFL (2011-2014)', yil: '2011-2014', kalip: /^\d{2}PFL/i, format: 'philips-chanmap',
      surum: 'ChannelMap_45' },
    { ad: 'PFS / PFT / PUS (2015-2017)', yil: '2015-2017', kalip: /^\d{2}(PFS|PFT|PUS|PUT)\d{4}\/(12|62)/i,
      format: 'philips-chanmap', surum: 'ChannelMap_100' },
    { ad: 'PUS / PUT / OLED (2018-2021)', yil: '2018-2021', kalip: /^\d{2}(PUS|PUT|OLED)\d{3}/i,
      format: 'philips-chanmap', surum: 'ChannelMap_100' },
    { ad: 'PUS / PML / OLED (2022-2025)', yil: '2022-2025', kalip: /^\d{2}(PUS|PML|OLED)\d{3}/i,
      format: 'philips-chanmap', surum: 'ChannelMap_105' }
  ]},

  /* --------------------------------------------------------------- Panasonic */
  { ad: 'Panasonic', kategori: 'tv', format: 'panasonic-svl', seriler: [
    { ad: 'Viera (TX- serisi)', yil: '2012-2025', kalip: /^TX-/i, format: 'panasonic-svl',
      profil: p({ kayitBoyutu: 0, adKodlama: 'utf-8' }) }
  ]},

  /* ---------------------------------------------------- Vestel platformu (TR) */
  ...['Vestel','Regal','Seg','Finlux','Techwood','Telefunken','Toshiba','Hitachi','JVC',
      'Profilo','Sunny','Axen','Premier','Skytech','Woon','Dijitsu','Onvo','Next',
      'Navitech','Piranha','Yumatu','Awox','Thomson','Sharp','Kombassan','Altron']
    .map(function (m) {
      return { ad: m, kategori: 'tv', format: 'vestel-bin', notlar: 'Vestel platformu',
        seriler: [
          { ad: 'MB60 – MB95 kartlı modeller (2012-2018)', yil: '2012-2018', kalip: /(MB6|MB7|MB8|MB9)/i,
            format: 'vestel-bin', profil: p({ adKodlama: 'utf-8' }) },
          { ad: 'MB100 / MB130 / MB180 Android (2019-2022)', yil: '2019-2022', kalip: /(MB1[0-9]{2})/i,
            format: 'vestel-bin', profil: p({ adKodlama: 'utf-8' }) },
          { ad: 'Google TV / VIDAA modelleri (2023-2025)', yil: '2023-2025', kalip: /(GTV|MB2[0-9]{2})/i,
            format: 'vestel-bin', profil: p({ adKodlama: 'utf-8' }) }
        ]};
    }),

  /* ------------------------------------------------------------ Arçelik grubu */
  ...['Arçelik','Beko','Grundig','Altus'].map(function (m) {
    return { ad: m, kategori: 'tv', format: 'arcelik-bin', notlar: 'Arçelik platformu',
      seriler: [
        { ad: 'Linux tabanlı modeller (2014-2019)', yil: '2014-2019', kalip: /(B\d{2}L|A\d{2}L)/i,
          format: 'arcelik-bin', profil: p({ adKodlama: 'utf-8' }) },
        { ad: 'Android TV modelleri (2019-2022)', yil: '2019-2022', kalip: /(A\d{2}\s?(A|B)\s?\d{3})/i,
          format: 'arcelik-bin', profil: p({ adKodlama: 'utf-8' }) },
        { ad: 'Google TV modelleri (2023-2025)', yil: '2023-2025', kalip: /(GTV|Google)/i,
          format: 'arcelik-bin', profil: p({ adKodlama: 'utf-8' }) }
      ]};
  }),

  /* ----------------------------------------------------------------- Hisense */
  { ad: 'Hisense', kategori: 'tv', format: 'hisense-dat', seriler: [
    { ad: 'VIDAA U (2018-2021)', yil: '2018-2021', kalip: /(A\d{1,2}[A-Z]?|U\d[A-Z]?)/i, format: 'hisense-dat',
      profil: p({ adKodlama: 'utf-8', crc: 'crc32-son4' }) },
    { ad: 'VIDAA / Google TV (2022-2025)', yil: '2022-2025', kalip: /(E\d|U\d|A\d)/i, format: 'hisense-dat',
      profil: p({ adKodlama: 'utf-8', crc: 'crc32-son4' }) }
  ]},

  /* --------------------------------------------------------------------- TCL */
  { ad: 'TCL', kategori: 'tv', format: 'tcl-db', seriler: [
    { ad: 'Android TV (P/C/S serisi)', yil: '2018-2022', kalip: /^\d{2}(P|C|S)\d/i, format: 'tcl-db' },
    { ad: 'Google TV (C6/C7/C8/P7 vb.)', yil: '2023-2025', kalip: /^\d{2}(C\d|P\d|Q\d)/i, format: 'tcl-db' }
  ]},

  /* ------------------------------------------------------ Android/Google TV'ler */
  ...['Xiaomi','Nokia','realme','Redmi','Metz','Loewe','Continental','Kivi','Setair']
    .map(function (m) {
      return { ad: m, kategori: 'tv', format: 'android-csv', notlar: 'Android/Google TV',
        seriler: [ { ad: 'Android / Google TV', yil: '2019-2025', kalip: /.*/, format: 'android-csv' } ] };
    }),

  /* ------------------------------------------------------------- Uydu alıcıları */
  { ad: 'Next / NextStar', kategori: 'alici', format: 'receiver-generic', seriler: [
    { ad: 'HD / 4K alıcılar', yil: '2012-2025', kalip: /.*/, format: 'receiver-generic' } ]},
  { ad: 'Redline', kategori: 'alici', format: 'receiver-generic', seriler: [
    { ad: 'HD / 4K alıcılar', yil: '2012-2025', kalip: /.*/, format: 'receiver-generic' } ]},
  { ad: 'Kaon', kategori: 'alici', format: 'receiver-generic', seriler: [
    { ad: 'Türksat HD alıcılar', yil: '2012-2025', kalip: /.*/, format: 'receiver-generic' } ]},
  { ad: 'Botech', kategori: 'alici', format: 'receiver-generic', seriler: [
    { ad: 'HD / 4K alıcılar', yil: '2012-2025', kalip: /.*/, format: 'receiver-generic' } ]},
  { ad: 'Goldmaster', kategori: 'alici', format: 'receiver-generic', seriler: [
    { ad: 'HD alıcılar', yil: '2012-2025', kalip: /.*/, format: 'receiver-generic' } ]},
  { ad: 'Vu+ / Zgemma / Octagon (Enigma2)', kategori: 'alici', format: 'enigma2', seriler: [
    { ad: 'OpenATV / OpenPLi / VTi', yil: '2012-2025', kalip: /.*/, format: 'enigma2' } ]}
];

/* Marka + model metninden format ve profil çözer. */
TK.modelCoz = function (markaAdi, modelMetni) {
  var marka = TK.MARKALAR.find(function (m) { return m.ad === markaAdi; });
  if (!marka) return null;
  var model = (modelMetni || '').trim();
  var seri = null;
  if (model) {
    seri = (marka.seriler || []).find(function (s) { return s.kalip && s.kalip.test(model); }) || null;
  }
  var format = (seri && seri.format) || marka.format;
  return {
    marka: marka.ad,
    kategori: marka.kategori,
    model: model,
    seri: seri ? seri.ad : null,
    seriBulundu: !!seri,
    format: format,
    surum: seri && seri.surum ? seri.surum : null,
    profil: (seri && seri.profil) || p({}),
    notlar: marka.notlar || null
  };
};

TK.varsayilanProfil = p;
