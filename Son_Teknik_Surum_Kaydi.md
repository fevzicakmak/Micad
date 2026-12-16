## MiniCad 8 · v0.69j-vertical-spectra

Çevrimdışı düşey yanıt ve hata sınırları artık değişken SDS ve SD1 değerleriyle hesaplanıyor. Uygulamanın mevcut giriş kuralları ve varsayılan spektrum korundu.

Altı model, üç spektrum ve iki modal kesimde 20.736 bileşen karşılaştırması sayısal tolerans içinde geçti. Ayrıca 648 sentetik senaryo, 162 geriye dönük eşdeğerlik denemesi ve JavaScript motoruyla 1.848 spektrum değeri kontrol edildi.

| SDS | SD1 | Son kesimde %1 araştırma eşiğini karşılayan bileşen |
|---:|---:|---:|
| 1,0 | 0,4 | 168 / 3.456 |
| 1,5 | 0,15 | 120 / 3.456 |
| 0,5 | 1,2 | 154 / 3.456 |

Eşiğin gösterilememesi gerçek hatanın %1’i aştığı anlamına gelmez. Kapsam %5 sönüm ve 3 saniyeye kadar düşey spektrumla sınırlıdır. Fiziksel iOS, bağımsız eş model ve mevzuat teyidi açık. Aktif uygulama review sürümünde kaldı. Kesin tasarım ve birleşim aktarımı kapalı.
