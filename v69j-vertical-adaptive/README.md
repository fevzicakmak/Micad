# Aday çubuklarda harmonik yakınsama
Aktif proje düşey tanı panelinde condensation.systems[].adaptive alanına bakın. Tam JSON içinde her adımın frekansları ve aday parçaların I/J uç vektörleri bulunur. Yerel alt sistemin +Z yönündeki birim ivmesi kullanılır. G+Q temas durumu sabit tutulur. İlk dört aday ele alınır. Aday yoksa seçime gidilmez.

## Karar
0,5 / 1 / 2 Hz frekanslarında doğrudan (K − ω²M)x = f çözümü ile aynı uyarının Ritz uzayındaki cevabı karşılaştırılır. Her frekansta N, Vy, Vz, T, My, Mz bileşenleri için en büyük mutlak uç farkı o bileşenin en büyük mutlak doğrudan değerine bölünür. Payda alt sınırı 1e-8 kN veya kNm. En büyük oran error alanıdır.

8, 16, 32 vektörlü bazların mevcut sonuçları yeniden kullanılır. Art arda iki farklı büyüklükteki bazda her üç frekans için error ≤ 0,01 ise ikinci boyut selectedCount olur. RESPONSE_ONLY üç deneme frekansında bu sayısal kontrolü gösterir. Bu eşik geliştirme tercihidir. Özvektörlerin tek tek yakınsadığını veya TBDY yeterliliğini göstermez. Önceki ayrı Ritz artık denetimi korunur.

UNRESOLVED kararlı iki adım bulunmadığını belirtir. BLOCKED doğrudan çözüm veya veri denetiminin engellendiğini belirtir. Her ikisinde de seçim boştur. Pozitif tanımlı olmayan dinamik rijitlik sönümsüz çözümün desteklediği dal dışındadır. Bunun görülmesi tek başına rezonans kanıtı değildir. Uygulama tasarım aktarımını açmaz.

## Deneyler
- test.py bağımsız Cholesky ve Krylov alt uzayı ile SciPy doğrudan çözümlerini karşılaştırır. comparison.log satırları model, baz boyutu, Hz, SciPy ve uygulama hatasını içerir. indefinite desteklenmeyen durumu belirtir.
- direct_test.py analitik çözümleri, selection.cjs seçim ve durdurma kurallarını denetler.
- damping.py yalnız çevrimdışı bir deneydir. C = αM + βK katsayıları ilk ve yerel kütle katkısı en yüksek frekansta aynı %2 veya %5 sönümü verecek şekilde belirlenir. İlk frekans ile baskın frekansın 0,99 / 1 / 1,01 katlarında karmaşık doğrudan çözüm ve tüm pozitif modlar karşılaştırılır. Bunlar malzeme veya saha verisi değildir. Aynı çekirdek matrisleri kullanılır.
- Tekrar komutları .github/workflows/vertical-adaptive.yml içinde. Python, NumPy, SciPy, Playwright, Chromium ve Node.js gerekir.
