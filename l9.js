window.CURRICULUM.push({
  id: 'uiux', title: 'UI/UX', subtitle: 'تصميم بيخلي المستخدم يوصل لحاجته', ico: '✏️', color: '#ff7ac6',
  desc: 'الفرق بين شاشة حلوة وشاشة بتشتغل: تباين مقروء، مسافات منطقية، رحلة واضحة، ونماذج بتقول للمستخدم إيه الغلط. هتكتب القواعد كود وتقيسها.',
  lessons: [
    {
      id: 'ux-01', title: 'إيه اللي يخلي الشاشة مفهومة', minutes: 8, mode: 'js',
      goal: 'تفحص أي شاشة بالعناصر اللي لازم تكون موجودة.',
      blocks: [
        { p: 'الشاشة المفهومة بتجاوب 3 أسئلة فورًا: أنا فين؟ إيه اللي أقدر أعمله؟ إيه اللي هيحصل بعد كده؟' },
        { code: 'const screen = {\n  title: "تسجيل الدخول",\n  primaryAction: "دخول",\n  fields: ["البريد", "كلمة السر"],\n  errorHelp: "نسيت كلمة السر؟"\n};' },
        { list: ['عنوان واضح في الأعلى.', 'زرار أساسي واحد بس لكل شاشة.', 'مخرج لو المستخدم اتزنق (مساعدة أو رجوع).'] },
        { tip: 'لو محتاج تشرح الشاشة لحد، يبقى الشاشة نفسها محتاجة تعديل.' }
      ],
      task: 'اكتب <code>audit(screen)</code> بترجع مصفوفة المشاكل: <code>"عنوان ناقص"</code> لو مفيش title، <code>"زرار أساسي ناقص"</code> لو مفيش primaryAction، <code>"مفيش مخرج"</code> لو مفيش errorHelp ولا back.',
      starter: 'function audit(screen) {\n\n}\n',
      solution: 'function audit(screen) {\n  const out = [];\n  if (!screen.title) out.push("عنوان ناقص");\n  if (!screen.primaryAction) out.push("زرار أساسي ناقص");\n  if (!screen.errorHelp && !screen.back) out.push("مفيش مخرج");\n  return out;\n}',
      hints: ['اجمع المشاكل في مصفوفة.', 'اختبر كل شرط لوحده.'],
      checks: [
        { label: 'شاشة كاملة = مفيش مشاكل', expr: 'JSON.stringify(audit({title:"دخول",primaryAction:"دخول",errorHelp:"مساعدة"}))', expect: '[]' },
        { label: 'بيكتشف العنوان الناقص', expr: 'audit({primaryAction:"دخول",errorHelp:"مساعدة"})[0]', expect: 'عنوان ناقص' },
        { label: 'بيكتشف إن مفيش مخرج', expr: 'audit({title:"x",primaryAction:"y"}).length', expect: 1 }
      ]
    },
    {
      id: 'ux-02', title: 'التباين والقراءة', minutes: 9, mode: 'js',
      goal: 'تحسب تباين لونين وتعرف مقروء ولا لأ.',
      blocks: [
        { p: 'معيار WCAG بيطلب نسبة تباين 4.5:1 على الأقل للنص العادي، و3:1 للنص الكبير.' },
        { code: 'function lum(hex) {\n  const c = [1,3,5].map((i) => parseInt(hex.substr(i,2),16)/255)\n    .map((v) => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));\n  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];\n}\n\nfunction contrast(a, b) {\n  const la = lum(a), lb = lum(b);\n  return (Math.max(la,lb) + 0.05) / (Math.min(la,lb) + 0.05);\n}' },
        { list: ['الرقم 4.5 هو الحد الأدنى للنص العادي.', 'الأبيض على الأسود = 21:1 (أقصى تباين).', 'الرمادي الفاتح على أبيض أشهر خطأ في التصميم.'] },
        { warn: 'التباين الضعيف مش مشكلة جمالية — بيخلي ناس كتير متقدرش تقرا.' }
      ],
      task: 'اكتب <code>contrast(a, b)</code> بترجع نسبة التباين بين لونين hex، و<code>readable(ratio, big)</code> بترجع true لو النسبة كفاية (4.5 عادي، 3 للنص الكبير).',
      starter: 'function lum(hex) {\n  const c = [1,3,5].map((i) => parseInt(hex.substr(i,2),16)/255)\n    .map((v) => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));\n  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];\n}\n\nfunction contrast(a, b) {\n\n}\n\nfunction readable(ratio, big) {\n\n}\n',
      solution: 'function lum(hex) {\n  const c = [1,3,5].map((i) => parseInt(hex.substr(i,2),16)/255)\n    .map((v) => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));\n  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];\n}\n\nfunction contrast(a, b) {\n  const la = lum(a), lb = lum(b);\n  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);\n}\n\nfunction readable(ratio, big) {\n  return ratio >= (big ? 3 : 4.5);\n}',
      hints: ['(الأكبر + 0.05) ÷ (الأصغر + 0.05)', 'readable بتقارن بالحد المناسب.'],
      checks: [
        { label: 'أبيض على أسود = 21', expr: 'Math.round(contrast("#ffffff", "#000000"))', expect: 21 },
        { label: 'رمادي فاتح على أبيض ضعيف', expr: 'readable(contrast("#aaaaaa", "#ffffff"), false)', expect: false },
        { label: 'أسود على أبيض مقروء', expr: 'readable(contrast("#000000", "#ffffff"), false)', expect: true }
      ]
    },
    {
      id: 'ux-03', title: 'المسافات والخطوط', minutes: 8, mode: 'js',
      goal: 'تبني مقياس مسافات ومقياس خطوط ثابتين.',
      blocks: [
        { p: 'التصميم المرتب بيستخدم سلّم ثابت: مسافات من مضاعفات 4، وخطوط بنسب ثابتة (1.25 أو 1.333).' },
        { code: 'const space = (n) => n * 4;      // 4, 8, 12, 16…\nconst type = (base, step, ratio = 1.25) => Math.round(base * Math.pow(ratio, step));' },
        { list: ['مسافة واحدة للعناصر القريبة، وضعفها بين الأقسام.', 'مش أكتر من 3 أحجام خطوط في الشاشة.', 'التباعد المنتظم بيبان احترافي أكتر من أي زخرفة.' ] },
        { tip: 'لو محتاج رقم عشوائي زي 13px، يبقى السلّم عندك مش مظبوط.' }
      ],
      task: 'اكتب <code>space(n)</code> = n × 4، و<code>typeScale(base, steps)</code> بترجع مصفوفة أحجام بتبدأ من base ونسبة 1.25 لكل خطوة (مقرّبة).',
      starter: 'function space(n) {\n\n}\n\nfunction typeScale(base, steps) {\n\n}\n',
      solution: 'function space(n) {\n  return n * 4;\n}\n\nfunction typeScale(base, steps) {\n  const out = [];\n  for (let i = 0; i < steps; i++) out.push(Math.round(base * Math.pow(1.25, i)));\n  return out;\n}',
      hints: ['space = n * 4', 'typeScale بلفة من 0 لـ steps-1.'],
      checks: [
        { label: 'مسافة 3 = 12', expr: 'space(3)', expect: 12 },
        { label: 'سلّم من 16 لـ 3 خطوات', expr: 'JSON.stringify(typeScale(16, 3))', expect: '[16,20,25]' },
        { label: 'خطوة واحدة = الأساس', expr: 'typeScale(14, 1)[0]', expect: 14 }
      ]
    },
    {
      id: 'ux-04', title: 'رحلة المستخدم', minutes: 9, mode: 'js',
      goal: 'تتأكد إن كل خطوة في الرحلة ليها رجوع ومخرج.',
      blocks: [
        { p: 'الرحلة هي المسار من أول نية المستخدم لحد ما يوصل لحاجته. كل خطوة لازم يكون فيها: هدف واضح، رجوع، وبديل لو حصل خطأ.' },
        { code: 'const flow = [\n  { step: "الرئيسية", back: null },\n  { step: "اختار مسار", back: "الرئيسية" },\n  { step: "الدرس", back: "اختار مسار" }\n];' },
        { list: ['أول خطوة مسموح إنها من غير رجوع.', 'أي خطوة تانية لازم ليها back.', 'لو خطوة فيها دفع أو إرسال، لازم شاشة تأكيد.' ] },
        { warn: 'خطوة من غير رجوع بتحبس المستخدم — وده أكبر سبب لتسريب الناس.' }
      ],
      task: 'اكتب <code>brokenSteps(flow)</code> بترجع أسماء الخطوات اللي مش أول خطوة ومعاها مفيش back.',
      starter: 'function brokenSteps(flow) {\n\n}\n',
      solution: 'function brokenSteps(flow) {\n  const out = [];\n  flow.forEach((s, i) => { if (i > 0 && !s.back) out.push(s.step); });\n  return out;\n}',
      hints: ['ابدأ من المؤشر 1 مش 0.'],
      checks: [
        { label: 'رحلة سليمة = مفيش مشاكل', expr: 'JSON.stringify(brokenSteps([{step:"أ",back:null},{step:"ب",back:"أ"}]))', expect: '[]' },
        { label: 'بيكتشف الخطوة المحبوسة', expr: 'brokenSteps([{step:"أ"},{step:"ب"},{step:"ج",back:"ب"}])[0]', expect: 'ب' }
      ]
    },
    {
      id: 'ux-05', title: 'النماذج والأخطاء', minutes: 9, mode: 'js',
      goal: 'تكتب رسائل خطأ بتقول للمستخدم يعمل إيه.',
      blocks: [
        { p: 'رسالة الخطأ الحلوة بتقول: إيه الغلط، فين، وإزاي يتصلح. «خطأ في الإدخال» مش رسالة.' },
        { code: 'function validateEmail(v) {\n  if (!v) return "اكتب بريدك الإلكتروني";\n  if (v.indexOf("@") < 1 || v.indexOf(".") < 0) return "البريد لازم يكون بالشكل name@site.com";\n  return null;   // مفيش خطأ\n}' },
        { list: ['التحقق عند الخروج من الحقل، مش مع كل حرف.', 'رسالة واحدة واضحة تحت الحقل نفسه.', 'الحقل الغلطان يتعلّم بلون + نص، مش لون بس.' ] },
        { tip: 'قبل ما ترفض إدخال، اسأل: هل ده شرط حقيقي ولا تعقيد زيادة؟' }
      ],
      task: 'اكتب <code>validatePassword(v)</code> بترجع رسالة الخطأ أو <code>null</code>: أقل من 8 حروف → «كلمة السر 8 حروف على الأقل»، من غير رقم → «لازم فيها رقم»، غير كده null.',
      starter: 'function validatePassword(v) {\n\n}\n',
      solution: 'function validatePassword(v) {\n  if (!v || v.length < 8) return "كلمة السر 8 حروف على الأقل";\n  if (!/[0-9]/.test(v)) return "لازم فيها رقم";\n  return null;\n}',
      hints: ['شوف الطول الأول.', 'استخدم تعبير نمطي للأرقام.'],
      checks: [
        { label: 'قصيرة = رسالة الطول', expr: 'validatePassword("abc")', expect: 'كلمة السر 8 حروف على الأقل' },
        { label: 'من غير رقم = رسالة الرقم', expr: 'validatePassword("abcdefghi")', expect: 'لازم فيها رقم' },
        { label: 'سليمة = null', expr: 'validatePassword("abcdefg1")', expect: null }
      ]
    },
    {
      id: 'ux-06', title: 'اختبار قابلية الاستخدام', minutes: 9, mode: 'js',
      goal: 'تقيس إذا كان التصميم شغال ولا لأ بأرقام.',
      blocks: [
        { p: 'اختبار بسيط: 5 مستخدمين، مهمة واحدة، وشوف كام واحد خلصها من غير مساعدة. النسبة دي أهم من رأيهم في الألوان.' },
        { code: 'const runs = [true, true, false, true, false];\nconst success = runs.filter(Boolean).length / runs.length;   // 0.6\n// أقل من 0.7 = التصميم محتاج تعديل قبل النشر' },
        { list: ['مهمة واحدة محددة لكل جلسة.', 'سجّل الوقت وعدد المرات اللي اتلخبطوا فيها.', 'المشكلة اللي اتكررت مع أكتر من واحد = أولوية عالية.' ] },
        { warn: 'اسأل «إيه اللي كنت متوقع تلاقيه هنا؟» مش «عجبك التصميم؟».' }
      ],
      task: 'اكتب <code>successRate(runs)</code> بترجع نسبة النجاح، و<code>verdict(rate)</code> بترجع <code>"مناسب"</code> لو ≥ 0.7 و<code>"محتاج تعديل"</code> غير كده.',
      starter: 'function successRate(runs) {\n\n}\n\nfunction verdict(rate) {\n\n}\n',
      solution: 'function successRate(runs) {\n  if (!runs.length) return 0;\n  return runs.filter(Boolean).length / runs.length;\n}\n\nfunction verdict(rate) {\n  return rate >= 0.7 ? "مناسب" : "محتاج تعديل";\n}',
      hints: ['filter(Boolean).length / length', 'قارن بـ 0.7'],
      checks: [
        { label: '3 من 5 = 0.6', expr: 'successRate([true,true,false,true,false])', expect: 0.6 },
        { label: '0.6 محتاج تعديل', expr: 'verdict(0.6)', expect: 'محتاج تعديل' },
        { label: '0.8 مناسب', expr: 'verdict(0.8)', expect: 'مناسب' }
      ]
    }
  ]
});
