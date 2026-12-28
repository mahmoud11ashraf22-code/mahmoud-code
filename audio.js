/* MAHMOUD CODE — lesson audio player: play, speed, saved position */
(function () {
  window.LESSON_AUDIO = {
    'fun-01': 'audio/fun-01.ogg',
    'html-01': 'audio/html-01.ogg',
    'css-01': 'audio/css-01.ogg',
    'js-01': 'audio/js-01.ogg'
  };
  const KEY = (id) => 'mc_audio_' + id;

  function mount() {
    const app = document.getElementById('app');
    if (!app) return;
    const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    if (!m) return;
    const id = m[1].toLowerCase();
    const src = (window.LESSON_AUDIO || {})[id];
    if (!src) return;
    if (app.querySelector('#audioBox')) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'audioBox';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" id="auPlay" style="min-width:110px">▶ مقدمة صوتية</button>
        <div style="flex:1;min-width:160px;display:flex;align-items:center;gap:10px">
          <span id="auCur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums">0:00</span>
          <input type="range" id="auSeek" min="0" max="100" value="0" step="0.5" style="flex:1">
          <span id="auDur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums">--:--</span>
        </div>
        <button class="btn btn-ghost btn-sm" id="auSpeed">سرعة 1×</button>
      </div>
      <p style="margin:8px 0 0;font-size:12.5px;color:var(--muted)">دي مقدمة قصيرة للدرس (أقل من دقيقة) — مش شرح الدرس كامل. الشرح كله في المشاهد المكتوبة فوق.</p>
      <p style="margin:4px 0 0;font-size:12.5px;color:var(--muted)">الصوت بيحفظ مكانه، فلو قفلت الصفحة ترجع تكمل من نفس النقطة.</p>
      <audio id="auEl" preload="metadata" src="${src}"></audio>`;
    const anchor = app.querySelector('#lessonTop') || app.firstElementChild;
    if (anchor && anchor.parentNode === app) anchor.insertAdjacentElement('afterend', card);
    else app.insertBefore(card, app.firstChild);

    const au = card.querySelector('#auEl');
    const playBtn = card.querySelector('#auPlay');
    const seek = card.querySelector('#auSeek');
    const cur = card.querySelector('#auCur');
    const dur = card.querySelector('#auDur');
    const spd = card.querySelector('#auSpeed');
    const speeds = [1, 1.25, 1.5, 0.75];
    let si = 0;

    const fmt = (s) => {
      if (!isFinite(s)) return '--:--';
      const m = Math.floor(s / 60), r = Math.floor(s % 60);
      return m + ':' + (r < 10 ? '0' : '') + r;
    };
    function restore() {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY(id)) || 'null');
        if (saved && saved.t > 2) { au.currentTime = saved.t; if (saved.rate) { si = Math.max(0, speeds.indexOf(saved.rate)); au.playbackRate = speeds[si]; spd.textContent = 'سرعة ' + speeds[si] + '×'; } }
      } catch (e) {}
    }
    au.addEventListener('loadedmetadata', () => { dur.textContent = fmt(au.duration); restore(); });
    au.addEventListener('timeupdate', () => {
      cur.textContent = fmt(au.currentTime);
      if (au.duration) seek.value = String((au.currentTime / au.duration) * 100);
      try { localStorage.setItem(KEY(id), JSON.stringify({ t: au.currentTime, rate: au.playbackRate })); } catch (e) {}
    });
    au.addEventListener('ended', () => { playBtn.textContent = '▶ اسمع المقدمة تاني'; });
    playBtn.onclick = () => {
      if (au.paused) { au.play(); playBtn.textContent = '⏸ وقّف'; }
      else { au.pause(); playBtn.textContent = '▶ كمّل'; }
    };
    seek.oninput = () => { if (au.duration) au.currentTime = (Number(seek.value) / 100) * au.duration; };
    spd.onclick = () => {
      si = (si + 1) % speeds.length;
      au.playbackRate = speeds[si];
      spd.textContent = 'سرعة ' + speeds[si] + '×';
      try { localStorage.setItem(KEY(id), JSON.stringify({ t: au.currentTime, rate: au.playbackRate })); } catch (e) {}
    };
  }
  window.addEventListener('hashchange', () => { [50, 200, 500, 1100, 2000].forEach((t) => setTimeout(mount, t)); });
  [300, 800, 1500, 2500, 4000].forEach((t) => setTimeout(mount, t));
  setInterval(() => { try { mount(); } catch (e) {} }, 2500);
})();
