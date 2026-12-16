## MiniCad 8 · v0.69j-vertical-gravity

G, Q ve G+Q için tek yönlü düşey yaylarla ayrı statik çözümler eklendi. Altı modelde 18 çözüm ikinci sayısal yöntemle karşılaştırıldı. Her durumda 144 çubuğun toplam 288 özgün uç kesiti için işaretli kuvvet ve momentler denetlendi.

Arşivdeki 30 statik durumda temas durumları aynı çıktı. R5’in dört yatay yük denemesinde 33’er yay açıldı. En büyük mutlak serbestlik farkı 2,91×10⁻¹⁰, kısıt tepki bileşeni farkı 3,88×10⁻⁵ altında kaldı. Değerler ilgili serbestlik ve kuvvet birimlerindedir. İki düğümlü temas ve ankastre kiriş denemeleri geçti.

Özgün ağ ile bölünmüş modal ağın istasyon aktarımı henüz doğrulanmadı. Kabuk iç kuvvetleri, bağımsız eş model, fiziksel iOS ve standart teyidi açık. Bu çevrimdışı aşamada aktif uygulama review sürümünde kaldı. Birleşim ve kesin tasarım aktarımı kapalı.

## v0.69j-vertical-remesh-gravity — doğrulandı
GitHub Actions 49800351686 başarılı (f2e25dab). Altı model, 18 yük durumu; yük durumu başına 288 çubuk parçası ve 144 ara istasyon. En büyük serbestlik farkı 2,009e-11; ara düğüm denge mutlak farkı 1,456e-11 altında (ilgili karma birimler). Tüm 18 durumda düşey yaylar basınçta. Bu sonuçlar çevrimdışı tanıdır.

## v0.69j-vertical-shell-gravity — doğrulama adayı
- [ ] G/Q/G+Q işaretli CST/DKMT kabuk bileşkeleri, sanal iş ve ağ kuvvet montajı; otomatik test eklendi, henüz sonuç teyit edilmedi.
- [ ] Ortak eksen, perde kesit toplamı, ağ yakınsaması, bağımsız DKMT ve eş model, mevzuat ve iOS açık. Kesin tasarım ve birleşim aktarımı kapalı; aktif review değişmedi.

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

## v0.69j-vertical-cut-topology — düğümsel doğrulama başarılı, fiziksel açık
49818568413 (e10ca221) başarılı: 189 kot/yük kaydı, en büyük düğümsel ölçekli artık 1,277e-11. R1/L1/R5 fiziksel artık 2,508e-10 altında; W2-equal 0,782304, W2-centered ve W2-offset 1,0. Bu bileşen ölçekli tanı ölçüsüdür, kapasite hatası değildir. Perdeli modellerin fiziksel kesit uygunluğu doğrulanmadı. 49818568665 eski statik raporunda ndarray JSON hatası verdi.

## v0.69j-vertical-cut-budget — doğrulama adayı
Özgün ağ raporunun skaler özetinden KKT çarpan dizisi çıkarıldı (çözücü ve yeni kısıt defteri değişmedi); JSON sonluluk/serileştirme kontrolü eklendi. Fiziksel kesit artığı her elemanda kesilmiş gerçek yük eksi eşdeğer düğüm yükü ve fiziksel gerilme kesiti eksi ayrık kesit olarak ayrıştırılır. Eleman sınıfı ve her kuvvet/moment bileşeni için işaretli bütçe ve en büyük katkılar raporlanır. Global yük defteri ve artık kapanışı bağımsız denetlenir. Yapay denge düzeltmesi yapılmaz; yeni testler bekliyor. Aktif UI, tasarım kilitleri ve normatif kapsam değişmedi.

## v0.69j-vertical-cut-budget — regresyon başarılı
49819719379, 49819719179 ve 49819719421 (d402f77d) başarılı; 29/29 iş akışı başarılı. Fiziksel kesit bütçesi W2 modellerinde farkı perde kabuklarına ayırdı; örneğin W2-centered G+Q z=0,4 m Fz 20,799 kN, My -119,010 kNm; kolon yük/gerilme farkları birbirini dengeliyor. Fiziksel tasarım doğrulaması değil.

## v0.69j-vertical-membrane-affine — doğrulama adayı
Canlı bütünleşik analiz ara hedefi korunuyor. CST sabit membran alanına yerel div N + b = 0 sağlayan sıfır ortalamalı simetrik afin özel çözüm ayrı aday olarak eklenir. Ortalama ve CST sanal işi korunur; eleman kenar integrali ile yerel kuvvet/moment dengesi, analitik kesit ve ortak perde kenarı traksiyon sıçramaları denetlenir. Ham ve aday kesit artıkları yan yana raporlanır; adayın daha iyi olması varsayılmaz. Komşu üçgenler arası denge ve bağımsız ağ yakınsaması açık; sonuçlar tasarıma veya aktif UI'ya aktarılmadı. Yeni CI sonucu bekleniyor.

## v0.69j-vertical-membrane-affine — regresyon başarılı, fiziksel denge açık
49821098507 (c04b4898) başarılı; 29/29 iş akışı geçti. W2-equal G+Q RMS kenar sıçraması 11,67465→10,97284 kN/m, W2-centered 10,76198→9,78260, W2-offset 9,59424→8,35973. W2-equal G+Q ölçekli kesit artığı 0,73801→0,56113; diğer iki modelin tepe ölçüsü 1 kaldı. Aday fiziksel tasarım sonucu değildir.

## v0.69j-vertical-wall-convergence — doğrulama adayı
Bağımsız iki serbestlikli CST membran modeli, nu=0 dikdörtgen perde, üniform yayılı yük ve tepe traksiyonu için kapalı analitik çözümle karşılaştırılır. İki üçgenleme düzeni, dört ağ yoğunluğu (2/4/8/16), iki sabit traksiyon yaması, üç sabit fiziksel kesit, L2 gerilme hatası, deplasman ve taban tepkileri. Ham/afin aday yan yana; ağ yakınsaması analitik modelde ölçülür, gerçek W2 ağının doğrulanması sayılmaz. Komşu kenar sıçraması, MPC ve kabuk eğilme/kesme alanı açık; canlı UI ve tasarım kilitleri korunur. CI sonucu bekleniyor.

## v0.69j-vertical-wall-convergence — analitik doğrulama başarılı
49822796880 (87e303f7), 29/29 iş akışı başarılı. Alternatif üçgenleme 16→1024 üçgen: ham L2 4,1053→0,5089%, afin aday 2,2977→0,2796%; son kesit hatası 0,8578→0,3676% (aynı 1024 ağda ham→aday). İki sabit gerilme yaması geçti. Tam bina ağı doğrulanmış değil.

## v0.69j-vertical-wall-interior-refine — doğrulama adayı
W2-equal/centered/offset özgün gerçek referans paketlerinde, fiziksel sınır kenarlarını ve tüm mevcut MPC, düğüm, çubuk ve yayları değiştirmeden iç ortak kenar ortası ve üçgen merkeziyle yerel kabuk inceltmesi. Yeni düğümün enerjisiz delme dönmesi için ayrı gauge; sınır kenar kimliği ve alan korunumu. Gerçek JS CST/DKMT operatörleri, bağımsız montaj, başlangıç rijitlik/yük eşliği, global yük bileşkesi, G/Q/G+Q yeniden çözümü, aynı kotlarda ham/afin perde kesitleri ve kenar sıçraması. Bu yalnız iç ağ hassasiyetidir, sınır ağı yakınsaması veya tasarım doğrulaması değildir. Yeni CI bekleniyor; canlı UI korunuyor.

## v0.69j-vertical-signed-gravity — doğrulama adayı
İç ağ inceltme CI sonucu beklenirken bağımsız işaretli ağırlıklı gravite tanısı eklendi. G/Q için dört beyanlı katsayı çifti: 1/1, 1,2/0,8, 0,9/0, 1/-0,25; yönetmelik birleşimleri değildir. Her durumda tek yönlü zemin yeniden çözülür, bağımsız null-space çözümü ve gerçek aktif DOF maskesi karşılaştırılır. Yalnız aynı temas maskesinde süperpozisyon denetlenir; farklı temaslı analitik negatif kontrol eklendi. Fiziksel çizgi/yüzey yükleri ve öz ağırlık ayrı ağırlıklandırılarak işaretli çubuk ve kabuk sonuçları yeniden üretilir. Aktif UI ve tasarım kilitleri korunur; normatif yatay/düşey spektrum kombinasyonu ve W2 fiziksel kesit doğrulaması açık. İç ağ koordinatları float olarak zorlanarak tip dönüşüm riski giderildi. Yeni CI bekleniyor.

## v0.69j-vertical-signed-gravity — regresyon başarılı
49838583659 (7249cc57) başarılı: 6 model/24 ağırlıklı doğrudan çözüm, 1152 çubuk kaydı, 7152 kabuk kaydı; bağımsız null-space çözümüne en büyük serbestlik farkı 1,957e-11, tüm 24 durumda zemin yayları basınçta; analitik temas değişimi negatif kontrolü geçti. Yönetmelik birleşimi veya tasarım onayı değildir. Aynı commit 29/30 iş akışı başarılı.

## v0.69j-vertical-wall-refine-resultant — regresyon düzeltmesi adayı
49838584371 iç ağ testinde düğüm sözlükleri doğrudan koordinat kabul eden freebody.resultant fonksiyonuna verildi (TypeError). Yeni yük bileşkesi bağdaştırıcısı 1 tabanlı altı DOF'ı düğüm koordinatlarıyla eşler, tüm DOF kapsamını denetler ve remesh.resultant ile bağımsız karşılaştırır. Analitik kuvvet/moment, yanlış DOF ve iki üçgenli sınır koruma regresyonu eklendi. Rijitlik boyutu/sonluluk ve eski düğüm/kısıt korunumu kontrolü eklendi. Fiziksel yakınsama henüz doğrulanmadı; yeni CI sonucu bekleniyor. Aktif UI ve tüm tasarım kilitleri değişmedi.

## v0.69j-vertical-signed-vectors — doğrulama adayı
İç ağ düzeltmesi CI beklerken bağımsız imzalı statik sonuç aktarım defteri eklendi. Her çubuk I/J ve kabuk Gauss istasyonu fiziksel koordinat, yerel eksen, DOF, eleman/ana parça kimliği ve birimlerle bağlanır; dört yük durumu için tam eşzamanlı vektör ayrı saklanır. Bileşen min/max yalnız özgün durum kimliğine işaret eder; sahte zarf vektörü üretilmez. Kaynak/engine/durum SHA256, değişen geometri ve eksik/sonlu olmayan verinin reddi, temas maskeleri ve tasarım kilitleri denetlenir. Tanı statik vektörleridir, CQC işaretli eşzamanlı talep veya normatif birleşim değildir. Gerçek uygulama ve kesin RC aktarımı değişmedi; yeni CI bekleniyor.

## v0.69j-vertical-wall-refine-transport — regresyon düzeltmesi adayı
49841172187 (32410df2): düğüm bileşke ve sınır kontrolleri geçti, W2-equal özgün G/Q/G+Q çözümleri geçti; yeni ağın Playwright aktarımında numpy.int64 DOF serileştirme hatası ([280].dofs[0]). Çocuk DOF'ları yerel Python int olarak üretilir. Tarayıcı sınırında kimlik/DOF kapsamı, geometri sonluluğu ve gerçek JSON roundtrip doğrulanır; NumPy tamsayısı, kesirli, boolean, NaN ve sınır dışı DOF reddi ile gerçek Chromium aktarım testi eklendi. Yeni ağın fiziksel çözümü henüz doğrulanmadı. Eşzamanlı vektör CI sonucu bekleniyor. UI ve tasarım kilitleri korunuyor.

## v0.69j-vertical-signed-vectors — regresyon başarılı
49842506781 (83c2ec15): 6 model, 5940 istasyon, 23760 eşzamanlı statik vektör; negatif ve köken kontrolleri geçti. Normatif veya dinamik birleşim değildir.

## v0.69j-live-reference-gravity — doğrulama adayı
İlk canlı analiz ara hedefi için özgün JavaScript contact61rSolve, response69i.prepare ve sections68tc.ledger üzerinden G/Q ağırlıklı doğrudan tarayıcı çözümü, çubuk uçları ve CST/DKMT kabuk istasyonları eklenir. Altı model/dört durum mevcut bağımsız Python çözümüyle karşılaştırılır; kısıt tepkileri, temas kimliği, kuvvet ve montaj denetimi. Ayrı referans paneli ve JSON tanı çıktısı; hatalı girdide çıktı yok. Aktif HTML ve worker kaynak ofsetleri korunur, ayrı aday HTML CI artefaktı üretilir. Gerçek kullanıcı projesi, fiziksel cihaz ve normatif birleşim henüz açık. Perde ağ testi henüz tamamlanmadı; yeni CI bekleniyor.

## v0.69j-live-reference-gravity / wall interior refine — regresyon başarılı
53cbd5c5: 49843661612 ve 49843661706 başarılı. Canlı JS / Python 24 çözümde en büyük deplasman bileşeni farkı 1,957e-11; iç kuvvet ve temas kontrolleri geçti. W2 üç modelde 1836→2700 DOF; G+Q afin RMS kenar sıçraması 10,973→5,921; 9,783→5,219; 8,360→4,463 kN/m. İç ağ hassasiyeti, tam fiziksel denge veya normatif tasarım doğrulaması değildir. Kontrol sırasında 29/30 tamamlanmış başarılı, bir iş akışı sürüyordu.

## v0.69j-live-active-gravity — doğrulama adayı
Mevcut aktif proje verticalIntegration69j.assemble/prepare altyapısına doğrulanmış tarayıcı statik çözümü bağlandı. Açık G/Q, malzeme, temel ve etkin rijitlik beyanı; mevcut ortak montaj şablonu ayrıca DTS/spektrum ister (statik çözümde kullanılmaz). Üç düzenlenebilir geometri fikstüründe iki katsayı çifti, bağımsız Python KKT ve eleman sonuç karşılaştırması. Proje/girdi parmak izi, geçersizleşme, panel ve JSON indirme kilidi. Ayrı aday HTML oluşturulur, aktif uygulama/worker ofsetleri korunur. Yeni CI bekleniyor; gerçek kullanıcı projesi, fiziksel cihaz, genel ağ ve yönetmelik doğrulaması açık.

## v0.69j-live-active-gravity — regresyon başarılı
be4e6817: 30/30 push iş akışı başarılı. Weighted signed gravity 49844947464, job 153588268085: R1/L1/R5 aktif geometri, 6 doğrudan çözüm; en büyük bağımsız Python deplasman farkı 8,442e-12 m (karma serbestlik bileşenleri için m/rad). Genel proje veya normatif tasarım doğrulaması değildir.

## v0.69j-live-active-case-set — doğrulama adayı
0d10234b–a2557e35: aktif proje ortak montajı ve hazırlığı tek defa, 1–8 açık kimlikli G/Q yük durumu; her biri ayrı tek yönlü temas çözümü. Tam işaretli vektörler özgün durum kimlikleriyle korunur, zarf veya normatif birleşim üretilmez. Proje/girdi/durum sırası parmak izi ve geçersizleşme, aday panelde açık JSON girdisi ve ayrı JSON indirme. R1/L1/R5 için dokuz yeni bağımsız karşılaştırma, geçersiz kimlik/katsayı/sayı, değişen proje ve girdi, gerçek indirme testleri eklendi. Yeni CI sonucu görülmeden doğrulanmış sayma. Aktif review HTML, worker ofsetleri ve tüm tasarım kilitleri korunur. Sonraki öncelik: CI, gerçek kullanıcı geometrisi ve statik şablonu spektrum beyanından güvenle ayırma; model doğrulama, fiziksel iOS, normatif birleşim ve RC aktarımı açık.

## v0.69j-live-static-profile — doğrulama adayı
4d795d87 / ecefc305 / cc43b413: statik aday şablonu DTS, SDS, SD1 ve mod sayısı istemez. Özgün verticalIntegration69j.assemble fiziksel gövdesinden yalnız üç dinamik girdi kontrolü çıkarılmıştır; asıl motor HTML, düşey mod doğrulaması ve worker kaynak ofsetleri değiştirilmemiştir. Kütle kapsamı, psi, etkin rijitlik, belgeli malzeme/G/Q/temel, geometri ve temas kontrolleri zorunlu kalır. Sahte spektrum değerleri yok; seismicInputsUsed=false sonuç kaydı. Kaynak gövdesi birebir eşlik kapısı, üç referans geometrisinde fiziksel montaj karşılaştırması, dinamik eksik spektrum reddi, statik eksik veri negatif testleri ve yeni şablon denetimi eklendi. JS sözdizimi kontrolü geçti; tarayıcı/Python regresyonu henüz doğrulanmadı. Önceki case-set iş akışı 49847998667 son kontrolde kuyruktaydı. Yeni CI sonuçları alınmadan iki aday da doğrulanmış sayılmayacak. Tasarım kilitleri korunur. Sırada CI sonuçları, gerçek kullanıcı proje kapsamı, mobil kaynak limitleri ve fiziksel cihaz doğrulaması.

## v0.69j-live-project-validation — doğrulama adayı
131b7c17 / 4e2c6291: aktif statik sonuçlar için tekil düğüm/DOF, fiziksel eleman ve parça aidiyeti, yerel sağ el ekseni, I/J ve Gauss koordinatları, MPC referansı, sonuç kapsamı/sonluluk ve temas maskesi kontrolleri. JSON ortak meshInventory alanında düğüm, eleman, eksen, birim ve kesit kimlikleri yer alır; aynı case-set içinde bir kez saklanır. R2, R3, U1, T1 ek geometrilerinde bağımsız Python karşılaştırma ve hata enjeksiyon testleri eklendi; başarısızlıklar CI hatasıdır, atlanmaz. Yerel izole JS deneyinde geçerli iki düğümlü çubuk ve dört negatif kontrol (tekrarlı DOF, NaN, ters eksen, yanlış aidiyet) geçti. Bu deney bina çözümü doğrulaması değildir. Önceki iki adayın CI çalışmaları son kontrolde kuyruktaydı. Ana review HTML ve tasarım kilitleri değiştirilmedi. Sırada gerçek tarayıcı CI, geometri kapsamı hatalarının giderilmesi, aktif statik worker/iptal ve çıktı boyutu sınırı; kullanıcı projesi, fiziksel iOS ve yönetmelik doğrulaması açık.

## v0.69j-live-static-worker — doğrulama adayı
1bde6886 / 7635a379: aktif tekli ve çoklu statik panel ayrı Web Worker ile çalışır; mevcut düşey worker motor Blob'u yeniden kullanılır, ana HTML ve kaynak ofsetleri korunur. Analitik montaj/ağ/kapsam/yük durumu/paket aşamaları, iptal, proje/girdi ve durum parmak izi, eski mesajların reddi, 8 MiB girdi, mevcut 180 s ve 64 MiB parçalı çıktı bütçesi; bunlar tepe bellek ölçümü değildir. Yalnız özet ve JSON Blob ana iş parçacığına döner. Tarayıcı testlerinde tekli/çoklu indirme ve Python karşılaştırması, iptal, çalışırken girdi değişimi, yanlış model kimliği eklendi. Birleşik worker JS sözdizimi ve izole iş kimliği kontrolleri geçti. Tarayıcı API'leri için yerel taklitlerle R1 G+Q worker işleyicisi beş aşama ve 261640 bayt sonuç üretti: 16 çubuk parçası, 160 kabuk, max |Uz| 0.003278602 m, denge artığı 6.11e-14. Bu bir gerçek tarayıcı/cihaz testi ya da bağımsız mühendislik doğrulaması değildir. CI 49850654507 son kontrolde kuyrukta. Önceki adaylar da doğrulanmadan üretime aktarılmaz. Sırada gerçek Chromium/WebKit CI, kaynak bütçesi ve fiziksel iOS ölçümü, geometrik regresyon düzeltmeleri, yönetmelik ve RC aktarımı; tüm kilitler korunur.

## v0.69j-live-static-budget — doğrulama adayı
 dcbf1fd9 / b3714778 / 4be27bb4: aktif statik yük durumları ortak, iş kapsamına ait G/Q yük defteri ve elastik denetim seyrek satırlarını yalnız bir defa oluşturur. Her durumun temas çözümü, faktörleri ve işaretli sonuçları bağımsız kalır. Özgün çözücü değiştirilmedi. Sonuç hacmi için 2 milyon tahmini sayısal değer ve istenen durumların toplam 480 milyon çözücü iş sayacı sınırı eklendi; ikincisi durum tamamlandıktan sonra denetlenir, özgün tek çözüm sınırı ayrıca korunur. Montaj ve ilk G+Q referans çözümü toplam iş sayacına dahil değildir. 8 MiB girdi, 180 s ve 64 MiB JSON sınırları korunur. Kaynak defteri süre, iş sayacı, tepe faktör girdisi ve ayrışım sayısını kaydeder; bunlar gerçek RAM ölçümü değildir. İzole JS deneyinde R1/R2/U1 için üçer durum (G, G+Q, G-0,25Q), 732/954/2322 DOF, toplam istenen çözüm iş sayacı 1326906/1452318/16048956, tekil ve toplu G+Q deplasman farkı sıfır. Her üç deneyde yük defteri bir kez hazırlandı. Bütçe aşımı, geçersiz sayaç ve büyük sonuç hacmi reddi geçti. Tarayıcı API taklitli deneydir; bağımsız Python/Chromium ve fiziksel iOS testleri değildir. CI önceki adaylar dahil henüz doğrulanmadı; gerçek tarayıcı testleri, bellek kalibrasyonu, geometrik regresyonlar ve normatif RC aktarımı açık. Ana HTML ve tasarım kilitleri korunur.
