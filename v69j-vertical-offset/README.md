# Ek dışmerkezlikli fiziksel istasyonlar

Bu çevrimdışı araç aynı kaynak modelde X+, X−, Y+, Y− ve merkezî Z sonuçlarını eşleştirir. İşaretler yatay kütle kaymasının yönünü gösterir. X yüklemesinde katın döşeme düğümlerinin Y açıklığının, Y yüklemesinde X açıklığının %5’i kullanılır. Her kattaki açıklıklar, merkez kayması ve dönme serbestliğinin kütle dönüşümüne katkısı yeniden hesaplanır. Dönüşümde X için −dy, Y için +dx katsayısı denetlenir.

Yatay durumlar rijit kaydırılmış kütle modeli, düşey durum merkezî yarı rijit model kullanır. Yalnız eleman operatörleri, yerel eksenler, fiziksel parça, istasyon, bileşen ve birimler ortak olmalıdır. Her durumun ilk on modu ve periyotları ayrı saklanır. Bir durumdaki mod numarası başka bir durumun modu ile eşlenmez. CQC genliklerinden eşzamanlı yük işaretleri türetilmez. Ölçeklenmiş sonuçlar, A1 büyütmesi ve kesin tasarım kapsam dışındadır.

## Çalıştırma

Python 3.11, NumPy, Playwright ve Chromium gerekir. Normal Python kipinde çalıştırın. Optimizasyon kipi test doğrulamalarını devre dışı bırakır.

```sh
data=$(mktemp -d)
python -B static_check.py
python -B static_reject.py
python -B collect.py "$data"
python -B reject.py "$data"
python -B verify.py "$data"
hash=$(python -c 'import json,sys; print(json.load(open(sys.argv[1]))["R1"])' "$data/manifest.json")
python -B export.py "$data/R1.json" R1 "$hash" "$data/R1-offset.json.gz"
```

Üretim anındaki manifest ayrı güvenilir kaynaktan saklanmalıdır. Paket ve özet birlikte değiştirilirse SHA-256 kimlik güvencesi vermez. verify.py kaynak özetlerini, sıra değişikliklerini ve her durumdaki CQC hesabını ayrıca kontrol eder. export.py eşleşmiş tanı verisi üretir.

## Statik denetim

static_check.py özgün v68t geometrisi ve v68tc yüklerinden öz ağırlık, çizgisel ve yüzey yüklerini hesaplar. Her fiziksel elemanda G ve Q için global kuvvet ve orijine göre moment bileşkelerini düğüm yükleriyle karşılaştırır. static.log dizileri Fx, Fy, Fz (kN) ile Mx, My, Mz (kNm) sırasındadır. G+Q yük vektörü ile kaydedilmiş mesnet ve kısıt tepkilerinin dengesi denetlenir. Bu veri setinde ayrı G ve Q deplasman çözümü yoktur. Tek yönlü temas nedeniyle G+Q iç kuvvetleri oranlanarak ayrıştırılmaz.
