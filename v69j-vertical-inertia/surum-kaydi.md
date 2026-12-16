## MiniCad 8 · v0.69j-vertical-inertia

Çevrimdışı doğrulama modülünde tam modal çözüm gerektirmeyen LDLᵀ sayımı, yaklaşık özuzay sapma payı ve bloklu istasyon hesabı eklendi. Altı modelde 12 kesim ve 6.912 uç bileşeni karşılaştırması geçti. 134 sentetik sayım ve 54 açı testi geçti. İlk denemede yuvarlama asimetrisi reddedildi. Ölçekli simetri toleransıyla test tekrarlandı.

256 serbestlik ve 2048 satır örneğinde 32 satırlık bloklarla izlenen tepe tahsis 13,37 MB düzeyinden 2,84 MB düzeyine indi. Ölçüm Python tracemalloc ile girdi oluşturulduktan sonra yapıldı. Fiziksel iOS cihazı ölçülmedi.

Tutulan modların yanıt farkı hâlâ tam referansla ölçülüyor. %1 araştırma eşiğini son kesimde yalnız R1’deki 120 bileşen karşıladı. Aktif uygulama review sürümünde korundu. Bağımsız eş model, standart teyidi ve kesin tasarım aktarımı açık geliştirme konularıdır. Tasarım kilidi korunuyor.
