# LifeOS

Kişisel yaşam işletim sistemi: görevlerini, alışkanlıklarını, antrenmanlarını, finansal kayıtlarını ve ders/çalışma takibini tek bir yerde topla.

Tek kullanıcı için tasarlandı; tüm veriler bu bilgisayarda, proje klasöründeki `data/lifeos.db` SQLite dosyasında saklanır.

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

## Modüller

| Sayfa | Yol | Neler yapılabilir? |
| --- | --- | --- |
| Genel Bakış | `/` | Günün özeti: görevler, alışkanlıklar, haftalık antrenman, aylık bakiye, ders süresi, son 7 gün grafiği ve son işlemler |
| Görevler | `/gorevler` | Görev ekleme (kategori, öncelik, son tarih, açıklama), tamamlama/geri alma, silme, durum filtreleri |
| Alışkanlıklar | `/aliskanliklar` | Emoji/renk/hedefle alışkanlık ekleme, haftalık 7 günlük işaretleme ızgarası, seri (streak) takibi, silme |
| Antrenman | `/antrenman` | Tür, süre, kalori, şiddet ve notla antrenman kaydı; haftalık özet, son 7 gün grafiği, tür dağılımı |
| Finans | `/finans` | Gelir/gider ekleme, ay bazında gezinme, gelir-gider-net ve tasarruf oranı, kategori bazlı halka grafik |
| Ders & Çalışma | `/ders` | Pomodoro zamanlayıcı (25/45/60 dk; süre bitince otomatik kayıt), manuel oturum ekleme, ders dağılımı, son 7 gün grafiği |

## Teknoloji

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS 4** ile koyu temalı arayüz
- **SQLite**: Node.js'in yerleşik `node:sqlite` modülü (ek native bağımlılık yok)
- **lucide-react** ikonları; grafikler bağımlılık olmadan saf CSS/SVG

## Proje Yapısı

```
src/
  actions/        Sunucu aksiyonları (ekleme, silme, işaretleme)
  app/            Sayfalar (App Router)
    page.tsx          Genel Bakış
    gorevler/         Görevler
    aliskanliklar/    Alışkanlıklar
    antrenman/        Antrenman
    finans/           Finans
    ders/             Ders & Çalışma
  components/     Arayüz bileşenleri (Sidebar, grafikler, Pomodoro, form butonları)
  lib/            Veritabanı, sorgular, tarih/format yardımcıları, sabitler, tipler
data/
  lifeos.db       Yerel SQLite veritabanı (git'e dahil edilmez, ilk çalıştırmada otomatik oluşur)
```

## Yedekleme

Tüm verilerin tek dosyada: `data/lifeos.db`. Bu dosyayı kopyalayarak yedek alabilir veya başka bir bilgisayara taşıyabilirsin.

## Olası Sonraki Adımlar

- Görev ve diğer kayıtlarda düzenleme (edit) desteği
- Alışkanlıklarda geçmiş haftalara göz atma
- Finans için bütçe limitleri ve tekrarlayan işlemler
- Aylık/haftalık raporlar ve dışa aktarma (CSV)
- Veri yedeği alma / geri yükleme ekranı
