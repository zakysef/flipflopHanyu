(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = (k, v) => { try { return v === undefined ? JSON.parse(localStorage.getItem(k)) : localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s).replace(/[üǖǘǚǜ]/gi, 'v').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fetchJSON = async u => (await fetch(u)).json();
const key = d => d.h + '|' + d.p;
const POSL = { kiri: 'Sisi kiri · 字旁/旁', atas: 'Atas · 字头/头/盖', bawah: 'Bawah · 底', lain: 'Bingkai · 耳刀 · 立人' };
const POS = { n: ['名词', 'míngcí', 'kata benda'], v: ['动词', 'dòngcí', 'kata kerja'], a: ['形容词', 'xíngróngcí', 'kata sifat'], r: ['代词', 'dàicí', 'kata ganti'], m: ['数词', 'shùcí', 'kata bilangan'], q: ['量词', 'liàngcí', 'kata penggolong'], d: ['副词', 'fùcí', 'kata keterangan'], p: ['介词', 'jiècí', 'kata depan'], c: ['连词', 'liáncí', 'kata sambung'], u: ['助词', 'zhùcí', 'partikel'], e: ['叹词', 'tàncí', 'kata seru'], o: ['拟声词', 'nǐshēngcí', 'onomatope'], aux: ['能愿动词', 'néngyuàn dòngcí', 'kata kerja modal'], np: ['专有名词', 'zhuānyǒu míngcí', 'nama diri'], f: ['方位词', 'fāngwèicí', 'kata arah'], t: ['时间词', 'shíjiāncí', 'kata waktu'], ph: ['短语', 'duǎnyǔ', 'frasa / ungkapan'] };
const posHtml = w => w && w.length ? `<div class="pos">${w.filter(c => POS[c]).map(c => `<span><b lang="zh-Hans">${POS[c][0]}</b><i>${POS[c][1]}</i>${POS[c][2]}</span>`).join('')}</div>` : '';
const PH = { vocab: 'Cari: 你好, nihao, halo…', rad: 'Cari: 氵, shui, air, 三点水…' };

let index = [], cache = {}, deck = [], i = 0, label = '', mode = 'vocab', radData = [], radCh = null, groups = null, all = null, found = [];
let sel = new Set(store('sel') || []);
let opt = Object.assign({ hp: false, ha: false, shuf: false, hard: false, sup: true }, store('opt') || {});
let marks = store('marks') || {};

const shuffle = d => { for (let k = d.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [d[k], d[j]] = [d[j], d[k]]; } return d; };
const matchTxt = (txt, q) => { const n = norm(txt), n2 = n.replace(/\s+/g, ''); return q.trim().split(/\s+/).every(t => { const x = norm(t); return n.includes(x) || n2.includes(x); }); };
const radCards = () => radData.map(x => ({ h: x.r, p: x.np, a: `${x.n} · ${x.k}`, rad: true, no: x.no, n: x.n, k: x.k, f: x.f, note: x.note, pos: x.pos, ex: x.ex }));

/* ---------- kartu ---------- */
async function loadAll() {
  if (all) return all;
  await Promise.all(index.filter(c => !cache[c.bab]).map(async c => { cache[c.bab] = await fetchJSON(`data/bab-${String(c.bab).padStart(2, '0')}.json`); }));
  return all = index.flatMap(c => cache[c.bab].map(x => ({ ...x, bab: c.bab })));
}
async function build() {
  if (mode === 'rad') {
    let d = radCards(); if (opt.hard) d = d.filter(x => marks[key(x)] === 'hard'); if (opt.shuf) shuffle(d);
    deck = d; i = 0; label = ''; render(); return;
  }
  try { await Promise.all([...sel].filter(b => !cache[b]).map(async b => { cache[b] = await fetchJSON(`data/bab-${String(b).padStart(2, '0')}.json`); })); }
  catch { $('#info').textContent = 'Gagal memuat data. Buka lewat server/GitHub Pages, bukan file://'; return; }
  let d = [...sel].sort((a, b) => a - b).flatMap(b => cache[b].map(x => ({ ...x, bab: b })));
  if (!opt.sup) d = d.filter(x => !x.s);
  if (opt.hard) d = d.filter(x => marks[key(x)] === 'hard'); if (opt.shuf) shuffle(d);
  deck = d; i = 0; label = ''; render();
}
const slot = (cls, hide, txt) => `<div class="${cls}${hide ? ' hid' : ''}"><span>${esc(txt)}</span></div>`;
const radBack = d => `<span class="tag">${esc(POSL[d.pos])}</span><div class="id"><b>Arti:</b> ${esc(d.k)}</div>${d.f ? `<div class="gram">${esc(d.f)}</div>` : ''}${d.note ? `<p class="hint">${esc(d.note)}</p>` : ''}<div class="ex">${d.ex.map(e => `<span><b class="exh" lang="zh-Hans">${esc(e.h)}</b>${esc(e.p)}<br>${esc(e.a)}</span>`).join('')}</div>`;
function render() {
  $('#card').classList.remove('flipped');
  const d = deck[i], ok = deck.filter(x => marks[key(x)] === 'ok').length;
  $('#info').textContent = label ? `${label} · ${deck.length} kartu · pilih menu lagi untuk kembali` : mode === 'rad' ? `${deck.length} kartu radikal · hafal ${ok}` : `${sel.size} bab dipilih · ${deck.length} kartu · hafal ${ok}`;
  $('#count').textContent = deck.length ? `${i + 1} / ${deck.length}` : '0 / 0';
  if (!d) { $('#front').innerHTML = `<div class="id">${opt.hard ? 'Belum ada kata yang ditandai sulit.' : 'Pilih minimal satu bab.'}</div>`; $('#back').innerHTML = ''; return; }
  $('#front').innerHTML = `<span class="tag${d.s ? ' sup' : ''}">${d.rad ? 'Radikal ' + d.no : 'Bab ' + d.bab + (d.s ? ' · 补充生词' : '')}</span><div class="hanzi" lang="zh-Hans">${esc(d.h)}</div>` + slot('py', opt.hp, d.p) + slot('id', opt.ha, d.a) + posHtml(d.w);
  $('#back').innerHTML = d.rad ? radBack(d) : `<span class="tag">Contoh kalimat</span><div class="sent" lang="zh-Hans">${esc(d.ch)}</div>` + slot('py', opt.hp, d.cp) + slot('id', opt.ha, d.ca) + (d.g ? `<div class="gram"><b>Tata bahasa:</b> ${esc(d.g)}</div>` : '');
  ['hard', 'ok'].forEach(m => $(`[data-mark=${m}]`).classList.toggle('on', marks[key(d)] === m));
}
const go = n => { if (!deck.length) return; i = (i + n + deck.length) % deck.length; render(); };
$('#card').addEventListener('click', e => { const h = e.target.closest('.hid'); if (h) { h.classList.remove('hid'); return; } $('#card').classList.toggle('flipped'); });
$('#card').addEventListener('keydown', e => { if (e.key === 'Enter') $('#card').classList.toggle('flipped'); });
$('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
document.addEventListener('keydown', e => {
  if (['group', 'gram', 'cl'].includes(mode) || $('dialog[open]') || /BUTTON|INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
  if (e.code === 'Space') { e.preventDefault(); $('#card').classList.toggle('flipped'); }
});
let x0 = null;
$('#card').addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
$('#card').addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); });
$$('[data-opt]').forEach(b => { b.setAttribute('aria-pressed', opt[b.dataset.opt]); b.onclick = () => { opt[b.dataset.opt] = !opt[b.dataset.opt]; b.setAttribute('aria-pressed', opt[b.dataset.opt]); store('opt', opt); build(); }; });
$$('[data-mark]').forEach(b => b.onclick = () => { const d = deck[i]; if (!d) return; marks[key(d)] = marks[key(d)] === b.dataset.mark ? undefined : b.dataset.mark; store('marks', marks); render(); });

/* ---------- audio ---------- */
let voices = [];
const loadV = () => voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
loadV(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = loadV;
function pickVoice() {
  const L = v => v.lang.replace('_', '-'), zh = voices.filter(v => /^zh/i.test(L(v)));
  const cn = zh.filter(v => /^zh-CN/i.test(L(v)) || /Mandarin|普通话|Putonghua/i.test(v.name));
  const pool = cn.length ? cn : zh.filter(v => !/HK|TW|yue|Cantonese|粤|廣|臺|台/i.test(L(v) + v.name));
  return pool.find(v => /Natural|Online|Xiaoxiao|Yunxi|Google/i.test(v.name)) || pool[0] || null;
}
function speak(t) {
  const s = window.speechSynthesis; if (!s) return alert('Peramban ini tidak mendukung suara.');
  s.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[()（）…]/g, '')), v = pickVoice();
  if (v) u.voice = v; u.lang = v ? v.lang : 'zh-CN'; u.rate = .75; s.speak(u);
}
$('#btnAudio').onclick = () => { const d = deck[i]; if (d) speak(d.rad ? d.n : $('#card').classList.contains('flipped') ? d.ch : d.h); };

/* ---------- pilih bab (kosakata) ---------- */
const drawChips = () => $('#chips').innerHTML = index.map(c => `<label><input type="checkbox" value="${c.bab}" ${sel.has(c.bab) ? 'checked' : ''}>Bab ${c.bab}</label>`).join('');
$('#btnPick').onclick = () => { drawChips(); $('#pick').showModal(); };
$$('[data-q]').forEach(b => b.onclick = () => { const q = b.dataset.q; sel = new Set(index.filter(c => q === 'all' || (q === 'h1' && c.book === 'H1') || (q === 'h2' && c.book === 'H2')).map(c => c.bab)); drawChips(); });
const labelPick = () => $('#btnPick').textContent = sel.size === index.length ? 'Bab: semua ▾' : `Bab: ${sel.size} ▾`;
$('#applyPick').onclick = () => { sel = new Set($$('#chips input:checked').map(x => +x.value)); store('sel', [...sel]); $('#pick').close(); labelPick(); build(); };

/* ---------- pencarian kartu (kosakata & radikal) ---------- */
function searchVocab(q) {
  const qa = norm(q.trim()), qp = qa.replace(/\s+/g, '').replace(/[1-5]/g, ''), raw = q.trim(), out = [];
  for (const d of all) {
    const pn = norm(d.p).replace(/\s+/g, ''), an = norm(d.a); let s = 9;
    if (d.h === raw || (qp && pn === qp) || an === qa) s = 0;
    else if (d.h.startsWith(raw) || (qp && pn.startsWith(qp)) || an.startsWith(qa)) s = 1;
    else if (d.h.includes(raw) || (qp && pn.includes(qp)) || an.includes(qa)) s = 2;
    if (s < 9) out.push([s, d]);
  }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const searchRad = q => radCards().filter(d => matchTxt([d.h, d.n, d.p, d.k, d.note, d.ex.map(e => `${e.h} ${e.p} ${e.a}`).join(' ')].join(' '), q));
async function runSearch() {
  const q = $('#q2').value.trim(), ul = $('#sres');
  if (!q) { ul.hidden = true; found = []; return; }
  ul.hidden = false;
  if (mode === 'rad') found = searchRad(q).slice(0, 60);
  else {
    if (!all) { ul.innerHTML = '<li class="none">Memuat…</li>'; try { await loadAll(); } catch { ul.innerHTML = '<li class="none">Gagal memuat data.</li>'; return; } if ($('#q2').value.trim() !== q) return; }
    found = searchVocab(q).slice(0, 60);
  }
  ul.innerHTML = found.length ? found.map((d, k) => `<li><button data-k="${k}"><span class="rh" lang="zh-Hans">${esc(d.h)}</span><span class="rp">${esc(d.p)}</span><span class="ra">${esc(d.a)}</span><span class="rb">${d.rad ? 'Radikal ' + d.no : 'Bab ' + d.bab + (d.s ? ' · 补充' : '')}</span></button></li>`).join('') : '<li class="none">Tidak ditemukan.</li>';
}
$('#q2').addEventListener('input', runSearch);
$('#q2').addEventListener('focus', () => { if ($('#q2').value.trim()) runSearch(); });
$('#sres').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  deck = found.slice(); i = +b.dataset.k; label = `Hasil "${$('#q2').value.trim()}"`; $('#sres').hidden = true; render();
});
document.addEventListener('click', e => { if (!e.target.closest('.side .sbarw')) $('#sres').hidden = true; });

/* ---------- guratan ---------- */
const loadData = (d, c) => d.rad && radCh && radCh[c] ? Promise.resolve(radCh[c]) : HanziWriter.loadCharacterData(c);
function strokeChart(data) {
  const faint = data.strokes.map(p => `<path d="${p}" fill="#f1dbe7"/>`).join('');
  return data.strokes.map((_, k) => `<figure><svg viewBox="0 0 1024 1024" width="60" height="60" aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)">${faint}${data.strokes.slice(0, k + 1).map((p, j) => `<path d="${p}" fill="${j === k ? '#e83c91' : '#43334c'}"/>`).join('')}</g></svg><figcaption>${k + 1}</figcaption></figure>`).join('');
}
$('#btnStroke').onclick = () => {
  const d = deck[i]; if (!d) return;
  const chars = d.rad ? [d.h] : [...d.h].filter(c => /[\u4e00-\u9fff]/.test(c));
  $('#strokeTitle').textContent = `Urutan guratan · ${d.h}`;
  const wrap = $('#writers'); wrap.innerHTML = '';
  if (!window.HanziWriter) wrap.innerHTML = '<p class="err">Library guratan gagal dimuat.</p>';
  else chars.forEach(ch => {
    const el = document.createElement('div'); el.className = 'w';
    el.innerHTML = `<div class="lt"><div class="box"></div><div class="row"><button>${ic('play')}Animasi</button><button>${ic('pencil')}Latihan</button></div><div class="status" role="status"></div><div class="err"></div></div><div class="side2"><p class="cnt"></p><div class="chart"></div></div>`;
    wrap.append(el);
    const box = el.querySelector('.box'), st = el.querySelector('.status'), err = el.querySelector('.err'), [a, q] = el.querySelectorAll('button');
    let w, outline;
    const mk = (o, show = true) => {
      box.innerHTML = ''; outline = o;
      return w = HanziWriter.create(box, ch, {
        width: 170, height: 170, padding: 8, showOutline: o, showCharacter: show, strokeColor: '#43334c', radicalColor: '#e83c91', drawingColor: '#e83c91',
        outlineColor: '#f0d6e4', strokeAnimationSpeed: 0.6, delayBetweenStrokes: 700,
        charDataLoader: (c, ok, bad) => loadData(d, c).then(ok).catch(bad),
        onLoadCharDataError: () => err.textContent = 'Data guratan tidak tersedia (cek koneksi).'
      });
    };
    mk(true).animateCharacter();
    loadData(d, ch).then(data => { el.querySelector('.cnt').textContent = `${data.strokes.length} guratan · urutan menulis`; el.querySelector('.chart').innerHTML = strokeChart(data); }).catch(() => {});
    a.onclick = () => { st.textContent = ''; if (!outline) mk(true); w.cancelQuiz(); w.showCharacter(); w.animateCharacter(); };
    q.onclick = () => {
      const run = ph => {
        mk(ph === 1, false);
        st.textContent = ph === 1 ? 'Tahap 1/2 · dengan bantuan: ikuti bayangan aksara' : 'Tahap 2/2 · tanpa bantuan: tulis dari ingatan';
        w.quiz({ showHintAfterMisses: ph === 1 ? 3 : false, onComplete: s => {
          if (ph === 1) { st.textContent = `Tahap 1 selesai (${s.totalMistakes} salah). Lanjut tahap 2 tanpa bantuan…`; setTimeout(() => run(2), 1300); }
          else st.textContent = `Selesai! Tahap 2 tanpa bantuan: ${s.totalMistakes} salah.`;
        } });
      };
      run(1);
    };
  });
  $('#stroke').showModal();
};
$('#closeStroke').onclick = () => $('#stroke').close();

/* ---------- menu & mode ---------- */
const VIEW = { vocab: 'viewCards', rad: 'viewCards', group: 'viewGroup', gram: 'viewGram', cl: 'viewCl' };
function setMode(m, keep) {
  mode = m;
  $$('.tabs [data-mode]').forEach(x => x.dataset.mode === m ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  ['viewCards', 'viewGroup', 'viewGram', 'viewCl'].forEach(id => $('#' + id).hidden = id !== VIEW[m]);
  $$('[data-only]').forEach(x => x.hidden = x.dataset.only !== m);
  closeNav(); closeSheet();
  $$('.ng').forEach(g => g.classList.toggle('active', !!g.querySelector('[aria-current]')));
  if (m === 'vocab' || m === 'rad') { $('#q2').value = ''; $('#sres').hidden = true; $('#q2').placeholder = PH[m]; }
  if (m === 'group') drawGroups(); else if (m === 'gram') drawGram(); else if (m === 'cl') drawCl(); else if (!keep) build();
}
$$('.tabs [data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
function closeNav() { $$('.ng.open').forEach(g => { g.classList.remove('open'); g.querySelector('.nbtn').setAttribute('aria-expanded', 'false'); }); }
function closeSheet() { $('header').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); document.body.classList.remove('noscroll'); }
$('#burger').onclick = () => { const o = $('header').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); document.body.classList.toggle('noscroll', o); };
$$('.nbtn[aria-haspopup]').forEach(b => b.onclick = e => { e.stopPropagation(); const g = b.parentElement, was = g.classList.contains('open'); closeNav(); if (!was) { g.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } });
document.addEventListener('click', e => { if (!e.target.closest('.ng')) closeNav(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeNav(); closeSheet(); } });
$('#menu').addEventListener('click', e => { if (e.target === $('#menu')) closeSheet(); });

/* ---------- kelompok radikal ---------- */
const GSEC = [['kiri', 'Sisi kiri (字旁 / 旁)'], ['atas', 'Bagian atas (字头 / 头 / 盖)'], ['bawah', 'Bagian bawah (底)'], ['lain', 'Bingkai, telinga, dan lainnya (框 · 耳刀 · 立人)']];
const FAMS = ['Semua', '字旁', '旁', '点水/点底', '头/盖', '底', '框/耳刀/立人', 'Tambahan'];
let gFam = 'Semua';
async function drawGroups() {
  if (!groups) { try { groups = await fetchJSON('data/kelompok.json'); } catch { $('#groups').textContent = 'Gagal memuat data.'; return; } }
  if (!$('#gFams').children.length) {
    $('#gFams').innerHTML = FAMS.map(f => `<button class="chip" data-fam="${f}" aria-pressed="${f === gFam}">${f}</button>`).join('');
    $$('#gFams .chip').forEach(b => b.onclick = () => { gFam = b.dataset.fam; $$('#gFams .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); showGroups(); });
  }
  showGroups();
}
function showGroups() {
  const q = $('#gq').value.trim();
  const det = (head, sub, chars, extra = '') => `<details${q ? ' open' : ''}><summary>${head}<span class="gi"><b>${esc(sub[0])}</b>${esc(sub[1])}</span><span class="gn">${chars.length}</span></summary>${extra}<div class="gc">${chars.map(([c, b]) => `<button data-c="${esc(c)}" title="Bab ${b}" lang="zh-Hans">${esc(c)}</button>`).join('')}</div></details>`;
  const gr = r => `<span class="gr" lang="zh-Hans">${esc(r)}</span>`;
  let html = '', nr = 0, nc = 0;
  if (gFam !== 'Tambahan') for (const [pos, title] of GSEC) {
    const items = radData.filter(x => x.pos === pos && (gFam === 'Semua' || x.fam === gFam) && (groups.doc[x.id] || []).length
      && (!q || matchTxt([x.r, x.n, x.np, x.k, x.ex.map(e => `${e.h} ${e.p} ${e.a}`).join(' '), groups.doc[x.id].map(c => c[0]).join(' ')].join(' '), q)));
    if (!items.length) continue;
    html += `<section class="gsec"><h3>${title}<small>${items.length} radikal</small></h3><div class="groups">` + items.map(x => { const ch = groups.doc[x.id]; nr++; nc += ch.length; return det(gr(x.r), [`${x.n} · ${x.np}`, x.k], ch, x.note ? `<p class="hint gnote">${esc(x.note)}</p>` : ''); }).join('') + '</div></section>';
  }
  if (gFam === 'Semua' || gFam === 'Tambahan') {
    const items = groups.extra.filter(x => !q || matchTxt([x.r, x.py, x.k, x.c.map(c => c[0]).join(' ')].join(' '), q));
    if (items.length) html += `<section class="gsec"><h3>Radikal tambahan<small>di luar dokumen kelas · keterangan dari asisten, cek ulang</small></h3><div class="groups">` + items.map(x => { nr++; nc += x.c.length; return det(gr(x.r), [`${x.r} · ${x.py}`, x.k], x.c); }).join('') + '</div></section>';
  }
  $('#info').textContent = `${nr} radikal · ${nc} aksara`;
  const kosong = radData.filter(x => !(groups.doc[x.id] || []).length).map(x => x.r).join(' ');
  if (html && !q && gFam === 'Semua' && kosong) html += `<p class="hint">Radikal di dokumen kelas yang belum punya aksara di kosakata: ${esc(kosong)}</p>`;
  $('#groups').innerHTML = html || '<p class="hint">Tidak ditemukan.</p>';
}
$('#gq').addEventListener('input', () => { if (groups) showGroups(); });
$('#groups').addEventListener('click', async e => {
  const b = e.target.closest('button[data-c]'); if (!b) return;
  const c = b.dataset.c; await loadAll();
  deck = all.filter(d => d.h.includes(c)); i = 0; label = `Aksara "${c}"`;
  setMode('vocab', true); render();
});

/* ---------- tata bahasa ---------- */
let gram = null, gBab = 10;
const gramTxt = p => [p.t, p.j, p.p, p.pi, p.e, (p.s || []).join(' '), p.c, (p.cmp || []).map(r => `${r[0]} ${r[1]} ${r[2].join(' ')}`).join(' '), p.x.map(x => x.join(' ')).join(' ')].filter(Boolean).join(' ');
const gramHtml = (p, b) => `<article class="gi2"><h3><span class="han" lang="zh-Hans">${esc(p.t)}</span>${b ? `<span class="gn">Bab ${b}</span>` : ''}<small>${esc(p.j)}</small></h3>${p.p ? `<div class="pat" lang="zh-Hans">${esc(p.p)}</div>` : ''}${p.pi ? `<div class="pi">${esc(p.pi)}</div>` : ''}<p>${esc(p.e)}</p>`
  + (p.s ? `<h4>Cara membentuk kalimat</h4><ol class="steps">${p.s.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : '')
  + (p.cmp ? `<h4>Perbedaan</h4>${p.cmp.map(r => `<div class="cmpr"><b lang="zh-Hans">${esc(r[0])}</b><div><span>${esc(r[1])}</span><span class="sent2" lang="zh-Hans">${esc(r[2][0])}</span><span class="py2">${esc(r[2][1])}</span><span>${esc(r[2][2])}</span></div></div>`).join('')}` : '')
  + `<h4>Contoh</h4><ul>${p.x.map(x => `<li><span class="sent2" lang="zh-Hans">${esc(x[0])}</span><span class="py2">${esc(x[1])}</span><span>${esc(x[2])}</span></li>`).join('')}</ul>`
  + (p.c ? `<div class="note"><b>Perhatikan:</b> ${esc(p.c)}</div>` : '') + (p.src ? `<p class="hint">${esc(p.src)}</p>` : '') + '</article>';
async function drawGram() {
  if (!gram) { try { gram = await fetchJSON('data/tatabahasa.json'); } catch { $('#gList').textContent = 'Gagal memuat data.'; return; } }
  showGram();
}
function showGram() {
  const q = $('#grq').value.trim();
  if (q) {
    const hits = Object.keys(gram).sort((a, b) => a - b).flatMap(b => gram[b].filter(p => matchTxt(gramTxt(p), q)).map(p => [b, p]));
    $('#info').textContent = `${hits.length} poin tata bahasa cocok`; $('#gGo').hidden = true;
    $('#gList').innerHTML = hits.length ? hits.map(([b, p]) => gramHtml(p, b)).join('') : '<p class="hint">Tidak ditemukan.</p>'; return;
  }
  const L = gram[gBab]; $('#gGo').hidden = false;
  $('#info').textContent = `Tata bahasa · bab ${gBab}`; $('#gBtn').textContent = `Bab ${gBab} ▾`; $('#gGo').textContent = `Buka kosakata bab ${gBab}`;
  $('#gList').innerHTML = L ? L.map(p => gramHtml(p)).join('') : `<p class="hint">Bab ${gBab} tidak memiliki bagian tata bahasa (语法) tersendiri di buku; isinya fonetik dan catatan.</p>`;
}
$('#grq').addEventListener('input', () => { if (gram) showGram(); });
$('#gBtn').onclick = () => {
  $('#gChips').innerHTML = index.map(c => `<label class="${gram && gram[c.bab] ? '' : 'dim'}"><input type="radio" name="gb" value="${c.bab}" ${c.bab === gBab ? 'checked' : ''}>Bab ${c.bab}</label>`).join('');
  $('#gpick').showModal();
};
$('#gChips').addEventListener('click', e => { if (e.target.name !== 'gb') return; gBab = +e.target.value; $('#grq').value = ''; $('#gpick').close(); showGram(); });
$('#gClose').onclick = () => $('#gpick').close();
$('#gGo').onclick = () => { sel = new Set([gBab]); store('sel', [...sel]); labelPick(); setMode('vocab'); };

/* ---------- penggolong ---------- */
let cl = null;
const yi = p => /[àèìòùǜ]/.test(p) ? 'yí' : 'yì';
async function drawCl() {
  if (!cl) { try { cl = await fetchJSON('data/penggolong.json'); } catch { $('#clList').textContent = 'Gagal memuat data.'; return; } }
  showCl();
}
function showCl() {
  const raw = $('#clq').value.trim(), qa = norm(raw), qp = qa.replace(/\s+/g, '');
  const hit = (h, p, a) => h.includes(raw) || norm(p).replace(/\s+/g, '').includes(qp) || norm(a).includes(qa);
  const cards = cl.map(c => {
    const self = !raw || hit(c.h, c.p, c.n + ' ' + c.u);
    const xs = raw && !self ? c.x.filter(n => hit(n[0], n[1], n[2])) : c.x;
    return self || xs.length ? { c, xs } : null;
  }).filter(Boolean);
  $('#info').textContent = raw ? `${cards.length} penggolong cocok` : `${cl.length} penggolong`;
  const box = (a, b, c) => `<span class="cle"><b class="sent2" lang="zh-Hans">${esc(a)}</b><i>${esc(b)}</i><span>${esc(c)}</span></span>`;
  $('#clList').innerHTML = cards.length ? cards.map(({ c, xs }) => {
    const g = c.p === 'gè' ? 'ge' : c.p;
    const items = xs.map(n => box('一' + c.h + n[0], `${yi(c.p)} ${g} ${n[1]}`, n[2])).join('') + (c.ex || []).map(x => box(x[0], x[1], x[2])).join('');
    return `<details${raw ? ' open' : ''}><summary><span class="gr" lang="zh-Hans">${esc(c.h)}</span><span class="gi"><b>${esc(c.p)} · ${esc(c.n)}</b>${esc(c.u)}</span>${c.bab ? `<span class="gn">Bab ${c.bab}</span>` : ''}</summary><div class="gc cl">${items}</div></details>`;
  }).join('') : '<p class="hint">Tidak ditemukan.</p>';
}
$('#clq').addEventListener('input', () => { if (cl) showCl(); });

/* ---------- init ---------- */
(async () => {
  try { index = await fetchJSON('data/index.json'); }
  catch { $('#info').textContent = 'Gagal memuat data. Buka lewat server/GitHub Pages, bukan file://'; return; }
  if (!sel.size) sel = new Set(index.map(c => c.bab));
  try { radData = (await fetchJSON('data/radikal.json')).data; radCh = await fetchJSON('data/radikal-guratan.json'); } catch { radData = []; }
  labelPick(); setMode('vocab');
})();
})();
