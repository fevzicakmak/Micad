# Düşey CQC için koşullu kesme hatası sınırı

Bu modül çevrimdışı bir referans hesabıdır. Önceki tarayıcı uygulamasında tasarım izni vermez. Python 3.11, NumPy, SciPy, Playwright ve Chromium gerekir. Bu klasörde python invalid.py, python synthetic.py ve python compare.py sırasıyla çalıştırılır. Gerektiğinde CHROMIUM_PATH tanımlanır.

## Varsayımlar ve türetim

K simetrik pozitif tanımlı, M simetrik pozitif yarı tanımlı olsun. vᵢ modları K iç çarpımında birim ve dik seçilir. f indirgenmiş düşey etki yükü, b bir istasyon kuvveti veya momenti için doğrusal operatör satırıdır. Her modun katkısı (b vᵢ)(vᵢᵀ f) aᵢ olur. Tüm dışarıda kalan modlar için |aᵢ| ≤ A gerekir. Altı örnekte kullanılan SDS=1, SD1=0,4 spektrumunda A=0,8g alınır. Başka spektrumlar için bu değer doğrudan kullanılamaz.

Pozitif yarı tanımlı ve birim köşegenli korelasyon matrisi için CQC bir yarı normdur. Ters üçgen eşitsizliğiyle tam ve kesilmiş genlik farkı atlanan modların CQC genliğini aşmaz. Bu genlik mutlak katkılar toplamını aşmaz. Cauchy–Schwarz ile üst sınır

    A ‖(I − QQᵀ)L⁻¹bᵀ‖₂ ‖(I − QQᵀ)L⁻¹f‖₂

olur. Burada K=LLᵀ ve Q, tutulan tam özvektörler V için LᵀV uzayının ortonormal bazıdır. Sıfır kütle yönleri tümleyen uzayda kalabildiğinden sınır gevşeyebilir. Fark enerjileri doğrudan izdüşümle hesaplanır. Sayısal yuvarlamaya karşı doğrulanmış aralık aritmetiği kullanılmadı.

## Kapsam

estimate tam spektrum gerektirmez. compare.py doğrulama için tam özçözümü kullanır. Her çubuk ucunun altı bileşeninde iki kapalı kesimi sınar. Tarayıcı ile referansın tutulan mod farkını ayrıca hesaba katar. Bu fark yeni projelerde önceden bilinmez. K-ortogonallik kontrolü tek başına özuzay doğruluğunu kanıtlamaz. Yoğun matrislerin bellek maliyeti ve yaklaşık özuzay hatası çözülmeden mobil kullanıma geçilmemelidir.

comparison.log içindeki yüzde bir sayacı, sınırı sıfırdan farklı kesilmiş genliğin %1’ini aşmayan satırları sayar. Bu araştırma eşiğinin yönetmelik karşılığı yoktur. Hesap yalnızca doğrusal istasyon yanıtı içindir. Birleşim, betonarme tasarımı veya mevzuat uygunluğu üretmez.
