# v0.69j-vertical-substructure
Aktif projenin düşey tanı panelinde her LOCAL_CANDIDATE için tam fiziksel üyelerden bir komşuluk halkası çıkarılır. Ortak düğüm ve doğrudan çok noktalı kısıt (MPC) ilişkileri kullanılır. Koordinat çakışması bağlantı oluşturmaz. JSON içindeki substructure alanında parçalar, düğümler, iç bağlar, kesilen bağlar, yatay yaylar ve G+Q temas kayıtları bulunur. unionMassT ortak düğümleri bir kez sayar. Alt ağ kütlesi, seçilen düğümlere atanmış global kütledir. Dış eleman katkılarını ayıran bağımsız yerel modal kütle değildir.

## Yerel testler
- Altı sentetik referansta doğal aday yok. 183 üyenin her birini test amacıyla aday seçerek Python ile üyelik, G+nQ kütlesi, yay ve 10.694 MPC kesişimi karşılaştırıldı. Bunlar 183 yönetmelik adayı anlamına gelmez.
- Mobil Chromium R1, L1, R5 ve 20 m açıklıklı Long. Long iki adayı kendiliğinden seçti. On global modda referans oranı 0,25414. Proje değişmedi, girdi değişince indirme devre dışı kaldı.
- Altı global çözümün periyot ve kütle regresyonu, 11 aktarım testi, 6 sınıflama kontrolü, 11 geçersiz alt ağ girdisi ve örtüşme/kilit testleri geçti.
- boundary.py bağımsız deneyinde sönümsüz lineer dış sistem için dinamik rijitlik ve yük yoğunlaştırması, 27 iki serbestlik dereceli tam çözüm ve üç rezonans reddi geçti. Uygulamaya bağlanmadı.

## Açık
Tek halka yeterliliği, gerçek mesnet ve aktarma sınıflaması, kesilen MPC dönüşümü, dış sistem empedansı, yerel modal yakınsama ve uygunluk açık. Tasarım ve kombinasyon aktarımı kilitli. Gerçek kullanıcı projesi, fiziksel iOS, bütün tarihî regresyonlar, ideCAD eş model, standartların tam yürürlük kontrolü ve uzak CI yapılmadı.
