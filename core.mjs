// Afet Çantası: hanedeki kişi, evcil hayvan ve gün sayısına göre çanta listesini hesaplar,
// eldekileri ve son kullanma tarihlerini takip eder. Liste genel hazırlık önerilerine dayanır; resmî kılavuzun yerine geçmez.

// hane: { yetiskin, cocuk, bebek, kedi, kopek, gun }
export const VARSAYILAN_HANE = { yetiskin: 2, cocuk: 1, bebek: 0, kedi: 1, kopek: 0, gun: 3 };

const kisi = h => h.yetiskin + h.cocuk + h.bebek;
const buyuk = h => h.yetiskin + h.cocuk;          // bebek dışındakiler
const hayvan = h => h.kedi + h.kopek;
const yukari = x => Math.ceil(x - 1e-9);

// Her madde: id, kategori, ad, birim, miktar(hane) ve kısa not. Miktar 0 ise listede görünmez.
export const MADDELER = [
  // Su ve yiyecek
  { id: 'su', kat: 'Su ve yiyecek', ad: 'İçme suyu', birim: 'litre', miktar: h => 4 * kisi(h) * h.gun, not: 'Kişi başı günde yaklaşık 4 litre: içmek ve temel temizlik için.', skt: true },
  { id: 'yiyecek', kat: 'Su ve yiyecek', ad: 'Bozulmayan yiyecek (konserve, kuru yemiş, bisküvi)', birim: 'öğün', miktar: h => 3 * buyuk(h) * h.gun, not: 'Pişirmeden yenebilen, tuzu az olanlar daha iyi; tuz susatır.', skt: true },
  { id: 'mama', kat: 'Su ve yiyecek', ad: 'Bebek maması', birim: 'günlük', miktar: h => h.bebek * h.gun, not: 'Bebeğin her günkü miktarı kadar; biberon ve temiz su ile.', skt: true },
  { id: 'hayvanMama', kat: 'Su ve yiyecek', ad: 'Evcil hayvan maması', birim: 'günlük', miktar: h => hayvan(h) * h.gun, not: 'Taşıma çantası, tasma ve aşı karnesinin kopyası da yanında olsun.', skt: true },
  { id: 'hayvanSu', kat: 'Su ve yiyecek', ad: 'Evcil hayvan suyu', birim: 'litre', miktar: h => Math.round((0.3 * h.kedi + 1 * h.kopek) * h.gun * 10) / 10, not: 'Yaklaşık: kedi günde 0,3 L, köpek 1 L; büyüklüğüne göre değişir.', skt: true },
  { id: 'acacak', kat: 'Su ve yiyecek', ad: 'Elle çalışan konserve açacağı', birim: 'adet', miktar: () => 1 },
  // Işık ve iletişim
  { id: 'fener', kat: 'Işık ve iletişim', ad: 'El feneri', birim: 'adet', miktar: h => Math.max(1, yukari(kisi(h) / 2)), not: 'Mum yerine fener: artçı sarsıntıda yangın çıkarmaz.' },
  { id: 'pil', kat: 'Işık ve iletişim', ad: 'Yedek pil', birim: 'takım', miktar: h => 2 * Math.max(1, yukari(kisi(h) / 2)), not: 'Her fener için iki takım.', skt: true },
  { id: 'radyo', kat: 'Işık ve iletişim', ad: 'Pilli ya da kurmalı radyo', birim: 'adet', miktar: () => 1, not: 'Elektrik ve şebeke kesilince haberleri buradan duyarsın.' },
  { id: 'duduk', kat: 'Işık ve iletişim', ad: 'Düdük', birim: 'adet', miktar: h => buyuk(h), not: 'Enkaz altında bağırmaktan daha az yorar ve daha uzaktan duyulur.' },
  { id: 'powerbank', kat: 'Işık ve iletişim', ad: 'Dolu taşınabilir şarj aleti ve kablosu', birim: 'adet', miktar: h => (kisi(h) > 4 ? 2 : 1), not: 'Ayda bir şarj etmeyi unutma.' },
  // İlk yardım ve sağlık
  { id: 'ilkyardim', kat: 'İlk yardım ve sağlık', ad: 'İlk yardım çantası', birim: 'adet', miktar: () => 1, skt: true },
  { id: 'ilac', kat: 'İlk yardım ve sağlık', ad: 'Düzenli kullanılan ilaçlar', birim: 'günlük', miktar: h => h.gun, not: 'İlaç kullanan herkes için en az bu kadar günlük; reçetenin kopyası da.', skt: true },
  { id: 'maske', kat: 'İlk yardım ve sağlık', ad: 'Toz maskesi', birim: 'adet', miktar: h => 2 * buyuk(h) },
  { id: 'mendil', kat: 'İlk yardım ve sağlık', ad: 'Islak mendil', birim: 'paket', miktar: h => Math.max(1, yukari(kisi(h) * h.gun / 3)) },
  { id: 'bez', kat: 'İlk yardım ve sağlık', ad: 'Bebek bezi', birim: 'adet', miktar: h => 8 * h.bebek * h.gun, not: 'Bebek başına günde yaklaşık 8.' },
  { id: 'gozluk', kat: 'İlk yardım ve sağlık', ad: 'Yedek gözlük, işitme cihazı pili', birim: 'gerekirse', miktar: () => 1 },
  // Barınma ve giyim
  { id: 'ortu', kat: 'Barınma ve giyim', ad: 'Termal örtü ya da battaniye', birim: 'adet', miktar: h => kisi(h) },
  { id: 'kiyafet', kat: 'Barınma ve giyim', ad: 'Yedek kıyafet ve iç çamaşırı', birim: 'takım', miktar: h => kisi(h), not: 'Mevsime göre; kışın bere ve eldiven.' },
  { id: 'yagmurluk', kat: 'Barınma ve giyim', ad: 'Yağmurluk', birim: 'adet', miktar: h => buyuk(h) },
  { id: 'ayakkabi', kat: 'Barınma ve giyim', ad: 'Sağlam ayakkabı (yatağın yanında)', birim: 'çift', miktar: h => buyuk(h), not: 'Gece kırık camlara basmamak için.' },
  // Belgeler ve para
  { id: 'belge', kat: 'Belgeler ve para', ad: 'Kimlik, tapu, sigorta, sağlık belgelerinin kopyası', birim: 'dosya', miktar: () => 1, not: 'Su geçirmez poşette; bir kopyası da telefonda ya da güvendiğin birinde.' },
  { id: 'nakit', kat: 'Belgeler ve para', ad: 'Bozuk nakit para', birim: 'zarf', miktar: () => 1, not: 'Kartlar ve ödeme sistemleri çalışmayabilir.' },
  { id: 'kart', kat: 'Belgeler ve para', ad: 'Aile buluşma kartı (aşağıdan yazdır)', birim: 'adet', miktar: h => buyuk(h), not: 'Her yetişkinin ve çocuğun cebinde bir tane.' },
  // Alet
  { id: 'caki', kat: 'Alet', ad: 'Çok amaçlı çakı', birim: 'adet', miktar: () => 1 },
  { id: 'eldiven', kat: 'Alet', ad: 'İş eldiveni', birim: 'çift', miktar: h => Math.max(1, h.yetiskin) },
  { id: 'poset', kat: 'Alet', ad: 'Çöp poşeti', birim: 'adet', miktar: h => Math.max(10, 2 * kisi(h) * h.gun) },
  { id: 'bant', kat: 'Alet', ad: 'Koli bandı', birim: 'rulo', miktar: () => 1 },
];

export function liste(hane) {
  const h = normalHane(hane);
  return MADDELER.map(m => ({ ...m, adet: m.miktar(h) })).filter(m => m.adet > 0);
}
export function normalHane(h) {
  const tam = (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d);
  return {
    yetiskin: tam(h?.yetiskin, 0, 20, 2), cocuk: tam(h?.cocuk, 0, 20, 0), bebek: tam(h?.bebek, 0, 10, 0),
    kedi: tam(h?.kedi, 0, 10, 0), kopek: tam(h?.kopek, 0, 10, 0), gun: tam(h?.gun, 1, 14, 3),
  };
}

// ---------- Takip ----------
// elde: { [id]: { var: bool, skt: 'YYYY-MM-DD' | null } }. bugun: 'YYYY-MM-DD'.
const GUN = 86400000;
export function gunFarki(a, b) { return Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / GUN); }
export function durum(m, kayit, bugun, uyariGun = 30) {
  if (!kayit?.var) return 'yok';
  if (m.skt && kayit.skt) {
    const kalan = gunFarki(kayit.skt, bugun);
    if (kalan < 0) return 'gecti';
    if (kalan <= uyariGun) return 'yakinda';
  }
  return 'var';
}
export function ozet(hane, elde, bugun) {
  const l = liste(hane);
  const d = l.map(m => ({ ...m, durum: durum(m, elde[m.id], bugun), kalan: elde[m.id]?.skt && m.skt ? gunFarki(elde[m.id].skt, bugun) : null }));
  const say = k => d.filter(x => x.durum === k).length;
  const hazir = say('var') + say('yakinda');
  return { maddeler: d, toplam: d.length, hazir, yuzde: d.length ? Math.round((hazir / d.length) * 100) : 0, yok: say('yok'), yakinda: say('yakinda'), gecti: say('gecti') };
}

// Takvim hatırlatması: en yakın son kullanma tarihinden 30 gün önce ve yılda iki kez (gözden geçirme)
export function sonrakiKontrol(ozetSonuc, bugun) {
  const yakin = ozetSonuc.maddeler.filter(m => m.kalan !== null && m.kalan >= 0).sort((a, b) => a.kalan - b.kalan)[0];
  return yakin ? { madde: yakin.ad, gun: Math.max(0, yakin.kalan - 30) } : null;
}

export function tarihOku(s) {
  const t = String(s ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return null;
  const d = new Date(t + 'T00:00:00Z');
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== t ? null : t;
}
export function bugunIso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const sayiYaz = n => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });

// ---------- Uydurma örnek ----------
export const ORNEK = {
  hane: { yetiskin: 2, cocuk: 1, bebek: 1, kedi: 1, kopek: 0, gun: 3 },
  bugun: '2026-12-03',
  elde: {
    su: { var: true, skt: '2027-06-01' }, yiyecek: { var: true, skt: '2026-12-20' }, mama: { var: true, skt: '2026-11-25' },
    fener: { var: true }, pil: { var: true, skt: '2029-01-01' }, duduk: { var: true }, ilkyardim: { var: true, skt: '2027-03-01' },
    ortu: { var: true }, belge: { var: true }, nakit: { var: true }, bez: { var: true },
  },
  plan: {
    bulusma1: 'Apartmanın önündeki park, büyük çınarın yanı',
    bulusma2: 'Mahalledeki ilkokulun bahçesi',
    sehirDisi: 'Ayşe teyze (başka şehirde)',
    sehirDisiTel: '0 5xx xxx xx xx',
    notlar: 'Önce herkes kendi yerinde güvende kalsın. Telefon şebekesi yoğunsa arama yerine kısa mesaj at.',
  },
};
