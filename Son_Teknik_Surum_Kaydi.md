# v0.69j-vertical-integration — 15.12.2026
- Aktif proje 3B analitik ağına düşey global modal tanı yolu eklendi; açık malzeme, G/Q kütle, temel yayları, etkin rijitlik sınıfları, DTS ve SDS/SD1 zorunlu. G+Q temas durumu sabit; hiçbir otomatik sentetik tamir aktif projede uygulanmaz.
- Fiziksel eleman → ana analitik parça → bölünmüş ağ parçası → I/J veya Gauss istasyonu, DOF, bileşen ve birim kimliği eşleştirmesi. Sınıf bazında kütle defteri ve toplam kütle kontrolü. Model/girdi özeti ve değişiklikte JSON aktarım kilidi.
- 11 aktarım/sınır testi + 6 geometrik sınıflama testi; altı referans çözümde önceki periyot/kütle oranı ile karşılaştırma; 3 sentetik aktif proje (R1/L1/R5) mobil Chromium panelinde hesap ve girdi değişimi testi.
- Geometrik 20 m, 5 m, aktarma/eğik kolon adayları gerçek bağlantı doğrulaması değildir. Global Z çözümü zorunlu yerel modal çözüm yerine geçmez. Yerel 2B prototipten otomatik gerçek 3B alt ağ çıkarımı henüz yok; eşzamanlı yük birleşimleri, kapasite tasarımı, RC aktarımı kilitli.
- G/Q kütle dışlama, karmaşık gerçek mesnetler, tüm eski regresyonlar, gerçek kullanıcı projesi, fiziksel iPhone ve GitHub aktarımı yapılmadı. Kaynak ZIP teslimi; Git commit yok.
- Sonraki: otomatik alt ağ ve sınır empedansı / 3B yerel mod katılımı, ardından izlenebilir yük birleşimleri.
