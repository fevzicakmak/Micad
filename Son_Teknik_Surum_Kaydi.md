## MiniCad 8 · v0.69j-vertical-gravity

G, Q ve G+Q için tek yönlü düşey yaylarla ayrı statik çözümler eklendi. Altı modelde 18 çözüm ikinci sayısal yöntemle karşılaştırıldı. Her durumda 144 çubuğun toplam 288 özgün uç kesiti için işaretli kuvvet ve momentler denetlendi.

Arşivdeki 30 statik durumda temas durumları aynı çıktı. R5’in dört yatay yük denemesinde 33’er yay açıldı. En büyük mutlak serbestlik farkı 2,91×10⁻¹⁰, kısıt tepki bileşeni farkı 3,88×10⁻⁵ altında kaldı. Değerler ilgili serbestlik ve kuvvet birimlerindedir. İki düğümlü temas ve ankastre kiriş denemeleri geçti.

Özgün ağ ile bölünmüş modal ağın istasyon aktarımı henüz doğrulanmadı. Kabuk iç kuvvetleri, bağımsız eş model, fiziksel iOS ve standart teyidi açık. Bu çevrimdışı aşamada aktif uygulama review sürümünde kaldı. Birleşim ve kesin tasarım aktarımı kapalı.

## v0.69j-vertical-remesh-gravity — doğrulandı
GitHub Actions 49800351686 başarılı (f2e25dab). Altı model, 18 yük durumu; yük durumu başına 288 çubuk parçası ve 144 ara istasyon. En büyük serbestlik farkı 2,009e-11; ara düğüm denge mutlak farkı 1,456e-11 altında (ilgili karma birimler). Tüm 18 durumda düşey yaylar basınçta. Bu sonuçlar çevrimdışı tanıdır.

## v0.69j-vertical-shell-gravity — doğrulama adayı
- [ ] G/Q/G+Q işaretli CST/DKMT kabuk bileşkeleri, sanal iş ve ağ kuvvet montajı; otomatik test eklendi, henüz sonuç teyit edilmedi.
- [ ] Ortak eksen, perde kesit toplamı, ağ yakınsaması, bağımsız DKMT ve eş model, mevzuat ve iOS açık. Kesin tasarım ve birleşim aktarımı kapalı; aktif review değişmedi.

## v0.69j-vertical-shell-gravity — enerji regresyon düzeltmesi adayı
49801108217 başarısız: R1 rijit hareket yamasında Shell energy. Sıfıra yakın xᵀKx ile deformasyon işi karşılaştırmasında iptal etkisi olası; kesin neden yeni testle sınanacak. Pozitif şekil değiştirme işi ayrı hesaplanıyor; matris işine terimlerin mutlak toplamı ve makine hassasiyetiyle ölçeklenen sayısal pay uygulanıyor. Rijit hareket bileşen toleransı ve global denge değişmedi. Yapay iptal ve kasıtlı hatalı enerji negatif testleri eklendi. Yeni regresyon sonucu görülmeden tamamlandı sayma; aktif uygulama ve tasarım kilitleri değişmedi.
