# Düşey hesap için süre ve çıktı sınırları
Aktif düşey tanı panelinde çalışma süresi, süre sınırı ve işlem sonunda JSON boyutu görünür. Her 500 ms'de ve Worker iletilerinde proje özeti, panel bağlantısı ve geçen süre kontrol edilir. Giriş düzenleme ve İptal düğmesi beklemeden işlemi durdurur. Sonlandırma sırasında zamanlayıcı ve Worker URL'si bırakılır. Eski iletiler oturum kimliğiyle reddedilir. Tarayıcı arka planda zamanlayıcıları yavaşlatırsa kontrol gecikebilir.

180 saniye ve 64 MiB, bu deneysel sürüm için seçilmiş çalışma ve JSON çıktı sınırlarıdır. Cihaz RAM sınırı veya mühendislik kabul ölçütü değildir. Çok büyük geçerli bir model de bu sınırları aşabilir. Sonuç kırpılmaz. Hata halinde indirme kapalıdır.

Worker, düz veri yapısını yaklaşık 65.536 UTF-16 birimlik bölümler halinde Blob parçalarına dönüştürür. Tek bir uzun metin bu büyüklüğü aşabilir. Sınır gerçek UTF-8 bayt sayısına uygulanır. Sonuç ağacı, matrisler ve ekran özeti ayrıca bellek kullanır. Fiziksel cihazda tepe bellek ölçülmedi.

## Doğrulama
python build.py önceki tail motorunu ve v69j-vertical-worker/ranges.json bildirim listesini kullanır. Betik metni yeniden biçimlendirilmemelidir. Komutlar .github/workflows/vertical-budget.yml içinde.

- package_test.cjs 40.000 satırla UTF-8 eşitliği, tam bayt sınırı, bir bayt aşım ve döngü reddini sınar.
- limits_test.py takılı kalan bir Worker taklidiyle proje değişikliği, panel kapatma ve testte 800 ms'ye indirilen zaman aşımını denetler.
- worker_test.py gerçek Worker ile iptal, altı aşama, eşzamanlı çözüme göre tam JSON eşitliği ve proje güvenliğini denetler.
- Fiziksel iPhone ve iPad üzerinde süre ve bellek kalibrasyonu açık. Hesap motoru ve mühendislik kilitleri korunur.
