# Düşey deprem alt sistemi için teknik dayanak ve sınırlar

- ideCAD [Düşey Deprem Etkisi](https://help.idecad.com.tr/ideCAD/duesey-deprem-etkisi) sayfasındaki TBDY 2018 §4.4.3.1 aktarımına göre DTS 1, 1a, 2 ve 2a için yatay izdüşümde en az 20 m kiriş açıklığı, en az 5 m konsol açıklığı, kirişe oturan kolon veya düşeye göre eğimli kolon incelenir. İlgili elemanlar için §2.3.5 ve §4.8.2 kapsamında R/I = 1 ve D = 1 alınır. §4.4.3.2 kapsamına geçmeden önce gerçek mesnetler ve açıklıklar doğrulanmalıdır. Aday bulunmaması tek başına yeterli kanıt sağlamaz.
- ideCAD [Yerel Düşey Titreşim Modları ile Gerçekçi Düşey Deprem Hesabı](https://help.idecad.com.tr/ideCAD/yerel-duesey-titresim-modlari-ile-gercekci-duesey-) açıklamasına göre yatay mod sayısı yeterli olsa bile elemanın düşey hareketini temsil eden modun kapsandığı denetlenmelidir. Eksikse mod sayısı artırılır.
- ideCAD [Düşey Elastik Tasarım Spektrumu](https://help.idecad.com.tr/ideCAD/duesey-elastik-tasarim-spektrumu) ZF zemininde sahaya özel analiz gereğini ayrıca belirtir.

## MiniCad uygulama sınırı

Komşu fiziksel elemanlarla alt ağ seçimi MiniCad'in tanı amaçlı modelleme tercihidir. Bu kaynaklar tek komşuluk katmanının yeterliliğini veya kesit sınırlarının ankastre kabulünü desteklemez. Dış sistemin dinamik etkisi, kütle paylaşımı ve yerel mod yakınsaması ayrıca doğrulanmalıdır. Birden fazla adayın ortak düğüm kütleleri toplanarak bina kütlesi elde edilemez.

Bu inceleme ideCAD yardım metinlerini kapsar. Güncel resmî mevzuat kontrolü, ideCAD ile aynı modelde sayısal karşılaştırma ve mühendislik tasarımına uygunluk onayı açıktır.
