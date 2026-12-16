## MiniCad 8 · v0.69j-vertical-reuse

Çevrimdışı düşey yanıt denetiminde aynı çağrı içinde rijitlik ve modal baz yeniden kullanılıyor. Rijitlik Cholesky çağrıları altıdan bire, kaydırılmış LDLᵀ çağrıları üçten ikiye indi. Model değişiklikleri arasında veri saklanmıyor.

Altı modelde 36 bağımsız Linux sürecinin üçer tekrarlı ölçümlerinde önceki yoğun yönteme göre medyan değerlendirme süresi %21,88–57,32 kısaldı. Tepe bellek %0,44–1,43 azaldı. En küçük modeldeki yüksek hız farkı diğer modellere genellenemez. 162 sentetik eşdeğerlik senaryosunda en büyük mutlak fark yaklaşık 4,09×10⁻¹⁴ oldu.

Ölçüm yalnız çevrimdışı doğrulama içindir. Fiziksel iOS ölçümü yoktur. Uygulama review sürümünde kaldı. İşaretli yük eşlemesi ve standart teyidi açık. Kesin tasarım ve birleşim aktarımı kapalı.

| Model | SD | Yoğun MiB | Ortak MiB | Yoğun sn | Ortak sn |
|---|---:|---:|---:|---:|---:|
| R1 | 546 | 66.789 | 65.832 | 0.144 | 0.061 |
| L1 | 1204 | 136.254 | 134.684 | 0.716 | 0.506 |
| R5 | 1014 | 115.266 | 114.297 | 0.659 | 0.499 |
| W2-equal | 1240 | 142.645 | 141.223 | 0.914 | 0.714 |
| W2-centered | 1216 | 139.406 | 138.031 | 0.899 | 0.637 |
| W2-offset | 1192 | 135.547 | 134.945 | 0.927 | 0.688 |

Altı model ve iki kesimde 6.912 uç bileşeni tam spektrum karşılaştırmasından geçti. Son kesimde toplam %1 araştırma eşiğini karşılayan bileşen sayısı 168 olarak kaldı.
