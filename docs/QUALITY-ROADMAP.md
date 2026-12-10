# İstanbul: Yedi Lanet — Görsel ve Oynanış Yol Haritası

Amaç: tarayıcıda oynanabilen, izometrik 2.5D bir İstanbul aksiyon RPG'sini kısa ve ölçülebilir bir sırayla kaliteli hale getirmek. Önce tek bir bölgeyi baştan sona iyi yapmak; sonra aynı standardı içerik geneline yaymak.

## Öncelik sırası

### 1. Ana oyun akışını sağlamlaştır — şimdi

- Oyun açıldığında izometrik 3D sahneyi kullan; motor/asset yüklenemezse Canvas 2D görünümü çalışır durumda bırak.
- Karakter oluşturma/giriş, hareket, hedef seçimi, saldırı, yetenek, görev ve kayıt akışlarının aynı karakter durumunu göstermesini sağla.
- Boş ekran, görünmeyen karakter, takılı kalan hareket ve bağlantı koptuğunda belirsiz durum bırakma.
- Bitti ölçütü: yeni ve kayıtlı oyuncu Fatih'e ulaşır; karakterini görür, hareket eder, çatışmaya girer ve yenileyerek geri geldiğinde kaydını bulur.

### 2. Fatih'i tek, tutarlı bir oynanabilir dikey kesit yap

- Oyuncuyu anlaşılır bir başlangıç noktasına, yakınında etkileşimli kişiler/nesneler ve ilk göreve yerleştir.
- Keşif → çatışma → ödül/ganimet → ekipman/ilerleme döngüsünü tamamla; görev ve savaş geri bildirimlerini görünür kıl.
- Çarpışma, erişilebilir alanlar, düşman menzili ve hedef seçimini aynı harita kurallarına bağla.
- Bitti ölçütü: oyuncu yardım almadan ilk görevi tamamlayıp karakterinde anlamlı bir gelişme görür.

### 3. Görsel kaliteyi sanat yönetimi altında yükselt

- İstanbul'un tarihî dokusuna dayalı tek bir renk, ışık, malzeme ve siluet dili belirle.
- Görsel hedefi sade tut: temiz siluet, az ve anlamlı vurgu, sakin yüzeyler; gereksiz süsleme ve yoğun doku kullanma.
- Blok biçimli geçici karakterleri; sınıfa göre ayırt edilen, animasyonlu ve özgün/lisansı açık modellerle değiştir.
- Sokak, cephe, çatı, dükkân, Yerebatan ve düşmanlar için aynı kalite çıtasını ve tekrar kullanılabilir varlık setini kur.
- Kamera, ölçek, okunabilirlik, gölge ve gündüz/gece-hava durumunu birlikte ayarla; kalite ayarları görsel dili bozmamalı.
- Bitti ölçütü: ekran görüntüsünde oyuncu, hedef, etkileşim noktası ve yön duygusu ilk bakışta seçilir; geçici küp/placeholder kalmaz.

### 4. Kontrol ve arayüzü oyunun ritmine uydur

- Klavye/fare ve dokunmatik kontrolleri eşdeğer, duyarlı ve çakışmasız hale getir.
- HUD, görev, envanter, ekipman, beceri ve pazar panellerini tek bir okunaklı görsel sistemde birleştir.
- Hasar, hedef, ganimet, seviye atlama, bekleme süresi ve hata durumları için kısa, net geri bildirim ver.
- Bitti ölçütü: telefon, tablet ve masaüstünde ana eylemler kolay bulunur; küçük ekranda panel ve oyun alanı birbirini kapatmaz.

### 5. Kare zamanı bütçesini cihazda doğrula

- Sürekli render, sahne mesh/draw-call sayısı, gölge, ışık, animasyon ve ağ yenilemelerini ayrı ayrı ölç.
- Görüş alanı dışında kalanları çizme; tekrarlanan çevre varlıklarında instance/LOD kullan; kalite kademelerini ölçüme göre ayarla.
- FPS sayacını yanında kare zamanı ve etkin kaliteyi gösterecek şekilde kullan; otomatik kalite iniş/çıkışını kararlı hale getir.
- Bitti ölçütü: hedef cihazlarda yoğun sahnede kare zamanının p95'i 16,7 ms veya altında ve uzun süreli oyun sırasında belirgin takılma yok. SwiftShader sonucu gerçek cihaz performansı sayılmaz.

### 6. Çok oyunculu dünya ve yayın güvenilirliği

- Sunucu otoritesi, eşzamanlı hareket/savaş, yeniden bağlanma, kayıt tutarlılığı ve kötüye kullanım sınırlarını netleştir.
- Prototip depolama ile canlı kullanım gereksinimini ayır; yedekleme ve sürüm geçişini tanımla.
- Bitti ölçütü: yenileme/bağlantı kesilmesi ilerlemeyi kaybettirmez; birden fazla oyuncu aynı dünyada tutarlı sonuç görür.

## İlk bölüm — Fatih açılış görevi\n\n- Oyuncu handa Han Bekçisiyle tanışır; sıçanları temizleyip işaretin izini sürer.\n- Görev kartı artık kısa diyalog, yapılacak iş, ilerleme ve ödülü tek yerde gösterir.\n- Açılışta yalnızca görev, üretim, çanta ve karakter panelleri görünür; pazar/sohbet görev ilerleyince, zindan 3. seviyede açılır.\n- Bu, tam oyunun tamamlandığı anlamına gelmez; önce ilk Fatih döngüsünü oynanabilir hale getiren dikey kesittir.\n\n## Hızlı teslim stratejisi

Önce 1. madde, sonra 2. maddenin Fatih dilimi; aynı dilim üzerinde sanat ve cihaz performansı birlikte tamamlanır. Yeni şehirleri, geniş sosyal özellikleri veya içerik miktarını artırmak bu dilimin kalite eşiği geçilene kadar öncelik almaz. Her madde tamamlandığında değişiklik ve kalan engel bu dosyada güncellenir.

## Başlangıç durumu

- 3D izometrik motor ve Canvas 2D yedeği mevcut.
- Üretilen sınıf modelleri görünürlük için normal verisiyle üretilebiliyor; sahne varlıkları hâlâ prototip/blok biçim düzeyinde.
- WebGL yazılım emülasyonu cihaz performansını temsil etmez; 60 FPS hedefi gerçek Samsung S23 Ultra ve Tab S9 FE+ üzerinde ölçülmelidir.
- Tamamlandı: 3D izometrik sahne artık tüm tarayıcı oturumlarında varsayılan başlıyor; motor yükleme hatasında 2D yedek görünüm açık kalıyor.
- Tamamlandı: 3D görünüm veya sekme etkin değilken Babylon çizim döngüsü duruyor; tekrar görünür olduğunda başlıyor. Bu gereksiz arka plan CPU/GPU yükünü azaltır.
- Tamamlandı: HUD, aktif veya sıradaki görev için tek satırlık bir hedef gösteriyor; ilerleme ve ödül alma adımı otomatik güncelleniyor.
