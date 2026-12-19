# Açık konular — v0.69j-topology
- Deneysel modal kat kesmesi ve dört ortalama hesaplandı. Normatif ortalama, fiziksel kat aidiyeti, mod yeterliliği, ağırlık eşleştirmesi ve TBDY 4.9.2 kesin kaynak teyidi açık.
- A1/B2 referans statik tanısı ve dışmerkezlik tekrar çözümü mevcut; B3 topoloji ve mesnet türü, A2/A3/B1 beyanlı ön kontrol var; model alanı/bağlantısı, kaydırılmamış modal periyot/özel Ct/kütle/yöntem doğrulaması ve modal ölçek aktarımı açık.
- Düşey deprem, kapasite tasarımı, eşzamanlı işaretli birleşimler.
- Betonarme hesaplarına güvenli aktarım; çizimler, metraj, rapor, genel regresyon.
- Bağımsız mühendis, ideCAD eş model, resmi standart ve lisans, fiziksel iPhone testleri.
- Native iOS/Xcode, imzalama ve TestFlight henüz yok.
- Erken v0.1–v0.31 ve bazı ara kayıtlar doğrulanmadı; paket tam sohbet dökümü değildir.
- GitHub yeni depo oluşturma aracı yok; uzaktan yükleme yapılmadı.
Ayrıntılar MASTER_PLAN.md. Üretim tasarım kilitlerini koru.

- Kaydırılmamış referans modları ve kütle merkezi tanısı yapıldı; temel hariç üstyapı katılımı, gerçek mesnet/rütbe, B3, otomatik düzensizlik ve modal ölçek aktarımı açık. Yeni panel canlı test süresi aşıldı.

- Üstyapı projeksiyon/işaretli arayüz kütlesi ayrımı ve beta aday aktarımı var; gerçek TBDY yeterlilik ve düzensizlik kararı açık. İki X+ model, Y ve negatif dışmerkezlik, canlı panel, regresyon ve mod sayısı duyarlılığı tamamlanmadı. Git nesne veritabanı yok; güncelleme ZIP olarak teslim edildi.

- Önceki upper-scale X+ ve yeni 24 durum tamamlandı; 16 mod sadece R1 X+ doğrulandı. Gerçek bina tabanı, %95/%3 normatif modal yeterlilik, mod sayısının artırılması, tüm eski regresyon ve fiziksel cihaz açık. Düşey deprem ve kapasite tasarımı geliştirilmedi.

- v0.69j-vertical: spektrum ve global Z tanısı mevcut. W2-equal ve W2-centered 10 mod düşey katılımı %1 altında; W2-offset %92,22. Zorunlu yerel düşey mod çözümü, mesnet/kolon aktarımının otomatik sınıflandırması, gerçek kütle yeterliliği ve eşzamanlı tasarım birleşimleri açık. Önceki regresyonlar yeniden çalıştırılmadı. GitHub aktarımı yok.

- v0.69j-vertical-local: ideal kiriş/konsol tanısı tamamlandı, gerçek bina bağlantılı çözüm değil. Aktarma/eğik kolon ve esnek mesnet, otomatik eleman seçimi, gerçek EI/kütle, kesme deformasyonu, kesin modal yeterlilik ve birleşim aktarımı açık; düğümsel kütle UI'da yok. Tam regresyon ve fiziksel cihaz yapılmadı. GitHub aktarımı/commit yok.

## v0.69j-vertical-coupled
- Bağlı X-Z düzlem tanı modeli; gerçek 3B proje otomatik aktarımı, kabuk/bağ kısıtları, fiziksel üye gruplama, esnek mesnet gerçek değerleri ve kütle muhasebesi açık.
- Tek bileşen birleşimi beyanlı statik/yatay veri kullanır; eşzamanlı N/V/M ve betonarme aktarımı kilitli. Modal yeterlilik kesin onaylanmadı. Tüm eski regresyon, fiziksel iPhone, ideCAD eş model doğrulaması açık.

## v0.69j-vertical-integration
Aktif proje global Z modal tanı ve fiziksel eleman/ağ/istasyon eşleştirmesi eklendi. 6 referans, 3 sentetik aktif model ve 17 birim/sınıflama testi. Gerçek yerel 3B alt ağ, mesnet empedansı, yerel yeterlilik, tasarım birleşimleri ve RC aktarımı açık; tasarım kilitli. GitHub aktarımı yok. Ayrıntı: v69j-vertical-integration/surum-kaydi.md ve summary.json.

## v0.69j-vertical-substructure
- [x] Aktif ağdan tam fiziksel üyeli alt sistemler, MPC sınırları, örtüşme ve kütle kontrolleri. Sınır yoğunlaştırması yalnız bağımsız küçük deneyde sınandı.
- [ ] Sırada gerçek dış sistemin kütle ve rijitlik paylarını ayırma, MPC dönüşümü, frekansa bağlı empedans ve tam 3B karşılaştırma var. Ardından yerel mod yeterliliği, izlenebilir eşzamanlı birleşimler ve kapasite tasarımı. Üretim aktarımı kapalı.
- [ ] Özgün MASTER bundle zinciri, manifesto, kullanıcı projesi ve özel GitHub erişimi eksik. Ayrıntılar Son_Teknik_Surum_Kaydi.md ve GITHUB_AKTARIM.md içinde.

## v0.69j-vertical-impedance
- [x] MPC sonrası global dinamik yoğunlaştırma, dış denge, tam sistem geri çözümü ve panel deneyi.
- [ ] Sonraki aşamada yerel ve dış eleman K, M ve yük katkılarının aidiyetini ayır. Toplamları global sistemle karşılaştır. Dış yükü ve bağ dönüşümlerini doğrulamadan bağımsız empedans kullanma. Ardından yerel mod yakınsaması ve yeterlilik. Tasarım aktarımı kilitli.

## v0.69j-vertical-partition
- [x] Özel GitHub deposuna development dalı ve sürüm etiketleri aktarıldı. Önceki erişim engeli giderildi. Tam eski MASTER geçmişi ve manifesto hâlâ eksik.
- [x] Fiziksel katkılar MPC öncesinde ayrıldı ve global toplamlarla karşılaştırıldı.
- [ ] Sırada ortak T dönüşümünde dış yük ve dinamik rijitlik yoğunlaştırması, tam sistem karşılaştırması, ardından yerel mod yeterliliği var. Tasarım kilitli.

## v0.69j-vertical-condensation
- [x] Ortak MPC dönüşümü, dış dinamik tepki ve yük yoğunlaştırması, kısıtlı kütle tahmini ve tam sistem denetimleri.
- [ ] Yerel Z uyarısına özel Ritz çözümü ve mod yakınsaması. Ardından istasyon kuvveti ve birleşim denetimleri. Tasarım kilitli.

## v0.69j-vertical-ritz
- [x] Yerel Z Ritz tanısı, kısıtlı referans, 8/16/32 vektör karşılaştırması ve tam spektrum periyot denetimi.
- [ ] 32 vektörlü altı deneyde 116/192 vektörün artığı yüksek. Tam spektrumda eksik kütle ve mod kümelerini incele, hedefli yakınsama ve istasyon duyarlılığını doğrula. Yeterlilik ve tasarım kilitli.
- [x] Altı model için çevrimdışı tam spektrum kütle ve statik esneklik denetimi. R5 ve W2-equal örneklerinde baskın katkılar ilk 32 global modun dışında. Hedefli çözümde bu örnekleri denetle.

## v0.69j-vertical-stations
- [x] Yerel birim Z ivmesiyle statik çubuk uç kuvvetleri, tam çözüm ve 8/10/16/32/64/128 mod duyarlılığı.
- [ ] On global modla en büyük fark %120,95. Düşey mod kümelerinin hedefli çözümü, artık ve istasyon kuvveti yakınsaması, bağımsız spektrum örneği ve normatif kapsam teyidi gerekiyor. Bu sonuçlardan yük birleşimi veya donatı talebi üretme.

## v0.69j-vertical-frequency · çevrimdışı inceleme
- [x] Altı modelde 0,5/1/2 Hz harmonik uç kuvvetleri ve statik artık duyarlılığı. 18 tam spektrum karşılaştırması geçti. Uygulama sürümü vertical-stations.
- [ ] Yakın mod kümeleri, sönümlü tepki, rezonans çevresi, farklı yük biçimleri ve bağımsız eş model teyidi. Statik artık deneyi spektrum veya tasarıma uygulanmayacak.

## v0.69j-vertical-adaptive
- [x] Üç harmonik denemede uyarlamalı uç kuvveti karşılaştırması ve çevrimdışı 48 sönümlü kontrol.
- [ ] Altı durumda sönümsüz pozitif tanımlı çözüm kapsamı aşıldı. Sönümlü çözümün bağımsız mobil doğrulaması, mod kümeleri ve spektrum yeterliliği açık. Yük birleşimi ve betonarme aktarımı kapalı.

## v0.69j-vertical-damped
- [x] Mobil tarayıcıda Rayleigh sönümlü tam sistem ve karmaşık I/J kuvvetleri. 48 SciPy karşılaştırması.
- [ ] Ritz frekans seçiminin tam mod kümelerine göre kontrolü, bağımsız spektrum ve istasyon yakınsaması. Sönümsüz kapsam engelleri, gerçek proje, fiziksel cihaz ve mevzuat kontrolleri açık. Tasarım aktarımı kapalı.

## v0.69j-vertical-clusters
- [x] Global Z frekans kümeleri, çubuk uçlarında CQC gelişimi ve altı modelin tam pozitif spektrum karşılaştırması.
- [ ] W2-equal My için %99,21 ve W2-centered N için %97,53 normalize fark. Otomatik mod genişletme, son kümenin kapanış denetimi ve yerel istasyon yeterliliği gerekiyor. Tasarım kapalı.

## v0.69j-vertical-expand
- [x] İsteğe bağlı 42 modlu ek çözüm, açık son küme dışlanarak çubuk uç farkları ve altı tam spektrum denetimi.
- [ ] W2-equal %7,35, R5 %2,81 fark sürüyor. Daha geniş modal taban, mobil işlem süresi, iptal ve eksik mod etkisi incelenmeli. Tasarım aktarımı kapalı.

## v0.69j-vertical-tail
- [x] 48 modlu ek çözüm, tam referansa göre tüm kapalı grup sonları taraması ve CQC uç kuvveti denetimi. W2-equal %0,104 ve R5 %0,096.
- [ ] Mobil arka plan çözümü, iptal ve bellek bütçesi. Yeni yapılarda eksik modları tam spektruma erişmeden sınırlama, yerel yeterlilik ve bağımsız eş model teyidi. Tasarım izni yok.

## v0.69j-vertical-worker
- [x] Aktif düşey analiz için arka plan işlemi, iptal, aşama gösterimi, özet ve indirme ayrımı, Chromium ve WebKit testleri.
- [ ] Fiziksel iOS bellek ve süre ölçümü, büyük model sınırları, proje değişiminde erken durdurma, eksik mod ve tasarım yeterliliği. Üretim kilitli.

## v0.69j-vertical-budget
- [x] Süre ve çıktı boyutu denetimi, parçalı JSON, erken iptal ve gecikmiş mesajların reddi.
- [ ] Fiziksel iOS üzerinde tepe bellek ve süre kalibrasyonu, büyük projelerde modal kapsam, eksik mod ve istasyon yeterliliği. Tasarım kilitli.

## v0.69j-vertical-review
Eksik mod sınırı, işaretli yatay ve düşey istasyon eşlemesi, fiziksel iOS ve bağımsız eş model teyidi bekliyor.

## v0.69j-vertical-bound
Beş modelde son kesimde hiçbir bileşen için %1 koşulu gösterilemedi. Yaklaşık mod hatasını kapsayan ve mobil belleğe uygun bir sınır gerekli.

## v0.69j-vertical-projection
Sınır daraldı ancak beş modelde %1 gösterilemedi. Çok küçük kütlelerin kaybı, tam spektruma bağımlılık ve bellekte yoğun matrisler açık.

## v0.69j-vertical-inertia
Yoğun ayrışım, fiziksel iOS ölçümü ve tutulan modların bağımsız hata sınırı açık. Beş modelde %1 gösterilemedi.

## v0.69j-vertical-response
Toplam %1 koşulu yalnız R1’de 120 bileşende gösterildi. Spektrum kapsamı, yuvarlama güvencesi ve mobil maliyet açık.

## v0.69j-vertical-bands
Toplam %1 koşulu 168 bileşende gösterildi. Dört modelde hiçbir bileşen eşiği karşılamadı. Ek üç ayrışımın maliyeti ve spektrum kapsamı açık.

## v0.69j-vertical-sparse
Faktör alanı azaldı. Toplam süreç belleği, cihaz ölçümleri ve yoğun temel modal denetimlerin maliyeti açık.

## v0.69j-vertical-profile
Seyrek yöntem altı modelde daha yavaş ölçüldü. Bellek farkı %1 altında. Gerçek cihaz ve tarayıcı maliyeti açık.

## v0.69j-vertical-reuse
Kazanımlar Linux doğrulama sürecinde ölçüldü. Mobil cihaz, farklı spektrumlar ve işaretli istasyon eşlemesi açık.

## v0.69j-vertical-spectra
Haricî sonuç dizilerinin aynı model ve spektrumdan geldiği otomatik doğrulanmıyor. İşaretli istasyon girdileri ve fiziksel iOS denetimi açık.

## v0.69j-vertical-match
Merkezî 10 mod dışındaki durumlar, ek dışmerkezlik ve işaretli statik yükler açık. Kaynak doğrulaması için güvenilir üretim özeti gerekir.

## v0.69j-vertical-offset
Arşivde ayrı G ve Q iç kuvvetleri yok. Temas durumları, A1 büyütmesi, yatay ölçekler, iOS ve mevzuat teyidi açık.

## v0.69j-vertical-gravity
Özgün uç kuvvetleri bölünmüş modal ağda doğrudan kullanılamaz. Ara kesitler, kabuk iç kuvvetleri ve yük aktarımı açık.

## v0.69j-vertical-remesh-gravity — MiniCad 9 doğrulama adayı
- [ ] Bölünmüş v69c ağ için ayrı G/Q/G+Q temas çözümü, bağımsız indirgenmiş çözüm, imzalı I/J ve MPC ara düğüm dengesi test kodu eklendi. GitHub Actions sonucu doğrulanmadan tamamlanmış sayma.
- [ ] Kabuk iç kuvvetleri, eşzamanlı birleşimler, bağımsız eş model, mevzuat ve fiziksel iOS açık. Üretim ve betonarme aktarımı kilitli; aktif review uygulaması değişmedi.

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


## v0.69j-live-mpc-reactions
- Özgün MPC satırlarına tepki ayrıştırması aday API ve QR testleri mevcut; gerçek tarayıcı CI henüz teyit edilmedi. Normal çözüm/panel entegrasyonu, fiziksel bağlantı kuvveti ve kapasitesi, gruplu serbest cisim dengesi, açık zemin teması ve fiziksel iOS açık. Kesin tasarım aktarımı yok.


## v0.69j-live-mpc-inspector
- Aday inceleme worker'ı ve satır kuvvetleri ekranı eklendi; bağımsız QR/gerçek model/Chromium CI henüz teyit edilmedi. Tür bazlı bileşke fiziksel bağlantı kapasitesi değildir. Gerçek açık temas durumları, kabuk kesit/zımbalama, fiziksel cihaz ve standart doğrulaması açık.


## v0.69j-live-foundation-uplift
- İzole üç yaylı tam/kısmi temas testi geçti. Eksantrik R1 bina modeli CI sonucu henüz yok. Düğüm katkı alanı, geometrik temas sınırı değildir; sürekli basınç, geoteknik kapasite, zımbalama ve RC aktarımı doğrulanmadı.


## v0.69j-live-shell-cut
- Kabuk kesit integralinin izole analitik testi geçti. Gerçek model CI, afin geri kazanım fiziksel doğrulaması, serbest cisim dengesi, kapalı çevre ve zımbalama hesabı açık. Kesit kabuk katkısı tek başına tasarım talebi değildir.


## v0.69j-live-shell-perimeter
- İç dikdörtgen çevre analitik testi geçti, gerçek model CI doğrulanmadı. Ayrık temas tepkileri sürekli basınç integrali değildir. Kaynak yükleri, çubuk/MPC katkıları, fiziksel serbest cisim dengesi, kolon ve normatif zımbalama çevresi/kenar/köşe halleri açık; RC aktarımı kapalı.


## v0.69j-live-punching-equilibrium
- Kaynak yükü ve ayrık düğüm etkileriyle karma çevre denge tanısı eklendi. Yapay dengeli örnek geçti; fiziksel kolon bağlantısı ve gerçek proje dengesi henüz doğrulanmadı. Net kısıt tepkisi tekil kolon kuvveti değildir; sürekli zemin basıncı, ağ yakınsaması, kritik çevre geometrisi ve normatif dayanım açık. CI bekliyor.


## v0.69j-live-punching-column
- Radye kolon adayında 5 özgün alan bağı ve açık ofsetli otomatik çevre geometri testi geçti. Gerçek bina CI ve fiziksel kuvvet/bağlantı doğrulaması açık. Kullanıcı ofseti normatif kritik çevre değildir. Döşeme/kenar/köşe/dönük kolon, ağ yakınsaması ve RC aktarımı doğrulanmadı.


## v0.69j-live-punching-transfer
- Özgün MPC satırlarından kolon-radye kuvvet ayrıştırması ve bağımsız uç karşılaştırması sentetik testte geçti. Gerçek R5 CI bekliyor. Ağ yakınsaması ve fiziksel serbest cisim dengesi doğrulanmadı; kolon bağlantı kapasitesi veya zımbalama tasarım kuvveti olarak kullanılamaz.


## v0.69j-live-punching-convergence
- Üç ağlı karşılaştırıcı sentetik testi geçti; gerçek R1 ağ çözümleri ve CI henüz doğrulanmadı. Mobil arayüz entegrasyonu açık. Kullanıcı toleransı tek başına fiziksel yakınsama kanıtı değildir; normatif zımbalama/RC aktarımı kapalı.


## v0.69j-live-punching-design
- Harici yük girdili iç radye eksenel dayanım adayı analitik testi geçti. Gerçek FEM kuvvetleri tasarıma aktarılmadı. Gerçek üç ağ ve CI, moment/deprem, yakın boşluk/kenar/köşe, donatı, yük birleşimleri ve mobil ekran açık; kesin RC tasarım kapalı.


## v0.69j-live-punching-eccentric
- TS500 iki eksenli dışmerkezlik ve TBDY moment paylaşımı adayları harici girdilerle test edildi. TBDY gerilme dağılımı/atalet, donatı, kenar/köşe, gerçek yük birleşimleri, mobil panel ve CI açık; kesin RC aktarımı kapalı.


## v0.69j-live-punching-stress
- Harici D etkili iç dikdörtgen gerilme adayı yayımlanmış örnekle karşılaştırıldı; tam fiziksel moment dengesi, gerçek yükler ve FEM yakınsaması doğrulanmadı. Donatı hesabı ve detayları, kenar/köşe ve mobil panel açık; CI bekliyor, RC aktarımı kapalı.


## v0.69j-live-punching-reinforcement
- Harici gerilme ile dört donatı seçeneğinin sayısal kontrolü mevcut. Gerçek yerleşim, ankraj, çakışma, donatı boyları/metrajı, dış çevre FEM gerilmesi ve CI doğrulanmadı. Tasarım aktarımı kapalı.


## v0.69j-live-punching-layout
- Düzenli konum ve düz gövde metrajı sentetik testi geçti. Gerçek imalat boyu, kanca/başlık, ankraj, donatı çakışması, dış çevre gerilmesi ve CI doğrulanmadı. Şerit/ray ve mobil gösterim henüz açık; RC aktarımı kapalı.


## v0.69j-live-punching-rails
- Şerit/ray düşey kol yerleşimi ve kritik alan örneği geçti. Dış dikdörtgen yalnız engel zarfıdır; eğik normatif çevre ve dış gerilme, gerçek etriye/ray imalat boyları, ankraj ve tam çakışma, mobil gösterim ve CI açık. RC aktarımı kapalı.


## v0.69j-live-punching-outer
- Eğik çevre açık konveks ofset varsayımıdır, normatif çevre değildir. Harici V/M ile üç bileşenli çizgisel gerilme dengesi sentetik testte geçti. Gerçek dış FEM bileşkeleri, normatif uygunluk, uzanım optimizasyonu, mobil panel ve CI açık.


## v0.69j-live-punching-visual-report
- Ortak aday raporu ve görsel ekran kaynakta mevcut; izole hesap geçti. Browser/CI, ana uygulama, normatif çevre/gerilme, gerçek FEM aktarımı, imalat ve PDF/nihai hesap raporu henüz doğrulanmadı. Kesin tasarım kapalı.


## v0.69j-live-punching-FEM-integration
- 29/30 CI başarılı; başarısız aktif testte model kimliği hatası (autosave revizyonu olası neden), test ortamı izolasyonu değiştirildi. Yeniden CI sonucu görülmeden çözülmüş sayma. Özgün kolon kuvveti ile diğer çevre katkıları sentetik dengede ayrıldı; gerçek d/2 FEM, üç ağ, sürekli temas, normatif birleşim ve RC aktarımı açık.


## v0.69j-live-system-validation
- Üç gerçek genişletilmiş R1 ağı çözüldü; 5% bütünsel hassasiyet sağlanmadı (134.7%/86.8%). Basınç alan geri kazanımı ilk/son %0.102 farkla ayrı tanı olarak eklendi. Kabuk kesit kuvvetleri, moment, gerçek temas sınırı, normatif kombinasyon ve tam browser CI açık; RC aktarımı kapalı.


## v0.69j-live-shell-force-recovery
- Yama geri kazanımı Fz son çift farkını %2.61'e düşürdü fakat moment %7.81 ve yüksek yerel fit artığı var. Dengeyi zorla düzeltmedi; ham Gauss ve geri kazanım ayrı. Fiziksel kesit dengesi, gerçek temas sınırı, CI ve normatif aktarım açık.


## v0.69j-live-shell-equilibrium-recovery
- İki taraflı kenar akısı ve üçgen integral özdeşliği doğrulandı; yama sıçramasız olması fiziksel denge kanıtı değil. İnce ağ geri kazanılmış Fz artığı -1.55255 kN, Mx +.26953 kNm; bütünsel %5 test geçmedi. Dış yük/kenar dengesi, temas sınırı, tam CI ve normatif aktarım açık.


## v0.69j-live-shell-external-balance
- Tüm kabuk sınır yük bütçesi yalnız aynı düzlem ve başka fiziksel kabukla ortak düğümü olmayan kapsamda; eksik kayıt reddedilir. Ham/yama dış sınır artığı ve iç sıçrama ayrıdır. Global artık sıfır olsa dahi yerel dış kenar koşulu veya fiziksel denge kanıtı değildir. Sürekli temas, üç ağ gerçek regresyonu, normatif ve kesin RC aktarımı açık.


## v0.69j-live-shell-equilibrated-flux
- Yalnız açıkça beyan edilmiş dış kenar normal akısı ve üçgen başına sabit enine yayılı yük. Gerçek radye serbest kenar koşulu, nokta/MPC/temas yükü dağıtımı ve eğilme momenti dengesi çıkarılmaz. RT0 sonucu orijinal Gauss kayıtlarından ayrı; fiziksel tasarım, zımbalama ve RC aktarımı kapalı. Bağımsız tarayıcı regresyonu açık.


## v0.69j-live-shell-affine-load-ledger
- Düğüm başına paylaştırılan afin yükler yalnız eşdeğer sanal iş temsilidir; negatif temas yoğunluğu oluşabilir ve fiziksel zemin çekmesi olarak kabul edilmez. Sabit yük projeksiyonu kuvveti korur, momenti korumayabilir. Gerçek kolon/temas dağılımı ve sınır koşulu, moment dengesi ve CI açık; RT0 otomatik aktarım ve kesin RC kapalı.


## v0.69j-live-raft-contact-front
- İşaretli oturma kırpımı, ayrık yay çözümünün son işlemidir; sürekli temas yeniden çözülmez. Yalnız sabit zemin modülü ve tüm düğümlerde özgün yay kaydı kapsamda. Basınç integrali ayrık tepkiden farklı olabilir, denge zorlanmaz. Gerçek sınır, kolon ayak izi, moment dengesi ve CI açık; kesin RC aktarımı kapalı.


## v0.69j-live-column-footprint
- Eksenlerle hizalı dikdörtgen kolon ayak izi ve aynı düzlem üçgen kabuk kapsamda; özgün MPC dağılımı değiştirilmez. Eşit toplam kuvvet/moment, eşit yerel dağılım veya fiziksel birleşim kapasitesi değildir. Dönük kolon, gerçek ağ CI, moment akısı ve fiziksel basınç/gerilme aktarımı açık. Kesin RC/zımbalama aktarımı kapalı.


## v0.69j-live-shell-local-balance
- Yerel diverjans özdeşliği, ham veya yama alanının matematiksel tutarlılığını ölçer; fiziksel kaynak yük dengesi veya birleşim kapasitesi kanıtı değildir. Yerel kaynak yük integrali, moment akısı, gerçek temas çözümü ve üç ağ CI açık. Kesin RC ve zımbalama aktarımı kapalı.


## v0.69j-live-local-column-source-balance
- Afin kaynak temsili yerel çevreye özgün düğüm etkisinden farklı kuvvet/moment taşıyabilir; fiziksel kolon basıncı değildir. Kırpılmış temas da sürekli çözüm değildir. Dört senaryo ayrı, artık düzeltilmez ve otomatik tasarım seçimi yoktur. Gerçek üç ağ, tarayıcı CI, fiziksel moment akısı ve temas çözümü açık.


## v0.69j-live-system-regression
- Üç ağda tanı modülleri çalıştı; fiziksel yakınsama sağlanmış sayılmaz. 60 cm ağ düğüm basıncı+yama Fz artığı -1.552546 kN, Mx +.269532 kNm. Eksantrik R1 iki yönde 33 açık düğüm, 7.289435 m² kırpılmış açıklık; toplam ayrık ve kırpılmış tepki farkı 40.604744 kN. Sürekli temas yeniden çözülmedi. Node CLI ve Chromium/NumPy bağımsız CI henüz çalıştığı teyit edilmedi, önceki CI kuyrukta. Kesin tasarım kapalı.


## v0.69j-live-consistent-contact-operator
- Operatör mevcut ayrık çözümde değerlendirilir; yeni sürekli temas deplasmanı çözülmemiştir. Ayrık yay rijitliğinin çıkarılması, kısıtlı Newton adımı, çizgi arama ve bağımsız çözüm karşılaştırması açık. Sıfır oturmalı üçgende sıfır genelleştirilmiş türev seçilir. Node CLI ve Chromium/NumPy CI teyidi açık; RC aktarımı kapalı.


## v0.69j-live-consistent-contact-newton
- Ayrı deneysel sürekli temas çözümü tek yatay radye, sabit ks, doğrusal elastik küçük deplasman, homojen MPC kapsamındadır. Yeni deplasmanlar elde edilir fakat kabuk/çubuk kesit sonuçları henüz bu çözümden geri kazanılmıyor. Bağımsız NumPy/SciPy KKT, ağ yakınsaması, geoteknik kapasite, fiziksel moment akısı, Chromium/Node CLI CI açık. Ana uygulamada ayrık çözüm korunur; RC aktarımı kapalı.


## v0.69j-live-continuous-action-recovery
- Sürekli temas sonuçları ayrı şema, ayrık temas denetimine veya RC tasarıma verilmez. Net kısıt tepkisi gerçek MPC satır uzayına projekte edilir, artık ayrıca denetlenir. Bağımsız NumPy/SciPy KKT ve Gauss karşılaştırması, fiziksel yerel moment akısı, ağ yakınsaması, geoteknik kapasite, Node CLI/Chromium CI ve ana uygulama aktarımı açık.


## v0.69j-live-independent-contact-kkt
- R1 732 DOF üç yük durumu ayrı KKT algoritmasıyla doğrulandı. Referans aynı özgün elastik matrisi, yük defteri ve kabuk operatörlerini kullanır; bağımsız DKMT formülasyonu veya geoteknik kapasite kanıtı değildir. Daha büyük modeller, ağ yakınsaması, SciPy/Chromium/Node CLI CI ve ana uygulama aktarımı açık. Kesin tasarım kapalı.


## v0.69j-live-continuous-mesh-sensitivity
- Kısmi temas R1 son iki ağ en büyük global gösterge farkı %0.162931; 100 m² tam temas sabit kolon çevresi son iki ağ ham kesit maksimum %21.025321, yama %8.157939. %5 deneysel tarama ölçütü, yönetmelik ölçütü değil. Yerel iç kuvvetler ağ yakınsaması başarısız, kesin RC/zımbalama aktarımı kapalı. Daha ince ağ, fiziksel yerel moment akısı, bağımsız CI, geoteknik doğrulama açık.


## v0.69j-live-continuous-local-freebody
- 60 cm ağda ham Mx artığı +3.197756 kNm, yama Mx +.263039 kNm; yama Fz -1.463698 kN. Yama yerel denge artığı azalsa da önceki ağ yakınsama başarısızlığı giderilmedi. Mevcut mesh oluşturucu 60 cm altını reddeder; sınır değiştirilmedi. Fiziksel moment akısı, yerel inceltme, bağımsız CI ve kesin RC aktarımı açık/kapalı ayrımı korunur: kesin tasarım kapalı.


## v0.69j-live-local-refinement
- Tek kademe kolon ayak izi sıklaştırması çalışır; iki kademe (40 ve 100 cm dolgu) özgün ön ayrık temas çözücüsü işlem bütçesini aştı. Global 60 cm hedef sınırı korunur. Otomatik hata göstergeli adaptivite, perdeye özel sıklaştırma, üç ağ yakınsaması, Node CLI/Chromium CI ve kesin RC aktarımı henüz doğrulanmadı. Kesin tasarım kapalı.


## v0.69j-live-local-refinement-two-level
- İki kademe 100 cm dolgu ile tam temas R1 artık çalışır; son çift deneysel %5 tarama altında olsa da 0/1 çift %24.1902 ve fiziksel yakınsama ispatı yoktur. Ham moment denge artığı yaklaşık .795 kNm kalır; yama .0472 kNm. Büyük kısmi temas/başka geometri, otomatik adaptivite, perde özel bölgesi, bağımsız CI ve geoteknik doğrulama açık. Kesin RC/zımbalama aktarımı kapalı.


## v0.69j-live-refinement-diverse-contact
- R1 25 m² kısmi temasta üç kademe global tarama son çift %0.050586; yerel kesit bu örnekte karşılaştırılmadı. L1/W2/W2-offset iki ağlı global tarama, yalnız kolon ayak izi sıklaştırması; perde özel bölgesi veya üç ağ yakınsaması değildir. Kaynak perde-temel temas kimlikleri W2/W2-offset'te ikişer doğrulandı, perdeye özel ağ algoritması henüz bağlanmadı. Node CLI/Chromium CI, yerel moment akısı ve fiziksel yakınsama açık; kesin tasarım kapalı.


## v0.69j-live-wall-region-refinement
- Tam perde ayak izi uyumlu grid denemesi MPC dönüşüm satırı dolgu sınırında durdu; sınır artırılmadı. Çalışan profil yalnız eksen paralel dikdörtgen perde çevresini işaretler, kolon uyumu korunur; perde kenarları tam ağ uyumlu değildir. İki kademe, perde bağlantı tepki bileşenlerinin bağımsız ayrıştırması, fiziksel moment akısı ve Node CLI/Chromium CI açık. Kesin tasarım kapalı.


## v0.69j-live-wall-foundation-transfer
- İki perde modelinde iki kademe başarıldı; ofset örnekte son iki ağ altı bileşen arayüz farkı max %2.402482 (1 kN/kNm tabanlı deneysel ölçüt). Bu, düğüm MPC aktarımının algebraik denetimidir; fiziksel birleşim kapasitesi, perde kesit kenar uyumu, yerel gerilme/akı ve betonarme uygunluğu kanıtlanmadı. d2f26d37 CI 29/30, Weighted signed gravity diagnostics eski montaj metin kontrolünde durdu; izinli farkların birebir eşitlik denetimi güncellendi, yeniden CI sonucu henüz yok. Node CLI teyidi yok. Kesin RC aktarımı kapalı.


## v0.69j-live-wall-base-section-freebody
- Radye ağının sıklaştırılması perde kabuk ağını sıklaştırmaz. 37/113 cm tam genişlik kesitlerinde fiziksel serbest cisim artıkları kalır; alan ağırlıklı yama kimi bileşenlerde ham sonucu kötüleştirir (W2 P16 37 cm, 2. kademe Fz ham .283799 kN, yama 12.115942 kN). Bu nedenle yama otomatik tasarım kaynağı değildir. Perde kabuk ağı yakınsaması, yerel akı dengesi, tam perde ayak izi kenar uyumu, bağımsız CI/Node CLI ve kesin RC aktarımı açık/kapalı ayrımı korunur; kesin RC kapalı.


## v0.69j-live-wall-shell-refinement
- Perde kabuk bölgesel sıklaştırması çalışır, otomatik hata göstergeli adaptivite değildir. Ham ve yama artıklar sıfır değil; bazı ara seviyeler kötüleşir. Tam perde ayak izi uyumu, dengeli N/M/Q akısı, bağımsız CI/Node CLI ve kesin betonarme doğrulaması açık; kesin tasarım kapalı.


## v0.69j-live-balanced-wall-line
- Çizgi düzeltmesi altı bileşen dengeyi tanım gereği sağlar; fiziksel gerilme veya 2B dengeli kabuk alanı değildir. Kuvvet/çift norm ölçeği perde kalınlığıdır (deneysel tercih). Son kademe max ağırlıklı düzeltme W2 %0.150853, W2-offset %0.173870. Hücre/kenar moment akısı, bağımsız fiziksel doğrulama, tam perde ayak izi uyumu, Node CLI/CI ve kesin RC aktarımı açık; kesin tasarım kapalı.


## v0.69j-live-conservative-shell-edge-network
- Kenar ağı hücre kuvvet/moment toplamını cebirsel olarak sağlar; tüm kaynak düğüm kuvvetleri afin alan yüküne yayılır, dış akı sıfır varsayılır. Fiziksel sınır gerilmesi, simetrik kabuk tensörü ve constitutive uyum doğrulanmadı. İnce ağda bile ağırlıklı kenar düzeltmesi W2 %27.1268, W2-offset %27.8316; çizgi düzeltmesi ile aynı norm değildir. Fiziksel alan/akı, bağımsız CI/Node CLI ve kesin RC aktarımı açık; kesin tasarım kapalı.


## v0.69j-live-shell-boundary-load-split
- P1 sınır yükü eşdeğerliği cebirseldir; köşe yüklerinin komşu kenar boyuna göre paylaştırılması fiziksel gerilme dağılımı kanıtı değildir. İç yük yayma, simetrik kabuk tensörü, fiziksel moment akısı, tam perde ayak izi uyumu ve bağımsız CI/Node CLI açık. En ince ağ sınır ayrımlı düzeltme W2 max %7.9571, W2-offset max %12.0099; kesin RC kapalı.


## v0.69j-live-affine-shell-tensor-compatibility
- Afin simetrik N/M ve Q için 24 katsayı, 18 kenar bileşkesi denkleminde rank 17. W2 tüm hücreler kenar bileşkesi toleransında, ofset en ince ağ 1150/1208; kalan 58 uyumsuz. Kenar uyumu noktasal çekme sürekliliği veya fiziksel diferansiyel denge değildir. En ince W2 max moment PDE artığı 4.430041 kN/m, W2-offset max kuvvet 18.876919 kN/m², moment 11.844330 kN/m. Yerel katsayı düzeltmeleri büyük olabilir (W2 max 426.551%); kaynak ham/yama sonuçları saklanır. Bağımsız CI/Node CLI, fiziksel yük dağılımı ve kesin RC açık değil.


## v0.69j-live-polynomial-shell-pde-edge-fit
- Yüksek derece alanı 3392 hücrede mevcut cebirsel yük defteri ile PDE ve entegre kenar bileşkesi uyumunu sağladı. Noktasal kenar sürekliliği, gerçek fiziksel sınır yükleri, constitutive ve gerilme doğruluğu henüz kanıtlanmadı. Simetrik kabuk düzlem normaline drilling yük çifti temsil edilemez; açık artık ve temsil kilidi korunur. Bağımsız Node CLI/CI, gerçek proje ve yönetmelik doğrulaması açık; kesin RC kapalı.


## v0.69j-live-polynomial-trace-reduction
- İç kenar sıçraması azaltılır, sıfır yapılmaz. En ince W2 max ağırlıklı oran %3.9356 -> %2.0194; W2-offset %4.8758 -> %2.2613. Dış kenar dağılımı değişebilir (en ince ofset max ağırlıklı RMS 1.10316 kN/m eşdeğeri); entegre bileşkeler korunur, noktasal dış sınır uyumu doğrulanmadı. 8 adım, 1500 hücre ve 250M tahmini işlem sınırı; daha büyük ağda iz deneyi yapılmaz veya işlem sınırında durur. Fiziksel gerilme/constitutive, bağımsız CI/Node CLI ve kesin RC açık değil.

## Ürün önizleme — 17.12.2026
Aktif ana HTML değişmedi; `product-preview/index.html` ayrı self-contained aday. Form/motor R1 ve W2-offset izole V8 geçti. Chromium Worker, indirme, inceleyici, eski sonuç geçersizleştirme CI testi eklendi ama tamamlanmış CI kanıtı yok. Yalnız belgeli G/Q düşey elastik ve ayrık radye temas tanısı; sürekli temas, gerçek yük durumları, deprem, kesin RC, mobil cihaz ve bağımsız mühendis kabulü açık. Kullanıcı kaynak ve yük değerleri olmadan tasarım yok.


## Ürün önizlemesi 2 — statik sonuç özeti (doğrulama adayı)
Tekil ve ayrı yük durumlarına, mevcut Worker özetinden okunabilir G/Q, çubuk/kabuk sonuç kaydı ve göreli denge artığı görünümü eklendi; tekilde en büyük mutlak düşey deplasman mm. Teknik JSON korunur; tasarım kilidi, eksik/bozuk sonuç ve geçersizleşme kontrolleri var. 2 olumlu ve 6 olumsuz izole JS özet testi geçti; gerçek tarayıcı ve yeni CI teyidi bekleniyor. Ana motor ve kesin tasarım kilitleri değiştirilmedi. Sırada gerçek tarayıcı kabulü ve çoklu durum inceleme akışının testi.


## Ürün önizlemesi 3 — çoklu statik yük durumları (17.12.2026)
- Ürün hazır listesi motorla uyumlu G ve G+Q durumlarına düzeltildi: önceki G=0, Q=1 girdisi motorun pozitif G sınırı nedeniyle tüm çoklu çözümü reddediyordu. Motor sınırı korunur; G+Q eksi G, tek yönlü temas nedeniyle bağımsız Q çözümü değildir.
- Özgün kaynaklarla izole V8 (UTF-8, Blob boyutu ve JSON veri kopyası adaptörleri) R1 ve W2-offset, toplam 4 FEM ve 8 eleman incelemesi geçti. Göreli denge artığı en çok 2.239006e-13; iki modelde Q-only ve değişmiş durum kimliği reddedildi. Kanıt: `product-preview/multi_case_evidence.json`. Bu sayılar fiziksel/normatif doğrulama değildir.
- Chromium testine gerçek çoklu Worker, JSON indirme, durum/eleman seçimi, yalnız ilgili sonuç geçersizleşmesi ve Q-only reddi eklendi. Gerçek Chromium/CI ve Node CLI henüz teyit edilmedi. Sıradaki iş bu kabul sonucunu kapatmak, sonra dinamik/deprem entegrasyonu; kesin tasarım kilitli.


## Ürün önizlemesi 4 — statik panel yaşam döngüsü (17.12.2026, doğrulama adayı)
- Kapatma, yeniden açma ve form yenilemede mevcut statik motor girdisi boşaltılır, input olayıyla tekil/çoklu sonuçlar ve çalışan Worker eşzamanlı geçersizleştirilir; özet MutationObserver kayıtları açıkça kapatılır. Ürün panelinden bağımsız harici girdili zımbalama aday paneli çıkarıldı; motor ve harici aday hesabı değiştirilmedi.
- Gerçek Chromium kabulüne aynı olay turunda hesap başlatıp yenileme/kapatma, Worker terminate çağrısı, eski panelin ayrılması, temiz form ve görünür eski sonuç bulunmaması denetimleri eklendi. Üretilmiş tek dosya HTML güncellendi; JS sözdizimi kontrolü yapıldı. Gerçek tarayıcı/CI sonuçları henüz yok. Sıradaki kapı statik ürün kabulü, ardından dinamik/deprem entegrasyonu; kesin tasarım kapalı.


Ürün önizlemesi 4 yeniden regresyon kaydı: `33a85898` kaynaklarında özgün R1 ve W2-offset form-motor test gövdeleri izole V8'de tekrar geçti (4 FEM, 8 inceleme, 10 negatif form, 2 olumlu/6 olumsuz özet kontrolü, G=0 ve eski kimlik reddi). En büyük göreli denge artığı 2.239006003502197e-13. Üretilmiş HTML kaynaklardan build.py birleştirme mantığıyla bayt içeriği eşleşti. Kanıt `product-preview/lifecycle_evidence.json`. Bu test DOM/Worker yaşam döngüsü kabulü değildir; gerçek Chromium çalışması [50127566331](https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50127566331) sorgu sırasında sırada. Kesin tasarım kilidi korunur.


## Ürün önizlemesi 5 — aktif model dinamik / yatay elastik spektrum tanısı (18.12.2026, kabul adayı)
- Önceki b135a31f development esas alındı. Canlı statik formun aynı doğrulanmış proje, malzeme, G/Q, kütle psi, zemin ve bağlantı girdileri yeniden kullanılır. `product-preview/dynamic_form.js`: gerçek remesh G+Q temas sonucu üzerinden sabit temas teğeti, modal69e.prepare ve sparse68tnSolve (2–16 mod), kaynak beyanlı SDS/SD1 ile mevcut %5 sönümlü azaltılmamış X/Y spektrum ve CQC toplam model atalet tanısı. Yatay elastik spektrum köşe periyotları için TBDY 2018 §2.3.4.1, denk. 2.2–2.3, resmi kaynak https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf ; normatif tasarım doğrulaması değildir.
- Model/form/spektrum kimlikleri, iptal, süre sınırı, Worker, indirme, statik/spektrum değişikliği ve panel kapatma/yenilemede senkron geçersizleştirme eklendi. Ana iki HTML ve önceki motor korunur. Ürün HTML SHA256 d7456c2e9502cc8e324ef22351ceb35d5630773a4a00a61ce20137418a922fe4.
- Yerel Node v24.24.0: R1 ve W2-offset 4'er mod, T1 sırasıyla 0.477533 s ve 0.904968 s; maksimum özvektör artığı 3.925697e-7; 10 negatif spektrum girdi kontrolü, eski model ve değişmiş spektrum kimliği reddi, bağımsız basit elastik atalet aritmetiği geçti. İki özgün statik form-motor regresyonu geçti. Kanıt ve dosya bütünlüğü: `product-preview/dynamic_evidence.json`. Sentetik örnekler; gerçek proje sonucu değildir.
- Chromium yerelde başlatılamadı: sistem launcher var fakat /usr/lib/chromium/chromium binary yok. `python product-preview/dynamic_browser_test.py` ve iki Node testi ürün CI içine eklendi; yeni gerçek tarayıcı kabulü henüz teyit edilmedi. Radye dahil brüt kütle oranı normatif modal yeterlilik değildir; eksik mod, yatay dışmerkezlik, azaltma ve taban kesmesi, düşey yerel deprem, göreli öteleme, işaretli birleşimler, fiziksel temas, bağımsız mühendis ve iOS doğrulaması açık. Kesin tasarım, RC ve yayın kilitli.
- Sıradaki kapı: gerçek Chromium dinamik/önceki statik kabulü ve CI sonucunu kapat; sonra aktif model yatay yön/eksantrisite, üstyapı kütlesi ve modal yeterlilik, kat kesmesi/ötelemeler ve işaretli birleşim aktarımı. Araştırma yeni ürün işlevini engellediğinde yapılır.


## Ürün önizlemesi 5 — dinamik yaşam döngüsü kabul düzeltmesi (18.12.2026)
- 8da92650 CI 30/31 başarılı; ürün kabulü https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50291332784 (job 155121951668). R1/W2-offset statik ve dinamik Node, build ve Chromium statik kabul geçti. Gerçek Chromium dinamik hesap, sonuç/JSON indirme ve spektrum düzenleme denetimleri geçti; yaşam döngüsü testinde `running:true, terminated:0` nedeniyle kabul tamamlanmadı.
- Neden: sentetik, kabarcıklanmayan input olayı formdaki bubble dinleyicisine ulaşmadı. Hem statik hem dinamik formda input/change yakalama evresi kullanılır; mevcut eşzamanlı sonuç temizleme ve Worker sonlandırma mantığı korunur. Gerçek kontrol ve programatik input/change, iptal, yenileme, kapatma için aynı olay turunda Worker terminate denetimleri genişletildi (test gevşetilmedi). Ana FEM motoru, modelleme ve tasarım kilitleri değişmedi.
- Dört yerel Node regresyonu (R1, W2-offset statik/dinamik) yeniden geçti; JS sözdizimi, Python derleme ve HTML build geçti. Ürün HTML SHA256 c79a4e73907c8e50f7781aabc377b2a58c2c0e0a7d11f46bd467a7f9664bf66e. Yerel Chromium binary yok, yeni GitHub gerçek tarayıcı kabulü henüz bekleniyor. Kanıt `product-preview/dynamic_evidence.json`.
- Sıradaki kapı: düzeltilmiş dinamik kabul kaydı; ardından üstyapı kütle/kat aidiyeti, yatay dışmerkezlik, modal yeterlilik, kat kesmesi/göreli öteleme. Kesin RC/tasarım ve iOS yayın kapalı.


## Ürün önizlemesi 5 — gerçek dinamik Chromium kabulü (18.12.2026)
- e0110775 GitHub Actions https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50292837978 / job 155127061008 başarılı. İki statik, iki dinamik Node, HTML build, önceki Chromium statik ve yeni Chromium dinamik hesap/JSON/iptal, sentetik input/change ve yenileme/kapatma eşzamanlı Worker temizliği testi geçti. Önceki tarayıcı yaşam döngüsü kapısı kapatıldı. Bu committe sorgu sırasında tüm 31 workflow'un 30'u başarılı, 1'i çalışıyordu. Kesin tasarım ve fiziksel iOS doğrulaması ayrı kapıdır.

## Ürün önizlemesi 6 — kaynak elemanına göre radye/üstyapı kütle ayrımı (18.12.2026, kabul adayı)
- Mevcut remesh G/Q eşdeğer yük defteri üzerinden açık psi ile her kaynak elemanın sahibi kata ait kütle/ağırlık/merkez ve ayrı radye kütlesi hesaplanır. Düğüm bazında mevcut tam kütle köşegeniyle ve toplam yönsel kütleyle denge denetlenir. Kat sahipliği fiziksel diyafram veya normatif bina tabanı değildir; kütle yer değiştirmez. Belirsiz sahiplik ya da defter hatasında ayrım BLOCKED, önceki kilitli doğal titreşim sonucu korunur.
- X/Y azaltılmamış yatay spektrum için her modun işaretli kaynak kütle katkısı, toplam modal katılım ve mevcut Sa üzerinden atalet kuvveti ayrımı. Üstyapı/radye/kat sahipliği CQC ayrı işaretli vektörlerden elde edilir; CQC büyüklükleri birbirinden çıkarılmaz veya toplanmaz. Ürün özeti/JSON dökümü eklendi. Tasarım taban kesmesi, fiziksel kat kesmesi, R/D/I, modal yeterlilik, dışmerkezlik ve işaretli birleşim aktarımı değildir.
- 3 yerel Node dinamik regresyonu: R1 psi=.3 radye 35.944997 t, üstyapı 18.481490 t; W2-offset psi=.3 radye 64.700994 t, üstyapı 106.369249 t (2 ayrı kat); R1 psi=.6 radye 37.474571 t, üstyapı 19.319084 t. Max düğüm kütle hatası 4.45e-16 t, max modal atalet farkı 2.28e-13 kN. Bağımsız dikdörtgen radye 5×5 ve 9×5 m, 50 cm kalınlık, açık yükler/katsayı ile G/Q/kütle el hesabı ve ayrı CQC matris çarpımı geçti. R1/W2-offset statik regresyonları yeniden geçti. Sentetik örnekler gerçek proje doğrulaması değildir.
- Ürün HTML SHA256 adb81d418bc8fcdbfe5d93b37c706ea2ec46e161ae09be5a0c686d519cd3ff41. `product-preview/dynamic_evidence.json` güncellendi. R1 farklı psi Node CI ve yeni kütle dökümü Chromium kabulü eklendi; yeni CI henüz bekleniyor. Ana iki HTML ve FEM motoru değişmedi, kesin tasarım/RC/yayın kilitli. Sıradaki aşama: ürün kabulü, fiziksel üstyapı taban ve kat aidiyeti/±%5 dışmerkezlik, modal yeterlilik, kat kesmesi/ötelemeler ve işaretli birleşim aktarımı.


## Aktif proje ürün aşaması — modal kapsam ve kısmi ±%5 dışmerkezlik (2026-12-18)

- Kaynak development `c1c745eb`; önceki 31/31 push iş akışı başarılı, gerçek Chromium ürün kabulü run 50293870106 başarılı. Ana iki HTML ve FEM motoru korunmuştur.
- Modal tarama: brüt toplam model ve ayrıca doğrulanmış üstyapı kaynak-etki vektörü için ayrı paylar. Fiziksel köşegen kütle metriğinde üstyapı etkisinin normu Σ(m_üst²/m_toplam); modal projeksiyonların kareleri/normu; kalan ortogonal pay (sayısal tolerans dahil) herhangi bir atlanan tek mod için teorik üst sınır. %95 ve %3 eşikleri TBDY 2018 §4.8.1.2 referanslı sayısal taramadır, bina tabanı/kütlesi ve yakın özdeğer grubu/eksik mod etkisi doğrulanmadığından normatif onay DEĞİL. AFAD kaynak: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf .
- İsteğe bağlı ayrı deneysel rijit döşeme modeli: her katta tek kenar-bağlı eş düzlemli döşeme, tam remesh G+Q sabit temas ve rijitlik, açık ψ. Orijinal fiziksel kısıtlar korunur; yeni diyafram kısıtları ve rotasyonları, doğrudan kinematik aidiyet denetimi; yalnız saf üstyapı kütlesi yatay kütle hareketinde kaydırılır, fiziksel K ve T / düşey hareket / radye değişmez. Rijit sıfır ve EX+/EX−/EY+/EY− özçözümleri; gerçek dış sınır değil döşeme ağ izdüşümü boyutu kullanılır. Bu nedenle tam §4.5.10 dışmerkezliği, tasarım taban kesmesi veya A1 sonucu değildir. Birden fazla döşemeli/bağlantısız/belirsiz kat BLOCKED; yarı rijit asıl sonuç korunur. Ürün formu, JSON, hash ve iptal yaşam döngüsü korunur.
- Yerel 3 dinamik + 2 statik Node regresyonu, HTML build ve Python test sözdizimi geçti. R1 ψ=.3: brüt X/Y %99.998/%99.841, üstyapı kaynak-etki %79.454/%37.259; 3.7×3.7 m ağ, ±0.185 m; kaydırılan 7.468555 t, kalan 46.957932 t; rijit sıfır T1 .477531 s, dört işaretli T1 .478704 s, maks özçözüm kalanı 7.45e-7. R1 ψ=.6 kütle değişimi ve simetrik ± durumları doğrulandı. W2-offset üstyapı kaynak-etki %65.301/%79.921; çoklu döşeme nedeniyle dışmerkezlik engellendi (beklenen). El hesabı ofset, kütle korunumu, simetrik işaret sonuçları, sıfıra göre fark, negatif eşik ve giriş kimliği testleri geçti.
- `product-preview/dynamic_evidence.json` güncellendi; ürün HTML SHA256 5b94021ba8a83fc9b47c7d79b04e8df4ff49a2dbd6b9c703b5f7e5f474c7c0a5. Yeni gerçek Chromium kabulü CI'da çalışacaktır (yerelde tarayıcı ikilisi bulunamadı). Tüm tasarım, tam kaydırma, normatif yeterlilik, RC ve yayın kilitleri kapalı. Sıradaki: gerçek diyafram sınırları/çok döşemeli kat ve bina tabanı, tam üstyapı kat kütle yerleşimi, yakın mod grubu/artan mod sayısı ve eksik-mod etkisi; ardından fiziksel kat kesmesi, kat ötelemesi ve kuvvet aktarımı.


## Aktif proje ürün aşaması — çok döşemeli kat diyafram bağlantısı (2026-12-18)

- Kaynak development `58fb721`; önceki 31/31 push iş akışı başarılı, gerçek Chromium ürün kabulü 50296508900 başarılı. Ana iki HTML / FEM motoru korunmuştur.
- Önce her döşeme kaynak ağının tek kenar-bağlı, eş düzlemli, çakışmayan kenarlı bileşen olduğu denetlenir. Aynı kattaki döşemeler yalnız fiziksel ortak FE kenarı veya iki kaynak sınırında aynı kiriş ve gerçek ortak kiriş istasyonuna X/Y monolitik ofset MPC denklemlerinin doğrulanması, kirişin karşılıklı yüzlerindeki ağ kenarlarının pozitif izdüşüm ortaklığıyla bağlanır. Yalnız kat adı, yakın koordinat veya tek köşe yeterli DEĞİL. Her aktif katta tek doğrulanmış bağlı grup gerekli; ayrı/kot farklı/kanıtsız diyafram BLOCKED. Bu topolojik adaylık, TBDY §4.5.6.4 rijitlik uygunluğu veya §4.5.10.2 tam dışmerkezlik onayı değildir (AFAD birincil kaynak https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf).
- Fiziksel nullspace mevcut modal montajdan alınır: ek diyafram denklemleri daha küçük indirgenmiş uzayda çözüldü; bileşik dönüşümde tüm orijinal MPC satırları ve diyafram kinematiği tekrar denetlendi. K ve temas sabit, ayrı rijit sıfır ve dört işaretli kaydırma özçözümleri. Mesh izdüşüm boyutu kullanılır, tam bina dış sınırı değildir. Sadece saf üstyapı ve tek doğrudan kinematik eşleşen kütle aktarılır. Yeni JSON/ürün özeti bağlı döşemeler, bağlantı tanığı, kat boyutu, kalan üstyapı kütlesi, karma/radye düğümü/belirsiz/eşleşmeyen nedenleri, kapsam oranı ve fiziksel kısıt kalanı içerir.
- W2-offset ψ=.3 iki kat × iki döşeme: iki ortak kiriş MPC tanığı, 7.7×3.7 m birleşik ağ, EX± 0.185 m / EY± 0.385 m; 106.369249 t üstyapı kaynak kütlesi, her katta 14.937109 t doğrudan eşleşen, toplam 29.874218 t (%28.0854), kalan üstyapı 76.495031 t. Radye 64.700994 t yerinde. Rijit sıfır/EX+/EX−/EY+/EY− T1: .90491754/.90289529/.90756237/.91195448/.90067384 s. Fiziksel MPC kalanı 3.13e-17; en büyük modal kalan 9.94e-7 (<1e-6 test sınırı). R1 ψ=.3 ve .6 önceki periyotları ve ofsetler korunmuştur. Ortak sınır silme, X/Y MPC kaldırma ve MPC katsayısı bozma negatif testleri üçü de reddedildi. 3 dinamik + 2 statik yerel Node regresyonu, HTML build ve Python sözdizimi başarılı.
- `product-preview/dynamic_evidence.json` güncellendi, SHA256 ürün HTML dd8d1f5188ab89930c70d409292b2479e67dc402d1ab37744f1b99c85a1a8de6. Yeni W2-offset gerçek Chromium Worker/form/JSON kabul testi eklendi; yeni R1/W2 kabulü CI'da bekleniyor (yerelde Chromium ikilisi bulunamadı). Tüm kesin tasarım, tam kaydırma, normatif yeterlilik, RC ve yayın kilitleri kapalı. Sıradaki: bina tabanı, ara kot ve kiriş/perde/kolon fiziksel üstyapı kat kütlesi yerleşimi; artan mod sayısı/yakın mod grubu ve eksik-mod etkisi; fiziksel kat kesmesi/öteleme ve işaretli kuvvet aktarımı.


## Aktif proje ürün aşaması — fiziksel kat seviyesi kütle envanteri (2026-12-18)

- Kaynak development `da3a9ec`; önceki 31/31 push iş akışı ve R1/W2-offset gerçek Chromium ürün kabulü 50300008781 başarılı. Ana iki HTML / FEM motoru korunmuştur.
- Remesh G+ψQ kaynak yük defterindeki her eleman-düğüm G,Q kütle katkısı korunur. Radye gerçek orta düzlemi ve üst kotu, her kat gerçek döşeme üst kotu ve kat yüksekliği, yatay kiriş/döşeme orta düzlem-kesit üst kotu, kolon/perde uçları/ara kotları ve fiziksel ağ koordinatları birlikte doğrulanır. Bodrum veya belirsiz taban, farklı kat düzlemi, eğik kolon/karma sınıf vb. kapsam dışı BLOCKED; radye üstü geometrik taban yönetmelik bina tabanı DEĞİL.
- Yatay eleman kütlesi doğrulanmış üst kat seviyesine muhasebe olarak yazılır; düşey eleman her nodal payı iki komşu arayüze (1-t,t) ile böler, t=(z-z_alt)/(z_üst-z_alt). Radye yerinde ayrı satırdır. G ve Q ayrı kapanış, sınıf/eleman/seviye payları, gerçek ağırlık merkezi, fiziksel düğüm kütlesi ve üç yönde ilk moment kapanışı; düşey eleman z-kütle ilk momenti korunur, yatay elemanın gerçek merkezinden üst seviyeye muhasebe projeksiyon moment farkı açıkça ayrı raporlanır. Bu, fiziksel özmodal M/T hareketinin değiştirilmesi veya §4.5.9.3 tamamlanması DEĞİL (AFAD TBDY §4.5.9.2–3 https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf).
- Orijinal fiziksel özvektörlerden işaretli kat-seviye elastik atalet kaynak dökümü ve CQC; toplamları mod bazında ve matris çarpımı ile kontrol. Taban üzeri pay için ayrı etki vektörü (fiziksel düğümdeki kesirli payın kare / toplam kütle metriği) ve modal %95/%3 taraması eklendi; normatif modal yeterlilik, eksik-mod spektrum etkisi, yakın grup, kat kesmesi ve tasarım kapalı. Ürün özeti/JSON/kimlik/iptal işlevi korunur. Önceki kısmi ±%5 kütle hareketi değişmedi.
- R1 ψ=.3: radye 35.944997 t; geometrik taban üstyapı payı 2.447319 t; z=3 m kat 16.034171 t (kolon 2.447319, kiriş 6.118297, döşeme 7.468555 t); yeni dört mod kat-seviye kaynak-etki X/Y %87.314/%33.322. W2-offset ψ=.3: radye 64.700994 t; z=0 geometrik taban 15.793365 t; z=3.2 m 53.184625 t; z=6.2 m 37.391260 t. Üstyapı kapanışı 106.369249 t; yeni dört mod X/Y %59.147/%83.838 (yetersiz sayısal tarama). R1 ψ=.6 değişen hareketli yük payı doğrulandı. El hesabı kolon/perde yarım kat payları, kiriş ve döşeme G+ψQ, yatay muhasebe projeksiyon momenti, bağımsız nodal ağırlıklı etki normu ve CQC denetimleri geçti. Max düğüm kütle kalanı 4.45e-16 t, max modal atalet kalanı 2.28e-13 kN, max düşey moment farkı 1.43e-14 t·m. Beş olumsuz senaryo (taban, yükseklik, kiriş üst kotu, kolon alt kotu ve perde ağı) reddedildi; önceki üç diyafram negatif testi korundu.
- 3 dinamik + 2 statik yerel Node regresyonu, HTML build, Python sözdizimi başarılı. `product-preview/dynamic_evidence.json` güncellendi; ürün HTML SHA256 e507baa8e6e22bacc94d6e98353bb6d1c0b09145aff993daa1703521ad62ee0d. Yeni R1/W2 gerçek Chromium kabulü CI'da bekleniyor (yerelde Chromium ikilisi bulunamadı). Tüm kesin tasarım, full shift, normatif yeterlilik, RC ve yayın kilitleri kapalı. Sıradaki: artan mod sayısı, yakın özdeğer grubu ve eksik-mod etkisi, normatif bina tabanı/gerçek diyafram hareketi ayrımı; fiziksel kat kesmesi/öteleme ve işaretli kuvvet aktarımı.

## 18.12.2026 — Aktif projede otomatik mod sayısı ve eksik elastik atalet tanısı
- Önceki f36f5047 commitinin 31/31 GitHub Actions iş akışı başarılı; ürün gerçek Chromium kabulü dahil (50302334599). Ana hesap motoru ve önceki doğrulanmış kaynaklar değiştirilmedi.
- Ürün formunda isteğe bağlı otomatik tarama: başlangıç 2–16, üst sınır varsayılan 16, kullanıcı en çok 32 seçebilir. Dörtlü artış, her adayın bitiminde +1 kontrol modu, 1e-5 göreli komşu özdeğer aralığı ve özçözüm/ortogonallik denetimi. Açık yakın grup yeterlilik olarak raporlanmaz; çözüm veya kütle kapsamı engellenirse son doğrulanmış kapalı ön ek, yoksa açık ön ek veya komşu kontrolsüz sabit geri dönüş açık durum koduyla gösterilir. Bu tam özdeğer sayımı değildir. Ayrı kısmi rijit dışmerkezlik vakaları başlangıçtaki sabit mod sayısında kalır.
- X/Y brüt, üstyapı kaynak ve fiziksel kat seviyesi etki vektörleri için %95 katılım ve atlanan tek modun %3'ü aşamayacağı sayısal ölçütleri birlikte taranır (TBDY 2018 §4.8.1.2: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf). Bu etki vektörleri normatif bina kütlesi olarak doğrulanmadı. Doğrulanmış ideal tam M-ortonormal açılım ve Sa≤SDS altında atlanan mutlak elastik atalet toplamına Bessel/Cauchy–Schwarz üst sınırı g*SDS*sqrt(Rg*Rs), her kalan kütle normuna +1e-6 göreli sayısal pay. CQC tasarım hatası, eleman kuvveti, öteleme veya eksik-mod tasarım düzeltmesi değildir.
- R1 4→16: ilk kesim yakın mod grubunu böldü (göreli boşluk sıfır); fiziksel kat-seviye X/Y %87.178/%33.458 → %99.878/%99.878, üstyapı kaynak %88.744/%88.744; eksik fiziksel atalet sınırı 0.526/9.359 → yaklaşık 0.010/0.010 kN. R1 24 ve 32 de çözüldü; 32'de fiziksel kat-seviye X/Y %99.908/%99.908, üstyapı kaynak %88.751/%88.751, dolayısıyla tüm kapsam eşikleri hâlâ sağlanmadı. W2-offset 4→16: fiziksel kat-seviye %59.147/%83.838 → %85.809/%89.394, üstyapı kaynak %80.600/%83.687; eksik fiziksel atalet sınırı 25.315/5.037 → 1.030/0.885 kN. Her gerçek tarama mod sınırına ulaştı; yeterlilik onayı yok. Sentetik yakın grup, başarılı eşik, açık sınır, çözücü hatası, geri dönüş, kütle kapsamı ve bağımsız sınır aritmetiği testleri başarılı.
- 3 mevcut dinamik, 2 statik, 4 gerçek otomatik regresyon (R1 16/24/32, W2-offset 16); ürün HTML yeniden üretildi, Python sözdizimi geçti. Yeni gerçek Chromium kabulü CI'ya eklendi (yerelde Chromium çalıştırılabilir dosyası bulunamadı); mobil fiziksel cihaz testi yapılmadı. JSON ve kanıt özeti product-preview/dynamic_evidence.json. Tüm kesin tasarım, tam dışmerkezlik, normatif yeterlilik, betonarme ve yayın kilitleri kapalı.
- Sıradaki ürün adımı: fiziksel kat kesmesi ve göreli kat ötelemesi (işaretli modal değerler ve bağımsız referans), sonra işaretli kombinasyon aktarımı. Normatif bina tabanı, eksik mod düzeltmesi, tam diyafram kütle hareketi, ikinci mertebe ve bağımsız normatif tasarım doğrulaması açık kalır.

## 18.12.2026 — Canlı fiziksel kat kesiti ve elastik göreli uç ötelemesi
- Önceki fda7f525 commitinin tüm 31 GitHub Actions iş akışı başarılı; gerçek Chromium ürün kabulü (50316093974) dahil. Önceki mod taraması, kaynak kütlesi, kısmi dışmerkezlik, statik çözüm ve kullanıcı arayüzü korundu; ana motor değiştirilmedi.
- Güncel normal proje formundan çıkan aynı G+Q temaslı fiziksel FE modelinin seçilmiş modal ön eki kullanılır. Her geometrik kat için orta yüksekliğe yakın, ağ düğümü içermeyen ve yatay elemanların altında kalan açık bir kat-içi kesit seçilir; gerçek kolon/perde parçalarının her birinin kesiti geçtiği kanıtlanır. Üst düğümlere birim yatay sanal öteleme vektörü w atanır ve tüm homojen MPC satırlarında uyum denetlenir. Kesit uyumsuzsa başka açık aralık aranır; hiçbiri uygun değilse kesit sonucu engellenir. Her mod ve X/Y için işaretli atalet w^T M φ Γ Sa*g, bağımsız rijitlik işi w^T K φ Γ Sa*g/λ ile karşılaştırılır; göreli kalan <2e-5 ve ayrıca CQC kapanışı gerekir. Sabit düşey temas yayları yatay sanal iş yapmaz. Kesit kotu raporlanır. Bu ayrık düğüm-kütle FE iç kesiti normatif kat/taban kesmesi değildir; herhangi bir eleman istasyonunun dağılımlı gerilme integrali olarak da sunulmaz.
- Her düşey kaynağın bağlı ağında alt/üst kotta aynı x,y istasyonları bire bir eşlenir; kinematik uç farkı her modda işaretli (u_üst-u_alt) olarak bulunur, farkın CQC büyüklüğü ve Δ/h, tüm doğrulanmış çiftlerin en büyüğü raporlanır. Modların ayrı maksimumları birbirinden çıkarılmaz. Bağlantısız ağ, eksik/eşsiz olmayan uç ve uyumsuz kesit kısıtı güvenli biçimde bloklanır. Gerçek elastik hareket (radye hareketi dahil), etkin yönetmelik göreli ötelemesi/limit kararı değildir. AFAD TBDY 2018 4B.2 ve 4.9.1: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf; bu aşamada azaltma, etkin öteleme katsayıları, yönetmelik bina tabanı, ±%5 vaka zarfı ve tasarım limit kontrolü uygulanmadı.
- 8 mod, sentetik spektrum SDS=1 SD1=.4: R1 X/Y z=1.375m kesit 143.532/143.532 kN, en büyük göreli uç 3.966/3.966 mm (4 kolon çifti); W2-offset kat 1 z=1.200m X/Y 422.919/427.029 kN ve 4.556/8.868 mm; kat 2 z=4.325m X/Y 184.087/190.829 kN ve 3.805/8.040 mm (her katta 12 kolon/perde çifti). Maksimum normalize modal denge kalanı 5.06e-7. Gerçek yeniden montaj/özvektör üzerinden bağımsız işaretli kesit ve fark hesabı, bağımsız kapalı biçim iki serbestlik dereceli 1t/1 kN/m iki katlı sistem, işaretli CQC ve en kritik çift denetimleri geçti. Olumsuz MPC, uyumsuz uç, bozuk K reddedildi.
- Yeni iki kat cevabı Node testi, 3 mevcut dinamik, 4 otomatik (R1 16/24/32, W2-offset 16) ve 2 statik Node regresyonu başarılı; ürün HTML yeniden üretildi, Python sözdizimi başarılı. R1 ve W2 gerçek Chromium testine ürün özeti/JSON doğrulaması eklendi, yeni CI sonucu beklenir (yerel Chromium çalıştırılabilir eksik). Kaynak/kanıt kayıtları product-preview/dynamic_evidence.json; tasarım, normatif yeterlilik, birleşim, betonarme ve yayın kilitleri kapalı.
- Sıradaki: fiziksel modal hareketlerden eleman bazında işaretli iç kuvvet/istasyon sonuçlarının çıkarılması, aynı mod CQC kovaryansları ve güvenli yük birleşimi aktarımına hazırlık. Daha sonra normatif ölçekleme, tam dışmerkezlik ve ikinci mertebe doğrulanmadan kesin tasarıma/RC'ye geçilmez.

## 18.12.2026 — Canlı işaretli modal eleman kuvvetleri ve CQC kovaryansı
- Önceki e1b811a commitinin 31/31 GitHub Actions iş akışı başarılı, gerçek Chromium ürün kabulü 50318111245 dahil. Ana hesap motoru ve önceki ürün işlevleri korunur.
- Aktif proje formundan aynı remeshed G+Q sabit temaslı, kaydırılmamış fiziksel FE modelindeki seçilmiş modlar kullanılır. Her X/Y yönü için u_n=φ_n Γ_n Sa_n*g/λ_n; gerçek çubuk parçası Klocal/Kglobal, CST membran ve DKMT kabuk operatörleriyle işaretli modal sonuçlar. Çubuk I/J -I,+J konvansiyonu ve N,Vy,Vz,T,My,Mz (kN/kNm); perde, döşeme ve radye üç yerel Gauss noktasında Nxx,Nyy,Nxy,Mxx,Myy,Mxy,Qx,Qy (kN/m ve kNm/m). Kaynak eleman, parça, fiziksel DOF, yerel eksen, istasyon koordinatı ve kabuk barycentric kimliği tutulur. Çubuk elastik uç denge ve yerel/global dönüşüm kontrolü vardır. Kabuk Gauss bileşkesi tüm perde kesitinin entegre kuvveti değildir; dağıtılmış modal ataletli sürekli kesit diyagramı hesaplanmadı.
- Aynı CQC korelasyon matrisi ile her istasyonda işaretli modal bileşen vektörleri, CQC ve SRSS büyüklükleri ve tam çapraz bileşen kovaryansı. X/Y ayrı, azaltılmamış elastik ve ölçek uygulanmadı. CQC maksimumları eşzamanlı işaretli tasarım vektörü değildir. TBDY 2018 4B.2 (https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf) azaltılmış tasarım spektrumu ve doğrultu birleştirmesini gerektiren kapsamdan ayrıdır. Modal fiziksel K_e φ montajı + yatay yaylar, m.upper ile bağımsız karşılaştırılır; sabit aktif düşey yaylar eklenip T^T K φ, indirgenmiş Kq ve λT^T M φ ile denetlenir. Montaj/teğet <1e-7, modal denge <2e-5. Eksik/tekrar parça veya hatalı dönüşüm bloklanır; kaynak bütçesi (1 milyon sayısal çıktı ve 350 milyon CQC çarpım adayı) aşılırsa yalnız eleman tanısı bloklanır, sessiz kırpma yok.
- Ürün ekranında eleman, ağ parçası, yön, istasyon, mod seçicileri; seçilen modun işaretli değeri, CQC/SRSS ve açılır yerel kovaryans matrisi. Seçim çözümü geçersizleştirmez; gerçek hesap girdileri değiştiğinde sonuç ve JSON iptal olur. JSON tüm modal istasyonları içerir.
- 8 modlu sentetik R1: 10 kaynak eleman/176 parça, 64.512 bağımsız işaretli bileşen denetimi; ilk kolon X-I CQC N=21.344 kN, Vy=35.883 kN, Mz=59.765 kNm. W2-offset: 35 kaynak eleman/396 parça, 142.080 bağımsız bileşen; ilk perde X Gauss 1 CQC Nxx=94.959 kN/m, Nxy=57.275 kN/m, Myy=4.573 kNm/m. Maksimum bağımsız bileşen bağıl farkı 1.83e-9, elastik montaj 2.61e-11, teğet 1.73e-10, modal denge 1.54e-6. 16 modda 176/396 parça tam çıktı; R1 24/32 modda da önceki kabul geçti. Birinci bağımsız testte W2 kaynak eleman sayısının yanlış 34 beklentisi düzeltildi: 12 kolon +14 kiriş +4 perde +4 döşeme +1 radye =35. Analitik EA/L çubuk, Euler eğilme, sabit CST membran, DKMT saf eğrilik ve tüm kovaryansların bağımsız matris çarpımı denetimi geçti. Eksik statik parça, yinelenen parça ve bozuk lokal/global K reddedildi.
- İki yeni modal eleman, iki kat cevabı, üç mevcut dinamik, dört otomatik (R1 16/24/32, W2-offset 16) ve iki statik olmak üzere 13 yerel Node regresyonu başarılı; ürün HTML yeniden üretildi, Python sözdizimi başarılı. İki yeni gerçek Chromium seçici/JSON kabulü CI'ya eklendi; yerelde Chromium çalıştırılabilir dosyası eksik, yeni CI bekleniyor. Kanıt: product-preview/dynamic_evidence.json; seçili örnekler, tüm parçalardaki denetim sayıları ve karşılaştırma kalıntıları tutulur. Kesin tasarım, normatif yeterlilik, birleşim aktarımı, RC ve yayın kilitleri kapalı.
- Sıradaki: aynı fiziksel parça, istasyon, eksen ve birim kimliğinde işaretli statik yük durumları ile modal sonuçların eşleştirme/uyum denetimi; yalnız doğrulanmış bileşen bazlı birleşim adayları (tasarım vektörü değil). Normatif spektrum azaltması/taban ölçeklemesi, tam ±%5 dışmerkezlik ve düşey deprem, ikinci mertebe ve betonarme doğrulaması açık.

## 18.12.2026 — Aynı istasyonda statik/modal bileşen eşleştirme ve eksik yatay birleşim adayları
- Önceki 20963272 commitinin tüm 31 GitHub Actions iş akışı başarılı; ürün gerçek Chromium kabulü 50319744275 dahil. Ana motor ve önceki ürün işlevleri değişmedi.
- Tek normal proje formu, aynı remeshed fiziksel ağ, aynı kaynak parça/DOF, yerel eksen, bileşen, birim, çubuk I/J veya kabuk Gauss koordinatı ve barycentric kimliği, proje/girdi/modal seçenek hash'leri ve geometri hash'i doğrulanır. G+Q ile 0,9G birbirinden bağımsız gerçek ayrık temas çözümüdür; sadece Q sonucu türetilmez, G+Q ölçeklenmez. Modal G+Q teğetindeki DOF, yay rijitliği ve açık/basınç durum dizisi hash'iyle her statik durum eşleştirilir. Belirsiz temas, değiştirilmiş maskenin veya eksik/stale statik parça kaydının sonucu güvenli biçimde engellenir; diğer uyumlu durum korunur. Aynı maskenin birleşik elastik tepe yükleri altında değişmediği kanıtlanmadı.
- Her tek bileşen için, ayrı X/Y azaltılmamış CQC büyüklükleri ve gerçek işaretli statik değer ile iki ana yön × dört bağımsız işaret (±1 X ±0,3 Y; ±0,3 X ±1 Y) olmak üzere sekiz aday hesaplanır; min/max ve kimliği, eksik etkiler ve ortak vaka anahtarı saklanır. Bağımsız kapalı biçim zarfı statik ± max(EX+0,3EY; 0,3EX+EY) kontrolü. TBDY 2018 §4.4.1, §4.4.2 Denk.(4.9), §4.4.3 ve §4.4.4 Denk.(4.11–12) doğrulandı (https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf); bu ürün tanısı azaltılmış tasarım spektrumu değildir. G+Q durumunda 0.2S ve +0.3E_Z, 0,9G durumunda H ve -0.3E_Z eksik olarak yazılır; sıfır varsayılmaz. Tüm bileşenler aynı anda oluşmuş bir işaretli N/V/M tasarım vektörü değildir. Tam dışmerkezlik, normatif taban ölçeklemesi, birleşik temas ve betonarme aktarımı doğrulanmadı. Kaynak sınırı 300.000 aday değeri; aşılırsa tüm birleşim tanısı engellenir.
- Ürün eleman inceleyicisi aynı seçili istasyon için statik temel durum ve bileşeni seçtirir; işaretli statik, X/Y CQC, sekiz yönsel aday ve alt/üst aday değerleri gösterir. Eksik veya engellenmiş durum gerekçesi görünür. Bu inceleme seçicileri mevcut çözümün kimliğini değiştirmez; gerçek model/girdi değişimi JSON'u geçersizleştirir. Tüm adaylar ve gerekli kilitler JSON'da saklanır.
- 8 modlu sentetik R1: 176 parça, 4032 farklı istasyon bileşeni, 64.512 aday; her iki durumda 85 aktif temas. İlk kolon I-N G+Q statik -50.102 kN, aday aralığı -77.849/-22.354 kN; 0,9G statik -38.931 kN, aday -66.679/-11.184 kN. W2-offset: 396 parça, 8880 bileşen, 142.080 aday; iki durumda 124 aktif temas. İlk perde Gauss 1 Nxx G+Q statik -20.800 kN/m, aday -126.482/+84.882 kN/m; 0,9G statik -12.646 kN/m, aday -118.329/+93.036 kN/m. 104.832 + 230.880 bağımsız karşılaştırma (yeniden çözülen gerçek statik değer, iki CQC, sekiz aday, iki uç) sıfır sayısal farkla geçti. Sentetik negatif/pozitif/ sıfır spektrum zarf aritmetiği, eski kimlik, hatalı eksen/birim, kaymış istasyon, negatif CQC, eksik statik parça/girdi ve değiştirilmiş temas testleri geçti (uyumsuz 0,9G reddedilirken G+Q korunur). Bunlar tasarım sonuçları değildir.
- İki yeni birleşim, iki modal eleman, iki kat cevabı, üç dinamik, dört otomatik (R1 16/24/32, W2-offset 16), iki statik Node regresyonu başarılı; ürün HTML yeniden üretildi, Python sözdizimi başarılı. Yeni gerçek Chromium seçici/sayısal JSON denetimi CI'ya eklendi; yerelde Chromium çalıştırılabilir yok. Kanıt: product-preview/dynamic_evidence.json. Kesin normatif tasarım, birleşim aktarımı, betonarme ve yayın kilitleri kapalı.
- Sıradaki: açık ve kaynaklı deprem tasarım parametreleriyle periyoda bağlı spektrum azaltma ve normatif ölçek denetimi (bina tabanı, R,D,I ve eşdeğer taban kesmesi doğrulanmadan kesin aktarım yok), düşey deprem/kar/yatay zemin etkilerinin kapsamı ve tam dışmerkezlik. Sonrasında doğrulanmış statik ve modal bileşenlerde tasarım birleşimi ve RC bağlantısı.

## Ürün önizlemesi — 18.12.2026 · beyanlı azaltılmış yatay spektrum ve koşullu taban ölçeği
- Kaynak başlangıç commit'i: `5a269be821456dc719931ab9c3c4455f2fcfd9d4`. Kullanıcı etkin R, D (X/Y ayrı), I ve kaynak beyan eder; sınıflandırma, DTS/BYS sistem uygunluğu, R düzeltmesi ve saha değerleri otomatik varsayılmaz. Eksik/geçersiz beyan reddedilir. TBDY 2018 4.2.1.2, 4.7.1.1, 4.7.3.2 ve 4.8.4 aritmetiği için birincil kaynak: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf ; bu tanı yönetmelik uygunluk beyanı değildir.
- Aynı işaretli modal çözümde her T için Ra ve SaR=Sae/Ra; işaretli atalet, geometrik seviyeye ait atalet, FE kesit ve gerçek uç farkları ile tüm eleman istasyon CQC/SRSS/kovaryansı per moda ayrı azaltılarak hesaplanır. Brüt elastik CQC'yi tek R'ye bölmez. Elastik sonuç ve önceki kısmi birleşim kayıtları değişmez; JSON'da kaynak kimliği ve mod çarpanı saklanır. Ürün mod/eleman inceleyicisinde azaltılmış sonuçlar ayrı görüntülenir.
- İsteğe bağlı Tp/TpA ve düzensizlik beyanıyla Tp ≤ 1,4 TpA sınırı, 0,04 m g I SDS alt sınırı ve β=max(1,γE V_eş/V_modal) adayları. Yalnız radye ve geometrik tabana ait üstyapı payı dışındaki aynı kat-seviye kütle/işaretli atalet kapsamından sayısal tanı hesaplanır. Kapsam gerçek yönetmelik bina tabanı, eşdeğer deprem yükü veya normatif kat kesmesi olarak onaylanmadı. Tablo 3.6 düzensizliği bulunmadığı beyanında γE=0,8; A1/B2/B3 var beyanında 0,9; belirsizse iki koşullu aday; tek değer seçilmez. β uygulanmaz, tasarım/RC/birleşim aktarımı, tam dışmerkezlik ve normatif yeterlilik kilitleri kapalı.
- R1 176 ve W2-offset 396 ağ parçası, 8 mod; sırasıyla 79.872 ve 175.104 bağımsız kovaryans/CQC/SRSS karşılaştırması geçti. T=0, TA, TB, TL ve uzun T analitik kontrolü, periyot sınırı, minimum kesme, iki γ koşulu, β≥1, kat kesiti/uç farkı, eski elastik ve statik+elastik adayların birebir korunması, veri eksikliği ve değişen seçenek kimlikleri regresyon kontrolleri geçti. 17 Node çalıştırması (önceki 15 + yeni 2) başarılı; ürün HTML yeniden üretildi. Kanıt: `product-preview/dynamic_evidence.json`. 
- Önceki commit CI: 29/31 başarılı; ürün Chromium'da birleşim metni büyük/küçük harf beklentisi hatalıydı (sayısal kontrol geçmişti); beklenti ekrandaki metne uyarlandı. Eski WebKit iptal testinde iki canlı tick ile Python'un sonraki iptal çağrısı arasında yarış riski vardı; iptal aynı JS tick içinde alınacak şekilde test değiştirildi. Yeni gerçek Chromium/WebKit çalıştırması CI bekliyor, yerelde tarayıcı ikilisi yok. Fiziksel iPhone/iPad testi yapılmadı.
- Sıradaki ürün kapısı: gerçek bina tabanı/üst yapı kütle kapsamı ve sistem parametreleri doğrulaması; azaltılmış/ölçeklenmiş yatay aday kuvvetlerinin güvenli aktarım kontrolü; düşey deprem, kar ve yatay zemin etkilerinin açık kapsamı ve tam dışmerkezlik. Sonrasında tam tasarım birleşimi ve RC bağlantısı.

## Ürün önizlemesi — 18.12.2026 · beyanlı bodrumsuz bina tabanı ve koşullu ölçekli birleşim
- Başlangıç commit'i `8ea3db4624c008e180fa5bdfa372e8edc24a58d0` için **31/31 GitHub iş akışı başarılı** (ürün Chromium 50324709397, düşey modal WebKit 50324709124 dahil). Önceki iki tarayıcı regresyonunun kabulü doğrulandı. Fiziksel cihaz testi değildir.
- TBDY 2018 3.3.1.1–3.3.1.3 ve 4.8.4 için birincil kaynak: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf . Yalnız kullanıcı kaynaklı bodrumsuz beyanı, modelde ilk zemin kat, ortak radye üst kotu ve beyan kotunun eşleşmesi kabul edilir. Bodrumlu/rijit bodrum kapsamı otomatik varsayılmaz. Gerçek saha/zemin kotları, sistem ve normatif kütle onayı değildir.
- Temel üst kotunun hemen üstündeki açık ağ kesiti; tüm zemin kat düşey elemanlarının geçişi, üstyapı parça kapsamı, taban altında radye, üst bölgede zemin yayı yokluğu, homojen kinematik kısıtların sanal öteleme kapanışı, düğüm G+ψQ kütle defteri ve her işaretli azaltılmış modda K u / M a dengesi doğrulanır. Kütle ve atalet aynı fiziksel üst düğüm kümesinden gelir; önceki geometrik kat-seviye projeksiyonunun β'si kullanılmaz. Taban üstünde kalan fiziksel kütle, tabandaki üstyapı payı ve radye ayrı raporlanır. Beyanlı Tp/TpA ve γ koşulları korunur; retained dominant mod ve fiziksel modal kapsam ayrıca raporlanır.
- Yeni ayrı koşullu adaylarda X/Y β yalnız üstyapıdaki azaltılmış CQC büyüklüklerine uygulanır, statik işaretli değerler değişmez. Aynı γ koşulunda iki doğrultu, kabul edilmiş G+Q/0,9G temas ve model/istasyon kimliğinde 100/30 tek bileşen adayları üretilir. Belirsiz düzensizlikte 0,8 ve 0,9 iki ayrı koşul olup tek tasarım değeri seçilmez; radye dışarıda kalır. Her β için azaltılmış kat kesit ve göreli uç farklarının koşullu ölçekli değerleri de ayrı gösterilir. Mevcut elastik ve azaltılmış kayıtlar korunur; öğe istasyon inceleyicisinde elastik/koşullu aday seçilir.
- R1: 16,23811 t fiziksel üst düğüm kütlesi, X/Y azaltılmış kesit 21,59085/24,68106 kN, 32 üstyapı ağ parçası ve 18.432 aday. W2-offset: 98,80024 t, X/Y kesit 66,59420/76,80552 kN, 180 üstyapı ağ parçası ve 118.272 aday. Toplam 85.440 bağımsız bileşen karşılaştırması, 136.704 aday. İki modelde ayrı doğrudan K u ve işaretli kütle atalet hesabı, eşdeğer kesme/β aritmetiği, kat kesit/uç farkı, eski seçenek kimlik değişimi ve 11'er negatif kontrol başarılı. W2 gerçek model yüksekliği 6,2 m; ilk testteki hatalı 6 m beklentisi düzeltilip test tekrar çalıştırıldı.
- 19 yerel Node regresyon senaryosu başarılı (17 önceki + 2 yeni; son koşullu kat cevabı eklendikten sonra iki yeni test tekrar başarılı); HTML üretimi ve Python/JS sözdizimi doğrulandı. Yeni gerçek Chromium kabul senaryosu fiziksel taban girişlerini, JSON'u, ölçekli istasyon seçimini, radye engelini ve kot değiştirme geçersizleştirmesini sınar; yerelde Chromium ikilisi yok, yeni CI bekleniyor. Kanıt `product-preview/dynamic_evidence.json`.
- Sınır: R1 ve W2 fiziksel düğüm modal kapsamı %95'e ulaşmadığından kesin yeterlilik yok; tüm düzensizlikler, gerçek bina tabanı/kütle kod eşdeğeri, rijit bodrum, sistem doğrulaması, birleşik temas, tam dışmerkezlik, S/H/E_Z ve 2. mertebe açık. Normatif tasarım, RC ve birleşim aktarım kilitleri kapalı. Sıradaki ürün kapısı düşey deprem etkisinin ve S/H yük kapsamının açık girdiyle gerçek modelde çözülüp aynı istasyonlara bağlanması; ardından tam ±%5 dışmerkezlik, yeterlilik ve güvenli RC bağlantısı.

## Ürün önizlemesi — 18.12.2026 · beyanlı kar, yatay zemin itkisi ve yaklaşık düşey deprem
- Başlangıç commit'i `3794bd06f90543fe17d225f8dc98a212f647279c`: **31/31 GitHub iş akışı başarılı**, ürün gerçek Chromium kabulü 50326739864. Yeni işlev için CI henüz bekliyor.
- Birincil kaynak TBDY 2018 4.4.3.1–2, 4.4.4.1, 4.5.9.2: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf . DTS ve kaynak açıkça beyan edilir. DTS 1/1a/2/2a için özel düşey modal eleman olmadığına dair beyan ve var olan geometrik envanter denetimi zorunlu; uzun açıklık/konsol/aktarma/eğim özel adayında yaklaşık yöntem engellenir; yerel düşey modal çözüm bu adımda tasarıma bağlanmadı. Saha DTS, sistem ve özel mesnet koşulları bağımsız mühendis onayı değildir.
- Her döşeme için üniform aşağı yönlü S ve her perde için işaretli global yatay normal H (kN/m²), sıfır dahil, açık kaynakla girilir; G/Q içinde bu yüklerin tekrar bulunmadığı beyanı gerekir. Kar ve geoteknik zemin basıncı otomatik hesaplanmaz; değişken/üçgensel H ve eğimli yüzey desteklenmiyor. Eşdeğer düğüm kuvveti, yüzey alanı, kaynak kuvvet/moment kapanışı özgün remesh üzerinde doğrulanır.
- Beyanlı kar yüzeylerinin %30'u aynı üç öteleme DOF'undaki yığılmış modal kütleye eklenir; ayrı S defteri, G+ψQ+0,3S toplamı, kaynak/perde-döşeme kat-seviye payları ve fiziksel taban kütlesi korunur. G/Q yük vektörü ve mevcut sabit G+Q temas tabanı değiştirilmez. Kütle yeni özdeğer çözümüne girer; S ayrıca 0,2 statik katsayı ile uygulanır. Modal kütle çarpanı ve statik S yükü birbirinden ayrıdır.
- 4.4.3.2 kapsamında EZ=2 SDS G/3; 4.11 statik G*(1+0,2 SDS)+Q+0,2S, 4.12 statik G*(0,9−0,2 SDS)+H. Her statik durum özgün fiziksel ağda ve tek yönlü radye temasında ayrı çözülür; nodal/global kuvvet ve moment dengesi, statik kaynak ağı ve temas kimliği kontrol edilir. Modal G+Q temasına uymayan statik çözüm raporlanır ancak yatay CQC ile birleşimi engellenir. Aynı statik ağ, istasyon ve bileşene önceki koşullu X/Y fiziksel β ve 100/30 adayları bağlanır. Tam yatay/düşey temas eşzamanlılığı, kapasite tasarımı, modal yeterlilik ve kesin tasarım onayı yoktur; radye koşullu yatay aktarım dışındadır.
- R1 ve W2-offset: sırasıyla 8,214 / 16,428 kN kar yükü ve 0,251278 / 0,502557 t ek modal kar kütlesi. W2 testinde işaretli −0,640 kN global Y zemin itkisi ve kaynak momentleri bağımsız alan entegrasyonuyla eşleşti. Her iki 4.11/4.12 statik durum iki modelde de modal temasla eşleşti. Doğrudan bağımsız tek yönlü temas çözümünde en büyük düğüm yer değiştirme farkları R1 1,69e−18 m, W2 9,11e−18 m; bağımsız nodal kar kütlesi ve 8 modal periyot eşleşti. 14.448 + 81.264 bağımsız karşılaştırma, 18.432 + 118.272 koşullu bileşen adayı; 9/11 negatif kontrol ve sentetik 25 m kirişte özel düşey modal zorunluluğu engeli başarılı.
- 21 yerel Node kabul/regresyonu başarılı (19 önceki, 2 yeni; kar kütlesi dahil son hesap sürümüyle çalıştırıldı); JS/Python sözdizimi ve ürün HTML üretimi başarılı. Yeni gerçek Chromium senaryosu ek yük ve kar kütlesi JSON'u, 4.11/4.12 ve yalnız statik seçim, radye engeli ve S girdi değişiminde geçersizleştirmeyi sınar. Yerelde tarayıcı ve fiziksel iPhone/iPad yok; CI bekliyor. W2 kapsamlı deneysel JSON yaklaşık 23,6 MB olduğundan mobil kaynak/çıktı sıkıştırma denetimi açık. Kanıt `product-preview/dynamic_evidence.json`.
- Sonraki ürün kapısı: tam ±%5 dışmerkezliği azaltılmış ve ölçekli gerçek yatay istasyon kuvvetlerine, yeni 4.11/4.12 statik bileşenlere güvenli şekilde bağlamak; yerel düşey modal zorunluluğu, mod yeterliliği, normatif bina tabanı ve sistem uygunluğunu doğrulamadan RC aktarım kilitlerini kaldırmamak. Daha sonra kapasite tasarımı, ikinci mertebe, çizim/metraj/rapor ve mobil kabul.

## Ürün önizlemesi — 18.12.2026 · tüm geometrik kat kütlesiyle ±%5 ek dışmerkezlik
- Başlangıç commit'i `89a3e3d6e6161c3fcc627cf3b4d11237cd1bb6a2`: **31/31 GitHub Actions başarılı**, gerçek Chromium ürün kabulü 50329808700. Yeni CI henüz çalışmadı.
- Birincil kaynak TBDY 2018 4.5.9.3, 4.5.10.2–4: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf . Esnek sonlu eleman modeli korunur; bağlı eş düzlemli döşeme ağı için ayrı rijit diyafram alternatifi. Eski kısmi dışmerkezlik ayrı seçenek olarak korunur; tüm kat payları için açık kapsam/plan boyutu beyanı ve bodrumsuz fiziksel taban ölçek girdisi gereklidir.
- Doğrulanmış G+ψQ+0,3S kaynak düğüm defterindeki tüm geometrik kat payları, ayrı rijit modelde yatay iki COM ötelemesi ve Jz polar kütle eylemsizliği ile temsil edilir; her düğümde katlara aktarılan ve taban/radye kalan kütle kapanışı ve birinci/ikinci momentler doğrulanır. Düşey kütle orijinal fiziksel düğümlerde kalır. Taban/radye yatay payları da orijinal düğümlerde kalır. Kat plan boyutları yalnız net döşeme ağından değil, taşıyıcı elemanların özgün plan sınırlarından üretilir; kat sınırı dışında ya da kanıtlanmamış topolojide aktarım engellenir. Bu geometrik pay yöntemi kesin yönetmelik kütle envanteri onayı değildir.
- Rijit sıfır ve X±/Y± için beş ayrı M özçözümü (altı yön kaydı); K ve fiziksel T sabittir, sadece sanal yatay COM satırları kaydırılır. Her çözümde komşu özdeğer kontrolü, kütle/rijitlik ortogonalliği, fiziksel kesit sanal ötelemesi, işaretli modal atalet/geri çağırıcı kesme eşleşmesi, ayrı SaR ve koşullu β hesaplanır. Aynı statik parça/istasyon, model, seçenek, temas kimliklerinde kolon/perde bileşenleri fiziksel T üzerinden elde edilir; kaydırılmış sanal kütle satırları eleman şekil değiştirmesine aktarılmaz. Eksenlerin dört ayrı büyüklük kökeni (esnek merkez, rijit merkez ve ±) aynı γ dalında 100/30 tek bileşen zarfında değerlendirilir. Yönlerde kritik kaynak etiketi raporlanır; eşzamanlı kuvvet vektörü değildir. 4.11/4.12 talebi varsa yalnız eşleşen ek statik çözüm kabul edilir; eksik etkili adayla sessiz ikame yok. Döşeme/kiriş özgün esnek sonuçta kalır, radye dışarıda.
- R1: 4,4×4,4 m plan, 16,285449 t tüm kat kütlesi; 8 kolon parçası/96 bileşen. W2-offset: iki katın 8,4×4,4 m planı; 53,184625 ve 37,893817 t kat kütlesi; 88 kolon/perde parçası/1.824 bileşen. R1/W2 toplam 71.074 bağımsız sayısal karşılaştırma ve 983.040 temsil edilen Kartezyen tek bileşen adayı (61.440 kritik çift adayı kayıtlı); 6.816 bileşen/γ/statik kaydında en az bir rijit durum belirleyici. Noktasal kütlelerden bağımsız M montajı, R1 ayrı özçözümünde en büyük periyot farkı 3,59e−12 s, W2 bağımsız özdeğer kalanı 8,95e−7, iki modelde doğrudan işaretli istasyon/CQC ve β aritmetiği başarılı. Birim zarf testi 560 bağımsız karşılaştırma, 10.240 temsil edilen aday ve 25 olumsuz vaka; model seçenekleri için 4'er olumsuz vaka.
- 24 yerel Node regresyonu başarılı (23 iş akışı Node çağrısı + yerel R1 24 mod ek regresyonu); JS/Python sözdizimi ve ürün HTML üretimi başarılı. Yeni Chromium kabulü gerçek Worker, beyan, altı yön, 4.11/4.12 kolon/perde zarfı, kiriş engeli ve beyan değişiminde geçersizleştirmeyi sınar; yerel Chromium başlatılamadı (/usr/lib/chromium/chromium yok), CI bekleniyor. W2 ayrıntılı deneysel JSON 25.581.458 karakter; mobil bellek/çıktı sınamaları ve fiziksel iPhone/iPad doğrulaması açık.
- Sınır: bodrum, farklı düzlem/bağlantısız diyafram, normatif bina/kat kütlesi ve plan boyutu onayı, A1/B2/B3 gerçek denetimi, mod yeterliliği, dışmerkezlikli kat göreli öteleme zarfları, özel yerel düşey modlar, birleşik temas, kapasite ve ikinci mertebe açık. Tüm kesin tasarım/RC/aktarım kilitleri korunuyor. Sonraki kapı: dışmerkezlikli kat kesiti/öteleme ile düzensizlik ve modal kapsam denetimlerini gerçek modele bağlamak; özel düşey modal gerekliliği ve güvenli betonarme bağlantısı sonrasında çizim/metraj/rapor ve mobil kabul. Kanıt: `product-preview/dynamic_evidence.json`.

## Ürün önizlemesi — 19.12.2026 · dışmerkezlikli kat kesiti, etkin öteleme ve modal kapsam
- Başlangıç commit'i `f6f309be8678142bc07d3e896aeaadfe63142545`: **31/31 GitHub Actions başarılı**, gerçek Chromium ürün kabulü 50374312270. Yeni CI henüz çalışmadı.
- Birincil kaynak: TBDY 2018 Tablo 3.6, 4.7, 4.8.1.2 ve 4.9.1.1 (https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf). Esnek özgün merkez ve rijit merkez/±%5 alternatiflerinde aynı fiziksel kat kesiti ve aynı eşleşmiş düşey uçlar kullanılır. Rijit alternatifin modal kat kesit atalet/geri çağırıcı eşitliği ve işaretli uç farklarından CQC kontrol edilir; fiziksel T korunur. Etkin göreli öteleme için ayrı β (ampirik periyot kırpması ve minimum eşdeğer yük hariç) ve R/I uygulanır. Her γ dalında kat kesmesi ve uç farkı kritik alternatifleri ayrı gösterilir; eşzamanlı kuvvet/deplasman vektörü değildir.
- A1/B2 yalnız ayrı koşullu doğrusal eşdeğer deprem yükü başlangıç taramasında: kat payı ve nominal kat kotu ile 4.7 dağılımı, çatı ek kuvveti 0,0075 NV, kaydırılmış COM yük satırı, bağımsız kesit/düğüm dengesi, işaretli uçlar ve komşu kat oranları. Sabit G+Q rijitlik teğetinde ± yük temas değişimi sınanır, olası değişim raporlanır. CQC'den normatif A1/B2 kararı çıkarılmaz. Geometrik eşleşmiş uçlar tam plan çevresi değildir; büyütülmüş dışmerkezlik yeniden çözümü ve B3 açık. DD-3/bağlantı beyanı olmadan etkin öteleme sınırı kilitli.
- Sekiz yön (FLEX_X/Y ve altı rijit yön): fiziksel taban kütlesi izdüşümü, %95 birikim, atlanan tek mod için %3 üst sınır ve komşu Ritz özdeğer aralığı ayrı kaydedilir; sekiz modla R1 %90,48–90,57, W2-offset %81,69–84,01: ikisinde de sayısal kapsam eksik. Bu tanı normatif bina kütlesi ya da tam özdeğer kapsamını onaylamaz. Mod yeterliliği ve kesin tasarım/RC/aktarım kilitleri korunur.
- R1 ve W2-offset 6.004 + 65.768 bağımsız sayısal karşılaştırma; bunların 84 + 372 tanesi doğrudan ek kat kesit/uç/EQL kontrolleri (ayrıca β ve genel zarf kontrolleri). Bağımsız fiziksel K kuvvetleri, noktasal COM yük satırı, işaretli statik uç farkları, A1/B2 ve CQC karşılaştırmaları başarılı. Birim testleri: 4 olumlu + 10 olumsuz + 2 tam eşik; 38 modal senaryo (24 olumsuz). 26 Node regresyon kabulü (25 CI + R1 24); JS/Python sözdizimi ve HTML üretimi başarılı. W2 testinde nominal kat kotu ile döşeme sonlu eleman kotunun ayrımı düzeltilerek tekrar doğrulandı. Chromium kabul senaryosu eklendi; yerel başlatma başarısız, yeni uzak CI bekleniyor. W2 ayrıntılı JSON 25.703.551 karakter; mobil bellek/cihaz doğrulaması açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: açık DD-3 spektrumu, dolgu/cephe bağlantı ve κ girdileri ile güvenlik kilitli etkin öteleme sınırı; normatif A1/B2/B3 kapsamı ve dışmerkezlik büyütmesi, özel düşey modal gerekliliği, ikinci mertebe ve kapasite. Ardından güvenli betonarme aktarımı, çizim, metraj, rapor, mobil kabul.

## Ürün önizlemesi — 19.12.2026 · DD-3 ve etkin göreli öteleme sınırı
- Başlangıç commit'i `0c9e847870243b8d1a85cd4f1583159ac84ccc42`: **31/31 GitHub Actions başarılı**, gerçek Chromium ürün kabulü 50448644351. Yeni commit için CI henüz çalışmadı.
- Birincil kaynak TBDY 2018 2.3.4.1 ve 4.9.1.1–4, Denk. 2.2, 4.32–4.34a/b: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=77. Kullanıcı aktif spektrumun DD-2 olduğunu ve ayrı DD-3 SDS/SD1 değerlerinin aynı saha ve zemin sınıfına ait olduğunu kaynakla beyan eder. Pozitif spektrum köşe periyotları doğrulanır, DD-3 değerinin DD-2'yi aşması yeniden denetim uyarısıdır. Zorunlu girdi/kaynak eksikse işlem engellenir; otomatik AFAD verisi veya varsayılan DD-3 yok. Yalnız betonarme κ=1; tüm katlar/yönler için bitişik gevrek dolgu/cephe (0,008κ) veya deneysel kapasite belgesi beyanlı esnek/bağımsız bağlantı (0,016κ). Belgeyi bağımsız doğrulama, karma detay/çelik istisnası kapsam dışı. Daha yüksek sınır kendiliğinden uygulanmaz.
- λ = Sae,DD3(Tp) / Sae,DD2(Tp) her doğrultunun beyanlı kırpılmamış hâkim periyodunda ve ayrı elastik spektrumla; azaltılmış SaR ile değil. Ayrık fiziksel taban kütle izdüşümünün en büyük katılım paylı tutulan modu bağımsız tekrar belirlenir, λ ve kullanım oranı bu periyotta ayrıca hesaplanır. Brüt model hâkim modu korunur. Beyanlı ve tutulan periyot farkı uyarı üretir; modal kapsam ve normatif bina periyodu onaylanmadı. Aynı fiziksel uç, kat, γ, R/I, proje/girdi/seçenek kimliği ve zarf maksimumu denetlenir. γ=0,8/0,9 dalları için λδ/h, izinli sınır, kullanım ve kritik eleman/konum/dışmerkezlik kökeni ayrı raporlanır. Her iki periyotla sınır aşımı ayrı gösterilir; yeterlilik/tasarım kararı yok. Girdi değişince JSON ve sonuç geçersizleşir.
- R1 bitişik, W2-offset belgeli esnek (sentetik örnek veriler): DD-2 SDS=1, SD1=0,4; DD-3 SDS=0,5, SD1=0,1; X/Y beyanlı Tp=0,9/0,12 s, λ=0,25/0,50. Gerçek modelin aynı fiziksel kat zarflarından 32+56 bağımsız ek aritmetik karşılaştırma (toplam 6.036+65.824); beyanlı Tp ile en büyük kullanım R1 %14.36, W2 %29.17, bunlar uygunluk onayı değildir. Birim testleri 8 olumlu (eşik eşitliği, çok küçük sınır aşımı, aşan sentetik durum, farklı spektral bölgeler dahil), 27 olumsuz ve 1 istenmeyen durum. 27 Node regresyon (26 CI çağrısı + R1 24), JS/Python sözdizimi ve HTML üretimi başarılı. Yeni gerçek Chromium senaryosu DD-3 ve esnek bağlantı belge engeli, oranlar, görünür özet, DD-3 değişiminde geçersizleştirme; yerel Chromium başlatılamadı (127), uzak CI bekleniyor. W2 ayrıntılı JSON 25.712.128 karakter; fiziksel mobil cihaz doğrulaması açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: normatif A1/B2/B3 ve dışmerkezlik büyütmesi (uygun eşdeğer yük yöntemi ve tam plan kapsamı); ikinci mertebe göstergesi için eşleşmiş azaltılmış ortalama kat ötelemesi/kat kesiti/düşey ağırlık ve özel düşey modal gerekliliği. Sonrasında güvenli kapasite/RC aktarımı, donatı çizimi/metraj/rapor, fiziksel mobil kabul. Kesin tasarım kilitleri kaldırılmadı.

## 19.12.2026 — A1 eşdeğer statik dışmerkezlik büyütme ve B3 geometri ön kontrolü
- Dayanak: `1738bc1a4a43f6ab2ff749186c0c5294e56e4104` (31/31 başarılı GitHub iş akışı, gerçek Chromium ürün testi #50449177519). TBDY 2018 Tablo 3.6, Şekil 3.1, 4.7.4 ve 3.6.2.4; bu adım **tanı**, normatif uygunluk/mühendislik onayı değildir.
- A1: aynı model/girdi/temas/geometri kimliğiyle dört işaretli başlangıç EQL çözümünün kat bazlı uç öteleme örneklerinden en büyük η; η>1,2 olduğunda Dbi=(η/1,2)². Her katın ±%5 yük merkezi ayrı büyütülerek dört yeni sabit-teğet statik yük vektörü, düğüm çözümü, kesit dengesi ve temas kontrolü üretilir. Modal kütle/CQC değişmez. Karşıt işaretli uçlar, eksik eşleşme veya geçersiz geometri engellenir; tam plan çevresi ve normatif eşdeğer yük yöntemi uygunluğu açık. B2: aynı başlangıç yük durumunda bitişik kat ortalama öteleme oranlarından ayrı koşullu zarf.
- B3: model kaynak izleri, analitik kolon/perde kontak geometrisi ve kat sürekliliğiyle 3.6.2.4(a–d) transfer adayları veya belirsizlikler; doğrudan geometrik örtüşme gerçek yük aktarımı/mesnet veya B3 uygunluk kanıtı değildir. Kullanıcı arayüzünde bağımsız ön kontrol ve dinamik JSON kaydı; girdi değişince eski sonuçlar geçersizleşir.
- R1/W2-offset: bağımsız 6.090/65.994 karşılaştırma, ilave A1 sayısal kontrolleri 54/170. R1 Dbi=1; W2 kat Dbi=1,255441/1,285648. W2 başlangıç ve büyütülmüş yüklerde sabit teğet temas uyumsuzluğu var; sonuç yalnız koşullu aritmetik, gerçek doğrusal olmayan çözüm değil. B3 R1: 4 temel temas adayı; W2: 8 temel ve 8 doğrudan düşey temas adayı; transfer/belirsiz aday bulunmaması normatif uygunluk sayılmaz. Yapay a–d örnekleri ayrıca sınandı.
- 29/29 yerel Node çalıştırması (A1 3 olumlu, 13 olumsuz ve 3 eşik; B3 6 olumlu/6 olumsuz senaryo dahil); JS/Python sözdizimi ve ürün derleme başarılı. Yeni Chromium kabul senaryosu eklendi; yerelde Chromium ikilisi eksik (127), yeni CI sonucu bekleniyor. W2 ayrıntılı JSON 25.774.413 karakter; fiziksel mobil kabul açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: eşleşmiş azaltılmış kat ötelemesi, kesme ve düşey ağırlıkla ikinci mertebe göstergesi; özel düşey modal gerekliliği; tam plan çevresi, kütle, normatif yöntem ve B3 yük aktarımı kanıtı. Kesin tasarım, donatı ve kapasite aktarım kilitleri korunur.

## 19.12.2026 — Eşleşmiş ikinci mertebe göstergesi / özel düşey modal kapsam engeli
- Dayanak: `59c898fcb341ed838b9a719839aea47506972372`; 30/31 GitHub iş akışı başarılı, ürün Chromium testi #50451550600 gerçek tarayıcıda A1 büyütülmüş durumlarının adını (AEX±/AEY±) EX±/EY± bekleyen test satırında başarısız oldu. Kayıt incelendi, kabul testi özgün A1 kimliğine göre düzeltildi; yeni CI henüz sonucu vermedi.
- Resmî Gazete 18.03.2018, 30364 (mükerrer), TBDY ekinin 4.9.2.1–4 (4.35–4.37) ve 4.4.3.1(a–d) bölümleri: https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf . Yeni koşullu ikinci mertebe tanısı esnek merkez ve altı rijit modal durumun her yön/γ dalında aynı kat kesitini ve azaltılmış uç ötelemesini eşleştirir. WΣ, özgün geometrik G+ψQ+kar kat kütlesi × g, radye ve taban seviyesindeki pay hariç; bir eleman içindeki eşleşmiş örneklerin ortalaması, ardından eşit eleman ağırlıklı ortalama. Bu CQC örnekleme ortalaması normatif eşzamanlı öteleme değildir. Kırpılmamış öteleme β (R/I etkin çarpanı hariç) ve kuvvet β ayrı, çapraz zarf bölümü yok. θII=Δort·WΣ/(V·h), RC koşullu Ch=0,5, θ_limit=0,12D/(ChR), βII=max(1;0,88+ChRθmax/D); aday βII kuvvetlere uygulanmadı, geometrik ikinci mertebe/nonlineer P–Δ çözümü ve gerçek stabilite onayı yok.
- Fiziksel kat kütle raporunda model/girdi/opsiyon kimliği eklenmiş; farklı opsiyon halinde sayısal içeriğin değişmediği test edilir. R1 ve W2-offset kapsamlı bağımsız hesap: 6.216 ve 66.232 karşılaştırma; yeni gösterge için 126 + 238 kontrol. R1 en yüksek θ≈0,00148225, W2 θ≈0,00431209; dört γ/yön dalında βII=1, ancak W2 temas uyumsuzluğu, eksik mod ve normatif uygunluk açık. Yapay sınır aşımı θ=0,0921875 > 0,09, aday βII=1,00291667. Ayrı birim testinde 200 sayısal kontrol, 27 engellenen olumsuz senaryo.
- 4.4.3.1: yüksek DTS için kaynak kiriş eksen uzunluğu ≥20 m, konsol benzeri tek uç ≥5 m, kiriş üzerine kolon transferi ve eğimli kolon geometrisi aday taraması; gerçek açıklık/mesnet, döşeme konsolu, yük yolu ve bağımsız DTS sınıflandırması doğrulanmadı. Yüksek DTS kullanıcıdan negatif beyan istemeden ön kontrol çalışır; böyle bir beyan da tek başına tüm yapıya yaklaşık düşey etki izni vermez. DTS1 gerçek R1/W2 geometrilerinde aday 0, üç kapsam belirsizliği, tüm model yaklaşık düşey etki engelli; DTS3 beyanlı örnekler mevcut koşullu yaklaşık yöntemde kalır. Yerel yapay test: a–d dört aday, 5 belirsiz, 10 olumsuz, eşik/DTS varyantları. Bu adım özel yerel düşey modal hesap DEĞİLDİR.
- 31/31 yerel Node çağrısı (30 CI çağrısı + adaptif R1 24; fiziksel kat raporunun yalnız yeni optionHash alanı nedeniyle ilk iki regresyon başarısız oldu, yeni kimliği ayrıca doğrulayan testlerle ikisi yeniden başarılı; ek yük ve tam R1/W2 son düzenleme sonrası tekrar başarılı). Ürün derleme, JS/Python sözdizimi başarılı. Yerel Chromium ikilisi eksik (127), yeni gerçek Chromium kabul testi CI'a eklendi. W2 JSON 25.827.051 karakter; fiziksel mobil doğrulama açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: mevcut doğrulanmış deneysel düşey modal motoru aktif proje formuna bağlayıp özel elemanların yerel modal spektrum (2.3.5, R/I=1, D=1) ve aynı istasyon/temas kimliğiyle birleşim adaylarını üretmek; global P–Δ/geometrik rijitlik ve yerel stabilite, normatif kat/kütle ve sistem uygunluğunu ayrıca tamamlamak. Kesin tasarım/donatı/kapasite aktarım kilitleri korunur.
