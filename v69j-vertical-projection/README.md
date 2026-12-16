# Düşey modlarda kütlesiz yönlerin ayrılması

Python 3.11, NumPy, SciPy ve Chromium ile Playwright gerekir. Bu klasörde python invalid.py, python synthetic.py ve python compare.py çalıştırılır. CHROMIUM_PATH tarayıcı yolunu belirleyebilir. Testler review model verilerini ve bound sürümünün önceki koşullu sınırını kullanır.

## Yöntem

K = LLᵀ için A = L⁻¹ML⁻ᵀ tanımlanır. M’nin pozitif özdeğerlerine ait D sütunlarından P = orth(L⁻¹D) bulunur. P, A'nın pozitif özuzayını kapsar. Yük ve istasyon operatörleri önce bu uzaya, sonra tutulan modların dik tümleyenine izdüşürülür. Önceki Cauchy–Schwarz sınırı bu iki artık normun çarpımıyla hesaplanır. Spektral tavan altı örnekte 0,8g alınmıştır.

Varsayılan beklenen kütle rankı sıfır olmayan satır sayısıdır. Döndürülmüş tekil sistemlerde rank ayrıca verilmelidir. Sentetik testler bilinen rankı, proje karşılaştırmaları bağımsız genelleştirilmiş özçözümün pozitif mod sayısını kullanır. Sayısal eşik n ε λmax olup eşik ile on katı arasındaki belirsiz bölge ve rank uyuşmazlığı hesabı durdurur. Her iki çözümün aynı çok küçük modu kaybetmesi bu yöntemle dışlanamaz.

Tarayıcı modları K metriğinde ortonormalleştirilir. Q dönüştürülen baz, R = QᵀAQ ve E referans bazıdır. Ölçülen sapma ‖(I−EEᵀ)Q‖F değeridir. Artık normu ‖AQ−QR‖F, R’nin en küçük özdeğeri ile ilk dışlanan referans özdeğeri arasındaki pozitif farka bölünerek sapma sınırı hesaplanır. Pozitif fark yoksa kontrol durur.

## Sonuçların yorumu

comparison.log iki kesim için sapmayı, sınırı ve eski sınırı 1e-8 üzerinde olan satırlardaki yeni/eski oranının medyanını verir. Kuvvet ve moment farkları bileşen bazında referans tepeye göre normalize edilir. %1 sayacı, kesme sınırı ve ölçülen tarayıcı farkı toplamını 1e-8 üzerindeki tarayıcı genliğiyle kıyaslar. Bu bir araştırma ölçütüdür. Tam özçözüm, bilinen spektrum ve sayısal toleranslar gereklidir. Yeni projelerde bağımsız hata garantisi veya kesin tasarım izni sağlamaz.
