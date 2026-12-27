window.CURRICULUM.push({
  id: 'uiux', title: 'UI/UX', subtitle: 'تصميم بيخلي المستخدم يوصل لحاجته', ico: '✏️', color: '#ff7ac6',
  desc: 'الفرق بين شاشة حلوة وشاشة بتشتغل: تباين مقروء، مسافات منطقية، رحلة واضحة، ونماذج بتقول للمستخدم إيه الغلط. هتكتب القواعد كود وتقيسها.',
  lessons: [
    {
      id: 'ux-01', title: 'إيه اللي يخلي الشاشة مفهومة', minutes: 8, mode: 'js',
      goal: 'تفحص أي شاشة بالعناصر اللي لازم تكون موجودة.',
      blocks: [],
      task: 'اكتب <code>audit(screen)</code> بترجع مصفوفة المشاكل: <code>"missing title"</code> لو nothing title، <code>"primary button missing"</code> لو nothing primaryAction، <code>"no way out"</code> لو nothing errorHelp ولا back.',
      starter: 'function audit(screen) {\n\n}\n',
      solution: 'function audit(screen) {\n  const out = [];\n  if (!screen.title) out.push("missing title");\n  if (!screen.primaryAction) out.push("primary button missing");\n  if (!screen.errorHelp && !screen.back) out.push("no way out");\n  return out;\n}',
      hints: ['اجمع المشاكل في مصفوفة.', 'اختبر كل شرط لوحده.'],
      checks: [
        { label: 'شاشة كاملة = nothing مشاكل', expr: 'JSON.stringify(audit({title:"دخول",primaryAction:"دخول",errorHelp:"مساعدة"}))', expect: '[]' },
        { label: 'بيكتشف العنوان الناقص', expr: 'audit({primaryAction:"دخول",errorHelp:"مساعدة"})[0]', expect: 'missing title' },
        { label: 'بيكتشف إن no way out', expr: 'audit({title:"x",primaryAction:"y"}).length', expect: 1 }
      ]
    },
    {
      id: 'ux-02', title: 'التباين والقراءة', minutes: 9, mode: 'js',
      goal: 'تحسب تباين لونين وتعرف مقروء ولا لأ.',
      blocks: [],
      task: 'اكتب <code>contrast(a, b)</code> بترجع نسبة التباين بين لونين hex، و<code>readable(ratio, big)</code> بترجع true لو النسبة كفاية (4.5 عادي، 3 للنص الكبير).',
      starter: 'function lum(hex) {\n  const c = [1,3,5].map((i) => parseInt(hex.substr(i,2),16)/255)\n    .map((v) => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));\n  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];\n}\n\nfunction contrast(a, b) {\n\n}\n\nfunction readable(ratio, big) {\n\n}\n',
      solution: 'function lum(hex) {\n  const c = [1,3,5].map((i) => parseInt(hex.substr(i,2),16)/255)\n    .map((v) => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));\n  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];\n}\n\nfunction contrast(a, b) {\n  const la = lum(a), lb = lum(b);\n  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);\n}\n\nfunction readable(ratio, big) {\n  return ratio >= (big ? 3 : 4.5);\n}',
      hints: ['(الأكبر + 0.05) ÷ (الأصغر + 0.05)', 'readable بتقارن بالحد المناسب.'],
      checks: [
        { label: 'أبيض على أسود = 21', expr: 'Math.round(contrast("#ffffff", "#000000"))', expect: 21 },
        { label: 'رمادي فاتح على أبيض Weak', expr: 'readable(contrast("#aaaaaa", "#ffffff"), false)', expect: false },
        { label: 'أسود على أبيض مقروء', expr: 'readable(contrast("#000000", "#ffffff"), false)', expect: true }
      ]
    },
    {
      id: 'ux-03', title: 'المسافات والخطوط', minutes: 8, mode: 'js',
      goal: 'تبني مقياس مسافات ومقياس خطوط ثابتين.',
      blocks: [],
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
      blocks: [],
      task: 'اكتب <code>brokenSteps(flow)</code> بترجع أسماء الخطوات اللي مش أول خطوة ومعاها nothing back.',
      starter: 'function brokenSteps(flow) {\n\n}\n',
      solution: 'function brokenSteps(flow) {\n  const out = [];\n  flow.forEach((s, i) => { if (i > 0 && !s.back) out.push(s.step); });\n  return out;\n}',
      hints: ['ابدأ من المؤشر 1 مش 0.'],
      checks: [
        { label: 'رحلة سليمة = nothing مشاكل', expr: 'JSON.stringify(brokenSteps([{step:"أ",back:null},{step:"ب",back:"أ"}]))', expect: '[]' },
        { label: 'بيكتشف الخطوة المحبوسة', expr: 'brokenSteps([{step:"أ"},{step:"ب"},{step:"ج",back:"ب"}])[0]', expect: 'ب' }
      ]
    },
    {
      id: 'ux-05', title: 'النماذج والأخطاء', minutes: 9, mode: 'js',
      goal: 'تكتب رسائل خطأ بتقول للمستخدم يعمل إيه.',
      blocks: [],
      task: 'اكتب <code>validatePassword(v)</code> بترجع رسالة الخطأ أو <code>null</code>: أقل من 8 حروف → «password must be at least 8 characters»، من غير رقم → «must contain a number»، غير كده null.',
      starter: 'function validatePassword(v) {\n\n}\n',
      solution: 'function validatePassword(v) {\n  if (!v || v.length < 8) return "password must be at least 8 characters";\n  if (!/[0-9]/.test(v)) return "must contain a number";\n  return null;\n}',
      hints: ['شوف الطول الأول.', 'استخدم تعبير نمطي للأرقام.'],
      checks: [
        { label: 'قصيرة = رسالة الطول', expr: 'validatePassword("abc")', expect: 'password must be at least 8 characters' },
        { label: 'من غير رقم = رسالة الرقم', expr: 'validatePassword("abcdefghi")', expect: 'must contain a number' },
        { label: 'سليمة = null', expr: 'validatePassword("abcdefg1")', expect: null }
      ]
    },
    {
      id: 'ux-06', title: 'اختبار قابلية الاستخدام', minutes: 9, mode: 'js',
      goal: 'تقيس إذا كان التصميم شغال ولا لأ بأرقام.',
      blocks: [],
      task: 'اكتب <code>successRate(runs)</code> بترجع نسبة النجاح، و<code>verdict(rate)</code> بترجع <code>"good"</code> لو ≥ 0.7 و<code>"needs work"</code> غير كده.',
      starter: 'function successRate(runs) {\n\n}\n\nfunction verdict(rate) {\n\n}\n',
      solution: 'function successRate(runs) {\n  if (!runs.length) return 0;\n  return runs.filter(Boolean).length / runs.length;\n}\n\nfunction verdict(rate) {\n  return rate >= 0.7 ? "good" : "needs work";\n}',
      hints: ['filter(Boolean).length / length', 'قارن بـ 0.7'],
      checks: [
        { label: '3 من 5 = 0.6', expr: 'successRate([true,true,false,true,false])', expect: 0.6 },
        { label: '0.6 محتاج تعديل', expr: 'verdict(0.6)', expect: 'محتاج تعديل' },
        { label: '0.8 مناسب', expr: 'verdict(0.8)', expect: 'مناسب' }
      ]
    }
  ]
});
