# Arka planda düşey analiz
Aktif proje düşey modal tanı panelinde önceki hesap düğmesini kullanın. İptal çalışan Web Worker işlemini sonlandırır. İlerleme çubuğu proje, analitik ağ, düşey modlar, yerel ağlar ve ek modlar, yerel denetimler ve paketleme aşamalarını gösterir. Adımlar eşit süreli değildir.

Worker kendi proje kopyasıyla çalışır. Sonuç gelince ve indirme sırasında güncel proje ile giriş özeti tekrar doğrulanır. Girdi değişikliği bekleyen işi iptal eder. İşlem sonlandığında Worker kapatılır, kaynak URL'si bırakılır. Tam JSON Worker içinde Blob olarak hazırlanır. Ana iş parçacığına özet ve indirme paketi gönderilir. Web Worker veya Blob betiklerini engelleyen ortamlarda hesap reddedilir. Tasarım izinleri kapalıdır.

## Derleme
python build.py önceki tail HTML dosyasının kaynak özetini doğrular. ranges.json motor bildirimlerini ve etkin hesap fonksiyonu değişikliğini JavaScript UTF-16 indisleriyle belirtir. DOM kurulumu, otomatik kayıt ve kullanıcı arayüzü başlatma ifadeleri Worker'a girmez. Bildirim listesi değişirse Acorn 8.15.0 ile node ranges.cjs çalıştırılarak yeniden üretilebilir. Normal derleme için Node bağımlılığı yoktur.

Paket motorun ortak satırlarını ikinci kez yazmak yerine ana betikten dilimler ile alır. Derleme, yeniden oluşturulan Worker kaynağının birebir eşitliğini denetler. Oluşturulan HTML üzerinde betik metnini değiştiren küçültme veya düzenleme yapmayın. Değişiklikleri kaynaklara uygulayıp yeniden derleyin.

## Doğrulama
Komutlar .github/workflows/vertical-worker.yml içindedir. worker_test.py gerçek Worker ile iptal, giriş değişimi, geçersiz proje, aşama sırası, indirme, tasarım kilidi, Worker desteği yokluğu ve eşzamanlı motorla JSON eşitliğini sınar. live.py genişletme açık ve kapalı panel senaryolarını çalıştırır. 20 m örnek sayfa içindeki sentetik açıklığı aynı karakter sayısında 2e3 cm olarak değiştirir. Bellek üst sınırı fiziksel cihazda ölçülmedi.
