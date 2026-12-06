# ATB AKADEMİ 9 — Veri Tabanı ve Güvenlik Yapılandırması
**MADE BY ATB**

## 1. Veri Mimarisi

- **Merkezi Müfredat Modeli (`src/data/`):** Ders, ünite/tema, konu, alt konu, öğrenme çıktısı kodu, kaynak ve doğrulama durumu tek tip benzersiz ID yapısıyla tutulur. Müfredat değiştiğinde yalnızca ilgili veri dosyası güncellenir.
- **Üyeliksiz Kullanım:** Öğrenci ilerlemesi (`completedTopicIds`, `attempts`, `wrongQuestionIds`, `dailyLogs`, `xp`) tarayıcı `localStorage` alanında güvenle saklanır.
- **İsteğe Bağlı Hesaplı Kullanım:** Yalnızca asgari veri toplanır (rumuz/görünen ad, kullanıcı adı, okul türü). T.C. kimlik no, telefon, adres, doğum tarihi gibi hassas çocuk verileri **kesinlikle toplanmaz**.
- **Veri Tabanı Seçimi:**
  - Yerel / Node sunucuda: `.data/atb-store.json` (atomik yazma `tmp -> rename`, dosya izni `0600`).
  - Cloudflare üretiminde: **Cloudflare D1** (SQLite uyumlu, sunucusuz, düşük maliyetli, `migrations/0001_init.sql` şeması hazır). Statik PDF/medya arşivleri için opsiyonel **Cloudflare R2**.

## 2. Güvenlik Önlemleri

- **API Anahtarı İzolasyonu:** `GEMINI_API_KEY` yalnızca sunucu ortam değişkenlerinden okunur; tarayıcıya veya istemci paketine asla gönderilmez.
- **Parola Güvenliği:** Öğrenci ve yönetici parolaları `crypto.scryptSync` + 16 bayt rastgele tuz ile özetlenir ve `crypto.timingSafeEqual` ile zamanlama saldırılarına karşı korumalı doğrulanır.
- **Oturum Yönetimi:** HMAC-SHA256 imzalı `Authorization: Bearer` belirteçleri istemcide yalnızca React/JS belleğinde tutulur (`localStorage` veya `sessionStorage` içine yazılmaz).
- **Sunucu Tarafı Yetkilendirme:** Tüm `/api/admin/*` işlemleri `requireAdmin`, `/api/student/progress` işlemleri ise yalnızca oturum sahibi öğrencinin kendi kaydına erişebileceği `requireStudent` ara yazılımı ile korunur.
- **Hız Sınırlandırma (Rate Limiting):** Kimlik doğrulama ve yapay zekâ uç noktalarında IP tabanlı istek sınırlaması uygulanır.
- **Güvenli Dışa Aktarım:** Yedek dosyaları parola özetlerini, tuzları ve gizli anahtarları içermez.
