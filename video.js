/* MAHMOUD CODE — Smart Video Tutor: synced scenes over the lesson audio */
(function () {
  const TUTOR = {
    'fun-01': {
      audio: 'audio/fun-01.ogg',
      scenes: [
        { text: 'أهلاً بيك في أول درس. قبل أي كود، في حاجة أهم: الخوارزمية.', code: '// الخوارزمية = خطوات مرتبة', lang: 'js' },
        { text: 'الخوارزمية يعني خطوات مرتبة. لو مشيت عليها بالترتيب، بتوصل لحل المشكلة. خلاص، مفيش أكتر من كده.', code: '', lang: 'js' },
        { text: 'خد مثال من حياتك: إنت عايز تعمل شاي. الخطوات إيه؟', code: 'function makeTea() {', lang: 'js' },
        { text: 'هات الكوباية، حط فيها الماية، حط السكر، سخّن، حط التفل، استنى دقيقتين. لو عملتهم بترتيب مختلف، هتشرب حاجة تانية خالص.', code: 'function makeTea() {\n  boilWater();\n  addTea();\n  addSugar();\n  wait(2);\n}', lang: 'js' },
        { text: 'البرمجة نفس الفكرة بالظبط. الكمبيوتر مابيفهمش «اعمل شاي» — إنت لازم تقوله كل خطوة، وبالترتيب.', code: 'console.log("هات الكوباية");\nconsole.log("حط الماية");', lang: 'js' },
        { text: 'فخد القاعدة دي معاك: لو مش قادر تشرح المشكلة لصاحبك خطوة خطوة، مش هتقدر تكتبها للكمبيوتر.', code: '// القاعدة: خطوات واضحة قبل أي كود', lang: 'js' },
        { text: 'وعشان كده، قبل ما تكتب أي كود، اكتب الخطوات بالعربي العادي. بعدها بس حوّل كل خطوة لسطر كود.', code: '// 1) اكتب الخطوات\n// 2) حوّل كل خطوة لسطر كود', lang: 'js' }
      ],
      summary: ['الخوارزمية = خطوات مرتبة بتوصل لحل.', 'الكمبيوتر بينفّذ اللي بتقوله بالترتيب، مش اللي في دماغك.', 'اكتب الخطوات بالعربي قبل الكود.'],
      quiz: {
        q: 'إيه أول حاجة تعملها قبل ما تكتب أي كود؟',
        opts: ['تكتب خطوات الحل بالعربي', 'تفتح المحرر وتكتب على طول', 'تدور على مكتبة جاهزة'],
        a: 0,
        why: 'الخطوات الأول، وبعدها الكود. ده اللي بيوفر عليك أغلب الأخطاء.'
      }
    }
  };
  window.TUTOR = TUTOR;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* --- generic builder: any lesson that has narration audio gets a smart video --- */
  function stripTags(h) {
    return String(h == null ? '' : h)
      .replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function splitLong(t, max) {
    const out = [];
    String(t).replace(/([.!؟])\s+/g, '$1\u0001').split('\u0001').forEach(function (part) {
      const words = part.trim().split(/\s+/).filter(Boolean);
      if (words.length <= max) { if (words.length) out.push(words.join(' ')); return; }
      for (let i = 0; i < words.length; i += max) out.push(words.slice(i, i + max).join(' '));
    });
    return out;
  }
  function findLesson(id) {
    const cur = window.CURRICULUM || [];
    for (let i = 0; i < cur.length; i++) {
      const ls = (cur[i] && cur[i].lessons) || [];
      for (let k = 0; k < ls.length; k++) if (ls[k] && ls[k].id === id) return ls[k];
    }
    return null;
  }
  function autoConf(id) {
    const les = findLesson(id);
    if (!les) return null;
    const scenes = [];
    const push = function (text, code) { if (text || code) scenes.push({ text: text || '', code: code || '' }); };
    const firstCode = (function () {
      const bs = les.blocks || [];
      for (let i = 0; i < bs.length; i++) if (bs[i] && bs[i].code) return bs[i].code;
      return '';
    })();
    const head = [stripTags(les.title || ''), stripTags(les.goal || '')].filter(Boolean).join(' — ');
    if (head) scenes.push({ text: head, code: firstCode });
    (les.blocks || []).forEach(function (b) {
      if (b.p) splitLong(stripTags(b.p), 26).forEach(function (t) { push(t, ''); });
      (b.list || []).forEach(function (li) { splitLong(stripTags(li), 26).forEach(function (t) { push(t, ''); }); });
      if (b.note) push('ملاحظة: ' + stripTags(b.note), '');
      if (b.tip) push('نصيحة: ' + stripTags(b.tip), '');
      if (b.code) push('الكود ده بيوضّح الفكرة:', b.code);
    });
    if (les.task) push('المطلوب منك: ' + stripTags(les.task), '');
    if (!scenes.length) return null;
    if (scenes.length < 3) return null;
    const merged = [];
    for (let i = 0; i < scenes.length; i++) {
      const sc = scenes[i];
      const words = (sc.text || '').trim().split(/\s+/).filter(Boolean).length;
      if (!sc.code && words < 8 && i < scenes.length - 1 && !scenes[i + 1].code) {
        scenes[i + 1] = { text: (sc.text + ' ' + scenes[i + 1].text).trim(), code: scenes[i + 1].code };
        continue;
      }
      merged.push(sc);
    }
    scenes.length = 0;
    merged.forEach(function (x) { scenes.push(x); });
    if (scenes.length > 28) {
      const keep = [];
      const step = scenes.length / 28;
      for (let i = 0; i < 28; i++) keep.push(scenes[Math.floor(i * step)]);
      scenes.length = 0;
      keep.forEach(function (x) { scenes.push(x); });
    }
    const summary = [];
    if (les.goal) summary.push(stripTags(les.goal));
    (les.checks || []).slice(0, 3).forEach(function (c) { if (c && c.label) summary.push(stripTags(c.label)); });
    if (!summary.length && les.task) summary.push(stripTags(les.task));
    return { scenes: scenes, summary: summary, quiz: null };
  }
  function isolateAr(html) {
    return String(html).replace(/[\u0600-\u06FF](?:[\u0600-\u06FF\s.,،؛:!؟()0-9A-Za-z_'"\-]*[\u0600-\u06FF])?/g, function (m) {
      return '<bdi dir="rtl">' + m + '</bdi>';
    });
  }
  function hl(code) {
    const parts = code.split(/(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|\b(?:function|const|let|var|return|if|else|for|while|console)\b|\b\d+\b)/g);
    return parts.map(function (tok) {
      if (!tok) return '';
      if (tok.indexOf('//') === 0) return '<span class="tk-cm">' + esc(tok) + '</span>';
      if (tok.charAt(0) === '"') return '<span class="tk-str">' + esc(tok) + '</span>';
      if (/^\d+$/.test(tok)) return '<span class="tk-num">' + esc(tok) + '</span>';
      if (/^(function|const|let|var|return|if|else|for|while|console)$/.test(tok)) return '<span class="tk-kw">' + esc(tok) + '</span>';
      return esc(tok);
    }).join('');
  }

  function mount() {
    const app = document.getElementById('app');
    if (!app) return;
    const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    if (!m) return;
    const id = m[1].toLowerCase();
    if (app.querySelector('#tutorBox')) return;
    const conf = TUTOR[id] || autoConf(id);
    if (!conf || !conf.scenes || !conf.scenes.length) return;
    /* no narration text left in the bundle (stripped content): the scenes player owns this lesson */
    if (!conf.scenes.some(function (s) { return String((s && s.text) || '').trim().length > 12; })) return;
    const audio0 = document.getElementById('auEl');
    const audioSrc = (window.LESSON_AUDIO || {})[id];
    if (!audio0 && !audioSrc) return;

    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'tutorBox';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div class="tutor-head">
        <div>
          <div class="crumb">🎬 الدرس بالفيديو</div>
          <p>شرح متزامن مع الصوت: الكلام بيتكتب مع النطق، والكود بيتكتب حرف حرف.</p>
        </div>
        <button class="btn btn-ghost btn-sm" id="tuHide">أقرأ بس</button>
      </div>
      <div class="tutor-stage">
        <div class="tutor-code"><div class="tc-bar"><span class="dots"><i></i><i></i><i></i></span><span class="file-name">script.js</span></div><pre id="tuCode" dir="ltr" style="text-align:left"></pre></div>
        <div class="tutor-text"><div id="tuText"></div></div>
      </div>
      <div class="tutor-ctrl">
        <button class="btn btn-primary btn-sm" id="tuPlay">▶ شغّل</button>
        <button class="btn btn-ghost btn-sm" id="tuPrev">‹</button>
        <button class="btn btn-ghost btn-sm" id="tuNext">›</button>
        <span id="tuScene" class="tu-meta">مشهد 1/7</span>
        <input type="range" id="tuSeek" min="0" max="100" value="0" step="0.5">
        <button class="btn btn-ghost btn-sm" id="tuSpeed">1×</button>
      </div>
      <div id="tuEnd" class="tutor-end" hidden></div>`;
    const audioCard = document.getElementById('audioBox');
    if (audioCard && audioCard.parentNode === app) audioCard.insertAdjacentElement('beforebegin', card);
    else app.insertBefore(card, app.firstChild);
    const audio = audio0 || (function () {
      const a = document.createElement('audio');
      a.id = 'tuAudio'; a.preload = 'metadata'; a.src = audioSrc; a.style.display = 'none';
      card.appendChild(a);
      return a;
    })();

    const codeEl = card.querySelector('#tuCode');
    const textEl = card.querySelector('#tuText');
    const seek = card.querySelector('#tuSeek');
    const sceneLbl = card.querySelector('#tuScene');
    const playBtn = card.querySelector('#tuPlay');
    const speedBtn = card.querySelector('#tuSpeed');
    const endBox = card.querySelector('#tuEnd');
    const speeds = [1, 1.25, 1.5];
    let si = 0, shown = -1, endShown = false, lastCode = '';

    const weights = conf.scenes.map((s) => Math.max(6, s.text.split(/\s+/).length));
    const totalW = weights.reduce((a, b) => a + b, 0);

    function sceneAt(t, dur) {
      const pos = (t / (dur || 1)) * totalW;
      let acc = 0;
      for (let i = 0; i < weights.length; i++) {
        acc += weights[i];
        if (pos <= acc || i === weights.length - 1) {
          const start = (acc - weights[i]) / totalW * dur;
          const len = weights[i] / totalW * dur;
          return { i: i, p: Math.max(0, Math.min(1, (t - start) / (len || 1))) };
        }
      }
      return { i: 0, p: 0 };
    }

    function paint() {
      const dur = audio.duration || 66;
      const t = audio.currentTime;
      const sc = sceneAt(t, dur);
      const scene = conf.scenes[sc.i];
      if (sc.i !== shown) {
        shown = sc.i;
        sceneLbl.textContent = 'مشهد ' + (sc.i + 1) + '/' + conf.scenes.length;
        const words = scene.text.split(/\s+/);
        textEl.innerHTML = words.map((w, i) => '<span class="tu-w" data-i="' + i + '">' + w + '</span>').join(' ');
        textEl.dataset.n = String(words.length);
        const code = scene.code || '';
        if (code) lastCode = code;
        codeEl.dataset.full = code || lastCode;
      }
      const words = textEl.querySelectorAll('.tu-w');
      const n = words.length;
      const upto = Math.round(sc.p * n);
      words.forEach((w, i) => { w.className = 'tu-w' + (i < upto ? ' on' : ''); });
      const full = codeEl.dataset.full || '';
      const started = (audio.currentTime || 0) > 0.2;
      const chars = started ? Math.round(sc.p * full.length) : full.length;
      const partial = full.slice(0, chars);
      codeEl.innerHTML = isolateAr(hl(partial)) + '<span class="tu-caret"></span>';
      if (audio.duration) seek.value = String((t / audio.duration) * 100);
      if (audio.duration && audio.currentTime >= audio.duration - 0.25 && !endShown) showEnd();
    }

    function showEnd() {
      endShown = true;
      playBtn.textContent = '↻ من الأول';
      endBox.hidden = false;
      const sum = (conf.summary || []).map((s) => '<li>' + s + '</li>').join('');
      endBox.innerHTML = (sum ? '<div class="crumb">ملخص سريع</div><ul>' + sum + '</ul>' : '') +
        (conf.quiz ? '<div class="tu-quiz"><b>' + conf.quiz.q + '</b><div class="tu-opts">' +
          conf.quiz.opts.map((o, i) => '<button class="btn btn-ghost btn-sm" data-o="' + i + '">' + o + '</button>').join('') +
          '</div><div id="tuA" class="tu-ans"></div></div>' : '');
      endBox.querySelectorAll('[data-o]').forEach((b) => {
        b.onclick = () => {
          const ok = Number(b.dataset.o) === conf.quiz.a;
          const ans = endBox.querySelector('#tuA');
          ans.innerHTML = ok
            ? '<span class="ok">صح — ' + conf.quiz.why + '</span>'
            : '<span class="no">مش دقيق. ' + conf.quiz.why + '</span>';
          try { localStorage.setItem('mc_tutor_' + id, String(Date.now())); } catch (e) {}
        };
      });
    }

    playBtn.onclick = () => {
      if (endShown && audio.currentTime >= (audio.duration || 0) - 0.3) {
        audio.currentTime = 0; endShown = false; endBox.hidden = true; shown = -1;
      }
      if (audio.paused) { audio.play(); playBtn.textContent = '⏸ وقّف'; }
      else { audio.pause(); playBtn.textContent = '▶ كمّل'; }
    };
    card.querySelector('#tuPrev').onclick = () => {
      const dur = audio.duration || 66;
      const cur = sceneAt(audio.currentTime, dur).i;
      const acc = weights.slice(0, Math.max(0, cur)).reduce((a, b) => a + b, 0);
      audio.currentTime = (acc / totalW) * dur;
      shown = -1; paint();
    };
    card.querySelector('#tuNext').onclick = () => {
      const dur = audio.duration || 66;
      const cur = sceneAt(audio.currentTime, dur).i;
      const acc = weights.slice(0, Math.min(weights.length, cur + 1)).reduce((a, b) => a + b, 0);
      audio.currentTime = (acc / totalW) * dur;
      shown = -1; paint();
    };
    seek.oninput = () => { if (audio.duration) { audio.currentTime = (Number(seek.value) / 100) * audio.duration; shown = -1; paint(); } };
    speedBtn.onclick = () => {
      si = (si + 1) % speeds.length;
      audio.playbackRate = speeds[si];
      speedBtn.textContent = speeds[si] + '×';
    };
    if (!conf.scenes.some(function (x) { return !!x.code; })) {
      const stage = card.querySelector('.tutor-stage');
      const codeCard = card.querySelector('.tutor-code');
      if (codeCard) codeCard.remove();
      if (stage) stage.style.gridTemplateColumns = '1fr';
    }
    const abox = document.getElementById('audioBox');
    if (abox) abox.style.display = 'none';
    card.querySelector('#tuHide').onclick = () => {
      card.remove();
      if (abox) abox.style.display = '';
    };

    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('ended', showEnd);
    audio.addEventListener('play', () => { playBtn.textContent = '⏸ وقّف'; });
    audio.addEventListener('pause', () => { if (!endShown) playBtn.textContent = '▶ كمّل'; });
    audio.addEventListener('loadedmetadata', () => { shown = -1; paint(); });
    paint();
  }

  window.addEventListener('hashchange', () => { [60, 200, 500, 1100, 2000].forEach((t) => setTimeout(mount, t)); });
  [400, 900, 1600, 2600, 4200].forEach((t) => setTimeout(mount, t));
  /* watchdog: the lesson view re-renders and can wipe the card — put it back */
  setInterval(() => { try { mount(); } catch (e) {} }, 2500);
})();
