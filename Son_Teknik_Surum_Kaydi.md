# v0.69j-vertical-expand
Aktif panelde isteğe bağlı 42 modlu ek düşey çözüm. Son açık grup dışarıda tutulur. Fiziksel çubuk bazında bileşen farkı ve uç kimlikleri eklenmiştir. Uzun sürebilen bu işlem başlangıçta kapalıdır.

Altı sentetik referansta 576 uç istasyonunun küme değerleri kontrol edildi. Tüm çubuklar için tam pozitif spektruma göre en büyük normalize farklar aşağıdadır.

| Model | İlk 10 mod | Son kapalı mod | Son fark |
|---|---:|---:|---:|
| R1 | %13,24 | 39 | %0,0000075 |
| L1 | %16,56 | 41 | %0,0040 |
| R5 | %3,42 | 41 | %2,81 |
| W2-equal | %99,21 | 41 | %7,35 |
| W2-centered | %97,53 | 40 | %0,069 |
| W2-offset | %10,12 | 40 | %0,058 |

L1 için ilk kapalı karşılaştırma 13. moddur. Başlangıçta sayfaya eklenmemiş test panelindeki seçim etkinleşmedi. Test düzeltildi ve genişletme açık iki, kapalı iki mobil Chromium senaryosu geçti. Altı global regresyon ve küme sınır denetimleri geçti.

42 mod çözücü sınırıdır. Kalan farklar nedeniyle kesin yakınsama, yönetmelik yeterliliği ve tasarım onayı verilmez. Gerçek proje, fiziksel iOS ve ideCAD eş model karşılaştırması açık.
