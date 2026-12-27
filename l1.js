window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
window.CURRICULUM.push({
  id: 'basics', title: 'أساسيات البرمجة', subtitle: 'التفكير المنطقي قبل اللغة', ico: '🧠', color: '#6C2BD9',
  desc: 'قبل أي لغة: إزاي تحوّل مشكلة لخطوات، وتخزن بيانات، وتاخد قرارات، وتكرر شغل. دي المهارة اللي بتفضل معاك بعد ما تنسى أي لغة.',
  lessons: [
    {
      id: 'fun-01', title: 'الخوارزمية: من المشكلة للخطوات', minutes: 6, mode: 'js',
      goal: 'تحوّل مشكلة مكتوبة لكلام عادي لخطوات ينفذها الكمبيوتر.',
      blocks: [],
      task: 'اكتب دالة <code>average3(a, b, c)</code> بترجع متوسط 3 درجات.',
      starter: 'function average3(a, b, c) {\n\n}\n',
      solution: 'function average3(a, b, c) {\n  const sum = a + b + c;\n  return sum / 3;\n}\nconsole.log(average3(60, 70, 80));',
      hints: ['اجمع التلاتة الأول في متغير، وبعدين اقسم على 3.'],
      checks: [
        { label: 'average3(60,70,80) = 70', expr: 'average3(60,70,80)', expect: 70 },
        { label: 'بتشتغل مع أرقام عشرية', expr: 'average3(1,2,2)', expect: 5 / 3 }
      ]
    },
    {
      id: 'fun-02', title: 'المتغيرات: ذاكرة البرنامج', minutes: 6, mode: 'js',
      goal: 'تعرف إمتى تحتاج متغير وإزاي تسميه.',
      blocks: [],
      task: 'عندك سعر المنتج 250 وعدد القطع 3. احسب <code>subtotal</code>، وبعدين <code>total</code> بعد ضريبة 14% (اضرب في 1.14).',
      starter: 'const price = 250;\nconst quantity = 3;\n\n',
      solution: 'const price = 250;\nconst quantity = 3;\nconst subtotal = price * quantity;\nconst total = subtotal * 1.14;',
      hints: ['subtotal = price * quantity', 'total = subtotal * 1.14'],
      checks: [
        { label: 'subtotal = 750', expr: 'subtotal', expect: 750 },
        { label: 'total ≈ 855', expr: 'Math.round(total)', expect: 855 }
      ]
    },
    {
      id: 'fun-03', title: 'القرارات: if بالتفكير', minutes: 7, mode: 'js',
      goal: 'تكتب كل الاحتمالات قبل ما تكتب كود.',
      blocks: [],
      task: 'اكتب <code>checkAge(age)</code>: "invalid" لو السن أقل من 0 أو أكبر من 120، "child" أقل من 13، "teen" أقل من 20، "adult" غير كده.',
      starter: 'function checkAge(age) {\n\n}\n',
      solution: 'function checkAge(age) {\n  if (age < 0 || age > 120) return "invalid";\n  if (age < 13) return "child";\n  if (age < 20) return "teen";\n  return "adult";\n}',
      hints: ['ابدأ بشرط القيمة الغلط.', 'بعد كده رتب الشروط من الأصغر للأكبر.'],
      checks: [
        { label: 'سن 8 = child', expr: 'checkAge(8)', expect: 'child' },
        { label: 'سن 15 = teen', expr: 'checkAge(15)', expect: 'teen' },
        { label: 'سن 30 = adult', expr: 'checkAge(30)', expect: 'adult' },
        { label: 'سن -5 = invalid', expr: 'checkAge(-5)', expect: 'invalid' }
      ]
    },
    {
      id: 'fun-04', title: 'التكرار: أتمتة الشغل المتكرر', minutes: 7, mode: 'js',
      goal: 'تلاقي النمط المتكرر وتحوّله حلقة.',
      blocks: [],
      task: 'اكتب دالة <code>table(n)</code> بترجع مصفوفة فيها جدول ضرب الرقم n من 1 لـ 5 (مثال: table(3) = [3,6,9,12,15]).',
      starter: 'function table(n) {\n\n}\n',
      solution: 'function table(n) {\n  const out = [];\n  for (let i = 1; i <= 5; i++) {\n    out.push(n * i);\n  }\n  return out;\n}',
      hints: ['اعمل مصفوفة فاضية، لف من 1 لـ 5، و push(n*i).'],
      checks: [
        { label: 'table(3) صح', expr: 'table(3)', expect: [3, 6, 9, 12, 15] },
        { label: 'table(1) صح', expr: 'table(1)', expect: [1, 2, 3, 4, 5] }
      ]
    },
    {
      id: 'fun-05', title: 'تفكيك المشكلة', minutes: 8, mode: 'js',
      goal: 'تقسم مشكلة كبيرة لدوال صغيرة.',
      blocks: [],
      task: 'كمّل الدوال: subtotal (مجموع الأسعار)، discount (يخصم نسبة %)، withTax (يضيف 14%).',
      starter: 'function subtotal(items) {\n\n}\nfunction discount(amount, percent) {\n\n}\nfunction withTax(amount) {\n\n}\n',
      solution: 'function subtotal(items) {\n  return items.reduce((s, x) => s + x, 0);\n}\nfunction discount(amount, percent) {\n  return amount - (amount * percent / 100);\n}\nfunction withTax(amount) {\n  return amount * 1.14;\n}',
      hints: ['subtotal: reduce أو حلقة جمع.', 'discount: amount - amount*percent/100', 'withTax: amount * 1.14'],
      checks: [
        { label: 'subtotal([100,200]) = 300', expr: 'subtotal([100,200])', expect: 300 },
        { label: 'discount(200,10) = 180', expr: 'discount(200,10)', expect: 180 },
        { label: 'withTax(100) = 114', expr: 'Math.round(withTax(100))', expect: 114 }
      ]
    },
    {
      id: 'fun-06', title: 'تصحيح الأخطاء', minutes: 8, mode: 'js',
      goal: 'تلاقي الغلطة في كود مكتوب وتصلّحها.',
      blocks: [],
      task: 'صلّح دالة <code>avg</code> اللي في المحرر عشان ترجع المتوسط صح.',
      starter: 'function avg(nums) {\n  let sum = 0;\n  for (let i = 0; i <= nums.length; i++) {\n    sum += nums[i];\n  }\n  return sum / nums.length;\n}\n\nconsole.log(avg([10, 20, 30]));',
      solution: 'function avg(nums) {\n  let sum = 0;\n  for (let i = 0; i < nums.length; i++) {\n    sum += nums[i];\n  }\n  return sum / nums.length;\n}\n\nconsole.log(avg([10, 20, 30]));',
      hints: ['بص على شرط الحلقة: < ولا <=؟', 'آخر عنصر في المصفوفة رقمه length-1.'],
      checks: [
        { label: 'avg([10,20,30]) = 20', expr: 'avg([10,20,30])', expect: 20 },
        { label: 'avg([5]) = 5', expr: 'avg([5])', expect: 5 }
      ]
    }
  ]
});

window.CURRICULUM.push({
  id: 'git', title: 'Git و GitHub', subtitle: 'حفظ شغلك ومشاركته', ico: '🌿', color: '#2ee6a8',
  desc: 'Git بيسجّل تاريخ شغلك، وGitHub بيخليك تشاركه وتشتغل مع فريق. المحرر هنا محاكي طرفية حقيقي للأوامر الأساسية.',
  lessons: [
    {
      id: 'git-01', title: 'git init و status', minutes: 6, mode: 'shell',
      goal: 'تنشئ مستودع وتعرف حالة الملفات.',
      blocks: [],
      task: 'نشّئ مستودع جديد وشوف حالته.',
      starter: '# اكتب الأوامر هنا\n',
      solution: 'git init\ngit status',
      hints: ['أمرين كل واحد في سطر: git init ثم git status.'],
      checks: [
        { label: 'استخدمت git init', any: ['^git init$'] },
        { label: 'شفت Status', any: ['^git status$'] }
      ]
    },
    {
      id: 'git-02', title: 'add و commit', minutes: 8, mode: 'shell',
      goal: 'تحفظ تغييراتك في كوميت.',
      blocks: [],
      task: 'جهّز الملفات واعمل كوميت رسالته «first commit».',
      starter: '# اكتب الأوامر هنا\n',
      solution: 'git init\ngit add .\ngit commit -m "first commit"',
      hints: ['git add . بعدين git commit -m "..."'],
      checks: [
        { label: 'استخدمت git add', any: ['^git add (\\.|-A|index\\.html)$'] },
        { label: 'عملت كوميت برسالة', any: ['^git commit -m .+$'] }
      ]
    },
    {
      id: 'git-03', title: 'الفروع (branches)', minutes: 8, mode: 'shell',
      goal: 'تشتغل على نسخة تجريبية من غير ما تلمس الأصل.',
      blocks: [],
      task: 'اعمل فرع اسمه feature-login وشوف قائمة الفروع.',
      starter: '# اكتب الأوامر هنا\n',
      solution: 'git init\ngit checkout -b feature-login\ngit branch',
      hints: ['git checkout -b اسم-الفرع'],
      checks: [
        { label: 'عملت فرع جديد', any: ['^git checkout -b feature-login$'] },
        { label: 'عرضت الفروع', any: ['^git branch$'] }
      ]
    },
    {
      id: 'git-04', title: 'remote و push', minutes: 7, mode: 'shell',
      goal: 'ترفع شغلك على GitHub.',
      blocks: [],
      task: 'اربط المستودع بـ GitHub وارفع الفرع main.',
      starter: '# اكتب الأوامر هنا\n',
      solution: 'git init\ngit remote add origin https://github.com/you/project.git\ngit push -u origin main',
      hints: ['git remote add origin <اللينك>', 'git push -u origin main'],
      checks: [
        { label: 'ضفت remote', any: ['^git remote add origin .+$'] },
        { label: 'عملت push', any: ['^git push.*$'] }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'html', title: 'HTML', subtitle: 'هيكل أي صفحة ويب', ico: '</>', color: '#ff7a59',
  desc: 'من أول وسم لحد صفحة كاملة بعناصرها الدلالية والفورم. HTML هو الهيكل اللي كل حاجة بتتبني عليه.',
  lessons: [
    {
      id: 'html-01', title: 'أول صفحة HTML', minutes: 5, mode: 'html',
      goal: 'تعرف شكل أي صفحة ويب وتكتب أول عنوان فيها.',
      blocks: [
        { p: 'أي صفحة ويب بتفتحها في المتصفح هي ملف <b>HTML</b> — اختصار <b>HyperText Markup Language</b>. مش لغة برمجة، دي لغة <b>وسوم (tags)</b> بتقول للمتصفح: ده عنوان، ده نص، دي صورة.' },
        { p: 'كل وسم ليه فتح وقفل. الفتح كده <code>&lt;h1&gt;</code> والقفل كده <code>&lt;/h1&gt;</code>، واللي بينهم هو المحتوى:' },
        { code: '<h1>Hello</h1>' },
        { p: 'الهيكل الثابت لأي صفحة بيبقى كده:' },
        { code: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>' },
        { list: [
          '<code>&lt;!DOCTYPE html&gt;</code> بيقول للمتصفح: دي صفحة HTML حديثة.',
          '<code>&lt;head&gt;</code> معلومات مش ظاهرة للزائر (زي عنوان التاب).',
          '<code>&lt;body&gt;</code> كل اللي الزائر بيشوفه.',
          '<code>dir="rtl"</code> بتخلي اتجاه الصفحة من اليمين للشمال (مهم للعربي).'
        ] },
        { note: 'العناوين بتتدرج من <code>&lt;h1&gt;</code> (أكبر وأهم) لحد <code>&lt;h6&gt;</code>. استخدم <code>h1</code> واحد بس في الصفحة.' }
      ],
      task: 'اكتب صفحة فيها <code>h1</code> مكتوب فيه <b>Hello World</b>، وجواها <code>title</code> اسمه <b>My First Page</b>.',
      starter: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <!-- اكتب The Title هنا -->\n</head>\n<body>\n  <!-- اكتب أول عنوان هنا -->\n</body>\n</html>',
      solution: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>',
      hints: ['العنوان اللي في التاب بيتكتب جوه <code>&lt;title&gt;</code> في الـ head.', 'العنوان الكبير في الصفحة هو <code>&lt;h1&gt;</code>، ومحتواه بين الفتح والقفل.'],
      checks: [
        { label: 'في عنوان h1 واحد', fn: (c) => c.count('h1') === 1 || `لاقيت ${c.count('h1')} من h1 — محتاج واحد بالظبط` },
        { label: 'نص الـ h1 هو «Hello World»', fn: (c) => c.txt('h1') === 'Hello World' || `النص اللي لاقيته: «${c.txt('h1') || 'فاضي'}»` },
        { label: 'عنوان الصفحة (title) هو «My First Page»', fn: (c) => c.txt('title') === 'My First Page' || `My First Page اللي لاقيته: «${c.txt('title') || 'فاضي'}»` }
      ]
    },
    {
      id: 'html-02', title: 'النصوص والتأكيد', minutes: 6, mode: 'html',
      goal: 'تفرّق بين الفقرة والنص العريض والمائل، وتستخدمهم صح.',
      blocks: [
        { p: 'النص العادي بيتكتب جوه <code>&lt;p&gt;</code> (paragraph). لو عايز تأكيد على كلمة معينة:' },
        { code: '<p>Programming is not memorizing, it is a <strong>skill</strong> that improves with practice.</p> <!-- البرمجة مش حفظ، دي مهارة بتتحسن بالتمرين -->' },
        { list: [
          '<code>&lt;strong&gt;</code> = نص <b>عريض</b> ومهم (المتصفح بيقراه كتأكيد).',
          '<code>&lt;em&gt;</code> = نص <i>مائل</i> (تشديد في المعنى).',
          '<code>&lt;br&gt;</code> = سطر جديد جوه نفس الفقرة، ومش بيتقفل.',
          '<code>&lt;span&gt;</code> = جزء نص عادي، بنستخدمه لما نحب نلوّنه بعدين بالـ CSS.'
        ] },
        { tip: 'استخدم <code>strong</code> مش <code>b</code> لو المعنى إن الكلمة مهمة. الاتنين بيظهروا عريض، بس الأول بيقول للمتصفح ومحركات البحث إن ده تأكيد.' }
      ],
      task: 'اكتب فقرة فيها جملة «I am learning <b>HTML</b> from scratch» بحيث كلمة HTML تكون داخل <code>strong</code>، وبعدها سطر جديد فيه كلمة «then CSS» جوه <code>em</code>.',
      starter: '<p>Write your paragraph here</p>',
      solution: '<p>I am learning <strong>HTML</strong> from scratch<br><em>then CSS</em></p>',
      hints: ['الفقرة واحدة، والـ br بيقسمها لسطرين.', 'الـ strong حوالين HTML بس، والـ em حوالين «وبعدين CSS».'],
      checks: [
        { label: 'في فقرة p واحدة', fn: (c) => c.count('p') === 1 || `لاقيت ${c.count('p')} فقرة` },
        { label: 'كلمة HTML جوه strong', fn: (c) => c.txt('strong') === 'HTML' || `الـ strong فيه: «${c.txt('strong') || 'فاضي'}»` },
        { label: 'في سطر جديد br', fn: (c) => c.count('br') >= 1 || 'محتاج <br> بين السطرين' },
        { label: '«then CSS» جوه em', fn: (c) => c.txt('em').includes('then CSS') || `الـ em فيه: «${c.txt('em') || 'فاضي'}»` }
      ]
    },
    {
      id: 'html-03', title: 'القوائم', minutes: 6, mode: 'html',
      goal: 'تبني قائمة نقط وقائمة مرقّمة.',
      blocks: [
        { p: 'القوائم شكلين، وكل واحد ليه وسم مختلف:' },
        { code: '<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n</ul>\n\n<ol>\n  <li>Learn</li>\n  <li>Apply</li>\n</ol>' },
        { list: [
          '<code>&lt;ul&gt;</code> = قائمة غير مرتبة (نقط).',
          '<code>&lt;ol&gt;</code> = قائمة مرتبة (أرقام) — استخدمها لما الترتيب مهم.',
          '<code>&lt;li&gt;</code> = عنصر واحد في القائمة، بيتكتب جوه ul أو ol.'
        ] },
        { warn: 'لو كتبت <code>li</code> بره <code>ul</code> أو <code>ol</code> الصفحة هتشتغل بس هتبقى غلط دلاليًا.' }
      ],
      task: 'اعمل قائمة نقط فيها 3 مهارات (HTML, CSS, JavaScript)، وتحتها قائمة مرقّمة فيها خطوتين: «Learn» و«Apply».',
      starter: '<!-- القائمة الأولى -->\n\n<!-- القائمة التانية -->',
      solution: '<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>\n<ol>\n  <li>Learn</li>\n  <li>Apply</li>\n</ol>',
      hints: ['القائمة النقط = ul، والمرقّمة = ol، وكل عنصر جواهم li.'],
      checks: [
        { label: 'في قائمة ul فيها 3 عناصر', fn: (c) => c.count('ul li') === 3 || `لاقيت ${c.count('ul li')} عنصر في ul` },
        { label: 'في قائمة ol فيها عنصرين', fn: (c) => c.count('ol li') === 2 || `لاقيت ${c.count('ol li')} عنصر في ol` },
        { label: 'المهارات الثلاثة موجودة', fn: (c) => { const t = c.txt('ul'); return ['HTML', 'CSS', 'JavaScript'].every((x) => t.includes(x)) || 'محتاج HTML و CSS و JavaScript في القائمة' } },
        { label: '«Learn» و«Apply» في القائمة المرقّمة', fn: (c) => { const t = c.txt('ol'); return t.includes('Learn') && t.includes('Apply') || 'ناقص خطوة' } }
      ]
    },
    {
      id: 'html-04', title: 'الروابط والصور', minutes: 7, mode: 'html',
      goal: 'تضيف لينك وصورة، وتفهم الخصائص (attributes).',
      blocks: [
        { p: 'الوسوم بتاخد <b>خصائص (attributes)</b> جوه وسم الفتح، شكلها <code>اسم="قيمة"</code>:' },
        { code: '<a href="https://example.com">Open the site</a>\n<img src="photo.jpg" alt="profile photo">' },
        { list: [
          '<code>href</code> = العنوان اللي اللينك بيروح له.',
          '<code>src</code> = مسار الصورة.',
          '<code>alt</code> = وصف الصورة لو مش ظهرت أو لقارئ الشاشة. مش اختياري.',
          '<code>target="_blank"</code> = يفتح في تاب جديد.'
        ] },
        { note: 'الصورة وسم منفرد: <code>&lt;img&gt;</code> من غير قفل.' }
      ],
      task: 'حط لينك لـ <b>https://mahmoud-study.pages.dev</b> مكتوب عليه «My Site»، وصورة مسارها <b>me.jpg</b> ووصفها <b>My Photo</b>.',
      starter: '<!-- اللينك -->\n\n<!-- الصورة -->',
      solution: '<a href="https://mahmoud-study.pages.dev">My Site</a>\n<img src="me.jpg" alt="My Photo">',
      hints: ['اللينك = a ومعاه href.', 'الصورة = img ومعاها src و alt.'],
      checks: [
        { label: 'في لينك a بمسار صح', fn: (c) => c.attr('a', 'href').includes('mahmoud-study.pages.dev') || `اللينك بيوصل لـ: ${c.attr('a', 'href') || 'مفيش'}` },
        { label: 'نص اللينك «My Site»', fn: (c) => c.txt('a') === 'My Site' || `مكتوب: «${c.txt('a')}»` },
        { label: 'الصورة مسارها me.jpg', fn: (c) => c.attr('img', 'src') === 'me.jpg' || `src = ${c.attr('img', 'src') || 'مفيش'}` },
        { label: 'الصورة ليها alt = «My Photo»', fn: (c) => c.attr('img', 'alt') === 'My Photo' || 'الـ alt ناقص أو غلط' }
      ]
    },
    {
      id: 'html-05', title: 'الجداول', minutes: 7, mode: 'html',
      goal: 'تعرض بيانات في جدول منظم.',
      blocks: [
        { p: 'الجدول بيتكوّن من صفوف وخلايا:' },
        { code: '<table>\n  <tr>\n    <th>Name</th>\n    <th>Level</th>\n  </tr>\n  <tr>\n    <td>Mahmoud</td>\n    <td>Pro</td>\n  </tr>\n</table>' },
        { list: [
          '<code>table</code> = الجدول كله.',
          '<code>tr</code> = صف (table row).',
          '<code>th</code> = خلية عنوان (bold ووسط).',
          '<code>td</code> = خلية بيانات عادية.'
        ] },
        { tip: 'الجدول للبيانات اللي فعلًا جدولية (نتايج، أسعار). لو بتعمل تخطيط صفحة، استخدم CSS مش جداول.' }
      ],
      task: 'اعمل جدول فيه صف عناوين (Lesson، Status) وصف بيانات واحد: «HTML» و«Done».',
      starter: '<table>\n\n</table>',
      solution: '<table>\n  <tr><th>Lesson</th><th>Status</th></tr>\n  <tr><td>HTML</td><td>Done</td></tr>\n</table>',
      hints: ['صف العناوين فيه th، وصف البيانات فيه td.'],
      checks: [
        { label: 'في جدول table', fn: (c) => c.count('table') === 1 || 'محتاج جدول واحد' },
        { label: 'صفين tr', fn: (c) => c.count('tr') === 2 || `لاقيت ${c.count('tr')} صف` },
        { label: 'خلية عنوان th', fn: (c) => c.count('th') === 2 || 'محتاج خليتين عنوان' },
        { label: 'البيانات صح', fn: (c) => { const t = c.qa('td').map((e) => e.textContent).join(' '); return (t.includes('HTML') && t.includes('Done')) || 'البيانات ناقصة' } }
      ]
    },
    {
      id: 'html-06', title: 'الفورم والمدخلات', minutes: 8, mode: 'html',
      goal: 'تبني فورم تسجيل بسيط بمدخلات وزر.',
      blocks: [
        { p: 'الفورم هو المكان اللي المستخدم بيدخل فيه بيانات:' },
        { code: '<form>\n  <label for="name">Name</label>\n  <input id="name" type="text" placeholder="Your name">\n  <input type="email" placeholder="your email">\n  <button type="submit">Send</button>\n</form>' },
        { list: [
          '<code>input type="text"</code> = نص، <code>type="email"</code> = بريد، <code>type="password"</code> = باسورد.',
          '<code>label</code> = اسم الحقل، و <code>for</code> بيربطه بالـ input عن طريق الـ id.',
          '<code>placeholder</code> = نص رمادي بيختفي أول ما تكتب.',
          '<code>button</code> = زر الإرسال.'
        ] },
        { warn: 'كل input لازم يكون ليه label — ده مش رفاهية، ده اللي بيخلي قارئ الشاشة يعرف الحقل ده لإيه.' }
      ],
      task: 'اعمل فورم فيه: label «Your Name» مربوط بـ input نصي id="name"، وحقل بريد، وزر «Sign Up».',
      starter: '<form>\n\n</form>',
      solution: '<form>\n  <label for="name">Your Name</label>\n  <input id="name" type="text" placeholder="Your name">\n  <input type="email" placeholder="your email">\n  <button type="submit">Sign Up</button>\n</form>',
      hints: ['الـ label بيربط بالـ input عن طريق for = id.', 'حقل البريد نوعه email.'],
      checks: [
        { label: 'في فورم form', fn: (c) => c.count('form') === 1 || 'محتاج form' },
        { label: 'label مربوط بالـ input بـ id="name"', fn: (c) => { const l = c.q('label'); return !!l && l.getAttribute('for') === 'name' && !!c.q('#name') || 'الربط بين label و input ناقص' } },
        { label: 'في حقل بريد إلكتروني', fn: (c) => !!c.q('input[type="email"]') || 'محتاج input type="email"' },
        { label: 'زر مكتوب عليه «Sign Up»', fn: (c) => c.txt('button') === 'Sign Up' || `الزر مكتوب عليه: «${c.txt('button')}»` }
      ]
    },
    {
      id: 'html-07', title: 'العناصر الدلالية', minutes: 7, mode: 'html',
      goal: 'تقسم الصفحة بأسماء معناها واضح، مش div وخلاص.',
      blocks: [
        { p: 'الصفحة الاحترافية بتتقسم بعناصر معناها مفهوم من اسمها:' },
        { code: '<header>logo and menu</header>\n<nav>navigation links</nav>\n<main>\n  <section>Section</section>\n</main>\n<footer>copyright</footer>' },
        { list: [
          '<code>header</code> = رأس الصفحة (لوجو + عنوان).',
          '<code>nav</code> = روابط التنقل.',
          '<code>main</code> = المحتوى الأساسي، واحد بس في الصفحة.',
          '<code>section</code> = قسم مستقل بعنوان.',
          '<code>footer</code> = آخر الصفحة.'
        ] },
        { note: 'ده بيساعد محركات البحث وقارئات الشاشة، وكمان بيخلي الكود أسهل في القراءة بعد شهور.' }
      ],
      task: 'اعمل هيكل صفحة: header فيه h1 «My Site»، وmain فيه section فيها p، وfooter فيه نص «All rights reserved».',
      starter: '<!-- رأس الصفحة -->\n\n<!-- المحتوى -->\n\n<!-- التذييل -->',
      solution: '<header>\n  <h1>My Site</h1>\n</header>\n<main>\n  <section>\n    <p>Welcome to my site.</p>\n  </section>\n</main>\n<footer>All rights reserved</footer>',
      hints: ['header فيه h1، و main جواه section جواها p، و footer في الآخر.'],
      checks: [
        { label: 'في header فيه h1', fn: (c) => c.txt('header h1') === 'My Site' || 'الـ h1 مش جوه header أو نصه غلط' },
        { label: 'في main جواه section', fn: (c) => c.count('main section') === 1 || 'محتاج section جوه main' },
        { label: 'في footer', fn: (c) => c.txt('footer').includes('All rights reserved') || 'الـ footer ناقص أو نصه غلط' },
        { label: 'الترتيب: header قبل main قبل footer', fn: (c) => { const h = c.code.indexOf('<header'), m = c.code.indexOf('<main'), f = c.code.indexOf('<footer'); return h >= 0 && h < m && m < f || 'رتب العناصر: header ثم main ثم footer' } }
      ]
    },
    {
      id: 'html-08', title: 'مشروع: صفحة تعريفك', minutes: 12, mode: 'html', kind: 'project', xp: 60,
      goal: 'تجمع كل اللي اتعلمته في صفحة واحدة كاملة.',
      blocks: [
        { p: 'هتعمل صفحة تعريف شخصية كاملة. مش مطلوب تصميم مبهر — ده في مرحلة CSS. المطلوب <b>هيكل</b> صح.' },
        { list: ['header فيه اسمك (h1).', 'صورة ليك أو أي صورة (مع alt).', 'فقرة تعريفية فيها strong.', 'قائمة مهارات (3 على الأقل).', 'لينك لحسابك أو موقعك.', 'footer.'] },
        { tip: 'ده أول مشروع ليك. خده وقتك، وبعد ما يعدّي التحقق ابعت اللينك لأي حد تثق فيه.' }
      ],
      task: 'ابني صفحة تعريف كاملة بالعناصر اللي فوق.',
      starter: '<header>\n  <h1>Your Name</h1>\n</header>\n<main>\n  <!-- صورتك -->\n  <!-- فقرة عنك -->\n  <!-- مهاراتك -->\n  <!-- لينك -->\n</main>\n<footer>Contact me</footer>',
      solution: '<header>\n  <h1>Mahmoud Ashraf</h1>\n</header>\n<main>\n  <img src="me.jpg" alt="My Photo">\n  <p>I am a <strong>developer</strong> learning to code from scratch.</p>\n  <ul>\n    <li>HTML</li>\n    <li>CSS</li>\n    <li>JavaScript</li>\n  </ul>\n  <a href="https://github.com">My GitHub account</a>\n</main>\n<footer>All rights reserved</footer>',
      hints: ['استخدم الـ header و main و footer زي الدرس اللي فات.', 'الصورة محتاجة alt، واللينك محتاج href.'],
      checks: [
        { label: 'h1 بYour Name جوه header', fn: (c) => { const t = c.txt('header h1'); return t.length > 1 || 'الـ h1 ناقص أو فاضي' } },
        { label: 'صورة مع alt', fn: (c) => { const i = c.q('img'); return !!i && (i.getAttribute('alt') || '').length > 1 || 'الصورة ناقصة أو من غير alt' } },
        { label: 'فقرة فيها strong', fn: (c) => c.count('p strong') >= 1 || 'محتاج strong جوه فقرة' },
        { label: '3 مهارات على الأقل', fn: (c) => c.count('li') >= 3 || `لاقيت ${c.count('li')} مهارة` },
        { label: 'لينك بـ href', fn: (c) => (c.attr('a', 'href') || '').startsWith('http') || 'اللينك ناقص' },
        { label: 'footer موجود', fn: (c) => c.count('footer') === 1 || 'محتاج footer' }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'css', title: 'CSS', subtitle: 'الشكل والتصميم', ico: '🎨', color: '#22e1ff',
  desc: 'من أول لون لحد تصميم متجاوب بـ Flexbox و Grid. هنا الصفحة بتتحول من نص عادي لحاجة شكلها احترافي.',
  lessons: [
    {
      id: 'css-01', title: 'أول ستايل', minutes: 6, mode: 'html',
      goal: 'تغير لون النص والخلفية بأول قاعدة CSS.',
      blocks: [
        { p: '<b>CSS</b> اختصار <b>Cascading Style Sheets</b> — ورقات الأنماط. بتكتب جوه <code>&lt;style&gt;</code> في الـ head.' },
        { code: '<style>\n  body {\n    background: #07070d;\n    color: #ffffff;\n  }\n</style>' },
        { p: 'شكل القاعدة: <code>selector { property: value; }</code>' },
        { list: [
          '<code>body</code> هو الـ selector (العنصر اللي بنستهدفه).',
          '<code>background</code> و<code>color</code> خصائص.',
          'كل خاصية بتنتهي بـ <code>;</code> — من غيرها القاعدة ممكن تتكسر.'
        ] },
        { note: 'ألوان ممكن تكتبها باسم (<code>red</code>) أو هيكس (<code>#ff0000</code>) أو <code>rgb(255,0,0)</code>.' }
      ],
      task: 'خلي خلفية الصفحة سودا (<code>#0a0a14</code>) والنص أبيض، وخلي لون الـ h1 أزرق فاتح (<code>#22e1ff</code>).',
      starter: '<style>\n  /* write your rules here */\n</style>\n<h1>My First Style</h1>',
      solution: '<style>\n  body { background: #0a0a14; color: #ffffff; }\n  h1 { color: #22e1ff; }\n</style>\n<h1>My First Style</h1>',
      hints: ['القاعدة بتتكتب: selector { property: value; }', 'الـ body للخلفية والنص، والـ h1 للون العنوان.'],
      checks: [
        { label: 'خلفية الصفحة غامقة', fn: (c) => c.css('body', 'backgroundColor') === 'rgb(10, 10, 20)' || `الخلفية دلوقتي: ${c.css('body', 'backgroundColor')}` },
        { label: 'لون نص الصفحة أبيض', fn: (c) => c.css('body', 'color') === 'rgb(255, 255, 255)' || `لون النص: ${c.css('body', 'color')}` },
        { label: 'لون الـ h1 أزرق فاتح', fn: (c) => c.css('h1', 'color') === 'rgb(34, 225, 255)' || `لون الـ h1: ${c.css('h1', 'color')}` }
      ]
    },
    {
      id: 'css-02', title: 'الخطوط والنصوص', minutes: 7, mode: 'html',
      goal: 'تظبط حجم الخط وسمكه ومحاذاته.',
      blocks: [
        { code: '<style>\n  h1 { font-size: 40px; font-weight: 900; text-align: center; }\n  p  { font-size: 18px; line-height: 1.8; }\n</style>' },
        { list: [
          '<code>font-size</code> حجم الخط (<code>px</code> أو <code>rem</code>).',
          '<code>font-weight</code> سمك الخط (400 عادي، 700 عريض، 900 أسود).',
          '<code>text-align</code> محاذاة: <code>right</code> / <code>center</code> / <code>left</code>.',
          '<code>line-height</code> المسافة بين السطور — 1.6 لـ 1.8 مريحة للقراءة.'
        ] },
        { tip: 'استخدم <code>rem</code> بدل <code>px</code> في المشاريع الكبيرة: <code>1rem</code> = 16px، ولو المستخدم كبّر الخط في المتصفح كل حاجة بتكبر معاه.' }
      ],
      task: 'خلي الـ h1 حجمه 42px وسمكه 900 ومحاذاته في النص، والفقرة حجمها 18px وارتفاع سطرها 1.8.',
      starter: '<style>\n\n</style>\n<h1>The Title</h1>\n<p>A sample paragraph.</p>',
      solution: '<style>\n  h1 { font-size: 42px; font-weight: 900; text-align: center; }\n  p { font-size: 18px; line-height: 1.8; }\n</style>\n<h1>The Title</h1>\n<p>A sample paragraph.</p>',
      hints: ['حجم الخط = font-size، السمك = font-weight، المحاذاة = text-align.'],
      checks: [
        { label: 'حجم الـ h1 = 42px', fn: (c) => c.css('h1', 'fontSize') === '42px' || `الحجم: ${c.css('h1', 'fontSize')}` },
        { label: 'سمك الـ h1 = 900', fn: (c) => c.css('h1', 'fontWeight') === '900' || `السمك: ${c.css('h1', 'fontWeight')}` },
        { label: 'الـ h1 في النص', fn: (c) => c.css('h1', 'textAlign') === 'center' || `المحاذاة: ${c.css('h1', 'textAlign')}` },
        { label: 'الفقرة 18px بسطر 1.8', fn: (c) => (c.css('p', 'fontSize') === '18px' && c.css('p', 'lineHeight').startsWith('32.4') ) || `الفقرة: ${c.css('p', 'fontSize')} / ${c.css('p', 'lineHeight')}` }
      ]
    },
    {
      id: 'css-03', title: 'الصندوق: الحشو والحدود', minutes: 8, mode: 'html',
      goal: 'تفهم إن كل عنصر صندوق، وتتحكم في حشوه وإطاره.',
      blocks: [
        { p: 'كل عنصر في CSS صندوق من 4 طبقات: المحتوى، الحشو (<b>padding</b>)، الإطار (<b>border</b>)، والمسافة بره (<b>margin</b>).' },
        { code: '<style>\n  .card {\n    padding: 20px;\n    margin: 16px;\n    border: 1px solid #7c5cff;\n    border-radius: 14px;\n  }\n</style>\n<div class="card">Card</div>' },
        { list: [
          '<code>padding</code> مسافة جوه العنصر بين المحتوى والإطار.',
          '<code>margin</code> مسافة بره العنصر بينه وبين اللي جنبه.',
          '<code>border</code> الإطار: سمك، نوع، لون.',
          '<code>border-radius</code> تدوير الأركان.'
        ] },
        { note: '<code>class</code> بيتكتب في العنصر كده <code>class="card"</code>، وفي CSS بنستهدفه بنقطة: <code>.card</code>.' }
      ],
      task: 'اعمل div كلاسه card، حشوه 20px، إطاره 2px متصل لونه #7c5cff، وأركانه مدورة 16px.',
      starter: '<style>\n  .card {\n\n  }\n</style>\n<div class="card">Card</div>',
      solution: '<style>\n  .card {\n    padding: 20px;\n    border: 2px solid #7c5cff;\n    border-radius: 16px;\n  }\n</style>\n<div class="card">Card</div>',
      hints: ['الإطار بيتكتب بثلاث قيم: سمك نوع لون.', 'الكلاس بيتستهدف بنقطة قبل الاسم.'],
      checks: [
        { label: 'في عنصر كلاسه card', fn: (c) => !!c.q('.card') || 'محتاج <div class="card">' },
        { label: 'حشو 20px', fn: (c) => c.css('.card', 'paddingTop') === '20px' || `الحشو: ${c.css('.card', 'paddingTop')}` },
        { label: 'إطار 2px', fn: (c) => c.css('.card', 'borderTopWidth') === '2px' || `سمك الإطار: ${c.css('.card', 'borderTopWidth')}` },
        { label: 'الأركان مدورة 16px', fn: (c) => c.css('.card', 'borderTopLeftRadius') === '16px' || `التدوير: ${c.css('.card', 'borderTopLeftRadius')}` }
      ]
    },
    {
      id: 'css-04', title: 'التدرجات والظلال', minutes: 7, mode: 'html',
      goal: 'تضيف تدرج لوني وظل يخلي التصميم نيون.',
      blocks: [
        { code: '<style>\n  .btn {\n    background: linear-gradient(135deg, #7c5cff, #22e1ff);\n    color: #fff;\n    box-shadow: 0 10px 30px -10px #7c5cff;\n  }\n</style>' },
        { list: [
          '<code>linear-gradient(زاوية, لون1, لون2)</code> تدرج خطي.',
          '<code>box-shadow: x y blur spread color</code> ظل.',
          'الظل الملوّن هو اللي بيدي إحساس النيون.'
        ] },
        { tip: 'خلي الظل شفاف شوية بلون مش أسود: <code>rgba(124,92,255,.6)</code> — بيبان أرقى من الأسود.' }
      ],
      task: 'خلي خلفية الزر تدرج من #7c5cff لـ #22e1ff بزاوية 135deg، والنص أبيض، وظل 0 12px 30px بلون #7c5cff.',
      starter: '<style>\n  .btn { }\n</style>\n<button class="btn">Start</button>',
      solution: '<style>\n  .btn {\n    background: linear-gradient(135deg, #7c5cff, #22e1ff);\n    color: #ffffff;\n    box-shadow: 0 12px 30px #7c5cff;\n    border: 0;\n    padding: 12px 24px;\n  }\n</style>\n<button class="btn">Start</button>',
      hints: ['background: linear-gradient(...) بدل لون واحد.', 'box-shadow بتبدأ بالإزاحة الأفقية والرأسية.'],
      checks: [
        { label: 'الخلفية تدرج', fn: (c) => c.css('.btn', 'backgroundImage').includes('gradient') || `الخلفية: ${c.css('.btn', 'backgroundImage')}` },
        { label: 'التدرج فيه اللونين', fn: (c) => { const b = c.css('.btn', 'backgroundImage'); return b.includes('124, 92, 255') && b.includes('34, 225, 255') || 'اللونين مش موجودين في التدرج' } },
        { label: 'في ظل', fn: (c) => c.css('.btn', 'boxShadow') !== 'none' || 'مفيش box-shadow' }
      ]
    },
    {
      id: 'css-05', title: 'Flexbox: صف واحد', minutes: 9, mode: 'html',
      goal: 'ترتب عناصر جنب بعضها وتوزعهم صح.',
      blocks: [
        { p: 'Flexbox أقوى طريقة لترتيب عناصر في صف أو عمود:' },
        { code: '<style>\n  .row { display: flex; gap: 12px; justify-content: space-between; align-items: center; }\n</style>\n<div class="row">\n  <span>A</span><span>B</span><span>C</span>\n</div>' },
        { list: [
          '<code>display: flex</code> يحوّل الأبناء لصف أفقي.',
          '<code>gap</code> المسافة بين العناصر.',
          '<code>justify-content</code> التوزيع الأفقي: <code>flex-start</code> / <code>center</code> / <code>space-between</code>.',
          '<code>align-items</code> المحاذاة الرأسية: <code>center</code> بيوسطهم عموديًا.'
        ] },
        { warn: 'في RTL الترتيب بيبدأ من اليمين تلقائيًا — <code>flex-start</code> معناه يمين، مش شمال.' }
      ],
      task: 'خلي الحاوية .row فليكس بمسافة 12px، وتوزيع space-between، ومحاذاة رأسية center.',
      starter: '<style>\n  .row { }\n</style>\n<div class="row"><span>A</span><span>B</span><span>C</span></div>',
      solution: '<style>\n  .row {\n    display: flex;\n    gap: 12px;\n    justify-content: space-between;\n    align-items: center;\n  }\n</style>\n<div class="row"><span>A</span><span>B</span><span>C</span></div>',
      hints: ['أربع خصائص: display, gap, justify-content, align-items.'],
      checks: [
        { label: 'display: flex', fn: (c) => c.css('.row', 'display') === 'flex' || `display = ${c.css('.row', 'display')}` },
        { label: 'gap = 12px', fn: (c) => c.css('.row', 'gap') === '12px' || `gap = ${c.css('.row', 'gap')}` },
        { label: 'justify-content = space-between', fn: (c) => c.css('.row', 'justifyContent') === 'space-between' || `justify-content = ${c.css('.row', 'justifyContent')}` },
        { label: 'align-items = center', fn: (c) => c.css('.row', 'alignItems') === 'center' || `align-items = ${c.css('.row', 'alignItems')}` }
      ]
    },
    {
      id: 'css-06', title: 'Flexbox: كروت متساوية', minutes: 8, mode: 'html',
      goal: 'تخلي الكروت تتوزع بالتساوي وتنزل سطر جديد على الموبايل.',
      blocks: [
        { code: '<style>\n  .grid { display: flex; gap: 16px; flex-wrap: wrap; }\n  .item { flex: 1 1 200px; padding: 20px; border: 1px solid #333; }\n</style>' },
        { list: [
          '<code>flex-wrap: wrap</code> يسمح للعناصر تنزل سطر جديد لو المساحة مش كفاية.',
          '<code>flex: 1 1 200px</code> يعني: كبر، صغر، وابدأ من 200px — فالنتيجة كروت متساوية ومرنة.',
          'بدون wrap الصفحة بتعمل سكرول أفقي على الموبايل.'
        ] },
        { tip: 'ده الحل الأشهر لمشكلة «الكروت بتطلع بره الشاشة على الموبايل».' }
      ],
      task: 'خلي .grid فليكس بمسافة 16px وwrap، وكل .item مرن بـ flex: 1 1 200px.',
      starter: '<style>\n  .grid { }\n  .item { }\n</style>\n<div class="grid"><div class="item">1</div><div class="item">2</div><div class="item">3</div></div>',
      solution: '<style>\n  .grid { display: flex; gap: 16px; flex-wrap: wrap; }\n  .item { flex: 1 1 200px; padding: 16px; border: 1px solid #333; }\n</style>\n<div class="grid"><div class="item">1</div><div class="item">2</div><div class="item">3</div></div>',
      hints: ['flex-wrap على الحاوية، و flex على العنصر نفسه.'],
      checks: [
        { label: 'الحاوية فليكس', fn: (c) => c.css('.grid', 'display') === 'flex' || 'display: flex ناقص' },
        { label: 'flex-wrap = wrap', fn: (c) => c.css('.grid', 'flexWrap') === 'wrap' || 'محتاج flex-wrap: wrap' },
        { label: 'العناصر مرنة 1 1 200px', fn: (c) => { const s = c.css('.item', 'flexGrow') + ' ' + c.css('.item', 'flexShrink') + ' ' + c.css('.item', 'flexBasis'); return s.startsWith('1 1 200') || `flex = ${s}` } }
      ]
    },
    {
      id: 'css-07', title: 'Grid: شبكة حقيقية', minutes: 9, mode: 'html',
      goal: 'تعمل شبكة أعمدة بأقل كود.',
      blocks: [
        { p: 'لو بتعمل شبكة كروت، <b>Grid</b> أنضف من Flexbox:' },
        { code: '<style>\n  .grid {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 16px;\n  }\n</style>' },
        { list: [
          '<code>display: grid</code> شبكة.',
          '<code>grid-template-columns: repeat(3, 1fr)</code> تلات أعمدة متساوية.',
          '<code>1fr</code> = جزء من المساحة المتاحة.',
          '<code>gap</code> المسافات بين الخلايا.'
        ] },
        { note: '<code>repeat(3, 1fr)</code> نفس <code>1fr 1fr 1fr</code> باختصار.' }
      ],
      task: 'اعمل شبكة .grid من 3 أعمدة متساوية بمسافة 20px.',
      starter: '<style>\n  .grid { }\n</style>\n<div class="grid"><div>1</div><div>2</div><div>3</div><div>4</div></div>',
      solution: '<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }\n  .grid > div { padding: 16px; border: 1px solid #333; }\n</style>\n<div class="grid"><div>1</div><div>2</div><div>3</div><div>4</div></div>',
      hints: ['display: grid ثم grid-template-columns ثم gap.'],
      checks: [
        { label: 'display: grid', fn: (c) => c.css('.grid', 'display') === 'grid' || `display = ${c.css('.grid', 'display')}` },
        { label: '3 أعمدة', fn: (c) => c.css('.grid', 'gridTemplateColumns').split(' ').length === 3 || `الأعمدة: ${c.css('.grid', 'gridTemplateColumns')}` },
        { label: 'gap = 20px', fn: (c) => c.css('.grid', 'gap') === '20px' || `gap = ${c.css('.grid', 'gap')}` }
      ]
    },
    {
      id: 'css-08', title: 'التجاوب (Responsive)', minutes: 9, mode: 'html',
      goal: 'تخلي التصميم يتظبط على الموبايل لوحده.',
      blocks: [
        { p: 'الـ <b>media query</b> بتقول: لو الشاشة أصغر من كذا، طبّق القواعد دي:' },
        { code: '<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }\n  @media (max-width: 600px) {\n    .grid { grid-template-columns: 1fr; }\n  }\n</style>' },
        { list: [
          '<code>@media (max-width: 600px)</code> القواعد اللي جواه بتشتغل لو العرض 600px أو أقل.',
          'الأشهر: 3 أعمدة على الكمبيوتر، عمود واحد على الموبايل.',
          'دايمًا ابدأ من الموبايل (mobile first) بعدين وسّع — أسهل في الصيانة.'
        ] },
        { warn: 'ما تنساش <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> في الـ head، وإلا الموبايل هيصغّر الصفحة كلها بدل ما يطبّق القواعد.' }
      ],
      task: 'اعمل شبكة 3 أعمدة، وجوّه media query عند 600px تخليها عمود واحد.',
      starter: '<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }\n\n</style>\n<div class="grid"><div>1</div><div>2</div><div>3</div></div>',
      solution: '<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }\n  @media (max-width: 600px) {\n    .grid { grid-template-columns: 1fr; }\n  }\n</style>\n<div class="grid"><div>1</div><div>2</div><div>3</div></div>',
      hints: ['الـ media query بيتكتب جوه style: @media (max-width: 600px) { ... }'],
      checks: [
        { label: 'في @media للشاشات الصغيرة', fn: (c) => /@media[^{]*max-width:\s*600px/.test(c.code) || 'محتاج @media (max-width: 600px)' },
        { label: 'القاعدة جوه الـ media بتخلي عمود واحد', fn: (c) => /@media[^{]*max-width:\s*600px[^{]*\{[\s\S]*?grid-template-columns:\s*(1fr|repeat\(1,\s*1fr\))/.test(c.code) || 'جوه الـ media محتاج grid-template-columns: 1fr' },
        { label: 'الوضع العادي لسه 3 أعمدة', fn: (c) => c.css('.grid', 'gridTemplateColumns').split(' ').length === 3 || 'الشبكة الأساسية لازم تفضل 3 أعمدة' }
      ]
    },
    {
      id: 'css-09', title: 'مشروع: كارت نيون', minutes: 14, mode: 'html', kind: 'project', xp: 60,
      goal: 'تصمم كارت بروفايل كامل بتدرج وظل وتجاوب.',
      blocks: [
        { p: 'هتجمع كل اللي اتعلمته في كارت واحد: صورة، اسم، وصف، زر — بخلفية غامقة وتدرج نيون.' },
        { list: ['حاوية .card بحشو وإطار مدور.', 'اسم بخط كبير.', 'زر بتدرج وظل.', 'كله متوسّط في النص.'] },
        { tip: 'ده أول تصميم ليك. خد وقتك في الألوان والمسافات — الفرق بين تصميم عادي واحترافي بيبقى في المسافات.' }
      ],
      task: 'صمّم Card فيه h2 بYour Name، وفقرة، وزر «Contact»، بخلفية #12121f، إطار مدور 18px، وحشو 24px، والزر بتدرج.',
      starter: '<style>\n  .card { }\n  .card h2 { }\n  .card .btn { }\n</style>\n<div class="card">\n  <h2>Your Name</h2>\n  <p>a web developer learning from scratch.</p>\n  <button class="btn">Contact</button>\n</div>',
      solution: '<style>\n  body { background: #07070d; color: #fff; font-family: sans-serif; display: grid; place-items: center; min-height: 90vh; }\n  .card { background: #12121f; border: 1px solid #2a2a45; border-radius: 18px; padding: 24px; text-align: center; max-width: 320px; }\n  .card h2 { margin: 0 0 8px; font-size: 24px; }\n  .card p { color: #9a97b8; font-size: 14px; }\n  .card .btn { background: linear-gradient(135deg,#7c5cff,#22e1ff); color: #fff; border: 0; padding: 12px 22px; border-radius: 12px; box-shadow: 0 12px 30px -10px #7c5cff; font-weight: 700; }\n</style>\n<div class="card">\n  <h2>Mahmoud</h2>\n  <p>a web developer learning from scratch.</p>\n  <button class="btn">Contact</button>\n</div>',
      hints: ['ابدأ بخلفية الكارت وحشوه، بعدين الأركان، بعدين الزر.', 'center للنص بيخلي الكارت شكله أنضف.'],
      checks: [
        { label: 'في Card .card', fn: (c) => !!c.q('.card') || 'محتاج div كلاسه card' },
        { label: 'خلفية الCard #12121f', fn: (c) => c.css('.card', 'backgroundColor') === 'rgb(18, 18, 31)' || `الخلفية: ${c.css('.card', 'backgroundColor')}` },
        { label: 'حشو 24px وأركان 18px', fn: (c) => (c.css('.card', 'paddingTop') === '24px' && c.css('.card', 'borderTopLeftRadius') === '18px') || `الحشو ${c.css('.card', 'paddingTop')} / التدوير ${c.css('.card', 'borderTopLeftRadius')}` },
        { label: 'الزر بتدرج', fn: (c) => c.css('.card .btn', 'backgroundImage').includes('gradient') || 'الزر محتاج تدرج' },
        { label: 'في اسم ووصف وزر', fn: (c) => c.count('.card h2') === 1 && c.count('.card p') >= 1 && c.count('.card button') === 1 || 'ناقص عنصر من الCard' }
      ]
    }
  ]
});
