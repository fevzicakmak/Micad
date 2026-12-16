# v0.69j-vertical-shell-gravity — doğrulama adayı

Aynı v69c ağdaki G/Q/G+Q ayrı temas çözümlerinden CST membran Nxx/Nyy/Nxy ve DKMT Gauss Mxx/Myy/Mxy/Qx/Qy değerlerini işaretli üretir. Birimler kN/m ve kNm/m. Yerel sağ el eksenleri, kalınlık, malzeme, Gauss koordinatları ve düğüm kimliği korunur. CST türevleri ve malzeme bağıntısı bağımsız NumPy hesabıyla yeniden oluşturulur. DKMT B operatörleri mevcut motorla ortaktır; bağımsız DKMT formülasyonu değildir. Sanal iş ile düğüm iç kuvveti, eleman rijitliği, enerji ve bütün ağ elastik kuvvet montajı sınanır. Rijit hareket ve sabit membran şekil değiştirme testleri her üçgende çalışır. Kesit gerilmelerinden harici düğüm yükü çıkarılmaz. Ortak eksende zarf, perde kesit toplamı, ağ yakınsaması, bağımsız eş model ve kesin tasarım kapsam dışı.

Python 3.11, NumPy, SciPy, Playwright, Chromium. `python -B verify.py results.json`. GitHub Actions sonucu teyit edilmeden doğrulanmış sayılmaz. Aktif review HTML değişmedi; tüm üretim kilitleri korunur.

## v0.69j-vertical-shell-gravity — enerji regresyon düzeltmesi adayı
49801108217 başarısız: R1 rijit hareket yamasında Shell energy. Sıfıra yakın xᵀKx ile deformasyon işi karşılaştırmasında iptal etkisi olası; kesin neden yeni testle sınanacak. Pozitif şekil değiştirme işi ayrı hesaplanıyor; matris işine terimlerin mutlak toplamı ve makine hassasiyetiyle ölçeklenen sayısal pay uygulanıyor. Rijit hareket bileşen toleransı ve global denge değişmedi. Yapay iptal ve kasıtlı hatalı enerji negatif testleri eklendi. Yeni regresyon sonucu görülmeden tamamlandı sayma; aktif uygulama ve tasarım kilitleri değişmedi.

## v0.69j-vertical-shell-gravity — doğrulandı
49801657258 (4bd7fbad) başarılı: altı model, 18 G/Q/G+Q çözümü, 1788 kabuk, 16092 Gauss nokta hesabı. En büyük göreli global montaj artığı 2,745e-13, sanal iş artığı 4,109e-12. Enerji negatif kontrolleri geçti. Aktif UI değişmedi; bağımsız DKMT ve gerçek proje tasarım doğrulaması açık.

## v0.69j-vertical-shell-common — doğrulama adayı
Ortak sağ el eksenleri, ters normalde M/Q işareti, fiziksel traksiyon ve dönüşüm gidiş-dönüş kontrolleri. Perde yatay kesitlerinde üçgen kesişimi, Gauss alanının doğrusal interpolasyonu ve iki noktalı integrasyon; bağımsız kapalı integral ve moment referans noktası denetimi. Fiziksel dönme beta=(-theta_v,theta_u) ile eşlenir; moment traksiyonu -n×(M m). Eski c62nWallCut ters işaret kullanıyor; mevcut UI değiştirilmedi, karşılaştırma açık. Yalnız kabuk katkısı; bağ kirişleri, kolon, kesit serbest cisim dengesi, ağ yakınsaması ve tasarım birleşimleri açık. Yeni testler geçmeden doğrulanmış sayma.

## v0.69j-vertical-discrete-freebody — doğrulama adayı
Ortak eksen sonucu beklenirken bağımsız düğümsel üst bölge denetimi eklendi. Her iki komşu kot arasında, kesişen çubuk/kabukların seçili düğümlerdeki elastik kuvvetleri tür ve eleman bazında toplanır. Eşdeğer düğüm yükleri, düşey tek yönlü temas, MPC tepkileri ve yatay yaylar ayrı izlenir; tam içerideki elemanların rijit cisim bileşkesi sıfır olmalıdır. Analitik iki düğüm testi, işaretli kısıt tepkisi ve hatalı denge reddi eklendi. Geometrik kesit integrali değildir; fiziksel kesilmiş yayılı yükler ve kesit iç kuvvetlerinin bağımsız eş modeli açık. GitHub testi geçmeden doğrulanmış sayma. Aktif uygulama değişmedi.

## v0.69j-vertical-shell-common — doğrulandı
49802216515 (0f5c612c) başarılı: 18 yük durumu, 5364 ortak eksen kabuk kaydı, 144 perde kesit hesabı; analitik moment/traksiyon, eksen dönüşümü ve negatif kontroller geçti. Eski UI moment işaretinin karşılaştırması ve fiziksel kesit serbest cisim dengesi açık.

## v0.69j-vertical-physical-cut — doğrulama adayı
Üst bölgenin gerçek geometrik çizgi/yüzey yayılı yükleri kesilerek alan/uzunluk ve ağırlık merkeziyle toplanır. Çubuk üst uç kuvveti ve kesilmiş yük, kabuk Gauss traksiyon integrali ve seçili düğüm tepkileri ayrı izlenir. Fiziksel ve eşdeğer düğüm yükü farkı ile fiziksel ve ayrık kesit farkı ayrıştırılır. Analitik yük kırpma, ters çubuk ekseni ve kabuk kesit testi eklendi. Fiziksel artıklar ölçülür, uygunluk varsayılmaz; MPC fiziksel aktarımı, kabuk ağ yakınsaması ve normatif birleşimler açık. Düğümsel denetim ve yeni regresyonlar henüz bekliyor. Aktif UI değişmedi.

## v0.69j-vertical-cut-topology — regresyon düzeltmesi adayı
49802655411 ve 49803023733 başarısız: No crossing element. R1 özgün ağda -0,125 m aralığında sıfır fiziksel eleman, 20 kesişen kısıt satırı (bölünmüş ağ sayısı yeni testte ölçülecek). KKT çarpanlarından her kısıt satırının -C_i^T lambda_i tepkisi yeniden kurulur. Kesitler fiziksel elemanlı, eleman+kısıtlı, yalnız kısıtlı veya aktarım yolu olmayan olarak ayrılır; tüm düğümsel denge kontrolleri korunur. Fiziksel kesit varlığı gerilme büyüklüğünden değil geometri kimliğinden belirlenir. Fiziksel kesit yoksa gerilme dengesi doğrulanmış sayılmaz. Analitik kısıt-only, boş aktarım ve hatalı çarpan kontrolleri eklendi. Yeni regresyon sonucu bekleniyor; üretim kilitleri ve UI değişmedi.
