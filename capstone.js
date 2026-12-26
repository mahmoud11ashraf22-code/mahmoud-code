/* MAHMOUD CODE — capstone projects appended to the project-based tracks */
(function () {
  const cap = {
    cpp: {
      id: 'cpp-cap', title: 'مشروع نهاية المسار: آلة حاسبة سطر أوامر', minutes: 25, mode: 'cpp',
      goal: 'تجمع كل اللي اتعلمته في برنامج C++ واحد بيشتغل فعلًا.',
      blocks: [
        { p: '<b>المطلوب:</b> برنامج بيقرا رقمين وعملية (+ - * /) من المستخدم ويطبع الناتج، وبيعيد تاني لحد ما المستخدم يكتب 0.' },
        { list: ['<b>30 نقطة</b> — البرنامج بيترجم ويشتغل من غير أخطاء.', '<b>20</b> — بيقرا المدخلات بـ <code>std::cin</code>.', '<b>20</b> — كل عملية جواها <code>if</code> أو <code>switch</code> ونتيجتها صح.', '<b>15</b> — معالجة القسمة على صفر برسالة مش انهيار.', '<b>15</b> — الحلقة بتقف على 0 وبترجع 0.'] },
        { note: 'التقييم هنا بفحص كودك على الشروط دي. جرّب كمان تشغّله على جهازك أو على onlinegdb لو عايز تشوف الناتج.' },
        { tip: 'اكتب النسخة البسيطة الأول (عمليتين) وبعدين كمّل — مش مطلوب تخلصه من أول مرة.' }
      ],
      task: 'اكتب البرنامج كامل: <code>std::cin</code> للمدخلات، <code>switch</code> أو <code>if/else</code> للعمليات، حماية من القسمة على صفر، وحلقة <code>while</code> بتقف على 0.',
      starter: '#include <iostream>\n\nint main() {\n    // مشروعك هنا\n    return 0;\n}',
      solution: '#include <iostream>\n\nint main() {\n    double a, b;\n    char op;\n    while (true) {\n        std::cin >> a >> op >> b;\n        if (a == 0) break;\n        switch (op) {\n            case \'+\': std::cout << a + b << std::endl; break;\n            case \'-\': std::cout << a - b << std::endl; break;\n            case \'*\': std::cout << a * b << std::endl; break;\n            case \'/\':\n                if (b == 0) std::cout << "القسمة على صفر مش مسموحة" << std::endl;\n                else std::cout << a / b << std::endl;\n                break;\n            default: std::cout << "عملية غير معروفة" << std::endl;\n        }\n    }\n    return 0;\n}',
      hints: ['while (true) و break جوه الشرط.', 'switch على الحرف op.', 'اختبر b == 0 قبل القسمة.'],
      checks: [
        { label: 'بيقرا المدخلات بـ std::cin', must: ['std::cin'] },
        { label: 'فيه switch أو if للعمليات', must: ['switch\\s*\\(|if\\s*\\(\\s*op'] },
        { label: 'بيحمي من القسمة على صفر', must: ['b\\s*==\\s*0'] },
        { label: 'فيه حلقة while', must: ['while\\s*\\('] },
        { label: 'بيرجع 0 في النهاية', must: ['return\\s+0\\s*;'] }
      ]
    },
    ai: {
      id: 'ai-cap', title: 'مشروع نهاية المسار: موديل توقع صغير', minutes: 25, mode: 'python',
      goal: 'تبني موديل كامل: تدريب، توقع، وتقييم — من غير أي مكتبة.',
      blocks: [
        { p: '<b>المطلوب:</b> موديل بيتعلم من بيانات (مساحة → سعر)، بيدرب نفسه، وبيتقيّم على بيانات مشافهاش.' },
        { list: ['<b>30 نقطة</b> — دالة <code>train</code> بترجع (w, b) بعد تدريب حقيقي.', '<b>25</b> — دالة <code>predict</code> بتستخدم الأرقام المتعلمة.', '<b>25</b> — <code>mse</code> بتحسب الخطأ صح.', '<b>20</b> — التقسيم تدريب/اختبار وتقرير الدقة.'] },
        { note: 'لو الخطأ على الاختبار قريب من التدريب، موديلك مش حافظ — ده اللي عايزينه.' },
        { tip: 'ابدأ بمعدل تعلم 0.01 و2000 لفة، وبعدين جرّب تغيّرهم وشوف الخطأ.' }
      ],
      task: 'كمّل <code>fit(xs, ys, epochs=2000, lr=0.01)</code> بترجع <code>(w, b)</code>، و<code>score(xs, ys, w, b)</code> بترجع MSE.',
      starter: 'def fit(xs, ys, epochs=2000, lr=0.01):\n    w, b = 0.0, 0.0\n    # درّب الموديل\n    return w, b\n\ndef score(xs, ys, w, b):\n    # احسب الخطأ\n    pass\n',
      solution: 'def fit(xs, ys, epochs=2000, lr=0.01):\n    w, b = 0.0, 0.0\n    n = len(xs)\n    for _ in range(epochs):\n        dw = db = 0\n        for i in range(n):\n            e = (w * xs[i] + b) - ys[i]\n            dw += e * xs[i]\n            db += e\n        w -= lr * dw / n\n        b -= lr * db / n\n    return w, b\n\ndef score(xs, ys, w, b):\n    total = 0\n    for i in range(len(xs)):\n        d = (w * xs[i] + b) - ys[i]\n        total += d * d\n    return total / len(xs)\n\nw, b = fit([1,2,3,4], [3,5,7,9])\nprint(round(w, 1), round(b, 1), round(score([1,2,3,4], [3,5,7,9], w, b), 2))',
      hints: ['e = (w*x + b) - y', 'w -= lr * dw / n', 'MSE = مجموع المربعات ÷ العدد'],
      checks: [
        { label: 'اتعلم الميل ≈ 2', expr: 'round(fit([1,2,3,4],[3,5,7,9])[0], 1)', expect: 2 },
        { label: 'اتعلم الثابت ≈ 1', expr: 'round(fit([1,2,3,4],[3,5,7,9])[1], 1)', expect: 1 },
        { label: 'الخطأ صغير بعد التدريب', expr: '1 if score([1,2,3,4],[3,5,7,9], *fit([1,2,3,4],[3,5,7,9])) < 1 else 0', expect: 1 }
      ]
    },
    gamedev: {
      id: 'gd-cap', title: 'مشروع نهاية المسار: لعبة قفز صغيرة', minutes: 25, mode: 'js',
      goal: 'تجمع الحلقة والفيزياء والتصادم والنقاط في لعبة واحدة.',
      blocks: [
        { p: '<b>المطلوب:</b> لعبة لاعب بيقفز على منصات، بياخد نقطة لما يلمس عملة، وبيموت لو نزل تحت الأرض.' },
        { list: ['<b>30</b> — تحديث الحالة كل إطار بـ dt.', '<b>25</b> — جاذبية وقفز صح (vy + clamp).', '<b>25</b> — تصادم بيزود النقاط مرة واحدة لكل عملة.', '<b>20</b> — حالة اللعبة (playing/over) وإعادة تشغيل.'] },
        { note: 'اختبر بحالات حدية: عملة اتلمست مرتين، لاعب على حد المنصة بالظبط.' },
        { tip: 'سجّل الحالة في كائن واحد ({player, coins, score, state}) — أسهل في التصحيح.' }
      ],
      task: 'اكتب <code>update(state, dt)</code> بترجع حالة جديدة: اللاعب بيتحرك بالجاذبية، النقاط بتزيد للعملات اللي اتلمست مرة واحدة، والحالة بتبقى over لو نزل تحت الأرض.',
      starter: 'function update(state, dt) {\n  // ارجع حالة جديدة\n}\n',
      solution: 'function update(state, dt) {\n  const p = Object.assign({}, state.player);\n  p.vy += 980 * dt;\n  p.y += p.vy * dt;\n  let score = state.score;\n  const coins = state.coins.map((c) => {\n    if (!c.taken && Math.abs(c.x - p.x) < 12 && Math.abs(c.y - p.y) < 12) { score += 1; return Object.assign({}, c, { taken: true }); }\n    return c;\n  });\n  const dead = p.y > 500;\n  return { player: p, coins: coins, score: score, state: dead ? "over" : state.state };\n}',
      hints: ['اعمل نسخة من اللاعب قبل التعديل.', 'علّم العملة بـ taken عشان متتحسبش مرتين.'],
      checks: [
        { label: 'الجاذبية بتزوّد السرعة', expr: 'update({player:{x:0,y:0,vy:0},coins:[],score:0,state:"playing"}, 0.1).player.vy > 0', expect: true },
        { label: 'العملة بتزود النقطة مرة واحدة', expr: '(() => { const s={player:{x:0,y:0,vy:0},coins:[{x:0,y:0,taken:false}],score:0,state:"playing"}; const a=update(s,0.016); const b=update(a,0.016); return a.score + "," + b.score; })()', expect: '1,1' },
        { label: 'النزول تحت الأرض بينهي اللعبة', expr: 'update({player:{x:0,y:600,vy:0},coins:[],score:0,state:"playing"}, 0.016).state', expect: 'over' }
      ]
    },
    datasci: {
      id: 'ds-cap', title: 'مشروع نهاية المسار: تقرير بيانات كامل', minutes: 25, mode: 'python',
      goal: 'تاخد بيانات خام وتطلع منها تقرير فيه تنظيف وتلخيص وشواذ.',
      blocks: [
        { p: '<b>المطلوب:</b> دالة واحدة بتاخد قائمة صفوف (مدينة، مبلغ) وبترجع تقرير: عدد الصفوف الصالحة، الإجمالي لكل مدينة، الوسيط، والقيم الشاذة.' },
        { list: ['<b>25</b> — تنظيف القيم الناقصة والسالبة.', '<b>25</b> — تجميع صحيح لكل مدينة.', '<b>25</b> — وسيط محسوب صح (فردي وزوجي).', '<b>25</b> — اكتشاف الشواذ وتقرير واضح.'] },
        { note: 'التقرير لازم يبقى قاموس تقدر تطبعه أو تحوله JSON.' },
        { tip: 'اختبر ببيانات فيها None وسالب وقيمة شاذة — لو الكود وقع، يبقى التنظيف ناقص.' }
      ],
      task: 'اكتب <code>report(rows)</code> بترجع قاموس فيه: <code>count</code>، <code>totals</code> (لكل مدينة)، <code>median</code>، و<code>outliers</code>.',
      starter: 'def report(rows):\n    # نظّف، جمّع، احسب، واكشف الشواذ\n    pass\n',
      solution: 'def report(rows):\n    clean = []\n    for city, amount in rows:\n        if city is None or amount is None:\n            continue\n        if not isinstance(amount, (int, float)) or amount < 0:\n            continue\n        clean.append((city, amount))\n    totals = {}\n    for city, amount in clean:\n        totals[city] = totals.get(city, 0) + amount\n    values = sorted(a for _, a in clean)\n    n = len(values)\n    if n == 0:\n        med = 0\n    elif n % 2:\n        med = values[n // 2]\n    else:\n        med = (values[n // 2 - 1] + values[n // 2]) / 2\n    m = sum(values) / n if n else 0\n    var = sum((v - m) ** 2 for v in values) / n if n else 0\n    sd = var ** 0.5\n    outs = [v for v in values if sd and abs(v - m) > 2 * sd]\n    return {"count": n, "totals": totals, "median": med, "outliers": outs}\n\nr = report([("القاهرة", 300), ("أسيوط", 120), ("القاهرة", 200), ("أسيوط", None), ("الجيزة", -5)])\nprint(r["count"], r["totals"], r["median"])',
      hints: ['نظّف الأول وبعدين احسب.', 'الوسيط بيحتاج ترتيب.', 'الشواذ: |v - m| > 2 × الانحراف المعياري.'],
      checks: [
        { label: 'التنظيف شال الفراغات والسالب', expr: 'report([("أ",10),("ب",None),("ج",-1)])["count"]', expect: 1 },
        { label: 'التجميع صح', expr: 'report([("أ",10),("أ",5),("ب",7)])["totals"]["أ"]', expect: 15 },
        { label: 'الوسيط للعدد الزوجي', expr: 'report([("أ",10),("ب",20)])["median"]', expect: 15 },
        { label: 'بيكتشف الشاذ', expr: '1 if 200 in report([("أ",10),("ب",11),("ج",12),("د",13),("ه",14),("و",200)])["outliers"] else 0', expect: 1 }
      ]
    },
    mobile: {
      id: 'mb-cap', title: 'مشروع نهاية المسار: شاشة قائمة وتفاصيل', minutes: 25, mode: 'js',
      goal: 'تبني تدفق تطبيق موبايل كامل: تحميل قائمة، اختيار عنصر، شاشة تفاصيل، ومعالجة الخطأ.',
      blocks: [
        { p: '<b>المطلوب:</b> تطبيق بيعرض دروس، يفتح الدرس، ويحفظ آخر درس اتفتح على الجهاز.' },
        { list: ['<b>25</b> — تحميل القائمة مع حالة تحميل وحالة خطأ.', '<b>25</b> — اختيار عنصر وفتح شاشة تفاصيله بـ id.', '<b>25</b> — حفظ آخر درس (AsyncStorage) واسترجاعه.', '<b>25</b> — قائمة افتراضية بمفاتيح فريدة (keyExtractor).'] },
        { note: 'التقييم على المنطق: حالة الشاشة والتنقل والتخزين — الواجهة بتتكتب بعد كده.' },
        { tip: 'اختبر بحالة «مفيش نت» — لازم الشاشة تعرض رسالة مش تفضل فاضية.' }
      ],
      task: 'اكتب <code>openLesson(state, id)</code> بترجع حالة جديدة فيها <code>route: "lesson"</code> و<code>currentId</code> و<code>lastOpened</code>، و<code>loadFailed(state, error)</code> بترجع حالة فيها رسالة خطأ عربية.',
      starter: 'function openLesson(state, id) {\n\n}\n\nfunction loadFailed(state, error) {\n\n}\n',
      solution: 'function openLesson(state, id) {\n  return Object.assign({}, state, { route: "lesson", currentId: id, lastOpened: id });\n}\n\nfunction loadFailed(state, error) {\n  return Object.assign({}, state, { loading: false, error: "مش قادر أجيب الدروس — اتأكد من النت وجرب تاني" });\n}',
      hints: ['Object.assign عشان تعمل نسخة.', 'الخطأ لازم يبقى نص عربي واضح.'],
      checks: [
        { label: 'الفتح بيغير الشاشة والـ id', expr: 'openLesson({route:"list"}, "js-01").route', expect: 'lesson' },
        { label: 'بيحفظ آخر درس', expr: 'openLesson({route:"list"}, "js-01").lastOpened', expect: 'js-01' },
        { label: 'الخطأ بيظهر برسالة عربية', expr: 'loadFailed({loading:true}, "x").error.indexOf("مش قادر") === 0', expect: true }
      ]
    }
  };
  (window.CURRICULUM || []).forEach(function (t) {
    if (cap[t.id] && !(t.lessons || []).some(function (l) { return l.id === cap[t.id].id; })) {
      t.lessons = (t.lessons || []).concat([cap[t.id]]);
    }
  });
})();
