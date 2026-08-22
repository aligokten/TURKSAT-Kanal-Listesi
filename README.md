# Türksat Kanal Sıralama Paneli

Yeni Türksat uydu sistemine geçtikten sonra karışan kanal sırasını bilgisayarda
düzenleyip, USB bellek üzerinden televizyona geri yazmak için hazırlanmış bir panel.

Tamamen tarayıcıda çalışır: kurulum, sunucu, internet ve hesap gerektirmez.
Kanal listeniz bilgisayarınızdan hiçbir yere gönderilmez.

![Panel](docs/panel.png)

## Paneli açmak

* **Bilgisayarda (önerilen):** depoyu indirin, `index.html` dosyasına çift tıklayın.
  Tek dosyalık sürüm de var: `dagitim/panel.html` — tek başına kopyalanıp açılabilir.
* **Tarayıcıda hızlı bakış:** depo herkese açık olduğu için tek dosyalık sürüm
  doğrudan görüntülenebilir —
  <https://raw.githack.com/aligokten/TURKSAT-Kanal-Listesi/main/dagitim/panel.html>

TV formatındaki çıktıyı (`.bin`, `.scm`, `.TLL`, `.zip`) indirmek için paneli
bilgisayarınızda açmanız gerekir; paylaşılan sayfa sürümlerinde yalnızca CSV ve
proje yedeği kaydedilebilir.

## Hızlı kullanım

1. Paneli yukarıdaki yollardan biriyle açın (Chrome veya Edge önerilir).
2. **1 · Televizyonunuz** — cihaz türü, marka ve model kodunu girin.
   Panel modelin hangi kanal listesi formatını kullandığını bulur ve o markaya özel
   USB adımlarını gösterir.
3. **2 · Kanal listesini yükle** — TV'nizden USB'ye aldığınız kanal listesi dosyasını
   sürükleyip bırakın. (Dosyanız yoksa "Türksat şablonunu yükle" ile boş bir
   sıralama üzerinde de çalışabilirsiniz.)
4. **3 · Kanal sırası** — sürükleyip bırakarak, çoklu seçip topluca taşıyarak veya
   **Türksat sırası uygula** düğmesiyle listeyi dizin. Kanal adlarını satır üzerinde
   tıklayıp düzenleyebilirsiniz.
5. **4 · Dışa aktar** — **TV formatında indir** deyin, dosyayı USB'ye orijinal adıyla
   kopyalayın ve TV menüsünden "USB'den TV'ye" aktarımı yapın.

> **Önce yedek alın.** TV'den aldığınız orijinal dosyanın bir kopyasını saklayın.
> Beklenmedik bir durumda o dosyayı geri yükleyerek eski listeye dönersiniz.

## Neden TV'nin kendi dosyası isteniyor?

Kanal listesi dosyaları yalnızca kanal adlarını değil; frekans, sembol oranı,
servis kimliği, şifreleme bilgisi ve modele özgü onlarca alanı da taşır. Bu veriler
her cihazın kendi taramasından gelir ve dışarıdan üretilemez.

Bu yüzden panel **sıfırdan dosya uydurmaz**. TV'nizin ürettiği dosyayı alır,
içindeki kayıt tablosunu çözer ve **yalnızca sıralamayı (ve istenirse kanal adlarını)**
yeniden yazar. Diğer bütün baytlar olduğu gibi korunur — dosya boyutu bile değişmez.
Bu, listenin TV tarafından kabul edilme ihtimalini en yükseğe çıkaran yöntemdir.

XML tabanlı formatlarda (LG webOS `.TLL`, Philips ChannelMap, Sony `sdb.xml`)
düğümler yeniden sıralanır ve numara alanları 1'den başlayarak yeniden yazılır.

## Desteklenen markalar

Panelde Türkiye'de satılan **52 marka** kayıtlıdır; her marka için model serileri
ve o serinin kullandığı dosya formatı tanımlıdır. Model kodunu yazdığınızda
(ör. `UE55TU8500`, `55NANO796NE`, `TX-55JZ1500`, `43R6540MB130`) doğru seri
otomatik bulunur; bulunamazsa listeden elle seçebilirsiniz.

| Grup | Markalar | Format |
|---|---|---|
| Samsung | Samsung | `.scm` (C–J serileri) / Clone arşivi (K serisi ve sonrası) |
| LG | LG | webOS `.TLL` (XML) / NetCast `.TLL` (ikili) |
| Sony | Sony | `sdb.xml` / `chmgt.db` |
| Philips | Philips | ChannelMap_45 / _100 / _105 |
| Panasonic | Panasonic | `svl.bin` |
| Vestel platformu | Vestel, Regal, Seg, Finlux, Techwood, Telefunken, Toshiba, Hitachi, JVC, Profilo, Sunny, Axen, Premier, Skytech, Woon, Dijitsu, Onvo, Next, Navitech, Piranha, Yumatu, Awox, Thomson, Sharp, Kombassan, Altron | `channel_list.bin` |
| Arçelik platformu | Arçelik, Beko, Grundig, Altus | `channel_list` |
| Hisense | Hisense | `.dat` (VIDAA) |
| TCL | TCL | `DtvData` / `cloneCRC` |
| Android/Google TV | Xiaomi, Nokia, realme, Redmi, Metz, Loewe, Continental, Kivi, Setair | CSV rehberi |
| Uydu alıcıları | Next/NextStar, Redline, Kaon, Botech, Goldmaster | `usersetting.bin` / `channel.dat` |
| Enigma2 alıcılar | Vu+, Zgemma, Octagon (OpenATV/OpenPLi/VTi) | `userbouquet` |

Her formatın durumu panelde açıkça yazar:

* **dosya üretilebilir** — çıktı sıfırdan oluşturulabilir (XML formatları, Enigma2, CSV/M3U).
* **TV'nin kendi dosyası gerekir** — önce TV'den USB'ye aktarım yapmanız gerekir.
* **USB aktarımı yok** — cihaz kanal listesi vermiyor; panel yazdırılabilir bir
  CSV sıralama rehberi üretir, sırayı TV menüsünden elle uygularsınız.

## İkili dosya profili (ileri düzey)

İkili formatlarda panel dosyayı analiz ederek kayıt boyutunu, başlık uzunluğunu,
kanal adı alanının adresini/kodlamasını ve varsa kanal numarası alanını otomatik
bulur; güven oranını da gösterir.

Kanal adları listede bozuk görünüyorsa sağdaki **İkili dosya profili** bölümünden
değerleri elle düzeltip **Yeniden oku** diyebilirsiniz. Analiz birden çok aday
bulduysa hepsi tek tıkla denenebilir. Sıralama yöntemi de seçilebilir:

* **Kayıtları fiziksel olarak taşı** — kayıt bloklarının yerini değiştirir (varsayılan).
* **Sadece numara alanını yaz** — kayıtlar yerinde kalır, numara alanı güncellenir.
* **İkisini birden** — bazı modeller her ikisini de bekler.

Sonunda CRC-32 sağlaması tutan formatlar için sağlama yeniden hesaplanabilir.

## Dışa aktarma seçenekleri

| Düğme | Çıktı |
|---|---|
| TV formatında indir | Cihazınızın kendi formatı (gerekiyorsa arşiv yeniden paketlenir) |
| CSV | Excel/LibreOffice tablosu, aynı zamanda elle uygulama rehberi |
| M3U | IPTV ve medya oynatıcılar için çalma listesi |
| Proje yedeği | Panelin kendi JSON dosyası — sonra kaldığınız yerden devam edersiniz |
| Enigma2 | Linux uydu alıcıları için `userbouquet` dosyası |

## Proje yapısı

```
index.html            panel arayüzü
assets/app.css        stiller
src/core/util.js      metin/bayt yardımcıları, CRC-32
src/core/zip.js       bağımlılıksız ZIP okuma/yazma
src/core/binary.js    ikili kayıt tablosu analizi, okuma, yeniden sıralama
src/core/xml.js       genel XML kanal listesi motoru (LG/Sony/Philips)
src/core/text.js      CSV / M3U / JSON / Enigma2 ve Türksat şablon eşleştirme
src/data/formats.js   format aileleri ve USB adımları
src/data/brands.js    markalar, model serileri, format eşlemesi
src/data/turksat.js   Türksat sıralama şablonu ve kanal grupları
src/ui/app.js         arayüz denetleyicisi
test/uctan-uca.js     uçtan uca regresyon testi
araclar/tek-dosya.js  CSS ve JS'i tek HTML dosyasında birleştiren derleyici
dagitim/panel.html    üretilen tek dosyalık sürüm
```

Kaynak dosyalarda değişiklik yaptıktan sonra tek dosyalık sürümü tazelemek için:

```bash
node araclar/tek-dosya.js
```

## Test

```bash
npm i -D playwright && npx playwright install chromium
node test/uctan-uca.js
```

Test; sentetik bir ikili kayıt tablosu, base64 adlı bir XML listesi ve bir ZIP
arşivi üretir, paneli tarayıcıda açıp sıralamayı değiştirir ve çıktı dosyalarının
doğru sırayla, bozulmadan ve aynı boyutta yazıldığını doğrular.

## Sınırlar ve dürüst notlar

* Kanal listesi formatları üreticiye ve yazılım sürümüne göre değişir; panel
  formatın **tamamını** çözmeye çalışmaz, yalnızca sıralamayı değiştirir. Bu yüzden
  çoğu modelde çalışır, ama her modelde çalışacağının garantisi yoktur.
* Bazı modeller kanal listesini imzalar veya kendi CRC'siyle doğrular. Böyle bir
  modelde TV dosyayı reddederse, yedeğinizi geri yükleyip sıralamayı CSV rehberiyle
  elle uygulayabilirsiniz.
* `src/data/turksat.js` içindeki liste teknik veri değil, **sıralama şablonudur**.
  Kendi tercihinize göre serbestçe düzenleyebilirsiniz; panel kanal adlarını
  Türkçe karakter ve HD/SD ekleri fark etmeksizin eşleştirir.
* Model listeleri seri düzeyindedir. Her tekil model kodu tek tek yazılı değildir;
  model kodundaki seri kalıbı tanınır, tanınmazsa seriyi elle seçersiniz.
