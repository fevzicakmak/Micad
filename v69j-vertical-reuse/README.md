# Analiz içinde ortak matris ayrışımları

reuse.assess önceki bands.assess ile aynı girdileri ve sonuç alanlarını kullanır. K ve M doğrulaması, rijitlik Cholesky çarpanı, dönüştürülmüş modal baz, kütlesiz yönler, kesim ve Ritz artığı bir çağrı içinde paylaşılır. Model veya çağrılar arasında saklanan çarpan yoktur. Üç farklı frekans kaydırmasının her biri ayrı çözülür. Her kaydırmanın çarpanı bir sonraki hesaplanmadan bırakılır. İstasyonlar 32 satırlık bloklar halinde işlenir.

## Tekrarlama

Linux üzerinde Python 3.11, NumPy, SciPy, Playwright ve Chromium gerekir. Bu klasörde aşağıdaki komutlar çalıştırılır.

```sh
export OPENBLAS_NUM_THREADS=1
python -B counts.py
python -B invalid.py
python -B parity.py
python -B synthetic.py
python -B compare.py
python -B benchmark.py > local.jsonl
python summarize.py local.jsonl
```

counts.py doğrudan K üzerinde yapılan Cholesky ve kaydırılmış LDLᵀ çağrılarını sayar. Aynı K nesnesinde bir katsayı değişince hesap yeniden yapılır. parity.py önceki yoğun yöntemle sonuç alanlarını karşılaştırır. compare.py altı modelde iki kesimi tam özçözümle denetler.

## Ölçüm kapsamı

results.md tablosunda SD indirgenmiş serbestlik sayısıdır. Yoğun sütunları önceki bands, Ortak sütunları reuse yöntemidir. Her modelin son kapalı kesimi için her yöntem üç ayrı süreçte çalışır. İlk yoğun çözüme göre altı çıktı dizisi 1e-7 bağıl ve 1e-9 mutlak toleransla karşılaştırılır. Ham veriler runs.jsonl içindedir. Süre yalnız assess çağrısını, Linux VmHWM ise sürecin başlangıcından çağrı sonuna kadarki tepe belleği kapsar. Tarayıcı ve ana süreç ölçüm dışındadır. İşlemci ve işletim sistemi koşulları sonuçları etkiler.

Bu çalışma MASTER düşey test spektrumu ve %5 sönüm için çevrimdışı doğrulama kapsamındadır. Fiziksel iOS testi, yönetmelik teyidi ve işaretli yük eşlemesi açık kalır. Tasarım kilitleri korunur.
