window.CURRICULUM.push({
  id: 'react', title: 'React', subtitle: 'بناء واجهات حديثة', ico: '⚛️', color: '#22e1ff',
  desc: 'أشهر مكتبة واجهات في العالم. هتفهم المكوّنات والخصائص والحالة — بنفس المنطق اللي React بيشتغل بيه جوه.',
  lessons: [
    {
      id: 'react-01', title: 'المكوّن (Component)', minutes: 7, mode: 'js',
      goal: 'تفهم إن المكوّن دالة بترجع واجهة.',
      blocks: [
        { p: 'في React كل حاجة <b>مكوّن</b>: دالة بترجع شكل (JSX). React بيحوّل الـ JSX لكائنات اسمها عناصر:' },
        { code: 'function Welcome() {\n  return <h1>أهلاً</h1>;\n}\n\n// React بيشوفها كده:\n{ type: "h1", props: { children: "أهلاً" } }' },
        { list: ['اسم المكوّن بيبدأ بحرف كبير: <code>Welcome</code> مش <code>welcome</code>.', 'بيرجع عنصر واحد (أو Fragment).', 'بنستخدمه كوسم: <code>&lt;Welcome /&gt;</code>.'] },
        { note: 'هنا هتكتب الدالة اللي بترجع شكل العنصر — ده بالظبط اللي React بيعمله في الخلفية.' }
      ],
      task: 'اكتب <code>Welcome()</code> بترجع عنصر <code>{ type: "h1", props: { children: "أهلاً بالعالم" } }</code>.',
      starter: 'function Welcome() {\n\n}\n',
      solution: 'function Welcome() {\n  return { type: "h1", props: { children: "أهلاً بالعالم" } };\n}',
      hints: ['الدالة بترجع كائن فيه type و props، وجوه props فيه children.'],
      checks: [
        { label: 'النوع h1', expr: 'Welcome().type', expect: 'h1' },
        { label: 'النص صح', expr: 'Welcome().props.children', expect: 'أهلاً بالعالم' }
      ]
    },
    {
      id: 'react-02', title: 'الخصائص (Props)', minutes: 8, mode: 'js',
      goal: 'تمرر بيانات لمكوّن.',
      blocks: [
        { code: 'function Card({ title, body }) {\n  return {\n    type: "div",\n    props: { className: "card", children: [title, body] }\n  };\n}\n\n// <Card title="عنوان" body="وصف" />' },
        { list: ['الـ props بتيجي ككائن واحد، وبنفكها بـ <code>{ title, body }</code>.', 'المكوّن ما يعدّلش الـ props — بيقراها بس.', 'نفس المكوّن بيطلع أشكال مختلفة ببيانات مختلفة.'] },
        { tip: 'ده سبب إن المكوّنات بتتكرر: كارت واحد، 100 بيانات.' }
      ],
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
      blocks: [
        { p: 'React مش بيعدّل الحالة القديمة — بيعمل نسخة جديدة. ده اسمه <b>immutability</b>:' },
        { code: 'const state = { count: 0 };\nconst next = { ...state, count: state.count + 1 };\n// state لسه {count:0} — next هو {count:1}' },
        { list: ['<code>...</code> (spread) بينسخ خصائص الكائن.', 'لو عدّلت الأصل مباشرة، React مش هيعرف إن فيه تغيير ومش هيرسم.', 'المصفوفات: <code>[...arr, item]</code> بدل <code>arr.push</code>.'] },
        { warn: '<code>state.count++</code> غلط في React. الصح: <code>{ ...state, count: state.count + 1 }</code>.' }
      ],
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
      blocks: [
        { code: 'const items = ["HTML", "CSS"];\nconst list = items.map((s) => ({ type: "li", props: { key: s, children: s } }));\n// <ul>{list}</ul>' },
        { list: ['<code>map</code> بتحوّل بيانات لعناصر.', 'كل عنصر محتاج <code>key</code> فريد عشان React يعرف يحدّث صح.', 'المفتاح مش للعرض — للـ React نفسه.'] },
        { note: 'لو استخدمت index كمفتاح مع قائمة بتتغير، ممكن يحصل خلل في العرض.' }
      ],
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
      blocks: [
        { code: 'function Button({ onClick, label }) {\n  return { type: "button", props: { onClick, children: label } };\n}' },
        { list: ['<code>onClick</code> خاصية بتاخد دالة.', 'ما تناديش الدالة وقت التعريف: <code>onClick={fn}</code> مش <code>onClick={fn()}</code>.', 'الحدث بيتبعت للدالة اللي فوق عن طريق props.'] },
        { warn: '<code>onClick={handleClick()}</code> بتنفّذ الدالة فورًا وقت الرسم — غلط شائع جدًا.' }
      ],
      task: 'اكتب <code>makeButton(label, onClick)</code> بترجع عنصر button فيه onClick وchildren.',
      starter: 'function makeButton(label, onClick) {\n\n}\n',
      solution: 'function makeButton(label, onClick) {\n  return { type: "button", props: { onClick, children: label } };\n}',
      hints: ['{ type: "button", props: { onClick, children: label } }'],
      checks: [
        { label: 'النوع button', expr: 'makeButton("x", () => 1).type', expect: 'button' },
        { label: 'الحدث مربوط', expr: 'typeof makeButton("x", () => 1).props.onClick', expect: 'function' },
        { label: 'النص صح', expr: 'makeButton("ابدأ", () => 1).props.children', expect: 'ابدأ' }
      ]
    },
    {
      id: 'react-06', title: 'مشروع: منطق تطبيق React', minutes: 15, mode: 'js', kind: 'project', xp: 60,
      goal: 'تبني reducer كامل لتطبيق مهام.',
      blocks: [
        { p: 'كل تطبيق React حقيقي عنده <b>reducer</b>: دالة بتاخد الحالة والحدث وبترجع الحالة الجديدة.' },
        { code: 'function reducer(state, action) {\n  switch (action.type) {\n    case "ADD": return { ...state, items: [...state.items, action.item] };\n    default: return state;\n  }\n}' },
        { list: ['<code>ADD</code> تضيف، <code>REMOVE</code> تحذف، <code>TOGGLE</code> تعكس done.'] },
        { tip: 'لو فهمت الـ reducer ده، تقدر تبني أي تطبيق React.' }
      ],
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
      blocks: [
        { p: '<b>Python</b> لغة بتتقري زي الإنجليزي. أول أمر هتستخدمه هو <code>print</code>:' },
        { code: 'print("أهلاً بالعالم")' },
        { list: ['مفيش <code>;</code> في آخر السطر.', 'مفيش أقواس معقوصة <code>{ }</code> حولين الكود — المسافات البادئة (indentation) هي اللي بتحدد البلوكات.', 'التعليق بـ <code>#</code>.'] },
        { note: 'المحرر هنا بيشغّل Python حقيقي في المتصفح، فالناتج اللي هتشوفه هو ناتج تنفيذ فعلي.' }
      ],
      task: 'اطبع: <b>أنا بتعلم Python</b>',
      starter: '# اكتب الكود هنا\n',
      solution: 'print("أنا بتعلم Python")',
      hints: ['print("النص")'],
      checks: [{ label: 'الرسالة ظهرت', stdout: 'أنا بتعلم Python', mode: 'contains' }]
    },
    {
      id: 'py-02', title: 'المتغيرات والأنواع', minutes: 7, mode: 'python',
      goal: 'تخزن قيم وتعرف نوعها.',
      blocks: [
        { code: 'name = "محمود"\nage = 26\nrate = 3.5\nis_dev = True\n\nprint(name, age, type(age))' },
        { list: ['<code>str</code> نص، <code>int</code> رقم صحيح، <code>float</code> رقم عشري، <code>bool</code> صح/غلط.', 'مفيش <code>let</code> أو <code>const</code> — بتكتب الاسم وبس.', 'التحويل: <code>int("5")</code>، <code>str(5)</code>، <code>float("2.5")</code>.'] },
        { tip: 'Python حساسة لحالة الحروف: <code>Name</code> و <code>name</code> متغيرين مختلفين.' }
      ],
      task: 'اعمل متغير <code>price</code> = 250، و<code>qty</code> = 3، و<code>total</code> = حاصل ضربهم، واطبع الإجمالي.',
      starter: 'price = 250\n',
      solution: 'price = 250\nqty = 3\ntotal = price * qty\nprint(total)',
      hints: ['total = price * qty', 'print(total)'],
      checks: [
        { label: 'total = 750', expr: 'total', expect: 750 },
        { label: 'total نوعه رقم صحيح', expr: 'type(total).__name__', expect: 'int' },
        { label: 'طبعت الإجمالي', stdout: '750', mode: 'contains' }
      ]
    },
    {
      id: 'py-03', title: 'الشروط', minutes: 8, mode: 'python',
      goal: 'تكتب if / elif / else بمسافات صح.',
      blocks: [
        { code: 'score = 85\n\nif score >= 90:\n    print("ممتاز")\nelif score >= 75:\n    print("جيد")\nelse:\n    print("محتاج تحسّن")' },
        { list: ['<code>:</code> في آخر كل شرط — إجباري.', 'الكود اللي جوه الشرط لازم يكون متزحزح 4 مسافات.', '<code>and</code> / <code>or</code> / <code>not</code> بدل && و ||.'] },
        { warn: 'لو المسافات مش مظبوطة هتاخد <code>IndentationError</code> — ده أشهر خطأ في Python.' }
      ],
      task: 'اكتب دالة <code>grade(score)</code> بترجع "ممتاز" لو 90+، "جيد" لو 75+، "ضعيف" غير كده.',
      starter: 'def grade(score):\n    # اكتب الشروط\n    pass\n',
      solution: 'def grade(score):\n    if score >= 90:\n        return "ممتاز"\n    elif score >= 75:\n        return "جيد"\n    else:\n        return "ضعيف"\n\nprint(grade(95))',
      hints: ['def grade(score): ثم if / elif / else وكل واحدة return.'],
      checks: [
        { label: 'grade(95) = ممتاز', expr: 'grade(95)', expect: 'ممتاز' },
        { label: 'grade(80) = جيد', expr: 'grade(80)', expect: 'جيد' },
        { label: 'grade(10) = ضعيف', expr: 'grade(10)', expect: 'ضعيف' }
      ]
    },
    {
      id: 'py-04', title: 'الحلقات', minutes: 8, mode: 'python',
      goal: 'تلف على الأرقام والعناصر.',
      blocks: [
        { code: 'for i in range(1, 6):\n    print(i)\n\ntotal = 0\nfor i in range(1, 11):\n    total += i\nprint("المجموع", total)' },
        { list: ['<code>range(1, 6)</code> بيولد 1 لحد 5 (النهاية مش داخلة).', '<code>while</code> بتلف طول ما الشرط صح.', '<code>break</code> تخرج من الحلقة، <code>continue</code> تتخطى الدورة.'] },
        { note: '<code>range(5)</code> بتبدأ من 0. عشان كده <code>range(1, 6)</code> بتدي 1 لـ 5.' }
      ],
      task: 'اطبع الأرقام الزوجية من 1 لـ 20، واحسب مجموعها في متغير <code>even_sum</code>.',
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
      blocks: [
        { code: 'def area(w, h=10):\n    return w * h\n\nprint(area(5, 2))\nprint(area(5))' },
        { list: ['<code>def</code> لتعريف دالة، والجسم متزحزح 4 مسافات.', 'القيمة الافتراضية بتتكتب <code>h=10</code>.', '<code>return</code> بترجع القيمة وتوقف الدالة.'] },
        { tip: 'اسم الدالة بيبقى فعل صغير بحروف صغيرة: <code>calc_total</code>، <code>get_user</code>.' }
      ],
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
      blocks: [
        { code: 'skills = ["HTML", "CSS"]\nskills.append("Python")\nprint(skills[0], len(skills))\n\nuser = {"name": "محمود", "age": 26}\nprint(user["name"])\nuser["age"] = 27' },
        { list: ['القائمة <code>[]</code> بترتيب، والوصول بالفهرس من 0.', 'القاموس <code>{}</code> بمفتاح وقيمة.', '<code>append</code> تضيف، <code>keys()</code> و <code>values()</code> للقاموس.'] },
        { warn: 'لو طلبت مفتاح مش موجود في القاموس هتاخد <code>KeyError</code>. استخدم <code>user.get("x", 0)</code> بدل ما توقع.' }
      ],
      task: 'اعمل قاموس <code>student</code> فيه name و skills (قائمة)، وضيف مهارة جديدة، واطبع عدد المهارات.',
      starter: 'student = {"name": "محمود", "skills": ["HTML"]}\n',
      solution: 'student = {"name": "محمود", "skills": ["HTML"]}\nstudent["skills"].append("Python")\nprint(len(student["skills"]))',
      hints: ['student["skills"].append("Python")', 'len(student["skills"])'],
      checks: [
        { label: 'المهارات بقت 2', expr: 'len(student["skills"])', expect: 2 },
        { label: 'الاسم موجود', expr: 'student["name"]', expect: 'محمود' }
      ]
    },
    {
      id: 'py-07', title: 'النصوص والملفات', minutes: 9, mode: 'python',
      goal: 'تقسّم نص وتعالجه — ده اللي هتعمله مع أي بيانات.',
      blocks: [
        { code: 'text = "أحمد,سارة,محمود"\nnames = text.split(",")\nprint(names)\nprint(len(names))\n\nline = "  محمود  "\nprint(line.strip())\n\nprint(f"الأسماء: {len(names)}")' },
        { list: ['<code>split</code> بتقسّم النص بفاصل.', '<code>strip</code> تشيل المسافات من الطرفين.', '<code>f"..."</code> نص فيه متغيرات.', '<code>join</code> تعكس split.'] },
        { note: 'قراءة الملفات في Python: <code>with open("file.txt") as f: data = f.read()</code> — قريبًا هتستخدمها في الباك اند.' }
      ],
      task: 'عندك نص فيه أسماء مفصولة بفاصلة. اعمل قائمة <code>names</code> من غير مسافات زايدة، واطبع عدد الأسماء.',
      starter: 'raw = " أحمد , سارة ,محمود "\n',
      solution: 'raw = " أحمد , سارة ,محمود "\nnames = [n.strip() for n in raw.split(",")]\nprint(len(names))',
      hints: ['split(",") بعدين strip لكل عنصر — أو list comprehension.'],
      checks: [
        { label: 'في 3 أسماء', expr: 'len(names)', expect: 3 },
        { label: 'المسافات اتشالت', expr: 'names[0]', expect: 'أحمد' }
      ]
    },
    {
      id: 'py-08', title: 'مشروع: مدير مهام', minutes: 16, mode: 'python', kind: 'project', xp: 60,
      goal: 'تبني برنامج مهام كامل بلغة Python.',
      blocks: [
        { p: 'هتبني منطق مدير مهام: إضافة، إنجاز، وعدّ.' },
        { list: ['<code>add(title)</code> تضيف مهمة.', '<code>done(title)</code> تعلمها كمنجزة.', '<code>pending()</code> ترجع عدد اللي لسه.'] },
        { tip: 'ده نفس منطق تطبيق المهام اللي عملته في JS — لاحظ الفرق في البساطة.' }
      ],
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
      blocks: [
        { p: 'لما تكتب عنوان موقع وتدوس Enter، اللي بيحصل:' },
        { list: [
          'المتصفح (<b>client</b>) بيبعت <b>request</b>: نوعه GET، ومساره <code>/students</code>، ومعه هيدرز.',
          'السيرفر بيستقبل الطلب، بيدور في قاعدة البيانات، وبيرجع <b>response</b>: كود حالة + بيانات (غالبًا JSON).',
          'المتصفح بيرسم اللي رجع.'
        ] },
        { code: 'GET /students\nAccept: application/json\n\n→ 200 OK\n[{ "id": 1, "name": "محمود" }]' },
        { p: 'أكواد الحالة اللي هتشوفها دايمًا:' },
        { list: ['<code>200</code> تمام', '<code>201</code> اتعمل جديد', '<code>400</code> بيانات غلط من المستخدم', '<code>401</code> مش مسجل دخول', '<code>404</code> مش موجود', '<code>500</code> مشكلة في السيرفر'] },
        { note: 'الـ API هو عقد بين الواجهة والسيرفر: «ابعت كده، هتاخد كده».' }
      ],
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
      blocks: [
        { p: 'الـ API بيرجع نص <b>JSON</b>. في JS بنحوّله لكائن بـ <code>JSON.parse</code>:' },
        { code: 'const raw = \'{"users":[{"name":"محمود","score":92},{"name":"سارة","score":85}]}\';\nconst data = JSON.parse(raw);\nconsole.log(data.users[0].name);      // محمود\nconsole.log(data.users.length);        // 2' },
        { list: ['<code>JSON.parse</code> نص ← كائن.', '<code>JSON.stringify</code> كائن ← نص.', 'JSON بيقبل نص ورقم وبوليان ومصفوفة وكائن بس — مفيش دوال.'] },
        { tip: 'أي بيانات جاية من النت اعتبرها نص لحد ما تعملها parse، واعتبرها مش موثوقة لحد ما تتحقق منها.' }
      ],
      task: 'عندك <code>raw</code> فيه رد API. استخرج <code>names</code> (مصفوفة أسماء) و<code>topScore</code> (أعلى درجة) و<code>count</code> (عدد المستخدمين).',
      starter: 'const raw = \'{"users":[{"name":"محمود","score":92},{"name":"سارة","score":85},{"name":"مريم","score":95}]}\';\n\n',
      solution: 'const raw = \'{"users":[{"name":"محمود","score":92},{"name":"سارة","score":85},{"name":"مريم","score":95}]}\';\nconst data = JSON.parse(raw);\nconst names = data.users.map((u) => u.name);\nconst topScore = Math.max(...data.users.map((u) => u.score));\nconst count = data.users.length;',
      hints: ['JSON.parse(raw).users', 'الأسماء بـ map، وأعلى درجة بـ Math.max(...).'],
      checks: [
        { label: 'names فيها 3 أسماء', expr: 'names.length', expect: 3 },
        { label: 'أول اسم محمود', expr: 'names[0]', expect: 'محمود' },
        { label: 'topScore = 95', expr: 'topScore', expect: 95 },
        { label: 'count = 3', expr: 'count', expect: 3 }
      ]
    },
    {
      id: 'be-03', title: 'SQL: أول استعلام', minutes: 9, mode: 'sql',
      goal: 'تقرا بيانات من جدول بقاعدة بيانات.',
      blocks: [
        { p: 'قاعدة البيانات بتخزن البيانات في <b>جداول</b>: صفوف وأعمدة. للقراءة بنستخدم <b>SQL</b>.' },
        { code: 'SELECT * FROM students;' },
        { p: 'الجدول اللي شغالين عليه اسمه <code>students</code> وأعمدته: <code>id</code>، <code>name</code>، <code>score</code>، <code>city</code>.' },
        { list: ['<code>SELECT *</code> = كل الأعمدة.', '<code>SELECT name, score</code> = أعمدة محددة.', '<code>FROM students</code> = من الجدول ده.', 'SQL مش حساسة لحالة الحروف في الأوامر.'] },
        { note: 'المحرر هنا فيه قاعدة بيانات صغيرة حقيقية (6 طلاب). جرّب وشوف الناتج.' }
      ],
      task: 'هات كل بيانات الطلاب من جدول <code>students</code>.',
      starter: 'SELECT ',
      solution: 'SELECT * FROM students;',
      hints: ['SELECT * FROM students;'],
      checks: [
        { label: 'رجّعت 6 صفوف', expect: [[1, 'محمود', 92, 'القاهرة'], [2, 'سارة', 85, 'الإسكندرية'], [3, 'أحمد', 70, 'أسيوط'], [4, 'مريم', 95, 'القاهرة'], [5, 'يوسف', 60, 'أسيوط'], [6, 'نور', 78, 'الإسكندرية']] }
      ]
    },
    {
      id: 'be-04', title: 'SQL: فلترة وترتيب', minutes: 10, mode: 'sql',
      goal: 'تختار صفوف بشروط وترتبها.',
      blocks: [
        { code: 'SELECT name, score\nFROM students\nWHERE score >= 80\nORDER BY score DESC;' },
        { list: ['<code>WHERE</code> بتفلتر الصفوف.', '<code>ORDER BY score DESC</code> ترتيب من الأكبر للأصغر (ASC العكس).', '<code>AND</code> تجمع شرطين.', '<code>LIKE \'%محمود%\'</code> بحث نصي.', '<code>LIMIT 3</code> أول 3 نتايج بس.'] },
        { warn: 'الترتيب: WHERE قبل ORDER BY دايمًا. لو عكستهم الاستعلام هيفشل.' }
      ],
      task: 'هات <code>name</code> و <code>score</code> للطلاب اللي درجتهم 80 أو أكتر، مرتبين من الأعلى للأقل.',
      starter: 'SELECT ',
      solution: 'SELECT name, score FROM students WHERE score >= 80 ORDER BY score DESC;',
      hints: ['SELECT name, score FROM students WHERE score >= 80 ORDER BY score DESC'],
      checks: [
        { label: 'النتيجة صح ومرتبة', expect: [['مريم', 95], ['محمود', 92], ['سارة', 85]] }
      ]
    },
    {
      id: 'be-05', title: 'أول سيرفر: دالة المعالج', minutes: 10, mode: 'js',
      goal: 'تكتب أول معالج طلب (request handler).',
      blocks: [
        { p: 'أي سيرفر — Node أو Python — شغله الأساسي: ياخد طلب، يرجّع رد. في Express (Node) الشكل كده:' },
        { code: 'app.get("/students", (req, res) => {\n  res.status(200).json(students);\n});' },
        { p: 'لو جردنا الفكرة، المعالج دالة بترجع <code>{ status, body }</code>:' },
        { code: 'function handler(req) {\n  if (req.path === "/students") {\n    return { status: 200, body: students };\n  }\n  return { status: 404, body: { error: "not found" } };\n}' },
        { tip: 'لما تفهم الفكرة دي، أي فريمورك (Express، FastAPI، Laravel) هيبقى مجرد صياغة مختلفة لنفس الحاجة.' }
      ],
      task: 'اكتب <code>handler(req)</code>: لو المسار <code>/students</code> والميثود GET يرجّع 200 وجسمه <code>students</code>، غير كده 404 وجسمه فيه error.',
      starter: 'const students = [{ id: 1, name: "محمود" }];\n\nfunction handler(req) {\n\n}\n',
      solution: 'const students = [{ id: 1, name: "محمود" }];\n\nfunction handler(req) {\n  if (req.method === "GET" && req.path === "/students") {\n    return { status: 200, body: students };\n  }\n  return { status: 404, body: { error: "not found" } };\n}',
      hints: ['قارن req.path و req.method الأول.', 'بعدين return { status, body }.'],
      checks: [
        { label: 'GET /students بيرجع 200', expr: 'handler({method:"GET", path:"/students"}).status', expect: 200 },
        { label: 'الجسم فيه الطلاب', expr: 'handler({method:"GET", path:"/students"}).body.length', expect: 1 },
        { label: 'مسار غلط بيرجع 404', expr: 'handler({method:"GET", path:"/x"}).status', expect: 404 }
      ]
    },
    {
      id: 'be-06', title: 'الأمان والتحقق من المدخلات', minutes: 10, mode: 'js',
      goal: 'ترفض البيانات الغلط قبل ما تدخل قاعدة البيانات.',
      blocks: [
        { p: 'المستخدم ممكن يبعت أي حاجة. السيرفر لازم يتحقق قبل ما يخزّن:' },
        { code: 'function validate(email, password) {\n  if (!email.includes("@")) return "بريد غير صحيح";\n  if (password.length < 8) return "كلمة السر قصيرة";\n  return null; // null معناها تمام\n}' },
        { list: ['تحقق من الشكل (email, طول الباسورد).', 'الباسورد بيتخزن <b>مشفّر (hash)</b> — عمرك ما تخزن الباسورد نفسه.', 'أي استعلام لقاعدة البيانات لازم يكون <b>parameterized</b> لمنع SQL Injection.', 'ما ترجّعش تفاصيل الخطأ الداخلية للمستخدم.'] },
        { warn: 'لو خزنت الباسورد كنص عادي، أي اختراق لقاعدة البيانات بيسرّب باسوردات كل المستخدمين — وهم بيستخدموا نفس الباسورد في مواقع تانية.' }
      ],
      task: 'اكتب <code>validate(email, password)</code>: ترجع رسالة خطأ لو البريد مش فيه @، أو الباسورد أقل من 8 حروف، وإلا ترجع null.',
      starter: 'function validate(email, password) {\n\n}\n',
      solution: 'function validate(email, password) {\n  if (!email.includes("@")) return "بريد غير صحيح";\n  if (password.length < 8) return "كلمة السر قصيرة";\n  return null;\n}',
      hints: ['شيك على كل شرط وارجع رسالة.', 'آخر سطر: return null.'],
      checks: [
        { label: 'بريد غلط مرفوض', expr: 'validate("abc", "12345678") !== null', expect: true },
        { label: 'باسورد قصير مرفوض', expr: 'validate("a@b.com", "123") !== null', expect: true },
        { label: 'بيانات صح مقبولة', expr: 'validate("a@b.com", "12345678")', expect: null }
      ]
    },
    {
      id: 'be-07', title: 'مشروع: API كامل', minutes: 18, mode: 'js', kind: 'project', xp: 60,
      goal: 'تبني API صغير فيه قراءة وإضافة وحذف.',
      blocks: [
        { p: 'هتبني الـ API اللي أي واجهة أمامية هتقدر تكلمه: قراءة كل المهام، إضافة مهمة، وحذف مهمة.' },
        { list: ['<code>GET /tasks</code> → 200 + قائمة المهام.', '<code>POST /tasks</code> → 201 + المهمة الجديدة.', '<code>DELETE /tasks/:id</code> → 200 لو اتحذفت، 404 لو مش موجودة.', 'أي مسار تاني → 404.'] },
        { tip: 'ده نفس الشكل اللي هتستخدمه في أي مشروع حقيقي. جرّب بعدها تعمل نفس الحاجة بـ Express.' }
      ],
      task: 'كمّل <code>api(req)</code> بحيث تنفّذ المسارات التلاتة وترجّع { status, body }.',
      starter: 'let tasks = [{ id: 1, title: "اتعلم JS" }];\nlet nextId = 2;\n\nfunction api(req) {\n\n}\n',
      solution: 'let tasks = [{ id: 1, title: "اتعلم JS" }];\nlet nextId = 2;\n\nfunction api(req) {\n  if (req.method === "GET" && req.path === "/tasks") {\n    return { status: 200, body: tasks };\n  }\n  if (req.method === "POST" && req.path === "/tasks") {\n    const task = { id: nextId++, title: req.body.title };\n    tasks.push(task);\n    return { status: 201, body: task };\n  }\n  if (req.method === "DELETE" && req.path.startsWith("/tasks/")) {\n    const id = Number(req.path.split("/")[2]);\n    const i = tasks.findIndex((t) => t.id === id);\n    if (i === -1) return { status: 404, body: { error: "not found" } };\n    tasks.splice(i, 1);\n    return { status: 200, body: { deleted: id } };\n  }\n  return { status: 404, body: { error: "not found" } };\n}',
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
      blocks: [
        { code: 'SELECT COUNT(*) FROM students;' },
        { list: ['<code>COUNT(*)</code> عدد الصفوف.', '<code>COUNT(score)</code> عدد القيم غير الفاضية في العمود.', 'الدوال التجميعية بتشتغل على مجموعة صفوف وترجع رقم واحد.'] },
        { note: 'كل تطبيق فيه عدّادات: عدد الطلاب، عدد الرسائل، عدد المهام — كلها COUNT.' }
      ],
      task: 'اعرف عدد الطلاب في جدول <code>students</code>.',
      starter: 'SELECT ',
      solution: 'SELECT COUNT(*) FROM students;',
      hints: ['SELECT COUNT(*) FROM students;'],
      checks: [{ label: 'العدد = 6', expect: [[6]] }]
    },
    {
      id: 'db-02', title: 'البحث النصي (LIKE)', minutes: 8, mode: 'sql',
      goal: 'تبحث جوه النصوص.',
      blocks: [
        { code: "SELECT name FROM students WHERE city LIKE '%قاهرة%';" },
        { list: ['<code>%</code> معناها أي حاجة (صفر حرف أو أكتر).', "<code>'م%'</code> تبدأ بـ م، <code>'%م'</code> تنتهي بـ م.", 'البحث النصي أبطأ من المقارنة العادية على البيانات الكبيرة.'] },
        { warn: "استخدم <code>LIKE</code> بحكمة — لو بتدور على تطابق كامل استخدم <code>=</code>." }
      ],
      task: 'هات أسماء الطلاب اللي مدينتهم فيها «قاهرة».',
      starter: 'SELECT ',
      solution: "SELECT name FROM students WHERE city LIKE '%قاهرة%';",
      hints: ["WHERE city LIKE '%قاهرة%'"],
      checks: [{ label: 'رجّعت طالبين', expect: [['محمود'], ['مريم']] }]
    },
    {
      id: 'db-03', title: 'الترتيب والحد', minutes: 8, mode: 'sql',
      goal: 'ترتب النتايج وتاخد أعلى عدد.',
      blocks: [
        { code: 'SELECT name, score FROM students ORDER BY score DESC LIMIT 3;' },
        { list: ['<code>ORDER BY score DESC</code> من الأعلى للأقل.', '<code>LIMIT 3</code> أول 3 نتايج بس.', 'ترتيب + حد = «أعلى 3» في أي تطبيق (leaderboard مثلاً).'] },
        { note: 'الـ leaderboard في أي منصة تعليمية هو الاستعلام ده بالظبط.' }
      ],
      task: 'هات اسم ودرجة أعلى 3 طلاب.',
      starter: 'SELECT ',
      solution: 'SELECT name, score FROM students ORDER BY score DESC LIMIT 3;',
      hints: ['ORDER BY score DESC بعدين LIMIT 3'],
      checks: [{ label: 'أعلى 3 صح', expect: [['مريم', 95], ['محمود', 92], ['سارة', 85]] }]
    },
    {
      id: 'db-04', title: 'تصميم جدول', minutes: 9, mode: 'sql',
      goal: 'تفكر في الأعمدة والعلاقات قبل ما تكتب كود.',
      blocks: [
        { p: 'قبل ما تبني أي ميزة، اسأل: إيه البيانات؟ وإيه اللي بيميز كل صف؟' },
        { list: ['<b>Primary key</b> عمود فريد لكل صف (id).', '<b>Foreign key</b> عمود بيربط بجدول تاني (user_id).', 'ما تخزنش نفس المعلومة في مكانين — ده بيسبب تعارض.', 'اختار نوع العمود الصح: رقم للدرجات، نص للأسماء، تاريخ للتواريخ.'] },
        { code: 'students(id, name, score, city)\nsubmissions(id, student_id → students.id, lesson_id, code, passed)' },
        { tip: 'التصميم الغلط لقاعدة البيانات أغلى بكتير من أي bug في الكود.' }
      ],
      task: 'هات كل الأعمدة للطلاب اللي درجتهم بين 70 و 90، مرتبين بالدرجة من الأقل للأعلى.',
      starter: 'SELECT ',
      solution: 'SELECT * FROM students WHERE score >= 70 AND score <= 90 ORDER BY score ASC;',
      hints: ['شرطين بـ AND، والترتيب ASC.'],
      checks: [{ label: 'النتيجة صح', expect: [[3, 'أحمد', 70, 'أسيوط'], [6, 'نور', 78, 'الإسكندرية'], [2, 'سارة', 85, 'الإسكندرية']] }]
    }
  ]
});
