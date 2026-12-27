window.CURRICULUM.push({
  id: 'mobile', title: 'تطوير الموبايل', subtitle: 'تطبيق واحد لآيفون وأندرويد', ico: '📱', color: '#22e1ff',
  desc: 'React Native بيكتب تطبيقات موبايل بجافاسكريبت. هنا هتفهم الفرق عن الويب، الشاشات والتنقل، التخزين، والاتصال بالـ API — بكود حقيقي ومتحقق.',
  lessons: [
    {
      id: 'mb-01', title: 'إزاي تطبيق الموبايل شغال', minutes: 8, mode: 'js',
      goal: 'تفهم الفرق بين تطبيق ويب وتطبيق موبايل أصلي.',
      blocks: [],
      task: 'اكتب <code>layoutFor(width)</code> بترجع <code>"mobile"</code> لو العرض أقل من 600، و<code>"tablet"</code> لو أقل من 1024، و<code>"desktop"</code> غير كده.',
      starter: 'function layoutFor(width) {\n\n}\n',
      solution: 'function layoutFor(width) {\n  if (width < 600) return "mobile";\n  if (width < 1024) return "tablet";\n  return "desktop";\n}',
      hints: ['قارن بالترتيب من الأصغر للأكبر.'],
      checks: [
        { label: 'موبايل 390', expr: 'layoutFor(390)', expect: 'mobile' },
        { label: 'تابلت 820', expr: 'layoutFor(820)', expect: 'tablet' },
        { label: 'لابتوب 1280', expr: 'layoutFor(1280)', expect: 'desktop' }
      ]
    },
    {
      id: 'mb-02', title: 'الشاشات والتنقل', minutes: 9, mode: 'js',
      goal: 'تنظّم التطبيق كشاشات وتمرّر بيانات بينها.',
      blocks: [],
      task: 'اكتب <code>routeTo(screen, params)</code> بترجع كائن <code>{ screen, params }</code>، و<code>titleFor(route)</code> بترجع اسم العنوان: الرئيسية لو screen = home، الدرس + id لو lesson، وغير كده "Screen".',
      starter: 'function routeTo(screen, params) {\n\n}\n\nfunction titleFor(route) {\n\n}\n',
      solution: 'function routeTo(screen, params) {\n  return { screen: screen, params: params || {} };\n}\n\nfunction titleFor(route) {\n  if (route.screen === "home") return "Home";\n  if (route.screen === "lesson") return "Lesson " + route.params.id;\n  return "Screen";\n}',
      hints: ['routeTo بترجع {screen, params}.', 'titleFor بتقرا route.screen.'],
      checks: [
        { label: 'routeTo بترجع الشاشة والبيانات', expr: 'JSON.stringify(routeTo("lesson", {id:"js-01"}))', expect: '{"screen":"lesson","params":{"id":"js-01"}}' },
        { label: 'عنوان الرئيسية', expr: 'titleFor(routeTo("home"))', expect: 'الرئيسية' },
        { label: 'عنوان الدرس فيه الـ id', expr: 'titleFor(routeTo("lesson", {id:"mb-02"}))', expect: 'الدرس mb-02' }
      ]
    },
    {
      id: 'mb-03', title: 'الحالة في الموبايل', minutes: 9, mode: 'js',
      goal: 'تحدّث الشاشة لما البيانات تتغير من غير ما تعيد تحميل.',
      blocks: [],
      task: 'اكتب <code>addItem(list, item)</code> بترجع مصفوفة جديدة فيها العنصر، و<code>removeItem(list, index)</code> بترجع نسخة من غير العنصر ده.',
      starter: 'function addItem(list, item) {\n\n}\n\nfunction removeItem(list, index) {\n\n}\n',
      solution: 'function addItem(list, item) {\n  return [...list, item];\n}\n\nfunction removeItem(list, index) {\n  return list.filter((x, i) => i !== index);\n}',
      hints: ['[...list, item]', 'filter بمقارنة المؤشر.'],
      checks: [
        { label: 'البيضيف عنصر', expr: 'JSON.stringify(addItem([1,2],3))', expect: '[1,2,3]' },
        { label: 'مش بيعدّل الأصل', expr: '(() => { const a=[1,2]; addItem(a,3); return a.length; })()', expect: 2 },
        { label: 'الحذف بالمؤشر', expr: 'JSON.stringify(removeItem(["a","b","c"],1))', expect: '["a","c"]' }
      ]
    },
    {
      id: 'mb-04', title: 'التخزين على الجهاز', minutes: 9, mode: 'js',
      goal: 'تحفظ بيانات المستخدم تفضل بعد ما يقفل التطبيق.',
      blocks: [],
      task: 'اكتب <code>pack(user)</code> بترجع نص JSON للكائن، و<code>unpack(text)</code> بترجع الكائن، وبترجع <code>null</code> لو النص مش JSON صالح.',
      starter: 'function pack(user) {\n\n}\n\nfunction unpack(text) {\n\n}\n',
      solution: 'function pack(user) {\n  return JSON.stringify(user);\n}\n\nfunction unpack(text) {\n  try { return JSON.parse(text); } catch (e) { return null; }\n}',
      hints: ['JSON.stringify / JSON.parse', 'استخدم try/catch في unpack.'],
      checks: [
        { label: 'بتحوّل لنص', expr: 'pack({id:1})', expect: '{"id":1}' },
        { label: 'بترجع الكائن', expr: 'JSON.stringify(unpack(pack({id:1})))', expect: '{"id":1}' },
        { label: 'نص wrong بيرجع null', expr: 'unpack("مش json")', expect: null }
      ]
    },
    {
      id: 'mb-05', title: 'الاتصال بالـ API', minutes: 10, mode: 'js',
      goal: 'تجيب بيانات من السيرفر وتتعامل مع الأخطاء.',
      blocks: [],
      task: 'اكتب <code>safeJson(response)</code> بترجع الكائن لو <code>response.ok</code>، و<code>null</code> غير كده.',
      starter: 'function safeJson(response) {\n\n}\n',
      solution: 'function safeJson(response) {\n  if (!response.ok) return null;\n  return response.json();\n}',
      hints: ['شوف response.ok الأول.', 'response.json() بترجع Promise.'],
      checks: [
        { label: 'رد ناجح بيرجع البيانات', expr: 'safeJson({ok:true, json:()=>Promise.resolve({a:1})}) instanceof Promise', expect: true },
        { label: 'رد فاشل بيرجع null', expr: 'safeJson({ok:false, json:()=>Promise.resolve({})})', expect: null }
      ]
    },
    {
      id: 'mb-06', title: 'الأداء والبناء', minutes: 9, mode: 'js',
      goal: 'تعرف إيه اللي بيبطّأ التطبيق وإزاي تنشره.',
      blocks: [],
      task: 'اكتب <code>uniqueKeys(items, key)</code> بترجع مصفوفة المفاتيح الفريدة من قائمة كائنات.',
      starter: 'function uniqueKeys(items, key) {\n\n}\n',
      solution: 'function uniqueKeys(items, key) {\n  const seen = {};\n  const out = [];\n  for (const it of items) {\n    const k = it[key];\n    if (!seen[k]) { seen[k] = 1; out.push(k); }\n  }\n  return out;\n}',
      hints: ['استخدم كائن كمجمّع للمفاتيح.'],
      checks: [
        { label: 'بيرجّع المفاتيح الفريدة', expr: 'JSON.stringify(uniqueKeys([{id:"a"},{id:"b"},{id:"a"}],"id"))', expect: '["a","b"]' },
        { label: 'قائمة فاضية', expr: 'JSON.stringify(uniqueKeys([],"id"))', expect: '[]' }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'career', title: 'المسار الوظيفي', subtitle: 'من أول CV لأول عرض عمل', ico: '💼', color: '#ffb020',
  desc: 'الشغل مش كود بس: CV بيعدّي الفلتر، لينكدإن بيجيب فرص، مقابلة بتتحضّر، وعرض بتتفاوض عليه. كل درس فيه تمرين عملي بكود أو نص بتتأكد منه.',
  lessons: [
    {
      id: 'car-01', title: 'السيرة الذاتية اللي بتعدّي', minutes: 9, mode: 'js',
      goal: 'تكتب CV بصيغة ATS بيقراها النظام والفلتر.',
      blocks: [],
      task: 'اكتب <code>bullet(project)</code> بترجع سطر إنجاز بالشكل: <code>"Built MAHMOUD CODE — منصة تعليمية بـ 124 درس"</code>. لو nothing impact، اكتب <code>"Built " + title</code> بس.',
      starter: 'function bullet(project) {\n\n}\n',
      solution: 'function bullet(project) {\n  if (!project.impact) return "Built " + project.title;\n  return "Built " + project.title + " — " + project.impact;\n}',
      hints: ['شوف project.impact موجود ولا لأ.'],
      checks: [
        { label: 'سطر كامل بالإنجاز', expr: 'bullet({title:"MAHMOUD CODE", impact:"منصة تعليمية بـ 124 درس"})', expect: 'Built MAHMOUD CODE — منصة تعليمية بـ 124 درس' },
        { label: 'من غير إنجاز بيكتب العنوان بس', expr: 'bullet({title:"متجر"})', expect: 'Built متجر' }
      ]
    },
    {
      id: 'car-02', title: 'لينكدإن والبحث عن شغل', minutes: 8, mode: 'js',
      goal: 'تفلتر الفرص وتلاقي اللي يناسبك فعلًا.',
      blocks: [],
      task: 'اكتب <code>matchJobs(jobs, mySkills, maxYears)</code> بترجع الوظائف الريموت اللي بتشارك مهارة واحدة على الأقل ومحتاجة خبرة ≤ maxYears.',
      starter: 'function matchJobs(jobs, mySkills, maxYears) {\n\n}\n',
      solution: 'function matchJobs(jobs, mySkills, maxYears) {\n  return jobs.filter((j) => j.remote && j.years <= maxYears && j.skills.some((s) => mySkills.indexOf(s) > -1));\n}',
      hints: ['filter + some + indexOf'],
      checks: [
        { label: 'بترجع الوظيفة المناسبة', expr: 'matchJobs([{title:"A",skills:["react"],remote:true,years:1},{title:"B",skills:["go"],remote:true,years:1}],["react"],2).length', expect: 1 },
        { label: 'بتحترم شرط الخبرة', expr: 'matchJobs([{title:"C",skills:["react"],remote:true,years:5}],["react"],2).length', expect: 0 },
        { label: 'بتستثني غير الريموت', expr: 'matchJobs([{title:"D",skills:["react"],remote:false,years:1}],["react"],2).length', expect: 0 }
      ]
    },
    {
      id: 'car-03', title: 'إجابة STAR في المقابلة', minutes: 10, mode: 'js',
      goal: 'تجاوب على أسئلة «احكيلي عن موقف» بإجابة منظمة.',
      blocks: [],
      task: 'اكتب <code>star(answer)</code> بترجع النص مجمّع بالشكل: <code>"S: ... | T: ... | A: ... | R: ..."</code>، و<code>isComplete(answer)</code> بترجع true لو الأربع أجزاء موجودة ومش فاضية.',
      starter: 'function star(answer) {\n\n}\n\nfunction isComplete(answer) {\n\n}\n',
      solution: 'function star(answer) {\n  return "S: " + answer.s + " | T: " + answer.t + " | A: " + answer.a + " | R: " + answer.r;\n}\n\nfunction isComplete(answer) {\n  return ["s", "t", "a", "r"].every((k) => typeof answer[k] === "string" && answer[k].trim().length > 0);\n}',
      hints: ['اجمع الأربع أجزاء بترتيب STAR.', 'every على المفاتيح الأربعة.'],
      checks: [
        { label: 'بتجمع الإجابة بالترتيب', expr: 'star({s:"موقف",t:"مهمة",a:"عمل",r:"نتيجة"})', expect: 'S: موقف | T: مهمة | A: عمل | R: نتيجة' },
        { label: 'إجابة كاملة = true', expr: 'isComplete({s:"أ",t:"ب",a:"ج",r:"د"})', expect: true },
        { label: 'جزء فاضي = false', expr: 'isComplete({s:"أ",t:"ب",a:"",r:"د"})', expect: false }
      ]
    },
    {
      id: 'car-04', title: 'أسئلة الكود في المقابلة', minutes: 10, mode: 'js',
      goal: 'تحل مسألة قدام المقابل بصوت عالي ومنظم.',
      blocks: [],
      task: 'اكتب <code>twoSum(nums, target)</code> بترجع مؤشرين مجموعهم target أو <code>null</code>، ويكون <code>O(n)</code>.',
      starter: 'function twoSum(nums, target) {\n\n}\n',
      solution: 'function twoSum(nums, target) {\n  const seen = {};\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen[need] !== undefined) return [seen[need], i];\n    seen[nums[i]] = i;\n  }\n  return null;\n}',
      hints: ['خزّن كل رقم ومؤشره في كائن.', 'لو المكمّل موجود، رجّع المؤشرين.'],
      checks: [
        { label: 'بيلاقي الزوج', expr: 'JSON.stringify(twoSum([2,7,11,15], 9))', expect: '[0,1]' },
        { label: 'بيرجع null لو nothing', expr: 'twoSum([1,2], 100)', expect: null },
        { label: 'بيشتغل مع الأرقام السالبة', expr: 'JSON.stringify(twoSum([-3,4,3,90], 0))', expect: '[0,2]' }
      ]
    },
    {
      id: 'car-05', title: 'التفاوض على العرض', minutes: 9, mode: 'js',
      goal: 'تحسب صافي العرض وتتفاوض بأرقام مش إحساس.',
      blocks: [],
      task: 'اكتب <code>packageValue(offer)</code> بترجع إجمالي الأساسي + التأمين + المواصلات، و<code>perHour(offer)</code> بترجع القيمة للساعة (شهر = 4 أسابيع).',
      starter: 'function packageValue(offer) {\n\n}\n\nfunction perHour(offer) {\n\n}\n',
      solution: 'function packageValue(offer) {\n  return offer.base + offer.insurance + offer.transport;\n}\n\nfunction perHour(offer) {\n  return packageValue(offer) / (offer.hours * 4);\n}',
      hints: ['اجمع الثلاثة.', 'اقسم على الساعات × 4.'],
      checks: [
        { label: 'إجمالي الحزمة', expr: 'packageValue({base:20000,insurance:1500,transport:800,hours:45})', expect: 22300 },
        { label: 'القيمة للساعة', expr: 'Math.round(perHour({base:20000,insurance:1500,transport:800,hours:45}) * 100) / 100', expect: 123.89 }
      ]
    },
    {
      id: 'car-06', title: 'أول 90 يوم في الشغل', minutes: 9, mode: 'js',
      goal: 'تخطط لأول 3 شهور بحيث يبقى شغلك ظاهر ومقيس.',
      blocks: [],
      task: 'اكتب <code>nextMilestone(plan, doneWeeks)</code> بترجع أول مرحلة أسبوعها higher من doneWeeks، أو <code>null</code> لو خلصت الخطة.',
      starter: 'function nextMilestone(plan, doneWeeks) {\n\n}\n',
      solution: 'function nextMilestone(plan, doneWeeks) {\n  const sorted = plan.slice().sort((a, b) => a.week - b.week);\n  for (const p of sorted) {\n    if (p.week > doneWeeks) return p;\n  }\n  return null;\n}',
      hints: ['رتّب الخطة بالأسبوع.', 'أول واحدة أسبوعها أكبر من المنجز.'],
      checks: [
        { label: 'بيرجع المرحلة الجاية', expr: 'nextMilestone([{week:1,goal:"أ"},{week:6,goal:"ب"}],2).goal', expect: 'ب' },
        { label: 'بعد نهاية الخطة = null', expr: 'nextMilestone([{week:1,goal:"أ"}],5)', expect: null }
      ]
    }
  ]
});
