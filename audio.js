/* MAHMOUD CODE — lesson audio player: play, speed, saved position */
(function () {
  window.LESSON_AUDIO = {
    'css-01': 'audio/css-01.ogg',
    'css-02': 'audio/css-02.ogg',
    'css-03': 'audio/css-03.ogg',
    'css-04': 'audio/css-04.ogg',
    'css-05': 'audio/css-05.ogg',
    'css-06': 'audio/css-06.ogg',
    'css-07': 'audio/css-07.ogg',
    'css-08': 'audio/css-08.ogg',
    'css-09': 'audio/css-09.ogg',
    'fun-01': 'audio/fun-01.ogg',
    'fun-02': 'audio/fun-02.ogg',
    'fun-03': 'audio/fun-03.ogg',
    'fun-04': 'audio/fun-04.ogg',
    'fun-05': 'audio/fun-05.ogg',
    'fun-06': 'audio/fun-06.ogg',
    'html-01': 'audio/html-01.ogg',
    'html-02': 'audio/html-02.ogg',
    'html-03': 'audio/html-03.ogg',
    'html-04': 'audio/html-04.ogg',
    'html-05': 'audio/html-05.ogg',
    'html-06': 'audio/html-06.ogg',
    'html-07': 'audio/html-07.ogg',
    'html-08': 'audio/html-08.ogg',
    'js-01': 'audio/js-01.ogg',
    'js-02': 'audio/js-02.ogg',
    'js-03': 'audio/js-03.ogg',
    'js-04': 'audio/js-04.ogg',
    'js-05': 'audio/js-05.ogg',
    'js-06': 'audio/js-06.ogg',
    'js-07': 'audio/js-07.ogg',
    'js-08': 'audio/js-08.ogg',
    'js-09': 'audio/js-09.ogg',
    'js-10': 'audio/js-10.ogg',
    'js-11': 'audio/js-11.ogg',
    'js-12': 'audio/js-12.ogg',
    'js-13': 'audio/js-13.ogg',
    'js-14': 'audio/js-14%20(2).ogg'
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
        <button class="btn btn-primary btn-sm" id="auPlay" style="min-width:96px">▶ اسمع الدرس</button>
        <div style="flex:1;min-width:160px;display:flex;align-items:center;gap:10px">
          <span id="auCur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums">0:00</span>
          <input type="range" id="auSeek" min="0" max="100" value="0" step="0.5" style="flex:1">
          <span id="auDur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums">--:--</span>
        </div>
        <button class="btn btn-ghost btn-sm" id="auSpeed">سرعة 1×</button>
      </div>
      <p style="margin:8px 0 0;font-size:12.5px;color:var(--muted)">الصوت بيحفظ مكانه، فلو قفلت الصفحة ترجع تكمل من نفس النقطة.</p>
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
    au.addEventListener('ended', () => { playBtn.textContent = '▶ اسمع تاني'; });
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
