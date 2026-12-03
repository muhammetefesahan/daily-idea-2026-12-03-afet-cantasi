import { normalHane, ozet, sonrakiKontrol, tarihOku, bugunIso, sayiYaz, VARSAYILAN_HANE, ORNEK } from './core.mjs';

const $ = id => document.getElementById(id);
const ANAHTAR = 'afet-cantasi-v1';
const kacama = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PLAN_ALANLARI = ['bulusma1', 'bulusma2', 'sehirDisi', 'sehirDisiTel', 'notlar'];
const HANE_ALANLARI = [['yetiskin', 0, 20], ['cocuk', 0, 20], ['bebek', 0, 10], ['kedi', 0, 10], ['kopek', 0, 10], ['gun', 1, 14]];

let veri = { hane: { ...VARSAYILAN_HANE }, elde: {}, plan: { bulusma1: '', bulusma2: '', sehirDisi: '', sehirDisiTel: '', notlar: '' } };
let bugun = bugunIso();

function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); } catch { /* özel pencere */ } }
function yukle() {
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (!d) return;
    const elde = {};
    for (const [k, v] of Object.entries(d.elde ?? {})) if (/^[a-zA-Z]{1,20}$/.test(k) && v && typeof v === 'object') elde[k] = { var: !!v.var, skt: tarihOku(v.skt) };
    const plan = {};
    for (const a of PLAN_ALANLARI) plan[a] = String(d.plan?.[a] ?? '').slice(0, a === 'notlar' ? 300 : 80);
    veri = { hane: normalHane(d.hane), elde, plan };
  } catch { /* bozuk kayıt */ }
}

// ---------- Form ----------
function formuDoldur() {
  for (const [id] of HANE_ALANLARI) $(id).value = veri.hane[id];
  for (const a of PLAN_ALANLARI) $(a).value = veri.plan[a];
}
for (const [id, alt, ust] of HANE_ALANLARI) {
  $(id).oninput = () => {
    const v = Number($(id).value), iyi = $(id).value.trim() !== '' && Number.isInteger(v) && v >= alt && v <= ust;
    $(id).classList.toggle('hatali', !iyi);
    if (iyi) { veri.hane[id] = v; degisti(); }
  };
}
for (const a of PLAN_ALANLARI) $(a).oninput = () => { veri.plan[a] = $(a).value; kaydet(); kartCiz(); };
$('ornek').onclick = () => { veri = structuredClone({ hane: ORNEK.hane, elde: ORNEK.elde, plan: ORNEK.plan }); bugun = ORNEK.bugun; formuDoldur(); degisti(); };
$('sifirla').onclick = () => { if (confirm('Elde olanlar ve tarihler silinsin mi? Hane ve buluşma planı kalır.')) { veri.elde = {}; degisti(); } };
const yazdir = sinif => { document.body.classList.add(sinif); print(); document.body.classList.remove(sinif); };
$('kartYazdir').onclick = () => yazdir('kart-yazdir');
$('listeYazdir').onclick = () => yazdir('liste-yazdir');

function degisti() { kaydet(); ciz(); }

// ---------- Çizim ----------
const ROZET = { yok: ['eksik', 'yok'], var: ['hazır', 'var'], yakinda: ['yakında bitiyor', 'yakinda'], gecti: ['süresi geçti', 'gecti'] };
function ciz() {
  const o = ozet(veri.hane, veri.elde, bugun);
  // Özet
  const sk = sonrakiKontrol(o, bugun);
  $('ozet').className = 'kart ozet' + (o.gecti ? ' kotu' : o.yuzde === 100 ? ' iyi' : '');
  $('ozet').innerHTML = `<h2>Çantan ne kadar hazır?</h2>
    <div class="dev">%${o.yuzde} <small>${o.hazir} / ${o.toplam} madde</small></div>
    <div class="cubuk"><i style="width:${o.yuzde}%"></i></div>
    <div class="kutular">
      <div><b>${o.yok}</b><span>eksik</span></div>
      <div><b>${o.yakinda}</b><span>30 gün içinde bitiyor</span></div>
      <div><b>${o.gecti}</b><span>süresi geçmiş</span></div>
    </div>
    ${o.maddeler.filter(m => m.durum === 'gecti').map(m => `<p class="uyari-satir">⚠️ <b>${kacama(m.ad)}</b>: son kullanma tarihi ${-m.kalan} gün önce geçti; yenisiyle değiştir.</p>`).join('')}
    ${sk ? `<p class="not">Sonraki kontrol: ${sk.gun === 0 ? '<b>bugün</b>' : `<b>${sk.gun} gün</b> sonra`} (${kacama(sk.madde)}). Ayrıca yılda iki kez bütün çantayı gözden geçir.</p>` : '<p class="not">Son kullanma tarihlerini girersen ne zaman kontrol etmen gerektiğini söylerim.</p>'}`;

  // Liste: kategorilere göre
  const kats = [...new Set(o.maddeler.map(m => m.kat))];
  $('liste').innerHTML = kats.map(k => `<h3>${k}</h3><ul class="maddeler">${o.maddeler.filter(m => m.kat === k).map(m => {
    const e = veri.elde[m.id] ?? {};
    const [rozet, sinif] = ROZET[m.durum];
    return `<li class="${sinif}">
      <label class="kutu"><input type="checkbox" data-id="${m.id}" ${e.var ? 'checked' : ''} aria-label="${kacama(m.ad)} elde var"></label>
      <div class="govde"><div class="ust"><b>${kacama(m.ad)}</b><span class="miktar">${sayiYaz(m.adet)} ${m.birim}</span></div>
        ${m.not ? `<small>${kacama(m.not)}</small>` : ''}</div>
      <div class="sag-alan">${m.skt ? `<input type="date" data-skt="${m.id}" value="${e.skt ?? ''}" aria-label="${kacama(m.ad)} son kullanma tarihi" ${e.var ? '' : 'disabled'}>` : ''}<span class="rozet ${sinif}">${rozet}</span></div>
    </li>`;
  }).join('')}</ul>`).join('');
  $('liste').querySelectorAll('input[type=checkbox]').forEach(c => { c.onchange = () => { const e = veri.elde[c.dataset.id] ?? {}; veri.elde[c.dataset.id] = { ...e, var: c.checked }; degisti(); }; });
  $('liste').querySelectorAll('input[type=date]').forEach(c => { c.onchange = () => { const e = veri.elde[c.dataset.skt] ?? {}; veri.elde[c.dataset.skt] = { ...e, skt: tarihOku(c.value) }; degisti(); }; });
  kartCiz();
}

function kartCiz() {
  const p = veri.plan, bos = s => (s.trim() ? kacama(s) : '<span class="soluk">— yaz —</span>');
  $('kartOnizleme').innerHTML = `<div class="bk">
    <div class="bk-ust"><b>Aile buluşma kartı</b><span>Acil: <b>112</b></span></div>
    <dl>
      <dt>1. buluşma</dt><dd>${bos(p.bulusma1)}</dd>
      <dt>2. buluşma</dt><dd>${bos(p.bulusma2)}</dd>
      <dt>Haber ver</dt><dd>${bos(p.sehirDisi)}${p.sehirDisiTel.trim() ? ` · ${kacama(p.sehirDisiTel)}` : ''}</dd>
    </dl>
    ${p.notlar.trim() ? `<p>${kacama(p.notlar)}</p>` : ''}
  </div>`;
}

// ---------- Başlangıç ----------
if (new URLSearchParams(location.search).has('ornek')) { veri = structuredClone({ hane: ORNEK.hane, elde: ORNEK.elde, plan: ORNEK.plan }); bugun = ORNEK.bugun; }
else yukle();
formuDoldur();
ciz();
