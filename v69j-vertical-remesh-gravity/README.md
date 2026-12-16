# v0.69j-vertical-remesh-gravity — doğrulama adayı

Aktif uygulama değişmedi. G, Q ve G+Q için v69c bölünmüş ağın rijitlik, kısıt ve yük vektörlerini mevcut review motorundan alır. Her yükü ayrı basınç-yay temasıyla çözer; bağımsız çekirdek-uzayı aktif küme çözümü ile deplasman ve temas işaretlerini karşılaştırır. Özgün ağ sonuçları ayrı saklanır; bağlantı koşulları değiştiği için iki ağın sonuçlarının eşit olması beklenmez.

Çubuk parça kimlikleri response69i.prepare ile aynı kaynaktan alınır. Ana eleman, fiziksel aralık, uç düğümü, eksen, kesit, boşluk ve örtüşme denetlenir. G ve Q bileşkeleri ve yeniden kurulan düğüm yükleri doğrulanır. Ara düğümün iki tarafındaki imzalı kuvvetler ayrı saklanır; farkı MPC tepkisiyle karşılaştırılır. Ara istasyonda süreklilik varsayılmaz. Kabuk iç kuvvetleri, kesin yük birleşimleri, normatif yeterlilik ve RC aktarımı kapsam dışı ve kilitlidir.

Çalıştırma: Python 3.11, numpy, scipy, playwright ve Chromium. `python -B test.py`, `python -B verify.py results.json`. Çıktı dosyası varsa üzerine yazılmaz. GitHub Actions sonucu görülmeden tamamlanmış doğrulama sayılmaz. İlk altı modelin sonuçları henüz teyit edilmedi. Fiziksel iOS, bağımsız eş model ve yönetmelik teyidi açık.
