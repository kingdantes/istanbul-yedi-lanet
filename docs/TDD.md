# İSTANBUL: Yedi Lanet — TDD v0.1
10 Aralık 2026 | Teknik tasarım, uygulama öncesi

## Mimari kararlar
TypeScript monorepo: apps/client (Babylon.js), apps/server (Node.js/Colyseus), packages/domain (saf deterministik kurallar), packages/content (sürümlü JSON), packages/protocol (şema ve mesajlar), packages/agents (karar motoru). PostgreSQL kalıcı kayıt; GLB görsel varlıklar. Bağımlılık sürümleri kurulum sırasında doğrulanıp kilitlenir. İlk hedef tek sunucu, davetli 2–8 insan ve 100 kalıcı ajan; eşzamanlı 15–40 ajan hedefi ölçüme bağlı.

## Sunucu otoritesi
İstemci yalnızca niyet gönderir: move, cast, interact, equip, craft, trade, chat, invite. Her mesaj sessionId, sequence, type, payload taşır. Kimlik oturumdan çıkarılır; istemcinin gönderdiği aktör kimliği güvenilir değildir. Şema, oran, sahiplik, mesafe, görüş, kaynak, bekleme süresi ve bölge kuralları doğrulanır. Tekrarlanan sequence reddedilir. Sunucu hasar, ganimet ve deneyimi hesaplar. Ajanlar aynı komut işleyicisini kullanır. Yönetici komutları ayrı yetki ve denetim kaydı gerektirir.

## Gerçek zamanlı simülasyon
Başlangıç hedefi 20 Hz sabit sunucu adımı, 10 Hz durum yayını; istemci 60 FPS hedefi, interpolasyon ve yerel hareket tahmini. Sunucu düzeltmesi zorunlu. İlgi alanı bölgesel hücreler; sadece görünür/yakın aktörler yayınlanır. Çarpışma ve navigasyon sunucuda doğrulanır. Zindanlar ayrı oda örnekleri, şehir ortak oda. Yeniden bağlantı kimliği doğrulanır ve tam durum görüntüsü gönderilir. Süreler sunucu saatinden, simülasyon RNG sunucu tarafında. Bu frekanslar ölçülmemiş hedeflerdir.

## Kalıcı veri modeli
accounts(id, handle, password_hash, role); characters(id, account_id nullable, controller, class_id, level, xp, zone, position, revision); inventory(character_id, item_instance_id, quantity); item_instances(id, template_id, modifiers, binding); wallets(character_id, currency, balance); ledger(id, transaction_id, character_id, delta, reason); quests(character_id, quest_id, state); skills(character_id, skill_id, rank); agents(character_id, traits, emotions, goals, fatigue, session_schedule, rng_state); relationships(from_id,to_id,trust,affinity,rivalry,grudge,updated_at); memories(id, actor_id, event_id, salience, timestamp); guilds, memberships, trades, listings, world_events, moderation_blocks. Yönlü ilişki çifti benzersiz; negatif bakiye yasak; eşya örneği tek sahipli. Şema göçleri sürümlü.

## İşlem güvenliği
Ganimet, üretim ve ticaret tek veritabanı işlemi; benzersiz işlem anahtarı tekrar ödülü önler. Ticarette iki tarafın onayı ve eşya/bakiye kilidi. Kayıt revizyonu ile eski yazma engellenir. Kritik ekonomi olayları anında kalıcılaştırılır; konum periyodik ve çıkışta kaydedilir. Şifreler Argon2id, TLS, kısa ömürlü oturum, davet kodu tek kullanımlık ve süreli. Sohbet oran sınırı, engelleme ve rapor. Gizli anahtarlar ortam değişkenlerinde; günlüklerde parola/token yok. Yedekleme ve geri yükleme provası alfa öncesi zorunlu.

## Savaş sözleşmesi
Başlangıç formülü: ham hasar = silah gücü × yetenek katsayısı + ilgili nitelik katkısı; fiziksel azaltım = zırh/(zırh+100+10×hedef seviyesi); büyü direnci ayrı; kritik ve kontrol üst sınırları içerik verisinde. PvP katsayıları ayrı. Şifa eksik canla sınırlı; ölüm ve ganimet sunucu olayı. Katsayılar prototip varsayımıdır. Kadim Rahip başarılı saldırıdan Öz kazanır, Öz ile saldırı veya şifa seçer; dost hedef ve menzil doğrulanır. Boss saldırıları okunabilir hazırlık süresi taşır.

## Ajan yaşam döngüsü
Seviye 1, aynı başlangıç paketi, ayrı kalıcı RNG. Oturum planı kişilikten üretilir; çevrimdışı ajan ödül kazanmaz. Aktif ajan 1–5 saniyede hedef değerlendirir, savaş tepkileri daha sık; insan benzeri gecikme ve hata olasılığı. Aday eylemler yalnızca bilinen ve erişilebilir hedeflerden. Fayda = hedef uyumu + ihtiyaç + kişilik + ilişki + beklenen ödül - risk - maliyet - tekrar. Hedef değiştirme eşiği salınımı önler. Uzak ajanlar da aynı doğrulama ve zaman bütçesiyle ilerler; gizli ganimet verilmez. İlk uygulamada uzak simülasyon yerine aynı motor kullanılır, optimizasyon ölçüm sonrası.

## Duygu ve sosyal motor
Öfke, korku, mutluluk, üzüntü, gurur, kıskançlık, minnettarlık, umut 0–100; enerji ve motivasyon ayrı. Olay ağırlığı kişilikle çarpılır, zamanla tabana yaklaşır. Güven ve yakınlık -100..100, rekabet ve kin 0..100; yönlü ve kalıcı. Örnek başlangıç olayları: adil paylaşım güven +8, söz bozma -15, yardım +12, arena yenilgisi rekabet +5; kişilik çarpanı 0.5–1.5. Özür ve telafi onarım sağlayabilir. Bunlar ayarlanabilir tasarım değerleridir. Hafıza olay kimliğine bağlı, önem ve yaşa göre sınırlı tutulur. Sohbet şablonları yalnızca gerçekleşmiş olayları kullanır. Kötü niyet oyun içi rekabet, teklif reddi, ittifak ve izinli PvP ile sınırlıdır; engellenen kişiye temas yok. Bot etiketi zorunlu. Gerçek bilinç iddiası yok.

## Görsel ve içerik hattı
İzometrik ortografik kamera, gerçek 3D geometri, PBR malzeme, LOD, instancing, ışık bütçesi. Özgün yetişkin modeller; Kadim Rahip kemik beyazı ritüel cübbesi. Varlık manifestosu: id, kaynak, lisans, üretici, sürüm, poligon, doku boyutu. Tarihî içerik manifestosu: yer, dönem, kaynak, gerçek/folklor/kurgu etiketi. İlk alan Fatih ve Yerebatan; gerçek ibadet alanlarına saygı. Tarih araştırması ve varlık üretimi henüz yapılmadı.

## Kabul testleri ve teslim sırası
A: saf kurallar — seviye 1 eşitliği, hasar/şifa, ganimet, üretim, negatif bakiye, tekrar komut. B: iki bağımsız istemci — hareket, bağlantı kesme, kayıt, yetkisiz komut. C: ajan — gerçek ganimet ve üretim, yorgunluk, çevrimdışı ödül yok, yönlü ilişki, engelleme. D: görsel — tarayıcıda gerçek model, kamera, okunabilir saldırı, 30 FPS alt sınır hedefi belirlenmiş test cihazında. E: yük — 8 insan + 40 aktif ajan, 20 Hz adımın p95 süresi 50 ms altında hedef; ölçüm olmadan kapasite iddiası yok. F: güvenlik — eşya çoğaltma, oturum, yedek geri yükleme. Her teslimat test çıktısı, commit ve bilinen kusurlarla kaydedilir.

## Açık konular
Barındırma sağlayıcısı, bütçe, depo erişimi, tarayıcı/cihaz matrisi, tarih kaynakları, özgün model üretimi ve kesin denge değerleri. GitHub Pages tek başına WebSocket sunucusu değildir. Sürekli dünya için sürekli çalışan sunucu gerekir. Bu belge kodlanmış veya yayınlanmış sistem değildir.
