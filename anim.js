/* MAHMOUD CODE — algorithm animation: sorting and searching, step by step */
(function () {
  const ALGOS = {
    bubble: { name: 'الترتيب الفقاعي', kind: 'sort', build: bubble },
    selection: { name: 'الترتيب بالاختيار', kind: 'sort', build: selection },
    merge: { name: 'الترتيب بالدمج', kind: 'sort', build: merge },
    linear: { name: 'البحث الخطي', kind: 'search', build: linear },
    binary: { name: 'البحث الثنائي', kind: 'search', build: binary }
  };

  function bubble(a) {
    const f = [], n = a.length, arr = a.slice();
    let cmp = 0, swp = 0;
    f.push({ arr: arr.slice(), msg: 'بنبدأ من أول عنصر، ونقارن كل عنصر باللي جنبه.', cmp, swp });
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        cmp++;
        f.push({ arr: arr.slice(), hot: [j, j + 1], msg: 'بنقارن ' + arr[j] + ' و ' + arr[j + 1] + '.', cmp, swp });
        if (arr[j] > arr[j + 1]) {
          const t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t; swp++;
          f.push({ arr: arr.slice(), hot: [j, j + 1], msg: 'الأكبر قبل الأصغر → بنبدّلهم.', cmp, swp });
        }
      }
      f.push({ arr: arr.slice(), sortedFrom: n - 1 - i, msg: 'أكبر عنصر وصل لآخر مكانه.', cmp, swp });
    }
    f.push({ arr: arr.slice(), done: true, msg: 'خلصنا — المصفوفة مرتبة.', cmp, swp });
    return f;
  }

  function selection(a) {
    const f = [], arr = a.slice(), n = arr.length;
    let cmp = 0, swp = 0;
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      f.push({ arr: arr.slice(), hot: [i], msg: 'بنفترض إن أصغر عنصر هو ' + arr[i] + '، وندور على أصغر منه.', cmp, swp });
      for (let j = i + 1; j < n; j++) {
        cmp++;
        f.push({ arr: arr.slice(), hot: [min, j], msg: 'بنقارن ' + arr[j] + ' بـ ' + arr[min] + '.', cmp, swp });
        if (arr[j] < arr[min]) { min = j; f.push({ arr: arr.slice(), hot: [min], msg: 'لقينا أصغر: ' + arr[j] + '.', cmp, swp }); }
      }
      if (min !== i) { const t = arr[i]; arr[i] = arr[min]; arr[min] = t; swp++; f.push({ arr: arr.slice(), hot: [i, min], msg: 'بنحط أصغر عنصر في مكانه.', cmp, swp }); }
    }
    f.push({ arr: arr.slice(), done: true, msg: 'خلصنا — كل مكان فيه أصغر عنصر منه.', cmp, swp });
    return f;
  }

  function merge(a) {
    const f = [], arr = a.slice();
    let cmp = 0, swp = 0;
    function ms(lo, hi) {
      if (hi - lo < 1) return;
      const mid = Math.floor((lo + hi) / 2);
      f.push({ arr: arr.slice(), range: [lo, hi], msg: 'بنقسّم الجزء من ' + lo + ' لـ ' + hi + ' نصين.', cmp, swp });
      ms(lo, mid); ms(mid + 1, hi);
      const left = arr.slice(lo, mid + 1), right = arr.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      while (i < left.length && j < right.length) {
        cmp++;
        f.push({ arr: arr.slice(), hot: [k], range: [lo, hi], msg: 'بنقارن ' + left[i] + ' و ' + right[j] + ' ونحط الأصغر.', cmp, swp });
        arr[k++] = left[i] <= right[j] ? left[i++] : right[j++]; swp++;
      }
      while (i < left.length) { arr[k++] = left[i++]; swp++; }
      while (j < right.length) { arr[k++] = right[j++]; swp++; }
      f.push({ arr: arr.slice(), range: [lo, hi], msg: 'اتدمج النصين بالترتيب.', cmp, swp });
    }
    ms(0, arr.length - 1);
    f.push({ arr: arr.slice(), done: true, msg: 'خلصنا — الدمج بيبني ترتيب من أجزاء مرتبة.', cmp, swp });
    return f;
  }

  function linear(a, target) {
    const f = [], arr = a.slice();
    let cmp = 0;
    f.push({ arr: arr.slice(), msg: 'البحث الخطي بيمشي عنصر عنصر لحد ما يلاقي ' + target + '.', cmp, swp: 0, target });
    for (let i = 0; i < arr.length; i++) {
      cmp++;
      f.push({ arr: arr.slice(), hot: [i], msg: 'بنفحص ' + arr[i] + (arr[i] === target ? ' → لقيناه!' : ' مش هو.'), cmp, swp: 0, target });
      if (arr[i] === target) { f.push({ arr: arr.slice(), found: i, msg: 'العنصر موجود في المكان ' + i + '.', cmp, swp: 0, target }); return f; }
    }
    f.push({ arr: arr.slice(), msg: 'مش موجود في المصفوفة.', cmp, swp: 0, target, done: true });
    return f;
  }

  function binary(a, target) {
    const arr = a.slice().sort((x, y) => x - y), f = [];
    let cmp = 0, lo = 0, hi = arr.length - 1;
    f.push({ arr: arr.slice(), msg: 'البحث الثنائي بيشتغل على مصفوفة مرتبة: بنبدأ من النص.', cmp, swp: 0, target, range: [lo, hi] });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      cmp++;
      f.push({ arr: arr.slice(), hot: [mid], range: [lo, hi], msg: 'بنبص على النص: ' + arr[mid] + '.', cmp, swp: 0, target });
      if (arr[mid] === target) { f.push({ arr: arr.slice(), found: mid, range: [lo, hi], msg: 'لقيناه في المكان ' + mid + ' بـ ' + cmp + ' مقارنة.', cmp, swp: 0, target }); return f; }
      if (arr[mid] < target) { lo = mid + 1; f.push({ arr: arr.slice(), range: [lo, hi], msg: arr[mid] + ' أصغر من ' + target + ' → نروح للنص اليمين.', cmp, swp: 0, target }); }
      else { hi = mid - 1; f.push({ arr: arr.slice(), range: [lo, hi], msg: arr[mid] + ' أكبر من ' + target + ' → نروح للنصف الشمال.', cmp, swp: 0, target }); }
    }
    f.push({ arr: arr.slice(), msg: 'مش موجود.', cmp, swp: 0, target, done: true });
    return f;
  }

  let timer = null;
  function renderAnim() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
    <section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>حركة الخوارزميات</h2><p>شوف الخوارزمية بتفكر خطوة خطوة — كل خطوة مشروحة بالعربي.</p></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="animTabs"></div>
      <div class="card">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
          <button class="btn btn-primary btn-sm" id="animPlay">شغّل</button>
          <button class="btn btn-ghost btn-sm" id="animStep">خطوة</button>
          <button class="btn btn-ghost btn-sm" id="animReset">من الأول</button>
          <button class="btn btn-ghost btn-sm" id="animNew">مصفوفة جديدة</button>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)">السرعة
            <input type="range" id="animSpeed" min="120" max="1400" value="600" step="60" style="width:110px"></label>
          <span id="animCount" style="font-size:12.5px;color:var(--muted)"></span>
        </div>
        <div id="animBars" style="display:flex;gap:6px;align-items:flex-end;height:180px;padding:8px 0"></div>
        <p id="animMsg" style="margin:14px 0 0;font-size:14px;line-height:1.8;color:#e9e5ff;min-height:44px"></p>
        <div id="animLegend" style="margin-top:10px;font-size:12.5px;color:var(--muted)"></div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="crumb">إيه اللي بتشوفه</div>
        <p style="color:var(--muted);font-size:13.5px;margin:0">العمود البنفسجي هو العنصر اللي بنقارنه دلوقتي، والأخضر اللي وصل مكانه. العدادات تحت بتوريك عدد المقارنات والتبديلات — منها تفهم ليه O(n²) أبطأ من O(n log n).</p>
      </div>
    </section>`;
    const tabs = app.querySelector('#animTabs');
    let cur = 'bubble', frames = [], idx = 0, vals = [];

    Object.keys(ALGOS).forEach((k) => {
      const b = document.createElement('button');
      b.className = 'btn btn-ghost btn-sm';
      b.textContent = ALGOS[k].name;
      b.onclick = () => { cur = k; paintTabs(); reset(); };
      b.dataset.k = k;
      tabs.appendChild(b);
    });
    function paintTabs() {
      [].forEach.call(tabs.children, (b) => { b.className = 'btn btn-sm ' + (b.dataset.k === cur ? 'btn-primary' : 'btn-ghost'); });
    }
    function newArray() {
      vals = [];
      for (let i = 0; i < 12; i++) vals.push(5 + Math.floor(Math.random() * 45));
      if (ALGOS[cur].kind === 'search') vals = vals.slice(0, 10);
    }
    function reset() {
      stop();
      if (!vals.length) newArray();
      const target = ALGOS[cur].kind === 'search' ? vals[Math.floor(Math.random() * vals.length)] : null;
      frames = ALGOS[cur].build(vals, target);
      idx = 0;
      draw();
    }
    function draw() {
      const fr = frames[idx] || frames[frames.length - 1];
      const box = app.querySelector('#animBars');
      const max = Math.max.apply(null, fr.arr);
      box.innerHTML = fr.arr.map((v, i) => {
        const h = Math.round((v / max) * 150) + 18;
        let bg = 'linear-gradient(180deg,#6d5bd0,#4b3fa0)';
        if (fr.hot && fr.hot.indexOf(i) !== -1) bg = 'linear-gradient(180deg,#a78bfa,#7c5cff)';
        if (fr.found === i) bg = 'linear-gradient(180deg,#4ade80,#16a34a)';
        if (fr.done && fr.found === undefined && !fr.target) bg = 'linear-gradient(180deg,#4ade80,#16a34a)';
        return '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px">' +
          '<span style="font-size:11px;color:#cfc9ee">' + v + '</span>' +
          '<div style="width:100%;height:' + h + 'px;border-radius:6px;background:' + bg + '"></div></div>';
      }).join('');
      app.querySelector('#animMsg').textContent = fr.msg;
      app.querySelector('#animCount').textContent = 'مقارنات: ' + (fr.cmp || 0) + ' · تبديلات: ' + (fr.swp || 0) + ' · خطوة ' + (idx + 1) + '/' + frames.length;
      app.querySelector('#animLegend').textContent = ALGOS[cur].kind === 'search' ? 'البحث على عنصر ' + fr.target + ' — المصفوفة مرتبة قبل البحث.' : '';
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } app.querySelector('#animPlay').textContent = 'شغّل'; }
    function play() {
      if (timer) { stop(); return; }
      app.querySelector('#animPlay').textContent = 'وقّف';
      const speed = 1500 - Number(app.querySelector('#animSpeed').value);
      timer = setInterval(() => {
        if (idx >= frames.length - 1) { stop(); return; }
        idx++; draw();
      }, Math.max(120, speed));
    }
    app.querySelector('#animPlay').onclick = play;
    app.querySelector('#animStep').onclick = () => { stop(); if (idx < frames.length - 1) { idx++; draw(); } };
    app.querySelector('#animReset').onclick = reset;
    app.querySelector('#animNew').onclick = () => { stop(); newArray(); reset(); };
    app.querySelector('#animSpeed').oninput = () => { if (timer) { stop(); play(); } };
    paintTabs(); newArray(); reset();
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    if (h.split('/')[0] === 'anim') renderAnim();
  }
  window.addEventListener('hashchange', () => setTimeout(handle, 0));
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="anim"]')) {
      const a = document.createElement('a');
      a.href = '#/anim'; a.dataset.nav = 'anim'; a.textContent = 'حركة الخوارزميات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 420);
})();
