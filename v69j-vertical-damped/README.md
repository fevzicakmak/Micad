# Sönümlü harmonik uç kuvvetleri
Aktif proje düşey tanı panelinde condensation.systems[].damped alanını inceleyin. İlk dört aday için ayrı sonuç üretilir. Her frekansın ayrıntılı parça sonuçları indirilen JSON dosyasındadır. Gerçek ve sanal vektörler sırasıyla real ve imag alanlarındadır. I ve J uçlarında N, Vy, Vz (kN), T, My, Mz (kNm) sırası kullanılır. I ucunun işareti ters çevrilir.

Yerel alt sistemde +Z yönünde 1 m/s² harmonik ivme uygulanır. G+Q temel teması sabittir. Aynı kısıt dönüşümü ile indirgenen tam sistemde e^(iωt) kabulüyle (K − ω²M + iωC)u = f çözülür. C = αM + βK. İlk ve düşey katılım karesi en yüksek Ritz frekansında eşit hedef sönüm için β = 2ξ/(ω₁ + ωₚ), α = βω₁ωₚ. Hedefler %2 ve %5 deney değerleridir. Diğer frekanslarda sönüm değişir.

32 yön istenen Ritz çözümü yalnız deneme noktalarını seçer. İlk frekans ile seçilen baskın frekansın 0,99, 1 ve 1,01 katları sınanır. Bunların kesin rezonans noktaları olduğu doğrulanmamıştır. Yer değiştirmeler doğrudan karmaşık simetrik ayrıştırmayla bulunur. Denge artığı 1e-6 altında olmalıdır. Pivot, işlem, dolgu, veri veya denge hatası ilgili adayın sonuçlarını kapatır.

test.py aynı indirgenmiş K ve M üzerinden bağımsız SciPy karmaşık seyrek LU ve global çubuk rijitliklerinden uç kuvveti dönüşümü kullanır. comparison.log içindeki force error, her bileşen için maksimum karmaşık farkın referans tepe değerine oranlarının en büyüğüdür. Payda en az 1e-8. safety.py tek serbestlik dereceli çözüm ve hata sınırlarını kontrol eder. Tekrar komutları .github/workflows/vertical-damped.yml içindedir.

Bu birim ivme tanısı deprem spektrumu veya yük birleşimi değildir. Sönümsüz denetimden gelen engeller korunur. Tasarım ve betonarme aktarımı kapalıdır.
