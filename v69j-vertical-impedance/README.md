# 3B sistemin dinamik yoğunlaştırma deneyi
Aktif proje düşey modal tanı panelinde hesap sonrası JSON indir. impedance.systems alanı ilk dört aday için otomatik hesaplanır. skipped diğer adayları açıkça listeler. Her frekansta CONDENSED dış çözümü, BLOCKED çözüm engelini, NO_EXTERIOR dış serbestlik kalmadığını bildirir. Hiç aday bulunmaması yeterlilik onayı vermez.

## Hesap
Mevcut global modelin G+Q temas durumuyla, MPC sonrası D = K − (2πf)²M kullanılır. K ve M birer kez alınır. Seçilen özgün düğüm serbestliklerinin T dönüşümünde sıfırdan farklı katsayısı olan tüm indirgenmiş sütunlar R içinde tutulur. E kalan sütunlardır. retained dizisi sıfır tabanlıdır. Bu bölümleme fiziksel bir mesnet çizgisiyle birebir örtüşmeyebilir.

Deneme vektörü u, seçilen global Z satırlarının T içindeki toplamıdır. Karışık öteleme ve dönme koordinatlarında salt sayısal bir testtir. Fiziksel yük, deprem talebi veya birim düşey ötelenme olarak yorumlanamaz. Dış kuvvet sıfırdır. Ölçekli seyrek LDL çözümü yalnız pozitif tanımlı dış blok içindir.

- xE = −DEE⁻¹ DER u
- correction = DRE xE
- reaction = DRR u + correction

reaction tüm yoğunlaştırılmış modelin bu vektöre tepkisidir. correction tek başına dış mesnet empedansı değildir. Yerel elemanların katkısı ayrıca eklenmez. Veriler sönümsüzdür. İki frekans, tek vektör ve dört aday sınırı geliştirme seçimidir. Normatif eşik veya modal yeterlilik ölçüsü değildir.

## Tekrar
Python 3.11, NumPy, SciPy, Playwright ve Chromium kullanılır. Komut sırası .github/workflows/vertical-impedance.yml içindedir. full.log sütunları model, Hz, tutulan ve dış koordinat sayıları, bağıl tepki farkı, normalize dış denge kalıntısı ve tam model geri çözümündeki bağıl yer değiştirme farkıdır. SciPy aynı global K, M, T verileriyle bağımsız çözer. Eleman matrislerinin veya yönetmelik kapsamının doğruluğunu sınamaz.
