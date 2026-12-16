# Tutulan düşey modların CQC hata sınırı

Python 3.11, NumPy, SciPy ile python invalid.py ve python synthetic.py çalıştırılır. python compare.py ayrıca Chromium ve Playwright kullanır. assess yalnız MASTER test spektrumu (SDS=1, SD1=0,4, %5 sönüm, 0<T≤3 s) içindir. Girdiler aynı modelin aynı kesimine, istasyon sırasına ve birimlerine ait olmalıdır. Çıktı mutlak genlik hatasıdır. İşaret veya eşzamanlılık üretmez.

## Yöntem

Önceki inertia modülünün K=LLᵀ, A=L⁻¹ML⁻ᵀ, Q, R=QᵀAQ ve alt uzay sapması η tanımlarını kullanıyoruz. P tam tutulan uzayın, J=QQᵀ yaklaşık uzayın dik izdüşümüdür. μ=T²/(4π²) ve m en küçük Ritz değeridir. Özdeğerlerin min–maks ilkesi gereği tutulan tam μ değerleri m veya üzerindedir. T≤3 koşulu kaydırılmış matrisin pozitif özdeğer sayımı ile sınanır.

CQC korelasyonunu birim vektörlerin iç çarpımı olarak ele alıyoruz. x=log(T₁/T₂) ve z=0,05 için

    ρ(x) = 1 / [cosh(x/2) (1 + sinh²(x/2)/z²)].

Bu pozitif yarı tanımlı çekirdekte birim vektörün log T boyunca değişim hızı √(−ρ″(0)) = √(1/4+1/(2z²)) olur. Spektral ivmeyle çarpılan vektöre h diyelim. İvme ve log T değişkenine göre parçalı türevinin mutlak değeri C=0,8g ile sınırlıdır. Böylece μ≥m için h fonksiyonunun Lipschitz sabiti en çok D=C(1+√(1/4+1/(2z²)))/(2m) olur.

Tam tutulan yanıt operatörü ile Ritz operatörü farkı üç parçaya ayrılır.

    P h(A)(I−J) + [P h(A)Q − PQ h(R)] Qᵀ − (I−P)Q h(R)Qᵀ

Dış terimlerin her biri Cη ile sınırlıdır. Ortadaki terimde tam ve Ritz bazlarında her katsayı, örtüşme katsayısının h(μᵢ)−h(θⱼ) ile çarpımıdır. Bu yüzden Frobenius normu D ‖AQ−QR‖F değerini aşmaz. Ters üçgen eşitsizliğiyle bir istasyonun CQC genlik farkına uygulanacak sınır

    min(2C, 2Cη + D ‖AQ−QR‖F) ‖L⁻¹bᵀ‖ ‖L⁻¹f‖

olur. b istasyon satırı, f indirgenmiş yüktür. Tarayıcı ile Ritz genliğinin gözlenen mutlak farkı eklenerek retained, ardından önceki eksik mod sınırı eklenerek total elde edilir. Tam spektrum yalnız karşılaştırma testinde kullanılır. Eşit özdeğerler için tekil mod eşleştirmesi yapılmaz.

## Sınırlar

Pozitif yarı tanımlı kütle, pozitif tanımlı rijitlik ve doğrusal yanıt varsayılır. Sayısal yuvarlama ve LDLᵀ pivot işaretleri için doğrulanmış aralık hesabı yoktur. Yoğun matrisler kullanılır. comparison.log içindeki sayaçlar 1e-8 üzerindeki tarayıcı genliğinin %1’ini aşmayan hata sınırlarını sayar. Araştırma eşiği tasarım yeterliliği göstermez. Mobil uygulama, yük birleşimleri ve kesin tasarım kilitleri değiştirilmedi.
