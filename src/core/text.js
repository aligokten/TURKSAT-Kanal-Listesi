/* Metin tabanlı içe/dışa aktarım: CSV, M3U, JSON, Enigma2. */
var TK = window.TK = window.TK || {};

TK.text = (function () {

  /* ------------------------------------------------------------------ CSV */
  function csvSatirlari(metin) {
    var satirlar = [], alan = '', satir = [], tirnak = false;
    for (var i = 0; i < metin.length; i++) {
      var c = metin[i];
      if (tirnak) {
        if (c === '"') { if (metin[i + 1] === '"') { alan += '"'; i++; } else tirnak = false; }
        else alan += c;
      } else if (c === '"') tirnak = true;
      else if (c === ',' || c === ';' || c === '\t') { satir.push(alan); alan = ''; }
      else if (c === '\n') { satir.push(alan); satirlar.push(satir); satir = []; alan = ''; }
      else if (c !== '\r') alan += c;
    }
    if (alan.length || satir.length) { satir.push(alan); satirlar.push(satir); }
    return satirlar.filter(function (s) { return s.some(function (x) { return x.trim(); }); });
  }

  function csvOku(metin) {
    var satirlar = csvSatirlari(metin);
    if (!satirlar.length) return [];
    var basliklar = satirlar[0].map(function (h) { return TK.util.norm(h); });
    var numIdx = basliklar.findIndex(function (h) { return /^(no|numara|num|sira|kanalno)$/.test(h); });
    var adIdx  = basliklar.findIndex(function (h) { return /^(ad|isim|kanal|kanaladi|name)$/.test(h); });
    var grupIdx = basliklar.findIndex(function (h) { return /^(grup|kategori|group)$/.test(h); });
    var baslangic = 1;
    if (adIdx < 0) { adIdx = satirlar[0].length > 1 ? 1 : 0; numIdx = satirlar[0].length > 1 ? 0 : -1; baslangic = 0; }
    return satirlar.slice(baslangic).map(function (s, i) {
      return {
        id: TK.util.id(),
        num: numIdx >= 0 ? (parseInt(s[numIdx], 10) || i + 1) : i + 1,
        ad: (s[adIdx] || '').trim(),
        grup: grupIdx >= 0 ? (s[grupIdx] || '').trim() : '',
        tur: 'tv', kaynakIndeks: i
      };
    }).filter(function (k) { return k.ad; });
  }

  function csvYaz(kanallar) {
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var satirlar = [['No', 'Kanal Adı', 'Grup', 'Tür', 'Favori'].map(q).join(';')];
    kanallar.forEach(function (k, i) {
      satirlar.push([i + 1, k.ad, k.grup || '', k.tur || 'tv', k.favori ? 'E' : ''].map(q).join(';'));
    });
    return '﻿' + satirlar.join('\r\n') + '\r\n';
  }

  /* ------------------------------------------------------------------ M3U */
  function m3uOku(metin) {
    var out = [], satirlar = metin.split(/\r?\n/), ad = null, grup = '';
    satirlar.forEach(function (s) {
      if (/^#EXTINF/i.test(s)) {
        var g = s.match(/group-title="([^"]*)"/i);
        grup = g ? g[1] : '';
        ad = s.split(',').slice(1).join(',').trim();
      } else if (s.trim() && s[0] !== '#') {
        out.push({ id: TK.util.id(), ad: ad || s.trim(), grup: grup, url: s.trim(),
                   num: out.length + 1, tur: 'tv', kaynakIndeks: out.length });
        ad = null; grup = '';
      }
    });
    return out;
  }

  function m3uYaz(kanallar) {
    var s = ['#EXTM3U'];
    kanallar.forEach(function (k, i) {
      s.push('#EXTINF:-1 tvg-chno="' + (i + 1) + '" group-title="' + (k.grup || 'Genel') + '",' + k.ad);
      s.push(k.url || ('# ' + k.ad));
    });
    return s.join('\n') + '\n';
  }

  /* ----------------------------------------------------------------- JSON */
  function jsonYaz(proje) { return JSON.stringify(proje, null, 2); }

  /* -------------------------------------------------------------- Enigma2 */
  function enigma2Yaz(kanallar, ad) {
    var basi = '#NAME ' + (ad || 'Türksat Kanal Listesi') + '\n';
    var govde = kanallar.map(function (k) {
      var sid = (k.sid || 0).toString(16).toUpperCase();
      var tsid = (k.tsid || 0).toString(16).toUpperCase();
      var onid = (k.onid || 0).toString(16).toUpperCase();
      return '#SERVICE 1:0:1:' + sid + ':' + tsid + ':' + onid + ':C00000:0:0:0:\n' +
             '#DESCRIPTION ' + k.ad;
    }).join('\n');
    return basi + govde + '\n';
  }

  /* --------------------------------------------- Türksat şablonuna göre sırala */
  /* kural: 'sonaEkle' | 'basaEkle' | 'gizle' */
  function sablonaGoreSirala(kanallar, kural) {
    var sablon = TK.turksatDuzSablon();
    var harita = {};
    sablon.forEach(function (s) {
      var a = TK.util.norm(s.ad);
      if (!(a in harita)) harita[a] = s;
    });
    var eslesen = [], eslesmeyen = [];
    kanallar.forEach(function (k) {
      var s = harita[TK.util.norm(k.ad)];
      if (s) { k.grup = k.grup || s.grup; eslesen.push({ k: k, sira: s.sira }); }
      else eslesmeyen.push(k);
    });
    eslesen.sort(function (a, b) { return a.sira - b.sira; });
    var sirali = eslesen.map(function (e) { return e.k; });
    if (kural === 'basaEkle') sirali = eslesmeyen.concat(sirali);
    else if (kural !== 'gizle') sirali = sirali.concat(eslesmeyen);
    return { kanallar: sirali, eslesenAdet: eslesen.length, disarida: eslesmeyen.length };
  }

  return { csvOku: csvOku, csvYaz: csvYaz, m3uOku: m3uOku, m3uYaz: m3uYaz,
           jsonYaz: jsonYaz, enigma2Yaz: enigma2Yaz, sablonaGoreSirala: sablonaGoreSirala };
})();
