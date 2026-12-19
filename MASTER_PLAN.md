# Ana geliştirme planı — yaşayan belge
Bu plan 15.12.2026'da kurtarılan v0.33 yol haritası, kontrol matrisi, tarihî sürüm dosyaları ve v0.69j-story son kaydına göre derlenmiştir. Eski özgün dosyalar aynen saklanır. Aşağıdaki sıra güncellenmiş yürütme planıdır; tamamlanmamış işler tamamlanmış sayılmaz.

## Ürün tamamlama planı — kullanıcı önceliği (17.12.2026)
Bu plan A–E teknik gereksinimlerini korur; eski C araştırma sırası artık ürün kabul kapılarının önüne geçmez.
1. Canlı statik: aktif kullanıcı modeli, normal giriş formu, G/Q, sonuç ve eleman incelemesi, çıktı, güncellik/iptal. **Aday** `product-preview/index.html`: 10/35 eleman iki modelde form-motor 4 çözüm ve 10 negatif test izole V8 geçti; gerçek tarayıcı/Worker kabulü bekliyor. Ayrık tek yönlü radye temaslı deney, sürekli temas entegrasyonu ayrıca değerlendirilecek.
2. Deprem/dinamik: gerçek model ve kaynak verileri, yatay/düşey modal kapsam, eşzamanlı işaretli birleşimler. Kabul: aynı proje üzerinden görünür çözüm ve bağımsız karşılaştırma; normatif kilitler.
3. Betonarme: her eleman ailesi için mevcut doğrulanmış modüllere işaretli kuvvet aktarımı, kapasite/uygunluk, açıklanabilir eksik durum. Kabul: en az bir uçtan uca bina, ardından farklı tipler.
4. Donatı, kalıp, pafta ve metraj. 5. Bütünleşik rapor, kaynak/madde/birim ve model parmak izi. 6. ideCAD eş modelleri ve bağımsız mühendis kabulü. 7. Fiziksel iPhone/iPad, Xcode/TestFlight ve App Store.
Sıradaki iş: `product-preview` gerçek Chromium kabul sonucunu (tekil/çoklu Worker, yük/eleman incelemesi, indirme ve geçersizleştirme) kapatmak; ardından dinamik entegrasyon. Statik özet ve pozitif-G uyumlu hazır durumlar aday olarak mevcut. Kabuk araştırması yalnız doğrudan ürün güvenliği engeli varsa devam eder.

## A. Güvenlik ve gereksinimler (sürekli)
- Yeni yerinde dökme betonarme bina; kapsam dışı yapı türleri ve yöntemler açıkça kilitli. ideCAD eşdeğer çalışma akışı hedef, matematiksel ve normatif eşdeğerlik kanıta bağlı.
- Proje kimlikleri, birimler, kaynak/kural sürümü, model revizyonu, sonuç kimliği, giriş doğrulama, değişiklikte geçersizleştirme, eski proje JSON göçü ve yedekleme. Kullanıcı verisi ve mevcut arayüz korunur.
- 33 kontrolün kaynak, kapsam, birim, limit, sonuç, kanıt ve eksik statüsü tutulur. Uygunluk raporu yalnız zorunlu koşullar tamam ise açılır. Orijinal başlangıç matrisi: `Orijinal_Kontrol_Matrisi_v0.33.csv`.

## B. Modelleme ve analiz çekirdeği
1. Proje, katlar/akslar, kolon-kiriş-perde-döşeme ve temel, boşluklar, konsol, 3D, model kaydı ve göç: geçmiş prototipler mevcut, bütün iş akışının genel projeye regresyonu gerekli.
2. Analitik geometri, stabil kimlik, topoloji, çubuk/kabuk ağları, ofset, MPC, diyafram, mesnet, temel ve tek yönlü zemin teması: çok sayıda deneysel sürüm ve test mevcut; genel fiziksel doğrulama açık.
3. Malzeme/kesit, yük defteri (G/Q/S/W/E/H), öz ağırlık, kütle ve etkin rijitlik, deprem parametreleri, yük kombinasyonları; yürürlükte standart ve gerçek veri kaynağı teyidi; rüzgar/kar/su/zemin ve özel yükleri tamamla.
4. Statik, modal, CQC, eşdeğer deprem, ek dışmerkezlik, düzensizlikler, kat ötelemesi, P–Delta, taban kesmesi: v0.68–v0.69j deneysel referans modeller. Uygulamaya güvenli üretim aktarımı açık.

## C. ŞİMDİ: v0.69j kapatılmadan yeni modüle geçme
- [x] Referans modellerde 24 taban arayüz kesmesi ve ölçekleme kaydı; 12 yön zarfı (bileşen bazında, eşzamanlı kuvvet vektörü değil).
- [x] Tam G+nQ muhasebe ağırlıkları ve 24 eşdeğer statik ikinci mertebe tanısı; 52 kat-durum / 416 uç çifti kayıtlı. Statik tanı katsayısı modal kuvvetlere uygulanmadı.
- [ ] Gerçek bina tabanı, yapı ağırlığı/kütle kapsamı, saha spektrumu, R/D/I, n, BKS/DTS/BYS, taşıyıcı sistem ve gerçek plan sınırları. Model parametreleri ve yöntem uygunluğu kaynağa bağlanmalı.
- [x] Deneysel modal kat atalet kesmeleri ve aynı modal çözümden dört azaltılmış öteleme ortalaması; 24 durum, 52 kat-durum ve 9 negatif test.
- [ ] Normatif ortalama, fiziksel kat kesiti ve kat aidiyeti, üst yapı modal yeterliliği, TBDY 4.9.2 uygunluk ve büyütme koşulları; βII yalnız ilgili iç kuvvetlere, öteleme kontrolüyle karıştırmadan.
- [x] Referans A1/B2 ön denetimi, A1 büyütülmüş statik tekrar çözümü, B3 geometrik tarama ve aday taban ölçekleri; 6 model/48 çözüm.
- [x] Rayleigh referans X/Y fiktif yükü ve ampirik üst sınır adayı, kütle muhasebe/bant karşılaştırması; A2/A3/B1 beyanlı ön kontrol; 12 çözüm, 27 birim testi.
- [x] Kaydırılmamış referans modal periyot (60 mod), bant/atanmış kütle merkezleri ve doğrudan MPC bağlantı taraması (80 eleman); 19 birim testi.
- [ ] Gerçek bina tabanına göre modal hakim periyot ve yeterlilik, özel Ct, bodrum ve yöntem uygunluğu; B3 gerçek mesnet/topoloji, A2/A3/B1 otomatik model verisi, gerçek A1/B2 doğrulaması; rijit/yarı rijit uygun çözüm zarfları; gerçek taban kesmesi büyütmesi.
- [ ] Özel düşey modal çözüm (zorunluluk şartları, yeterli mod, düşey spektrum, yön ve eleman sonuçları); yaklaşık yöntem yalnız izinli durumda.
- [ ] Dayanım fazlalığı / kapasite tasarımı (davranış türü, sınır ve istisnalar); eşzamanlı işaretli N,V,M,T kombinasyonları; bileşen maksimumlarını tek sahte vektör haline getirme. Gravite, yatay, düşey, kar, zemin ve gerekli diğer birleşimler.
- [ ] Referans altı modelde her adımı bağımsız doğrula, yeni modül sınır testleri ve tam regresyon; kilitler açıkça kontrol edilsin. Kaynak/kanıt yetersizliği varsa konu açık kalır.

## D. Betonarme, özel durumlar, çıktı ve mobil
- Kiriş, kolon iki eksenli N-M, perde/bağ kirişi, birleşim, döşeme/zımbalama, radye ve diğer temeller: talep/kapasite, kesme/burulma, donatı, min/max, sargı, kenetlenme, bindirme ve detay; TS500/TBDY kaynak matrisi. Önceki aday modülleri denetle; üretim uygunluğu yok.
- SLS, sehim, çatlak, geoteknik taşıma/oturma, kayma/devrilme, istinat, özel model ve temel çeşitleri; açık olmayan modüller kilitli.
- Kalıp/donatı çizimleri, metraj ve donatı listesi, PDF/Excel hesap raporu, 3D eleman gösterimi, hata kütüğü, teşhis raporu, kullanıcı kılavuzu; gerçek proje revizyonu ve rapor parmak izi.
- iPhone/iPad kullanıcı arayüzü, çevrimdışı dosya koruma, worker/iptal, bellek/süre performansı, erişilebilirlik, depolama ve JSON içe/dışa aktarma, WebKit ve fiziksel cihaz testleri.

## E. Yayın kabul kapısı
1. Resmî yürürlükte standart baskıları ve maddeler, lisanslı standart erişimi, kontrol matrisi tamlığı, kaynak izlenebilirliği.
2. Analitik ve sayısal bağımsız doğrulama; aynı ayarlarla 6 ideCAD eş model (tek kat, 5 kat, 8 kat perde-çerçeve, bodrum, asmolen, radye). %2 ürün kabul hedefi, sıfıra yakın değerlerde gerekçeli mutlak tolerans; bilimsel farkları saklama.
3. Genel proje iş akışı, eski kayıt göçü, gerçek mühendis tarafından tasarım ve rapor kontrolü, fiziksel iPhone testi. Gerçek tasarım kilidini mühendis doğrulaması olmadan kaldırma.
4. Native iOS kabuğu, Xcode derleme, CI, TestFlight, gizlilik, lisans/marka, mağaza içeriği, Apple kullanıcı sözleşmeleri ve onaylar. [App Store yol haritası](10_Kurulum_ve_Calistirma/APP_STORE.md).

Her sürümde: kaynak diff + test kodu + sonuç JSON + hata/limit + kaynak bağlantıları + manifestoya karşı izlenebilirlik + Git commit ve doğrulanmış devir belgesi. Rutinde kullanıcıdan tekrar ara onay isteme; hukukî/hesap doğrulaması ve yayına gönderme onayı ayrı.

### v0.69j-upper-scale devamı
Üstyapı projeksiyon ve işaretli arayüz etkin kütlesi ayrıldı. 0.80/0.90 ölçek adayları aynı modal durumun üstyapı sonuçlarına uygulanır, tasarım kilidi korunur. 4/6 X+ referans testi tamamlandı. Öncelik: W2-centered ve W2-offset, diğer yön/işaretler, mod sayısı ve gerçek bina tabanı doğrulaması; sonra düşey deprem ve kapasite tasarımı.

### v0.69j-convergence devamı
Altı modelin 24/24 10 modlu durumu ve R1 X+ ayrı 16 mod çözümü doğrulandı. Üstyapı projeksiyon oranı %95 altında; gerçek bina tabanı/mod kapsamı ve normatif yeterlilik açık. Düşey deprem hesapları için koşul ve veri matrisi hazırlama, ardından özel düşey modal çözüm ve kapasite.

### v0.69j-vertical devamı
[x] Düşey spektrum, beyanlı DTS/eleman koşulları, yaklaşık yöntem ve bileşen birleşim ön denetimi; 25 birim testi, 6 model/7 global çözüm, 6452 istasyon. [ ] Yerel zorunlu düşey titreşim modları, yerel eleman seçimi ve kütle yeterliliği, güvenli gerçek birleşim aktarımı. Global modlar yerel çözüm yerine geçmez. Ardından kapasite tasarımı.

### v0.69j-vertical-local devamı
[x] İdeal mesnetli yatay kiriş/konsol yerel Euler–Bernoulli modal tanısı; 24 birim testi, 12 bağımsız sayısal senaryo, 720 istasyon / 2160 bileşen; fiziksel ve serbest modal kütle ayrımı. [ ] Gerçek proje eleman/mesnet ve kütle defteri, aktarma/eğik kolon bağlı model, kesme deformasyonu, yeterlilik ve güvenli birleşim aktarımı. Ardından kapasite tasarımı. Tasarım kilitleri açık bırakılmayacak (üretim izni false).

### v0.69j-vertical-coupled devamı
[x] Beyanlı bağlı düzlem X-Z aktarma/eğik kolon ve esnek mesnet modal tanısı; 28 birim testi, 13 bağımsız sayısal senaryo, 141 istasyon/564 bileşen; önceki yerel kiriş regresyonu 24/12. Fiziksel açıklık ve ağ parçası ayrıldı. Tek bileşen birleşim ön denetimi, aktarım kilitli. [ ] Gerçek 3B analitik ağ ve fiziksel üye aidiyeti, yayların/bağlantıların doğrulanması, gerçek kütle defteri, normatif yeterlilik, aynı model/istasyon/işaret kaynağıyla kombinasyon aktarımı; ardından kapasite tasarımı.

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
- [x] Çubuk ve bileşen bazında son üç kapalı mod grubu değişimi, sayısal denetim ve birleşim engeli.
- [ ] Eksik mod etkisi için güvenilir sınır, işaretli istasyon sonuçları ve yatay yük eşlemesi. Long 2 Hz ve Ritz yeterliliği açık.

## v0.69j-vertical-bound
- [x] Tam özuzay varsayımıyla düşey CQC kesme sınırı, 600 sentetik durum ve altı modelde iki kesim.
- [ ] Sınırı daraltmak için kütlesiz yönleri ayır, yaklaşık özuzay ve sayısal hata payını denetle. İşaretli yatay ve düşey yük eşlemesi bekliyor.

## v0.69j-vertical-projection
- [x] Kütlesiz yönleri ayırma, yaklaşık özuzayın tam referansla ölçümü, rank ve spektral ayrım kontrolleri.
- [ ] Tam spektrum gerektirmeyen özdeğer sayımı ve ayrım sınırı, yaklaşık yanıt hatası ve mobil bellek ölçümü. İşaretli yatay ve düşey yük eşlemesi açık.

## v0.69j-vertical-inertia
- [x] Tam modal çözüm olmadan LDLᵀ sayımı, alt uzay sapma payı ve bloklu istasyon hesabının Python bellek ölçümü.
- [ ] Tutulan modların CQC yanıt farkını referanssız sınırlama, seyrek matris ve fiziksel iOS ölçümü. İşaretli yatay ve düşey yük eşlemesi açık.

## v0.69j-vertical-response
- [x] MASTER düşey test spektrumunda tutulan modların CQC genlik hatası ve toplam sınır için referanssız hesap.
- [ ] Frekans aralıklarına göre eksik mod sınırını daraltma, farklı spektrumlar, seyrek matris ve fiziksel iOS. İşaretli yatay ve düşey yük eşlemesi açık.

## v0.69j-vertical-bands
- [x] Eksik modların frekans aralıklarında ağırlıklı sınırı ve önceki sonuçla karşılaştırma.
- [ ] Kaydırılmış sistemlerde seyrek çözüm ve bellek karşılaştırması, farklı spektrumlar, fiziksel iOS ve işaretli yük eşlemesi.

## v0.69j-vertical-sparse
- [x] Kaydırılmış üç sistem için seyrek LU, artık denetimi, yoğun sonuç ve faktör depolama karşılaştırması.
- [ ] Süreç tepe belleği, süre ve fiziksel iOS maliyeti, farklı spektrumlar, işaretli yatay ve düşey yük eşlemesi.

## v0.69j-vertical-profile
- [x] Altı modelin yoğun ve seyrek çözümlerini 36 ayrı Linux sürecinde süre ve tepe bellek açısından karşılaştırma.
- [ ] Tekrarlanan yoğun ayrışımları azaltma, fiziksel iOS maliyeti, farklı spektrumlar ve işaretli yatay ve düşey yük eşlemesi.

## v0.69j-vertical-reuse
- [x] Ortak rijitlik çarpanı, modal baz ve kesim denetimi. Ayrışım sayımı, model değişikliği ve altı modelde süre ile tepe bellek ölçümü.
- [ ] Farklı spektrum girdileri ve geçerlilik kontrolleri, işaretli yatay ve düşey yük eşlemesi, fiziksel iOS ölçümü.

## v0.69j-vertical-spectra
- [x] SDS ve SD1 parametreleri, köşe periyotları, geçersiz girdiler, üç spektrumda altı model karşılaştırması.
- [ ] Spektrum ve model kimliği ile işaretli yatay ve düşey istasyon sonuçlarının eşleştirilmesi. Fiziksel iOS ve standart teyidi açık.

## v0.69j-vertical-match
- [x] Merkezî X/Y/Z için model, spektrum, modal baz ve istasyon eşleştirmesi. İşaretli modal katkılar korunuyor.
- [ ] Ek dışmerkezlikte farklı bazların fiziksel istasyon eşlemesi, statik yük işaretleri, fiziksel iOS ve standart teyidi.

## v0.69j-vertical-offset
- [x] Ek dışmerkezlikli fiziksel istasyon eşlemesi, kat kütle kaymaları, G ve Q yük bileşkeleri, G+Q dengesi.
- [ ] G ve Q için bağımsız temas çözümleri, işaretli istasyon iç kuvvetleri ve denge. A1, fiziksel iOS ve standart teyidi açık.

## v0.69j-vertical-gravity
- [x] Özgün ağda bağımsız G, Q ve G+Q temas çözümleri, işaretli çubuk uçları, yük ve denge kontrolleri.
- [ ] Bölünmüş modal ağda statik yük dağılımı, ara istasyonlar ve kabuk iç kuvvetleri. A1, fiziksel iOS ve mevzuat teyidi açık.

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
- [ ] Aday özgün MPC satır tepki defteri ve bağımsız QR karşılaştırması eklendi (076f0e38/a3ca6920); W2, W2-centered, W2-offset G+Q CI doğrulamasını tamamla. Bağımlı/koşulluluğu belirsiz satırlarda dağıtım yapılmaz. Sonraki adım güvenli inceleme paneli ve bağlantı grubu serbest cisim dengesi; açık temas ve kabuk kesit/zımbalama doğrulaması. Normatif/RC kilitleri korunur.


## v0.69j-live-mpc-inspector
- [ ] Aday salt okunur, isteğe bağlı MPC inceleme ekranı ve özgün satır/tür/global bileşke denetimi eklendi. İzole iki düğümlü moment deneyi geçti; gerçek W2 ve Chromium CI açık. Aktif ana uygulama değişmedi. Sırada açık temaslı temel durumları, fiziksel bağlantı serbest cisim dengesi, kabuk kesit ve zımbalama; tasarım kilitleri korunur.


## v0.69j-live-foundation-uplift
- [ ] Özgün yay kayıt denetimi, ayrılma ve kısmi temas nokta incelemesi eklendi. Üç yaylı analitik test geçti; R1 eksantrik Q ve bağımsız KKT/Chromium regresyonları bekliyor. Ardından kabuk kesit/zımbalama, gerçek temas sınırı ve fiziksel cihaz doğrulaması. Tasarım kilitleri korunur.


## v0.69j-live-shell-cut
- [ ] Ortak eksende açık doğrusal kabuk kesit integrali ve aday inceleme ekranı eklendi. İki üçgenli analitik test geçti; bina modelleri/NumPy/Chromium CI açık. Ardından kapalı çevre, yük/temas/MPC katkıları ve fiziksel serbest cisim dengesi, zımbalama kapsamı; kesin tasarım kilitli.


## v0.69j-live-shell-perimeter
- [ ] İç dikdörtgen kabuk çevresi, dışa normal integral, ağ kapsamı ve ayrık radye düğüm tepkisi denetimi adayı eklendi. İki üçgenli analitik test geçti; bina/NumPy/Chromium CI açık. Sırada kaynak yükleri ve fiziksel bağlantı/kolon katkıları, çevre serbest cisim dengesi, sonra normatif zımbalama; kenar/köşe/boşluk kapsamı ve tasarım kilitli.


## v0.69j-live-punching-equilibrium
- [ ] Kaynak yüzey yükü, kırpılmış alan ve ağırlık merkezi, ayrık net çubuk/MPC/yay/nokta etkileri ile karma çevre denge artığı adayı eklendi. Üretilmiş analitik örnek geçti, gerçek kolon/döşeme ve radye CI açık. Sırada fiziksel kolon bağlantısı aidiyeti ve iç kolon çevresi geometrisi, ağ yakınsaması ve serbest cisim doğrulaması. Kesin zımbalama/RC aktarımı kilitli.


## v0.69j-live-punching-column
- [ ] Yatay radyede kaynak alan bağı eşleşmeli düşey kolon ve açık ofsetli otomatik iç çevre adayı eklendi. İzole geometri ve negatif testler geçti, gerçek model CI açık. Sırada gerçek kaynak kolon bağlarında kuvvet aidiyeti, fiziksel serbest cisim dengesi, ağ yakınsaması; ardından döşeme ve kenar/köşe kolonları ve normatif dayanım. Tasarım kilitli.


## v0.69j-live-punching-transfer
- [ ] Özgün beş alan bağı kuvvet aidiyeti, ortak merkezde etki-tepki ve çubuk uç dengesi adayı eklendi. Sentetik JS testi geçti; R5 gerçek geometrili regresyon/QR ve CI açık. Sırada sabit fiziksel çevrede çoklu ağ çözümü, kuvvet ve moment yakınsaması, çevre yük/bağlantı kapsamı; normatif zımbalama ve RC aktarımı kilitli.


## v0.69j-live-punching-convergence
- [ ] Sabit fiziksel çevrede üç bağımsız çözüm ve altı bileşenli ağ hassasiyet API'si eklendi. Sentetik karşılaştırıcı ve negatif testler geçti; genişletilmiş R1 gerçek geometrili üç ağ regresyonu CI bekliyor. Sırada çalıştırma/CI hatalarını kapatma, sabit fiziksel çevre ve yük/bağlantı kapsamı, gerçek ağ yakınsaması ve ardından yönetmelik kritik çevre/dayanım. Mobil panel ve RC aktarımı henüz açık.


## v0.69j-live-punching-design
- [ ] Harici faktörlü yük ve fctd ile sınırlı TS 500 eksenel iç radye kontrolü, özgün kalınlık ve d/2 çevre, 5d kapsam reddi ve bağımsız birim karşılaştırması eklendi. Analitik örnek geçti; gerçek üç ağ/CI ve mobil panel açık. Sırada dışmerkezlik ve TBDY 7.11 deprem moment aktarımı için bağımsız doğrulama ve donatı koşulları; normatif yük aktarımı ve kesin tasarım kilitli.


## v0.69j-live-punching-eccentric
- [ ] TS500 dışmerkezlik ve ayrı TBDY 7.28 moment paylaşımı harici girdiyle eklendi. İzole analitik örnek geçti; CI ve gerçek FEM yakınsaması açık. Sırada TBDY kritik kesit J/iki eksenli kayma gerilmesi, bağımsız örnek doğrulaması ve 7.11.10–12 donatı koşulları. Canlı tasarım aktarımı kilitli.


## v0.69j-live-punching-stress
- [ ] İç dikdörtgen kritik çevre J özellikleri ve iki eksenli gerilme adayı; yayımlanmış ideCAD örneğiyle izole JS farkı %0.0173. CI ve gerçek FEM açık. Sırada 7.11.10–13 donatı türü, kapasite üst sınırları, aralık/ankraj ve dış çevre doğrulaması. Gerçek tasarım aktarımı kilitli.


## v0.69j-live-punching-reinforcement
- [ ] Dört donatı türü için harici tasarım gerilmesiyle koşullu alan/kapasite ve beyan edilen aralık/uzanım/dış çevre kontrolleri eklendi. İzole JS örnekleri geçti. CI, gerçek FEM doğrulaması, otomatik yerleşim, ankraj, gerçek dış çevre gerilmesi, mobil panel ve kesin RC aktarımı açık. Sırada geometrik donatı yerleşim ve dış çevre hesap adayı.


## v0.69j-live-punching-layout
- [ ] Düzgün yayılı düşey donatı konumu, çap/aralık seçimi ve düz gövde metrajı adayı; dış çevre/geometrik engel kontrolü. İzole test geçti; CI, gerçek ankraj/çakışma, şerit/ray, dış gerilme ve mobil çizim açık. Sırada şerit/ray geometrisi ve görsel/rapor entegrasyonu. Kesin tasarım kilitli.


## v0.69j-live-punching-rails
- [ ] İki dik doğrultuda şerit/ray düşey kol geometrisi, kritik d/2 sırası A_wp, çap/kol/aralık taraması ve düz gövde metrajı adayı eklendi. İzole JS geçti, CI açık. Sırada Şekil 7.16 eğik dış çevre, gerçek dış gerilme ve aday 2D/3D inceleme paneli. Ankraj/imalat ve kesin RC aktarımı kapalı.


## v0.69j-live-punching-outer
- [ ] Şekil 7.16 esinli sekizgen ofset geometrisi ve harici işaretli bileşkelerle dengeye uygun çizgisel gerilme adayı eklendi. İzole JS denge ve negatif testler geçti; CI ve normatif doğrulama açık. Sırada aday 2D/3D inceleme ve rapor paneli, gerçek FEM dış çevre ve uzanım optimizasyonu. Kesin RC aktarımı kapalı.


## v0.69j-live-punching-visual-report
- [ ] Harici yük durumuna bağlı ortak zımbalama aday raporu, worker ve gerçek koordinatlı 2D/3D ekran, JSON indirme eklendi. İzole hesap/kimlik testleri geçti; browser CI ve ana uygulama entegrasyonu açık. Sırada gerçek FEM ve dış çevreye aktarım doğrulaması, birikmiş CI regresyonlarının giderilmesi, sonra kesin RC raporuna geçiş. Tasarım kilitli.


## v0.69j-live-punching-FEM-integration
- [ ] 29/30 CI başarılı; tek hata için sentetik autosave izolasyonu düzeltildi, tekrar CI gerekli. Kolonun özgün alan MPC kuvveti ile diğer katkıların d/2 çevrede ayrıştırılması eklendi; sentetik denge geçti. Gerçek R1 çevre ve üç ağ testi açık. Yeni normatif modüllerden önce birikmiş CI hatalarını kapat, fiziksel denge/temas ve ağ hassasiyetini doğrula. Ana HTML ve tasarım kilitleri korunur.


## v0.69j-live-system-validation
- [ ] Gerçek kaynak worker R1 ve geniş radye üç ağ çözümü izole JS'de tamamlandı. Bütünsel yakınsama başarısız; geri kazanılmış doğrusal basınç integrali aynı çevrede düşey tepki dalgalanmasını azalttı. Bağımsız regresyonlar ve rapor alanları eklendi. Sırada kabuk kesit gerilme geri kazanımı, fiziksel çevre kuvvet/moment dengesi, açık temas sınırı ve tam browser CI. Tasarım kilitli.


## v0.69j-live-shell-force-recovery
- [ ] Alan ağırlıklı afin düğüm yaması ve ayrı kesit hassasiyeti raporu eklendi. Gerçek üç ağ ve sentetik afin test izole JS'de çalıştı; son iki ağ Fz %2.61, Mx %7.81, bütünsel yakınsama başarısız. Sırada fiziksel dengeyle uyumlu eleman/kenar akısı geri kazanımı, tam CI ve gerçek temas sınırı. Kesin tasarım kilitli.


## v0.69j-live-shell-equilibrium-recovery
- [ ] İki taraflı kabuk kenar akısı, bağımsız diverjans ve ham/yama sıçrama raporu eklendi; gerçek üç ağ ve sentetik örnek JS'de doğrulandı. Aynı çevre geri kazanılmış artık özellikle momentte azaldı; Fz ve bütünsel yakınsama hâlâ açık. Sırada dış yük/kenar koşulu ve enerji/denge uyumlu akı geri kazanımı; CI, temas sınırı, kesin tasarım kilitli.


## v0.69j-live-shell-external-balance
- [ ] Tüm seçili kabuğun kaynak yüzey yükü, düğümsel çubuk/nokta/yatay yay/temas/MPC etkileri ve ham/yama dış kenar bileşkesi aynı moment merkezinde denetlenir. İzole özgün JS analitik ve negatif testler geçti. Gerçek üç ağ/Chromium CI açık. Sırada yerel dış kenar koşullarının kaynak aidiyeti ve dengeye uygun akı geri kazanımı, açık temas sınırı. Tasarım aktarımı kapalı.


## v0.69j-live-shell-equilibrated-flux
- [ ] Açık yayılı enine yük ve tüm dış kenar akıları ile RT0 konservatif akı adayı eklendi. Üç sentetik ağda yerel denge ve iç kenar sürekliliği doğrulandı; bağımsız NumPy projeksiyonu/Chromium CI bekliyor. Sırada gerçek modelde yük ve sınır koşulu aidiyeti, yay/MPC/nokta yüklerinin ayrı temsili, moment denge geri kazanımı. Tasarım kilitli.


## v0.69j-live-shell-affine-load-ledger
- [ ] Kaynak bazlı düğüm yüklerinin P1 uyumlu afin yoğunluk temsili ve sabit yük projeksiyonunun moment kaybı denetimi eklendi. 1/2/24/96 üçgen izole JS testleri geçti. Gerçek ağ/Chromium ve bağımsız NumPy CI açık. Sırada pozitif temasın fiziksel temsili, kolon ayak izi ve ayrı moment akısı; kesin tasarım kilitli.


## v0.69j-live-raft-contact-front
- [ ] İşaretli düğüm oturmasından doğrusal sıfır sınırı ve pozitif Winkler basınç integrali adayı eklendi. 2/8/70 üçgen izole JS analitik testleri geçti. Gerçek radye ve CI doğrulaması açık. Sırada kolon oturum geometrisi ve moment dengesi, sürekli temas çözümü ile bağımsız karşılaştırma; tasarım kilitli.


## v0.69j-live-column-footprint
- [ ] Dikdörtgen kolon oturumunun kabuk üçgenleri ile kırpılması, P1 şekil fonksiyonu integrali ve özgün MPC ağırlık/kuvvet karşılaştırması eklendi. Tam/kısmi ayak izi ve eşit bileşkeli farklı dağılım izole JS testleri geçti. Gerçek üç ağ ve CI açık. Sırada moment akısı ve yerel kolon-radye bölgesi denge denetimi; kesin tasarım kilitli.


## v0.69j-live-shell-local-balance
- [ ] Sabit fiziksel çevrede kabuk kuvvet/moment diverjansı, moment kolu türevi ve iç kenar sıçraması ayrı integrallerle denetlenir. Sürekli ve süreksiz analitik JS örneği geçti. Gerçek üç ağ/Chromium CI açık. Sırada aynı yerel bölgede kaynak yük ve temas katkılarının bağımsız integrali, moment akısı geri kazanımı; tasarım kilitli.


## v0.69j-live-local-column-source-balance
- [ ] Aynı fiziksel çevrede dört kaynak temsili (ayrık, afin, düğüm basıncı ve işaretli oturma kırpımı), ham/yama kesitleri, kolon MPC ve diğer kısıt ayrımı birlikte denetlenir. İzole analitik örnek ve negatif aidiyet testi geçti. Gerçek üç ağ/CI açık. Sırada gerçek ağ test sonuçlarını kapatmak, moment akısı ve fiziksel temas çözümü. Tasarım kilitli.


## v0.69j-live-system-regression
- [x] Özgün worker kaynakları ile genişletilmiş R1 üç ağ ve iki ters eksantrik yükleme (toplam 7 FEM çözümü) izole JS ortamında çalıştı; altı yeni denetim üç ağda bloke olmadı. Tekrarlanabilir headless test eklendi. Node komut satırı ve Chromium/NumPy CI ayrı doğrulama olarak açık. Sonraki iş sürekli temas integrali ile iç kuvvet denge artığına çözüm, moment akısı ve ağ yakınsaması; tasarım kilitli.


## v0.69j-live-consistent-contact-operator
- [x] P1 tek yönlü sürekli temas kuvveti, enerji ve tutarlı teğet matrisi; global DOF montajı ve analitik/özgün FEM denetimi geçti. Sırada ayrık yayları çift saymadan ayrı Newton çözümü, kısıtlı rijitlik ve artık/enerji yakınsaması. Mevcut çözüm ve tasarım kilitli.


## v0.69j-live-consistent-contact-newton
- [x] Özgün elastik matris ve MPC ile P1 sürekli temasın ayrı Newton çözümü; analitik tam/kısmi, kararsız kaldırma reddi, iki ters yük yönünde dört özgün FEM durumu geçti. Sırada bağımsız KKT/temas integrali doğrulaması ve sürekli çözümün kabuk/çubuk iç kuvvet geri kazanımı; kesin tasarım ve ana uygulama aktarımı kilitli.


## v0.69j-live-continuous-action-recovery
- [x] Sürekli temas çözümünün çubuk uçları, kabuk Gauss iç kuvvetleri, özgün yük ve bağımsız MPC satır projeksiyonu. R1 tam/kısmi, L1, R5, W2, W2-offset özgün motor denetimleri geçti. Sırada bağımsız sayısal KKT ve iç kuvvet karşılaştırması, ağ yakınsaması; kesin tasarım kapalı.


## v0.69j-live-independent-contact-kkt
- [x] Bağımsız yoğun KKT, pivotlu Gauss eliminasyonu ve işaretli köşe alanlarının kapalı form integraliyle R1 tam/kısmi iki yön testleri geçti. Aynı elastik operatörlerden bağımsız deplasmanlarla iç kuvvetler karşılaştırıldı. Sırada sürekli temas ağ yakınsaması ve bağımsız SciPy/Chromium CI, farklı geometrilerde KKT; kesin tasarım kapalı.


## v0.69j-live-continuous-mesh-sensitivity
- [x] Aynı fiziksel geometri ve yüklerde 200/100/60 cm üç ağlı sürekli temas denetimi, bağımsız basınç bileşkesi, sabit kolon çevresi ham/yama kesitleri. 25 m² kısmi temas ve 100 m² tam temas örneklerinde altı özgün FEM çözümü çalıştı. Kısmi temas global göstergeleri %5 tarama sınırında; yerel moment/kesme yakınsaması başarısız. Sırada yerel moment/akısı dengesi ve daha ince kontrollü ağ; RC aktarımı kilitli.


## v0.69j-live-continuous-local-freebody
- [x] Sürekli temas çözümünde gerçek basınç integrali, kaynak yüzey yükü ve özgün kolon/kısıt kuvvetleriyle sabit çevre serbest cisim denetimi; 6 FEM tekrar çalıştı. 60 cm ağda yama denge artığı ham momentten düşük, yakınsama kilidi sürer. 60 cm altı mevcut mesh sınırı nedeniyle denenmedi; sırada kontrollü yerel ağ inceltme ve dengeli moment akısı.


## v0.69j-live-local-refinement
- [x] Mevcut kolon ayak izine uyumlu yerel sıklaştırma motoru, açık beyanlı sürekli temas deneyine bağlandı. 100 cm temel ağda 0/1 kademe R1 çözümü geçti, 2 kademe işlem bütçesinde reddedildi. Sırada gereksiz ön ayrık çözümün kaldırılması ve kaynak bütçesi iyileştirme, perde bölgesi yerel inceltmesi ve dengeli moment akısı; kesin tasarım kapalı.


## v0.69j-live-local-refinement-two-level
- [x] Sürekli montajdan gereksiz ön ayrık çözüm ayrıldı; tam temasın aynı teğet çarpanı yeniden kullanıldı. R1 0/1/2 kademe 576/1616/4320 üçgen, son çift yerel bileşen taraması %2.6553; kaynak sınırları değiştirilmedi. Özgün regresyon ve bağımsız KKT tekrar geçti. Sırada farklı geometriler/kısmi temasta yerel inceltme, perdeye özel bölge ve fiziksel moment akısı; kesin tasarım kapalı.


## v0.69j-live-refinement-diverse-contact
- [x] Aynı fiziksel girdinin yerel sıklaştırma ailesi kimliği ve bileşen duyarlılığı denetimi. R1 eksantrik kısmi temas 0/1/2 kademe; L1, W2, W2-offset 0/1 kademe özgün FEM testleri geçti. Sırada perde ayak izi için ayrı kaynak geometri ve mekanik arayüz doğrulaması, farklı modellerde ikinci kademe ve yerel moment akısı; kesin tasarım kapalı.


## v0.69j-live-wall-region-refinement
- [x] Açık kaynak perde-temel bölgesi profili, kolon kesit uyumu korunarak perde çevresi yerel işaretlemesi; W2/W2-offset 0/1 kademe özgün sürekli FEM geçti. Sırada perde-temel MPC kuvvet/moment ayrıştırması, iki kademe, tam perde ayak izi uyumu ve fiziksel yerel akı; kesin tasarım kapalı.


## v0.69j-live-wall-foundation-transfer
- [x] Özgün perde-temel MPC öteleme/dönme kuvvetlerinin ayrıştırılması, rijit hareket ve etki-tepki, bağımsız kabuk taban düğüm dengesi; W2/W2-offset üç ağ, toplam altı FEM geçti. Sırada yerel kabuk kesit/akı ve fiziksel perde ayak izi uyumu; CI ve kesin tasarım kapalı.


## v0.69j-live-wall-base-section-freebody
- [x] Tam genişlikte 37/113 cm yatay perde kesitleri, ham/yama N/M/Q integrali, kaynak yüzey yükü ve özgün taban MPC tepkisiyle alt serbest cisim denetimi. W2/W2-offset üçer radye ağı, toplam altı FEM ve 24 kesit geçti (integral özdeşliği). Fiziksel artıklar sıfır değil; sırada perde kabuk ağının ayrı inceltilmesi ve denge koruyan gerilme/akı geri kazanımı. Kesin tasarım kapalı.


## v0.69j-live-wall-shell-refinement
- [x] Mevcut perde bölgesel ağ çekirdeği ayrı sürekli temas profiline bağlandı. W2/W2-offset iki taban perdesi alt %45 bölgesi 0/1/2 kademe, diğer yüzeyler sabit, altı FEM ve 24 kesit çifti. Sırada denge koruyan akı geri kazanımı ve fiziksel yakınsama; kesin tasarım kapalı.


## v0.69j-live-balanced-wall-line
- [x] Tam genişlik yatay perde çizgisinde kaynak serbest cisim hedefiyle en küçük ağırlıklı L2 düzeltmesi; ham/yama sonuçlar korunur. W2/W2-offset üçer ağ, 24 çizgi; analitik sabit/afin ve bölünme değişmezliği testleri geçti. Sırada iki boyutlu hücre ve ortak kenar akısı, bağımsız yerel denge; kesin tasarım kapalı.


## v0.69j-live-conservative-shell-edge-network
- [x] Özgün afin yük defteri ile ortak başlangıçta altı bileşenli hücre kenar bileşkeleri, eşit-zıt iç kenar ve sabit dış sıfır akı modeli. W2/W2-offset 3 ağ, 12 perde ağı; analitik iki hücre testi geçti. Sırada fiziksel sınır çekmelerinin yük defterinden ayrıştırılması ve simetrik gerilme/çift alanı rekonstrüksiyonu; kesin tasarım kapalı.


## v0.69j-live-shell-boundary-load-split
- [x] Sınır düğüm kuvvetleri P1 çizgi yüklerine, iç düğüm kuvvetleri mevcut afin alan defterine ayrıldı. Özgün sanal iş ve bileşke korunur; dış kenar girdisi açık, eski sıfır akı karşılaştırması saklanır. W2/W2-offset üçer ağ, 12 perde ağı, analitik sınır testi geçti. Sırada fiziksel sınır bileşen ayrımı ve simetrik tensör/çift alanı rekonstrüksiyonu; kesin tasarım kapalı.


## v0.69j-live-affine-shell-tensor-compatibility
- [x] Afin simetrik N/M tensörleri ve Q vektörünün kenar bileşkesi uyumluluğu; rank-duyarlı QR, ham alanın null uzay bileşeni korunur. W2/W2-offset üçer ağ, 3392 hücre, analitik afin ve uyumsuz hedef testi geçti. Diferansiyel denge artıkları sıfır değil. Sırada kenar ağına tensör uyumluluk koşulunu ve yerel diferansiyel dengeyi birlikte ekleme; kesin tasarım kapalı.


## v0.69j-live-polynomial-shell-pde-edge-fit
- [x] P2 simetrik membran ve kesme, P3 simetrik eğilme momenti alanı; 21 diferansiyel denge denklemi önce sağlanır, kenar bileşkeleri PDE null uzayında 12 bağımsız yönle çözülür. W2/W2-offset üçer ağ/3392 hücrede tüm bileşkeler ve temsil edilebilir PDE denklemleri toleransta. Analitik polinom, uyumsuz kenar ve drilling yükü testi geçti. Sırada ortak kenarda noktasal çekme sürekliliği ve fiziksel sınır/constitutive uyumu; kesin tasarım kapalı.


## v0.69j-live-polynomial-trace-reduction
- [x] PDE ve entegre kenar denklemlerinin ortak null uzayında iç kenar çekme sıçraması azaltımı; dört noktalı tam L2 integrali, sekiz sınırlı adım. W2/W2-offset üçer ağ, 3392 hücre ve 4928 iç kenar, analitik sabit alan ve tek hücre testi geçti. Sırada dış sınır çekmelerini de koruyan ortak kenar kısıtlı çözüm, noktasal süreklilik ve fiziksel malzeme doğrulaması; kesin tasarım kapalı.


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


## Ürün önizlemesi 4 — Chromium kabulü doğrulandı (18.12.2026)
8a4c0105 kaynaklarında GitHub Actions 50186617053 / job 154772910125 başarılı: R1 ve W2-offset Node form-motor testleri, HTML build, R1 390×844 Chromium tekil/çoklu Worker, JSON indirme, durum/eleman inceleme, Q-only reddi, kapsamlı geçersizleştirme, eşzamanlı Worker sonlandırma ve temiz yeniden açma geçti. Aynı commit 31/31 CI başarılı; abe9d9d5 belge commitinde 30/30 diğer CI başarılı, ürün workflow'u tetiklenmedi. HTML SHA256 7b3dba87a1938f8352e06757372b3e83958c9e0ce9a1d745ee149b88bc5698af. Kanıt: https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50186617053 . Statik önizleme kabulü kapandı; sonraki ürün kapısı aktif model dinamik/deprem entegrasyonu. Fiziksel iOS, bağımsız fiziksel ve normatif doğrulama açık; kesin tasarım kilitli.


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
