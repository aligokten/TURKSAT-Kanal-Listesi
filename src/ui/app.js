/* Türksat Kanal Sıralama Paneli — arayüz denetleyicisi. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var esc = TK.util.esc;

  var D = {
    kategori: 'tv', marka: '', model: '', seriSecimi: '',
    cihaz: null,          /* TK.modelCoz sonucu */
    kanallar: [],         /* {id, ad, num, grup, tur, kaynakIndeks} */
    secili: {},           /* id -> true */
    gecmis: [],
    kaynak: null          /* {tur, dosyaAdi, ham, zipDosyalari, zipIndeks, profil, adaylar, xmlCozum} */
  };

  /* ------------------------------------------------------------------ günlük */
  function log(mesaj, tip) {
    var g = $('#gunluk');
    var d = document.createElement('div');
    d.className = tip || '';
    d.textContent = mesaj;
    g.insertBefore(d, g.firstChild);
    while (g.children.length > 60) g.removeChild(g.lastChild);
  }

  /* ------------------------------------------------------------- cihaz seçimi */
  function markalariDoldur() {
    var sel = $('#marka');
    var liste = TK.MARKALAR.filter(function (m) { return m.kategori === D.kategori; })
                           .sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
    sel.innerHTML = liste.map(function (m) {
      return '<option value="' + esc(m.ad) + '">' + esc(m.ad) + '</option>';
    }).join('');
    D.marka = liste.length ? liste[0].ad : '';
    sel.value = D.marka;
    serileriDoldur();
  }

  function serileriDoldur() {
    var marka = TK.MARKALAR.find(function (m) { return m.ad === D.marka; });
    var sel = $('#seri');
    sel.innerHTML = '<option value="">— model kodundan otomatik bul —</option>' +
      ((marka && marka.seriler) || []).map(function (s, i) {
        return '<option value="' + i + '">' + esc(s.ad) + '</option>';
      }).join('');
    sel.value = '';
    D.seriSecimi = '';
    cihaziGuncelle();
  }

  function cihaziGuncelle() {
    var cihaz = TK.modelCoz(D.marka, D.model);
    if (cihaz && D.seriSecimi !== '') {
      var marka = TK.MARKALAR.find(function (m) { return m.ad === D.marka; });
      var seri = marka.seriler[+D.seriSecimi];
      if (seri) {
        cihaz.seri = seri.ad; cihaz.seriBulundu = true;
        cihaz.format = seri.format || marka.format;
        cihaz.surum = seri.surum || null;
        if (seri.profil) cihaz.profil = Object.assign({}, seri.profil);
      }
    }
    D.cihaz = cihaz;
    var f = cihaz ? TK.FORMATS[cihaz.format] : null;
    var yetenekRozet = { generate: '<span class="rozet iyi">dosya üretilebilir</span>',
                         template: '<span class="rozet uyari">TV\'nin kendi dosyası gerekir</span>',
                         manual: '<span class="rozet hata">USB aktarımı yok · rehber üretilir</span>' };
    $('#cihaz-karti').innerHTML = !cihaz ? '' :
      '<div class="satir"><span>Seri</span><b>' + esc(cihaz.seri || 'bulunamadı') + '</b></div>' +
      '<div class="satir"><span>Format</span><b>' + esc(f ? f.ad : cihaz.format) + '</b></div>' +
      (cihaz.surum ? '<div class="satir"><span>Sürüm</span><b>' + esc(cihaz.surum) + '</b></div>' : '') +
      '<div class="satir"><span>Dosya adı</span><b>' + esc(f ? f.dosyaAdi : '—') + '</b></div>' +
      '<div class="satir"><span>Durum</span>' + (f ? yetenekRozet[f.capability] : '') + '</div>' +
      (f ? '<p class="ipucu">' + esc(f.aciklama) + '</p>' : '') +
      (!cihaz.seriBulundu && D.model
        ? '<p class="ipucu">Model kodu bir seriyle eşleşmedi; markanın varsayılan formatı kullanılıyor. ' +
          'Doğru seriyi listeden elle seçebilirsiniz.</p>' : '');

    $('#usb-adimlari').innerHTML = (f && f.usb.length ? f.usb : ['Bu format için USB adımı tanımlı değil.'])
      .map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('');

    if (D.kaynak && D.kaynak.profil && cihaz && cihaz.profil && cihaz.profil.adKodlama) {
      D.kaynak.profil.adKodlama = D.kaynak.profil.adKodlama || cihaz.profil.adKodlama;
    }
    ciktiNotunuGuncelle();
    adimlariGuncelle();
  }

  function ciktiNotunuGuncelle() {
    var f = D.cihaz ? TK.FORMATS[D.cihaz.format] : null;
    var not = $('#tv-formati-not');
    if (!f) { not.textContent = ''; return; }
    if (f.capability === 'template' && !D.kaynak) {
      not.innerHTML = '<b>Bu model için önce TV\'nizin kendi kanal listesi dosyasını yükleyin.</b> ' +
        'Panel dosyanın içeriğini korur, yalnızca sıralamayı değiştirir.';
    } else if (f.capability === 'manual') {
      not.textContent = 'Bu cihaz USB ile kanal listesi almıyor. Sıralama CSV rehberi olarak indirilir.';
    } else {
      not.textContent = 'Çıktı: ' + f.dosyaAdi + ' — USB\'nin kök dizinine bu adla kopyalayın.';
    }
  }

  function adimlariGuncelle() {
    var adim = 1;
    if (D.marka) adim = 2;
    if (D.kanallar.length) adim = 3;
    if (D.kanallar.length && (D.kaynak || (D.cihaz && TK.FORMATS[D.cihaz.format].capability !== 'template'))) adim = 4;
    document.querySelectorAll('.adim').forEach(function (e) {
      e.classList.toggle('etkin', +e.dataset.adim <= adim);
    });
  }

  /* -------------------------------------------------------------- liste çizimi */
  function listeyiCiz() {
    var ul = $('#liste');
    var arama = TK.util.norm($('#ara').value);
    var grup = $('#grup-filtre').value;
    ul.innerHTML = D.kanallar.map(function (k, i) {
      var gizli = (arama && TK.util.norm(k.ad).indexOf(arama) < 0) || (grup && (k.grup || '') !== grup);
      var g = TK.TURKSAT_GRUPLAR.find(function (x) { return x.id === k.grup; });
      return '<li draggable="true" data-i="' + i + '"' +
        ' class="' + (D.secili[k.id] ? 'secili ' : '') + (gizli ? 'gizli' : '') + '">' +
        '<input type="checkbox" class="sec" ' + (D.secili[k.id] ? 'checked' : '') + '>' +
        '<span class="tut" title="Sürükleyerek taşıyın">⋮⋮</span>' +
        '<span class="no">' + (i + 1) + '</span>' +
        '<span class="ad" contenteditable="true" spellcheck="false">' + esc(k.ad) + '</span>' +
        (g ? '<span class="grup-etiketi" style="border-color:' + g.renk + '">' + esc(g.ad) + '</span>' : '') +
        '</li>';
    }).join('');
    $('#liste-bos').style.display = D.kanallar.length ? 'none' : 'block';
    $('#kanal-sayisi').textContent = D.kanallar.length + ' kanal';
    var secAdet = Object.keys(D.secili).length;
    $('#secim-bilgi').textContent = secAdet ? secAdet + ' kanal seçili' : '';
    ['#btn-en-uste', '#btn-yukari', '#btn-asagi', '#btn-en-alta'].forEach(function (s) {
      $(s).disabled = !secAdet;
    });
    gruplariDoldur();
    adimlariGuncelle();
  }

  function gruplariDoldur() {
    var sel = $('#grup-filtre'), mevcut = sel.value;
    var kume = {};
    D.kanallar.forEach(function (k) { if (k.grup) kume[k.grup] = 1; });
    sel.innerHTML = '<option value="">Tüm gruplar</option>' + Object.keys(kume).map(function (id) {
      var g = TK.TURKSAT_GRUPLAR.find(function (x) { return x.id === id; });
      return '<option value="' + esc(id) + '">' + esc(g ? g.ad : id) + '</option>';
    }).join('');
    sel.value = mevcut;
  }

  /* ----------------------------------------------------------- sıralama işleri */
  function gecmiseKaydet() {
    D.gecmis.push(D.kanallar.slice());
    if (D.gecmis.length > 50) D.gecmis.shift();
  }

  function seciliIndeksler() {
    var out = [];
    D.kanallar.forEach(function (k, i) { if (D.secili[k.id]) out.push(i); });
    return out;
  }

  function tasi(yon) {
    var idx = seciliIndeksler();
    if (!idx.length) return;
    gecmiseKaydet();
    var secilenler = idx.map(function (i) { return D.kanallar[i]; });
    var kalan = D.kanallar.filter(function (k) { return !D.secili[k.id]; });
    var hedef;
    if (yon === 'ust') hedef = 0;
    else if (yon === 'alt') hedef = kalan.length;
    else if (yon === 'yukari') hedef = Math.max(0, idx[0] - 1);
    else hedef = Math.min(kalan.length, idx[0] + 1);
    D.kanallar = kalan.slice(0, hedef).concat(secilenler, kalan.slice(hedef));
    listeyiCiz();
  }

  function surukleBirak(kaynakIndeks, hedefIndeks) {
    gecmiseKaydet();
    var tasinacak;
    if (D.secili[D.kanallar[kaynakIndeks].id]) {
      tasinacak = D.kanallar.filter(function (k) { return D.secili[k.id]; });
    } else {
      tasinacak = [D.kanallar[kaynakIndeks]];
    }
    var kume = {};
    tasinacak.forEach(function (k) { kume[k.id] = 1; });
    var hedefKanal = D.kanallar[hedefIndeks];
    var kalan = D.kanallar.filter(function (k) { return !kume[k.id]; });
    var yer = kalan.indexOf(hedefKanal);
    if (yer < 0) yer = kalan.length;
    D.kanallar = kalan.slice(0, yer).concat(tasinacak, kalan.slice(yer));
    listeyiCiz();
  }

  /* --------------------------------------------------------------- içe aktarma */
  function dosyaOku(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(new Uint8Array(fr.result)); };
      fr.onerror = function () { rej(new Error('Dosya okunamadı')); };
      fr.readAsArrayBuffer(file);
    });
  }

  function metinMi(u8) {
    var n = Math.min(u8.length, 512), yazi = 0;
    for (var i = 0; i < n; i++) {
      var b = u8[i];
      if (b === 9 || b === 10 || b === 13 || (b >= 32 && b < 127)) yazi++;
    }
    return n > 0 && yazi / n > 0.9;
  }

  async function dosyayiIsle(file) {
    try {
      log('Yükleniyor: ' + file.name + ' (' + file.size + " bayt)");
      var u8 = await dosyaOku(file);
      var ad = file.name.toLowerCase();

      if (TK.zip.zipMi(u8)) {
        var dosyalar = await TK.zip.oku(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength));
        log('Arşiv açıldı: ' + dosyalar.length + ' dosya', 'i');
        return arsiviIsle(file.name, dosyalar);
      }
      if (/\.(csv|txt)$/.test(ad)) return metniIsle(file.name, TK.util.metneCevir(u8, 'utf-8'), 'csv');
      if (/\.m3u8?$/.test(ad))     return metniIsle(file.name, TK.util.metneCevir(u8, 'utf-8'), 'm3u');
      if (/\.json$/.test(ad))      return metniIsle(file.name, TK.util.metneCevir(u8, 'utf-8'), 'json');
      if (/\.(xml|tll)$/.test(ad) || metinMi(u8)) {
        var metin = TK.util.metneCevir(u8, 'utf-8');
        if (metin.indexOf('<') >= 0) return xmliIsle(file.name, metin, null, null);
        return metniIsle(file.name, metin, /^#EXTM3U/.test(metin) ? 'm3u' : 'csv');
      }
      return ikiliyiIsle(file.name, u8, null, null);
    } catch (e) {
      log('HATA: ' + e.message, 'h');
    }
  }

  function arsivAdayi(dosyalar) {
    /* Kanal verisi büyük olasılıkla en büyük, adı kanal/channel/map/svl içeren dosyadır. */
    var puanli = dosyalar.map(function (f, i) {
      var puan = f.veri.length;
      if (/(chan|kanal|map-|svl|service|dvb|tll|sdb)/i.test(f.ad)) puan *= 8;
      if (/\.(jpg|png|bmp|ini|txt|log)$/i.test(f.ad)) puan *= 0.05;
      return { i: i, puan: puan };
    });
    puanli.sort(function (a, b) { return b.puan - a.puan; });
    return puanli[0].i;
  }

  function arsiviIsle(arsivAdi, dosyalar) {
    var i = arsivAdayi(dosyalar);
    var f = dosyalar[i];
    log('Arşiv içinde seçilen dosya: ' + f.ad, 'i');
    if (metinMi(f.veri)) {
      var metin = TK.util.metneCevir(f.veri, 'utf-8');
      if (metin.indexOf('<') >= 0) return xmliIsle(arsivAdi, metin, dosyalar, i);
    }
    return ikiliyiIsle(arsivAdi, f.veri, dosyalar, i);
  }

  function xmliIsle(dosyaAdi, metin, zipDosyalari, zipIndeks) {
    var cozum = TK.xml.coz(metin);
    D.kaynak = { tur: 'xml', dosyaAdi: dosyaAdi, xmlCozum: cozum,
                 zipDosyalari: zipDosyalari, zipIndeks: zipIndeks };
    kanallariAyarla(cozum.kanallar);
    dosyaKartiniCiz([
      ['Kaynak', dosyaAdi], ['Tür', 'XML'],
      ['Kanal düğümü', '&lt;' + esc(cozum.etiket) + '&gt;'],
      ['Ad alanı', esc(cozum.adAlani.ad) + (cozum.base64 ? ' (base64)' : '')],
      ['Numara alanı', cozum.numAlani ? esc(cozum.numAlani.ad) : 'yok — sıra düğüm konumundan'],
      ['Kanal sayısı', cozum.kanallar.length]
    ]);
    $('#profil-bolumu').classList.add('gizli');
    log('XML çözüldü: ' + cozum.kanallar.length + ' kanal', 'i');
  }

  function metniIsle(dosyaAdi, metin, tur) {
    var kanallar;
    if (tur === 'm3u') kanallar = TK.text.m3uOku(metin);
    else if (tur === 'json') {
      var p = JSON.parse(metin);
      kanallar = p.kanallar || [];
      if (p.marka) { D.marka = p.marka; $('#marka').value = p.marka; }
      if (p.model) { D.model = p.model; $('#model').value = p.model; }
      cihaziGuncelle();
    } else kanallar = TK.text.csvOku(metin);
    D.kaynak = { tur: 'metin', dosyaAdi: dosyaAdi, altTur: tur };
    kanallariAyarla(kanallar);
    dosyaKartiniCiz([['Kaynak', dosyaAdi], ['Tür', tur.toUpperCase()], ['Kanal sayısı', kanallar.length]]);
    $('#profil-bolumu').classList.add('gizli');
    log(tur.toUpperCase() + ' okundu: ' + kanallar.length + ' kanal', 'i');
  }

  function ikiliyiIsle(dosyaAdi, u8, zipDosyalari, zipIndeks) {
    var adaylar = TK.binary.analiz(u8);
    if (!adaylar.length) {
      log('HATA: Dosyada tanınabilir kanal kaydı bulunamadı. Profil bölümünden değerleri elle girebilirsiniz.', 'h');
      adaylar = [Object.assign(TK.varsayilanProfil({ kayitBoyutu: 64, adBayt: 32 }), { guven: 0, kayitSayisi: 0 })];
    }
    var kodlamaIpucu = D.cihaz && D.cihaz.profil ? D.cihaz.profil.adKodlama : null;
    var secili = adaylar[0];
    if (kodlamaIpucu) {
      var uyan = adaylar.find(function (a) { return a.adKodlama === kodlamaIpucu; });
      if (uyan) secili = uyan;
    }
    D.kaynak = { tur: 'binary', dosyaAdi: dosyaAdi, ham: u8, adaylar: adaylar,
                 profil: Object.assign({}, secili), zipDosyalari: zipDosyalari, zipIndeks: zipIndeks };
    profiliFormaYaz(D.kaynak.profil);
    adaylariCiz();
    ikiliKanallariOku();
    $('#profil-bolumu').classList.remove('gizli');
    $('#profil-bolumu').open = secili.guven < 80;
  }

  function ikiliKanallariOku() {
    var kayitlar = TK.binary.kayitlariOku(D.kaynak.ham, D.kaynak.profil);
    var kanallar = kayitlar.map(function (r) {
      return { id: TK.util.id(), ad: r.ad, num: r.num, grup: '', tur: 'tv',
               kaynakIndeks: r.indeks, bos: r.bos };
    });
    kanallariAyarla(kanallar);
    var pr = D.kaynak.profil;
    var doluAdet = kayitlar.filter(function (r) { return !r.bos; }).length;
    dosyaKartiniCiz([
      ['Kaynak', D.kaynak.dosyaAdi], ['Tür', 'İkili kayıt tablosu'],
      ['Kayıt boyutu', pr.kayitBoyutu + ' bayt'], ['Kayıt sayısı', kayitlar.length],
      ['Adı okunabilen', doluAdet],
      ['Güven', (pr.guven != null ? pr.guven : 0) + '%'],
      ['Numara alanı', pr.numaraAlaniBulundu ? ('0x' + pr.numAdres.toString(16) + ' · ' + pr.numBayt + ' bayt') : 'bulunamadı']
    ]);
    log('İkili dosya çözüldü: ' + kayitlar.length + ' kayıt, ' + doluAdet + ' adlı kanal',
        doluAdet > 0 ? 'i' : 'u');
    if (doluAdet === 0) log('Kanal adları okunamadı — profil değerlerini elle ayarlayın.', 'u');
  }

  function adaylariCiz() {
    $('#aday-listesi').innerHTML = (D.kaynak.adaylar || []).map(function (a, i) {
      return '<button class="aday' + (i === 0 ? ' secili' : '') + '" data-aday="' + i + '">' +
        'Kayıt ' + a.kayitBoyutu + ' bayt · ad@' + a.adAdres + ' · ' + a.adKodlama +
        ' · ' + a.kayitSayisi + ' kayıt · güven %' + a.guven + '</button>';
    }).join('');
  }

  function profiliFormaYaz(pr) {
    $('#pr-kayit').value = pr.kayitBoyutu; $('#pr-baslik').value = pr.baslikBoyutu;
    $('#pr-ad').value = pr.adAdres; $('#pr-adbayt').value = pr.adBayt;
    $('#pr-kodlama').value = pr.adKodlama; $('#pr-num').value = pr.numAdres;
    $('#pr-numbayt').value = String(pr.numBayt); $('#pr-endian').value = pr.endian;
    $('#pr-siralama').value = pr.siralama; $('#pr-crc').value = pr.crc;
  }

  function profiliFormdanOku() {
    return Object.assign({}, D.kaynak.profil, {
      kayitBoyutu: +$('#pr-kayit').value, baslikBoyutu: +$('#pr-baslik').value,
      adAdres: +$('#pr-ad').value, adBayt: +$('#pr-adbayt').value,
      adKodlama: $('#pr-kodlama').value, numAdres: +$('#pr-num').value,
      numBayt: +$('#pr-numbayt').value, endian: $('#pr-endian').value,
      siralama: $('#pr-siralama').value, crc: $('#pr-crc').value
    });
  }

  function dosyaKartiniCiz(satirlar) {
    var k = $('#dosya-karti');
    k.classList.remove('gizli');
    k.innerHTML = satirlar.map(function (s) {
      return '<div class="satir"><span>' + s[0] + '</span><b>' + s[1] + '</b></div>';
    }).join('');
  }

  function kanallariAyarla(kanallar) {
    gecmiseKaydet();
    D.kanallar = kanallar;
    D.secili = {};
    $('#tumunu-sec').checked = false;
    listeyiCiz();
  }

  /* --------------------------------------------------------------- dışa aktarma */
  async function tvFormatindaIndir() {
    if (!D.cihaz) return log('Önce marka seçin.', 'u');
    var f = TK.FORMATS[D.cihaz.format];
    if (!D.kanallar.length) return log('Liste boş.', 'u');

    if (D.cihaz.format === 'enigma2') {
      return indirVeBildir('userbouquet.turksat.tv', TK.text.enigma2Yaz(D.kanallar), 'text/plain',
                           'Enigma2 bouquet dosyası indirildi.');
    }
    if (f.capability === 'manual' || !D.kaynak || D.kaynak.tur === 'metin' || D.kaynak.tur === 'sablon') {
      if (f.capability === 'template') {
        log('Bu model için TV\'nin kendi kanal listesi dosyası gerekiyor. ' +
            'Şimdilik sıralama rehberi (CSV) indiriliyor.', 'u');
      }
      await indirVeBildir('kanal_sirasi.csv', TK.text.csvYaz(D.kanallar), 'text/csv;charset=utf-8',
                          'Sıralama rehberi indirildi: kanal_sirasi.csv');
      return;
    }

    var adlar = D.kanallar.map(function (k) { return k.ad; });
    var yeniSira = D.kanallar.map(function (k) { return k.kaynakIndeks; })
                             .filter(function (i) { return typeof i === 'number'; });

    if (D.kaynak.tur === 'xml') {
      var metin = TK.xml.yenidenYaz(D.kaynak.xmlCozum, yeniSira, { adlar: adlar, baslangic: 1 });
      var veri = new TextEncoder().encode(metin);
      await ciktiyiVer(veri, f, 'application/xml');
      return;
    }
    if (D.kaynak.tur === 'binary') {
      var yeni = TK.binary.yenidenYaz(D.kaynak.ham, D.kaynak.profil, yeniSira,
                                      { adlar: adlar, baslangic: 1 });
      await ciktiyiVer(yeni, f, 'application/octet-stream');
      return;
    }
  }

  async function ciktiyiVer(veri, f, mime) {
    if (D.kaynak.zipDosyalari) {
      var dosyalar = D.kaynak.zipDosyalari.map(function (d, i) {
        return { ad: d.ad, veri: i === D.kaynak.zipIndeks ? veri : d.veri };
      });
      var blob = await TK.zip.yaz(dosyalar);
      await indirVeBildir(D.kaynak.dosyaAdi, blob, null,
        'Arşiv yeniden paketlendi ve indirildi: ' + D.kaynak.dosyaAdi + ' — USB\'ye kopyalayın.');
    } else {
      await indirVeBildir(D.kaynak.dosyaAdi, veri, mime,
        'Dosya indirildi: ' + D.kaynak.dosyaAdi + ' — USB\'ye kopyalayın.');
    }
  }

  /* Dosyayı indirir ve sonucu günlüğe yazar. */
  async function indirVeBildir(adi, veri, tip, basariMesaji) {
    var sonuc = await TK.util.indir(adi, veri, tip);
    if (sonuc.tamam) log(basariMesaji || ('Dosya indirildi: ' + adi), 'i');
    else log(sonuc.mesaj, 'h');
    return sonuc;
  }

  /* ------------------------------------------------------------------- olaylar */
  function olaylariBagla() {
    $('#kategori').onchange = function () { D.kategori = this.value; markalariDoldur(); };
    $('#marka').onchange    = function () { D.marka = this.value; serileriDoldur(); };
    $('#model').oninput     = function () { D.model = this.value; cihaziGuncelle(); };
    $('#seri').onchange     = function () { D.seriSecimi = this.value; cihaziGuncelle(); };

    $('#btn-dosya').onclick  = function () { $('#dosya-girisi').click(); };
    $('#btn-klasor').onclick = function () { $('#klasor-girisi').click(); };
    $('#dosya-girisi').onchange = function () { if (this.files[0]) dosyayiIsle(this.files[0]); };
    $('#klasor-girisi').onchange = function () {
      var liste = Array.prototype.slice.call(this.files);
      if (!liste.length) return;
      /* Klasördeki en olası kanal dosyasını seç. */
      liste.sort(function (a, b) {
        var pa = a.size * (/(chan|kanal|map-|svl|sdb|tll|dvb)/i.test(a.name) ? 8 : 1);
        var pb = b.size * (/(chan|kanal|map-|svl|sdb|tll|dvb)/i.test(b.name) ? 8 : 1);
        return pb - pa;
      });
      log('Klasörde ' + liste.length + ' dosya bulundu, seçilen: ' + liste[0].name, 'i');
      dosyayiIsle(liste[0]);
    };

    var birak = $('#birak');
    ['dragenter', 'dragover'].forEach(function (e) {
      birak.addEventListener(e, function (ev) { ev.preventDefault(); birak.classList.add('uzerinde'); });
    });
    ['dragleave', 'drop'].forEach(function (e) {
      birak.addEventListener(e, function () { birak.classList.remove('uzerinde'); });
    });
    birak.addEventListener('drop', function (ev) {
      ev.preventDefault();
      if (ev.dataTransfer.files[0]) dosyayiIsle(ev.dataTransfer.files[0]);
    });

    $('#btn-sablonla-basla').onclick = function () {
      var kanallar = TK.turksatDuzSablon().map(function (s) {
        return { id: TK.util.id(), ad: s.ad, num: s.sira, grup: s.grup, tur: 'tv' };
      });
      D.kaynak = { tur: 'sablon', dosyaAdi: 'turksat-sablon' };
      kanallariAyarla(kanallar);
      dosyaKartiniCiz([['Kaynak', 'Türksat şablonu'], ['Kanal sayısı', kanallar.length]]);
      log('Türksat şablonu yüklendi (' + kanallar.length + ' kanal).', 'i');
      ciktiNotunuGuncelle();
    };

    $('#ara').oninput = listeyiCiz;
    $('#grup-filtre').onchange = listeyiCiz;

    $('#btn-sablon').onclick = function () {
      if (!D.kanallar.length) return;
      gecmiseKaydet();
      var r = TK.text.sablonaGoreSirala(D.kanallar, 'sonaEkle');
      D.kanallar = r.kanallar;
      listeyiCiz();
      log('Türksat sırası uygulandı: ' + r.eslesenAdet + ' kanal eşleşti, ' +
          r.disarida + ' kanal listenin sonuna alındı.', 'i');
    };
    $('#btn-ada-gore').onclick = function () {
      gecmiseKaydet();
      D.kanallar.sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
      listeyiCiz();
    };
    $('#btn-numaraya-gore').onclick = function () {
      gecmiseKaydet();
      D.kanallar.sort(function (a, b) { return (a.num || 0) - (b.num || 0); });
      listeyiCiz();
    };
    $('#btn-ters').onclick = function () { gecmiseKaydet(); D.kanallar.reverse(); listeyiCiz(); };
    $('#btn-geri').onclick = function () {
      if (!D.gecmis.length) return log('Geri alınacak işlem yok.', 'u');
      D.kanallar = D.gecmis.pop();
      listeyiCiz();
    };

    $('#btn-en-uste').onclick = function () { tasi('ust'); };
    $('#btn-yukari').onclick  = function () { tasi('yukari'); };
    $('#btn-asagi').onclick   = function () { tasi('asagi'); };
    $('#btn-en-alta').onclick = function () { tasi('alt'); };

    $('#tumunu-sec').onchange = function () {
      D.secili = {};
      if (this.checked) D.kanallar.forEach(function (k) { D.secili[k.id] = true; });
      listeyiCiz();
    };

    var liste = $('#liste'), suruklenen = null;
    liste.addEventListener('change', function (ev) {
      if (!ev.target.classList.contains('sec')) return;
      var i = +ev.target.closest('li').dataset.i;
      var id = D.kanallar[i].id;
      if (ev.target.checked) D.secili[id] = true; else delete D.secili[id];
      listeyiCiz();
    });
    liste.addEventListener('blur', function (ev) {
      if (!ev.target.classList.contains('ad')) return;
      var i = +ev.target.closest('li').dataset.i;
      var yeni = ev.target.textContent.trim();
      if (yeni && yeni !== D.kanallar[i].ad) {
        D.kanallar[i].ad = yeni;
        log('Kanal adı değiştirildi: ' + yeni, 'i');
      }
    }, true);
    liste.addEventListener('dragstart', function (ev) {
      var li = ev.target.closest('li');
      if (!li) return;
      suruklenen = +li.dataset.i;
      li.classList.add('suruklenen');
      ev.dataTransfer.effectAllowed = 'move';
    });
    liste.addEventListener('dragover', function (ev) {
      ev.preventDefault();
      var li = ev.target.closest('li');
      liste.querySelectorAll('.hedef').forEach(function (e) { e.classList.remove('hedef'); });
      if (li) li.classList.add('hedef');
    });
    liste.addEventListener('drop', function (ev) {
      ev.preventDefault();
      var li = ev.target.closest('li');
      liste.querySelectorAll('.hedef').forEach(function (e) { e.classList.remove('hedef'); });
      if (li && suruklenen !== null) surukleBirak(suruklenen, +li.dataset.i);
      suruklenen = null;
    });
    liste.addEventListener('dragend', function () {
      liste.querySelectorAll('.suruklenen,.hedef').forEach(function (e) {
        e.classList.remove('suruklenen', 'hedef');
      });
      suruklenen = null;
    });

    $('#aday-listesi').addEventListener('click', function (ev) {
      var b = ev.target.closest('.aday');
      if (!b) return;
      D.kaynak.profil = Object.assign({}, D.kaynak.adaylar[+b.dataset.aday]);
      profiliFormaYaz(D.kaynak.profil);
      adaylariCiz();
      ikiliKanallariOku();
    });
    $('#btn-yeniden-oku').onclick = function () {
      if (!D.kaynak || D.kaynak.tur !== 'binary') return;
      D.kaynak.profil = profiliFormdanOku();
      ikiliKanallariOku();
    };

    $('#btn-tv-formati').onclick = tvFormatindaIndir;
    $('#btn-csv').onclick = function () {
      indirVeBildir('kanal_sirasi.csv', TK.text.csvYaz(D.kanallar), 'text/csv;charset=utf-8');
    };
    $('#btn-m3u').onclick = function () {
      indirVeBildir('kanallar.m3u', TK.text.m3uYaz(D.kanallar), 'audio/x-mpegurl');
    };
    $('#btn-json').onclick = function () {
      indirVeBildir('kanal-projesi.json', TK.text.jsonYaz({
        surum: 1, tarih: new Date().toISOString(), marka: D.marka, model: D.model,
        format: D.cihaz ? D.cihaz.format : null, kanallar: D.kanallar
      }), 'application/json');
    };
    $('#btn-enigma2').onclick = function () {
      indirVeBildir('userbouquet.turksat.tv', TK.text.enigma2Yaz(D.kanallar), 'text/plain');
    };
  }

  /* ---------------------------------------------------------------- başlangıç */
  markalariDoldur();
  olaylariBagla();
  listeyiCiz();
  log('Panel hazır. Önce cihazınızı seçin, sonra kanal listesi dosyanızı yükleyin.', 'i');

  /* Yayımlanmış sayfada indirme türleri kısıtlı; kullanıcıyı önden uyar. */
  if (window.claude && typeof window.claude.use === 'function') {
    $('#ortam-notu').textContent =
      'Bu paylaşılan sayfada yalnızca CSV ve proje yedeği kaydedilebiliyor. ' +
      'TV formatındaki dosyayı (.bin, .scm, .TLL, .zip) almak için paneli ' +
      'bilgisayarınıza indirip index.html olarak açın.';
  }
})();
