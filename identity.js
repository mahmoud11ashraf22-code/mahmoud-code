/* MAHMOUD CODE — module 01: developer identity (profile, settings, public page) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
  async function api(p, o) {
    o = o || {};
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) {
      var e = new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
      e.code = (j.error && j.error.code) || '';
      throw e;
    }
    return j;
  }
  function initials(name) {
    var parts = String(name || '؟').trim().split(/\s+/);
    return ((parts[0] || '؟').slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : '')).toUpperCase();
  }
  function avatar(p, size) {
    var s = size || 74;
    if (p && p.avatar_url) return '<img src="' + esc(p.avatar_url) + '" alt="" style="width:' + s + 'px;height:' + s + 'px;border-radius:' + Math.round(s * 0.27) + 'px;object-fit:cover;border:2px solid rgba(255,255,255,.14)">';
    return '<div style="width:' + s + 'px;height:' + s + 'px;border-radius:' + Math.round(s * 0.27) + 'px;display:grid;place-items:center;font-weight:900;font-size:' + Math.round(s * 0.3) + 'px;color:#0a0a12;background:linear-gradient(135deg,#22e1ff,#7c5cff 60%,#ff5ea8)">' + esc(initials(p && p.name)) + '</div>';
  }
  function cover(p) {
    if (p && p.cover_url) return '<div style="height:110px;background:url(' + esc(p.cover_url) + ') center/cover no-repeat"></div>';
    return '<div style="height:110px;background:linear-gradient(120deg,#5b3fd6,#22e1ff 55%,#ff5ea8)"></div>';
  }
  function stat(label, val) { return '<div class="stat" style="text-align:center"><b>' + val + '</b><span>' + label + '</span></div>'; }

  function identityCard(p, stats, achievements, opts) {
    opts = opts || {};
    var lv = p.level || {};
    var xp = (stats && stats.xp) || lv.xp || 0;
    var pct = lv.progress != null ? lv.progress : 0;
    var links = p.links || {};
    var earned = (achievements || []).filter(function (a) { return a.earned !== false; });
    return '<div class="card" style="padding:0;overflow:hidden;margin-bottom:14px">' + cover(p) +
      '<div style="padding:0 18px 18px;display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap">' +
        '<div style="margin-top:-34px;flex:0 0 auto">' + avatar(p, 74) + '</div>' +
        '<div style="flex:1;min-width:170px">' +
          '<h2 style="margin:0 0 4px">' + esc(p.name || 'طالب MAHMOUD CODE') + '</h2>' +
          '<div class="crumb">' + (p.username ? '<bdi dir="ltr">@' + esc(p.username) + '</bdi>' : 'من غير username') + (p.dev_id ? ' · <bdi dir="ltr">' + esc(p.dev_id) + '</bdi>' : '') +
            (p.verified ? ' · <span style="color:#22e1ff">موثّق ✔</span>' : '') + '</div>' +
        '</div>' +
        (opts.actions || '') +
      '</div>' +
      (p.bio ? '<p style="padding:0 18px;color:var(--muted);font-size:13.5px;margin:0 0 10px">' + esc(p.bio) + '</p>' : '') +
      '<div style="padding:0 18px 16px">' +
        '<div style="display:flex;align-items:center;gap:10px;font-size:12.5px;color:var(--muted)"><span>' + xp + ' XP</span>' +
        '<div class="bar" style="flex:1;margin:0"><i style="width:' + pct + '%"></i></div>' +
        '<span>' + esc(lv.level_name || 'مبتدئ') + (lv.next_level_xp ? ' · باقي ' + Math.max(0, lv.next_level_xp - xp) : '') + '</span></div>' +
        '<div class="grid g4" style="margin-top:14px">' +
          stat('درس مكتمل', (stats && stats.lessons_completed) || 0) +
          stat('مسار مكتمل', (stats && stats.tracks_completed) || 0) +
          stat('شهادة', (stats && stats.certificates) || 0) +
          stat('شارة', earned.length) +
        '</div>' +
        ((links.github || links.linkedin || links.site) ? '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
          (links.github ? '<a class="btn btn-ghost btn-sm" href="' + esc(links.github) + '" target="_blank" rel="noopener">GitHub</a>' : '') +
          (links.linkedin ? '<a class="btn btn-ghost btn-sm" href="' + esc(links.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' : '') +
          (links.site ? '<a class="btn btn-ghost btn-sm" href="' + esc(links.site) + '" target="_blank" rel="noopener">الموقع</a>' : '') +
        '</div>' : '') +
      '</div></div>';
  }

  function skillsBlock(skills) {
    if (!skills || !skills.length) return '';
    return '<div class="card" style="margin-bottom:14px"><div class="crumb">المهارات</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      skills.map(function (s) {
        var n = typeof s === 'string' ? s : s.name;
        var l = typeof s === 'string' ? null : s.level;
        return '<span style="padding:6px 10px;border-radius:10px;background:rgba(124,92,255,.16);font-size:12.5px">' + esc(n) + (l ? ' · ' + l + '/5' : '') + '</span>';
      }).join('') + '</div></div>';
  }
  function certsBlock(certs) {
    if (!certs || !certs.length) return '';
    return '<div class="card" style="margin-bottom:14px"><div class="crumb">الشهادات</div>' +
      certs.map(function (c) {
        var ok = c.verified !== false;
        return '<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font-size:13px"><span>' + (ok ? '🎓' : '⏳') + '</span>' +
          '<span style="flex:1">' + esc(c.title || c.track_id || '') + '</span>' +
          '<span class="pill" style="background:' + (ok ? 'rgba(74,222,128,.16)' : 'rgba(251,191,36,.14)') + ';color:' + (ok ? '#4ade80' : '#fbbf24') + '">' + (ok ? 'موثّقة' : 'مش موثّقة') + '</span>' +
          '<span class="crumb">' + esc(String(c.id || '').slice(0, 10)) + '</span></div>';
      }).join('') + '</div>';
  }
  function projectsBlock(projs) {
    if (!projs || !projs.length) return '';
    return '<div class="card" style="margin-bottom:14px"><div class="crumb">المشاريع</div>' +
      projs.slice(0, 6).map(function (p) {
        return '<div style="padding:9px 0;border-top:1px solid var(--line)"><div style="font-size:13.5px">' + esc(p.title || '') + '</div>' +
          (p.description ? '<div class="crumb" style="margin-top:2px">' + esc(String(p.description).slice(0, 110)) + '</div>' : '') +
          (p.demo_url ? '<a class="crumb" href="' + esc(p.demo_url) + '" target="_blank" rel="noopener">شوف المشروع</a>' : '') + '</div>';
      }).join('') + '</div>';
  }

  /* ---------------- my profile ---------------- */
  async function renderProfile() {
    var app = document.getElementById('app');
    if (!token()) {
      app.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center;padding:34px"><h3>سجّل دخولك عشان تشوف هويتك</h3><p style="color:var(--muted)">الهوية بتجمع XP ومستواك وشهاداتك وإنجازاتك.</p><a class="btn btn-primary btn-sm" href="#/account">تسجيل الدخول</a></div></section>';
      return;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>هويتي</h2><p>هوية المطوّر بتاعتك — بياناتك، روابطك، وخصوصيتك.</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/insights">تحليلاتي</a><a class="btn btn-ghost btn-sm" href="#/achievements">الإنجازات</a></div></div><div id="idBox"><div class="card">بجيب بروفايلك…</div></div></section>';
    var box = app.querySelector('#idBox');
    var d;
    try { d = await api('/me/profile'); } catch (e) { box.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message) + '</div>'; return; }
    var p = d.profile || {};
    var stats = d.stats || {};
    var isPublic = !!p.public;
    var actions = '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      (p.username ? '<a class="btn btn-ghost btn-sm" href="#/u/' + esc(p.username) + '">صفحتي العامة</a>' : '') +
      '<a class="btn btn-primary btn-sm" href="#/profile/edit">تعديل البروفايل</a></div>';
    box.innerHTML = identityCard(p, stats, d.achievements, { actions: actions }) +
      '<div class="card" style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:180px"><div class="crumb">الصفحة العامة</div>' +
        '<p style="color:var(--muted);font-size:13px;margin:6px 0 0">' + (isPublic ? 'صفحتك منشورة — أي حد باللينك يشوف الأقسام اللي فعّلتها.' : 'صفحتك مقفولة. لو نشرتها، أي حد عنده اللينك هيشوف الأقسام اللي تختارها بس.') + '</p></div>' +
        '<button class="btn ' + (isPublic ? 'btn-ghost' : 'btn-primary') + ' btn-sm" id="pubBtn">' + (isPublic ? 'أوقف النشر' : 'انشر صفحتي') + '</button>' +
        '<a class="btn btn-ghost btn-sm" href="#/profile/settings">الخصوصية</a></div></div>' +
      skillsBlock(p.skills) + certsBlock(d.certificates) + projectsBlock(d.projects);

    var pb = box.querySelector('#pubBtn');
    pb.onclick = async function () {
      pb.disabled = true;
      try {
        await api('/me/profile/settings', { method: 'PUT', body: { public: !isPublic } });
        toast(!isPublic ? 'صفحتك بقت منشورة' : 'الصفحة اتقفلت', 'ok');
        renderProfile();
      } catch (e) { toast(e.message, 'err'); pb.disabled = false; }
    };
  }

  /* ---------------- edit ---------------- */
  async function renderEdit() {
    var app = document.getElementById('app');
    if (!token()) { location.hash = '#/profile'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>تعديل البروفايل</h2><p>الاسم، اليوزر، النبذة، والروابط.</p></div><a class="btn btn-ghost btn-sm" href="#/profile">رجوع</a></div><div id="edBox"><div class="card">بجيب…</div></div></section>';
    var box = app.querySelector('#edBox');
    var d;
    try { d = await api('/me/profile'); } catch (e) { box.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message) + '</div>'; return; }
    var p = d.profile || {};
    var links = p.links || {};
    var inp = 'style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;width:100%"';
    box.innerHTML = '<div class="card"><div class="grid g2" style="gap:12px">' +
        '<div><div class="crumb">الاسم</div><input id="fName" value="' + esc(p.name || '') + '" ' + inp + '></div>' +
        '<div><div class="crumb">اليوزر (3–20 حرف لاتيني/أرقام/_)</div><input id="fUser" value="' + esc(p.username || '') + '" ' + inp + '></div>' +
      '</div>' +
      '<div style="margin-top:12px"><div class="crumb">نبذة</div><textarea id="fBio" rows="3" ' + inp + '>' + esc(p.bio || '') + '</textarea></div>' +
      '<div class="grid g3" style="gap:12px;margin-top:12px">' +
        '<div><div class="crumb">GitHub</div><input id="fGh" value="' + esc(links.github || '') + '" ' + inp + '></div>' +
        '<div><div class="crumb">LinkedIn</div><input id="fLi" value="' + esc(links.linkedin || '') + '" ' + inp + '></div>' +
        '<div><div class="crumb">موقعك</div><input id="fSite" value="' + esc(links.site || '') + '" ' + inp + '></div>' +
      '</div>' +
      '<div class="grid g2" style="gap:12px;margin-top:12px">' +
        '<div><div class="crumb">لينك صورة البروفايل (URL)</div><input id="fAv" value="' + esc(p.avatar_url || '') + '" ' + inp + '></div>' +
        '<div><div class="crumb">لينك الغلاف (URL)</div><input id="fCv" value="' + esc(p.cover_url || '') + '" ' + inp + '></div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="fSave">حفظ</button><span id="fMsg" style="font-size:13px"></span></div></div>';
    var msg = box.querySelector('#fMsg');
    box.querySelector('#fSave').onclick = async function () {
      var b = this; b.disabled = true; msg.style.color = 'var(--muted)'; msg.textContent = 'بحفظ…';
      var body = {
        name: box.querySelector('#fName').value.trim(),
        bio: box.querySelector('#fBio').value.trim(),
        links: {
          github: box.querySelector('#fGh').value.trim() || null,
          linkedin: box.querySelector('#fLi').value.trim() || null,
          site: box.querySelector('#fSite').value.trim() || null
        }
      };
      var un = box.querySelector('#fUser').value.trim().toLowerCase();
      if (un && un !== (p.username || '')) body.username = un;
      try {
        await api('/me/profile', { method: 'PUT', body: body });
        var av = box.querySelector('#fAv').value.trim(), cv = box.querySelector('#fCv').value.trim();
        if (av !== (p.avatar_url || '')) await api('/me/profile/avatar', { method: 'POST', body: av ? { url: av } : { clear: true } });
        if (cv !== (p.cover_url || '')) await api('/me/profile/cover', { method: 'POST', body: cv ? { url: cv } : { clear: true } });
        msg.style.color = '#4ade80'; msg.textContent = 'اتحفظ ✔';
        setTimeout(function () { location.hash = '#/profile'; }, 800);
      } catch (e) {
        b.disabled = false;
        msg.style.color = '#f87171';
        msg.textContent = e.code === 'username_taken' ? 'اليوزر ده محجوز — جرّب تاني.' : e.code === 'username_reserved' ? 'اليوزر ده محجوز للمنصة.' : e.code === 'invalid_username' ? 'اليوزر لازم 3–20 حرف لاتيني/أرقام/_.' : e.message;
      }
    };
  }

  /* ---------------- settings ---------------- */
  async function renderSettings() {
    var app = document.getElementById('app');
    if (!token()) { location.hash = '#/profile'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>الخصوصية</h2><p>إيه اللي يظهر في صفحتك العامة.</p></div><a class="btn btn-ghost btn-sm" href="#/profile">رجوع</a></div><div id="stBox"><div class="card">بجيب…</div></div></section>';
    var box = app.querySelector('#stBox');
    var s;
    try { s = (await api('/me/profile/settings')).settings || {}; } catch (e) { box.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message) + '</div>'; return; }
    var vis = s.visibility || {};
    var rows = [['skills', 'المهارات'], ['projects', 'المشاريع'], ['certs', 'الشهادات'], ['achievements', 'الإنجازات'], ['activity', 'النشاط']];
    box.innerHTML = '<div class="card">' +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-bottom:10px"><div style="flex:1"><b>نشر الصفحة العامة</b><div class="crumb">لو مقفولة، أي حد بيفتح اللينك هيشوف «الصفحة مش منشورة».</div></div>' +
        '<label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="sPub" ' + (s.public ? 'checked' : '') + '> منشورة</label></div>' +
      rows.map(function (r) {
        return '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--line)"><div style="flex:1;font-size:13.5px">' + r[1] + '</div>' +
          '<label style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-vis="' + r[0] + '" ' + (vis[r[0]] !== false ? 'checked' : '') + '> يظهر</label></div>';
      }).join('') +
      '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--line)"><div style="flex:1;font-size:13.5px">الظهور في الليدربورد</div>' +
        '<label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="sLb" ' + (s.show_on_leaderboard !== false ? 'checked' : '') + '> يظهر</label></div>' +
      (s.verified ? '<p class="crumb" style="margin-top:8px">حسابك موثّق ✔ (التوثيق من الإدارة).</p>' : '') +
      '<div style="display:flex;gap:8px;margin-top:14px;align-items:center"><button class="btn btn-primary btn-sm" id="sSave">حفظ</button><span id="sMsg" style="font-size:13px"></span></div></div>';
    var msg = box.querySelector('#sMsg');
    box.querySelector('#sSave').onclick = async function () {
      var b = this; b.disabled = true;
      var visibility = {};
      box.querySelectorAll('[data-vis]').forEach(function (c) { visibility[c.dataset.vis] = c.checked; });
      try {
        await api('/me/profile/settings', { method: 'PUT', body: { public: box.querySelector('#sPub').checked, visibility: visibility, show_on_leaderboard: box.querySelector('#sLb').checked } });
        msg.style.color = '#4ade80'; msg.textContent = 'اتحفظ ✔';
      } catch (e) { msg.style.color = '#f87171'; msg.textContent = e.message; }
      b.disabled = false;
    };
  }

  /* ---------------- public page ---------------- */
  async function renderPublic(handle) {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب الصفحة…</div></section>';
    var j = null, err = '';
    try { j = await api('/u/' + encodeURIComponent(handle)); }
    catch (e) { err = e.code || 'error'; }
    if (!j) {
      var notFound = err === 'profile_not_found';
      app.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center;padding:34px">' +
        '<h3>' + (notFound ? 'مفيش مطوّر بالاسم ده' : err === 'profile_not_public' ? 'الصفحة دي مش منشورة' : 'الصفحة مش متاحة') + '</h3>' +
        '<p style="color:var(--muted)">' + (notFound ? 'مفيش حد باليوزر @' + esc(handle) + ' على المنصة.' : err === 'profile_not_public' ? 'صاحب الصفحة لسه ما نشرهاش.' : 'جرّب تاني بعد شوية.') + '</p>' +
        '<a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></section>';
      return;
    }
    var p = j.profile || {};
    var soc = j.social || {};
    var followBtn = '';
    if (!j.is_owner && token() && p.username) {
      followBtn = '<button class="btn ' + (soc.is_following ? 'btn-ghost' : 'btn-primary') + ' btn-sm" id="folBtn" data-u="' + esc(p.username) + '" data-on="' + (soc.is_following ? '1' : '0') + '">' + (soc.is_following ? 'إلغاء المتابعة' : 'متابعة') + '</button>';
    }
    var socLine = '<div class="crumb" style="margin-top:4px"><a href="#/followers" style="color:inherit;display:inline-block;padding:7px 2px">' + (soc.followers || 0) + ' متابع</a> · <a href="#/following" style="color:inherit;display:inline-block;padding:7px 2px">' + (soc.following || 0) + ' يتابع</a></div>';
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2><bdi dir="ltr">@' + esc(p.username || handle) + '</bdi></h2><p>صفحة مطوّر على MAHMOUD CODE' + (j.is_owner ? ' — دي صفحتك' : '') + '.</p>' + socLine + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + followBtn + '<a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></div>' +
      identityCard(p, j.stats || {}, j.achievements || {}, {}) +
      skillsBlock(j.skills) + projectsBlock(j.projects) + certsBlock(j.certificates) + '</section>';
    var fb = document.getElementById('folBtn');
    if (fb) fb.onclick = async function () {
      var on = fb.dataset.on === '1';
      fb.disabled = true;
      try {
        if (on) await api('/me/follows/' + encodeURIComponent(fb.dataset.u), { method: 'DELETE' });
        else await api('/me/follows/' + encodeURIComponent(fb.dataset.u), { method: 'POST', body: {} });
        renderPublic(handle);
      } catch (e) {
        fb.disabled = false;
        toast(e.code === 'cannot_follow_self' ? 'مش ممكن تتابع نفسك' : e.message, 'err');
      }
    };
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    if (parts[0] === 'profile' && parts[1] === 'edit') return renderEdit();
    if (parts[0] === 'profile' && parts[1] === 'settings') return renderSettings();
    if (parts[0] === 'profile') return renderProfile();
    if (parts[0] === 'u' && parts[1]) return renderPublic(decodeURIComponent(parts[1]));
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="profile"]')) {
      var a = document.createElement('a');
      a.href = '#/profile'; a.dataset.nav = 'profile'; a.textContent = 'هويتي';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) { window.mcRoute('profile', handle); window.mcRoute('u', handle); }
})();
