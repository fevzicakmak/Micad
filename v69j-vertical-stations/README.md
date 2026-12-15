# Düşey statik istasyon denetimi
Aktif panelde condensation.systems[].stations, aktarımda ayrıca parça kimliği, direct ve modal uç vektörlerini gösterir. Aday fiziksel çubuklar için yerel alt sistemin kütlesine +Z yönünde 1 m/s² statik ivme verilir. Global sistemde G+Q temas durumu sabittir. Bu deney spektrum, işaretli birleşim veya yönetmelik talebi oluşturmaz.

K u = Tᵀ M_yerel rZ çözümü mevcut global modların Σφᵢγᵢ/λᵢ toplamı ile karşılaştırılır. Yerel eksenlerde çubuk uç elastik kuvvetleri K_yerel u_yerel ile elde edilir. I ucunda işaret ters çevrilir. Her uç sırasıyla N, Vy, Vz (kN), T, My, Mz (kNm) içerir. Yayılı yük sabit uç kuvvetleri bu yapay düğüm yükü deneyine dahil değildir.

components içindeki normalized, aynı bileşen için tüm ilgili parça uçlarındaki en büyük mutlak farkın en büyük doğrudan mutlak değere oranıdır. Referans 1e-8 veya altında ise oran null olur. İki tepe farklı uçlarda bulunabilir. Kiriş eksenleri ve işaretler JSON parça kimlikleriyle izlenir.

test.py global rijitlik ve koordinat dönüşümünü bağımsız SciPy çözümüyle karşılaştırır. comparison.log içindeki her satır yukarıdaki altı bileşenin oranlarını içerir. Paydanın sayısal alt sınırı 1e-8 alınır. JS 10 satırları uygulamanın on modunu kullanır. Diğer satırlar tam spektrumdan seçimdir. Birbirine yakın köklerin ortasında kesilen mod kümeleri kararsız sonuç verebilir. Her modelin son satırı tüm sayısal pozitif kökleri kullanır. Test komutları .github/workflows/vertical-stations.yml içindedir.
