# v0.69j-vertical-coupled — 15.12.2026
- Düzlem X-Z bağlı modal prototip: aktarma/eğik kolon, mesnet yayları, eksenel ve eğilme davranışı, tutarlı ve düğüm kütleleri, CQC ve modal denge. Gerçek projeye otomatik bağlantı yok.
- 28 birim/sınır testi, 13 sayısal senaryo, 141 istasyon/564 bileşen, bağımsız SciPy/NumPy ve sayısal Gauss montajı. Önceki yerel kiriş regresyonu 24 birim/12 senaryo/2160 bileşen ile yeni HTML'de geçti.
- Aktarma örneği ilk periyot 0.237680 s; eğik örnek 0.328841 s; yaylı örnek 0.243705 s. Ağ inceltmesi (her üye 1→2→4 parça; 6→16→24 mod) ile fiziksel kütle oranı %88.18→%93.82→%96.30; T1 0.237680→0.238066→0.238093 s. Bu örnek normatif yeterlilik değildir.
- Fiziksel açıklık ve ağ parçası ayrı; kolon alt düğümünde komşu kiriş topoloji adayı. Tek bileşen yük birleşimi tanısı, tasarım aktarımı ve eşzamanlı N/V/M kilitli.
- Canlı mobil boyutlu Chromium paneli geçti. Fiziksel iPhone ve tüm eski regresyonlar yok. Git nesne veritabanı ve GitHub aktarımı doğrulanmadı; kaynak ZIP güncellemesi.
- Sonraki: gerçek 3B analitik modelden bağlı alt ağ, gerçek mesnet/rotasyon/bağlantı ve kütle defteri, yerel yeterlilik, izlenebilir tek bileşen birleşim kayıtları; ardından kapasite tasarımı.
