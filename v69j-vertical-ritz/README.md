# Yerel Z yüküne özel Ritz denetimi
Aktif proje düşey tanı panelinin condensation.systems[].ritz alanında her aday için üç ayrı çözüm sunulur. Önceki dört aday sınırı geçerlidir.

Ortak MPC dönüşümünde f = Tᵀ M_yerel rZ. İlk yön K⁻¹ f olur. Sonraki yönler K⁻¹ M işlemiyle üretilir ve her adımda iki kez K iç çarpımı altında dikleştirilir. Küçük kütle özproblemi çözülür. Tam indirgenmiş koordinatlarda kütle normalizasyonu ve diklik kontrol edilir. Tek yük yönü, uyarılmayan özvektörleri veya tekrarlı bir özdeğerin tüm uzayını belirleyemez.

Her vektörde ‖Kφ−λMφ‖ / (‖Kφ‖ + λ‖Mφ‖) hesaplanır. 1e−6 sınırı sayısal deney içindir. UNRESOLVED son adımda bu sınırı sağlayamayan vektörler bulunduğunu bildirir. BLOCKED çözüm engelidir. RESIDUAL_CHECK_ONLY yalnız sayısal artığı ifade eder. Her durumda tasarım kapalıdır.

constrainedRatio tüm yaklaşık vektörlerin izdüşümünü, resolvedRatio yalnız artık sınırını sağlayanların katkısını kısıtlı kütle tahminine böler. Artık kontrolünün tek başına mod yeterliliği veya mühendislik uygunluğu sağladığı kabul edilmez.

test.py statik ve 0,5 Hz skaler esnekliği tam SciPy çözümüyle karşılaştırır. Mφ = μKφ ters özprobleminin spektrumunda artık sınırını sağlayan her vektör için en yakın periyodu denetler. Yakın periyot tekrarlı özvektör eşleşmesini kanıtlamaz. comparison.log sonuçları ve .github/workflows/vertical-ritz.yml çalıştırma sırasını içerir.

## Tam spektrum karşılaştırması
spectrum.py altı referansta aynı test kirişinin yerel yükü için SciPy ile tüm sonlu periyotların kütle katılımını inceler. Sayısal sıfır eşiği n·ε·max(μ) olarak alınır. Toplam kütle, bağımsız kısıtlı kütle çözümüyle ve statik esneklik doğrudan çözümle karşılaştırılır. spectrum.json içinde firstModes, artan frekansa göre ilk N global özmodun kısıtlı kütle oranıdır. dominant, bağıl frekans farkı 1e−7 içindeki komşu kökleri gruplayarak en çok katkı veren sekiz kümeyi listeler. Bu rapor çevrimdışı referans hesabıdır. Global özmod sıra numaraları Ritz vektörü sayılarıyla eşitlenmez.
