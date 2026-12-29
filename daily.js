/* MAHMOUD CODE — module 09: challenges (real 9l API) + local fallback for guests */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var KEY = 'mc.daily.v1';
  var KIND = { lesson_complete: 'درس كامل', lessons_count: 'عدد دروس', xp_gain: 'XP', streak: 'سلسلة أيام' };
  var DIFF = { easy: 'سهل', medium: 'متوسط', hard: 'صعب' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
  function tierOf(p) { return p >= 3000 ? 'diamond' : p >= 1500 ? 'gold' : p >= 500 ? 'silver' : 'bronze'; }
  var TIER = { bronze: 'برونزي', silver: 'فضي', gold: 'دهبي', diamond: 'ماسي' };

  async function api(p, o) {
    o = o || {};
    var r = await fetch(API + p, { method: o.method || 'GET', headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}), body: o.body ? JSON.stringify(o.body) : undefined });
    var j = await r.json().catch(function () { return {}; });
    return { ok: r.ok, status: r.status, j: j };
  }

  function lessons() {
    var out = [];
    (window.CURRICULUM || []).forEach(function (t) { (t.lessons || []).forEach(function (l) { out.push({ id: l.id, title: l.title }); }); });
    return out;
  }

  /* guest fallback: same shape as the API */
  function localCards() {
    var st = load(); var date = today();
    var done = (window.Data && Data.state && Data.state.done) || {};
    var xp = (window.Data && Data.state && Data.state.xp) || 0;
    if (st.date !== date) { st = { date: date, startDone: Object.keys(done).length, startXp: xp, claimed: {} }; save(st); }
    var ls = lessons(); if (!ls.length) return { daily: [], weekly: [], season: null };
    var h = hash(date); var pick = ls[h % ls.length];
    var newToday = Math.max(0, Object.keys(done).length - (st.startDone || 0));
    var xpToday = Math.max(0, xp - (st.startXp || 0));
    var mk = function (id, title, kind, ref, target, have, points, cadence) {
      return { id: id, title: title, points: points, cadence: cadence, criteria: { kind: kind, target_ref: ref, target_value: target }, my_progress: { tracked: true, kind: kind, target_ref: ref, target_value: target, need: target, have: have, eligible: have >= target }, completed: false, completed_at: null, claimed: !!(st.claimed && st.claimed[id]) };
    };
    return {
      daily: [mk('D-' + date + '-1', 'خلّص درس «' + pick.title + '»', 'lesson_complete', pick.id, 1, done[pick.id] ? 1 : 0, 20, 'daily')],
      weekly: [mk('W-' + date, 'خلّص درسين النهاردة', 'lessons_count', null, 2, newToday, 35, 'weekly')],
      season: { title: 'موسم محلي', days_left: 0, points: xpToday, tier: tierOf(xpToday), local: true }
    };
  }

  function card(c, isApi) {
    var p = c.my_progress || {};
    var need = p.need || (c.criteria && c.criteria.target_value) || 1;
    var have = p.have || 0;
    var pct = Math.min(100, Math.round((have / need) * 100));
    var done = !!c.completed || p.eligible;
    var claimed = !!c.claimed || !!CLAIMED[c.id];
    var col = claimed ? '#4ade80' : done ? '#22e1ff' : '#7c5cff';
    return '<div class="card" style="display:flex;flex-direction:column;gap:8px">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">' +
        '<div><div class="crumb">' + (KIND[(c.criteria || {}).kind] || 'تحدي') + (c.difficulty ? ' · ' + (DIFF[c.difficulty] || c.difficulty) : '') + '</div>' +
        '<div style="font-size:14.5px;margin-top:4px">' + esc(c.title) + '</div></div>' +
        '<span class="pill" style="white-space:nowrap">+' + (c.points || 0) + ' XP</span></div>' +
      (c.description ? '<div class="crumb" style="line-height:1.7">' + esc(c.description) + '</div>' : '') +
      '<div style="height:8px;background:rgba(255,255,255,.08);border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:' + col + '"></i></div>' +
      '<div class="crumb">' + Math.min(have, need) + ' / ' + need + (have >= need ? ' ✓ خلصته' : '') + '</div>' +
      (((c.criteria || {}).target_ref) ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(c.criteria.target_ref) + '">افتح الدرس</a>' : '') +
      (claimed ? '<span class="crumb" style="color:#4ade80">استلمت النقاط ✓</span>'
        : done ? '<button class="btn btn-primary btn-sm" data-claim="' + esc(c.id) + '" data-xp="' + (c.points || 0) + '" data-api="' + (isApi ? 1 : 0) + '">استلم ' + (c.points || 0) + ' XP</button>'
        : '<span class="crumb">لسه ما خلصتش الشرط</span>') +
      '</div>';
  }

  var CLAIMED = {};
  var BONUS = 0;

  function claimLocal(id, xp) {
    var st = load(); st.claimed = st.claimed || {};
    if (st.claimed[id]) return false;
    st.claimed[id] = Date.now(); save(st);
    try { if (typeof addXp === 'function') addXp(xp); } catch (e) {}
    return true;
  }

  async function render() {
    var app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card"><span class="loader"></span> بجيب تحديات النهاردة…</div></section>';

    var data = null, isApi = false;
    if (token()) {
      var r = await api('/challenges/today');
      if (r.ok && r.j && (r.j.daily || r.j.weekly)) { data = r.j; isApi = true; }
    }
    if (!data) data = localCards();

    var daily = data.daily || [], weekly = data.weekly || [];
    var season = data.season || null;
    var points = (season ? (season.points != null ? season.points : (season.my_points || 0)) : 0) + BONUS;
    var tier = season && season.tier ? season.tier : tierOf(points);
    var allCards = daily.concat(weekly);
    var doneN = allCards.filter(function (c) { return c.completed || (c.my_progress || {}).eligible; }).length;

    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>تحدي النهاردة 🎯</h2><p>' + (isApi ? 'تحديات اليوم والأسبوع من السيرفر — التقدّم بيتحسب على حسابك.' : 'نسخة محلية من دروسك و XP بتاعك — سجّل دخول عشان تحديات السيرفر والموسم.') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/leaderboard">الترتيب العام</a></div>' +

      (season ? '<div class="card" style="margin-bottom:14px;display:flex;gap:14px;flex-wrap:wrap;align-items:center">' +
        '<div style="flex:1;min-width:180px"><div class="crumb">الموسم</div><div style="font-size:15px;margin-top:4px">' + esc(season.title || 'موسم') + '</div>' +
        (season.subtitle ? '<div class="crumb" style="margin-top:4px">' + esc(season.subtitle) + '</div>' : '') + '</div>' +
        '<div style="text-align:center"><div class="crumb">نقاطك</div><div id="dPoints" style="font-size:22px;font-weight:800;color:#c9b8ff">' + points + '</div></div>' +
        '<div style="text-align:center"><div class="crumb">التير</div><div style="font-size:15px">' + (TIER[tier] || tier) + '</div></div>' +
        (season.days_left != null ? '<div style="text-align:center"><div class="crumb">فاضل</div><div style="font-size:15px">' + season.days_left + ' يوم</div></div>' : '') +
        '</div>' : '') +

      '<div class="sec-head" style="margin-top:6px"><div><h3 style="margin:0">تحديات النهاردة</h3><p>' + doneN + ' من ' + allCards.length + ' خلصوا</p></div></div>' +
      (daily.length ? '<div class="grid g2">' + daily.map(function (c) { return card(c, isApi); }).join('') + '</div>'
        : '<div class="card" style="text-align:center;padding:26px"><h3 style="margin:6px 0">مفيش تحدي يومي دلوقتي</h3><p style="color:var(--muted);font-size:13px;margin:0 0 12px">التحدي الجديد بينزل كل يوم — تقدر تكمّل دروسك لحد ما ينزل.</p><a class="btn btn-primary btn-sm" href="#/roadmap">كمّل مسارك</a></div>') +

      (weekly.length ? '<div class="sec-head" style="margin-top:20px"><div><h3 style="margin:0">تحدي الأسبوع</h3></div></div><div class="grid g2">' + weekly.map(function (c) { return card(c, isApi); }).join('') + '</div>' : '') +

      (window.listTrack ? '<div class="sec-head" style="margin-top:20px"><div><h3 style="margin:0">تحديات الدروس</h3><p>تحديات قصيرة بتست كيسز — كل واحدة بتديك XP.</p></div></div><div id="trackCh"></div>' : '') +
      '<div class="sec-head" style="margin-top:20px"><div><h3 style="margin:0">المتصدرين</h3><p>الترتيب من نشاط حقيقي على السيرفر.</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-lb="daily">يومي</button><button class="btn btn-ghost btn-sm" data-lb="weekly">أسبوعي</button><button class="btn btn-primary btn-sm" data-lb="season">الموسم</button></div></div>' +
      '<div class="card" id="lbBox"><span class="loader"></span></div>' +
      '</section>';

    var lbPeriod = 'season';
    async function paintLb(period) {
      var box = document.getElementById('lbBox');
      if (!box) return;
      if (!token()) { box.innerHTML = '<div style="text-align:center;padding:18px"><div class="crumb">الترتيب بيظهر بعد تسجيل الدخول.</div><a class="btn btn-primary btn-sm" href="#/account" style="margin-top:10px">دخول / حساب جديد</a></div>'; return; }
      box.innerHTML = '<span class="loader"></span>';
      var r = await api('/challenges/leaderboard?period=' + period);
      if (!r.ok || !r.j || !r.j.leaderboard) { box.innerHTML = '<div class="crumb">مش قادر أجيب الترتيب دلوقتي. <button class="btn btn-ghost btn-sm" data-retry="1">حاول تاني</button></div>'; return; }
      var rows = r.j.leaderboard || [];
      var me = r.j.me || {};
      box.innerHTML = (rows.length ? rows.slice(0, 20).map(function (x) {
        return '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font-size:13px' + (x.is_me ? ';color:#c9b8ff' : '') + '"><span class="pill" style="min-width:34px;text-align:center">' + (x.rank || '-') + '</span><span style="flex:1">' + esc(x.name || x.username || 'طالب') + (x.is_me ? ' · أنت' : '') + '</span><b>' + (x.points || 0) + '</b></div>';
      }).join('') : '<div class="crumb" style="padding:10px 0">مفيش نقاط مسجّلة في الفترة دي لسه.</div>') +
      (me && me.rank ? '<div class="crumb" style="margin-top:10px">ترتيبك: ' + me.rank + ' · نقاطك: ' + (me.challenge_points || 0) + '</div>' : '');
    }
    var tc = document.getElementById('trackCh');
    if (tc && window.listTrack) { try { tc.innerHTML = window.listTrack('challenges') || ''; } catch (e) {} }
    paintLb('season');
    app.querySelectorAll('[data-lb]').forEach(function (b) {
      b.onclick = function () {
        lbPeriod = b.dataset.lb;
        app.querySelectorAll('[data-lb]').forEach(function (x) { x.className = 'btn btn-ghost btn-sm'; });
        b.className = 'btn btn-primary btn-sm';
        paintLb(lbPeriod);
      };
    });

    app.querySelectorAll('[data-claim]').forEach(function (b) {
      b.onclick = async function () {
        var id = b.dataset.claim, xp = Number(b.dataset.xp), isApiCard = b.dataset.api === '1';
        if (!isApiCard) {
          if (claimLocal(id, xp)) { toast('استلمت ' + xp + ' XP ✓', 'ok'); render(); }
          else toast('استلمتها قبل كده', 'err');
          return;
        }
        b.disabled = true;
        var r = await api('/challenges/' + encodeURIComponent(id) + '/claim', { method: 'POST', body: {} });
        if (r.ok && r.j && r.j.ok) {
          CLAIMED[id] = true;
          BONUS += (r.j.xp_awarded || xp);
          if (r.j.pending_review) toast('اتسجل ✓ — النقاط بتتحسب بعد مراجعة التحدي', 'ok');
          else if (r.j.already_claimed) toast('استلمت التحدي ده قبل كده', 'err');
          else toast('استلمت ' + (r.j.xp_awarded || xp) + ' XP ✓', 'ok');
          render();
          try {
            var tj = await api('/challenges/today');
            var sea = tj && tj.season;
            var sp = sea ? (sea.points != null ? sea.points : sea.my_points) : null;
            if (sp != null) { BONUS = 0; var dp = document.getElementById('dPoints'); if (dp) dp.textContent = sp; }
            var me2 = await api('/me');
            if (me2 && me2.user && me2.user.xp != null) { var xv = document.getElementById('xpVal'); if (xv) xv.textContent = me2.user.xp; }
          } catch (e) {}
          return;
        }
        var code = r.j && r.j.error && r.j.error.code;
        b.disabled = false;
        if (code === 'not_eligible') {
          var p = (r.j && r.j.my_progress) || {};
          toast('لسه ما خلصتش الشرط (' + (p.have || 0) + '/' + (p.need || 1) + ')', 'err');
        } else toast((r.j && r.j.error && r.j.error.message) || 'مش قادر أستلم دلوقتي', 'err');
      };
    });
  }

  if (window.mcRoute) window.mcRoute('daily', render);
  window.addEventListener('hashchange', function () { setTimeout(function () { if ((location.hash || '').indexOf('#/daily') === 0) render(); }, 140); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('a[href="#/daily"]')) {
      var a = document.createElement('a');
      a.href = '#/daily'; a.dataset.nav = 'daily'; a.textContent = 'تحدي اليوم';
      var anchor = nav.querySelector('[data-nav="challenges"]');
      if (anchor && anchor.nextSibling) nav.insertBefore(a, anchor.nextSibling); else nav.appendChild(a);
    }
  }, 700);
})();
