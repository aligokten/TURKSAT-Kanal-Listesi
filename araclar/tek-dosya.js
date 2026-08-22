/* index.html + CSS + JS dosyalarını tek bir HTML dosyasında birleştirir.
 *
 *   node araclar/tek-dosya.js
 *
 * Üretilenler:
 *   dagitim/panel.html          tek dosyalık tam sürüm (çift tıklayıp açılır)
 *   dagitim/panel-govde.html    Artifact olarak yayımlamak için gövde sürümü
 */
const fs = require('fs');
const path = require('path');

const KOK = path.join(__dirname, '..');
const oku = p => fs.readFileSync(path.join(KOK, p), 'utf8');

const html = oku('index.html');

const baslik = html.match(/<title>([^<]*)<\/title>/)[1];
const favicon = html.split('\n').find(l => l.includes('rel="icon"')).trim();

const css = html.match(/<link rel="stylesheet" href="([^"]+)">/)[1];
const betikler = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);

const govde = html
  .slice(html.indexOf('<body>') + 6, html.indexOf('</body>'))
  .replace(/<script src="[^"]+"><\/script>\s*/g, '')
  .trim();

const stil = '<style>\n' + oku(css) + '\n</style>';
const kod = '<script>\n' +
  betikler.map(b => '/* ---- ' + b + ' ---- */\n' + oku(b)).join('\n') +
  '\n</script>';

fs.mkdirSync(path.join(KOK, 'dagitim'), { recursive: true });

/* Artifact gövdesi: <!doctype>/<html>/<head>/<body> yazılmaz, başlık en üstte durur. */
fs.writeFileSync(path.join(KOK, 'dagitim/panel-govde.html'),
  `<title>${baslik}</title>\n${stil}\n\n${govde}\n\n${kod}\n`);

/* Tam sürüm: doğrudan açılabilen bağımsız dosya. */
fs.writeFileSync(path.join(KOK, 'dagitim/panel.html'),
  `<!DOCTYPE html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n` +
  `<meta name="viewport" content="width=device-width, initial-scale=1">\n` +
  `<title>${baslik}</title>\n${favicon}\n${stil}\n</head>\n<body>\n${govde}\n${kod}\n</body>\n</html>\n`);

for (const d of ['dagitim/panel.html', 'dagitim/panel-govde.html']) {
  console.log(d, (fs.statSync(path.join(KOK, d)).size / 1024).toFixed(1) + ' KB');
}
