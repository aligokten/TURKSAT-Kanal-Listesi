/* Uçtan uca regresyon testi.
 *
 * Çalıştırma:  npx playwright install chromium  &&  node test/uctan-uca.js
 *
 * Sentetik kanal listesi dosyaları üretir (ikili tablo, base64 adlı XML, ZIP arşivi),
 * paneli tarayıcıda açar, sıralamayı değiştirir, çıktıyı doğrular.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const KOK = path.join(__dirname, '..');
const GECICI = fs.mkdtempSync(path.join(os.tmpdir(), 'kanal-test-'));
let hataSayisi = 0;

function dogrula(baslik, kosul, ayrinti) {
  console.log((kosul ? '  ✓ ' : '  ✗ ') + baslik + (ayrinti && !kosul ? ' — ' + ayrinti : ''));
  if (!kosul) hataSayisi++;
}

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
               '.png': 'image/png', '.json': 'application/json' };

function sunucuBaslat() {
  return new Promise(res => {
    const s = http.createServer((req, rep) => {
      const dosya = path.join(KOK, decodeURIComponent(req.url.split('?')[0]));
      if (!dosya.startsWith(KOK) || !fs.existsSync(dosya) || fs.statSync(dosya).isDirectory()) {
        rep.writeHead(404).end('yok');
        return;
      }
      rep.writeHead(200, { 'content-type': MIME[path.extname(dosya)] || 'application/octet-stream' });
      fs.createReadStream(dosya).pipe(rep);
    });
    s.listen(0, () => res({ sunucu: s, port: s.address().port }));
  });
}

function crc32(buf) {
  let t = crc32.t;
  if (!t) {
    t = crc32.t = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c;
    }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = (c >>> 8) ^ t[(c ^ buf[i]) & 255];
  return (c ^ -1) >>> 0;
}

/* Sıkıştırmasız (STORE) ZIP üretir. */
function zipYap(dosyalar) {
  const yerel = [], merkez = [];
  let off = 0;
  for (const f of dosyalar) {
    const ad = Buffer.from(f.ad), crc = crc32(f.veri);
    const h = Buffer.alloc(30 + ad.length);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(f.veri.length, 18);
    h.writeUInt32LE(f.veri.length, 22); h.writeUInt16LE(ad.length, 26); ad.copy(h, 30);
    yerel.push(h, f.veri);
    const cd = Buffer.alloc(46 + ad.length);
    cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6);
    cd.writeUInt32LE(crc, 16); cd.writeUInt32LE(f.veri.length, 20);
    cd.writeUInt32LE(f.veri.length, 24); cd.writeUInt16LE(ad.length, 28);
    cd.writeUInt32LE(off, 42); ad.copy(cd, 46);
    merkez.push(cd);
    off += h.length + f.veri.length;
  }
  const cdBuf = Buffer.concat(merkez), son = Buffer.alloc(22);
  son.writeUInt32LE(0x06054b50, 0); son.writeUInt16LE(dosyalar.length, 8);
  son.writeUInt16LE(dosyalar.length, 10); son.writeUInt32LE(cdBuf.length, 12);
  son.writeUInt32LE(off, 16);
  return Buffer.concat([...yerel, cdBuf, son]);
}

const ADLAR = ['Show TV', 'TRT 1', 'A Haber', 'Kanal D', 'TV8', 'Star TV', 'NTV', 'TRT Spor'];

function ikiliDosya() {
  const buf = Buffer.alloc(16 + 96 * ADLAR.length, 0);
  buf.write('CHNL', 0);                       /* imza: analiz bunu atlamalı */
  ADLAR.forEach((a, i) => {
    const off = 16 + i * 96;
    buf.writeUInt16LE(i + 1, off + 4);
    buf.write(a, off + 12, 'utf8');
  });
  const p = path.join(GECICI, 'channel_list.bin');
  fs.writeFileSync(p, buf);
  return p;
}

function xmlDosya() {
  const govde = ADLAR.map((a, i) =>
    `<CHANNEL><chNumber>${i + 1}</chNumber>` +
    `<chNameBase64>${Buffer.from(a).toString('base64')}</chNameBase64></CHANNEL>`).join('');
  const p = path.join(GECICI, 'GlobalClone00001.TLL');
  fs.writeFileSync(p, `<?xml version="1.0" encoding="UTF-8"?>\n<TLLDATA><CHANNEL_LIST>${govde}</CHANNEL_LIST></TLLDATA>`);
  return p;
}

function zipDosya() {
  /* Samsung .scm benzeri: 8 bayt başlık + 128 baytlık kayıt, ad UTF-16LE @ 0x20 */
  const kayit = Buffer.alloc(8 + 128 * ADLAR.length, 0);
  ADLAR.forEach((a, i) => {
    const off = 8 + i * 128;
    kayit.writeUInt16LE(i + 1, off + 2);
    kayit.write(a, off + 0x20, 'utf16le');
  });
  const p = path.join(GECICI, 'Channel_list.scm');
  fs.writeFileSync(p, zipYap([
    { ad: 'CloneInfo', veri: Buffer.from('samsung-clone-test') },
    { ad: 'map-SateD', veri: kayit },
    { ad: 'map-AirD', veri: Buffer.alloc(64, 0) }
  ]));
  return p;
}

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); }
  catch (e) { console.error('playwright kurulu değil: npm i -D playwright'); process.exit(2); }

  const { sunucu, port } = await sunucuBaslat();
  const secenek = {};
  if (process.env.CHROME_YOLU) secenek.executablePath = process.env.CHROME_YOLU;
  const tarayici = await chromium.launch(secenek);
  const sayfa = await tarayici.newPage();
  const jsHatalari = [];
  sayfa.on('pageerror', e => jsHatalari.push(e.message));
  sayfa.on('console', m => { if (m.type() === 'error') jsHatalari.push(m.text()); });

  const adlariAl = () => sayfa.locator('#liste li .ad').allInnerTexts();
  const yukle = async (marka, model, dosya) => {
    await sayfa.goto(`http://localhost:${port}/index.html`);
    await sayfa.selectOption('#marka', marka);
    await sayfa.fill('#model', model);
    await sayfa.setInputFiles('#dosya-girisi', dosya);
    await sayfa.waitForTimeout(600);
  };
  const indir = async () => {
    const [d] = await Promise.all([sayfa.waitForEvent('download'), sayfa.click('#btn-tv-formati')]);
    const hedef = path.join(GECICI, 'cikti-' + d.suggestedFilename());
    await d.saveAs(hedef);
    return hedef;
  };

  /* ---------------------------------------------------------- 1) ikili dosya */
  console.log('\nİkili kayıt tablosu (Vestel ailesi):');
  const bin = ikiliDosya();
  await yukle('Regal', '43R6540MB130', bin);
  dogrula('kanal adları okundu', (await adlariAl()).join() === ADLAR.join());
  await sayfa.click('#btn-sablon');
  await sayfa.waitForTimeout(200);
  const binSira = await adlariAl();
  const binCikti = fs.readFileSync(await indir());
  const binDosyaSira = ADLAR.map((_, i) =>
    binCikti.toString('utf8', 16 + i * 96 + 12, 16 + i * 96 + 60).replace(/\0[\s\S]*$/, ''));
  dogrula('dosya boyutu değişmedi', binCikti.length === fs.statSync(bin).size);
  dogrula('dosya başlığı korundu', binCikti.toString('utf8', 0, 4) === 'CHNL');
  dogrula('yeni sıra dosyaya yazıldı', binDosyaSira.join() === binSira.join(),
          binDosyaSira.join(' | '));

  /* ------------------------------------------------------------- 2) XML (LG) */
  console.log('\nXML kanal listesi (LG webOS .TLL):');
  await yukle('LG', 'OLED55C2', xmlDosya());
  dogrula('base64 kanal adları çözüldü', (await adlariAl()).join() === ADLAR.join());
  await sayfa.click('#btn-sablon');
  await sayfa.waitForTimeout(200);
  const xmlSira = await adlariAl();
  const xmlCikti = fs.readFileSync(await indir(), 'utf8');
  const xmlAdlar = [...xmlCikti.matchAll(/<chNameBase64>([^<]*)<\/chNameBase64>/g)]
    .map(m => Buffer.from(m[1], 'base64').toString('utf8'));
  const xmlNum = [...xmlCikti.matchAll(/<chNumber>(\d+)<\/chNumber>/g)].map(m => +m[1]);
  dogrula('düğümler yeniden sıralandı', xmlAdlar.join() === xmlSira.join(), xmlAdlar.join(' | '));
  dogrula('numaralar 1..n olarak yazıldı', xmlNum.join() === xmlNum.map((_, i) => i + 1).join());

  /* --------------------------------------------------- 3) ZIP arşivi (Samsung) */
  console.log('\nZIP arşivi (Samsung .scm):');
  await yukle('Samsung', 'UE48H6200', zipDosya());
  dogrula('arşiv içindeki kayıt tablosu bulundu', (await adlariAl()).join() === ADLAR.join());
  await sayfa.click('#btn-sablon');
  await sayfa.waitForTimeout(200);
  const zipSira = await adlariAl();
  const zipCiktiYolu = await indir();
  const { execSync } = require('child_process');
  const acilan = path.join(GECICI, 'acilan');
  fs.rmSync(acilan, { recursive: true, force: true });
  fs.mkdirSync(acilan);
  execSync(`unzip -o -q "${zipCiktiYolu}" -d "${acilan}"`);
  const yeniKayit = fs.readFileSync(path.join(acilan, 'map-SateD'));
  const zipDosyaSira = ADLAR.map((_, i) =>
    yeniKayit.toString('utf16le', 8 + i * 128 + 0x20, 8 + i * 128 + 0x20 + 40).replace(/\0[\s\S]*$/, ''));
  dogrula('kayıtlar yeni sıraya dizildi', zipDosyaSira.join() === zipSira.join(), zipDosyaSira.join(' | '));
  dogrula('diğer arşiv girdileri korundu',
    fs.readFileSync(path.join(acilan, 'CloneInfo'), 'utf8') === 'samsung-clone-test' &&
    fs.existsSync(path.join(acilan, 'map-AirD')));

  /* ---------------------------------------------------- 4) sıralama işlemleri */
  console.log('\nSıralama işlemleri:');
  await sayfa.goto(`http://localhost:${port}/index.html`);
  await sayfa.click('#btn-sablonla-basla');
  await sayfa.waitForTimeout(300);
  const basta = await adlariAl();
  await sayfa.locator('#liste li').nth(2).locator('.sec').check();
  await sayfa.locator('#liste li').nth(4).locator('.sec').check();
  await sayfa.click('#btn-en-uste');
  await sayfa.waitForTimeout(200);
  const tasinmis = await adlariAl();
  dogrula('seçili kanallar en üste taşındı',
          tasinmis[0] === basta[2] && tasinmis[1] === basta[4]);
  await sayfa.click('#btn-geri');
  await sayfa.waitForTimeout(200);
  dogrula('geri alma çalışıyor', (await adlariAl()).join() === basta.join());
  await sayfa.locator('#liste li').nth(0).dragTo(sayfa.locator('#liste li').nth(5));
  await sayfa.waitForTimeout(200);
  dogrula('sürükle-bırak taşıma çalışıyor', (await adlariAl())[4] === basta[0]);

  dogrula('tarayıcıda JS hatası yok', jsHatalari.length === 0, jsHatalari.join('; '));

  await tarayici.close();
  sunucu.close();
  fs.rmSync(GECICI, { recursive: true, force: true });
  console.log(hataSayisi ? `\n${hataSayisi} test başarısız.` : '\nTüm testler geçti.');
  process.exit(hataSayisi ? 1 : 0);
})();
