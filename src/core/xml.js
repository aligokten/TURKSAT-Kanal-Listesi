/* Genel XML kanal listesi motoru.
 *
 * LG (.TLL), Sony (sdb.xml) ve Philips (ChannelMap) dosyaları farklı etiket
 * adları kullansa da yapıları aynıdır: tekrar eden bir "kanal" düğümü, içinde
 * isim ve sıra numarası alanları. Bu motor tekrar eden düğümü ve alanları
 * sezgisel olarak bulur, sırayı ve numarayı yeniden yazar.
 */
var TK = window.TK = window.TK || {};

TK.xml = (function () {
  /* Alan adları üreticiden üreticiye değişir: chName, chNameBase64, ChannelName,
   * Name, PresetNumber, prNum, major... Bu yüzden içerik eşleşmesi kullanılır. */
  var AD_IPUCU  = /(name|isim|label|title|kanaladi)/i;
  var NUM_IPUCU = /(major|number|num|preset|lcn|index|order|position)/i;

  function base64Mi(s) {
    return typeof s === 'string' && s.length > 3 && s.length % 4 === 0 &&
           /^[A-Za-z0-9+/]+={0,2}$/.test(s);
  }
  function b64Coz(s) {
    try {
      var bin = atob(s), by = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i);
      var t = TK.util.metneCevir(by, 'utf-8');
      return /[A-Za-z0-9]/.test(t) ? t : null;
    } catch (e) { return null; }
  }
  function b64Yap(s) {
    var by = new TextEncoder().encode(s), bin = '';
    for (var i = 0; i < by.length; i++) bin += String.fromCharCode(by[i]);
    return btoa(bin);
  }

  /* Belgedeki en olası "kanal kaydı" etiketini bulur.
   * Aday etiketler puana göre sıralanır; isim alanı barındıran ilk aday seçilir. */
  function kanalDugumleri(doc) {
    var sayac = {};
    var hepsi = doc.getElementsByTagName('*');
    for (var i = 0; i < hepsi.length; i++) sayac[hepsi[i].tagName] = (sayac[hepsi[i].tagName] || 0) + 1;

    var adaylar = Object.keys(sayac).filter(function (t) { return sayac[t] >= 3; })
      .map(function (tag) {
        var puan = sayac[tag];
        if (/channel|service|program|kanal|preset/i.test(tag)) puan *= 3;
        return { tag: tag, puan: puan, adet: sayac[tag] };
      })
      .sort(function (a, b) { return b.puan - a.puan; });

    for (var j = 0; j < adaylar.length; j++) {
      var dugumler = Array.prototype.slice.call(doc.getElementsByTagName(adaylar[j].tag));
      if (alanBul(dugumler[0], AD_IPUCU)) return { tag: adaylar[j].tag, dugumler: dugumler };
    }
    return null;
  }

  /* Bir düğümde ipucuna uyan alanı (öznitelik veya alt eleman) bulur. */
  function alanBul(dugum, ipucu) {
    if (!dugum) return null;
    for (var i = 0; i < dugum.attributes.length; i++) {
      if (ipucu.test(dugum.attributes[i].name)) {
        return { tur: 'oznitelik', ad: dugum.attributes[i].name };
      }
    }
    var cocuk = dugum.children;
    for (var j = 0; j < cocuk.length; j++) {
      if (ipucu.test(cocuk[j].tagName)) return { tur: 'eleman', ad: cocuk[j].tagName };
      for (var k = 0; k < cocuk[j].attributes.length; k++) {
        if (ipucu.test(cocuk[j].attributes[k].name)) {
          return { tur: 'ic-oznitelik', yol: cocuk[j].tagName, ad: cocuk[j].attributes[k].name };
        }
      }
    }
    return null;
  }

  function alanOku(dugum, alan) {
    if (!alan) return null;
    if (alan.tur === 'oznitelik') return dugum.getAttribute(alan.ad);
    if (alan.tur === 'eleman') {
      var e = dugum.getElementsByTagName(alan.ad)[0];
      return e ? e.textContent : null;
    }
    var p = dugum.getElementsByTagName(alan.yol)[0];
    return p ? p.getAttribute(alan.ad) : null;
  }

  function alanYaz(dugum, alan, deger) {
    if (!alan) return;
    if (alan.tur === 'oznitelik') dugum.setAttribute(alan.ad, deger);
    else if (alan.tur === 'eleman') {
      var e = dugum.getElementsByTagName(alan.ad)[0];
      if (e) e.textContent = deger;
    } else {
      var p = dugum.getElementsByTagName(alan.yol)[0];
      if (p) p.setAttribute(alan.ad, deger);
    }
  }

  function coz(metin) {
    var doc = new DOMParser().parseFromString(metin, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('XML çözümlenemedi');
    var k = kanalDugumleri(doc);
    if (!k || !k.dugumler.length) throw new Error('XML içinde kanal düğümü bulunamadı');
    var ornek = k.dugumler[0];
    var adAlani = alanBul(ornek, AD_IPUCU);
    var numAlani = alanBul(ornek, NUM_IPUCU);
    if (!adAlani) throw new Error('Kanal adı alanı bulunamadı');
    var b64 = base64Mi(alanOku(ornek, adAlani) || '') && !!b64Coz(alanOku(ornek, adAlani));
    var kanallar = k.dugumler.map(function (d, i) {
      var ham = alanOku(d, adAlani) || '';
      var ad = b64 ? (b64Coz(ham) || ham) : ham;
      var num = numAlani ? parseInt(alanOku(d, numAlani), 10) : i + 1;
      return { id: TK.util.id(), ad: ad, num: isNaN(num) ? i + 1 : num, kaynakIndeks: i, tur: 'tv' };
    });
    return { doc: doc, dugumler: k.dugumler, etiket: k.tag, adAlani: adAlani,
             numAlani: numAlani, base64: b64, kanallar: kanallar };
  }

  /* yeniSira: kaynak indekslerin yeni sırası -> XML metni */
  function yenidenYaz(cozum, yeniSira, secenek) {
    secenek = secenek || {};
    var baslangic = secenek.baslangic || 1;
    var adlar = secenek.adlar || null;
    var dugumler = cozum.dugumler;
    var ebeveyn = dugumler[0].parentNode;
    /* Sıra: düğümleri yeni sıraya göre ebeveyne yeniden ekle. */
    yeniSira.forEach(function (eski, yeni) {
      var d = dugumler[eski];
      ebeveyn.appendChild(d);
      if (cozum.numAlani) alanYaz(d, cozum.numAlani, String(baslangic + yeni));
      if (adlar && adlar[yeni] != null) {
        alanYaz(d, cozum.adAlani, cozum.base64 ? b64Yap(adlar[yeni]) : adlar[yeni]);
      }
    });
    return new XMLSerializer().serializeToString(cozum.doc);
  }

  return { coz: coz, yenidenYaz: yenidenYaz, base64Mi: base64Mi };
})();
