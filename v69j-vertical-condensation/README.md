# Dış sistem katkıları ve yerel Z izdüşümü
Aktif proje düşey tanı panelindeki condensation alanı ilk dört adayın özetini verir. skipped işlenmeyen adayları gösterir. JSON içinde sıfır tabanlı retained indisleri, deneme vektörü ve tarafların ayrı tepkileri bulunur. NO_CANDIDATE ve BLOCKED yeterlilik anlamına gelmez.

İki fiziksel tarafın K, M, G ve Q verileri aynı T ile indirgenir. Yerel katkının tamamı tutulan R koordinatlarındadır. E diğer koordinatlardır. D = K − (2πf)² M için yalnız dış tarafta D_RR u − D_RE D_EE⁻¹ D_ER u ve P_R − D_RE D_EE⁻¹ P_E hesaplanır. P, G veya Q vektörüdür. Yerel tepki ve yük birer kez eklenir. Tek deneme vektörü tüm empedans matrisini temsil etmez. 0 ve 0,5 Hz sayısal denemedir. G+Q temas durumu sabittir. Sönüm, temas değişimi ve pozitif tanımlı olmayan dış blok çözümü kapsam dışıdır.

Yerel Z uyarısı b = Tᵀ M_yerel rZ için global modlara izdüşen kütle, katılım katsayılarının kareleri toplamıdır. Kısıtlı referans bᵀ (Tᵀ M T)⁺ b uyumlu sistemde önkoşullu eşlenik gradyanla tahmin edilir. Yapay dönme kütlesi yoktur. Sayısal işlem sınırı veya çözüm hatasında oran verilmez. Fiziksel kütleye oran ve kısıtlı referansa oran ayrı tutulur.

comparison.log model, frekans, tepki, yük, yer değiştirme ve denge için son dört bağıl hatayı içerir. mass.log model, aday, kısıtlı ton ve SciPy LSMR ile normalize farkı verir. SciPy tam sistemi aynı çekirdek matrislerinden kurar. Eleman formülasyonunun bağımsız doğrulaması açık. Test komutları .github/workflows/vertical-condensation.yml içindedir.
