/* Kanal listesi format aileleri.
 *
 * capability:
 *   "generate"  -> dosya sıfırdan üretilebilir (metin/XML tabanlı formatlar)
 *   "template"  -> TV'nin kendi USB'ye yazdığı orijinal dosya gereklidir;
 *                  araç dosyanın içindeki sıra/numara alanlarını yeniden yazar
 *   "manual"    -> cihaz USB dışa aktarım desteklemiyor, CSV/rehber üretilir
 */
var TK = window.TK = window.TK || {};
TK.FORMATS = {
  'samsung-scm': {
    ad: 'Samsung .scm (Clone dosyası)',
    capability: 'template',
    uzanti: '.scm',
    dosyaAdi: 'Channel_list.scm',
    aciklama: 'C/D/E/F/H/J serisi. USB kökünde oluşan .scm dosyası aslında bir ZIP arşividir; ' +
      'içindeki map-SateD / map-AirD / map-CableD kayıt tabloları yeniden sıralanır.',
    usb: [
      'USB belleği FAT32 olarak biçimlendirin.',
      'TV: Menü > Yayın > Kanal Aktarımı (Channel Transfer) > TV\'den USB\'ye.',
      'Oluşan Channel_list.scm dosyasını bu panele yükleyin.',
      'Sıralamayı yapıp "Dışa Aktar" deyin, dosyayı aynı adla USB köküne geri kopyalayın.',
      'TV: Kanal Aktarımı > USB\'den TV\'ye. TV yeniden başlar.'
    ]
  },
  'samsung-clone': {
    ad: 'Samsung Clone klasörü (.zip / CloneLst)',
    capability: 'template',
    uzanti: '.zip',
    dosyaAdi: 'Clone.zip',
    aciklama: 'K/M/N/Q/R/T/A/B/C (2016 ve sonrası Tizen) modelleri. USB\'de "Clone" klasörü ' +
      'oluşur; içindeki kanal veritabanı yeniden sıralanır.',
    usb: [
      'USB belleği FAT32 olarak biçimlendirin ve TV\'ye takın.',
      'TV: Ayarlar > Genel > Sistem Yöneticisi > Kurulum Verilerini Kopyala (Clone) > USB\'ye.',
      'USB\'de oluşan Clone klasörünü klasörüyle birlikte panele yükleyin (klasör seçici).',
      'Dışa aktarılan arşivi USB\'deki aynı klasörün üzerine yazın.',
      'TV: Kurulum Verilerini Kopyala > USB\'den TV\'ye.'
    ]
  },
  'lg-tll-xml': {
    ad: 'LG webOS .TLL (XML tabanlı)',
    capability: 'generate',
    uzanti: '.TLL',
    dosyaAdi: 'GlobalClone00001.TLL',
    aciklama: 'webOS 3.0 ve sonrası. XML gövdeli TLL; kanal listesi tamamen yeniden yazılabilir.',
    usb: [
      'USB belleği FAT32 olarak biçimlendirin.',
      'TV: Tüm Ayarlar > Kanallar > Kanal Kopyalama (Channel Tuning > Copy Channels) > TV\'den USB\'ye.',
      'Oluşan GlobalClone00001.TLL dosyasını panele yükleyin.',
      'Dışa aktarıp aynı dosya adıyla USB köküne yazın.',
      'TV: Kanal Kopyalama > USB\'den TV\'ye.'
    ]
  },
  'lg-tll-bin': {
    ad: 'LG NetCast .TLL (ikili)',
    capability: 'template',
    uzanti: '.TLL',
    dosyaAdi: 'xxDTV_CHANNEL.TLL',
    aciklama: '2010-2014 NetCast modelleri. İkili TLL; orijinal dosya üzerinde yeniden sıralama yapılır.',
    usb: [
      'TV: Ayarlar > Kurulum > Kanal Kopyalama > TV\'den USB\'ye.',
      'Oluşan .TLL dosyasını panele yükleyin, sıralayın, dışa aktarın.',
      'Dosyayı USB köküne aynı adla geri yazıp TV\'de USB\'den TV\'ye yapın.'
    ]
  },
  'philips-chanmap': {
    ad: 'Philips ChannelMap (XML)',
    capability: 'generate',
    uzanti: '.xml',
    dosyaAdi: 'ChannelMap_100/ChannelList/DVBS/channellib/DVBSystem.xml',
    aciklama: 'ChannelMap_45 / _100 / _105 sürümleri. XML tabanlı, tam üretilebilir.',
    usb: [
      'USB belleği FAT32 biçimlendirin ve boş takın.',
      'TV: Ayarlar > Tüm Ayarlar > Kanallar > Kanal Listesi Kopyala > USB\'ye kopyala.',
      'USB\'de ChannelMap_1xx klasörü oluşur; klasörü panele yükleyin.',
      'Dışa aktarılan klasörü USB köküne geri yazın.',
      'TV: Kanal Listesi Kopyala > TV\'ye kopyala.'
    ]
  },
  'sony-sdb-xml': {
    ad: 'Sony sdb.xml',
    capability: 'generate',
    uzanti: '.xml',
    dosyaAdi: 'sdb.xml',
    aciklama: 'Sony (Android TV öncesi ve bazı Android modeller). XML tabanlı, tam üretilebilir.',
    usb: [
      'TV: Ayarlar > Kanal Ayarları > Kanal Listesi Aktarımı > USB\'ye.',
      'USB\'deki sdb.xml dosyasını panele yükleyin.',
      'Dışa aktarıp aynı yola geri yazın ve TV\'de içe aktarın.'
    ]
  },
  'sony-chmgt-db': {
    ad: 'Sony chmgt.db (SQLite)',
    capability: 'template',
    uzanti: '.db',
    dosyaAdi: 'chmgt.db',
    aciklama: 'Yeni Sony Android/Google TV modelleri. SQLite tabanlı; sıra alanı güncellenir.',
    usb: [
      'TV: Ayarlar > Kanallar ve Girişler > Kanal Kurulumu > Kanal Listesi Aktarımı.',
      'chmgt.db dosyasını panele yükleyin, sıralayıp geri yazın.'
    ]
  },
  'panasonic-svl': {
    ad: 'Panasonic svl.bin',
    capability: 'template',
    uzanti: '.bin',
    dosyaAdi: 'svl.bin',
    aciklama: 'Panasonic Viera. İkili kayıt tablosu; kayıt boyutu profil ile çözülür.',
    usb: [
      'TV: Menü > Kurulum > Sistem Menüsü > Kanal Listesi Kopyalama > USB.',
      'svl.bin dosyasını panele yükleyin, sıralayın, geri yazın.'
    ]
  },
  'vestel-bin': {
    ad: 'Vestel ailesi kanal listesi (.bin / .dat)',
    capability: 'template',
    uzanti: '.bin',
    dosyaAdi: 'channel_list.bin',
    aciklama: 'Vestel platformu: Vestel, Regal, Seg, Finlux, Techwood, Telefunken, Toshiba (TR), ' +
      'Hitachi, JVC, Profilo, Sunny, Axen, Premier, Skytech, Woon, Dijitsu, Onvo, Next. ' +
      'İkili kayıt tablosu; sabit kayıt boyutu profil/otomatik analiz ile çözülür.',
    usb: [
      'USB belleği FAT32 biçimlendirin.',
      'TV: Menü > Kurulum > Kanal Listesi Yedekle / Kanal Listesini USB\'ye Aktar.',
      'Oluşan dosyayı panele yükleyin (uzantı .bin, .dat veya uzantısız olabilir).',
      'Dışa aktarılan dosyayı USB\'de aynı adla değiştirin.',
      'TV: Kanal Listesini USB\'den Yükle. TV yeniden başlar.'
    ]
  },
  'arcelik-bin': {
    ad: 'Arçelik / Beko / Grundig kanal listesi',
    capability: 'template',
    uzanti: '.bin',
    dosyaAdi: 'channel_list',
    aciklama: 'Arçelik grubu Android/Linux modelleri. İkili kayıt tablosu.',
    usb: [
      'TV: Ayarlar > Kanal > Kanal Listesi Yedekleme > USB\'ye Yedekle.',
      'Dosyayı panele yükleyin, sıralayın, USB\'ye geri yazıp TV\'den geri yükleyin.'
    ]
  },
  'hisense-dat': {
    ad: 'Hisense kanal listesi (.dat / .bin)',
    capability: 'template',
    uzanti: '.dat',
    dosyaAdi: 'channel.dat',
    aciklama: 'Hisense VIDAA modelleri. İkili kayıt tablosu, sonunda CRC bulunabilir.',
    usb: [
      'TV: Ayarlar > Kanal > Kanal Listesi İçe/Dışa Aktarma > USB\'ye Aktar.',
      'Dosyayı panele yükleyin, sıralayın, geri yazın.'
    ]
  },
  'tcl-db': {
    ad: 'TCL kanal veritabanı',
    capability: 'template',
    uzanti: '.db',
    dosyaAdi: 'DtvData / cloneCRC',
    aciklama: 'TCL Android/Google TV. Klasör hâlinde dışa aktarılır, CRC dosyası yeniden hesaplanır.',
    usb: [
      'TV: Ayarlar > Kanal > Kanal Aktarımı > USB\'ye.',
      'Oluşan klasörü panele yükleyin (klasör seçici), sıralayıp geri yazın.'
    ]
  },
  'enigma2': {
    ad: 'Enigma2 bouquet (Vu+, Zgemma, Octagon, OpenATV)',
    capability: 'generate',
    uzanti: '.tar',
    dosyaAdi: 'userbouquet.turksat.tv',
    aciklama: 'Linux uydu alıcıları. lamedb + userbouquet dosyaları tamamen üretilir.',
    usb: [
      'Dışa aktarılan dosyaları /etc/enigma2/ altına kopyalayın (FTP veya USB).',
      'Menü > Bekleme > GUI Yeniden Başlat.'
    ]
  },
  'receiver-generic': {
    ad: 'Uydu alıcısı kanal listesi (Next, NextStar, Redline, Kaon, Botech vb.)',
    capability: 'template',
    uzanti: '.bin',
    dosyaAdi: 'usersetting.bin / channel.dat',
    aciklama: 'Türkiye\'de yaygın uydu alıcıları. İkili kayıt tablosu; kayıt boyutu otomatik analiz edilir.',
    usb: [
      'Alıcı menüsü: Kurulum > Yedekleme > Kanal Listesini USB\'ye Kaydet.',
      'Dosyayı panele yükleyin, sıralayın, USB\'ye geri yazıp alıcıdan yükleyin.'
    ]
  },
  'android-csv': {
    ad: 'Android/Google TV (CSV + kurulum rehberi)',
    capability: 'manual',
    uzanti: '.csv',
    dosyaAdi: 'kanal_sirasi.csv',
    aciklama: 'Xiaomi, Nokia, realme, TCL Google TV gibi cihazlarda üretici USB kanal aktarımı ' +
      'sunmuyorsa sıralama CSV olarak alınır ve TV\'de elle uygulanır.',
    usb: [
      'CSV dosyasını yazdırın veya telefonunuzda açın.',
      'TV: Kanallar > Kanal Düzenle > Taşı ile listeyi CSV sırasına getirin.'
    ]
  },
  'csv': { ad: 'CSV (genel)', capability: 'generate', uzanti: '.csv', dosyaAdi: 'kanallar.csv',
    aciklama: 'Excel/LibreOffice ile açılabilen genel tablo.', usb: [] },
  'm3u': { ad: 'M3U çalma listesi', capability: 'generate', uzanti: '.m3u', dosyaAdi: 'kanallar.m3u',
    aciklama: 'IPTV oynatıcılar ve medya oynatıcılar için.', usb: [] },
  'json': { ad: 'JSON proje yedeği', capability: 'generate', uzanti: '.json', dosyaAdi: 'kanal-projesi.json',
    aciklama: 'Bu panelin kendi yedek formatı.', usb: [] }
};
