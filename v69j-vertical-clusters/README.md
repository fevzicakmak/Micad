# Global Z spektrumunda mod kümeleri
Aktif proje düşey tanı panelindeki clusters alanı modları artan frekans sırasıyla gruplar. Bitişik frekanslar arasında f₂/f₁ − 1 ≤ 0,01 ise aynı grupta kalırlar. Bu zincirleme kural yalnız sayısal inceleme için seçildi. Yönetmelik eşiği değildir.

Her küme sonunda ilk moddan o noktaya kadar bütün modların işaretli çubuk uç vektörleriyle tam karesel birleştirme (CQC) yapılır. Gruplar arasındaki korelasyonlar korunur. Frekanslar birleştirilmez. Mevcut düşey spektrum ve %5 sönüm kullanılır. Her uçtaki son değer önceki motorun CQC çıktısıyla karşılaştırılır.

groups alanında start ve end birden başlayan dahil indislerdir. peak bileşen başına tüm çubuk uçlarının en büyük genliğidir. change önceki kesime göre aynı uçtaki farkın mutlak değerinin bütün uçlardaki maksimumudur. İlk karşılaştırma sıfırdan yapılır. N, Vy, Vz için kN ve T, My, Mz için kNm kullanılır. Bu altı maksimum eşzamanlı kuvvet vektörü değildir. Panelde istasyon sayısı, JSON içinde stations altında her parçanın I/J genlik geçmişi bulunur.

TRUNCATED son grubun ardından hangi frekansın geleceğinin bilinmediğini gösterir. boundaryKnown yalnız sonraki frekans görüldüğünde doğrudur. Küçük bir değişim sonraki modların ihmal edilebileceğini kanıtlamaz. Kontrol global Z uyarısına aittir. Yerel zorunlu mod yeterliliği, birleşim ve tasarım izinleri kapalıdır.

## Testler
test.py önce uygulamanın aynı on özvektöründen bağımsız uç kuvvetlerini ve her küme sonundaki CQC değerlerini hesaplar. Ardından aynı indirgenmiş K ve M matrislerinde SciPy ile Mφ = μKφ ters probleminin sayısal pozitif spektrumunu çözer. SDS=1 ve SD1=0,4 sentetik girdilerdir. comparison.log içindeki last beam son test kirişini, all tüm çubukları kapsar. Her bileşende en büyük mutlak farkın tam çözümdeki tepe değerine oranı yazılır. Payda alt sınırı 1e-8 alınır. Bu karşılaştırma eleman formülasyonunun bağımsız doğrulaması değildir. Tekrar adımları .github/workflows/vertical-clusters.yml içindedir.
