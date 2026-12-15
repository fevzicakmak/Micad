# Güncel durum
Özel fevzicakmak/MiniCad-MASTER deposu etkin. Varsayılan dal development. Geçmiş, doğrulanmış integration ZIP anlık görüntüsüyle başlar. Aşağıdaki eski kurulum adımlarını tekrarlamayın. Özgün bundle zinciri bulunursa ayrı dalda karşılaştırın.

# GitHub aktarımı
Özel, boş `fevzicakmak/MiniCad-MASTER` deposu önerilir. https://github.com/new üzerinden oluştur; README, lisans veya gitignore ekleme. Önceki GitHub sorgusu 404 döndürdü; uzaktan aktarım yapılmadı.

Mevcut tam Git bundle'ı kullanarak geçmişi koru (git init YAPMA):
```sh
git clone MiniCad-MASTER.bundle MiniCad-MASTER
cd MiniCad-MASTER
# Sonraki doğrulama ekini de aldıysan, dosyayı üst dizinde tut:
git fetch ../MiniCad-MASTER-ci-ek.bundle main
git merge --ff-only FETCH_HEAD
# Modal kat kesmesi güncellemesi:
git fetch ../MiniCad-MASTER-modal-story-ek.bundle main
git merge --ff-only FETCH_HEAD
# Düzensizlik ön denetimi güncellemesi:
git fetch ../MiniCad-MASTER-irregularity-ek.bundle main
git merge --ff-only FETCH_HEAD
# Periyot ve kütle güncellemesi:
git fetch ../MiniCad-MASTER-period-ek.bundle main
git merge --ff-only FETCH_HEAD
# Modal periyot ve bağlantı güncellemesi:
git fetch ../MiniCad-MASTER-topology-ek.bundle main
git merge --ff-only FETCH_HEAD
git remote set-url origin https://github.com/fevzicakmak/MiniCad-MASTER.git
git push -u origin main
```
GitHub kimlik doğrulaması gerekir. Yalnız boş özel hedefe aktar; başka depo veya uzak geçmişi ezme. GitHub Actions doğrulama çalışmasını takip et. Tarihî sürüm klasörleri özgün geçmiş commitleri değildir. GitHub'a yüklemeden önce proje örneklerinin mülkiyet ve kişisel veri durumunu denetle. Anahtar veya sertifika depoya ekleme.

## Upper-scale ve convergence ZIP güncellemeleri
Önceki bundle zincirini birleştirdikten sonra upper-scale ZIP ve bu convergence ZIP içeriğini depo köküne kopyala; CONVERGENCE_SHA256SUMS.txt doğrula (`sha256sum -c CONVERGENCE_SHA256SUMS.txt`), sonra değişiklikleri incele ve ayrı commit oluştur. Bu ZIP yeni Git geçmişi değildir. Yeni modal-convergence.yml iş akışı uzakta henüz çalışmadı.

## v0.69j-vertical-substructure
Hesap doğrulandı. Depo sorgusu 404, createRepository yetki reddi verdi. Mevcutsa GitHub uygulamasına bu özel depo için erişim verin. Yoksa yukarıdaki boş özel depoyu oluşturun. Contents ve Workflows yazma yetkisini sağlayın. Yerel snapshot yalnız gelen integration ZIP içeriğidir. Gerçek MASTER üzerinde önce yukarıdaki geçmişi ve integration dahil eksik güncellemeleri doğrulayın. Yeni ZIP içindeki MiniCad.patch dosyasını git apply --check ile kontrol edin. Uyumluysa git apply --index ile uygulayın, testleri tekrarlayın ve commit oluşturun. Yerel snapshot dalını uzak main üzerine zorla göndermeyin.

Yeni MiniCad.patch, gelen vertical-integration ZIP tabanından vertical-impedance aşamasına kadar birikimlidir. Önceki yamayı ayrıca uygulamayın.
