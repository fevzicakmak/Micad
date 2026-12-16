# Kaydırılmış sistemlerin seyrek çözümü

Bu çevrimdışı modül önceki bands sürümünün üç kaydırılmış sistemini SciPy SuperLU ile çözer. Python 3.11, NumPy ve SciPy ile python invalid.py, python synthetic.py ve python memory.py çalıştırılır. python compare.py ayrıca Chromium ve Playwright gerektirir. Proje karşılaştırması her iki yöntemi aynı girdilerle çalıştırır. Eksik mod sınırları için bağıl 1e-7 ve mutlak 1e-9 tolerans uygular. Tam spektrum kontrolleri ayrıca korunur.

A = K + αM, α > 0 ve r = b − Ax olsun. A ≥ K > 0 olduğundan ters enerji hatası

    |bᵀA⁻¹b − bᵀx| ≤ ‖L⁻¹b‖ ‖L⁻¹r‖, K = LLᵀ

ile sınırlanır. Frekans ağırlığındaki katsayının mutlak değeriyle çarpılan bu pay norm karesine eklenir. Girdiler ve spektrum varsayımları bands sürümüyle aynıdır. Sayısal yuvarlama için doğrulanmış aralık aritmetiği yoktur.

memory.log satırları sırasıyla serbestlik sayısı, geçiş periyodu, yoğun Cholesky dizisinin bayt sayısı, seyrek L ve U dizileri ile indis ve permütasyonların bayt sayısı ve azalma yüzdesini gösterir. Testler üç düzenli ağ, üç kaydırma ve 32 sağ taraf içerir. SuperLU çalışma belleği, faktörlerin iç kopyaları, girdiler, diğer yoğun hesaplar ve süreç tepe belleği bu ölçüme dahil değildir. Yoğun K ve M girdileri ile temel modal denetimler halen bellektedir. Seyrek çözümün fiziksel iOS performansı ölçülmedi.
