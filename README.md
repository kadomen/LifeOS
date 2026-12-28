# LifeOS

Kişisel yaşam işletim sistemi: görevlerini, alışkanlıklarını, hedeflerini, antrenmanlarını, finansal kayıtlarını, ders/çalışma takibini ve notlarını tek bir yerden yönet.

Tek kullanıcı için tasarlandı; tüm veriler bu bilgisayarda, proje klasöründeki `data/lifeos.db` SQLite dosyasında saklanır. Hiçbir veri dışarı gönderilmez.

![Genel Bakış](docs/screenshots/dashboard.jpg)

## Ekran Görüntüleri

| Takvim | Analiz |
| --- | --- |
| ![Takvim](docs/screenshots/takvim.jpg) | ![Analiz](docs/screenshots/analiz.jpg) |

## Çalıştırma

```bash
npm install
npm run dev
```

Ardından tarayıcıda [http://localhost:3000](http://localhost:3000) adresini aç.

Üretim modu için:

```bash
npm run build
npm run start
```

Kod kalitesi kontrolleri:

```bash
npx tsc --noEmit   # TypeScript tip kontrolü
npm run lint       # ESLint (Next.js + TypeScript + React Hooks kuralları)
```

## Modüller

| Sayfa | Yol | Neler yapılabilir? |
| --- | --- | --- |
| Genel Bakış | `/` | Kişisel karşılama (canlı saat, günlük ilerleme), 5 istatistik kartı (sparkline'lı), özelleştirilebilir 8 pano widget'ı: bugünün görevleri, alışkanlık takibi, haftalık aktivite, yaklaşan etkinlikler, hedef ilerlemesi, ders istatistikleri, haftalık antrenman, son aktiviteler |
| Görevler | `/gorevler` | Görev ekleme (kategori, öncelik, son tarih, açıklama), tamamlama/geri alma, silme, durum filtreleri |
| Takvim | `/takvim` | Ay bazlı görünüm; görevler, antrenmanlar, dersler, finans işlemleri, hedef son günleri ve alışkanlık işaretleri tek ızgarada; gün seçince detay paneli |
| Alışkanlıklar | `/aliskanliklar` | Emoji/renk/hedefle alışkanlık ekleme, haftalık 7 günlük işaretleme ızgarası, seri (streak) takibi, silme |
| Hedefler | `/hedefler` | Ölçülebilir hedef ekleme (birim, son tarih, kategori), adım adım ilerleme artırma/azaltma, silme, aktif/tamamlanan ayrımı |
| Antrenman | `/antrenman` | Tür, süre, kalori, şiddet ve notla antrenman kaydı; haftalık özet, son 7 gün grafiği, tür dağılımı |
| Finans | `/finans` | Gelir/gider ekleme, ay bazında gezinme, gelir-gider-net ve tasarruf oranı, kategori bazlı halka grafik |
| Ders & Çalışma | `/ders` | Pomodoro zamanlayıcı (25/45/60 dk; süre bitince otomatik kayıt), manuel oturum ekleme, ders dağılımı, son 7 gün grafiği |
| Notlar | `/notlar` | Renkli not ekleme, düzenleme, sabitleme (pin), silme; sabitlenenler en üstte |
| Analiz | `/analiz` | Son 6 ay gelir/gider, gider ve ders dağılımı halka grafikleri, son 14 gün görev tamamlama, antrenman türleri, son 30 gün alışkanlık uyumu |
| Ayarlar | `/ayarlar` | Görünen adı değiştirme, veri özeti (kayıt sayıları), yerel depolama ve kısayol bilgisi |

Her sayfada `loading.tsx` ile iskelet (skeleton) yükleme durumu bulunur.

## Arayüz ve Etkileşim

- **Tasarım token'ları** `src/app/globals.css` içinde Tailwind v4 `@theme` bloğuyla tanımlıdır: `bg-canvas`, `bg-surface`, `bg-card`, `bg-elevated`, `border-line`, `text-ink`, `text-muted`, `bg-primary`, `text-primary-soft`, `bg-accent`, `text-positive/negative/warning`. Açık tema için `:root[data-theme="light"]` override bloğu hazırdır (tema anahtarı henüz arayüzde yok).
- **Kenar çubuğu**: Çalışma Alanı / Kişisel / Verimlilik grupları, aktif sayfa göstergesi, daraltılabilir yapı (264px ↔ 76px), profil alanı ve ayarlar kısayolu. Durum `localStorage`'da (`lifeos:sidebar-collapsed`) saklanır. Mobilde çekmece olarak açılır.
- **Komut paleti**: `Ctrl + K` (veya `⌘ + K`) ile hızlı sayfa arama; ok tuşları ve `Enter` ile gezinme.
- **Bildirimler**: Üst çubuktaki zil simgesi; örn. bugün henüz işaretlenmemiş alışkanlık hatırlatması.
- **Pano özelleştirme**: "Panoyu Özelleştir" düğmesiyle widget'ları göster/gizle, yukarı/aşağı taşı, varsayılan düzene dön. Düzen `localStorage`'da (`lifeos:dashboard-layout`) saklanır, değişiklikler toast ile onaylanır.
- **Geri bildirim**: Butonlarda basılma animasyonu, kart hover geçişleri, toast bildirimleri, boş durum (empty state) bileşenleri.
- **Grafikler**: Harici kütüphane yok; `Sparkline`, `BarChart`, `DualBarChart`, `DonutChart` bileşenleri saf SVG/CSS ile çizilir.
- **Responsive**: 360px'ten masaüstüne kadar tüm sayfalarda yatay taşma olmadan çalışır.

## Teknoloji

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** ile koyu öncelikli, token tabanlı arayüz
- **SQLite**: Node.js'in yerleşik `node:sqlite` modülü (ek native bağımlılık yok)
- **lucide-react** ikonları; grafikler bağımlılık olmadan saf CSS/SVG
- **ESLint 9** + `eslint-config-next` (flat config, `eslint.config.mjs`)

## Mimari

```
src/
  actions/        Sunucu aksiyonları (FormData ayrıştırma → repository → revalidatePath)
  app/            Sayfalar (App Router) + her rota için loading.tsx
    page.tsx          Genel Bakış (dashboard)
    gorevler/         Görevler
    takvim/           Takvim
    aliskanliklar/    Alışkanlıklar
    hedefler/         Hedefler
    antrenman/        Antrenman
    finans/           Finans
    ders/             Ders & Çalışma
    notlar/           Notlar
    analiz/           Analiz
    ayarlar/          Ayarlar
  components/     Arayüz bileşenleri
    AppShell, Sidebar, Header, CommandPalette, Toast, PageSkeleton
    dashboard/        WelcomeHero, DashboardWidgets, widgets
    ui.tsx            Card, SectionTitle, StatCard, Badge, EmptyState, PageHeader
    charts.tsx        Sparkline, BarChart, DualBarChart, DonutChart
    PomodoroTimer, DeleteButton, SubmitButton
  hooks/          useStoredState (hydration güvenli localStorage durumu)
  lib/
    db.ts           SQLite bağlantısı ve şema
    queries.ts      Okuma sorguları
    repository.ts   Tüm yazma ve doğrulama işlemleri (async)
    actions/        (src/actions) ince sunucu aksiyonu sarmalayıcıları
    notifications.ts Bildirim üretimi
    dates.ts, format.ts, constants.ts, types.ts, navigation.ts
data/
  lifeos.db       Yerel SQLite veritabanı (git'e dahil edilmez, ilk çalıştırmada otomatik oluşur)
```

### Veri katmanı ve Supabase'e Geçiş

Tüm yazma ve doğrulama işlemleri `src/lib/repository.ts` içinde asenkron fonksiyonlar olarak toplanmıştır; sunucu aksiyonları yalnızca `FormData` alanlarını okuyup repository'yi çağırır ve `revalidatePath("/", "layout")` ile önbelleği tazeler. Okumalar `src/lib/queries.ts` üzerinden yapılır.

Bu ayrım, ileride Supabase'e geçişte SQLite çağrılarının repository içinde Supabase istemcisiyle değiştirilmesini yeterli kılar; sayfalar ve aksiyonlar aynı sözleşmeyi kullanmaya devam eder.

## Yedekleme

Tüm verilerin tek dosyada: `data/lifeos.db`. Bu dosyayı kopyalayarak yedek alabilir veya başka bir bilgisayara taşıyabilirsin. `LIFEOS_DB_PATH` ortam değişkeniyle farklı bir veritabanı yolu da verilebilir.

## Olası Sonraki Adımlar

- Açık tema (light) anahtarı — token altyapısı hazır
- Görev ve diğer kayıtlarda düzenleme (edit) desteği
- Alışkanlıklarda geçmiş haftalara göz atma
- Finans için bütçe limitleri ve tekrarlayan işlemler
- Aylık/haftalık raporlar ve dışa aktarma (CSV)
- Veri yedeği alma / geri yükleme ekranı

## Lisans

[MIT](LICENSE)
