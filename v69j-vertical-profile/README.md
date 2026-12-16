# Düşey yanıt çözücülerinin süreç maliyeti

Linux üzerinde Python 3.11, NumPy, SciPy, Playwright ve Chromium gerekir. Bu dizinde aşağıdaki komutlarla yeni bir ölçüm alınabilir.

```sh
python -B benchmark.py > local.jsonl
python summarize.py local.jsonl
```

Altı model için tarayıcıdan alınan son kapalı modal kesim, istasyonlar, matrisler ve yük vektörü geçici bir NPZ dosyasında iki yönteme aynen verilir. Her çözüm ayrı bir Python sürecinde çalışır. Sıra yoğun, seyrek, seyrek, yoğun, yoğun, seyrektir. Her modelde toplam altı sonuç ilk yoğun çözümün eksik mod sınırı ile karşılaştırılır. Bağıl tolerans 1e-7, mutlak tolerans 1e-9 alınır. Tasarım ve birleşim kilitleri doğrulanır.

runs.jsonl ham sonuçları, results.md üç tekrarın medyanlarını içerir. SD indirgenmiş serbestlik sayısıdır. beforeKiB veri yükleme sonundaki VmRSS, peakKiB süreç başlangıcından değerlendirme sonuna kadar Linux VmHWM değeridir. Süre yalnız assess çağrısını kapsar. Süreç belleği Python, kütüphaneler ve girdileri de içerir. Tarayıcı, ana test süreci ve geçici dosyalar kapsam dışıdır. BLAS iş parçacığı sayısı birle sınırlandırılır.

Üç tekrar donanımlar arası kıyas veya istatistiksel güvence sağlamaz. Test performans eşiği dayatmaz. Fiziksel iOS ve mobil tarayıcı maliyeti ayrıca ölçülmelidir. Yeni bir çözücü otomatik olarak seçilmez.
