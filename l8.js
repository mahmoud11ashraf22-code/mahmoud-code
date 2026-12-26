window.CURRICULUM.push({
  id: 'mobile', title: 'تطوير الموبايل', subtitle: 'تطبيق واحد لآيفون وأندرويد', ico: '📱', color: '#22e1ff',
  desc: 'React Native بيكتب تطبيقات موبايل بجافاسكريبت. هنا هتفهم الفرق عن الويب، الشاشات والتنقل، التخزين، والاتصال بالـ API — بكود حقيقي ومتحقق.',
  lessons: [
    {
      id: 'mb-01', title: 'إزاي تطبيق الموبايل شغال', minutes: 8, mode: 'js',
      goal: 'تفهم الفرق بين تطبيق ويب وتطبيق موبايل أصلي.',
      blocks: [
        { p: 'تطبيق الويب بيتنفذ في المتصفح. تطبيق الموبايل بيتنفذ على الجهاز نفسه، بيقدر يستخدم الكاميرا والإشعارات والتخزين من غير متصفح.' },
        { code: '// نفس المنطق، بيئة مختلفة\nconst isMobile = true;\nconst screen = { width: 390, height: 844 };\n\nfunction isSmallScreen(w) {\n  return w < 600;\n}\n\nconsole.log(isSmallScreen(screen.width));  // true' },
        { list: ['React Native بيحوّل مكوّناتك لعناصر أصلية (View, Text) مش HTML.', 'مفيش DOM ولا CSS — التنسيق بكائنات StyleSheet.', 'التطبيق بيتحزم وبيتوزّع على المتاجر.' ] },
        { tip: 'المنطق (حسابات، API، حالة) بيتكتب مرة واحدة ويتشارك بين الويب والموبايل.' }
      ],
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
      blocks: [
        { p: 'التطبيق بيتكوّن من شاشات، والتنقل بينها بيتم بـ Stack Navigator. البيانات بتتمرر كـ params.' },
        { code: '// تسجيل الشاشات\nconst Stack = createStackNavigator();\n\n<Stack.Navigator>\n  <Stack.Screen name="Home" component={HomeScreen} />\n  <Stack.Screen name="Lesson" component={LessonScreen} />\n</Stack.Navigator>\n\n// الانتقال مع بيانات\nnavigation.navigate("Lesson", { id: "js-01" });' },
        { list: ['اسم الشاشة هو المفتاح اللي بتستخدمه في التنقل.', 'الـ params بتوصل جوه الشاشة من <code>route.params</code>.', 'زر الرجوع في الجهاز بيرجع في الـ stack تلقائيًا.'] },
        { warn: 'بعت كائن كبير (زي صورة base64) في params بيبطّأ التنقل — ابعت id وهات البيانات في الشاشة.' }
      ],
      task: 'اكتب <code>routeTo(screen, params)</code> بترجع كائن <code>{ screen, params }</code>، و<code>titleFor(route)</code> بترجع اسم العنوان: الرئيسية لو screen = home، الدرس + id لو lesson، وغير كده "شاشة".',
      starter: 'function routeTo(screen, params) {\n\n}\n\nfunction titleFor(route) {\n\n}\n',
      solution: 'function routeTo(screen, params) {\n  return { screen: screen, params: params || {} };\n}\n\nfunction titleFor(route) {\n  if (route.screen === "home") return "الرئيسية";\n  if (route.screen === "lesson") return "الدرس " + route.params.id;\n  return "شاشة";\n}',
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
      blocks: [
        { p: 'في React Native، الشاشة بتترسم من الحالة. لما الحالة تتغير، الشاشة بتتحدث لوحدها.' },
        { code: 'const [items, setItems] = useState([]);\n\nfunction addItem(list, item) {\n  return [...list, item];   // نسخة جديدة، مش تعديل\n}\n\nsetItems((prev) => addItem(prev, "درس جديد"));' },
        { list: ['ممنوع تعدّل المصفوفة الأصلية (<code>push</code>) — اعمل نسخة جديدة.', 'الدالة اللي بتحدّث الحالة بتاخد القيمة القديمة وترجع الجديدة.', 'أي حساب تقيل اعمله بـ useMemo مش جوه الرسم.'] },
        { warn: 'لو عدّلت المصفوفة مباشرة، React مش هتحس بالتغيير والشاشة مش هتتحدث.' }
      ],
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
      blocks: [
        { p: 'AsyncStorage بيحفظ نص (JSON) على الجهاز — زي localStorage بس غير متزامن.' },
        { code: 'import AsyncStorage from "@react-native-async-storage/async-storage";\n\nawait AsyncStorage.setItem("token", "abc123");\nconst token = await AsyncStorage.getItem("token");\nawait AsyncStorage.removeItem("token");' },
        { list: ['كل العمليات async — لازم await.', 'بيحفظ نص بس، فالكائنات بتتحوّل بـ JSON.stringify.', 'المفتاح لازم يكون ثابت وواضح (token, theme, lastLesson).'] },
        { tip: 'خزّن التوكن بس، مش كلمة السر ولا بيانات دفع.' }
      ],
      task: 'اكتب <code>pack(user)</code> بترجع نص JSON للكائن، و<code>unpack(text)</code> بترجع الكائن، وبترجع <code>null</code> لو النص مش JSON صالح.',
      starter: 'function pack(user) {\n\n}\n\nfunction unpack(text) {\n\n}\n',
      solution: 'function pack(user) {\n  return JSON.stringify(user);\n}\n\nfunction unpack(text) {\n  try { return JSON.parse(text); } catch (e) { return null; }\n}',
      hints: ['JSON.stringify / JSON.parse', 'استخدم try/catch في unpack.'],
      checks: [
        { label: 'بتحوّل لنص', expr: 'pack({id:1})', expect: '{"id":1}' },
        { label: 'بترجع الكائن', expr: 'JSON.stringify(unpack(pack({id:1})))', expect: '{"id":1}' },
        { label: 'نص غلط بيرجع null', expr: 'unpack("مش json")', expect: null }
      ]
    },
    {
      id: 'mb-05', title: 'الاتصال بالـ API', minutes: 10, mode: 'js',
      goal: 'تجيب بيانات من السيرفر وتتعامل مع الأخطاء.',
      blocks: [
        { p: 'التطبيق بيطلب من الـ API نفس اللي بيعمله الويب، بس لازم يشتغل في حالة الشبكة ضعيفة أو مقطوعة.' },
        { code: 'async function loadProfile() {\n  try {\n    const res = await fetch(API + "/v1/me", { headers: { Authorization: "Bearer " + token } });\n    if (!res.ok) throw new Error("HTTP " + res.status);\n    return await res.json();\n  } catch (e) {\n    return null;   // الشاشة بتعرض حالة «مفيش اتصال»\n  }\n}' },
        { list: ['دائمًا try/catch حول أي fetch.', 'اعرض حالة تحميل وحالة خطأ، مش شاشة فاضية.', 'الكاش المحلي بيخلي التطبيق يشتغل بدون شبكة.' ] },
        { warn: 'من غير timeout، الطلب ممكن يعلّق دقيقة كاملة على شبكة ضعيفة.' }
      ],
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
      blocks: [
        { p: 'القوائم الطويلة أشهر سبب لبطء التطبيقات. الحل: قائمة افتراضية بترسم اللي على الشاشة بس.' },
        { code: '<FlatList\n  data={lessons}\n  keyExtractor={(item) => item.id}\n  renderItem={({ item }) => <LessonRow lesson={item} />}\n/>' },
        { list: ['<code>keyExtractor</code> لازم يرجع مفتاح فريد.', 'ما تحطّش دوال جديدة جوه renderItem كل رسم.', 'البناء للإصدار: <code>eas build</code> أو <code>npx react-native run-android --variant=release</code>.'] },
        { tip: 'قِس الأول: React DevTools Profiler بيقولك أي شاشة بتترسم كتير.' }
      ],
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
      blocks: [
        { p: 'أغلب الشركات بتفلتر الـ CV بنظام (ATS) قبل ما بني آدم يشوفه. النظام بيقرا نص عادي، مش صور ولا جداول معقدة.' },
        { code: 'const cv = {\n  name: "محمود أشرف",\n  role: "Frontend Developer",\n  skills: ["JavaScript", "React", "CSS"],\n  projects: [{ title: "MAHMOUD CODE", impact: "منصة تعليمية بـ 124 درس" }]\n};' },
        { list: ['سطر واحد لكل إنجاز: فعل + تقنية + رقم.', 'من غير صور ولا أيقونات في نص الـ CV.', 'كلمات الوظيفة نفسها (JavaScript, REST, Git) لازم تكون مكتوبة حرفيًا.' ] },
        { warn: '«مسؤول عن تطوير الموقع» جملة مالهاش قيمة. «قللت زمن التحميل 40% بإعادة بناء الواجهة» هي اللي بتتقري.' }
      ],
      task: 'اكتب <code>bullet(project)</code> بترجع سطر إنجاز بالشكل: <code>"بنيت MAHMOUD CODE — منصة تعليمية بـ 124 درس"</code>. لو مفيش impact، اكتب <code>"بنيت " + title</code> بس.',
      starter: 'function bullet(project) {\n\n}\n',
      solution: 'function bullet(project) {\n  if (!project.impact) return "بنيت " + project.title;\n  return "بنيت " + project.title + " — " + project.impact;\n}',
      hints: ['شوف project.impact موجود ولا لأ.'],
      checks: [
        { label: 'سطر كامل بالإنجاز', expr: 'bullet({title:"MAHMOUD CODE", impact:"منصة تعليمية بـ 124 درس"})', expect: 'بنيت MAHMOUD CODE — منصة تعليمية بـ 124 درس' },
        { label: 'من غير إنجاز بيكتب العنوان بس', expr: 'bullet({title:"متجر"})', expect: 'بنيت متجر' }
      ]
    },
    {
      id: 'car-02', title: 'لينكدإن والبحث عن شغل', minutes: 8, mode: 'js',
      goal: 'تفلتر الفرص وتلاقي اللي يناسبك فعلًا.',
      blocks: [
        { p: 'البحث العشوائي بيضيّع وقت. الفلترة الذكية: مهارة + مستوى خبرة + مكان أو ريموت.' },
        { code: 'const jobs = [\n  { title: "Frontend", skills: ["react", "css"], remote: true, years: 1 },\n  { title: "Backend", skills: ["node", "sql"], remote: false, years: 3 }\n];\n\nconst fit = jobs.filter((j) => j.remote && j.years <= 2);' },
        { list: ['اكتب المهارات اللي عندك في مصفوفة وقارنها بالوظيفة.', 'الخبرة السنية رقم تقريبي — متخافش تقدم على أقل سنة أو اتنين.', 'الريموت بيفتح سوق أكبر بكتير.' ] },
        { tip: 'قدّم على 5 وظائف مظبوطة أحسن من 50 تقديم عشوائي.' }
      ],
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
      blocks: [
        { p: 'STAR = Situation (الموقف)، Task (المهمة)، Action (اللي عملته)، Result (النتيجة). الإجابة من غير رقم = إجابة ناقصة.' },
        { code: 'const answer = {\n  s: "كان عندنا صفحة بتاخد 6 ثواني تحمّل",\n  t: "المطلوب تنزل تحت ثانيتين",\n  a: "قسّمت الحزم، أخّرت الصور، وشلت مكتبة تقيلة",\n  r: "التحميل بقى 1.4 ثانية — تحسن 76%"\n};' },
        { list: ['الموقف في سطرين بالكتير.', 'الـ Action بصيغة «أنا عملت» مش «إحنا كنا».', 'النتيجة برقم أو أثر واضح.' ] },
        { warn: 'إجابة من غير نتيجة بتضيّع أقوى حاجة في قصتك.' }
      ],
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
      blocks: [
        { p: 'المقابل مش بيقيس الحل بس، بيقيس طريقة تفكيرك. الترتيب: افهم → أمثلة → خطة → كود → اختبر.' },
        { code: '// 1) افهم: المدخلات؟ الحدود؟ القيم الفاضية؟\n// 2) مثال صغير على ورق\n// 3) قول الخطة قبل ما تكتب\n// 4) اكتب حل بسيط الأول\n// 5) اختبر بحالة حدية (فاضي، عنصر واحد، مكرر)' },
        { list: ['اتكلم وانت بتفكر — السكوت الطويل بيقلق المقابل.', 'ابدأ بالحل البسيط وبعدين حسّنه.', 'اسأل عن القيود (حجم البيانات) قبل ما تختار الحل.' ] },
        { tip: 'لو اتزنقت، قول «مش متأكد من التعقيد، لكن الفكرة كذا» — الصراحة أفضل من الصمت.' }
      ],
      task: 'اكتب <code>twoSum(nums, target)</code> بترجع مؤشرين مجموعهم target أو <code>null</code>، ويكون <code>O(n)</code>.',
      starter: 'function twoSum(nums, target) {\n\n}\n',
      solution: 'function twoSum(nums, target) {\n  const seen = {};\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen[need] !== undefined) return [seen[need], i];\n    seen[nums[i]] = i;\n  }\n  return null;\n}',
      hints: ['خزّن كل رقم ومؤشره في كائن.', 'لو المكمّل موجود، رجّع المؤشرين.'],
      checks: [
        { label: 'بيلاقي الزوج', expr: 'JSON.stringify(twoSum([2,7,11,15], 9))', expect: '[0,1]' },
        { label: 'بيرجع null لو مفيش', expr: 'twoSum([1,2], 100)', expect: null },
        { label: 'بيشتغل مع الأرقام السالبة', expr: 'JSON.stringify(twoSum([-3,4,3,90], 0))', expect: '[0,2]' }
      ]
    },
    {
      id: 'car-05', title: 'التفاوض على العرض', minutes: 9, mode: 'js',
      goal: 'تحسب صافي العرض وتتفاوض بأرقام مش إحساس.',
      blocks: [
        { p: 'قبل ما تقول رقم، احسب: الراتب الإجمالي، التأمين، المواصلات، والوقت. العرض الأعلى رقمًا مش دايمًا الأعلى صافيًا.' },
        { code: 'const offer = { base: 20000, insurance: 1500, transport: 800, hours: 45 };\nconst net = offer.base + offer.insurance + offer.transport;\nconst perHour = net / (offer.hours * 4);' },
        { list: ['اطلب الرينج دائمًا: «إيه الرينج المعتمد للوظيفة دي؟»', 'التفاوض على الراتب الإجمالي أسهل من الأساسي لوحده.', 'اكتب العرض النهائي في إيميل — الكلام الشفهي بيضيع.' ] },
        { warn: 'متقبلش في نفس اليوم. اطلب 24 ساعة تراجع فيها الأرقام بهدوء.' }
      ],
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
      blocks: [
        { p: 'أول 90 يوم بتحدد سمعتك. الخطة: افهم الكود والبيزنس، اعمل مهمة صغيرة كاملة، وبعدها خد ملكية على جزء.' },
        { code: 'const plan = [\n  { week: 1, goal: "شغّل المشروع محليًا واقرا الـ README" },\n  { week: 2, goal: "أصلح أول باج صغير" },\n  { week: 6, goal: "امتلك جزء من الميزة الفلانية" }\n];' },
        { list: ['اسأل أسئلة كتير في أول شهر — ده متوقع ومطلوب.', 'سجّل إنجازاتك أسبوعيًا (رقم + أثر).', 'اطلب فيدباك كل أسبوعين مش كل 6 شهور.' ] },
        { tip: 'الإنجاز اللي مش مكتوب مش موجود وقت تقييم الأداء.' }
      ],
      task: 'اكتب <code>nextMilestone(plan, doneWeeks)</code> بترجع أول مرحلة أسبوعها أكبر من doneWeeks، أو <code>null</code> لو خلصت الخطة.',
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
