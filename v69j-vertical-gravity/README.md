# Bağımsız G ve Q temas çözümleri

Python 3.11, NumPy ve SciPy ile bu dizinden çalıştırılır. Testler için Python optimizasyonu kapalı olmalıdır. Sonuç dosyası mevcutsa üzerine yazılmaz.

```sh
export OPENBLAS_NUM_THREADS=1
python -B analytical.py
python -B verify.py results.json
```

gravity.py özgün v68t üst üçgen rijitliğini kullanır. Bu matriste çift yönlü yatay mesnetler zaten vardır. C homojen kısıtları, D basınçtaki düşey yayların köşegen rijitliğini gösterir. Her yük durumu tüm yaylarla başlar. Blok sistemde (K+D)u + Cᵀλ = F ve Cu = 0 çözülür. Yalnız negatif düşey deplasmanlı yaylar etkin tutulur. Çevrim, tekillik, yakınsamama veya tolerans aşımı çözümü durdurur. Sıfır deplasmanlı yay açık kabul edilir.

verify.py altı örnekte G, Q ve G+Q yük vektörlerini ayrı çözer. Bu örneklerde tüm düşey yayların basınçta olduğunu ayrıca sınar. Bu koşulda C'nin çekirdek uzayına izdüşüm ve Cholesky ile ikinci bir doğrulama yapar. Çekme oluşursa bu ikinci çözüm geçerli sayılmaz. Arşivdeki G+Q ve dört yatay statik deneme ayrıca karşılaştırılır. Bunlar deprem birleşimi değildir.

actions.py çubuklar için öz ağırlık ve düzgün yayılı yüklerden eşdeğer düğüm kuvvetleri ile uç momentlerini oluşturur. Kabukların yükleri düğümlere alan payıyla dağıtılır. G ve Q düğüm yükleri arşivle karşılaştırılır. Çubuk uçlarında elastik kuvvetlerden eşdeğer yük çıkarılır. I ucunda yerel vektörün işareti ters çevrilir, J ucunda korunur. Yerel ve global kuvvetler ile eleman dengesi sınanır. Sonuç sırası N, Vy, Vz, T, My, Mz olup birimler kN ve kNm'dir.

Bu araç özgün ağdaki çubuk uçlarıyla sınırlıdır. Bölünmüş modal ağın ara istasyonları ve kabuk iç kuvvetleri üretilmez. İki çözüm aynı rijitlik verisini kullanır. Bağımsız yapı modeli teyidi, mevzuat uygunluğu ve nihai tasarım yetkisi sağlamaz.
