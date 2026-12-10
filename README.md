# İSTANBUL: Yedi Lanet — 0.1.0
Aşama 2.1: yerel sunucu çekirdeği. Node 22 ve TypeScript 5.8.3. `npm install`, `npm test`, `npm start`. Yerel HTTP API: GET /health, GET /classes, POST /character (name,classId), GET /character ve POST /command (Bearer token; type: move, sequence, dx, dy). İlk sequence 1. 
Bu bir oynanabilir oyun değildir. JSON kayıt tek süreçli geliştirme içindir; üretimde PostgreSQL, hesap/davet, TLS, WebSocket/Colyseus ve gerçek zamanlı hareket doğrulaması gerekir. Token düz metin yerel kayıt içinde; internete açmayın. Ajanların yalnızca başlangıç veri modeli var, karar motoru yok. Testler Node yerleşik test koşucusuyla çalışır; Vitest/Playwright henüz kurulmadı. Grafik istemcisi yok. 

## v0.2.0
Persistent 100-agent population; authenticated GET /population; SHA-256 bearer-token storage with legacy migration; directed social event and inventory transfer pure functions (not exposed to clients). JSON single-process prototype only; no password accounts, session expiry, autonomous scheduler, public deployment or WebSocket yet.

## v0.3.0 — Autonomous routines
Server advances AI population every 60 seconds and persists the result. Agents choose rest, exploration or social contact, log in/out and retain directed social memories. Session lengths and cooldowns are accelerated prototype values, not final daily schedules. Social contact is a proximity event, not generated dialogue. No combat, crafting or progression rewards are simulated yet. JSON persistence remains development-only.

## v0.4.0
Directional hatred, weighted persistent memories (100 per agent), personality-dependent grudge decay and social goal selection. Goals are intentions, not executed revenge or reconciliation actions.

## v0.5.0
Turn-based prototype combat, shared AI/human rules, three enemies, XP, loot, rest and hunting. Not real-time combat or spatial encounters.

## v0.6.0
Four equipment definitions, three recipes, seven rarity labels, shared craft/equip commands and AI upgrades. Prototype: no affixes, enhancement, profession XP or graphical client.

## v0.7.0
Persistent market: escrow listings, full-lot purchases, cancellation, 5% rounded-down fee, historical volume-weighted reference prices, autonomous agent trading. GET/POST /market requires bearer token. No bargaining or inflation control yet.

## v0.8.0 — Görev motoru
GET /quests görev kataloğu. POST /command: type=quest, action=accept veya claim, target=rat/shade/coat, sequence; claim için choice=share veya keep. İlerleme yalnızca savaş zaferi ve başarılı üretimden gelir. AI aynı görev fonksiyonunu kullanır; sosyal ihtiyaç yüksekse görev kararını erteler. Günlük/haftalık görevler, NPC konum doğrulaması ve diyalog henüz yok.

## v0.9.0
Reciprocal proximity-based AI conversations, persistent meeting counts and mutual friendships. Ten positive meetings at initial neutral trust/affinity establish friendship; grudges >=25 dissolve it. Dialogue is templated, not a live chat system. One conversation per pair per simulation tick. No human social API yet.

## v0.10.0
Party module: invitations, membership, leader succession, bounded cooperative combat, priest healing, guard targeting, shared loot. Standalone domain prototype; no server endpoints or autonomous party scheduling yet. Coin division rounds down.

## v0.11.0
Guild prototype: foundation, invitations, roles, donations, succession and directed diplomatic stance. Not yet connected to server persistence or autonomous AI. No treasury withdrawals; last member cannot leave a funded guild. 39 tests passed.

## v0.12.0
Standalone arena prototype: mutual consent input, level gates, pair cooldown, simultaneous simulated rounds, Elo and defeat memories. No currency or XP rewards. No server-side consent handshake, persistence or AI matchmaking yet. 42 tests passed.

## v0.13.0
Persistent simulated clock (10 game minutes per server minute), seasonal weather, shop schedule metadata, danger and fictional festival indicator. AI exploration/hunting utility responds to weather/night. GET /city exposes state. Shop enforcement, regional spawning and rendering are not implemented.

## v0.14.0
Solo dungeon prototype: three bosses, telegraphed heavy attacks, guard, phase changes, completion reward, history and strategy helper. Checkpoints record progress only; no resume, party integration or autonomous AI scheduling yet. Dungeon command is wired into core; external API integration not separately tested.

### v0.15.0 — Browser vertical slice
Run `npm run build && npm start`, then open http://127.0.0.1:3000. Canvas isometric placeholder geometry, server-backed character creation, movement, combat and inventory, two-second scene polling. No 3D assets, collision, real-time combat or production hosting. Human characters are visible even when disconnected in this prototype.

## v0.16.0
Optional Babylon.js 3D scene (npm install required), procedural placeholder geometry, camera zoom, interpolated movement, basic limb animation, shadows and day/night lighting. Existing Canvas is fallback. Dependency download blocked in development environment; 3D rendering not browser-tested. No collision or production models yet.

## v0.17.0
Shared city layout, eight building footprints, server movement collision, AI collision avoidance, timber/plaster facade details and decorative paving. Babylon runtime not verified; no pathfinding or interiors.

## v0.18.0
Seven procedural class silhouettes, jointed limbs, class weapons, equipment appearance and local attack animation. Babylon runtime not verified; no authored GLB assets or real-time combat yet.

## v0.19.0
Sunucu taraflı saha karşılaşmaları, mesafe, hedef rezervasyonu, saldırı bekleme süreleri ve yeniden doğma. Canvas hedef göstergeleri. 51 otomatik test başarılı. Tam gerçek zamanlı savaş, bağlantı kopması halinde rezervasyon temizliği ve 3D düşman gösterimi henüz yok.

## v0.20.0
Quest, crafting, equipment and dungeon browser controls; public read-only catalog. Browser execution not verified.

## v0.21.0
Authenticated shared city chat, market UI, configurable HOST/PORT, two-client HTTP integration test. 52 tests pass. Browser rendering, public deployment, moderation and group integration remain pending. Market UI uses temporary fixed price of 4 coins per item.

### v0.22.0 — Alfa adayı
HTTP entegrasyon testi: karakter oluşturma, görev kabulü, saha savaşı, görev ilerlemesi ve yeniden başlatma sonrası kayıt doğrulaması. Savaşta pazar işlemleri engellenir. Geçici bağlantı hatasında tarayıcı kayıt anahtarını silmez. Yerel başlatma: `npm install`, `npm run build`, `npm start`, ardından http://127.0.0.1:3000. İnternet yayını ve gerçek 3D doğrulaması yapılmadı. Üretim ortamı için HTTPS, kalıcı disk ve erişim denetimi gereklidir.

## v0.23.0
Character creation is locked during initialization and submission; duplicate submissions prevented. Browser navigation blocked by administrator; no visual verification or public deployment.

## v0.30.0 — Oynanabilir Alfa
57 mekanik testi, 100 ajanlı 1440 adımlık simülasyon ve 5 Chromium tarayıcı testi önceki adayda başarılı (Actions 48607190141). Yerel çalıştırma: Node 22, npm install, npm run build, npm start; http://127.0.0.1:3000. Yedi sınıf, Fatih, Yerebatan, pazar, sohbet, otonom ajanlar ve prototip 3D modeller. Google girişinin gerçek kullanımı için OAuth istemci kimliği ve izinli origin gerekir. Bu kaynak sürümü halka açık sunucu dağıtımı değildir; JSON kayıt, HTTP polling ve geçici görseller alfa sınırlamalarıdır. Arena simülasyonunda sıfır düello gözlendi. Güvenlik ve gerçek cihaz performansı ayrıca doğrulanmalıdır.
