# Küme sınırlarını koruyan mod genişletme
Aktif proje düşey tanı panelinde “Modları otomatik genişlet” kutusunu işaretleyip hesaplayın. Aynı seçenek JSON girdisinde expandModes=true ile kullanılabilir. Ek çözüm mobil cihazda uzun sürebildiğinden başlangıçta kapalıdır. Girdi değiştiğinde önceki indirme geçersizleşir.

Asıl modeCount çözümü korunur. Ek çözüm global Z uyarısı ile mevcut seyrek çözücünün 48 mod sınırına kadar çalışır. Bir sonraki frekansla arada %1'den büyük boşluk görülmeden bir grup kapanmış sayılmaz. Son grup açık kalır ve karşılaştırmaya alınmaz. Bu sayısal kesme kuralı yönetmelik kriteri değildir.

expansion.baseline, kullanıcının seçtiği sayıdan küçük olmayan ilk kapalı grup sonudur. end son kapalı grubun son modudur. İki kesim de aynı genişletilmiş çözümden gelir. LIMIT_REACHED çözüm sınırına gelindiğini gösterir. INSUFFICIENT_CUTS iki ayrı kesimin bulunamadığını belirtir. BLOCKED durumunda gerekçe reason içindedir. Hiçbiri yeterlilik onayı vermez.

rows kayıtları fiziksel eleman bazındadır. N, Vy, Vz (kN), T, My, Mz (kNm) sırasıyla peak son kesimdeki tepe genlik, change aynı uçtaki iki kesim arasındaki en büyük mutlak fark, relative farkın son tepeye oranıdır. Tepe 1e-8 veya altındaysa oran boş kalır. atPeak ve atChange her bileşenin [parça, uç] kimliğini verir. Bileşenler eşzamanlı değildir. JSON içinde ayrıca ardışık küme değişimleri history ve istasyon geçmişleri stations bulunur.

Tam spektrum karşılaştırması yalnız test.py içinde yapılır. comparison.log içindeki raw10 genişletilmiş çözümün ilk on modu, baseline max ilk kapalı kesim ve expanded max son kapalı kesim için tüm çubuklarda tam referansa göre en büyük normalize farktır. Her bileşenin paydası kendi tam çözüm tepe değeridir. Bu ölçü paneldeki relative ile farklıdır. Testler aynı K ve M matrislerini kullanır. Bağımsız eleman formülasyonu ve normatif doğrulama açık. Çalıştırma adımları .github/workflows/vertical-expand.yml içindedir.

## Tam spektrum taraması
study.py önceki expand sürümüyle aynı analitik modeli kurar. Tam K ve M kullanılarak SciPy ile tüm sayısal pozitif ters özdeğerler alınır. Diyagonal CQC terimleri bir kez, her çapraz terim ikinci mod geldiğinde iki kez eklenir. Tüm kesimler karşılaştırılır. results.json içindeki cuts dizisi her kapalı grubun son modunu ve tam referansın mod sayısını içerir. errors her kesimdeki altı kuvvet farkı oranıdır.

stable1pct, o kesim ve sonraki bütün grup sonlarında altı bileşen için de tam referansa göre en büyük farkın %1'i aşmadığı ilk kesimdir. Bu yalnız önceden tam çözümü bilinen deneylerde hesaplanır. Frekansları gruplamada kullanılan %1 farklı bir ölçüttür. İki eşik de mühendislik uygunluğu onayı vermez. audit.py uygulama ve bağımsız taramanın aynı kesimdeki sonuçlarını karşılaştırır.

48 mod taraması ana girdi sayısını veya diğer çözücünün sınırını değiştirmez. Genişletme etkin olduğunda eşzamanlı ek çözüm uzun sürebilir ve ekran bu sırada yanıtsız kalabilir. 48. modun ait olduğu son grup rapor kıyasına katılmaz.
