# Parametrik düşey spektrum denetimi

Çevrimdışı spectra.assess fonksiyonu reuse.assess girdilerine sds ve sd1 adlı iki anahtar sözcük parametresi ekler. Varsayılan değerler 1 ve 0,4’tür. SDS ile SD1, uygulamanın düşey spektrumunu belirleyen yatay tasarım spektral ivme katsayılarıdır. g yerçekimi ivmesidir. Tarayıcıdaki kesim genlikleri aynı spektrum, proje, birim ve istasyon sırasından gelmelidir. Haricî dizilerin kaynağı yalnız sayısal değerlerinden anlaşılamaz.

Örnek kullanım

```python
from spectra import assess
result = assess(K,M,V,guard,B,f,9.80665,browser,sds=1.5,sd1=.15)
```

## Kapsam

Aktif review uygulamasının vertical69j.parameters ve vertical69j.ordinate kuralları izlenir. SDS, SD1 ve g sonlu ve pozitif olmalıdır. SD1/SDS oranı en fazla 6 alınır. TAD = SD1/(15 SDS), TBD = SD1/(3 SDS), TLD = 3 saniye ve sönüm %5’tir. Tepe ivmesi 0,8 SDS g olur. Sayısal temsil aralığını aşan girdiler reddedilir. Üç saniyeyi aşan periyotlarda ekstrapolasyon yapılmaz. Tam sınırda özdeğer sayımı kararsızsa çözüm durur.

Köşe periyotları ve tepe ivmesi Ritz yanıtında, hata payında, frekans zarfında ve kaydırılmış sistemlerde ortak kullanılır. Çıktının spectrum alanı kullanılan parametreleri kaydeder. Matematiksel varsayımlar response, inertia ve bands belgelerinde açıklanmıştır. Bu çalışma farklı yönetmelik veya sönüm seçeneklerini kapsamaz. Bağımsız standart ve ideCAD eş model teyidi beklemektedir.

## Testler

Python 3.11, NumPy, SciPy, Node.js, Playwright ve Chromium gerekir. Bu dizinde aşağıdaki komutlar çalıştırılır.

```sh
export OPENBLAS_NUM_THREADS=1
python -B invalid.py
python -B corners.py
python -B parity.py
python -B synthetic.py
python -B compare.py
```

corners.py mevcut uygulamadaki JavaScript fonksiyonlarını çalıştırır. Köşeler, komşu kayan nokta değerleri ve aralık içleri sınanır. parity.py varsayılan değerlerin önceki yoğun çözümle eşdeğerliğini denetler. synthetic.py bilinen özuzaylar ve farklı yüklerle çalışır. compare.py 0, 1 veya 2 argümanıyla tek spektrum seçilebilir. Argümansız çalıştırmada altı model üç spektrumla yeniden çözülür. case dosyalarında son sütun tarayıcı genliği 1e-8 üzerinde olan ve toplam hata sınırı bu genliğin %1’ini geçmeyen satır sayısıdır. Bu oran araştırma ölçütüdür. Tasarım kilitlerini değiştirmez.
