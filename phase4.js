/* MAHMOUD CODE — phase 4: achievements (levels, badges, track progress) */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function local() { try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}'); } catch (e) { return {}; } }
  const LEVELS = [0, 120, 300, 600, 1000, 1600, 2400];
  const NAMES = ['مبتدئ', 'متعلّم', 'متمكن', 'متقدم', 'محترف', 'خبير', 'أسطورة'];
  function levelOf(xp) {
    let i = 0;
    for (let k = 0; k < LEVELS.length; k++) if (xp >= LEVELS[k]) i = k;
    const next = LEVELS[i + 1] != null ? LEVELS[i + 1] : null;
    const base = LEVELS[i];
    const pct = next ? Math.round(((xp - base) / (next - base)) * 100) : 100;
    return { i: i, name: NAMES[i], next: next, pct: Math.max(0, Math.min(100, pct)) };
  }
  function badgeName(b) { return b.name || b.title || b.label || b.id || 'شارة'; }
  function badgeEarned(b) { return b.earned !== false && (b.earned === true || b.at || b.date || b.earned_at || b.awarded_at || b.earned === undefined); }

  async function renderAchievements() {
    const app = document.getElementById('app');
    if (!app) return;
    const s = local();
    const done = s.done || {};
    const online = !!token();
    let me = null;
    if (online) { try { const r = await fetch(API + '/me', { headers: { authorization: 'Bearer ' + token() } }); if (r.ok) me = await r.json(); } catch (e) {} }
    const xp = (me && me.user && me.user.xp) || s.xp || 0;
    const lv = levelOf(xp);
    const streak = (me && me.user && me.user.streak && me.user.streak.count) || (s.streak && s.streak.count) || 0;
    const streakBest = (me && me.user && me.user.streak && me.user.streak.best) || (s.streak && s.streak.best) || streak;
    const lessonsDone = (me && me.stats && me.stats.lessons_completed) || Object.keys(done).length;
    const certs = (me && me.stats && me.stats.certificates) || 0;
    const badges = (me && me.badges) || [];
    const tracks = (window.CURRICULUM || []).filter((t) => t.id !== 'challenges' && t.id !== 'debuglab');
    let total = 0;
    const trackRows = tracks.map((t) => {
      const ls = t.lessons || [];
      total += ls.length;
      const d = ls.filter((l) => done[l.id]).length;
      return { id: t.id, title: t.title, ico: t.ico || '✦', d: d, n: ls.length, pct: ls.length ? Math.round((d / ls.length) * 100) : 0 };
    }).sort((a, b) => b.pct - a.pct);
    const finished = trackRows.filter((r) => r.n && r.d === r.n).length;

    app.innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>إنجازاتي</h2><p>كل رقم هنا من سجلك الحقيقي — مفيش شارات مكتوبة بالإيد.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/card">كارت المهارات</a><a class="btn btn-ghost btn-sm" href="#/leaderboard">الليدربورد</a></div></div>

      <div class="card glow" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center">
          <div><div class="crumb">المستوى ${lv.i + 1}</div><h3 style="margin:4px 0">${lv.name}</h3>
            <p style="margin:0;color:var(--muted);font-size:13.5px">${xp} XP${lv.next ? ' · باقي ' + (lv.next - xp) + ' XP للمستوى اللي بعده' : ' · وصلت لأعلى مستوى'}</p></div>
          <div style="font-size:34px">🏅</div>
        </div>
        <div class="bar" style="margin-top:12px"><i style="width:${lv.pct}%"></i></div>
      </div>

      <div class="grid g4" style="margin-bottom:14px">
        <div class="card" style="text-align:center"><div style="font-size:22px">📚</div><h3 style="margin:6px 0 0">${lessonsDone}</h3><p style="margin:0;color:var(--muted);font-size:12.5px">درس مكتمل</p></div>
        <div class="card" style="text-align:center"><div style="font-size:22px">🔥</div><h3 style="margin:6px 0 0">${streak}</h3><p style="margin:0;color:var(--muted);font-size:12.5px">يوم متتالي (أفضل: ${streakBest})</p></div>
        <div class="card" style="text-align:center"><div style="font-size:22px">🎓</div><h3 style="margin:6px 0 0">${certs}</h3><p style="margin:0;color:var(--muted);font-size:12.5px">شهادة</p></div>
        <div class="card" style="text-align:center"><div style="font-size:22px">✅</div><h3 style="margin:6px 0 0">${finished}</h3><p style="margin:0;color:var(--muted);font-size:12.5px">مسار مكتمل</p></div>
      </div>

      <div class="card" style="margin-bottom:14px">
        <div class="crumb">الشارات</div>
        ${badges.length ? '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">' + badges.map((b) => {
          const on = badgeEarned(b);
          return '<div style="border:1px solid ' + (on ? 'rgba(167,139,250,.55)' : 'var(--line)') + ';background:' + (on ? 'rgba(167,139,250,.1)' : 'transparent') + ';border-radius:12px;padding:10px 12px;min-width:130px;opacity:' + (on ? '1' : '.55') + '"><div style="font-size:18px">' + (on ? '🏆' : '🔒') + '</div><div style="font-size:13px;margin-top:4px">' + esc(badgeName(b)) + '</div>' + (on && (b.at || b.date || b.earned_at) ? '<div style="font-size:11px;color:var(--muted)">' + esc(String(b.at || b.date || b.earned_at).slice(0, 10)) + '</div>' : '') + '</div>';
        }).join('') + '</div>'
          : '<p style="color:var(--muted);margin:8px 0 0">' + (online ? 'الشارات بتتحسب على السيرفر بعد أول درس تخلصه.' : 'سجّل دخول عشان تشوف شاراتك من السيرفر — دلوقتي بنعرض تقدمك على الجهاز.') + '</p>'}
      </div>

      <div class="card">
        <div class="crumb">إنجاز المسارات</div>
        <div style="margin-top:10px">${trackRows.map((r) => `<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line)">
          <span style="width:22px">${r.ico}</span>
          <a href="#/track/${r.id}" style="flex:1;font-size:13.5px;color:inherit;text-decoration:none">${esc(r.title)}</a>
          <span style="font-size:12px;color:var(--muted);white-space:nowrap">${r.d}/${r.n}</span>
          <div class="bar" style="width:110px;margin:0"><i style="width:${r.pct}%"></i></div>
          <span style="font-size:12px;color:var(--muted);width:38px;text-align:left">${r.pct}%</span></div>`).join('')}</div>
      </div>
    </section>`;
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    if (h.split('?')[0].split('/')[0] === 'achievements') renderAchievements();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="achievements"]')) {
      const a = document.createElement('a');
      a.href = '#/achievements'; a.dataset.nav = 'achievements'; a.textContent = 'إنجازاتي';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 520);
  if (window.mcRoute) { window.mcRoute('achievements', handle); }
})();
