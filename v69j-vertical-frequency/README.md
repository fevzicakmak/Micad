# Düşük frekanslı birim ivme deneyi
Bu deney çevrimdışı çalışır. Uygulamanın hesap çıktısını değiştirmez. NumPy, SciPy, Playwright ve Chromium ile kökte python -B v69j-vertical-frequency/study.py komutunu çalıştırın.

Altı sentetik referans modelde test için seçilen kirişin yerel alt sistemine +Z yönünde 1 m/s² harmonik ivme uygulanır. Sönüm yoktur. G+Q temas durumu sabit tutulur. Doğrudan dinamik çözüm ile kesilmiş modal toplam I/J uçlarında karşılaştırılır. Her bileşende en büyük mutlak fark, aynı bileşenin doğrudan mutlak tepe değerine bölünür. Payda en az 1e-8 alınır. Tüm uç ve bileşenler içinden en büyük oran raporlanır.

raw doğrudan kesilmiş modal toplamı gösterir. experiment bu toplama tam statik çözüm ile aynı modların statik yanıtı arasındaki farkı ekler. Yük şekli sabittir. Bu deney deprem spektrum kombinasyonlarında düzeltme yetkisi vermez. Yakın frekans kümeleri bölünmez. first_stable_1pct, o noktadan sonraki tüm küme sonlarında en büyük hatanın %1 veya altında kaldığı ilk mod sayısıdır. %1 yalnız deney için seçilmiştir. Normatif kabul sınırı değildir.

| Frekans | 10 mod | 10 mod ve statik artık | 32 mod | 32 mod ve statik artık |
|---|---:|---:|---:|---:|
| 0,5 Hz | %121,33 | %0,20 | %89,72 | %0,09 |
| 1 Hz | %124,03 | %0,82 | %89,69 | %0,36 |
| 2 Hz | %123,14 | %3,29 | %89,17 | %1,41 |

Tablo altı modeldeki en büyük farkı verir. Aynı kesme sayısının tüm yapılarda yeterli olacağı varsayılmaz. 2 Hz üzeri, sönüm, rezonans ve farklı yük biçimleri için bu sonuçlar genellenemez. Hareketli temas, gerçek kullanıcı projesi ve bağımsız mühendislik doğrulaması açık.
