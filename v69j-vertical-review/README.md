# Eleman bazında düşey mod incelemesi

Bu klasörde python build.py ile önceki tail, worker ve budget kaynaklarından uygulamayı üretin. Node ile node safety.cjs çalıştırın. Python bağımlılıkları numpy, scipy ve playwright. Tarayıcı kurulumu ve test sırası .github/workflows/vertical-review.yml içinde.

test.py aynı analitik girdilerle SciPy ve NumPy karşılaştırmasını yürütür. comparison.log son ölçümleri içerir. verify_panel.py dört live.py çıktısını okur. worker_test.py iptali ve eşzamanlı hesapla eşitliği sınar.

review.members dizisinde NOT_FRAME kapsam dışı, NO_EXPANSION ek çözüm yok, SHORT_HISTORY üçten az geçiş anlamına gelir. CHANGE_ABOVE_1PCT en az bir geçerli oranın %1’i aştığını gösterir. Aşım yoksa en az bir tepe kendi biriminde 1e-8 veya altındayken SMALL_REFERENCE, diğer durumlarda LOW_OBSERVED_CHANGE gösterilir. Küçük paydalarda oran null kalır. Hiçbir durum yeterlilik onayı vermez.
