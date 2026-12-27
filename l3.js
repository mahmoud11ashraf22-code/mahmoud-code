window.CURRICULUM.push({
  id: 'react', title: 'React', subtitle: 'بناء واجهات حديثة', ico: '⚛️', color: '#22e1ff',
  desc: 'أشهر مكتبة واجهات في العالم. هتفهم المكوّنات والخصائص والحالة — بنفس المنطق اللي React بيشتغل بيه جوه.',
  lessons: [
    {
      id: 'react-01', title: 'المكوّن (Component)', minutes: 7, mode: 'js',
      goal: 'تفهم إن المكوّن دالة بترجع واجهة.',
      blocks: [],
      task: 'اكتب <code>Welcome()</code> بترجع عنصر <code>{ type: "h1", props: { children: "Hello World" } }</code>.',
      starter: 'function Welcome() {\n\n}\n',
      solution: 'function Welcome() {\n  return { type: "h1", props: { children: "Hello World" } };\n}',
      hints: ['الدالة بترجع كائن فيه type و props، وجوه props فيه children.'],
      checks: [
        { label: 'النوع h1', expr: 'Welcome().type', expect: 'h1' },
        { label: 'النص صح', expr: 'Welcome().props.children', expect: 'Hello World' }
      ]
    },
    {
      id: 'react-02', title: 'الخصائص (Props)', minutes: 8, mode: 'js',
      goal: 'تمرر بيانات لمكوّن.',
      blocks: [],
      task: 'اكتب <code>Card({title, body})</code> بترجع div كلاسه "card" وأولاده [title, body].',
      starter: 'function Card({ title, body }) {\n\n}\n',
      solution: 'function Card({ title, body }) {\n  return { type: "div", props: { className: "card", children: [title, body] } };\n}',
      hints: ['children مصفوفة فيها title و body.'],
      checks: [
        { label: 'الكلاس card', expr: 'Card({title:"أ", body:"ب"}).props.className', expect: 'card' },
        { label: 'الأبناء صح', expr: 'Card({title:"أ", body:"ب"}).props.children.join(",")', expect: 'أ,ب' }
      ]
    },
    {
      id: 'react-03', title: 'الحالة (State)', minutes: 9, mode: 'js',
      goal: 'تغيّر الحالة من غير ما تعدّل الأصل.',
      blocks: [],
      task: 'اكتب <code>increment(state)</code> بترجع حالة جديدة بزيادة 1، و<code>addItem(state, item)</code> بترجع حالة جديدة بمصفوفة فيها العنصر الجديد.',
      starter: 'function increment(state) {\n\n}\nfunction addItem(state, item) {\n\n}\n',
      solution: 'function increment(state) {\n  return { ...state, count: state.count + 1 };\n}\nfunction addItem(state, item) {\n  return { ...state, items: [...state.items, item] };\n}',
      hints: ['{ ...state, count: state.count + 1 }', '{ ...state, items: [...state.items, item] }'],
      checks: [
        { label: 'increment بترجع 1', expr: 'increment({count:0}).count', expect: 1 },
        { label: 'الحالة الأصلية متغيرتش', expr: '(() => { const s = {count:0}; increment(s); return s.count; })()', expect: 0 },
        { label: 'addItem بتضيف', expr: 'addItem({items:[]}, "أ").items.length', expect: 1 }
      ]
    },
    {
      id: 'react-04', title: 'القوائم والمفاتيح', minutes: 8, mode: 'js',
      goal: 'ترسم مصفوفة عناصر بمفاتيح صح.',
      blocks: [],
      task: 'اكتب <code>renderList(items)</code> بترجع ul وأولادها عناصر li كل واحد ليه key.',
      starter: 'function renderList(items) {\n\n}\n',
      solution: 'function renderList(items) {\n  return {\n    type: "ul",\n    props: {\n      children: items.map((s) => ({ type: "li", props: { key: s, children: s } }))\n    }\n  };\n}',
      hints: ['return { type: "ul", props: { children: items.map(...) } }'],
      checks: [
        { label: 'النوع ul', expr: 'renderList(["أ","ب"]).type', expect: 'ul' },
        { label: 'عنصرين li', expr: 'renderList(["أ","ب"]).props.children.length', expect: 2 },
        { label: 'في key', expr: 'renderList(["أ","ب"]).props.children[0].props.key', expect: 'أ' }
      ]
    },
    {
      id: 'react-05', title: 'الأحداث', minutes: 7, mode: 'js',
      goal: 'تربط دالة بزر.',
      blocks: [],
      task: 'اكتب <code>makeButton(label, onClick)</code> بترجع عنصر button فيه onClick وchildren.',
      starter: 'function makeButton(label, onClick) {\n\n}\n',
      solution: 'function makeButton(label, onClick) {\n  return { type: "button", props: { onClick, children: label } };\n}',
      hints: ['{ type: "button", props: { onClick, children: label } }'],
      checks: [
        { label: 'النوع button', expr: 'makeButton("x", () => 1).type', expect: 'button' },
        { label: 'الحدث مربوط', expr: 'typeof makeButton("x", () => 1).props.onClick', expect: 'function' },
        { label: 'النص صح', expr: 'makeButton("Start", () => 1).props.children', expect: 'Start' }
      ]
    },
    {
      id: 'react-06', title: 'مشروع: منطق تطبيق React', minutes: 15, mode: 'js', kind: 'project', xp: 60,
      goal: 'تبني reducer كامل لتطبيق مهام.',
      blocks: [],
      task: 'كمّل <code>reducer(state, action)</code> بثلاث أحداث: ADD و REMOVE و TOGGLE.',
      starter: 'function reducer(state, action) {\n  switch (action.type) {\n    // اكتب الحالات\n    default:\n      return state;\n  }\n}\n',
      solution: 'function reducer(state, action) {\n  switch (action.type) {\n    case "ADD":\n      return { ...state, items: [...state.items, { title: action.title, done: false }] };\n    case "REMOVE":\n      return { ...state, items: state.items.filter((_, i) => i !== action.index) };\n    case "TOGGLE":\n      return { ...state, items: state.items.map((it, i) => i === action.index ? { ...it, done: !it.done } : it) };\n    default:\n      return state;\n  }\n}',
      hints: ['ADD: [...state.items, {...}]', 'REMOVE: filter', 'TOGGLE: map مع تبديل done'],
      checks: [
        { label: 'ADD بتضيف', expr: 'reducer({items:[]}, {type:"ADD", title:"أ"}).items.length', expect: 1 },
        { label: 'TOGGLE بتعكس', expr: 'reducer({items:[{title:"أ",done:false}]}, {type:"TOGGLE", index:0}).items[0].done', expect: true },
        { label: 'REMOVE بتحذف', expr: 'reducer({items:[{title:"أ",done:false},{title:"ب",done:false}]}, {type:"REMOVE", index:0}).items.length', expect: 1 },
        { label: 'الحالة القديمة متغيرتش', expr: '(() => { const s={items:[]}; reducer(s,{type:"ADD",title:"أ"}); return s.items.length; })()', expect: 0 }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'python', title: 'Python', subtitle: 'لغة الباك اند والذكاء الاصطناعي', ico: '🐍', color: '#b6ff3c',
  desc: 'لغة بسيطة وقوية، بتشتغل في السيرفرات وتحليل البيانات والذكاء الاصطناعي. هتكتبها وتشغّلها جوه الصفحة فعليًا.',
  lessons: [
    {
      id: 'py-01', title: 'أول كود Python', minutes: 5, mode: 'python',
      goal: 'تطبع أول سطر بلغة Python.',
      blocks: [],
      task: 'اطبع: <b>I am learning Python</b>',
      starter: '# اكتب الكود هنا\n',
      solution: 'print("I am learning Python")',
      hints: ['print("النص")'],
      checks: [{ label: 'الرسالة ظهرت', stdout: 'I am learning Python', mode: 'contains' }]
    },
    {
      id: 'py-02', title: 'المتغيرات والأنواع', minutes: 7, mode: 'python',
      goal: 'تخزن قيم وتعرف نوعها.',
      blocks: [],
      task: 'اعمل متغير <code>price</code> = 250، و<code>qty</code> = 3، و<code>total</code> = حاصل ضربهم، واطبع الإجمالي.',
      starter: 'price = 250\n',
      solution: 'price = 250\nqty = 3\ntotal = price * qty\nprint(total)',
      hints: ['total = price * qty', 'print(total)'],
      checks: [
        { label: 'total = 750', expr: 'total', expect: 750 },
        { label: 'total نوعه رقم correct', expr: 'type(total).__name__', expect: 'int' },
        { label: 'طبعت الإجمالي', stdout: '750', mode: 'contains' }
      ]
    },
    {
      id: 'py-03', title: 'الشروط', minutes: 8, mode: 'python',
      goal: 'تكتب if / elif / else بمسافات صح.',
      blocks: [],
      task: 'اكتب دالة <code>grade(score)</code> بترجع "Excellent" لو 90+، "Good" لو 75+، "Weak" غير كده.',
      starter: 'def grade(score):\n    # اكتب الشروط\n    pass\n',
      solution: 'def grade(score):\n    if score >= 90:\n        return "Excellent"\n    elif score >= 75:\n        return "Good"\n    else:\n        return "Weak"\n\nprint(grade(95))',
      hints: ['def grade(score): ثم if / elif / else وكل واحدة return.'],
      checks: [
        { label: 'grade(95) = Excellent', expr: 'grade(95)', expect: 'Excellent' },
        { label: 'grade(80) = Good', expr: 'grade(80)', expect: 'Good' },
        { label: 'grade(10) = Weak', expr: 'grade(10)', expect: 'Weak' }
      ]
    },
    {
      id: 'py-04', title: 'الحلقات', minutes: 8, mode: 'python',
      goal: 'تلف على الأرقام والعناصر.',
      blocks: [],
      task: 'اطبع الأرقام الevenة من 1 لـ 20، واحسب مجموعها في متغير <code>even_sum</code>.',
      starter: 'even_sum = 0\n',
      solution: 'even_sum = 0\nfor i in range(1, 21):\n    if i % 2 == 0:\n        print(i)\n        even_sum += i',
      hints: ['for i in range(1, 21): ولو i % 2 == 0 اعمل اللازم.'],
      checks: [
        { label: 'even_sum = 110', expr: 'even_sum', expect: 110 },
        { label: 'طبعت 20', stdout: '20', mode: 'contains' }
      ]
    },
    {
      id: 'py-05', title: 'الدوال', minutes: 9, mode: 'python',
      goal: 'تكتب دالة بمعاملات وقيمة راجعة.',
      blocks: [],
      task: 'اكتب دالة <code>avg(nums)</code> بترجع متوسط قائمة أرقام، ودالة <code>is_pass(nums)</code> بترجع True لو المتوسط 50+.',
      starter: 'def avg(nums):\n    pass\n\ndef is_pass(nums):\n    pass\n',
      solution: 'def avg(nums):\n    return sum(nums) / len(nums)\n\ndef is_pass(nums):\n    return avg(nums) >= 50\n\nprint(avg([60, 70, 80]), is_pass([60, 70, 80]))',
      hints: ['sum(nums) / len(nums)', 'is_pass = avg(nums) >= 50'],
      checks: [
        { label: 'avg([60,70,80]) = 70', expr: 'avg([60,70,80])', expect: 70 },
        { label: 'is_pass بترجع True', expr: 'is_pass([60,70,80])', expect: true },
        { label: 'is_pass بترجع False', expr: 'is_pass([10,20])', expect: false }
      ]
    },
    {
      id: 'py-06', title: 'القوائم والقواميس', minutes: 9, mode: 'python',
      goal: 'تخزن مجموعات بيانات منظمة.',
      blocks: [],
      task: 'اعمل قاموس <code>student</code> فيه name و skills (قائمة)، وضيف مهارة جديدة، واطبع عدد المهارات.',
      starter: 'student = {"name": "Mahmoud", "skills": ["HTML"]}\n',
      solution: 'student = {"name": "Mahmoud", "skills": ["HTML"]}\nstudent["skills"].append("Python")\nprint(len(student["skills"]))',
      hints: ['student["skills"].append("Python")', 'len(student["skills"])'],
      checks: [
        { label: 'المهارات بقت 2', expr: 'len(student["skills"])', expect: 2 },
        { label: 'الاسم موجود', expr: 'student["name"]', expect: 'Mahmoud' }
      ]
    },
    {
      id: 'py-07', title: 'النصوص والملفات', minutes: 9, mode: 'python',
      goal: 'تقسّم نص وتعالجه — ده اللي هتعمله مع أي بيانات.',
      blocks: [],
      task: 'عندك نص فيه أسماء مفصولة بفاصلة. اعمل قائمة <code>names</code> من غير مسافات زايدة، واطبع عدد الأسماء.',
      starter: 'raw = " Ahmed , Sara ,Mahmoud "\n',
      solution: 'raw = " Ahmed , Sara ,Mahmoud "\nnames = [n.strip() for n in raw.split(",")]\nprint(len(names))',
      hints: ['split(",") بعدين strip لكل عنصر — أو list comprehension.'],
      checks: [
        { label: 'في 3 أسماء', expr: 'len(names)', expect: 3 },
        { label: 'المسافات اتشالت', expr: 'names[0]', expect: 'Ahmed' }
      ]
    },
    {
      id: 'py-08', title: 'مشروع: مدير مهام', minutes: 16, mode: 'python', kind: 'project', xp: 60,
      goal: 'تبني برنامج مهام كامل بلغة Python.',
      blocks: [],
      task: 'كمّل الدوال التلاتة بحيث تشتغل صح على القائمة <code>tasks</code>.',
      starter: 'tasks = []\n\ndef add(title):\n    pass\n\ndef done(title):\n    pass\n\ndef pending():\n    pass\n',
      solution: 'tasks = []\n\ndef add(title):\n    tasks.append({"title": title, "done": False})\n\ndef done(title):\n    for t in tasks:\n        if t["title"] == title:\n            t["done"] = True\n\ndef pending():\n    return len([t for t in tasks if not t["done"]])',
      hints: ['add: tasks.append({...})', 'done: لف على tasks وغيّر done للمهمة المطلوبة.', 'pending: len([t for t in tasks if not t["done"]])'],
      checks: [
        { label: 'add بتضيف', expr: '(add("أ"), add("ب"), len(tasks))[2]', expect: 2 },
        { label: 'pending = 2', expr: 'pending()', expect: 2 },
        { label: 'done بتنجز', expr: '(done("أ"), pending())[1]', expect: 1 }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'backend', title: 'الباك اند وقواعد البيانات', subtitle: 'السيرفر والـ API', ico: '🗄️', color: '#a78bfa',
  desc: 'الجزء اللي المستخدم مش بيشوفه: السيرفر، الـ API، قاعدة البيانات، والأمان. هنا التطبيق بيبقى حقيقي.',
  lessons: [
    {
      id: 'be-01', title: 'العميل والسيرفر', minutes: 7, mode: 'js',
      goal: 'تفهم رحلة الطلب من المتصفح للسيرفر ورجوعه.',
      blocks: [],
      task: 'اعمل كائن <code>req</code> يمثل طلب: method = "GET"، path = "/students"، headers فيه Accept = "application/json".',
      starter: 'const req = {\n\n};\n',
      solution: 'const req = {\n  method: "GET",\n  path: "/students",\n  headers: { Accept: "application/json" }\n};\nconsole.log(req);',
      hints: ['الكائن فيه 3 خصائص: method و path و headers.', 'headers نفسه كائن جواه Accept.'],
      checks: [
        { label: 'method = GET', expr: 'req.method', expect: 'GET' },
        { label: 'path = /students', expr: 'req.path', expect: '/students' },
        { label: 'في هيدر Accept', expr: 'req.headers.Accept', expect: 'application/json' }
      ]
    },
    {
      id: 'be-02', title: 'JSON و API', minutes: 8, mode: 'js',
      goal: 'تقرا رد API وتستخرج منه اللي محتاجه.',
      blocks: [],
      task: 'عندك <code>raw</code> فيه رد API. استخرج <code>names</code> (مصفوفة أسماء) و<code>topScore</code> (أعلى درجة) و<code>count</code> (عدد المستخدمين).',
      starter: 'const raw = \'{"users":[{"name":"Mahmoud","score":92},{"name":"Sara","score":85},{"name":"Mariam","score":95}]}\';\n\n',
      solution: 'const raw = \'{"users":[{"name":"Mahmoud","score":92},{"name":"Sara","score":85},{"name":"Mariam","score":95}]}\';\nconst data = JSON.parse(raw);\nconst names = data.users.map((u) => u.name);\nconst topScore = Math.max(...data.users.map((u) => u.score));\nconst count = data.users.length;',
      hints: ['JSON.parse(raw).users', 'الأسماء بـ map، وأعلى درجة بـ Math.max(...).'],
      checks: [
        { label: 'names فيها 3 أسماء', expr: 'names.length', expect: 3 },
        { label: 'أول اسم Mahmoud', expr: 'names[0]', expect: 'Mahmoud' },
        { label: 'topScore = 95', expr: 'topScore', expect: 95 },
        { label: 'count = 3', expr: 'count', expect: 3 }
      ]
    },
    {
      id: 'be-03', title: 'SQL: أول استعلام', minutes: 9, mode: 'sql',
      goal: 'تقرا بيانات من جدول بقاعدة بيانات.',
      blocks: [],
      task: 'هات كل بيانات الطلاب من جدول <code>students</code>.',
      starter: 'SELECT ',
      solution: 'SELECT * FROM students;',
      hints: ['SELECT * FROM students;'],
      checks: [
        { label: 'رجّعت 6 صفوف', expect: [[1, 'Mahmoud', 92, 'Cairo'], [2, 'Sara', 85, 'الإسكندرية'], [3, 'Ahmed', 70, 'Assiut'], [4, 'Mariam', 95, 'Cairo'], [5, 'يوسف', 60, 'Assiut'], [6, 'نور', 78, 'الإسكندرية']] }
      ]
    },
    {
      id: 'be-04', title: 'SQL: فلترة وترتيب', minutes: 10, mode: 'sql',
      goal: 'تختار صفوف بشروط وترتبها.',
      blocks: [],
      task: 'هات <code>name</code> و <code>score</code> للطلاب اللي درجتهم 80 أو أكتر، مرتبين من الأعلى للأقل.',
      starter: 'SELECT ',
      solution: 'SELECT name, score FROM students WHERE score >= 80 ORDER BY score DESC;',
      hints: ['SELECT name, score FROM students WHERE score >= 80 ORDER BY score DESC'],
      checks: [
        { label: 'النتيجة صح ومرتبة', expect: [['Mariam', 95], ['Mahmoud', 92], ['Sara', 85]] }
      ]
    },
    {
      id: 'be-05', title: 'أول سيرفر: دالة المعالج', minutes: 10, mode: 'js',
      goal: 'تكتب أول معالج طلب (request handler).',
      blocks: [],
      task: 'اكتب <code>handler(req)</code>: لو المسار <code>/students</code> والميثود GET يرجّع 200 وجسمه <code>students</code>، غير كده 404 وجسمه فيه error.',
      starter: 'const students = [{ id: 1, name: "Mahmoud" }];\n\nfunction handler(req) {\n\n}\n',
      solution: 'const students = [{ id: 1, name: "Mahmoud" }];\n\nfunction handler(req) {\n  if (req.method === "GET" && req.path === "/students") {\n    return { status: 200, body: students };\n  }\n  return { status: 404, body: { error: "not found" } };\n}',
      hints: ['قارن req.path و req.method الأول.', 'بعدين return { status, body }.'],
      checks: [
        { label: 'GET /students بيرجع 200', expr: 'handler({method:"GET", path:"/students"}).status', expect: 200 },
        { label: 'الجسم فيه الطلاب', expr: 'handler({method:"GET", path:"/students"}).body.length', expect: 1 },
        { label: 'مسار wrong بيرجع 404', expr: 'handler({method:"GET", path:"/x"}).status', expect: 404 }
      ]
    },
    {
      id: 'be-06', title: 'الأمان والتحقق من المدخلات', minutes: 10, mode: 'js',
      goal: 'ترفض البيانات الغلط قبل ما تدخل قاعدة البيانات.',
      blocks: [],
      task: 'اكتب <code>validate(email, password)</code>: ترجع رسالة خطأ لو البريد مش فيه @، أو الباسورد أقل من 8 حروف، وإلا ترجع null.',
      starter: 'function validate(email, password) {\n\n}\n',
      solution: 'function validate(email, password) {\n  if (!email.includes("@")) return "invalid email";\n  if (password.length < 8) return "password too short";\n  return null;\n}',
      hints: ['شيك على كل شرط وارجع رسالة.', 'آخر سطر: return null.'],
      checks: [
        { label: 'بريد wrong مرفوض', expr: 'validate("abc", "12345678") !== null', expect: true },
        { label: 'باسورد قصير مرفوض', expr: 'validate("a@b.com", "123") !== null', expect: true },
        { label: 'بيانات صح مقبولة', expr: 'validate("a@b.com", "12345678")', expect: null }
      ]
    },
    {
      id: 'be-07', title: 'مشروع: API كامل', minutes: 18, mode: 'js', kind: 'project', xp: 60,
      goal: 'تبني API صغير فيه قراءة وإضافة وحذف.',
      blocks: [],
      task: 'كمّل <code>api(req)</code> بحيث تنفّذ المسارات التلاتة وترجّع { status, body }.',
      starter: 'let tasks = [{ id: 1, title: "learn JS" }];\nlet nextId = 2;\n\nfunction api(req) {\n\n}\n',
      solution: 'let tasks = [{ id: 1, title: "learn JS" }];\nlet nextId = 2;\n\nfunction api(req) {\n  if (req.method === "GET" && req.path === "/tasks") {\n    return { status: 200, body: tasks };\n  }\n  if (req.method === "POST" && req.path === "/tasks") {\n    const task = { id: nextId++, title: req.body.title };\n    tasks.push(task);\n    return { status: 201, body: task };\n  }\n  if (req.method === "DELETE" && req.path.startsWith("/tasks/")) {\n    const id = Number(req.path.split("/")[2]);\n    const i = tasks.findIndex((t) => t.id === id);\n    if (i === -1) return { status: 404, body: { error: "not found" } };\n    tasks.splice(i, 1);\n    return { status: 200, body: { deleted: id } };\n  }\n  return { status: 404, body: { error: "not found" } };\n}',
      hints: ['ابدأ بـ GET، وبعده POST، وبعده DELETE.', 'id من المسار: Number(req.path.split("/")[2]).'],
      checks: [
        { label: 'GET /tasks بيرجع 200', expr: 'api({method:"GET", path:"/tasks"}).status', expect: 200 },
        { label: 'POST بيضيف مهمة', expr: '(api({method:"POST", path:"/tasks", body:{title:"مشروع"}}), tasks.length)', expect: 2 },
        { label: 'المهمة الجديدة رجعت 201', expr: 'api({method:"POST", path:"/tasks", body:{title:"x"}}).status', expect: 201 },
        { label: 'DELETE بيحذف', expr: '(api({method:"DELETE", path:"/tasks/1"}), tasks.some(t => t.id === 1))', expect: false },
        { label: 'DELETE لمهمة مش موجودة 404', expr: 'api({method:"DELETE", path:"/tasks/999"}).status', expect: 404 }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'databases', title: 'قواعد البيانات', subtitle: 'SQL من الصفر', ico: '🧮', color: '#FACC15',
  desc: 'تخزين البيانات واسترجاعها. هتكتب SQL حقيقي على قاعدة بيانات شغالة جوه الصفحة.',
  lessons: [
    {
      id: 'db-01', title: 'العدّ والملخص', minutes: 7, mode: 'sql',
      goal: 'تعدّ الصفوف وتطلع ملخص من البيانات.',
      blocks: [],
      task: 'اعرف عدد الطلاب في جدول <code>students</code>.',
      starter: 'SELECT ',
      solution: 'SELECT COUNT(*) FROM students;',
      hints: ['SELECT COUNT(*) FROM students;'],
      checks: [{ label: 'العدد = 6', expect: [[6]] }]
    },
    {
      id: 'db-02', title: 'البحث النصي (LIKE)', minutes: 8, mode: 'sql',
      goal: 'تبحث جوه النصوص.',
      blocks: [],
      task: 'هات أسماء الطلاب اللي مدينتهم فيها «Cairo».',
      starter: 'SELECT ',
      solution: "SELECT name FROM students WHERE city LIKE '%Cairo%';",
      hints: ["WHERE city LIKE '%قاهرة%'"],
      checks: [{ label: 'رجّعت طالبين', expect: [['Mahmoud'], ['Mariam']] }]
    },
    {
      id: 'db-03', title: 'الترتيب والحد', minutes: 8, mode: 'sql',
      goal: 'ترتب النتايج وتاخد أعلى عدد.',
      blocks: [],
      task: 'هات اسم ودرجة أعلى 3 طلاب.',
      starter: 'SELECT ',
      solution: 'SELECT name, score FROM students ORDER BY score DESC LIMIT 3;',
      hints: ['ORDER BY score DESC بعدين LIMIT 3'],
      checks: [{ label: 'أعلى 3 صح', expect: [['Mariam', 95], ['Mahmoud', 92], ['Sara', 85]] }]
    },
    {
      id: 'db-04', title: 'تصميم جدول', minutes: 9, mode: 'sql',
      goal: 'تفكر في الأعمدة والعلاقات قبل ما تكتب كود.',
      blocks: [],
      task: 'هات كل الأعمدة للطلاب اللي درجتهم بين 70 و 90، مرتبين بالدرجة من الأقل للأعلى.',
      starter: 'SELECT ',
      solution: 'SELECT * FROM students WHERE score >= 70 AND score <= 90 ORDER BY score ASC;',
      hints: ['شرطين بـ AND، والترتيب ASC.'],
      checks: [{ label: 'النتيجة صح', expect: [[3, 'Ahmed', 70, 'Assiut'], [6, 'نور', 78, 'الإسكندرية'], [2, 'Sara', 85, 'الإسكندرية']] }]
    }
  ]
});
