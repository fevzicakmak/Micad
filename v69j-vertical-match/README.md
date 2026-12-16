# Merkezî X, Y ve Z istasyon eşleştirmesi

Bu çevrimdışı araç review uygulamasındaki response69i.run ve verticalResponse69j hesaplarını aynı hazırlanmış analitik model üzerinde çalıştırır. Yalnız SEMI_CENTER, sıfır ek dışmerkezlik, ölçeklenmemiş ilk 10 mod, %5 sönüm ve ortak modal baz kapsam içindedir. Yatay azaltılmış spektrum ile düşey elastik spektrumun kendilerine ait kuralları ayrı ayrı kontrol edilir. Örneklerde X için A11, Y için A15 ve BKS3 kullanılır. Bunlar proje için sistem uygunluğu kararı değildir.

## Çalıştırma

Python 3.11, NumPy, Playwright ve Chromium ile bu dizinde çalıştırılır.

```sh
data=$(mktemp -d)
python -B collect.py "$data"
python -B reject.py "$data"
python -B verify.py "$data"
hash=$(python -c 'import json,sys; print(json.load(open(sys.argv[1]))["R1"])' "$data/manifest.json")
python -B export.py "$data/R1.json" R1 "$hash" "$data/R1-matched.json.gz"
```

collect.py kaynak proje ve yük verisinin SHA-256 özetini pakete ekler. Kimliği hesaplanmış çıktıların özetleri manifest.json içinde tutulur. Haricî paketlerde beklenen özet güvenilir üretim anından ayrı saklanmalıdır. Paket ve manifest birlikte değiştirilirse SHA-256 kaynağı doğrulayamaz. Sayısal kontroller için Python optimizasyon kipini kullanmayın.

## Eşleştirme

Rijitlik, dönüşüm, kütle, eksenler, operatörler, mod şekilleri ve periyotlar üç yönde karşılaştırılır. Anahtar analitik parça, üst eleman, fiziksel eleman, sınıf, tür ve konumu içerir. Çubuklarda I/J uçları, kabuklarda 1–3 Gauss noktaları kullanılır. Sıra değişikliği kabul edilir. Eksik veya yinelenen konum, değişen birim, yön, model, spektrum ya da kayıt reddedilir. verify.py her iki istasyon türünde işaretli modal vektörlerin korunmasını ve NumPy ile yeniden hesaplanan CQC genliklerini denetler. Bu karşılaştırma aynı motorun modal kuvvetlerini girdi alır.

signedModal her moda ait işaretli katkıları, cqc ise birleşik genlikleri içerir. Bunlar eşzamanlı işaretli yük durumları sağlamaz. Eşleştirme sonucunda combinationRows daima boştur. Dışmerkezlik durumları, farklı modal bazlar, statik yük işaretleri ve yerel düşey yeterlilik açıktır. Arayüz ve üretim kilitleri korunur.
