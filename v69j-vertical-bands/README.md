# Eksik düşey modların frekans aralıklarına göre sınırlandırılması

Python 3.11, NumPy ve SciPy ile python invalid.py ve python synthetic.py çalıştırılır. python compare.py ayrıca Chromium ve Playwright kullanır. Önceki response ve inertia modülleri gerekir. Kapsam aynı MASTER test spektrumu, SDS=1, SD1=0,4 ve %5 sönümdür. En uzun periyot 3 saniyeyi aşamaz.

## Frekans zarfı

Önceki LDLᵀ denetimiyle belirlenen s kesiminden dışlanan modların periyodu için T ≤ 2π√s elde edilir. Bu aralık sıfırdan başlanarak logaritmik alt aralıklara bölünür. Spektrumun iki köşe periyodu ayrıca eklenir. Her aralıkta spektral ivmenin maksimumu uçlardan ve köşelerden bulunur.

Her c geçiş periyodu için h(T)=1/(1+(T/c)²) ve wᵣ(T)=1+(r−1)h(T) kullanılır. c için ilk spektrum köşesi, üst periyodun dörtte biri ve üst periyot denenir. Yük ve gözlem için r değerleri 1/32 ile 32 arasındaki 21 pozitif değerden bağımsız seçilir. Her ağırlık çifti için

    S = max_aralık [max_aralık(Sa) / √min_aralık(wᵣ wₚ)]

alınır. İki pozitif afin fonksiyonun çarpımının logaritması h üzerinde konkavdır. Minimum uçlardadır. Böylece aralık içindeki örneklenmemiş frekanslar da kapsanır.

CQC genliği tekil katkıların mutlak toplamını aşmaz. Ağırlıklı Cauchy–Schwarz ile bu toplam S çarpı eksik uzaydaki gözlem ve yükün ilgili ağırlıklı normlarıyla sınırlanır. K=LLᵀ ve A=L⁻¹ML⁻ᵀ için

    h(A) = Lᵀ (K + (2π/c)² M)⁻¹ L

olduğundan tam modal ayrışım gerekmez. Y yaklaşık artık, X kütlesiz koordinatlardan arındırılmış vektör ve η önceki alt uzay sapma sınırı olmak üzere kullanılan norm sınırı

    √(‖Y‖² + (r−1)Yᵀh(A)Y) + √max(1,r) η ‖X‖

şeklindedir. Her satırda bütün geçerli adayların ve eski sınırın en küçüğü kullanılır. Tutulan modların hata payı aynen eklenir.

## Test kapsamı

comparison.log her kesimde eski sınırı 1e-8 üzerinde olan satırlarda yeni/eski eksik mod sınırı oranının medyanını verir. Son iki sayaç, tarayıcı genliği 1e-8 üzerinde olan bileşenlerde toplam hata sınırının bu genliğin %1’ini geçmediği durumları gösterir. Bu eşik araştırma amaçlıdır. Gerçek hata veya mevzuat uygunluğu ölçüsü değildir.

Üç ek yoğun Cholesky ayrışımı gerekir. Fiziksel iOS maliyeti, seyrek çözüm ve yuvarlama hatasına karşı aralık güvencesi açık kalır. Aktif tarayıcı uygulaması ve tasarım kilitleri korunur.
