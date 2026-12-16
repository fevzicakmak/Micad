## MiniCad 8 · v0.69j-vertical-profile

Altı modelin son kapalı kesimlerinde yoğun ve seyrek çözücüler 36 ayrı Linux sürecinde ölçüldü. Tüm eksik mod sınırları ilk yoğun çözümle sayısal tolerans içinde eşleşti.

Üç tekrarın medyanında seyrek yöntem altı modelin tamamında daha uzun sürdü. Tepe bellek farkı her modelde %1’in altında kaldı. W2-equal örneğinde seyrek yöntemin tepe belleği biraz yükseldi. Bu ölçümlere dayanarak otomatik çözücü seçimi etkinleştirilmedi.

Süre yalnız değerlendirme çağrısını, tepe bellek ise çözüm sürecini kapsar. Mobil tarayıcı ve fiziksel iOS ölçümü yapılmadı. Aktif uygulama review sürümünde kaldı. Kesin tasarım ve birleşim aktarımı kapalı.

| Model | SD | Yoğun MiB | Seyrek MiB | Yoğun sn | Seyrek sn |
|---|---:|---:|---:|---:|---:|
| R1 | 546 | 66.211 | 66.164 | 0.097 | 0.109 |
| L1 | 1204 | 135.945 | 134.781 | 0.775 | 0.860 |
| R5 | 1014 | 115.125 | 115.070 | 0.718 | 0.754 |
| W2-equal | 1240 | 142.469 | 142.559 | 0.899 | 0.905 |
| W2-centered | 1216 | 138.215 | 138.129 | 0.851 | 0.859 |
| W2-offset | 1192 | 135.445 | 135.094 | 0.799 | 0.804 |
