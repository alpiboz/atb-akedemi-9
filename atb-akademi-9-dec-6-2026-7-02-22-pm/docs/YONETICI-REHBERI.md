# ATB AKADEMİ 9 — Yönetici Kullanım Rehberi
**MADE BY ATB**

## 1. Yönetici Erişimi ve İlk Kurulum

Yönetici kimlik bilgileri kaynak koda **hiçbir zaman** sabit yazılmaz.

- **Üretim Ortamı (Önerilen):** `ADMIN_EMAIL` ve `ADMIN_PASSCODE` ortam değişkenlerini sunucu gizli değişkenleri (Cloudflare Secrets veya AI Studio Secrets) üzerinden tanımlayın. Bu değişkenler tanımlıysa her zaman önceliklidir.
- **İlk Kurulum (Önizleme Ortamı):** `ADMIN_PASSCODE` tanımlanmamışsa **Yönetici Girişi** ekranı tek seferlik *İlk Kurulum* formunu gösterir. Belirlediğiniz e-posta ve en az 8 karakterli parola sunucuda `scrypt` ile özetlenip kaydedilir ve kurulum uç noktası otomatik kilitlenir.

## 2. Panel Modülleri

1. **Genel Bakış & Öğrenci İstatistikleri:** Kayıtlı öğrenci sayısı, rumuz bazlı XP ve tamamlanan konu sayıları (gereksiz kişisel veri toplanmaz).
2. **Soru Bankası Yönetimi:** Yeni özgün soru ekleme (ders, ünite, konu, kazanım kodu, zorluk, tür, çözüm ve kavram yanılgısı açıklaması ile) ve mevcut soruları pasife alma/silme.
3. **Duyuru & İçerik Yönetimi:** Ana sayfada görünen akademik yıl duyurularını ekleme/kaldırma.
4. **Sistem Ayarları:** Aktif eğitim-öğretim yılı ve bakım/bilgi şeridi yönetimi.
5. **Yedekleme & Geri Yükleme:** Tüm özel soruları, duyuruları ve ayarları `ATB-AKADEMI-9-YEDEK.json` olarak indirme (parola özetleri dışa aktarıma dâhil edilmez) ve geri yükleme.
