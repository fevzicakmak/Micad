# v0.69j-vertical-impedance
Düşey tanı paneline 0 ve 0,5 Hz için otomatik yoğunlaştırılmış tepki deneyi eklendi. Kaynak ve yöntem v69j-vertical-impedance/README.md içinde. İlk dört aday işlenir. Dış blok pozitif tanımlı olmadığında ilgili deneme engellenir. Tasarım izinleri kapalıdır.

Altı sentetik referansın her birinde bir kiriş test için aday seçildi. 12 SciPy dış blok karşılaştırması ve 12 tam sistem geri çözümü geçti. 27 kapalı form, 18 geçersiz veya desteklenmeyen durum kontrolü geçti. Altı global modal regresyon, 11 aktarım ve 6 sınıflama kontrolü geçti. Mobil Chromium paneli R1, L1, R5 ve Long ile sınandı. Long iki doğal adayda ayrı ayrı 937 dış koordinat içerdi. Yerel dosya URL erişimi ortamda engellendiğinden analitik tarayıcı testi HTML içeriği yüklenerek yapıldı.

Dış sisteme özgü empedans ayrımı, kesilen bağlardaki yükler, yerel mod yeterliliği, tam normatif doğrulama ve fiziksel cihaz testleri açık. Bu aşama üretim tasarımına aktarılamaz. GitHub özel deposuna hâlâ erişilemiyor. Uzak CI çalıştırılmadı.
