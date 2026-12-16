# Tam modal çözüm olmadan kesim denetimi

Bu çevrimdışı modül Python 3.11, NumPy ve SciPy kullanır. python invalid.py, python synthetic.py ve python memory.py komutları sentetik denetimleri çalıştırır. python compare.py ayrıca Playwright, Chromium ve arşivdeki review ve projection sürümlerini kullanır.

## Spektral ayrım

K pozitif tanımlı, M pozitif yarı tanımlı ve K = LLᵀ olsun. A = L⁻¹ML⁻ᵀ için büyük özdeğerler düşük frekanslara karşılık gelir. Q, seçilen tarayıcı vektörlerinin Lᵀ ile dönüşümünden elde edilen ortonormal bazdır. R = QᵀAQ alınır. En küçük Ritz değeri ile izleyen tarayıcı modunun Rayleigh oranı arasındaki orta nokta s seçilir.

M − sK matrisinin LDLᵀ ayrışımındaki 1×1 ve 2×2 blokların pozitif özdeğer sayısı tam olarak tutulan mod sayısına eşit olmalıdır. Böylece dışarıdaki en büyük özdeğer s ile yukarıdan sınırlanır. Küçük pivot, yanlış sayım ve yetersiz ayrım hesabı durdurur. Sayısal pivot toleransı doğrulanmış aralık aritmetiği sağlamaz.

Alt uzay sapma sınırı η = ‖AQ − QR‖F / (λmin(R) − s) olur. Yaklaşık ve doğru izdüşüm operatörleri arasındaki norm farkı en fazla η olduğundan, her dönüştürülmüş yük veya istasyon vektörü x için kalan norm en fazla

    min(‖x‖, ‖x − QQᵀx‖ + η‖x‖)

alınır. Burada yalnız M sütunu bütünüyle sıfır olan koordinatlara ait dönüştürülmüş kütlesiz yönler önceden çıkarılır. Genel tekil kütlelerde kalan yönler sınırı genişletebilir. İki normun çarpımı spektral tavan ile çarpılarak önceki CQC kesme sınırı elde edilir.

## Kapsam

inertia.py tam genelleştirilmiş özçözüm çağırmaz. compare.py tam çözümü kesim, sapma ve CQC sonucu için bağımsız sayısal referans olarak kullanır. %1 sayacı, kesme sınırına tutulan modların ölçülen yanıt farkını ekler. Bu ikinci terim yeni projelerde tam referans olmadan henüz bilinmiyor. %1 araştırma eşiği mevzuat sınırı değildir.

memory.py 256 serbestlik ve 2048 satır için girdiler oluşturulduktan sonraki tracemalloc tepesini karşılaştırır. Girdi belleği, süreç RSS değeri, izlenmeyen yerel kütüphane tahsisleri ve cihaz tarayıcısı bu ölçümün dışındadır. K, M ve LDLᵀ hâlâ yoğun matrislerdir. Tasarım ve birleşim aktarımı kapalıdır.
