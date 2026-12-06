# ATB AKADEMİ 9 — Cloudflare Kurulum ve Yayınlama Rehberi
**MADE BY ATB**

## 1. Neden Cloudflare Workers + Static Assets Seçildi?

Cloudflare’ın güncel 2026 önerisi doğrultusunda **Workers + Static Assets** mimarisi seçilmiştir:

- **Tekleşik dağıtım:** Vite tarafından derlenen statik SPA dosyaları (`./dist`) küresel edge ağından ücretsiz/düşük gecikmeyle sunulurken, `/api/*` uç noktaları aynı `wrangler.jsonc` içindeki Worker betiği (`./src/worker/index.ts`) tarafından işlenir.
- **GitHub ile otomatik CI/CD:** Manuel ZIP yüklemesine bağlı kalmadan GitHub deposu bağlanarak her `main` push işleminde otomatik derleme ve dağıtım yapılır.
- **Sıfır Node.js uyumsuzluğu:** `src/worker/index.ts` yalnızca Web standartlarını (`fetch`, `Request`, `Response`, `crypto.subtle`) kullanır; Express veya Node.js’e özgü modülleri üretim Worker paketine dâhil etmez.
- **Yerel geliştirme uyumu:** AI Studio ve yerel Node ortamında `server.ts` aynı `/api/*` sözleşmesini sunar.

## 2. GitHub Üzerinden Otomatik Dağıtım Adımları

1. Projeyi kendi GitHub deponuza gönderin (`.env`, `.data/`, `node_modules/` ve `dist/` gönderilmez).
2. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Import a repository** seçeneğini açın.
3. GitHub deponuzu seçin ve şu ayarları doğrulayın:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Path / Root directory:** `/`
   - **Yapılandırma dosyası:** `wrangler.jsonc` (otomatik algılanır)
4. **Settings → Variables and Secrets** bölümünden gizli değişkenleri **Secret (Encrypted)** olarak ekleyin:
   - `GEMINI_API_KEY`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSCODE`
   - `SESSION_SECRET` (isteğe bağlı, en az 32 rastgele karakter)
5. **Save and Deploy** butonuna tıklayın.

## 3. CLI (Wrangler) ile Manuel Doğrulama

```bash
npm ci
npm run build
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSCODE
npx wrangler deploy
```

## 4. İsteğe Bağlı Cloudflare D1 Veri Tabanı Bağlantısı

Hesaplı öğrenci ilerlemelerini ve yönetici özel sorularını kalıcı SQLite üzerinde tutmak için:

```bash
npx wrangler d1 create atb-akademi-9-db
```

Çıktıdaki `database_id` değerini `wrangler.jsonc` içindeki `d1_databases` bloğuna yazıp yorum satırlarını açın, ardından şemayı uygulayın:

```bash
npx wrangler d1 migrations apply atb-akademi-9-db --remote
```

## 5. Yayın Sonrası Kontrol Listesi

- `https://<alan-adiniz>/api/health` → `{"status":"ok","runtime":"cloudflare-workers"}` dönüyor mu?
- `https://<alan-adiniz>/api/ai/status` → `configured: true` görünüyor mu?
- Doğrudan alt sayfa yenilemesinde `index.html` (`single-page-application`) dönüyor mu?
- `ADMIN_PASSCODE` olmadan `/api/admin/*` uç noktaları `401/503` ile reddediliyor mu?
