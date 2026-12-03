# 🎒 Afet Çantası

![Afet Çantası bilgisayarda](ekran.png)

![Afet Çantası telefonda](ekran-telefon.png)

Aklıma bu geldi: herkes "bir afet çantası hazırlamalıyım" der ama iş ayrıntıya gelince takılır. Dört kişilik bir ev için kaç litre su gerekir? Kedinin maması ne olacak? Konservelerin son kullanma tarihi geçmiş mi? Bir de afetten sonra aile nerede buluşacak? Ben bunları tek sayfada toplayan bir araç yaptım. Hanedeki kişi, evcil hayvan ve gün sayısına göre listeyi hesaplıyor, elimde olanları ve son kullanma tarihlerini takip ediyor, cebe sığacak bir aile buluşma kartı hazırlıyor.

> Bu liste genel hazırlık önerilerine dayanır; resmî kılavuzların yerine geçmez. Bulunduğun yerin afet kurumunun önerilerine de bakmak gerekir. Türkiye'de acil durumda tek numara **112**.

## Ben nasıl kullanıyorum?

1. Klasörde `python3 -m http.server 8000` komutunu çalıştırıp tarayıcıda `http://localhost:8000` adresini açıyorum. (`?ornek` eklersem 2 yetişkin, 1 çocuk, 1 bebek ve 1 kedili uydurma bir ev açılıyor.)
2. **Hane** kartına yetişkin, çocuk, bebek, kedi ve köpek sayısını, çantanın kaç gün yetmesini istediğimi yazıyorum.
3. **Çanta listesi** kategorilere göre her maddeyi ve miktarını gösteriyor. Elimde olanı işaretliyorum. Bozulabilecek maddelere son kullanma tarihini giriyorum.
4. Üstteki kart çantanın yüzde kaç hazır olduğunu, eksikleri, 30 gün içinde bitecekleri ve süresi geçmişleri söylüyor. En yakın son kullanma tarihine göre bir sonraki kontrolün ne zaman olması gerektiğini de gösteriyor.
5. **Aile buluşma planı** kartına iki buluşma yerini ve şehir dışındaki bir irtibat kişisini yazıyorum. Altta cebe sığacak bir kart oluşuyor; **Buluşma kartını yazdır** ile basıp herkese bir tane veriyorum.
6. **Listeyi yazdır** ile çanta listesini kâğıda dökebiliyorum.

## Ben içeride ne yaptım?

- `core.mjs` listeyi ve takibi hesaplıyor, `app.mjs` sadece ekranı çiziyor.
- **28 madde, altı grup:**
  - su ve yiyecek,
  - ışık ve iletişim,
  - ilk yardım ve sağlık,
  - barınma ve giyim,
  - belgeler ve para,
  - alet.
- Her maddenin miktarı hanedeki kişilere göre bir formülle hesaplanıyor. Bebek ya da hayvan yoksa onlara ait maddeler listeden düşüyor. Bazı örnekler:
  - **Su:** kişi başı günde yaklaşık 4 litre (içmek ve temel temizlik). Bebek de sayılıyor.
  - **Bozulmayan yiyecek:** bebek dışındaki herkes için günde 3 öğün.
  - **Bebek bezi:** bebek başına günde yaklaşık 8.
  - **Evcil hayvan suyu:** yaklaşık olarak kedi için günde 0,3 L, köpek için 1 L.
  - **El feneri:** iki kişiye bir; her fenere iki takım yedek pil.
  - **Düdük, maske, yağmurluk, sağlam ayakkabı:** bebek dışındaki herkese.
- **Takip:** her madde için "var mı" ve son kullanma tarihini tutuyorum. Durum dört türlü:
  - eksik,
  - hazır,
  - 30 gün içinde bitiyor,
  - süresi geçmiş.
- **Aile planı:** iki buluşma yeri, şehir dışındaki irtibat kişisi ve kısa notlar. Kartta 112 de yazıyor.
- Bütün bilgiler, telefon numarası dahil, sadece tarayıcıdaki yerel depoda duruyor; hiçbir yere gönderilmiyor.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **16 kontrol** geçti.

- **Miktarlar:**
  - 2 yetişkin ve 3 gün için 24 litre su ve 18 öğün çıkıyor.
  - Bebek eklenince su 36 litreye çıkıyor ama öğün değişmiyor. 3 günlük mama ve 24 bez ekleniyor.
  - 2 kedi ve 1 köpek için 3 günde 4,8 litre su ve 9 günlük mama çıkıyor.
  - El feneri 1 kişiye 1, 5 kişiye 3; pil 6 takım.
- **Orantı:** gün sayısı 3'ten 7'ye çıkınca su, öğün ve ilaç tam orantılı büyüyor.
- **Uç değerler:**
  - Bebek ya da hayvan yoksa onlara ait maddeler listede yok.
  - 0 kişilik ve çok kalabalık hanelerde hiçbir miktar eksi ya da kesirli çıkmıyor.
  - Geçersiz hane değerleri varsayılana dönüyor.
- **Takip:**
  - Son kullanma tarihi bugünse "yakında", dünse "geçti" sayılıyor.
  - Tarihi olmayan maddelerde (el feneri) tarih yok sayılıyor.
  - 30 Şubat gibi tarihler reddediliyor.
- **Örnek ev:** 28 maddenin 10'u hazır (%36). Bebek mamasının süresi 8 gün önce geçmiş, yiyecek 17 gün sonra bitiyor; sonraki kontrol bugün.

Ben uygulamayı tarayıcıda da açtım:

- Bir maddeyi işaretleyince yüzdenin arttığını gördüm.
- Süresi geçmiş mamaya yeni bir tarih girince uyarının kalktığını gördüm.
- Gün sayısını 7 yapınca 4 kişilik evde suyun 112 litreye çıktığını, bebeği sıfırlayınca bez ve mamanın listeden düştüğünü gördüm.
- Yanlış sayının kırmızı olmasını ve buluşma yerindeki özel karakterlerin güvenle gösterilmesini de denedim.

Denerken bulduklarım:

- **Kendi testimde madde sayısını yanlış saymıştım:** testte 29 madde beklemiştim, liste 28'di. Kod doğruydu; testteki sayıyı ve ona bağlı yüzdeyi düzelttim.
- **ASCII dışı kimlik:** bir maddenin kimliğini yanlışlıkla Türkçe harfle (`çakı`) yazmıştım. Kayıttan geri okurken bunu reddedecektim. Bütün kimliklerin İngilizce harfli ve tekil olduğunu kontrol eden bir test ekledim.
- **Hizasız etiketler:** buluşma planında yan yana iki kutunun etiketleri aynı hizada değildi; düzelttim.

Telefon boyutunda (375 piksel) sayfa yana taşmıyor.

Benim sınırlarım var:

- Miktarlar genel önerilere dayanan yaklaşık değerler. Yaşlı, hasta, engelli ya da özel beslenen biri varsa listeyi ona göre genişletmek gerekir.
- İlaç miktarını hesaplamıyorum; sadece "her kullanıcı için en az bu kadar günlük" diyorum.
- Sayfa hatırlatma bildirimi gönderemiyor; kontrol tarihini görmek için açmak gerekiyor.
- Örnek ev ve buluşma bilgileri uydurma.

## Ben bunları nereden öğrendim?

- Kişi başı günde yaklaşık 1 galon (≈ 4 litre) su, en az 3 günlük bozulmayan yiyecek ve temel çanta içeriği (el feneri, pilli radyo, düdük, toz maskesi, ilk yardım çantası, konserve açacağı, ıslak mendil, çöp poşeti): ABD Federal Acil Durum Yönetimi Ajansı'nın (FEMA) hazırlık rehberi Ready.gov, "Build A Kit".
- Evcil hayvanlar için ayrı mama, su ve belge hazırlama önerisi: aynı rehberin evcil hayvan bölümü.
- Aile buluşma yeri ve şehir dışındaki irtibat kişisi fikri: aynı rehberin "Make A Plan" bölümü.
- Türkiye'deki tek acil numarası 112. Türkiye'deki resmî afet hazırlık önerileri için AFAD'ın yayınlarına bakmak gerekir; ben listeyi onların sayılarıyla karşılaştırmadım.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 3 Aralık 2026 saat 15.48 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada `#deprem` vardı. Hangi depremden söz edildiğini bilmiyorum ve projede bir depremi anlatmıyorum; ama bu başlık bana hazırlığın ne kadar önemli olduğunu hatırlattı ve fikrim buradan çıktı. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 16 repo arasında ilk sıradaki repo "bugün 1.418 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 15.48'de denedim; Reddit boş liste döndürdü. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
