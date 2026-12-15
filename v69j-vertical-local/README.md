# v0.69j-vertical-local — Yerel düşey kiriş tanısı

TBDY 2018 4.4.3.1, 4.8.2 ve 2.3.5 için **deneysel**, gerçek tasarıma kapalı bir alt modül. Uzun açıklıklı yatay kiriş ve konsollar için bağımsız Euler–Bernoulli sonlu eleman çözümü, tutarlı kütle matrisi, ideal basit mesnet/çift ankastre/konsol, düğümsel ek kütle, kütle-normalize modlar, düşey elastik spektrum (R/I=D=1), CQC bileşen genlikleri. Birimler kN, m, t, s. EI ve kütle açıkça beyan edilir. Düğüm kütlesi API üzerinden girilir; UI'da henüz bulunmaz.

`b=(M r)_free`: toplam fiziksel kütle `r^T M r` ile tam serbest modal uzayın etkin kütle toplamı ayrı raporlanır; kısıtlı kütle varsa ikisi eşit değildir. %95 ve atlanan >%3 katkı göstergesi tanısaldır, normatif yeterlilik onayı değildir. Kesit momenti EI*w'' ve kesme EI*w''' sonlu eleman alanından gelir; uç işaretleri global yerel eksen tanımına göre değerlendirilir. CQC genlikleri eşzamanlı vektör değildir. Mesnet tepkileri modal eşdeğer atalet kuvvetini içeren K*u-M*phi*Gamma*Sa*g ile ayrı bulunur.

## Tekrar üretim
```
python v69j-vertical-local/build.py
pip install numpy scipy playwright
python -m playwright install chromium
python v69j-vertical-local/test.py
```
12 senaryo, 24 sınır/birim testi, 720 istasyon ve 2160 CQC bileşeni; SciPy eigh, Gauss integrasyonu ile bağımsız K/M matrisi ve analitik ilk periyot kıyasları. Mobil Chromium 390×844 canlı panel, boş girdi ve sonuç iptali testi. Sonuç `summary.json`.

## Sınırlar
Gerçek yapının eleman seçimi ve mesnet esnekliği, aktarma ve eğik kolonların bağlı sistem çözümü, değişken EI, kesme deformasyonu, kabuk etkisi, kütle defteri, eşzamanlı birleşim aktarımı ve bağımsız mühendislik doğrulaması açık. Mevcut global düşey çözüm ve kilitler korunmuştur. Bu modül gerçek projeyi otomatik çözmez; 24 modlu hesap her geometri için yeterli kabul edilmez.

Kaynaklar: https://help.idecad.com.tr/ideCAD/duesey-deprem-etkisi ; https://help.idecad.com.tr/ideCAD/yerel-duesey-titresim-modlari-ile-gercekci-duesey- ; https://tr.wikisource.org/wiki/Türkiye_Bina_Deprem_Yönetmeliği/Ek/Bölüm_4 . Resmî standardın doğrulanması ve eş model kıyası açık.
