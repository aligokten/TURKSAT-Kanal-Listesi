/* İkili (binary) kanal listesi motoru.
 *
 * Çoğu TV kanal listesini "sabit boyutlu kayıtlardan oluşan bir tablo" olarak
 * saklar. Bu modül:
 *   analiz()       -> dosyadan kayıt boyutunu ve isim alanının yerini otomatik çıkarır
 *   kayitlariOku() -> kayıtları okur (isim + numara)
 *   yenidenYaz()   -> kayıtları yeni sıraya göre yeniden dizer / numara alanını günceller
 *
 * Böylece formatın tamamını çözmeye gerek kalmadan, TV'nin kendi ürettiği
 * dosyanın yalnızca sıralaması değiştirilmiş olur; diğer tüm baytlar korunur.
 */
var TK = window.TK = window.TK || {};

TK.binary = (function () {
  var MIN_KAYIT = 24, MAX_KAYIT = 4096;

  function yazdirilabilir(b) { return (b >= 32 && b < 127) || b >= 0xC0; }

  /* Dosyadaki metin bloklarının başlangıç adreslerini bulur. */
  function metinAdresleri(u8, utf16) {
    var adres = [], i = 0, n = u8.length;
    while (i < n) {
      var bas = i, uzun = 0;
      if (utf16) {
        while (i + 1 < n && yazdirilabilir(u8[i]) && u8[i + 1] === 0) { i += 2; uzun++; }
      } else {
        while (i < n && yazdirilabilir(u8[i])) { i++; uzun++; }
      }
      if (uzun >= 3) adres.push(bas);
      if (i === bas) i += (utf16 ? 2 : 1);
    }
    return adres;
  }

  /* Ardışık adres farklarının en sık tekrar edeni = muhtemel kayıt boyutu. */
  function baskinFark(adresler) {
    var say = {};
    for (var i = 1; i < adresler.length; i++) {
      var f = adresler[i] - adresler[i - 1];
      if (f >= MIN_KAYIT && f <= MAX_KAYIT) say[f] = (say[f] || 0) + 1;
    }
    var en = 0, enSay = 0;
    Object.keys(say).forEach(function (k) { if (say[k] > enSay) { enSay = say[k]; en = +k; } });
    return { boyut: en, tekrar: enSay };
  }

  function bolenler(d) {
    var out = [];
    for (var b = MIN_KAYIT; b <= d; b++) if (d % b === 0) out.push(b);
    for (var k = 2; k <= 4; k++) if (d * k <= MAX_KAYIT) out.push(d * k);
    return out;
  }

  /* Bir aday kayıt boyutu için başlık/isim adresi ve "dolu kayıt" oranını ölçer.
   * İsim adresleri, dosya başındaki imza gibi tek tük yabancı metinler yüzünden
   * kaymasın diye baskın kalıntı sınıfı (a mod boyut) üzerinden hesaplanır. */
  function adayOlc(u8, adresler, boyut, utf16) {
    var kalinti = {};
    adresler.forEach(function (a) { var r = a % boyut; kalinti[r] = (kalinti[r] || 0) + 1; });
    var r = 0, enSay = 0;
    Object.keys(kalinti).forEach(function (k) { if (kalinti[k] > enSay) { enSay = kalinti[k]; r = +k; } });

    var baslik = u8.length % boyut;
    if (baslik > r) baslik = 0;
    var adAdres = ((r - baslik) % boyut + boyut) % boyut;
    var adet = Math.floor((u8.length - baslik) / boyut);
    if (adet < 2) return null;

    var kume = {};
    adresler.forEach(function (a) { kume[a] = 1; });
    var dolu = 0;
    for (var i = 0; i < adet; i++) if (kume[baslik + i * boyut + adAdres]) dolu++;
    var hizali = enSay / adresler.length;
    return {
      kayitBoyutu: boyut, baslikBoyutu: baslik, adAdres: adAdres,
      adBayt: Math.min(boyut - adAdres, utf16 ? 80 : 48),
      adKodlama: utf16 ? 'utf-16le' : 'utf-8',
      numAdres: 0, numBayt: 2, endian: 'le', crc: 'yok', siralama: 'kayit',
      kayitSayisi: adet, doluKayit: dolu,
      guven: Math.round(Math.min(dolu / adet, hizali) * 100)
    };
  }

  /* Kayıtlar arasında 1,2,3... diye artan alanı arar: kanal numarası alanı. */
  function numaraAlaniBul(u8, pr) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var adet = Math.min(pr.kayitSayisi, 40);
    if (adet < 4) return null;
    var enIyi = null;
    [1, 2, 4].forEach(function (bayt) {
      ['le', 'be'].forEach(function (endian) {
        if (bayt === 1 && endian === 'be') return;
        for (var off = 0; off + bayt <= pr.kayitBoyutu; off++) {
          if (off < pr.adAdres + 4 && off + bayt > pr.adAdres) continue;
          var art = 0, onceki = null, gecerli = true;
          for (var i = 0; i < adet; i++) {
            var v = sayiOku(dv, pr.baslikBoyutu + i * pr.kayitBoyutu + off, bayt, endian);
            if (bayt === 1 && v > 250) { gecerli = false; break; }
            if (onceki !== null && v === onceki + 1) art++;
            onceki = v;
          }
          if (!gecerli) continue;
          var skor = art / (adet - 1);
          if (skor > 0.8 && (!enIyi || skor > enIyi.skor)) {
            enIyi = { numAdres: off, numBayt: bayt, endian: endian, skor: skor };
          }
        }
      });
    });
    return enIyi;
  }

  /* Dosyayı analiz eder; profil adaylarını güven skoruyla döndürür. */
  function analiz(u8) {
    var adaylar = [];
    [false, true].forEach(function (utf16) {
      var adres = metinAdresleri(u8, utf16);
      if (adres.length < 4) return;
      var bd = baskinFark(adres);
      if (!bd.boyut) return;
      var gorulen = {};
      bolenler(bd.boyut).forEach(function (b) {
        if (gorulen[b]) return;
        gorulen[b] = 1;
        var a = adayOlc(u8, adres, b, utf16);
        if (a && a.guven >= 40) adaylar.push(a);
      });
    });
    /* Güven eşit ise küçük kayıt boyutu tercih edilir (fazladan boşluk taşımaz). */
    adaylar.sort(function (a, b) {
      return (b.guven - a.guven) || (a.kayitBoyutu - b.kayitBoyutu);
    });
    adaylar = adaylar.slice(0, 6);
    adaylar.forEach(function (a) {
      var n = numaraAlaniBul(u8, a);
      if (n) { a.numAdres = n.numAdres; a.numBayt = n.numBayt; a.endian = n.endian;
               a.numaraAlaniBulundu = true; }
    });
    return adaylar;
  }

  function temizle(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) if (s.charCodeAt(i) >= 32) out += s[i];
    return out.trim();
  }

  function adOku(u8, off, uzunluk, kodlama) {
    if (off >= u8.length) return '';
    var dilim = u8.subarray(off, off + Math.min(uzunluk, u8.length - off));
    var kes = dilim.length;
    if (kodlama === 'utf-16le' || kodlama === 'utf-16be') {
      for (var i = 0; i + 1 < dilim.length; i += 2) {
        if (dilim[i] === 0 && dilim[i + 1] === 0) { kes = i; break; }
      }
    } else {
      for (var j = 0; j < dilim.length; j++) if (dilim[j] === 0) { kes = j; break; }
    }
    return temizle(TK.util.metneCevir(dilim.subarray(0, kes), kodlama));
  }

  function sayiOku(dv, off, bayt, endian) {
    var le = endian !== 'be';
    if (off < 0 || off + bayt > dv.byteLength) return 0;
    if (bayt === 1) return dv.getUint8(off);
    if (bayt === 2) return dv.getUint16(off, le);
    if (bayt === 4) return dv.getUint32(off, le);
    return 0;
  }

  function sayiYaz(dv, off, bayt, endian, deger) {
    var le = endian !== 'be';
    if (off < 0 || off + bayt > dv.byteLength) return;
    if (bayt === 1) dv.setUint8(off, deger & 0xFF);
    else if (bayt === 2) dv.setUint16(off, deger & 0xFFFF, le);
    else if (bayt === 4) dv.setUint32(off, deger >>> 0, le);
  }

  function kayitlariOku(u8, profil) {
    var pr = profil, out = [];
    if (!pr || !pr.kayitBoyutu) return out;
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var adet = Math.floor((u8.length - pr.baslikBoyutu) / pr.kayitBoyutu);
    for (var i = 0; i < adet; i++) {
      var off = pr.baslikBoyutu + i * pr.kayitBoyutu;
      var ad = adOku(u8, off + pr.adAdres, pr.adBayt || 48, pr.adKodlama);
      var bos = !ad || !/[A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(ad);
      out.push({
        indeks: i, adres: off,
        ad: bos ? ('(boş kayıt ' + (i + 1) + ')') : ad,
        num: pr.numBayt ? sayiOku(dv, off + pr.numAdres, pr.numBayt, pr.endian) : i + 1,
        bos: bos
      });
    }
    return out;
  }

  /* yeniSira: eski kayıt indekslerinin yeni sıradaki dizilişi. */
  function yenidenYaz(u8, profil, yeniSira, secenek) {
    secenek = secenek || {};
    var pr = profil;
    var cikti = u8.slice();
    var dv = new DataView(cikti.buffer);
    var adet = Math.floor((u8.length - pr.baslikBoyutu) / pr.kayitBoyutu);
    var baslangic = secenek.baslangic || 1;

    if (pr.siralama === 'kayit' || pr.siralama === 'ikisi') {
      for (var y = 0; y < yeniSira.length && y < adet; y++) {
        var eski = yeniSira[y];
        var kaynak = u8.subarray(pr.baslikBoyutu + eski * pr.kayitBoyutu,
                                 pr.baslikBoyutu + (eski + 1) * pr.kayitBoyutu);
        cikti.set(kaynak, pr.baslikBoyutu + y * pr.kayitBoyutu);
      }
    }
    if ((pr.siralama === 'numara' || pr.siralama === 'ikisi') && pr.numBayt) {
      if (pr.siralama === 'numara') {
        /* Kayıtlar yerinde kalır, sadece numara alanı yeni sıraya göre yazılır. */
        for (var i = 0; i < yeniSira.length; i++) {
          sayiYaz(dv, pr.baslikBoyutu + yeniSira[i] * pr.kayitBoyutu + pr.numAdres,
                  pr.numBayt, pr.endian, baslangic + i);
        }
      } else {
        for (var k = 0; k < yeniSira.length && k < adet; k++) {
          sayiYaz(dv, pr.baslikBoyutu + k * pr.kayitBoyutu + pr.numAdres,
                  pr.numBayt, pr.endian, baslangic + k);
        }
      }
    }
    if (secenek.adlar) {
      for (var a = 0; a < yeniSira.length && a < adet; a++) {
        var yeniAd = secenek.adlar[a];
        if (yeniAd == null) continue;
        cikti.set(TK.util.baytaCevir(yeniAd, pr.adKodlama, pr.adBayt || 48),
                  pr.baslikBoyutu + a * pr.kayitBoyutu + pr.adAdres);
      }
    }
    if (pr.crc === 'crc32-son4' && cikti.length > 4) {
      new DataView(cikti.buffer).setUint32(cikti.length - 4,
        TK.util.crc32(cikti.subarray(0, cikti.length - 4)), true);
    }
    return cikti;
  }

  return { analiz: analiz, kayitlariOku: kayitlariOku, yenidenYaz: yenidenYaz,
           adOku: adOku, metinAdresleri: metinAdresleri };
})();
