window.CURRICULUM.push({
  id: 'js', title: 'JavaScript', subtitle: 'المنطق والتفاعل', ico: '⚙️', color: '#ffc94d',
  desc: 'اللغة اللي بتخلي الصفحة تتفاعل: متغيرات، شروط، حلقات، دوال، DOM، وأحداث. هنا بتبدأ تفكر كمبرمج.',
  lessons: [
    {
      id: 'js-01', title: 'أول كود JavaScript', minutes: 5, mode: 'js',
      goal: 'تطبع أول رسالة في الكونسول.',
      blocks: [
        { p: '<b>JavaScript</b> هي لغة البرمجة اللي المتصفح بيفهمها. بتكتبها في ملف <code>.js</code> أو جوه <code>&lt;script&gt;</code>.' },
        { code: 'console.log("أهلاً بالعالم");' },
        { p: 'الـ <code>console.log</code> هي أداة المبرمج رقم 1: بتطبع أي قيمة عشان تشوفها.' },
        { list: ['النص بين علامات تنصيص: <code>"كده"</code>.', 'كل سطر بيقف بـ <code>;</code> (اختياري في JS بس متعوّد عليها).', 'التعليق بسطرين: <code>// تعليق</code>.'] },
        { tip: 'أي مشكلة في الكود؟ أول حاجة تعملها: <code>console.log</code> للقيمة اللي شاكك فيها.' }
      ],
      task: 'اطبع في الكونسول: <b>أنا بتعلم JavaScript</b>',
      starter: '// اكتب الكود هنا\n',
      solution: 'console.log("أنا بتعلم JavaScript");',
      hints: ['console.log("النص") — النص بين علامات تنصيص.'],
      checks: [{ label: 'الرسالة ظهرت في الكونسول', stdout: 'أنا بتعلم JavaScript', mode: 'contains' }]
    },
    {
      id: 'js-02', title: 'المتغيرات', minutes: 7, mode: 'js',
      goal: 'تخزن قيم في متغيرات وتستخدمها.',
      blocks: [
        { p: 'المتغير صندوق بنحط فيه قيمة ونستخدمه بعدين:' },
        { code: 'let age = 25;\nconst name = "محمود";\nconsole.log(name, age);' },
        { list: ['<code>let</code> قيمة ممكن تتغير.', '<code>const</code> قيمة ثابتة مش هتتغير.', 'ممنوع تبدأ اسم المتغير برقم أو مسافة.'] },
        { warn: 'استخدم <code>const</code> افتراضيًا، و<code>let</code> بس لما تحتاج تغيّر القيمة. ده بيمنع أخطاء كتير.' }
      ],
      task: 'اعمل متغير <code>name</code> فيه اسمك، ومتغير <code>age</code> فيه سنك، واطبع الاتنين في الكونسول.',
      starter: '// عرّف المتغيرات\n\n',
      solution: 'const name = "محمود";\nlet age = 26;\nconsole.log(name, age);',
      hints: ['const name = "..."; ثم let age = رقم;'],
      checks: [
        { label: 'المتغير name موجود', expr: 'typeof name', expect: 'string' },
        { label: 'المتغير age رقم', expr: 'typeof age', expect: 'number' },
        { label: 'في طباعة في الكونسول', logs: true }
      ]
    },
    {
      id: 'js-03', title: 'الأنواع والنصوص', minutes: 8, mode: 'js',
      goal: 'تتعامل مع النصوص والأرقام ودمجهم.',
      blocks: [
        { p: 'أهم 3 أنواع في JS:' },
        { list: ['<code>string</code> نص: "أحمد"', '<code>number</code> رقم: 42 أو 3.14', '<code>boolean</code> صح/غلط: true أو false'] },
        { p: 'دمج نصين أو نص ورقم:' },
        { code: 'const first = "محمود";\nconst last = "أشرف";\nconst full = first + " " + last;\n\n// الطريقة الأحلى (template literal):\nconst msg = `أهلاً ${full}`;\nconsole.log(msg);' },
        { note: 'الـ template literal بعلامة <code>`</code> (الزر اللي فوق Tab) وبيحط أي متغير جوه <code>${}</code>.' }
      ],
      task: 'اعمل متغير <code>full</code> فيه اسمك الكامل مدموج من <code>first</code> و<code>last</code>، واطبع جملة فيها اسمك باستخدام template literal.',
      starter: 'const first = "محمود";\nconst last = "أشرف";\n\n',
      solution: 'const first = "محمود";\nconst last = "أشرف";\nconst full = first + " " + last;\nconst msg = `أهلاً ${full}`;\nconsole.log(msg);',
      hints: ['const full = first + " " + last;', 'بعدين اطبع `أهلاً ${full}`.'],
      checks: [
        { label: 'full فيه الاسم كامل', expr: 'full', expect: 'محمود أشرف' },
        { label: 'طول النص صح', expr: 'full.length', expect: 10 }
      ]
    },
    {
      id: 'js-04', title: 'الحساب والمقارنة', minutes: 7, mode: 'js',
      goal: 'تعمل عمليات حسابية ومقارنات.',
      blocks: [
        { code: 'const a = 10, b = 3;\nconsole.log(a + b);  // 13\nconsole.log(a - b);  // 7\nconsole.log(a * b);  // 30\nconsole.log(a / b);  // 3.33\nconsole.log(a % b);  // 1 (الباقي)\nconsole.log(a > b);  // true' },
        { list: ['<code>+ - * /</code> العمليات الأساسية.', '<code>%</code> باقي القسمة — مفيد لمعرفة الزوجي/الفردي.', '<code>&gt; &lt; &gt;= &lt;=</code> مقارنة بترجع true أو false.', '<code>===</code> يساوي تمامًا (استخدمها دايمًا بدل <code>==</code>).'] },
        { warn: '<code>==</code> بتقارن بعد تحويل النوع، فـ <code>"5" == 5</code> بترجع true. <code>===</code> بتقارن النوع والقيمة، فبترجع false. الصح دايمًا <code>===</code>.' }
      ],
      task: 'احسب متوسط 3 أرقام: 80 و 90 و 70 في متغير اسمه <code>avg</code>، واطبع هل <code>avg >= 80</code> في متغير <code>passed</code>.',
      starter: 'const s1 = 80, s2 = 90, s3 = 70;\n\n',
      solution: 'const s1 = 80, s2 = 90, s3 = 70;\nconst avg = (s1 + s2 + s3) / 3;\nconst passed = avg >= 80;\nconsole.log(avg, passed);',
      hints: ['المتوسط = مجموع الأرقام ÷ عددهم.', 'const passed = avg >= 80;'],
      checks: [
        { label: 'المتوسط = 80', expr: 'avg', expect: 80 },
        { label: 'passed = true', expr: 'passed', expect: true },
        { label: 'استخدمت === أو >= في المقارنة', expr: 'typeof passed', expect: 'boolean' }
      ]
    },
    {
      id: 'js-05', title: 'الشروط if / else', minutes: 8, mode: 'js',
      goal: 'تخلي الكود ياخد قرار.',
      blocks: [
        { code: 'const score = 85;\n\nif (score >= 90) {\n  console.log("ممتاز");\n} else if (score >= 75) {\n  console.log("جيد");\n} else {\n  console.log("محتاج تحسّن");\n}' },
        { p: 'الشرط بيتقري كده: لو <code>score &gt;= 90</code> اعمل الأول، وإلا لو <code>&gt;= 75</code> اعمل التاني، وإلا اعمل التالت.' },
        { list: ['<code>&amp;&amp;</code> = و (الاتنين لازم يتحققوا).', '<code>||</code> = أو (واحد يكفي).', '<code>!</code> = نفي.'] },
        { tip: 'الترتيب مهم: ابدأ بالشرط الأصعب/الأعلى. لو بدأت بـ <code>&gt;= 75</code> الأول، الـ 95 هيدخل فيه وهتغلط.' }
      ],
      task: 'اعمل دالة <code>grade(score)</code> بترجع "ممتاز" لو 90+، "جيد" لو 75+، "ضعيف" غير كده.',
      starter: 'function grade(score) {\n  // اكتب الشروط\n}\n\nconsole.log(grade(95));\n',
      solution: 'function grade(score) {\n  if (score >= 90) return "ممتاز";\n  if (score >= 75) return "جيد";\n  return "ضعيف";\n}\nconsole.log(grade(95));',
      hints: ['استخدم if و return جوه الدالة.', 'خلي شرط 90 الأول.'],
      checks: [
        { label: 'grade(95) = ممتاز', expr: 'grade(95)', expect: 'ممتاز' },
        { label: 'grade(80) = جيد', expr: 'grade(80)', expect: 'جيد' },
        { label: 'grade(50) = ضعيف', expr: 'grade(50)', expect: 'ضعيف' }
      ]
    },
    {
      id: 'js-06', title: 'الحلقات for', minutes: 8, mode: 'js',
      goal: 'تكرر كود على مجموعة أرقام.',
      blocks: [
        { code: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}' },
        { p: 'الحلقة بتتكوّن من 3 أجزاء: البداية <code>let i = 1</code>، الشرط <code>i &lt;= 5</code>، والزيادة <code>i++</code>.' },
        { list: ['<code>i++</code> معناها زوّد 1.', '<code>i += 2</code> زوّد 2.', 'الحلقة بتقف أول ما الشرط يبقى false.'] },
        { note: 'لو الشرط فضل true للأبد، الحلقة مش هتقف — ده الـ <b>infinite loop</b>، وهو أشهر سبب لتجميد الصفحة.' }
      ],
      task: 'اكتب حلقة تطبع الأرقام من 1 لـ 10، ومتغير <code>sum</code> فيه مجموعهم (55).',
      starter: 'let sum = 0;\n\n',
      solution: 'let sum = 0;\nfor (let i = 1; i <= 10; i++) {\n  console.log(i);\n  sum += i;\n}\nconsole.log("المجموع", sum);',
      hints: ['ابدأ let i = 1، وشرط i <= 10، وزوّد بـ i++.', 'جوه الحلقة: sum += i;'],
      checks: [
        { label: 'المجموع = 55', expr: 'sum', expect: 55 },
        { label: 'طبعت الأرقام 1 لـ 10', stdout: '10', mode: 'contains' }
      ]
    },
    {
      id: 'js-07', title: 'الدوال', minutes: 9, mode: 'js',
      goal: 'تكتب دالة بتاخد مدخلات وترجع نتيجة.',
      blocks: [
        { p: 'الدالة قطعة كود ليها اسم، بتاخد مدخلات (<b>parameters</b>) وبترجع نتيجة (<b>return</b>):' },
        { code: 'function add(a, b) {\n  return a + b;\n}\n\nconst total = add(3, 4);\nconsole.log(total); // 7' },
        { list: ['<code>return</code> بترجع القيمة وتوقف الدالة.', 'لو نسيت <code>return</code>، الدالة بترجع <code>undefined</code>.', 'الدوال السهمية: <code>const add = (a, b) =&gt; a + b;</code> — نفس المعنى وأقصر.'] },
        { warn: '<code>console.log</code> مش <code>return</code>. الطباعة بتوريك القيمة، بس الدالة بترجع <code>undefined</code> لو مفيش return.' }
      ],
      task: 'اكتب دالة <code>area(w, h)</code> بترجع مساحة المستطيل، ودالة <code>isBig(w, h)</code> بترجع true لو المساحة أكبر من 100.',
      starter: 'function area(w, h) {\n\n}\n\nfunction isBig(w, h) {\n\n}\n',
      solution: 'function area(w, h) {\n  return w * h;\n}\n\nfunction isBig(w, h) {\n  return area(w, h) > 100;\n}\n\nconsole.log(area(10, 5), isBig(10, 5));',
      hints: ['area = w * h.', 'isBig = area(w,h) > 100.'],
      checks: [
        { label: 'area(10,5) = 50', expr: 'area(10,5)', expect: 50 },
        { label: 'isBig(10,5) = false', expr: 'isBig(10,5)', expect: false },
        { label: 'isBig(20,10) = true', expr: 'isBig(20,10)', expect: true }
      ]
    },
    {
      id: 'js-08', title: 'المصفوفات', minutes: 9, mode: 'js',
      goal: 'تخزن مجموعة قيم وتلف عليها.',
      blocks: [
        { code: 'const skills = ["HTML", "CSS", "JS"];\nconsole.log(skills.length);   // 3\nconsole.log(skills[0]);       // HTML\nskills.push("Python");        // زوّد في الآخر\n\nskills.forEach((s) => console.log(s));' },
        { list: ['<code>[]</code> المصفوفة، والعناصر بتبدأ من <b>0</b>.', '<code>length</code> عدد العناصر.', '<code>push</code> يضيف، <code>pop</code> يشيل من الآخر.', '<code>map</code> بتحوّل كل عنصر، <code>filter</code> بتختار عناصر.'] },
        { note: 'أول عنصر رقمه 0 مش 1 — ده أكتر حاجة بتغلّط المبتدئين.' }
      ],
      task: 'اعمل مصفوفة <code>nums</code> فيها 1,2,3,4,5، واعمل <code>doubled</code> بتحتوي كل رقم مضروب في 2 باستخدام map، و<code>evens</code> فيها الأرقام الزوجية باستخدام filter.',
      starter: 'const nums = [1, 2, 3, 4, 5];\n\n',
      solution: 'const nums = [1, 2, 3, 4, 5];\nconst doubled = nums.map((n) => n * 2);\nconst evens = nums.filter((n) => n % 2 === 0);\nconsole.log(doubled, evens);',
      hints: ['map((n) => n * 2)', 'filter((n) => n % 2 === 0)'],
      checks: [
        { label: 'doubled = [2,4,6,8,10]', expr: 'doubled', expect: [2, 4, 6, 8, 10] },
        { label: 'evens = [2,4]', expr: 'evens', expect: [2, 4] },
        { label: 'nums متغيرتش', expr: 'nums.length', expect: 5 }
      ]
    },
    {
      id: 'js-09', title: 'الكائنات (Objects)', minutes: 8, mode: 'js',
      goal: 'تمثل بيانات حقيقية بمفتاح وقيمة.',
      blocks: [
        { code: 'const student = {\n  name: "محمود",\n  age: 26,\n  skills: ["HTML", "JS"],\n  greet() {\n    return `أهلاً ${this.name}`;\n  }\n};\n\nconsole.log(student.name);\nconsole.log(student.greet());' },
        { list: ['الكائن بيتكتب بـ <code>{ key: value }</code>.', 'الوصول بـ <code>obj.key</code> أو <code>obj["key"]</code>.', '<code>this</code> جوه الكائن بيرجع للكائن نفسه.'] },
        { tip: 'الكائنات هي أساس JSON، وهي اللي بتروح وتيجي من أي API على الإنترنت.' }
      ],
      task: 'اعمل كائن <code>user</code> فيه name و age و skills (مصفوفة فيها عنصرين)، ودالة <code>intro()</code> بترجع جملة فيها الاسم.',
      starter: 'const user = {\n\n};\n',
      solution: 'const user = {\n  name: "محمود",\n  age: 26,\n  skills: ["HTML", "JS"],\n  intro() {\n    return `أنا ${this.name} وعندي ${this.skills.length} مهارات`;\n  }\n};\nconsole.log(user.intro());',
      hints: ['الخصائص بين { } ومفصولة بفاصلة.', 'الدالة جوه الكائن بتتكتب intro() { return ... }'],
      checks: [
        { label: 'user.name نص', expr: 'typeof user.name', expect: 'string' },
        { label: 'skills فيها عنصرين', expr: 'user.skills.length', expect: 2 },
        { label: 'intro() بترجع جملة فيها الاسم', expr: 'user.intro().includes(user.name)', expect: true }
      ]
    },
    {
      id: 'js-10', title: 'التعامل مع DOM', minutes: 10, mode: 'js',
      goal: 'تغيّر محتوى الصفحة بالكود.',
      blocks: [
        { p: '<b>DOM</b> هو تمثيل الصفحة في الذاكرة. JS بتقدر تقرا وتغيّر أي عنصر فيه.' },
        { code: 'const title = document.querySelector("h1");\ntitle.textContent = "عنوان جديد";\ntitle.style.color = "#22e1ff";\n\nconst box = document.createElement("p");\nbox.textContent = "فقرة جديدة";\ndocument.body.appendChild(box);' },
        { list: ['<code>querySelector</code> بيجيب أول عنصر مطابق (زي CSS selector).', '<code>querySelectorAll</code> بيجيب كل العناصر.', '<code>textContent</code> النص، <code>innerHTML</code> الـ HTML.', '<code>createElement</code> + <code>appendChild</code> لإضافة عنصر.'] },
        { warn: 'لو الـ script اشتغل قبل ما الصفحة تتحمّل، العنصر هيكون <code>null</code>. الحل: حط السكربت آخر الـ body أو استخدم <code>DOMContentLoaded</code>.' }
      ],
      task: 'في الصفحة عنصر <code>&lt;h1 id="title"&gt;قديم&lt;/h1&gt;</code>. غيّر نصه لـ «جديد» ولونه للأحمر، وأضف فقرة فيها «مرحبًا» في آخر الصفحة.',
      fixture: '<h1 id="title">قديم</h1>',
      starter: '// h1 موجود في الصفحة قبل تشغيل الكود\n\n',
      solution: 'const title = document.querySelector("#title");\ntitle.textContent = "جديد";\ntitle.style.color = "red";\n\nconst p = document.createElement("p");\np.textContent = "مرحبًا";\ndocument.body.appendChild(p);',
      hints: ['querySelector("#title") بيجيب العنصر بالـ id.', 'document.createElement("p") بعدين appendChild.'],
      checks: [
        { label: 'نص العنوان اتغير لـ «جديد»', expr: 'document.querySelector("#title").textContent', expect: 'جديد' },
        { label: 'في فقرة مضافة في الصفحة', expr: 'document.body.textContent.includes("مرحبًا")', expect: true },
        { label: 'العنوان لونه أحمر', expr: 'document.querySelector("#title").style.color', expect: 'red' }
      ]
    },
    {
      id: 'js-11', title: 'الأحداث (Events)', minutes: 9, mode: 'js',
      goal: 'تخلي زر يعمل حاجة لما تدوس عليه.',
      blocks: [
        { code: 'const btn = document.querySelector("#go");\n\nbtn.addEventListener("click", () => {\n  document.querySelector("#out").textContent = "اتداس!";\n});' },
        { list: ['<code>addEventListener("click", fn)</code> بيسمع للحدث.', 'أشهر الأحداث: <code>click</code>، <code>input</code>، <code>submit</code>، <code>keydown</code>.', 'جوه الدالة بنعمل اللي عايزينه.'] },
        { tip: 'كل تطبيق ويب بتستخدمه (واتساب، يوتيوب) هو في الأساس أحداث + تغيير في الـ DOM.' }
      ],
      task: 'في الصفحة زر <code>#go</code> و<div id="out">. لما تدوس على الزر، خلي نص <code>#out</code> يبقى «اتداس» وزوّد عدّاد <code>clicks</code> بواحد.',
      fixture: '<button id="go">اضغط</button><div id="out"></div>',
      starter: 'let clicks = 0;\nconst btn = document.querySelector("#go");\n\n',
      solution: 'let clicks = 0;\nconst btn = document.querySelector("#go");\nbtn.addEventListener("click", () => {\n  clicks++;\n  document.querySelector("#out").textContent = "اتداس";\n});\nbtn.click();',
      hints: ['addEventListener("click", () => { ... })', 'زوّد clicks++ جوه الدالة.'],
      checks: [
        { label: 'الحدث اشتغل والعدّاد زاد', expr: 'clicks', expect: 1 },
        { label: 'نص #out اتغير', expr: 'document.querySelector("#out").textContent', expect: 'اتداس' }
      ]
    },
    {
      id: 'js-12', title: 'الأخطاء والتصحيح', minutes: 8, mode: 'js',
      goal: 'تقرا رسالة الخطأ وتتعامل معاه.',
      blocks: [
        { p: 'أشهر 3 أخطاء هتشوفها:' },
        { list: ['<code>ReferenceError</code> — بتستخدم متغير مش موجود (غالبًا غلطة إملائية).', '<code>TypeError</code> — بتعمل عملية على نوع غلط (زي <code>null.name</code>).', '<code>SyntaxError</code> — قوس أو علامة ناقصة.'] },
        { code: 'try {\n  const data = JSON.parse("نص مش JSON");\n} catch (err) {\n  console.log("فيه مشكلة:", err.message);\n} finally {\n  console.log("ده بيتنفذ دايمًا");\n}' },
        { note: '<code>try/catch</code> بيمنع الكود إنه يقف تمامًا لما يحصل خطأ متوقع (زي بيانات جاية من المستخدم).' }
      ],
      task: 'اكتب دالة <code>safeParse(text)</code> بتحاول تعمل JSON.parse، وبترجع الكائن لو نجحت، أو <code>null</code> لو فشلت.',
      starter: 'function safeParse(text) {\n\n}\n',
      solution: 'function safeParse(text) {\n  try {\n    return JSON.parse(text);\n  } catch (err) {\n    return null;\n  }\n}\nconsole.log(safeParse(\'{"a":1}\'), safeParse("غلط"));',
      hints: ['حط JSON.parse جوه try، و return null جوه catch.'],
      checks: [
        { label: 'بيقرا JSON صح', expr: 'safeParse(\'{"a":1}\').a', expect: 1 },
        { label: 'بيرجع null للنص الغلط', expr: 'safeParse("مش JSON")', expect: null },
        { label: 'مش بيرمي خطأ', expr: 'typeof safeParse("x")', expect: 'object' }
      ]
    },
    {
      id: 'js-13', title: 'غير المتزامن (async)', minutes: 10, mode: 'js',
      goal: 'تفهم ليه الكود بيستنى البيانات من النت.',
      blocks: [
        { p: 'لما تطلب بيانات من سيرفر، الرد مش بييجي فورًا. عشان كده JS بتستخدم <b>Promise</b> و <b>async/await</b>.' },
        { code: 'async function getData() {\n  const res = await fakeFetch();\n  return res;\n}\n\n// fakeFetch بترجع Promise بتحل بعد لحظة' },
        { list: ['<code>async</code> قبل الدالة معناها إنها بترجع Promise.', '<code>await</code> بتوقف الدالة لحد ما النتيجة توصل (من غير ما توقف الصفحة).', '<code>then</code> الطريقة القديمة.'] },
        { tip: 'في المشاريع الحقيقية هتستخدم <code>fetch</code> مع <code>await</code> لجلب البيانات من API.' }
      ],
      task: 'اكتب دالة <code>loadUser()</code> بتعمل await لـ <code>fakeFetch()</code> وبترجع <code>res.name</code>.',
      starter: 'function fakeFetch() {\n  return new Promise((resolve) => setTimeout(() => resolve({ name: "محمود" }), 50));\n}\n\n',
      solution: 'function fakeFetch() {\n  return new Promise((resolve) => setTimeout(() => resolve({ name: "محمود" }), 50));\n}\n\nasync function loadUser() {\n  const res = await fakeFetch();\n  return res.name;\n}',
      hints: ['async function loadUser() { const res = await fakeFetch(); return res.name; }'],
      checks: [
        { label: 'loadUser بترجع اسم', expr: 'loadUser() instanceof Promise', expect: true }
      ]
    },
    {
      id: 'js-14', title: 'مشروع: قائمة مهام', minutes: 16, mode: 'js', kind: 'project', xp: 60,
      goal: 'تبني منطق تطبيق مهام كامل.',
      blocks: [
        { p: 'هتكتب منطق تطبيق مهام: إضافة، حذف، وعدّ. الواجهة موجودة، وانت بتكتب الدوال.' },
        { list: ['<code>addTask(title)</code> تضيف مهمة للستة.', '<code>removeTask(index)</code> تشيل مهمة.', '<code>pending()</code> ترجع عدد المهام اللي لسه متعملتش.'] },
        { tip: 'ده أول تطبيق بمنطق حقيقي. ركّز في أسماء الدوال والمدخلات.' }
      ],
      task: 'كمّل الدوال: addTask تضيف {title, done:false}، removeTask تحذف بالترتيب، pending تعد المهام اللي done = false.',
      starter: 'const tasks = [];\n\nfunction addTask(title) {\n\n}\n\nfunction removeTask(index) {\n\n}\n\nfunction pending() {\n\n}\n',
      solution: 'const tasks = [];\n\nfunction addTask(title) {\n  tasks.push({ title, done: false });\n  return tasks.length;\n}\n\nfunction removeTask(index) {\n  tasks.splice(index, 1);\n}\n\nfunction pending() {\n  return tasks.filter((t) => !t.done).length;\n}',
      hints: ['addTask: tasks.push({ title, done: false }).', 'removeTask: tasks.splice(index, 1).', 'pending: filter ثم length.'],
      checks: [
        { label: 'addTask بتضيف', expr: '(addTask("أ"), addTask("ب"), tasks.length)', expect: 2 },
        { label: 'المهمة الجديدة done=false', expr: 'tasks[0].done', expect: false },
        { label: 'pending بتعد صح', expr: 'pending()', expect: 2 },
        { label: 'removeTask بتحذف', expr: '(removeTask(0), tasks.length)', expect: 1 }
      ]
    }
  ]
});
