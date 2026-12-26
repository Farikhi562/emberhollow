/* Fitur Klan Emberhollow — panel klan lokal, dimuat setelah game utama. */
(function () {
  'use strict';
  if (typeof window.ui !== 'function' || typeof window.add !== 'function' || typeof window.show !== 'function') return;

  const KEY = 'emberhollow_klan_v1';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const level = xp => 1 + Math.floor((xp || 0) / 500);
  const progress = xp => Math.round(((xp || 0) % 500) / 5);
  const SAMPLE = [
    { name: 'Penjaga Bara', tag: 'BARA', xp: 820, members: [['Arka', 'Pemimpin', 640], ['Naya', 'Perwira', 520], ['Bima', 'Anggota', 310]] },
    { name: 'Serikat Fajar', tag: 'FJAR', xp: 430, members: [['Laras', 'Pemimpin', 280], ['Damar', 'Anggota', 190]] },
    { name: 'Kabut Utara', tag: 'KBTU', xp: 1260, members: [['Raka', 'Pemimpin', 910], ['Sari', 'Perwira', 760], ['Tio', 'Anggota', 540], ['Mira', 'Anggota', 420]] }
  ];

  let data = load();

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return v && typeof v.name === 'string' && Array.isArray(v.members) ? v : null;
    } catch (e) { return null; }
  }
  function persist() {
    try {
      if (data) localStorage.setItem(KEY, JSON.stringify(data));
      else localStorage.removeItem(KEY);
    } catch (e) { /* penyimpanan lokal tidak tersedia */ }
  }

  const style = document.createElement('style');
  style.textContent = `
    #klan-btn{grid-column:1/-1;background:linear-gradient(#8b97ff,#4450c9);border-color:#20275f}
    .kl{width:min(430px,84vw);max-height:68vh;overflow:auto;text-align:left;padding:2px 4px 6px}
    .kl h2{font-size:28px;color:#ffd23a;margin:2px 0 4px;text-align:center}
    .kl h3{font-size:16px;margin:14px 0 6px;color:#ffe2a6}
    .kl p{margin:6px 0}
    .kl-sub{font-size:13px;line-height:1.35;color:#e9e3d6;text-align:center}
    .kl-msg{border-radius:10px;padding:7px 10px;margin:8px 0;font-size:13px;background:#ffffff14;border:1px solid #ffffff22}
    .kl-msg:empty{display:none}
    .kl-msg.ok{background:#2d7a3a;border-color:#79e08a}
    .kl-msg.err{background:#8f2d2d;border-color:#ff8b8b}
    .kl-create{display:grid;gap:4px;margin-top:8px}
    .kl label{font-size:12px;color:#ffe2a6}
    .kl input{box-sizing:border-box;width:100%;padding:9px 10px;border-radius:10px;border:2px solid #2b2722;background:#f6efdd;color:#2b2018;font:16px 'Lilita One',Impact,sans-serif;text-shadow:none;outline:none}
    .kl input:focus{border-color:#ffb52e;box-shadow:0 0 0 2px #ffb52e66}
    .kl button{width:100%;margin-top:8px;font-size:15px}
    .kl-list{display:grid;gap:6px}
    .kl-rec{display:flex;align-items:center;gap:8px;justify-content:space-between;background:#00000030;border:1px solid #ffffff1f;border-radius:12px;padding:8px 10px}
    .kl-rec b{display:block;font-size:15px}
    .kl-rec small,.kl-member small,.kl-title small,.kl-lvl small{display:block;font-size:11px;color:#ddd7ca}
    .kl-rec button{width:auto;margin:0;flex:none;padding:7px 12px;font-size:13px}
    .kl-banner{display:flex;align-items:center;gap:10px;background:#00000035;border:1px solid #ffffff24;border-radius:14px;padding:10px}
    .kl-badge{display:grid;place-items:center;flex:none;min-width:52px;height:48px;padding:0 6px;border-radius:12px;background:linear-gradient(#ffb52e,#d86b12);border:2px solid #fff3cf;font-size:16px;letter-spacing:1px;box-sizing:border-box}
    .kl-title{flex:1;min-width:0}
    .kl-title b{display:block;font-size:20px;line-height:1.1;overflow-wrap:anywhere}
    .kl-lvl{text-align:right;flex:none}
    .kl-lvl b{display:block;font-size:20px;color:#9be84a}
    .kl-track{height:12px;border-radius:8px;background:#00000055;border:2px solid #2b2722;margin:9px 0 4px;overflow:hidden}
    .kl-track i{display:block;height:100%;background:linear-gradient(90deg,#9be84a,#3fb6ff);border-radius:6px}
    .kl-actions{display:flex;gap:8px}
    .kl-actions button{flex:1}
    .kl-hint{font-size:11px;color:#d7d0c2;text-align:center}
    .kl-members{display:grid;gap:5px}
    .kl-member{display:flex;align-items:center;gap:8px;background:#00000026;border-radius:10px;padding:6px 8px}
    .kl-member.me{border:1px solid #9be84a88;background:#2d7a3a45}
    .kl-ava{display:grid;place-items:center;width:28px;height:28px;flex:none;border-radius:50%;background:#4450c9;border:2px solid #cdd2ff;font-size:14px}
    .kl-mname{flex:1;min-width:0;font-size:14px;overflow-wrap:anywhere}
    .kl-mname em{font-style:normal;color:#9be84a;font-size:11px}
    .kl-member>b{font-size:12px;color:#ffe2a6;flex:none}
  `;
  document.head.appendChild(style);

  function addKlanButton() {
    if (mode !== 'village') return;
    const rail = document.querySelector('#ctl .lf');
    if (!rail || rail.querySelector('#klan-btn')) return;
    const btn = add(rail, 'Klan', () => openPanel(), 0, false, '');
    btn.id = 'klan-btn';
    btn.type = 'button';
    btn.title = 'Buka panel Klan';
  }

  const baseUi = window.ui;
  window.ui = function () {
    const result = baseUi.apply(this, arguments);
    addKlanButton();
    return result;
  };

  function openPanel(message, kind) {
    let html = '<div class="kl"><h2>Klan Emberhollow</h2>';
    if (!data) {
      html += `<p class="kl-sub">Berdirikan klan atau bergabung dengan klan yang sudah ada. Data klan tersimpan di perangkat ini.</p>
        <div id="kl-msg" class="kl-msg ${kind || ''}" role="status">${esc(message || '')}</div>
        <div class="kl-create">
          <label for="kl-name">Nama klan</label>
          <input id="kl-name" maxlength="24" placeholder="cth. Penjaga Bara" autocomplete="off">
          <label for="kl-tag">Tag (2–5 huruf/angka)</label>
          <input id="kl-tag" maxlength="5" placeholder="BARA" autocomplete="off">
        </div>
        <button id="kl-create-btn" class="g" type="button">Berdirikan Klan</button>
        <h3>Atau gabung klan</h3>
        <div class="kl-list">${SAMPLE.map((s, i) => `<div class="kl-rec"><div><b>[${esc(s.tag)}] ${esc(s.name)}</b><small>${s.members.length} anggota · Lv${level(s.xp)}</small></div><button data-klan-join="${i}" type="button">Gabung</button></div>`).join('')}</div>`;
    } else {
      const members = data.members.slice().sort((a, b) => (b.score || 0) - (a.score || 0));
      const lvl = level(data.xp), pct = progress(data.xp);
      const canDonate = typeof S !== 'undefined' && S.e >= 100;
      html += `<div id="kl-msg" class="kl-msg ${kind || ''}" role="status">${esc(message || '')}</div>
        <div class="kl-banner">
          <div class="kl-badge">${esc(data.tag)}</div>
          <div class="kl-title"><b>${esc(data.name)}</b><small>${esc(data.role)} · ${members.length} anggota</small></div>
          <div class="kl-lvl"><b>Lv${lvl}</b><small>${data.xp || 0} XP</small></div>
        </div>
        <div class="kl-track" title="${500 - ((data.xp || 0) % 500)} XP menuju Lv${lvl + 1}"><i style="width:${pct}%"></i></div>
        <p class="kl-hint">Donasi 100 emas desa untuk +100 XP klan.</p>
        <div class="kl-actions">
          <button id="kl-donate-btn" class="g" type="button"${canDonate ? '' : ' disabled'}>Donasi 100 emas</button>
          <button id="kl-leave-btn" type="button">Keluar Klan</button>
        </div>
        <div class="kl-members"><h3>Anggota</h3>${members.map(m => `<div class="kl-member${m.you ? ' me' : ''}"><span class="kl-ava">${esc((m.name || '?').slice(0, 1).toUpperCase())}</span><span class="kl-mname">${esc(m.name)}${m.you ? ' <em>(Kamu)</em>' : ''}<small>${esc(m.role)}</small></span><b>${m.score || 0} XP</b></div>`).join('')}</div>`;
    }
    html += '</div>';
    show(html, [['Tutup', () => {}]]);

    const byId = id => document.getElementById(id);
    const msgEl = byId('kl-msg');
    const note = (text, cls) => { if (msgEl) { msgEl.textContent = text; msgEl.className = 'kl-msg ' + (cls || ''); } };

    if (!data) {
      const create = () => {
        const nameEl = byId('kl-name'), tagEl = byId('kl-tag');
        const name = (nameEl.value || '').trim().replace(/\s+/g, ' ');
        const tag = (tagEl.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
        if (name.length < 3) return note('Nama klan minimal 3 huruf.', 'err');
        if (tag.length < 2) return note('Tag klan harus 2–5 huruf atau angka.', 'err');
        data = { name, tag, role: 'Pemimpin', xp: 0, members: [{ name: 'Kamu', role: 'Pemimpin', score: 0, you: true }], createdAt: Date.now() };
        persist();
        openPanel('Klan [' + tag + '] ' + name + ' berhasil didirikan!', 'ok');
      };
      byId('kl-create-btn').onclick = create;
      [byId('kl-name'), byId('kl-tag')].forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); create(); } }));
      document.querySelectorAll('[data-klan-join]').forEach(btn => {
        btn.onclick = () => {
          const s = SAMPLE[Number(btn.dataset.klanJoin)];
          if (!s) return;
          data = {
            name: s.name, tag: s.tag, role: 'Anggota', xp: s.xp,
            members: s.members.map(([name, role, score]) => ({ name, role, score })).concat([{ name: 'Kamu', role: 'Anggota', score: 0, you: true }]),
            createdAt: Date.now()
          };
          persist();
          openPanel('Kamu bergabung dengan [' + data.tag + '] ' + data.name + '.', 'ok');
        };
      });
    } else {
      byId('kl-donate-btn').onclick = () => {
        if (typeof S === 'undefined' || !S) return note('Data desa belum siap.', 'err');
        if (S.e < 100) return note('Emas desa tidak cukup. Butuh 100 emas.', 'err');
        S.e -= 100;
        data.xp = (data.xp || 0) + 100;
        data.donated = (data.donated || 0) + 100;
        const me = data.members.find(m => m.you);
        if (me) me.score = (me.score || 0) + 100;
        persist();
        if (typeof save === 'function') save();
        if (typeof window.ui === 'function') window.ui();
        openPanel('Donasi 100 emas tercatat. Klan mendapat +100 XP!', 'ok');
      };
      byId('kl-leave-btn').onclick = () => {
        show('<div class="kl"><h2>Keluar dari Klan?</h2><p class="kl-sub">Kamu bisa bergabung lagi atau mendirikan klan baru kapan saja.</p></div>', [
          ['Batal', () => openPanel()],
          ['Keluar', () => { data = null; persist(); openPanel('Kamu sudah keluar dari klan.', 'ok'); }]
        ]);
      };
    }
  }
})();
