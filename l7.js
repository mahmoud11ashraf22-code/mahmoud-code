window.CURRICULUM.push({
  id: 'algorithms', title: 'الخوارزميات', subtitle: 'التفكير اللي بيسألوا عليه في المقابلات', ico: '🧩', color: '#a78bfa',
  desc: 'إزاي تحل مسألة بكفاءة: قياس التكلفة، البحث، الترتيب، والتكرار. ده الفرق بين كود بيشتغل وكود بيشتغل صح.',
  lessons: [
    {
      id: 'alg-01', title: 'تكلفة الكود (Big O)', minutes: 8, mode: 'js',
      goal: 'تعرف إمتى الكود بيبقى بطيء مع البيانات الكبيرة.',
      blocks: [],
      task: 'اكتب <code>hasDuplicate(arr)</code> بترجع true لو فيه تكرار. لازم تكون <code>O(n)</code> — يعني من غير حلقتين متداخلتين.',
      starter: 'function hasDuplicate(arr) {\n\n}\n',
      solution: 'function hasDuplicate(arr) {\n  const seen = new Set();\n  for (const x of arr) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}',
      hints: ['استخدم Set لللي شفته قبل كده.', 'مرة واحدة على المصفوفة بس.'],
      checks: [
        { label: 'بيكتشف التكرار', expr: 'hasDuplicate([1,2,3,2])', expect: true },
        { label: 'nothing تكرار', expr: 'hasDuplicate([1,2,3])', expect: false }
      ]
    },
    {
      id: 'alg-02', title: 'البحث الثنائي', minutes: 9, mode: 'js',
      goal: 'تبحث في مصفوفة مرتبة بسرعة لوغاريتمية.',
      blocks: [],
      task: 'اكتب <code>bsearch(arr, target)</code> بترجع الفهرس أو -1.',
      starter: 'function bsearch(arr, target) {\n\n}\n',
      solution: 'function bsearch(arr, target) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
      hints: ['حافظ على lo و hi، وحدّثهم حسب المقارنة.'],
      checks: [
        { label: 'بيلاقي العنصر', expr: 'bsearch([1,3,5,7,9], 7)', expect: 3 },
        { label: 'بيرجع -1 لو مش موجود', expr: 'bsearch([1,3,5], 4)', expect: -1 }
      ]
    },
    {
      id: 'alg-03', title: 'الترتيب', minutes: 9, mode: 'js',
      goal: 'تفهم إزاي الترتيب بيشتغل من جوه.',
      blocks: [],
      task: 'اكتب <code>sortIt(arr)</code> بترتب تصاعديًا من غير ما تستخدم sort — وبترجع مصفوفة جديدة.',
      starter: 'function sortIt(arr) {\n\n}\n',
      solution: 'function sortIt(arr) {\n  const a = [...arr];\n  for (let i = 0; i < a.length; i++) {\n    for (let j = 0; j < a.length - 1 - i; j++) {\n      if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];\n    }\n  }\n  return a;\n}',
      hints: ['انسخ المصفوفة الأول بـ [...arr].', 'حلقتين + تبديل.'],
      checks: [
        { label: 'بيرتب صح', expr: 'sortIt([5,2,9,1])', expect: [1, 2, 5, 9] },
        { label: 'الأصل متغيرش', expr: '(() => { const a=[3,1]; sortIt(a); return a[0]; })()', expect: 3 }
      ]
    },
    {
      id: 'alg-04', title: 'التكرار (Recursion)', minutes: 9, mode: 'js',
      goal: 'تكتب دالة بتنادي نفسها.',
      blocks: [],
      task: 'اكتب <code>sumTo(n)</code> بترجع مجموع 1..n بالتكرار، و<code>fib(n)</code> بترجع رقم فيبوناتشي.',
      starter: 'function sumTo(n) {\n\n}\nfunction fib(n) {\n\n}\n',
      solution: 'function sumTo(n) {\n  if (n <= 1) return n;\n  return n + sumTo(n - 1);\n}\nfunction fib(n) {\n  if (n < 2) return n;\n  return fib(n - 1) + fib(n - 2);\n}',
      hints: ['sumTo(5) = 5 + sumTo(4)، والحالة الأساسية sumTo(1)=1.', 'fib(0)=0 و fib(1)=1.'],
      checks: [
        { label: 'sumTo(5) = 15', expr: 'sumTo(5)', expect: 15 },
        { label: 'fib(7) = 13', expr: 'fib(7)', expect: 13 }
      ]
    },
    {
      id: 'alg-05', title: 'مشكلة حقيقية: تكرار الحروف', minutes: 10, mode: 'js', kind: 'project', xp: 60,
      goal: 'تحل مسألة مقابلة كاملة بخطوات.',
      blocks: [],
      task: 'اكتب <code>firstUnique(str)</code> بترجع أول حرف مش متكرر أو null.',
      starter: 'function firstUnique(str) {\n\n}\n',
      solution: 'function firstUnique(str) {\n  const count = {};\n  for (const ch of str) count[ch] = (count[ch] || 0) + 1;\n  for (const ch of str) if (count[ch] === 1) return ch;\n  return null;\n}',
      hints: ['عدّ الحروف في كائن الأول.', 'بعد كده لف على النص بالترتيب وارجع أول حرف عدده 1.'],
      checks: [
        { label: 'بيلاقي الحرف', expr: 'firstUnique("aabbcd")', expect: 'c' },
        { label: 'بيرجع null', expr: 'firstUnique("aabb")', expect: null },
        { label: 'نص فيه حرف واحد', expr: 'firstUnique("z")', expect: 'z' }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'security', title: 'الأمان', subtitle: 'احمي تطبيقك ومستخدميك', ico: '🛡️', color: '#ff5470',
  desc: 'أشهر 5 ثغرات بتضرب أي تطبيق، وإزاي تسدها في الكود — مش نظري، بتمارين.',
  lessons: [
    {
      id: 'sec-01', title: 'الباسوردات والهاش', minutes: 8, mode: 'js',
      goal: 'تعرف ليه ما تخزنش الباسورد كنص.',
      blocks: [],
      task: 'اكتب <code>passwordOk(p)</code> بترجع true لو الباسورد 8+ حروف وفيه حرف ورقم.',
      starter: 'function passwordOk(p) {\n\n}\n',
      solution: 'function passwordOk(p) {\n  return p.length >= 8 && /[A-Za-z]/.test(p) && /[0-9]/.test(p);\n}',
      hints: ['اختبر الطول بـ length، والحرف بـ /[A-Za-z]/، والرقم بـ /[0-9]/.'],
      checks: [
        { label: 'باسورد كويس مقبول', expr: 'passwordOk("abc12345")', expect: true },
        { label: 'قصير مرفوض', expr: 'passwordOk("abc12")', expect: false },
        { label: 'من غير رقم مرفوض', expr: 'passwordOk("abcdefgh")', expect: false }
      ]
    },
    {
      id: 'sec-02', title: 'XSS: حقن السكربت', minutes: 9, mode: 'js',
      goal: 'تمنع كود غريب إنه يتنفذ في صفحتك.',
      blocks: [],
      task: 'اكتب <code>escapeHtml(s)</code> بتحوّل < > & " لرموز Secureة.',
      starter: 'function escapeHtml(s) {\n\n}\n',
      solution: 'function escapeHtml(s) {\n  return String(s)\n    .replace(/&/g, "&amp;")\n    .replace(/</g, "&lt;")\n    .replace(/>/g, "&gt;")\n    .replace(/"/g, "&quot;");\n}',
      hints: ['ابدأ بـ & عشان ما تهربش الرموز اللي هتولدها.'],
      checks: [
        { label: 'بيحوّل <script>', expr: 'escapeHtml("<script>")', expect: '&lt;script&gt;' },
        { label: 'بيسيب النص العادي', expr: 'escapeHtml("أهلاً")', expect: 'أهلاً' }
      ]
    },
    {
      id: 'sec-03', title: 'SQL Injection', minutes: 9, mode: 'js',
      goal: 'تفهم أخطر ثغرة في الباك اند.',
      blocks: [],
      task: 'اكتب <code>isSafeQuery(q)</code> بترجع false لو الاستعلام فيه <code>OR 1=1</code> أو <code>--</code>، وtrue غير كده.',
      starter: 'function isSafeQuery(q) {\n\n}\n',
      solution: 'function isSafeQuery(q) {\n  const s = String(q).toLowerCase();\n  return !s.includes("or 1=1") && !s.includes("--");\n}',
      hints: ['حوّل النص لـ lowercase الأول، بعدين اختبر includes.'],
      checks: [
        { label: 'استعلام عادي Secure', expr: 'isSafeQuery("select * from users where id = ?")', expect: true },
        { label: 'حقن مرفوض', expr: 'isSafeQuery("select * from users where id = 1 OR 1=1 --")', expect: false }
      ]
    },
    {
      id: 'sec-04', title: 'الصلاحيات', minutes: 9, mode: 'js',
      goal: 'تتأكد إن كل واحد يشوف اللي ليه بس.',
      blocks: [],
      task: 'اكتب <code>can(user, action)</code>: الأدمن يعمل أي حاجة، والطالب يعمل "read" و"submit" بس.',
      starter: 'function can(user, action) {\n\n}\n',
      solution: 'function can(user, action) {\n  if (!user) return false;\n  if (user.role === "admin") return true;\n  return ["read", "submit"].includes(action);\n}',
      hints: ['شيك على role الأول، وبعدها على قائمة الأفعال المسموحة.'],
      checks: [
        { label: 'أدمن مسموح له', expr: 'can({role:"admin"}, "delete")', expect: true },
        { label: 'طالب مسموح له يقرا', expr: 'can({role:"student"}, "read")', expect: true },
        { label: 'طالب ممنوع يحذف', expr: 'can({role:"student"}, "delete")', expect: false },
        { label: 'زائر ممنوع', expr: 'can(null, "read")', expect: false }
      ]
    },
    {
      id: 'sec-05', title: 'مشروع: تحقق كامل', minutes: 12, mode: 'js', kind: 'project', xp: 60,
      goal: 'تبني دالة تحقق واحدة لكل مدخلات التسجيل.',
      blocks: [],
      task: 'اكتب <code>validateSignup({name, phone, password})</code> بترجع ok و errors.',
      starter: 'function validateSignup(data) {\n\n}\n',
      solution: 'function validateSignup(data) {\n  const errors = [];\n  if (!data.name || data.name.trim().length < 2) errors.push("name too short");\n  if (!/^01[0-9]{9}$/.test(data.phone || "")) errors.push("invalid phone");\n  if (!data.password || data.password.length < 8) errors.push("password too short");\n  return { ok: errors.length === 0, errors };\n}',
      hints: ['اجمع الأخطاء في مصفوفة، و ok = مفيش أخطاء.'],
      checks: [
        { label: 'بيانات صح', expr: 'validateSignup({name:"Mahmoud", phone:"01012345678", password:"abc12345"}).ok', expect: true },
        { label: 'رقم wrong مرفوض', expr: 'validateSignup({name:"Mahmoud", phone:"123", password:"abc12345"}).ok', expect: false },
        { label: 'رسالة الخطأ موجودة', expr: 'validateSignup({name:"م", phone:"01012345678", password:"abc12345"}).errors.length', expect: 1 }
      ]
    }
  ]
});

window.CURRICULUM.push({
  id: 'apis', title: 'APIs', subtitle: 'كلّم أي خدمة في العالم', ico: '🔌', color: '#2563EB',
  desc: 'تجيب بيانات من خدمات خارجية، تتعامل مع الأخطاء والبطء، وتصمم endpoint نظيف.',
  lessons: [
    {
      id: 'api-01', title: 'fetch و async', minutes: 9, mode: 'js',
      goal: 'تجيب بيانات من API.',
      blocks: [],
      task: 'اكتب <code>getNames(fetchFn)</code> بتجيب من "https://x/users" وبترجع مصفوفة الأسماء.',
      starter: 'async function getNames(fetchFn) {\n\n}\n',
      solution: 'async function getNames(fetchFn) {\n  const res = await fetchFn("https://x/users");\n  if (!res.ok) throw new Error("request failed");\n  const data = await res.json();\n  return data.users.map((u) => u.name);\n}',
      hints: ['fetchFn بترجع { ok, json() } — زي fetch بالظبط.'],
      checks: [
        { label: 'بترجع Promise', expr: 'getNames(async () => ({ ok: true, json: async () => ({ users: [{name:"أ"}] }) })) instanceof Promise', expect: true }
      ]
    },
    {
      id: 'api-02', title: 'الأخطاء وإعادة المحاولة', minutes: 9, mode: 'js',
      goal: 'تخلي التطبيق يصبر على الشبكة.',
      blocks: [],
      task: 'اكتب <code>withRetry(fn, times)</code> بتنادي fn وتعيد المحاولة عند الفشل.',
      starter: 'async function withRetry(fn, times) {\n\n}\n',
      solution: 'async function withRetry(fn, times) {\n  let lastErr;\n  for (let i = 0; i < times; i++) {\n    try { return await fn(); }\n    catch (e) { lastErr = e; }\n  }\n  throw lastErr;\n}',
      hints: ['loop على times، try/catch جواه، ورمي آخر خطأ بعد الحلقة.'],
      checks: [
        { label: 'بينجح من أول مرة', expr: 'withRetry(async () => 5, 3) instanceof Promise', expect: true }
      ]
    },
    {
      id: 'api-03', title: 'تصميم endpoint', minutes: 8, mode: 'js',
      goal: 'ترجّع رد متوقع الشكل.',
      blocks: [],
      task: 'اكتب <code>respond(rows)</code> بترجع 200 مع items لو فيه بيانات، أو 200 مع items فاضية ومصفوفة — من غير ما تكسر الشكل.',
      starter: 'function respond(rows) {\n\n}\n',
      solution: 'function respond(rows) {\n  const items = Array.isArray(rows) ? rows : [];\n  return { status: 200, body: { items, count: items.length } };\n}',
      hints: ['شكل ثابت دايمًا: items + count.'],
      checks: [
        { label: 'شكل ثابت', expr: 'respond([1,2]).body.count', expect: 2 },
        { label: 'بيتحمل null', expr: 'respond(null).body.items.length', expect: 0 }
      ]
    },
    {
      id: 'api-04', title: 'الترقيم والتخزين المؤقت', minutes: 8, mode: 'js',
      goal: 'تتعامل مع بيانات كبيرة من غير ما تبطّئ الصفحة.',
      blocks: [],
      task: 'اكتب <code>paginate(items, page, limit)</code> بترجع العناصر وبيانات الصفحة.',
      starter: 'function paginate(items, page, limit) {\n\n}\n',
      solution: 'function paginate(items, page, limit) {\n  const start = (page - 1) * limit;\n  const slice = items.slice(start, start + limit);\n  return { items: slice, page, totalPages: Math.ceil(items.length / limit) };\n}',
      hints: ['start = (page-1)*limit، وبعدين slice.'],
      checks: [
        { label: 'الصفحة الأولى', expr: 'paginate([1,2,3,4,5], 1, 2).items', expect: [1, 2] },
        { label: 'عدد الصفحات', expr: 'paginate([1,2,3,4,5], 1, 2).totalPages', expect: 3 }
      ]
    }
  ]
});

window.CURRICULUM.push({
  id: 'fullstack', title: 'فول ستاك', subtitle: 'اربط الواجهة بالباك اند', ico: '🧩', color: '#2ee6a8',
  desc: 'الجزء اللي بيخلي المشروع «تطبيق»: الواجهة بتكلم الـ API، وبتتعامل مع التحميل والأخطاء والحالة.',
  lessons: [
    {
      id: 'fs-01', title: 'دورة البيانات', minutes: 10, mode: 'js',
      goal: 'تربط زر في الواجهة بطلب للسيرفر.',
      blocks: [],
      task: 'اكتب <code>addTask(api, state, title)</code> بترجع { tasks, error } بعد ما تنادي api.post.',
      starter: 'async function addTask(api, state, title) {\n\n}\n',
      solution: 'async function addTask(api, state, title) {\n  try {\n    const created = await api.post("/tasks", { title });\n    return { tasks: [...state, created], error: null };\n  } catch (e) {\n    return { tasks: state, error: "could not add task" };\n  }\n}',
      hints: ['try/catch، وفي النجاح رجّع مصفوفة جديدة.'],
      checks: [
        { label: 'بيضيف في النجاح', expr: 'addTask({post: async () => ({id:1})}, [], "أ") instanceof Promise', expect: true }
      ]
    },
    {
      id: 'fs-02', title: 'حالات الواجهة', minutes: 8, mode: 'js',
      goal: 'تتعامل مع التحميل والفراغ والخطأ.',
      blocks: [],
      task: 'اكتب <code>viewState({loading, error, items})</code> بترجع "loading" أو "error" أو "empty" أو "data".',
      starter: 'function viewState(s) {\n\n}\n',
      solution: 'function viewState(s) {\n  if (s.loading) return "loading";\n  if (s.error) return "error";\n  if (!s.items || !s.items.length) return "empty";\n  return "data";\n}',
      hints: ['الترتيب مهم: تحميل ثم خطأ ثم فاضي ثم بيانات.'],
      checks: [
        { label: 'تحميل', expr: 'viewState({loading:true})', expect: 'loading' },
        { label: 'فاضي', expr: 'viewState({items:[]})', expect: 'empty' },
        { label: 'بيانات', expr: 'viewState({items:[1]})', expect: 'data' }
      ]
    },
    {
      id: 'fs-03', title: 'مشروع: طبقة API', minutes: 18, mode: 'js', kind: 'project', xp: 100,
      goal: 'تبني الطبقة اللي بتكلم السيرفر في تطبيق كامل.',
      blocks: [],
      task: 'كمّل الدوال التلاتة.',
      starter: 'const store = { token: null };\n\nfunction save(t) {\n\n}\n\nfunction authHeader() {\n\n}\n\nasync function withFallback(remote, local) {\n\n}\n',
      solution: 'const store = { token: null };\n\nfunction save(t) {\n  store.token = t;\n  return !!t;\n}\n\nfunction authHeader() {\n  return store.token ? { authorization: "Bearer " + store.token } : {};\n}\n\nasync function withFallback(remote, local) {\n  try {\n    return await remote();\n  } catch (e) {\n    return local();\n  }\n}',
      hints: ['authHeader بترجع كائن فاضي لو مفيش توكن.', 'withFallback: try remote, catch → local.'],
      checks: [
        { label: 'save بتخزن', expr: '(save("t1"), store.token)', expect: 't1' },
        { label: 'authHeader صح', expr: 'authHeader().authorization', expect: 'Bearer t1' },
        { label: 'fallback بيشتغل', expr: 'withFallback(async () => { throw new Error("x") }, () => 7) instanceof Promise', expect: true }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'projects', title: 'مشاريع عملية', subtitle: 'مختبر المشاريع', ico: '🛠️', color: '#ff3ea5',
  desc: 'مشاريع حقيقية بتبنيها بنفسك من غير كوبي، وكل مشروع بيتقيّم على الناتج. دي الحاجة اللي بتحطها في الـ CV.',
  lessons: [
    {
      id: 'prj-01', title: 'صفحة هبوط كاملة', minutes: 20, mode: 'html', kind: 'project', xp: 80,
      goal: 'تبني صفحة هبوط متجاوبة بمحتوى حقيقي.',
      blocks: [],
      task: 'ابني صفحة هبوط فيها header و main فيه 3 كروت ميزات وزر، و footer، بخلفية غامقة وشبكة متجاوبة.',
      starter: '<style>\n  body { background:#0b0b16; color:#fff; font-family:sans-serif; margin:0; }\n  /* كمّل الستايل */\n</style>\n<header>\n  <h1>Your Product</h1>\n  <a class="btn" href="#">Start</a>\n</header>\n<main>\n  <section class="features">\n    <!-- 3 كروت -->\n  </section>\n</main>\n<footer>All rights reserved</footer>',
      solution: '<style>\n  body { background:#0b0b16; color:#fff; font-family:sans-serif; margin:0; }\n  header { display:flex; justify-content:space-between; align-items:center; padding:20px; }\n  .btn { background:#6C2BD9; color:#fff; padding:10px 18px; border-radius:10px; }\n  .features { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; padding:20px; }\n  .card { background:#12121f; border:1px solid #2a2a45; border-radius:14px; padding:18px; }\n  @media (max-width:600px){ .features { grid-template-columns:1fr; } }\n</style>\n<header><h1>Your Product</h1><a class="btn" href="#">Start</a></header>\n<main><section class="features">\n  <div class="card"><h3>Fast</h3><p>works in a second.</p></div>\n  <div class="card"><h3>Secure</h3><p>your data is protected.</p></div>\n  <div class="card"><h3>Free</h3><p>no fees.</p></div>\n</section></main>\n<footer>All rights reserved</footer>',
      hints: ['الـ grid بـ repeat(3,1fr) والـ media query بتخليه عمود واحد.'],
      checks: [
        { label: 'في header و main و footer', fn: (c) => c.count('header') === 1 && c.count('main') === 1 && c.count('footer') === 1 || 'الهيكل ناقص' },
        { label: '3 كروت ميزات', fn: (c) => c.count('.features .card') === 3 || `لاقيت ${c.count('.features .card')} كارت` },
        { label: 'الشبكة 3 أعمدة', fn: (c) => c.css('.features', 'display') === 'grid' && c.css('.features', 'gridTemplateColumns').split(' ').length === 3 || 'محتاج grid بثلاث أعمدة' },
        { label: 'في زر', fn: (c) => c.count('.btn') >= 1 || 'محتاج زر' },
        { label: 'في media query للتجاوب', fn: (c) => /@media/.test(c.code) || 'محتاج @media' }
      ]
    },
    {
      id: 'prj-02', title: 'آلة حاسبة', minutes: 18, mode: 'js', kind: 'project', xp: 80,
      goal: 'تبني منطق آلة حاسبة بأربع عمليات.',
      blocks: [],
      task: 'اكتب <code>calc(a, op, b)</code> بتدعم + - * / وبترجع نص خطأ للقسمة على صفر أو العملية الwrong.',
      starter: 'function calc(a, op, b) {\n\n}\n',
      solution: 'function calc(a, op, b) {\n  if (op === "+") return a + b;\n  if (op === "-") return a - b;\n  if (op === "*") return a * b;\n  if (op === "/") return b === 0 ? "cannot divide by zero" : a / b;\n  return "unknown operation";\n}',
      hints: ['if لكل عملية.', 'القسمة: لو b === 0 ارجع رسالة.'],
      checks: [
        { label: 'الجمع صح', expr: 'calc(2, "+", 3)', expect: 5 },
        { label: 'الطرح صح', expr: 'calc(10, "-", 4)', expect: 6 },
        { label: 'الضرب صح', expr: 'calc(3, "*", 4)', expect: 12 },
        { label: 'القسمة صح', expr: 'calc(10, "/", 2)', expect: 5 },
        { label: 'القسمة على صفر مرفوضة', expr: 'typeof calc(1, "/", 0)', expect: 'string' },
        { label: 'عملية wrong مرفوضة', expr: 'typeof calc(1, "%", 0)', expect: 'string' }
      ]
    },
    {
      id: 'prj-03', title: 'لعبة تخمين الرقم', minutes: 16, mode: 'js', kind: 'project', xp: 80,
      goal: 'تبني منطق لعبة كاملة.',
      blocks: [],
      task: 'اعمل اللعبة بالرقم السري <code>secret = 42</code>: دالة guess بترجع التلميح وتزوّد المحاولات.',
      starter: 'let attempts = 0;\nconst secret = 42;\n\nfunction guess(n) {\n\n}\n',
      solution: 'let attempts = 0;\nconst secret = 42;\n\nfunction guess(n) {\n  attempts++;\n  if (n > secret) return "lower";\n  if (n < secret) return "higher";\n  return "right";\n}',
      hints: ['زوّد attempts في أول الدالة.', 'قارن n بالـ secret وارجع التلميح المناسب.'],
      checks: [
        { label: 'تخمين عالي', expr: 'guess(50)', expect: 'lower' },
        { label: 'تخمين واطي', expr: 'guess(10)', expect: 'higher' },
        { label: 'التخمين الصح', expr: 'guess(42)', expect: 'صح' },
        { label: 'المحاولات بتتعد', expr: 'attempts', expect: 3 }
      ]
    },
    {
      id: 'prj-04', title: 'تطبيق مهام كامل', minutes: 25, mode: 'js', kind: 'project', xp: 100,
      goal: 'تبني منطق تطبيق إنتاجي بكل عملياته.',
      blocks: [],
      task: 'كمّل الأربع دوال على مصفوفة <code>tasks</code>.',
      starter: 'let tasks = [];\nlet nextId = 1;\n\nfunction add(title) {\n\n}\n\nfunction remove(id) {\n\n}\n\nfunction toggle(id) {\n\n}\n\nfunction stats() {\n\n}\n',
      solution: 'let tasks = [];\nlet nextId = 1;\n\nfunction add(title) {\n  tasks.push({ id: nextId++, title, done: false });\n  return tasks[tasks.length - 1];\n}\n\nfunction remove(id) {\n  tasks = tasks.filter((t) => t.id !== id);\n}\n\nfunction toggle(id) {\n  tasks = tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t);\n}\n\nfunction stats() {\n  const done = tasks.filter((t) => t.done).length;\n  return { total: tasks.length, done, pending: tasks.length - done };\n}',
      hints: ['add: push بكائن فيه id من nextId++.', 'remove: filter.', 'toggle: map.', 'stats: filter ثم عد.'],
      checks: [
        { label: 'add بتضيف', expr: '(add("أ"), add("ب"), tasks.length)', expect: 2 },
        { label: 'toggle بتعكس', expr: '(toggle(1), tasks[0].done)', expect: true },
        { label: 'stats صح', expr: 'stats().pending', expect: 1 },
        { label: 'remove بتحذف', expr: '(remove(1), tasks.length)', expect: 1 },
        { label: 'stats بعد الحذف', expr: 'stats().total', expect: 1 }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'challenges', title: 'تحديات', subtitle: 'Challenges', ico: '🎯', color: '#FACC15', hidden: true,
  desc: 'تحديات قصيرة بتيست كيسز حقيقية. كل تحدي بيقيس مهارة واحدة.',
  lessons: [
    {
      id: 'ch-01', title: 'اعكس النص', minutes: 6, mode: 'js', goal: 'تشتغل على النصوص والمصفوفات.',
      blocks: [{ p: 'اكتب دالة بترجع النص معكوس.' }, { code: '"abc".split("").reverse().join("") // "cba"' }],
      task: 'اكتب <code>reverse(str)</code> بترجع النص معكوس.',
      starter: 'function reverse(str) {\n\n}\n', solution: 'function reverse(str) {\n  return str.split("").reverse().join("");\n}',
      hints: ['split ثم reverse ثم join.'], xp: 20,
      checks: [{ label: 'reverse("abc") = cba', expr: 'reverse("abc")', expect: 'cba' }, { label: 'reverse("Mahmoud")', expr: 'reverse("Mahmoud")', expect: 'دومحم' }]
    },
    {
      id: 'ch-02', title: 'أكبر رقم', minutes: 6, mode: 'js', goal: 'تلف على مصفوفة وتقارن.',
      blocks: [{ p: 'من غير Math.max — لف وقارن.' }],
      task: 'اكتب <code>maxNum(arr)</code> بترجع higher رقم في المصفوفة.',
      starter: 'function maxNum(arr) {\n\n}\n', solution: 'function maxNum(arr) {\n  let max = arr[0];\n  for (const n of arr) if (n > max) max = n;\n  return max;\n}',
      hints: ['ابدأ بأول عنصر كأكبر قيمة، وقارن الباقي.'], xp: 20,
      checks: [{ label: '[3,9,2] = 9', expr: 'maxNum([3,9,2])', expect: 9 }, { label: '[-5,-1,-9] = -1', expr: 'maxNum([-5,-1,-9])', expect: -1 }]
    },
    {
      id: 'ch-03', title: 'عدّ الحروف', minutes: 7, mode: 'js', goal: 'تستخدم كائن كعدّاد.',
      blocks: [{ p: 'عايز تعرف كل حرف اتكرر كام مرة — الكائن هو الحل.' }],
      task: 'اكتب <code>countChars(str)</code> بترجع كائن فيه كل حرف وعدده.',
      starter: 'function countChars(str) {\n\n}\n', solution: 'function countChars(str) {\n  const out = {};\n  for (const ch of str) out[ch] = (out[ch] || 0) + 1;\n  return out;\n}',
      hints: ['out[ch] = (out[ch] || 0) + 1'], xp: 25,
      checks: [{ label: 'عدّ حروف "aab"', expr: 'countChars("aab")', expect: { a: 2, b: 1 } }, { label: 'نص فاضي', expr: 'countChars("")', expect: {} }]
    },
    {
      id: 'ch-04', title: 'FizzBuzz', minutes: 8, mode: 'js', goal: 'أشهر سؤال مقابلات في العالم.',
      blocks: [{ p: 'اقرا السؤال: لكل رقم من 1 لـ n — لو يقبل القسمة على 3 و5 اكتب FizzBuzz، على 3 Fizz، على 5 Buzz، غير كده الرقم.' }],
      task: 'اكتب <code>fizzbuzz(n)</code> بترجع مصفوفة بالنتايج.',
      starter: 'function fizzbuzz(n) {\n\n}\n', solution: 'function fizzbuzz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) out.push("FizzBuzz");\n    else if (i % 3 === 0) out.push("Fizz");\n    else if (i % 5 === 0) out.push("Buzz");\n    else out.push(i);\n  }\n  return out;\n}',
      hints: ['ابدأ بشرط 15 الأول.', 'بعد كده 3، بعد كده 5.'], xp: 30,
      checks: [{ label: 'fizzbuzz(5)', expr: 'fizzbuzz(5)', expect: [1, 2, 'Fizz', 4, 'Buzz'] }, { label: 'fizzbuzz(15) آخر عنصر', expr: 'fizzbuzz(15)[14]', expect: 'FizzBuzz' }]
    },
    {
      id: 'ch-05', title: 'زر العدّاد', minutes: 8, mode: 'js', goal: 'تدمج DOM مع حدث.',
      blocks: [{ p: 'عندك زر وعدّاد في الصفحة. كل ضغطة تزوّد العدد وتحدّث النص.' }],
      task: 'خلي زر <code>#inc</code> يزوّد <code>#num</code> بواحد كل ضغطة.',
      starter: 'let count = 0;\nconst btn = document.querySelector("#inc");\n\n', solution: 'let count = 0;\nconst btn = document.querySelector("#inc");\nbtn.addEventListener("click", () => {\n  count++;\n  document.querySelector("#num").textContent = count;\n});\nbtn.click();\nbtn.click();',
      fixture: '<button id="inc">+</button><span id="num">0</span>',
      hints: ['addEventListener("click", ...) وبعدها حدّث textContent.'], xp: 25,
      checks: [{ label: 'العدد بقى 2', expr: 'count', expect: 2 }, { label: 'النص اتحدث', expr: 'document.querySelector("#num").textContent', expect: '2' }]
    },
    {
      id: 'ch-06', title: 'متوسط الزوجي', minutes: 8, mode: 'python', goal: 'تلف وتفلتر في Python.',
      blocks: [{ p: 'احسب متوسط الأرقام الزوجية بس.' }],
      task: 'اكتب دالة <code>avg_even(nums)</code> بترجع متوسط الأرقام الevenة.',
      starter: 'def avg_even(nums):\n    pass\n', solution: 'def avg_even(nums):\n    evens = [n for n in nums if n % 2 == 0]\n    return sum(evens) / len(evens) if evens else 0',
      hints: ['اعمل قائمة الزوجي، وبعدين sum/len.', 'لو مفيش زوجي ارجع 0.'], xp: 25,
      checks: [{ label: 'avg_even([1,2,3,4]) = 3', expr: 'avg_even([1,2,3,4])', expect: 3 }, { label: 'nothing even = 0', expr: 'avg_even([1,3])', expect: 0 }]
    },
    {
      id: 'ch-07', title: 'بطاقة شخصية', minutes: 8, mode: 'html', goal: 'HTML + CSS في تمرين واحد.',
      blocks: [{ p: 'اعمل كارت فيه صورة واسم ووصف وزر، بخلفية غامقة وأركان مدورة.' }],
      task: 'ابني كارت .profile فيه img بـ alt، h2، p، وزر، وأركان مدورة 16px.',
      starter: '<style>\n  .profile { }\n</style>\n<div class="profile">\n\n</div>', solution: '<style>\n  .profile { background:#12121f; color:#fff; border-radius:16px; padding:20px; text-align:center; }\n</style>\n<div class="profile">\n  <img src="me.jpg" alt="my photo">\n  <h2>Mahmoud</h2>\n  <p>web developer</p>\n  <button>Contact</button>\n</div>',
      hints: ['image مع alt، h2، p، button جوه .profile.'], xp: 20,
      checks: [
        { label: 'في صورة بـ alt', fn: (c) => { const i = c.q('.profile img'); return !!i && (i.getAttribute('alt') || '').length > 1 || 'الصورة أو الـ alt ناقص' } },
        { label: 'في اسم ووصف وزر', fn: (c) => c.count('.profile h2') === 1 && c.count('.profile p') === 1 && c.count('.profile button') === 1 || 'ناقص عنصر' },
        { label: 'الأركان مدورة', fn: (c) => c.css('.profile', 'borderTopLeftRadius') === '16px' || 'border-radius ناقص' }
      ]
    },
    {
      id: 'ch-08', title: 'تنظيف البيانات', minutes: 9, mode: 'js', goal: 'تتعامل مع بيانات API حقيقية.',
      blocks: [{ p: 'البيانات الجاية من API دايمًا فيها فاضي وأسماء مش نظيفة. نظّفها قبل العرض.' }],
      task: 'اكتب <code>clean(rows)</code> بترجع الأسماء اللي مش فاضية، من غير مسافات، وبحروف كبيرة أول حرف.',
      starter: 'function clean(rows) {\n\n}\n', solution: 'function clean(rows) {\n  return rows\n    .filter((r) => r.name && r.name.trim())\n    .map((r) => r.name.trim())\n    .map((n) => n.charAt(0).toUpperCase() + n.slice(1));\n}',
      hints: ['filter ثم map للتنظيف ثم map لتكبير أول حرف.'], xp: 30,
      checks: [
        { label: 'بينضف صح', expr: 'clean([{name:" ahmed "},{name:""},{name:null}])', expect: ['Ahmed'] },
        { label: 'بيسيب الأسماء', expr: 'clean([{name:"sara"},{name:"mona"}])', expect: ['Sara', 'Mona'] }
      ]
    }
  ]
});

window.CURRICULUM.push({
  id: 'debuglab', title: 'مختبر الأخطاء', subtitle: 'Debug Lab', ico: '🐞', color: '#ff5470', hidden: true,
  desc: 'كود مكسور — مهمتك تلاقي الغلط وتصلّحه. كل تمرين بيشرح نوع الخطأ اللي هتتعلمه.',
  lessons: [
    {
      id: 'dbg-01', title: 'خطأ في الحلقة', minutes: 6, mode: 'js', goal: 'تصلّح شرط حلقة.',
      blocks: [{ p: 'الكود ده المفروض يطبع من 1 لـ 5 بس بيطبع 6 كمان. ليه؟' }, { code: 'for (let i = 1; i <= 5; i++)  // صح\nfor (let i = 1; i <= 6; i++)  // wrong' }],
      task: 'صلّح الحلقة بحيث تطبع 1 لـ 5 وتجمعهم في sum.',
      starter: 'let sum = 0;\nfor (let i = 1; i <= 6; i++) {\n  sum += i;\n}\nconsole.log(sum);',
      solution: 'let sum = 0;\nfor (let i = 1; i <= 5; i++) {\n  sum += i;\n}\nconsole.log(sum);',
      hints: ['بص على شرط التوقف i <= 6.'], xp: 15,
      checks: [{ label: 'المجموع = 15', expr: 'sum', expect: 15 }]
    },
    {
      id: 'dbg-02', title: 'دالة بترجع غلط', minutes: 6, mode: 'js', goal: 'تفرّق بين الطباعة والإرجاع.',
      blocks: [{ p: 'الدالة بتطبع الناتج بس مش بترجعه، فالمتغير اللي بره بياخد undefined.' }],
      task: 'صلّح الدالة بحيث ترجع الناتج مش تطبعه.',
      starter: 'function double(n) {\n  console.log(n * 2);\n}\nconst x = double(5);',
      solution: 'function double(n) {\n  return n * 2;\n}\nconst x = double(5);',
      hints: ['استبدل console.log بـ return.'], xp: 15,
      checks: [{ label: 'x = 10', expr: 'x', expect: 10 }]
    },
    {
      id: 'dbg-03', title: 'المقارنة الغلط', minutes: 7, mode: 'js', goal: 'تفهم == مقابل ===.',
      blocks: [{ p: 'الدالة بترجع true لنص مش رقم بسبب <code>==</code>.' }],
      task: 'صلّح الدالة بحيث ترجع true للأرقام بس.',
      starter: 'function isNumber(v) {\n  return typeof v == "number";\n}\n// عايز isNumber(5) true و isNumber("5") false',
      solution: 'function isNumber(v) {\n  return typeof v === "number";\n}',
      hints: ['typeof بترجع نص، استخدم === .'], xp: 15,
      checks: [{ label: 'رقم = true', expr: 'isNumber(5)', expect: true }, { label: 'نص = false', expr: 'isNumber("5")', expect: false }]
    },
    {
      id: 'dbg-04', title: 'العنصر مش موجود', minutes: 7, mode: 'js', goal: 'تتعامل مع null من DOM.',
      blocks: [{ p: 'الكود بيدور على عنصر مش موجود في الصفحة، فبيوقع بـ TypeError.' }],
      task: 'صلّح الكود بحيث يشتغل من غير ما يقع، ويطبع "nothing" لو العنصر مش موجود.',
      starter: 'const el = document.querySelector("#missing");\nconsole.log(el.textContent);',
      solution: 'const el = document.querySelector("#missing");\nconsole.log(el ? el.textContent : "nothing");',
      fixture: '<div id="other">x</div>',
      hints: ['شيك على el قبل ما تقرا منه.', 'استخدم ? : أو && .'], xp: 20,
      checks: [{ label: 'الكود مبيقعش', expr: 'typeof el', expect: 'object' }]
    },
    {
      id: 'dbg-05', title: 'نسخ المصفوفة', minutes: 8, mode: 'js', goal: 'تفهم إن المصفوفة مرجع.',
      blocks: [{ p: 'لما تعمل <code>const b = a</code> مش بتنسخ — الاتنين بيشاوروا على نفس المصفوفة.' }],
      task: 'صلّح الكود بحيث <code>copy</code> تبقى نسخة مستقلة: تعديل copy ما يأثرش على original.',
      starter: 'const original = [1, 2, 3];\nconst copy = original;\ncopy.push(4);',
      solution: 'const original = [1, 2, 3];\nconst copy = [...original];\ncopy.push(4);',
      hints: ['استخدم spread: [...original]'], xp: 20,
      checks: [{ label: 'copy فيها 4', expr: 'copy.length', expect: 4 }, { label: 'original لسه 3', expr: 'original.length', expect: 3 }]
    }
  ]
});

;
window.EXAM = {
  title: 'الاختبار النهائي', pass: 80,
  questions: [
    { tag: 'HTML', q: 'إيه الوسم الصح لعنوان الصفحة الرئيسي (الأهم)؟', opts: ['&lt;h6&gt;', '&lt;h1&gt;', '&lt;title&gt;', '&lt;head&gt;'], a: 1 },
    { tag: 'HTML', q: 'إيه وظيفة الخاصية alt في الصورة؟', opts: ['تحدد حجم الصورة', 'تحدد لون الصورة', 'وصف بديل لو الصورة مش ظهرت', 'تفتح الصورة في تاب جديد'], a: 2 },
    { tag: 'HTML', q: 'أنهي عنصر بيحتوي على المحتوى الأساسي للصفحة؟', opts: ['&lt;header&gt;', '&lt;main&gt;', '&lt;footer&gt;', '&lt;nav&gt;'], a: 1 },
    { tag: 'HTML', q: 'الفرق بين ul و ol؟', opts: ['مفيش فرق', 'ul نقط و ol مرقّمة', 'ul للصور و ol للنصوص', 'ol للجداول'], a: 1 },
    { tag: 'CSS', q: 'إيه اللي بيفصل المحتوى عن إطار العنصر؟', opts: ['margin', 'padding', 'border', 'gap'], a: 1 },
    { tag: 'CSS', q: 'إيه القيمة اللي بتخلي العناصر جنب بعضها في صف؟', opts: ['display: block', 'display: flex', 'position: absolute', 'float: none'], a: 1 },
    { tag: 'CSS', q: 'عايز 3 أعمدة متساوية بـ Grid. إيه الصح؟', opts: ['grid-template-columns: 3', 'grid-template-columns: repeat(3, 1fr)', 'grid-columns: 3fr', 'display: grid; columns: 3'], a: 1 },
    { tag: 'CSS', q: 'إيه وظيفة @media (max-width: 600px)؟', opts: ['تحمّل صورة أصغر', 'تطبق قواعد على الشاشات الصغيرة', 'تمنع السكرول', 'تغيّر لغة الصفحة'], a: 1 },
    { tag: 'CSS', q: 'أنهي خاصية بتدير أركان العنصر؟', opts: ['border-radius', 'box-shadow', 'border-style', 'outline'], a: 0 },
    { tag: 'JS', q: 'إيه الفرق بين let و const؟', opts: ['مفيش فرق', 'let بيتغير و const ثابت', 'const أسرع', 'let للنصوص بس'], a: 1 },
    { tag: 'JS', q: 'إيه ناتج 5 === "5"؟', opts: ['true', 'false', 'undefined', 'خطأ'], a: 1 },
    { tag: 'JS', q: 'إيه ناتج [1,2,3].map(n => n * 2)؟', opts: ['[1,2,3]', '[2,4,6]', '6', 'undefined'], a: 1 },
    { tag: 'JS', q: 'إيه اللي بترجعه الدالة لو مفيش return؟', opts: ['null', '0', 'undefined', 'false'], a: 2 },
    { tag: 'JS', q: 'إيه أول فهرس في المصفوفة؟', opts: ['1', '0', '-1', 'حسب المصفوفة'], a: 1 },
    { tag: 'JS', q: 'إزاي تختار عنصر بالـ id في الـ DOM؟', opts: ['document.querySelector(".x")', 'document.getElementById("x")', 'document.body.x', 'document.find("x")'], a: 1 },
    { tag: 'JS', q: 'إيه وظيفة addEventListener؟', opts: ['تضيف عنصر للصفحة', 'تسمع لحدث وتنفّذ دالة', 'تحذف عنصر', 'تغيّر الستايل'], a: 1 },
    { tag: 'JS', q: 'إيه نوع ناتج JSON.parse؟', opts: ['نص', 'كائن', 'رقم', 'دالة'], a: 1 },
    { tag: 'Python', q: 'إزاي بتطبع في Python؟', opts: ['console.log()', 'print()', 'echo', 'printf()'], a: 1 },
    { tag: 'Python', q: 'إيه اللي بيحدد البلوكات في Python؟', opts: ['الأقواس {}', 'المسافات البادئة', 'الفاصلة المنقوطة', 'كلمة end'], a: 1 },
    { tag: 'Python', q: 'range(1, 5) بتدي؟', opts: ['1,2,3,4,5', '1,2,3,4', '0,1,2,3,4', '5'], a: 1 },
    { tag: 'Python', q: 'إزاي تعرّف دالة؟', opts: ['function f()', 'def f():', 'fun f()', 'const f = ()'], a: 1 },
    { tag: 'SQL', q: 'إيه الأمر اللي بيجيب بيانات؟', opts: ['GET', 'SELECT', 'FETCH', 'SHOW'], a: 1 },
    { tag: 'SQL', q: 'إيه اللي بيفلتر الصفوف؟', opts: ['WHERE', 'ORDER BY', 'GROUP', 'LIMIT'], a: 0 },
    { tag: 'Backend', q: 'إيه كود الحالة لما المورد مش موجود؟', opts: ['200', '201', '404', '500'], a: 2 },
    { tag: 'Backend', q: 'ليه بنخزن الباسورد مشفّر (hash)؟', opts: ['عشان أسرع', 'عشان لو الداتابيز اتسربت مايتعرفش الباسورد', 'عشان يبقى أقصر', 'مش لازم'], a: 1 },
    { tag: 'Git', q: 'إيه الأمر اللي بيحفظ التغييرات؟', opts: ['git save', 'git commit', 'git push', 'git add'], a: 1 },
    { tag: 'Git', q: 'إيه وظيفة الفرع (branch)؟', opts: ['نسخة مستقلة للتجريب', 'حذف الملفات', 'رفع الموقع', 'تغيير اللغة'], a: 0 },
    { tag: 'React', q: 'المكوّن في React عبارة عن إيه؟', opts: ['ملف CSS', 'دالة بترجع واجهة', 'قاعدة بيانات', 'أمر طرفية'], a: 1 },
    { tag: 'React', q: 'ليه بنستخدم key في القوائم؟', opts: ['للشكل', 'عشان React يعرف يحدّث العناصر صح', 'للترتيب الأبجدي', 'مش مهم'], a: 1 },
    { tag: 'أساسيات', q: 'إيه أول خطوة في حل أي مشكلة برمجية؟', opts: ['اكتب كود فورًا', 'افهم المشكلة وقسّمها لخطوات', 'دور على حل جاهز', 'اسأل حد يحلها'], a: 1 }
  ]
};
