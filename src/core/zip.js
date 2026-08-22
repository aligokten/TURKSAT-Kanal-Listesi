/* Bağımlılıksız ZIP okuma/yazma (STORE + DEFLATE).
 * Sıkıştırma için tarayıcının CompressionStream('deflate-raw') API'si kullanılır. */
var TK = window.TK = window.TK || {};

TK.zip = (function () {
  function u16(d, o) { return d.getUint16(o, true); }
  function u32(d, o) { return d.getUint32(o, true); }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') throw new Error('Tarayıcı deflate açmayı desteklemiyor');
    var ds = new DecompressionStream('deflate-raw');
    var buf = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function deflateRaw(bytes) {
    if (typeof CompressionStream === 'undefined') return null;
    var cs = new CompressionStream('deflate-raw');
    var buf = await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer();
    return new Uint8Array(buf);
  }

  /* -> [{ad, veri:Uint8Array}] */
  async function oku(arrayBuffer) {
    var u8 = new Uint8Array(arrayBuffer), d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var eocd = -1;
    for (var i = u8.length - 22; i >= 0 && i >= u8.length - 65558; i--) {
      if (u32(d, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('ZIP arşivi değil (EOCD bulunamadı)');
    var adet = u16(d, eocd + 10), off = u32(d, eocd + 16), dosyalar = [];
    for (var n = 0; n < adet; n++) {
      if (u32(d, off) !== 0x02014b50) throw new Error('ZIP merkezi dizini bozuk');
      var yontem = u16(d, off + 10), boyutC = u32(d, off + 20), boyutU = u32(d, off + 24);
      var adLen = u16(d, off + 28), ekLen = u16(d, off + 30), yorumLen = u16(d, off + 32);
      var yerelOff = u32(d, off + 42);
      var ad = TK.util.metneCevir(u8.subarray(off + 46, off + 46 + adLen), 'utf-8');
      var lAdLen = u16(d, yerelOff + 26), lEkLen = u16(d, yerelOff + 28);
      var veriBas = yerelOff + 30 + lAdLen + lEkLen;
      var ham = u8.subarray(veriBas, veriBas + boyutC);
      dosyalar.push({ ad: ad, yontem: yontem, ham: ham, boyutU: boyutU });
      off += 46 + adLen + ekLen + yorumLen;
    }
    for (var j = 0; j < dosyalar.length; j++) {
      var f = dosyalar[j];
      f.veri = f.yontem === 0 ? f.ham.slice() : await inflateRaw(f.ham);
      delete f.ham;
    }
    return dosyalar;
  }

  /* dosyalar: [{ad, veri:Uint8Array}] -> Blob */
  async function yaz(dosyalar, sikistir) {
    var parcalar = [], merkez = [], offset = 0, enc = new TextEncoder();
    for (var i = 0; i < dosyalar.length; i++) {
      var f = dosyalar[i], adB = enc.encode(f.ad), veri = f.veri;
      var crc = TK.util.crc32(veri), yontem = 0, govde = veri;
      if (sikistir !== false) {
        var def = await deflateRaw(veri);
        if (def && def.length < veri.length) { govde = def; yontem = 8; }
      }
      var yerel = new Uint8Array(30 + adB.length);
      var dv = new DataView(yerel.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0, true);
      dv.setUint16(8, yontem, true); dv.setUint16(10, 0, true); dv.setUint16(12, 0, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, govde.length, true);
      dv.setUint32(22, veri.length, true); dv.setUint16(26, adB.length, true); dv.setUint16(28, 0, true);
      yerel.set(adB, 30);
      parcalar.push(yerel, govde);

      var c = new Uint8Array(46 + adB.length), cv = new DataView(c.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true); cv.setUint16(10, yontem, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, govde.length, true);
      cv.setUint32(24, veri.length, true); cv.setUint16(28, adB.length, true);
      cv.setUint32(42, offset, true); c.set(adB, 46);
      merkez.push(c);
      offset += yerel.length + govde.length;
    }
    var merkezBoyut = merkez.reduce(function (a, b) { return a + b.length; }, 0);
    var son = new Uint8Array(22), sv = new DataView(son.buffer);
    sv.setUint32(0, 0x06054b50, true);
    sv.setUint16(8, dosyalar.length, true); sv.setUint16(10, dosyalar.length, true);
    sv.setUint32(12, merkezBoyut, true); sv.setUint32(16, offset, true);
    return new Blob(parcalar.concat(merkez, [son]), { type: 'application/zip' });
  }

  function zipMi(u8) {
    return u8.length > 4 && u8[0] === 0x50 && u8[1] === 0x4B && (u8[2] === 3 || u8[2] === 5 || u8[2] === 7);
  }

  return { oku: oku, yaz: yaz, zipMi: zipMi, inflateRaw: inflateRaw };
})();
