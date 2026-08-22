var TK = window.TK = window.TK || {};

TK.util = (function () {
  var TR_HARITA = { 'ı':'i','İ':'i','ş':'s','Ş':'s','ğ':'g','Ğ':'g','ü':'u','Ü':'u',
                    'ö':'o','Ö':'o','ç':'c','Ç':'c','â':'a','î':'i','û':'u' };

  /* Kanal adı eşleştirme için normalizasyon: "TRT 1 HD" ve "trt1" aynı anahtara düşer. */
  function norm(s) {
    if (s == null) return '';
    var t = String(s).replace(/[ıİşŞğĞüÜöÖçÇâîû]/g, function (c) { return TR_HARITA[c] || c; });
    t = t.toLowerCase();
    t = t.replace(/\b(uhd|fhd|hd|sd|4k|8k|full ?hd|hevc|h265|h\.265|mpeg[- ]?4|mpeg[- ]?2)\b/g, ' ');
    t = t.replace(/[^a-z0-9]+/g, '');
    return t;
  }

  function crc32(bytes) {
    var t = crc32.tab;
    if (!t) {
      t = crc32.tab = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        t[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ t[(crc ^ bytes[i]) & 0xFF];
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function metneCevir(bytes, kodlama) {
    try { return new TextDecoder(kodlama || 'utf-8', { fatal: false }).decode(bytes); }
    catch (e) { return new TextDecoder('utf-8').decode(bytes); }
  }

  function baytaCevir(str, kodlama, uzunluk) {
    var out;
    if ((kodlama || '').indexOf('utf-16') === 0) {
      var le = kodlama !== 'utf-16be';
      out = new Uint8Array(str.length * 2);
      for (var i = 0; i < str.length; i++) {
        var c = str.charCodeAt(i);
        out[i * 2 + (le ? 0 : 1)] = c & 0xFF;
        out[i * 2 + (le ? 1 : 0)] = (c >> 8) & 0xFF;
      }
    } else {
      out = new TextEncoder().encode(str);
    }
    if (uzunluk == null) return out;
    var sabit = new Uint8Array(uzunluk);
    sabit.set(out.subarray(0, uzunluk));
    return sabit;
  }

  /* Yazdırılabilir metin oranı: ikili kayıt içinde isim alanı arayan sezgisel. */
  function metinSkoru(bytes) {
    if (!bytes.length) return 0;
    var iyi = 0, bitti = false;
    for (var i = 0; i < bytes.length; i++) {
      var b = bytes[i];
      if (b === 0) { bitti = true; continue; }
      if (bitti && b !== 0) return iyi / bytes.length * 0.5;
      if ((b >= 32 && b < 127) || b >= 0xC0) iyi++;
    }
    return iyi / bytes.length;
  }

  /* Dosyayı kullanıcıya verir.
   * Yayımlanmış Artifact sayfasında tarayıcı sekmesi indirmeyi engellediği için
   * claude.use("downloads") üzerinden kaydetme istenir; yerel kopyada ve normal
   * web sunucusunda klasik bağlantı yöntemi kullanılır.
   * Hiçbir zaman reddetmez; sonucu {tamam, yontem, kod, mesaj} olarak döndürür. */
  async function indir(adi, veri, tip) {
    var blob = veri instanceof Blob ? veri : new Blob([veri], { type: tip || 'application/octet-stream' });

    if (window.claude && typeof window.claude.use === 'function') {
      try {
        var kaydet = await window.claude.use('downloads');
        if (kaydet) {
          try {
            await kaydet.save({ filename: adi, data: blob });
            return { tamam: true, yontem: 'artifact' };
          } catch (hata) {
            return { tamam: false, yontem: 'artifact', kod: hata && hata.code,
                     mesaj: indirmeHatasi(hata && hata.code, adi) };
          }
        }
      } catch (e) { /* yetenek yok — klasik yönteme düş */ }
    }

    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = adi; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    return { tamam: true, yontem: 'baglanti' };
  }

  function indirmeHatasi(kod, adi) {
    if (kod === 'declined') return 'Kaydetme iptal edildi.';
    if (kod === 'rate_limited') return 'Bir kaydetme isteği zaten açık; biraz bekleyip tekrar deneyin.';
    if (kod === 'too_large') return 'Dosya 16 MB sınırını aşıyor.';
    if (kod === 'rejected_extension' || kod === 'extension_not_enabled') {
      return 'Bu bağlantı üzerinden "' + adi + '" gibi dosyalar kaydedilemiyor. ' +
             'TV formatındaki çıktıyı almak için paneli bilgisayarınızda açın ' +
             '(index.html) — orada indirme sınırsızdır.';
    }
    return 'Dosya kaydedilemedi.';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
    });
  }

  function id() { return 'k' + Math.random().toString(36).slice(2, 10); }

  return { norm: norm, crc32: crc32, metneCevir: metneCevir, baytaCevir: baytaCevir,
           metinSkoru: metinSkoru, indir: indir, esc: esc, id: id };
})();
