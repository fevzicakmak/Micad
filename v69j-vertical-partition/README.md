# Fiziksel katkıların ayrıştırılması
Aktif proje düşey tanı panelindeki partition kaydı ilk dört aday için ayrı hesaplanır. skipped diğer adayları gösterir. CHECKED montaj toplamlarının geçtiğini, BLOCKED denetimin engellendiğini bildirir. Boş systems dizisi kapsam onayı vermez.

Her fiziksel üyenin bütün çubuk ve kabuk parçaları aynı tarafa alınır. Parça öz ağırlığı ve yayılı G/Q yükleri mevcut ağda yeniden entegre edilir. GkN ve QkN aşağı yönde pozitif toplamdır. Düğümde parçaya ait düşey yükün (G + ψQ) / g karşılığı üç ötelemeye atanır. massT tek doğrultu toplamıdır. Her aday ayrı değerlendirilir. Örtüşen adayların sonuçları toplanmaz.

MPC dönüşümü öncesi iki tarafta K, G, Q ve köşegen kütle ayrı kurulur. Yatay yaylar ve G+Q basınç temas yayları kaynak elemanlarına atanır. Açık düşey temasın katkısı sıfırdır. Her katsayı için fark mutlak değerinin max(1, |toplam|, |referans|) değerine oranı 1e-7 altında olmalıdır. K için bağımsız eleman formülasyonu doğrulaması yapılmadı. Global ve yerel montaj aynı eleman çekirdeğini kullanır.

Test sırası .github/workflows/vertical-partition.yml içinde. test.py bölünmemiş geometriden yük ve kütleleri bağımsız hesaplar. safety.py yedi bozuk giriş dener. Deneysel empedans hâlâ global operatörü kullanır. Bu ayrım mesnet empedansını veya tasarım uygunluğunu kanıtlamaz.
