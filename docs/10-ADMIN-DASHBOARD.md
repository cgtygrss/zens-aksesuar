# Admin Dashboard Design

## 🎯 Admin Overview

The admin dashboard provides complete control over the Zens e-commerce platform, including:
- Product and inventory management
- Order processing
- Customer management
- Compatibility rule configuration
- Analytics and reporting
- System settings

---

## 📊 Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [ZENS Admin]                              🔔 3  [Admin Name ▼]  [TR|EN]    │
├─────────────────┬───────────────────────────────────────────────────────────┤
│                 │                                                           │
│  📊 Dashboard   │  DASHBOARD OVERVIEW                                       │
│                 │  ───────────────────────────────────────────────────────  │
│  📦 Ürünler     │                                                           │
│    ├ Tüm Ürünler│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────│
│    ├ Kategoriler│  │ Bugünkü      │ │ Bekleyen     │ │ Aylık        │ │ Akt│
│    ├ Parça Tiplr│  │ Satışlar     │ │ Siparişler   │ │ Gelir        │ │ Ziy│
│    └ Stok       │  │              │ │              │ │              │ │    │
│                 │  │ ₺12,450      │ │ 23           │ │ ₺156,780     │ │ 142│
│  🧩 Uyumluluk   │  │ ↑ 12%        │ │ ↓ 5%         │ │ ↑ 8%         │ │ ↑ 2│
│    ├ Kurallar   │  └──────────────┘ └──────────────┘ └──────────────┘ └────│
│    └ Gruplar    │                                                           │
│                 │  ┌─────────────────────────────────────────────────────┐  │
│  📋 Siparişler  │  │                 SATIŞ GRAFİĞİ                       │  │
│    ├ Tüm Siparş│  │  ₺                                                   │  │
│    ├ Bekleyenler│  │  20K ─┐                    ╭─────╮                   │  │
│    └ Kargolar   │  │       │    ╭──────╮       │     │     ╭────        │  │
│                 │  │  10K ─┤───╯        ╰─────╯       ╰────╯             │  │
│  👥 Müşteriler  │  │       │                                              │  │
│                 │  │   0  ─┴───────────────────────────────────────────── │  │
│  🎟️ Kuponlar    │  │        Oca  Şub  Mar  Nis  May  Haz  Tem            │  │
│                 │  └─────────────────────────────────────────────────────┘  │
│  📈 Raporlar    │                                                           │
│                 │  ┌─────────────────────────┐ ┌─────────────────────────┐  │
│  ⚙️ Ayarlar     │  │ SON SİPARİŞLER          │ │ DÜŞÜK STOK UYARISI     │  │
│    ├ Genel      │  │                         │ │                         │  │
│    ├ Ödeme      │  │ #ZNS-2026-000234       │ │ ⚠️ Altın Zincir 40cm   │  │
│    ├ Kargo      │  │ ₺1,299 - Beklemede     │ │    3 adet kaldı        │  │
│    └ E-posta    │  │                         │ │                         │  │
│                 │  │ #ZNS-2026-000233       │ │ ⚠️ Gümüş Charm Set     │  │
│  📄 Sayfalar    │  │ ₺2,450 - Onaylandı     │ │    5 adet kaldı        │  │
│                 │  │                         │ │                         │  │
│                 │  │ [Tümünü Gör →]          │ │ [Stok Yönetimi →]      │  │
│                 │  └─────────────────────────┘ └─────────────────────────┘  │
│                 │                                                           │
└─────────────────┴───────────────────────────────────────────────────────────┘
```

---

## 📦 Product Management

### Product List View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ÜRÜNLER                                          [+ Yeni Ürün Ekle]         │
├─────────────────────────────────────────────────────────────────────────────┤
│ [🔍 Ürün ara...]  [Kategori ▼]  [Parça Tipi ▼]  [Durum ▼]  [Stok ▼]        │
├─────────────────────────────────────────────────────────────────────────────┤
│ ☐ │ Görsel │ Ürün Adı           │ SKU      │ Tip     │ Fiyat  │ Stok │ Duru│
├───┼────────┼────────────────────┼──────────┼─────────┼────────┼──────┼─────┤
│ ☐ │ [📷]   │ Altın Halat Zincir │ ZNS-C001 │ Zincir  │ ₺1,299 │ 45   │ ✅  │
│ ☐ │ [📷]   │ Gümüş İnce Zincir  │ ZNS-C002 │ Zincir  │ ₺599   │ 32   │ ✅  │
│ ☐ │ [📷]   │ Kalp Charm         │ ZNS-H001 │ Charm   │ ₺299   │ ⚠️ 3 │ ✅  │
│ ☐ │ [📷]   │ Yıldız Charm       │ ZNS-H002 │ Charm   │ ₺249   │ 0    │ ❌  │
│ ☐ │ [📷]   │ Lobster Kilit      │ ZNS-L001 │ Kilit   │ ₺149   │ 78   │ ✅  │
├─────────────────────────────────────────────────────────────────────────────┤
│ Seçili (0)  [Toplu Düzenle ▼]                    ◀ 1 2 3 ... 12 ▶  50/sayfa│
└─────────────────────────────────────────────────────────────────────────────┘
```

### Product Edit Form

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ÜRÜN DÜZENLE: Altın Halat Zincir                    [Kaydet] [Önizle] [←]  │
├───────────────────────────────────────┬─────────────────────────────────────┤
│                                       │                                     │
│  TEMEL BİLGİLER                       │  GÖRSELLER                          │
│  ─────────────────                    │  ──────────                         │
│                                       │  ┌─────────────────────────────────┐│
│  Ürün Adı (TR)*                       │  │ [Ana Görsel]                    ││
│  [Altın Halat Zincir................] │  │                                 ││
│                                       │  │  ┌───┐ ┌───┐ ┌───┐ ┌───┐      ││
│  Ürün Adı (EN)                        │  │  │ + │ │ G2│ │ G3│ │ G4│      ││
│  [Gold Rope Chain...................] │  │  └───┘ └───┘ └───┘ └───┘      ││
│                                       │  └─────────────────────────────────┘│
│  SKU*               Slug*             │                                     │
│  [ZNS-C001]         [altin-halat-...] │  Builder Önizleme Görseli (PNG)    │
│                                       │  ┌─────────────────────────────────┐│
│  Açıklama (TR)                        │  │ [Şeffaf PNG yükle]              ││
│  [Bu zarif halat zincir, 14 ayar     ]│  └─────────────────────────────────┘│
│  [altından el işçiliğiyle üretilmiş. ]│                                     │
│                                       │  FİZİKSEL ÖZELLİKLER                │
│  Açıklama (EN)                        │  ─────────────────                  │
│  [This elegant rope chain is handcr. ]│                                     │
│                                       │  Ağırlık (g)   Uzunluk (mm)         │
│  KATEGORİ VE TİP                      │  [2.5]         [450]                │
│  ─────────────────                    │                                     │
│  Kategori*          Parça Tipi*       │  Genişlik (mm) Yükseklik (mm)       │
│  [Kolyeler ▼]       [Zincir ▼]        │  [2.0]         [2.0]                │
│                                       │                                     │
│  Uyumluluk Grubu                      │  STOK YÖNETİMİ                      │
│  [small-chains ▼]                     │  ─────────────                      │
│                                       │                                     │
│  FİYATLANDIRMA                        │  Stok Miktarı*  Düşük Stok Uyarısı  │
│  ───────────────                      │  [45]           [5]                 │
│  Satış Fiyatı*      Karşılaştırma     │                                     │
│  [₺1,299.00]        [₺1,499.00]       │  ☑ Stok Takibi Yap                  │
│                                       │  ☐ Ön Sipariş Kabul Et              │
│  Maliyet Fiyatı     Para Birimi       │                                     │
│  [₺650.00]          [TRY ▼]           │  DURUM                              │
│                                       │  ──────                             │
│  MALZEME & RENKLERİ                   │  [● Aktif ▼]                        │
│  ─────────────────                    │                                     │
│  Malzeme*           Renk              │  ☑ Öne Çıkan Ürün                   │
│  [14K Altın ▼]      [Altın...]        │  ☐ Yeni Ürün Etiketi                │
│                                       │                                     │
│  Kaplama                              │  YAYINLAMA                          │
│  [Parlak ▼]                           │  ──────────                         │
│                                       │  Yayın Tarihi                       │
│                                       │  [2026-02-03 ▼]                     │
│                                       │                                     │
├───────────────────────────────────────┴─────────────────────────────────────┤
│                                                                             │
│  SEO AYARLARI                                                               │
│  ───────────                                                                │
│  Meta Başlık (TR)                     Meta Başlık (EN)                      │
│  [Altın Halat Zincir 45cm | Zens]     [Gold Rope Chain 45cm | Zens]         │
│                                                                             │
│  Meta Açıklama (TR)                   Meta Açıklama (EN)                    │
│  [14 ayar altın halat zincir...]      [14K gold rope chain...]              │
│                                                                             │
│  Anahtar Kelimeler                                                          │
│  [altın, zincir, kolye, 14K, halat]                                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Compatibility Management

### Compatibility Rules

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ UYUMLULUK KURALLARI                              [+ Yeni Kural Ekle]        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ AÇIKLAMA                                                                │ │
│ │ Bu kurallar, takı oluşturucuda hangi parçaların birlikte               │ │
│ │ kullanılabileceğini belirler.                                           │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ [Kaynak Tip ▼]  [Hedef Tip ▼]  [Kural Tipi ▼]  [Grup ▼]                    │
├─────────────────────────────────────────────────────────────────────────────┤
│ ID   │ Kaynak   │ Hedef    │ Tip        │ Grup          │ Öncelik │ Durum  │
├──────┼──────────┼──────────┼────────────┼───────────────┼─────────┼────────┤
│ R001 │ Zincir   │ Charm    │ ✅ Uyumlu  │ small-chains  │ 10      │ Aktif  │
│ R002 │ Zincir   │ Charm    │ ❌ Uyumsuz │ large-chains  │ 10      │ Aktif  │
│ R003 │ Zincir   │ Kilit    │ ✅ Uyumlu  │ -             │ 5       │ Aktif  │
│ R004 │ Charm    │ Bağlantı │ ⚠️ Zorunlu │ -             │ 15      │ Aktif  │
│ R005 │ Zincir   │ Charm    │ 💡 Önerilen│ gold-set      │ 1       │ Aktif  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                          ◀ 1 2 3 ▶         │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Rule Creation Modal

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ YENİ UYUMLULUK KURALI                                              [✕]     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  KAYNAK VE HEDEF                                                            │
│  ────────────────                                                           │
│                                                                             │
│  Kaynak Parça Tipi*              Hedef Parça Tipi*                          │
│  [Zincir ▼]                      [Charm ▼]                                  │
│                                                                             │
│  KURAL TİPİ*                                                                │
│  ───────────                                                                │
│  ○ ✅ Uyumlu    - Bu parçalar birlikte kullanılabilir                       │
│  ● ❌ Uyumsuz   - Bu parçalar birlikte kullanılamaz                         │
│  ○ ⚠️ Zorunlu   - Kaynak seçildiğinde hedef zorunlu                         │
│  ○ 💡 Önerilen  - Sistem önerir ama zorunlu değil                           │
│                                                                             │
│  UYUMLULUK GRUBU                                                            │
│  ────────────────                                                           │
│  [large-chains ▼]  ☐ Tüm gruplar için geçerli                               │
│                                                                             │
│  EK KOŞULLAR (JSON)                                                         │
│  ──────────────────                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ {                                                                      │ │
│  │   "sameMaterial": true,                                                │ │
│  │   "sizeMatch": true                                                    │ │
│  │ }                                                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  KULLANICI MESAJI                                                           │
│  ─────────────────                                                          │
│  Türkçe                                                                     │
│  [Bu charm büyük zincirlerle uyumlu değil.]                                 │
│                                                                             │
│  English                                                                    │
│  [This charm is not compatible with large chains.]                          │
│                                                                             │
│  ÖNCELİK                          DURUM                                     │
│  [10]  (Yüksek = önce kontrol)    [● Aktif ▼]                               │
│                                                                             │
│                                   [İptal]  [Kaydet]                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Compatibility Groups

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ UYUMLULUK GRUPLARI                               [+ Yeni Grup Ekle]         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ small-chains                                                     [✏️][🗑️]│ │
│ ├─────────────────────────────────────────────────────────────────────────┤ │
│ │ Açıklama: İnce ve küçük bağlantılı zincirler                           │ │
│ │ Özellikler: { size: "small", connectorType: "spring" }                 │ │
│ │ Atanmış Ürünler: 12                                                     │ │
│ │ İlgili Kurallar: 4                                                      │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ large-chains                                                     [✏️][🗑️]│ │
│ ├─────────────────────────────────────────────────────────────────────────┤ │
│ │ Açıklama: Kalın ve büyük bağlantılı zincirler                          │ │
│ │ Özellikler: { size: "large", connectorType: "lobster" }                │ │
│ │ Atanmış Ürünler: 8                                                      │ │
│ │ İlgili Kurallar: 3                                                      │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ delicate-charms                                                  [✏️][🗑️]│ │
│ ├─────────────────────────────────────────────────────────────────────────┤ │
│ │ Açıklama: İnce zincirler için uygun küçük charmlar                     │ │
│ │ Özellikler: { weight: "light", attachment: "small-ring" }              │ │
│ │ Atanmış Ürünler: 24                                                     │ │
│ │ İlgili Kurallar: 6                                                      │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📋 Order Management

### Order List

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ SİPARİŞLER                                        [📥 Dışa Aktar]           │
├─────────────────────────────────────────────────────────────────────────────┤
│ [🔍 Sipariş ara...]  [Durum ▼]  [Tarih ▼]  [Ödeme ▼]                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 🟡 #ZNS-2026-000234                              3 Şubat 2026, 14:32    │ │
│ ├─────────────────────────────────────────────────────────────────────────┤ │
│ │ Müşteri: Ayşe Yılmaz (ayse@email.com)                                  │ │
│ │ Ürünler: 3 ürün                                                         │ │
│ │ Toplam: ₺1,847.00                                                       │ │
│ │                                                                         │ │
│ │ Durum: [Beklemede ▼]  Ödeme: ✅ Alındı                                  │ │
│ │                                                                         │ │
│ │ [Detay Görüntüle]  [Kargoya Ver]  [Fatura]                             │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 🟢 #ZNS-2026-000233                              3 Şubat 2026, 11:15    │ │
│ ├─────────────────────────────────────────────────────────────────────────┤ │
│ │ Müşteri: Mehmet Kaya (mehmet@email.com)                                │ │
│ │ Ürünler: 1 ürün (Özel Tasarım)                                         │ │
│ │ Toplam: ₺2,450.00                                                       │ │
│ │                                                                         │ │
│ │ Durum: [Kargoda ▼]  Ödeme: ✅ Alındı  Kargo: 🚚 789456123              │ │
│ │                                                                         │ │
│ │ [Detay Görüntüle]  [Takip]  [Fatura]                                   │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 🔴 #ZNS-2026-000232                              2 Şubat 2026, 16:45    │ │
│ ├─────────────────────────────────────────────────────────────────────────┤ │
│ │ Müşteri: Zeynep Demir (zeynep@email.com)                               │ │
│ │ Ürünler: 2 ürün                                                         │ │
│ │ Toplam: ₺899.00                                                         │ │
│ │                                                                         │ │
│ │ Durum: [İptal Edildi]  Ödeme: 🔄 İade Edildi                           │ │
│ │                                                                         │ │
│ │ [Detay Görüntüle]                                                       │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                    ◀ 1 2 3 ... 45 ▶        │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Order Detail

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ SİPARİŞ #ZNS-2026-000234                                    [← Geri]       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DURUM: 🟡 Beklemede                                                        │
│  ─────────────────────────────────────────────────                          │
│  [Beklemede] → [Onaylandı] → [Hazırlanıyor] → [Kargoda] → [Teslim Edildi]  │
│       ●            ○              ○              ○              ○           │
│                                                                             │
│  [Durumu Güncelle ▼]  [Kargoya Ver]  [İptal Et]  [İade İşlemi]             │
│                                                                             │
├───────────────────────────────────────┬─────────────────────────────────────┤
│                                       │                                     │
│  MÜŞTERİ BİLGİLERİ                    │  TESLİMAT ADRESİ                    │
│  ─────────────────                    │  ───────────────                    │
│  Ayşe Yılmaz                          │  Ev                                 │
│  ayse@email.com                       │  Ayşe Yılmaz                        │
│  +90 532 123 45 67                    │  Bağdat Caddesi No:123 D:4          │
│                                       │  Kadıköy, İstanbul                  │
│  [Müşteri Profilini Görüntüle]        │  34710                              │
│                                       │                                     │
├───────────────────────────────────────┴─────────────────────────────────────┤
│                                                                             │
│  SİPARİŞ ÖĞELERİ                                                            │
│  ───────────────                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ [📷] Altın Halat Zincir 45cm                                         │   │
│  │     SKU: ZNS-C001 | Adet: 1                                          │   │
│  │     Birim Fiyat: ₺1,299.00                      Toplam: ₺1,299.00    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ [📷] Kalp Charm                                                       │   │
│  │     SKU: ZNS-H001 | Adet: 1                                          │   │
│  │     Birim Fiyat: ₺299.00                        Toplam: ₺299.00      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ [📷] Lobster Kilit                                                    │   │
│  │     SKU: ZNS-L001 | Adet: 1                                          │   │
│  │     Birim Fiyat: ₺149.00                        Toplam: ₺149.00      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ÖDEME ÖZETİ                          │  SİPARİŞ GEÇMİŞİ                    │
│  ─────────────                        │  ───────────────                    │
│  Ara Toplam:           ₺1,747.00      │  3 Şub 14:32 - Sipariş oluşturuldu │
│  Kargo:                Ücretsiz       │  3 Şub 14:33 - Ödeme alındı        │
│  İndirim (ZENS10):     -₺100.00       │                                     │
│  ────────────────────────────         │                                     │
│  Toplam:               ₺1,647.00      │                                     │
│                                       │                                     │
│  Ödeme Yöntemi: Kredi Kartı           │                                     │
│  Ödeme Durumu: ✅ Başarılı            │                                     │
│  İşlem ID: iyz_123456789              │                                     │
│                                       │                                     │
│  MÜŞTERİ NOTU                         │  DAHİLİ NOT                         │
│  ─────────────                        │  ───────────                        │
│  "Hediye paketi lütfen"               │  [Not ekle...]                      │
│                                       │                                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Analytics Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ANALİTİK                              [Son 7 Gün ▼]  [📥 Rapor İndir]       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ Toplam Gelir │  │ Sipariş      │  │ Ortalama     │  │ Dönüşüm      │    │
│  │              │  │ Sayısı       │  │ Sepet        │  │ Oranı        │    │
│  │ ₺156,780     │  │ 234          │  │ ₺670         │  │ 3.2%         │    │
│  │ ↑ 12% önceki │  │ ↑ 8%         │  │ ↑ 5%         │  │ ↑ 0.4%       │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                       SATIŞ TRENDİ                                  │    │
│  │  ₺25K ┐                                                             │    │
│  │       │                    ╭───╮                                    │    │
│  │  ₺20K ┤              ╭───╯     ╰──╮                                │    │
│  │       │         ╭───╯              ╰──╮                            │    │
│  │  ₺15K ┤    ╭───╯                       ╰───╮                       │    │
│  │       │───╯                                 ╰───                    │    │
│  │  ₺10K ┤                                                             │    │
│  │       └───────────────────────────────────────────────────────────  │    │
│  │         Pzt   Sal   Çar   Per   Cum   Cts   Paz                     │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │ EN ÇOK SATAN ÜRÜNLER          │  │ KATEGORİ DAĞILIMI                 │  │
│  │                               │  │                                   │  │
│  │ 1. Altın Halat Zincir   45x  │  │        Zincirler ████████░ 42%    │  │
│  │ 2. Kalp Charm           38x  │  │        Charmlar  ██████░░░ 31%    │  │
│  │ 3. Gümüş İnce Zincir    32x  │  │        Kilitler  ███░░░░░░ 15%    │  │
│  │ 4. Yıldız Charm         28x  │  │        Diğer     ██░░░░░░░ 12%    │  │
│  │ 5. Lobster Kilit        25x  │  │                                   │  │
│  │                               │  │                                   │  │
│  │ [Tümünü Gör →]               │  │                                   │  │
│  └───────────────────────────────┘  └───────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │ BUILDER KULLANIMI             │  │ TRAFİK KAYNAKLARI                 │  │
│  │                               │  │                                   │  │
│  │ Başlatılan: 1,234             │  │ Direkt         ████████░ 45%     │  │
│  │ Tamamlanan: 456 (37%)         │  │ Organik        █████░░░░ 28%     │  │
│  │ Sepete Eklenen: 234           │  │ Sosyal Medya   ███░░░░░░ 15%     │  │
│  │ Satın Alınan: 89              │  │ Reklam         ██░░░░░░░ 12%     │  │
│  │                               │  │                                   │  │
│  │ En Popüler Kombinasyon:       │  │                                   │  │
│  │ Zincir + Charm + Kilit (67%)  │  │                                   │  │
│  └───────────────────────────────┘  └───────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ Settings Management

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ AYARLAR                                                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  GENEL AYARLAR                                                              │
│  ──────────────                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Mağaza Adı                                                             │ │
│  │ [Zens Aksesuar...................................]                     │ │
│  │                                                                        │ │
│  │ E-posta Adresi                    Telefon                              │ │
│  │ [info@zensaksesuar.com]           [+90 212 XXX XX XX]                  │ │
│  │                                                                        │ │
│  │ Para Birimi              Varsayılan Dil                                │ │
│  │ [TRY - Türk Lirası ▼]    [Türkçe ▼]                                    │ │
│  │                                                                        │ │
│  │ Ücretsiz Kargo Limiti                                                  │ │
│  │ [₺500]  (Bu tutarın üzerinde ücretsiz kargo)                           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ÖDEME AYARLARI                                                             │
│  ───────────────                                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Albaraka Sanal POS                                       [● Aktif]     │ │
│  │ Merchant ID: ********************************                          │ │
│  │ Terminal ID: ********************************                          │ │
│  │ [Test Modu ▼]  [Bağlantıyı Test Et]                                    │ │
│  ├────────────────────────────────────────────────────────────────────────┤ │
│  │ 3D Secure                                                [● Aktif]     │ │
│  │ (Güvenli ödeme için zorunlu)                                           │ │
│  ├────────────────────────────────────────────────────────────────────────┤ │
│  │ Taksit Seçenekleri                                                     │ │
│  │ ☑ 3 Taksit  ☑ 6 Taksit  ☑ 9 Taksit  ☐ 12 Taksit                       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  KARGO AYARLARI                                                             │
│  ───────────────                                                            │ │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ DHL                                                      [● Aktif]     │ │
│  │ Account No: ************                                               │ │
│  │ [Yapılandır]                                                           │ │
│  ├────────────────────────────────────────────────────────────────────────┤ │
│  │ Standart Kargo Ücreti         Ekspres Kargo Ücreti                     │ │
│  │ [₺29.90]                      [₺49.90]                                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  E-POSTA AYARLARI                                                           │
│  ─────────────────                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ☑ Sipariş onayı e-postası gönder                                       │ │
│  │ ☑ Kargo bildirimi gönder                                               │ │
│  │ ☑ Teslim bildirimi gönder                                              │ │
│  │ ☑ Yorum hatırlatması gönder (teslimat sonrası 7 gün)                   │ │
│  │                                                                        │ │
│  │ [E-posta Şablonlarını Düzenle]                                         │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│                                                       [Değişiklikleri Kaydet]│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔒 Admin Security

### Admin Access Control

```typescript
// Admin role-based access control

enum AdminRole {
  SUPER_ADMIN = 'SUPER_ADMIN',  // Full access
  ADMIN = 'ADMIN',              // Most features
  MANAGER = 'MANAGER',          // Orders, inventory
  SUPPORT = 'SUPPORT',          // Read-only, order status
}

const permissions = {
  products: {
    view: [SUPER_ADMIN, ADMIN, MANAGER, SUPPORT],
    create: [SUPER_ADMIN, ADMIN],
    edit: [SUPER_ADMIN, ADMIN],
    delete: [SUPER_ADMIN],
  },
  orders: {
    view: [SUPER_ADMIN, ADMIN, MANAGER, SUPPORT],
    update: [SUPER_ADMIN, ADMIN, MANAGER],
    cancel: [SUPER_ADMIN, ADMIN],
    refund: [SUPER_ADMIN],
  },
  compatibility: {
    view: [SUPER_ADMIN, ADMIN, MANAGER],
    edit: [SUPER_ADMIN, ADMIN],
  },
  settings: {
    view: [SUPER_ADMIN],
    edit: [SUPER_ADMIN],
  },
  analytics: {
    view: [SUPER_ADMIN, ADMIN, MANAGER],
    export: [SUPER_ADMIN, ADMIN],
  },
};
```

### Admin Activity Logging

```typescript
// Log all admin actions
const adminActions = [
  'admin.login',
  'admin.logout',
  'admin.product.create',
  'admin.product.update',
  'admin.product.delete',
  'admin.order.update',
  'admin.order.cancel',
  'admin.order.refund',
  'admin.compatibility.create',
  'admin.compatibility.update',
  'admin.settings.update',
  'admin.user.update',
];

// All actions logged with:
// - Admin user ID
// - Action type
// - Entity affected
// - Before/after data
// - IP address
// - Timestamp
```
