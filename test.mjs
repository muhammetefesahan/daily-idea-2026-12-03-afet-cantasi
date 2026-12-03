import assert from 'node:assert/strict';
import { MADDELER, liste, normalHane, durum, ozet, gunFarki, sonrakiKontrol, tarihOku, sayiYaz, ORNEK } from './core.mjs';

let sayac = 0;
const kontrol = (ad, fn) => { try { fn(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const bul = (l, id) => l.find(m => m.id === id);

// ---------- Miktarlar ----------
kontrol('2 yetişkin, 3 gün: 24 litre su, 18 öğün', () => {
  const l = liste({ yetiskin: 2, cocuk: 0, bebek: 0, kedi: 0, kopek: 0, gun: 3 });
  assert.equal(bul(l, 'su').adet, 24);
  assert.equal(bul(l, 'yiyecek').adet, 18);
});
kontrol('Bebek suya sayılır, öğüne sayılmaz; maması ve bezi ayrı', () => {
  const l = liste({ yetiskin: 2, cocuk: 0, bebek: 1, kedi: 0, kopek: 0, gun: 3 });
  assert.equal(bul(l, 'su').adet, 36);
  assert.equal(bul(l, 'yiyecek').adet, 18);
  assert.equal(bul(l, 'mama').adet, 3);
  assert.equal(bul(l, 'bez').adet, 24);
});
kontrol('Bebek yoksa mama ve bez listede yok', () => {
  const l = liste({ yetiskin: 1, cocuk: 0, bebek: 0, kedi: 0, kopek: 0, gun: 3 });
  assert.equal(bul(l, 'mama'), undefined);
  assert.equal(bul(l, 'bez'), undefined);
  assert.equal(bul(l, 'hayvanMama'), undefined);
});
kontrol('Evcil hayvan suyu: 2 kedi + 1 köpek, 3 gün = 4,8 litre', () => {
  const l = liste({ yetiskin: 1, cocuk: 0, bebek: 0, kedi: 2, kopek: 1, gun: 3 });
  assert.equal(bul(l, 'hayvanSu').adet, 4.8);
  assert.equal(bul(l, 'hayvanMama').adet, 9);
});
kontrol('Fener iki kişiye bir, en az bir; pil her fenere iki takım', () => {
  assert.equal(bul(liste({ yetiskin: 1, gun: 3 }), 'fener').adet, 1);
  assert.equal(bul(liste({ yetiskin: 3, cocuk: 2, gun: 3 }), 'fener').adet, 3);
  assert.equal(bul(liste({ yetiskin: 3, cocuk: 2, gun: 3 }), 'pil').adet, 6);
});
kontrol('Gün sayısı her şeyi orantılı büyütür (su, öğün, ilaç)', () => {
  const a = liste({ yetiskin: 2, cocuk: 1, gun: 3 }), b = liste({ yetiskin: 2, cocuk: 1, gun: 7 });
  for (const id of ['su', 'yiyecek', 'ilac']) assert.equal(bul(b, id).adet * 3, bul(a, id).adet * 7, id);
});
kontrol('Her madde tam sayı ya da bir ondalık; hiçbiri eksi değil', () => {
  for (const h of [{ yetiskin: 0, gun: 1 }, { yetiskin: 9, cocuk: 9, bebek: 3, kedi: 4, kopek: 4, gun: 14 }]) {
    for (const m of liste(h)) { assert.ok(m.adet > 0); assert.equal(Math.round(m.adet * 10) / 10, m.adet, m.id); }
  }
});
kontrol('Geçersiz hane değerleri varsayılana döner', () => {
  assert.deepEqual(normalHane({ yetiskin: -1, cocuk: 'x', bebek: 2.5, kedi: 99, kopek: null, gun: 0 }), { yetiskin: 2, cocuk: 0, bebek: 0, kedi: 0, kopek: 0, gun: 3 });
});
kontrol('Madde kimlikleri tekil ve ASCII', () => {
  const ids = MADDELER.map(m => m.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(i => /^[a-zA-Z]+$/.test(i)));
});

// ---------- Takip ----------
const su = MADDELER.find(m => m.id === 'su'), fener = MADDELER.find(m => m.id === 'fener');
kontrol('Gün farkı', () => { assert.equal(gunFarki('2026-12-31', '2026-12-03'), 28); assert.equal(gunFarki('2026-11-25', '2026-12-03'), -8); });
kontrol('Durum: yok, var, yakında (30 gün), geçti', () => {
  assert.equal(durum(su, undefined, '2026-12-03'), 'yok');
  assert.equal(durum(su, { var: true, skt: '2027-06-01' }, '2026-12-03'), 'var');
  assert.equal(durum(su, { var: true, skt: '2027-01-02' }, '2026-12-03'), 'yakinda');
  assert.equal(durum(su, { var: true, skt: '2026-12-03' }, '2026-12-03'), 'yakinda');
  assert.equal(durum(su, { var: true, skt: '2026-12-02' }, '2026-12-03'), 'gecti');
});
kontrol('Son kullanma tarihi olmayan maddede tarih yok sayılır', () => assert.equal(durum(fener, { var: true, skt: '2000-01-01' }, '2026-12-03'), 'var'));
kontrol('Örnek: 4 kişilik hane, 28 madde; 10 hazır (biri yakında bitiyor), 1’in süresi geçmiş, 17 eksik', () => {
  const o = ozet(ORNEK.hane, ORNEK.elde, ORNEK.bugun);
  assert.equal(o.toplam, 28);
  assert.equal(o.yok, 17);
  assert.equal(o.gecti, 1);    // bebek maması
  assert.equal(o.yakinda, 1);  // yiyecek 17 gün sonra
  assert.equal(o.hazir, 10);
  assert.equal(o.yuzde, 36);
});
kontrol('Sonraki kontrol: en yakın tarihten 30 gün önce (geçmişse bugün)', () => {
  const o = ozet(ORNEK.hane, ORNEK.elde, ORNEK.bugun);
  assert.deepEqual(sonrakiKontrol(o, ORNEK.bugun), { madde: 'Bozulmayan yiyecek (konserve, kuru yemiş, bisküvi)', gun: 0 });
});
kontrol('Tarih okuma', () => {
  assert.equal(tarihOku('2027-02-28'), '2027-02-28');
  for (const s of ['2027-02-30', '28.02.2027', '', null]) assert.equal(tarihOku(s), null, String(s));
});
kontrol('Sayı yazma', () => { assert.equal(sayiYaz(4.8), '4,8'); assert.equal(sayiYaz(1200), '1.200'); });

console.log(`${sayac} kontrol geçti.`);
