# v0.69j-vertical-coupled — Bağlı düzlem düşey modal ön denetim

**Üretim tasarımı kapalı.** Yeni panel önceki yerel kiriş panelinin yanına eklenir. Gerçek 3B proje verisini otomatik içe aktarmaz. Beyanlı X-Z düzlem çerçevesi; her düğümde UX, UZ, RY (düzlem dönüşü işareti yerel konvansiyona göre); doğrusal Euler–Bernoulli eksenel + eğilme rijitliği ve tutarlı kütle, ortak düşey taban hareketi, 5% sönüm. Noktasal kütle düğümsel ötelemelere eklenir. EA kN, EI kNm², çizgisel kütle t/m, koordinatlar m, öteleme yayı kN/m, dönme yayı kNm/rad. Düğüm kısıtları açık boolean, yay ve kütle açık sayılar. Yay ve sabit kısıt aynı DOF'ta birlikte kullanılamaz. 48 düğüm, 80 üye, 100 serbest DOF sınırı. Bağlantısız ağ, mekanizma, yüksek özdeğer/denge artığı ve spektrum dışı periyot reddedilir.

Üye `physicalSpanM` fiziksel yatay açıklık beyanıdır; ağ parçasının yatay boyundan ayrı tutulur. Bilinmeyen açıklık yüksek DTS durumunda belirsizdir. Kolon `onBeam` beyanı alt düğümdeki kirişlerle karşılaştırılır; bu yalnız topoloji adayıdır. Eğiklik yatay koordinat farkından (1e-8 m sayısal eşik) taranır. Gerçek yapı sınıflandırması, fiziksel kolon gruplama ve bağlantı koşulları doğrulanmış değildir. Örnekler DTS=1 ve SDS=1, SD1=0.4; örnek değerler sahaya ait değil.

Kütle normalizasyonu ve CQC önceki düşey spektrum üzerinden. Fiziksel kütle ve kısıtlı modal uzayın tüm etkin kütle toplamı ayrı. Kesit istasyonu elastik iç kuvvet alanı N, V=EI*v''', M=EI*v'' (yerel türev işareti), global UZ. Bu işaretler üretim kesit uç kuvveti konvansiyonuna otomatik dönüştürülmez. CQC genlikleri eşzamanlı N/V/M vektörü değildir. Mesnet reaksiyonu sabit düğümde K*u-F, yayda -k*u. Yük birleşimi yalnız aynı üye/istasyonda **tek bileşen** tanısı; statik ve yatay büyüklükler beyanlı, kaynak eşliği yok, otomatik aktarım kapalı.

## Tekrar üretim
```
python v69j-vertical-coupled/build.py
pip install numpy scipy playwright
python -m playwright install chromium
python v69j-vertical-coupled/test.py
python v69j-vertical-coupled/regression.py
```
13 sayısal senaryo: bağımsız Gauss integrasyonu K/M, SciPy eigh, NumPy CQC, modal denge ve mesnet reaksiyonları. 28 birim/sınır testi. Önceki yerel kiriş modülü yeni birleşik HTML üzerinde tekrar sınandı (12 senaryo, 24 birim testi). Chromium 390×844, JSON hata reddi ve girdi değişimi iptali. Gerçek 3B proje, yatay ve global düşey tam regresyon, fiziksel iPhone, bağımsız mühendislik doğrulaması ve ideCAD eş model karşılaştırması açık.

Kaynaklar: https://help.idecad.com.tr/ideCAD/duesey-deprem-etkisi ; https://help.idecad.com.tr/ideCAD/yerel-duesey-titresim-modlari-ile-gercekci-duesey- . TBDY 2018 4.4.3.1 ve 2.3.5; kesin uygunluk iddia edilmez.
