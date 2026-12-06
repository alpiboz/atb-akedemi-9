# ATB AKADEMİ 9

**Türkiye 9. Sınıf MEB Müfredatına (Türkiye Yüzyılı Maarif Modeli 2026–2027) Uyumlu, Yapay Zekâ Destekli Dijital Eğitim Platformu**

> Marka İmzası: **MADE BY ATB**

---

## Temel Özellikler

- **Güncel MEB Müfredatı (2026–2027):** Anadolu Lisesi 32 saat zorunlu ortak ders (+1 saat rehberlik +7 saat seçmeli = 40 saat) çizelgesine tam uyumlu 12 zorunlu ve 4 seçmeli ders modülü; arama/filtrelemeli **9. Sınıf Müfredat Ana Veri Tablosu**.
- **18 Bileşenli Konu Anlatımları:** Her konuda hedefler, giriş, ön bilgiler, ayrıntılı anlatım, adım adım açıklamalar, günlük yaşam örnekleri, etkileşimli laboratuvarlar, kavram diyagramları, çözümlü örnekler, sık yapılan hatalar, özet, önemli bilgiler, kontrol soruları ve MEB öğrenme çıktısı.
- **Etkileşimli Laboratuvarlar:** Matematik fonksiyon & üçgen araçları, Fizik kuvvet-hareket & akışkan simülatörleri, Kimya atom/orbital & periyodik tablo, Biyoloji tıklanabilir hücre modeli, Coğrafya Türkiye iklim grafikleri & ölçek hesaplayıcı, Tarih zaman çizelgesi, İngilizce telaffuz & kelime kartları, Edebiyat şiir çözümleyici, DKAB kavram haritası.
- **Özgün Soru Bankası:** Her konu için en az **30 benzersiz soru**, 3 zorluk seviyesi (`Kolay`, `Orta`, `Zor`), 9 soru türü, ayrıntılı çözümler, kavram yanılgısı geri bildirimi ve yanlış soru tekrar kuyruğu.
- **Yapay Zekâ Destekli Öğretmen:** Sunucu tarafında çalışan `@google/genai` (`gemini-4-hydrogen`) entegrasyonu; 5 öğretim modu (Konu Anlat, Adım Adım Çöz, Sokratik İpucu, Farklı Örnek, Kavram Yanılgısı Tara). API anahtarı tarayıcıya gönderilmez; tanımlı değilse sahte yanıt üretilmez.
- **Öğrenci Takip & Oyunlaştırma:** Üyelik zorunluluğu olmadan cihazda yerel kayıt + isteğe bağlı güvenli öğrenci hesabı; XP, rozetler, eksik konu tespiti, kişiselleştirilmiş 7 günlük çalışma programı.
- **Türkçe PDF Raporlama:** 8 öğrenci başarı/analiz raporu + 4 kurumsal proje dokümantasyon PDF’i (`ATB AKADEMİ 9` ve `MADE BY ATB` imzalı).
- **Güvenli Yönetici Paneli:** Sunucu tarafı `scrypt` parola doğrulaması, soru bankası/duyuru/ayar yönetimi ve JSON yedekleme/geri yükleme.
- **Cloudflare Workers + Static Assets Hazır:** `wrangler.jsonc`, Node.js bağımlılığı olmayan `src/worker/index.ts` ve D1 SQL şeması (`migrations/0001_init.sql`).

## Kurulum ve Çalıştırma

```bash
npm install
cp .env.example .env
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde açılır.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu (Express + Vite, port 3000) |
| `npm run build` | Üretim derlemesi (`dist/`) |
| `npm run start` | Üretim sunucusu (`tsx server.ts`) |
| `npm run lint` | TypeScript tür denetimi (`tsc --noEmit`) |
| `npm test` | Müfredat ve ölçme-değerlendirme birim testleri |
| `npm run deploy:cf` | Cloudflare Workers + Static Assets dağıtımı |

## İlgili Belgeler

- [Cloudflare Kurulum ve Yayınlama Rehberi](docs/CLOUDFLARE-KURULUM.md)
- [Yönetici Kullanım Rehberi](docs/YONETICI-REHBERI.md)
- [Veri Tabanı ve Güvenlik Yapılandırması](docs/VERITABANI-GUVENLIK.md)

---
© 2026–2027 ATB AKADEMİ 9 · **MADE BY ATB**
