# v0.69j-vertical-adaptive
Aday çubuk uçlarında doğrudan harmonik tepkiye göre otomatik Ritz boyutu seçimi ve ayrı çevrimdışı Rayleigh sönüm deneyi eklendi. Tasarım kilitli.

Altı sentetik modelin her birinde test amaçlı bir kiriş seçildi. 18 ayrı model-frekans durumunun 12'si desteklendi. L1 ve üç W2 modelinde 2 Hz, R5'te 1 ve 2 Hz pozitif tanımlılık denetiminde durdu. SciPy bu altı durumu doğruladı. İlk test engelleme sonrasında da üç adım beklediğinden başarısız oldu. Engellenen ilk adım ve boş seçim zorunlu kılınarak test tekrarlandı. Yalnız R1 için 16 vektör seçildi. Long panelindeki iki doğal adayda 2 Hz engellendi.

Dört harmonik/statik, bir kısıtlı analitik örnek, sekiz ret kontrolü, durdurma senaryoları, altı global regresyon ve dört mobil Chromium panel testi geçti. 48 çevrimdışı sönümlü karşılaştırmada en büyük normalize uç farkı 4,31e-11. Uygulamaya sönümlü çözüm aktarılmadı. Saha spektrumu, ideCAD eş model, fiziksel cihaz, gerçek proje ve normatif yeterlilik açık.
