window.CURRICULUM.push({
  id: 'cpp', title: 'C++', subtitle: 'الأداء والأنظمة من تحت', ico: '➕', color: '#5b8cff',
  desc: 'اللغة اللي الأنظمة ومحركات الألعاب مبنية بيها. هتتعلم الشكل الصحيح للكود، إدارة الذاكرة، وإزاي تكتب برنامج سريع من غير ما يقع.',
  lessons: [
    {
      id: 'cpp-01', title: 'أول برنامج C++', minutes: 7, mode: 'cpp',
      goal: 'تعرف هيكل أي برنامج C++ وتكتب أول واحد.',
      blocks: [
        { p: 'كل برنامج C++ بيبدأ من دالة اسمها <code>main</code>. الكمبيوتر بينفّذ اللي جواها بالترتيب.' },
        { code: '#include <iostream>\n\nint main() {\n    std::cout << "أهلاً يا محمود" << std::endl;\n    return 0;\n}' },
        { list: ['<code>#include &lt;iostream&gt;</code> بتجيب أدوات الطباعة (input/output stream).', '<code>std::cout</code> هو المخرج، و<code>&lt;&lt;</code> بتحط القيمة جواه.', '<code>return 0;</code> معناها البرنامج خلص بنجاح.'] },
        { warn: 'نسيان <code>;</code> في آخر السطر أشهر خطأ في C++ — المترجم هيقف عند السطر ده.' }
      ],
      task: 'اكتب برنامج كامل يطبع <b>أهلاً يا محمود</b> باستخدام <code>std::cout</code>، وجوّه <code>main</code>، وبيرجع 0.',
      starter: '// اكتب البرنامج كامل\n',
      solution: '#include <iostream>\n\nint main() {\n    std::cout << "أهلاً يا محمود" << std::endl;\n    return 0;\n}',
      hints: ['ابدأ بـ #include <iostream>', 'الدالة int main() { } وبعدين cout.'],
      checks: [
        { label: 'جبت مكتبة الإدخال والإخراج', must: ['#include\\s*<iostream>'] },
        { label: 'في دالة main', must: ['int\\s+main\\s*\\('] },
        { label: 'بتطبع بـ std::cout', must: ['std::cout|using\\s+namespace\\s+std'] },
        { label: 'البرنامج بيرجع 0', must: ['return\\s+0\\s*;'] }
      ]
    },
    {
      id: 'cpp-02', title: 'المتغيرات والأنواع', minutes: 8, mode: 'cpp',
      goal: 'تخزن قيم بأنواعها الصح في C++.',
      blocks: [
        { p: 'C++ لغة <b>ثابتة النوع</b>: كل متغير ليه نوع معروف وقت الترجمة ومش بيتغير.' },
        { code: 'int age = 26;\ndouble price = 249.5;\nbool is_dev = true;\nstd::string name = "محمود";\nauto total = price * 2;  // double' },
        { list: ['<code>int</code> رقم صحيح، <code>double</code> عشري، <code>bool</code> صح/غلط.', '<code>std::string</code> نص — محتاج <code>#include &lt;string&gt;</code>.', '<code>auto</code> بيستنتج النوع من القيمة (C++11).'] },
        { tip: 'القسمة بين int و int بترمي الكسر: <code>7 / 2 = 3</code>. عايز كسر؟ اعمل واحد منهم double.' }
      ],
      task: 'اعمل متغيرات: <code>price</code> = 250.0 من نوع double، و<code>qty</code> = 3 من نوع int، و<code>total</code> = حاصل ضربهم باستخدام <code>auto</code>.',
      starter: '#include <iostream>\n\nint main() {\n    // المتغيرات\n    return 0;\n}',
      solution: '#include <iostream>\n\nint main() {\n    double price = 250.0;\n    int qty = 3;\n    auto total = price * qty;\n    std::cout << total << std::endl;\n    return 0;\n}',
      hints: ['double price = 250.0;', 'auto total = price * qty;'],
      checks: [
        { label: 'price نوعه double', must: ['double\\s+price'] },
        { label: 'qty نوعه int', must: ['int\\s+qty'] },
        { label: 'total محسوب بـ auto', must: ['auto\\s+total\\s*=\\s*price\\s*\\*\\s*qty'] }
      ]
    },
    {
      id: 'cpp-03', title: 'الشروط والحلقات', minutes: 9, mode: 'cpp',
      goal: 'تتحكم في مسار البرنامج وتلف على القيم.',
      blocks: [
        { p: 'نفس منطق أي لغة، بس بالشكل بتاع C++:' },
        { code: 'if (score >= 90) {\n    std::cout << "ممتاز";\n} else if (score >= 75) {\n    std::cout << "جيد";\n} else {\n    std::cout << "محتاج تحسّن";\n}\n\nfor (int i = 1; i <= 5; i++) {\n    std::cout << i << " ";\n}' },
        { list: ['<code>if / else if / else</code> للأقواس المعقوصة إجبارية لو أكتر من سطر.', '<code>for (بداية; شرط; خطوة)</code> للحلقات المعدودة.', '<code>while (شرط)</code> لما مش عارف عدد اللفات.'] },
        { warn: 'حلقة من غير تحديث للعداد = حلقة لا نهائية، والبرنامج هيعلّق.' }
      ],
      task: 'اكتب حلقة <code>for</code> تطبع الأرقام من 1 لـ 5، وجوّه الحلقة شرط <code>if</code> يطبع «زوجي» لما الرقم يقبل القسمة على 2.',
      starter: '#include <iostream>\n\nint main() {\n    // الحلقة\n    return 0;\n}',
      solution: '#include <iostream>\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        std::cout << i;\n        if (i % 2 == 0) {\n            std::cout << " زوجي";\n        }\n        std::cout << std::endl;\n    }\n    return 0;\n}',
      hints: ['for (int i = 1; i <= 5; i++)', 'if (i % 2 == 0)'],
      checks: [
        { label: 'في حلقة for من 1 لـ 5', must: ['for\\s*\\(\\s*int\\s+i\\s*=\\s*1\\s*;\\s*i\\s*<=\\s*5'] },
        { label: 'في شرط للزوجي', must: ['i\\s*%\\s*2\\s*==\\s*0'] },
        { label: 'الطباعة جوه الحلقة', must: ['std::cout'] }
      ]
    },
    {
      id: 'cpp-04', title: 'الدوال', minutes: 9, mode: 'cpp',
      goal: 'تقسّم البرنامج لدوال بنوع رجوع واضح.',
      blocks: [
        { p: 'الدالة في C++ بتعلن نوع القيمة اللي بترجعها قبل اسمها:' },
        { code: 'int add(int a, int b) {\n    return a + b;\n}\n\ndouble average(double a, double b) {\n    return (a + b) / 2;\n}\n\nvoid greet() {\n    std::cout << "أهلاً" << std::endl;\n}' },
        { list: ['<code>int</code> قبل الاسم = الدالة بترجع رقم صحيح.', '<code>void</code> = مش بترجع حاجة.', 'لو الدالة معرّفة بعد <code>main</code>، لازم تعريف مسبق (prototype).'] },
        { tip: 'الدالة اللي بتعمل حاجة واحدة بس أسهل في الاختبار والتعديل.' }
      ],
      task: 'اكتب دالة <code>int average3(int a, int b, int c)</code> بترجع المتوسط، ونداء ليها جوه <code>main</code> واطبع الناتج.',
      starter: '#include <iostream>\n\n// الدالة هنا\n\nint main() {\n    return 0;\n}',
      solution: '#include <iostream>\n\nint average3(int a, int b, int c) {\n    return (a + b + c) / 3;\n}\n\nint main() {\n    std::cout << average3(60, 70, 80) << std::endl;\n    return 0;\n}',
      hints: ['int average3(int a, int b, int c) { return (a+b+c)/3; }', 'جوه main اطبع average3(60,70,80)'],
      checks: [
        { label: 'الدالة اسمها average3 وبترجع int', must: ['int\\s+average3\\s*\\(\\s*int\\s+a\\s*,\\s*int\\s+b\\s*,\\s*int\\s+c\\s*\\)'] },
        { label: 'بترجع المتوسط', must: ['return\\s*\\(\\s*a\\s*\\+\\s*b\\s*\\+\\s*c\\s*\\)\\s*/\\s*3'] },
        { label: 'بتنادي الدالة جوه main', must: ['average3\\s*\\(\\s*60'] }
      ]
    },
    {
      id: 'cpp-05', title: 'المصفوفات و vector', minutes: 9, mode: 'cpp',
      goal: 'تحفظ مجموعة قيم وتلف عليها بأمان.',
      blocks: [
        { p: 'المصفوفة الثابتة حجمها معروف، أما <code>std::vector</code> بيكبر ويصغر في وقت التشغيل — وده اللي بتستخدمه في الشغل الحقيقي.' },
        { code: '#include <vector>\n\nstd::vector<int> scores = {60, 70, 80};\nscores.push_back(90);\n\nint sum = 0;\nfor (int s : scores) {\n    sum += s;\n}\nstd::cout << sum << " من " << scores.size();' },
        { list: ['<code>push_back</code> بتضيف في الآخر.', '<code>size()</code> عدد العناصر.', 'حلقة <code>for (int s : scores)</code> بتلف على كل عنصر.', 'الوصول بمؤشر: <code>scores[0]</code> — أول عنصر مؤشره 0.'] },
        { warn: 'الوصول لمؤشر بره الحجم (مثلاً <code>scores[10]</code>) مش بيرمي خطأ — بيقرا ذاكرة عشوائية. استخدم <code>.at()</code> لو عايز حماية.' }
      ],
      task: 'اعمل <code>std::vector&lt;int&gt; nums = {5, 10, 15}</code>، ضيف عليها 20 بـ <code>push_back</code>، واطبع مجموعها باستخدام حلقة.',
      starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    return 0;\n}',
      solution: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> nums = {5, 10, 15};\n    nums.push_back(20);\n    int sum = 0;\n    for (int n : nums) {\n        sum += n;\n    }\n    std::cout << sum << std::endl;\n    return 0;\n}',
      hints: ['std::vector<int> nums = {5,10,15};', 'nums.push_back(20);'],
      checks: [
        { label: 'جبت مكتبة vector', must: ['#include\\s*<vector>'] },
        { label: 'عرّفت vector<int> باسم nums', must: ['std::vector\\s*<\\s*int\\s*>\\s+nums'] },
        { label: 'ضفت 20 بـ push_back', must: ['nums\\.push_back\\s*\\(\\s*20\\s*\\)'] },
        { label: 'لفيت على العناصر بجمع', must: ['sum\\s*\\+=\\s*n'] }
      ]
    },
    {
      id: 'cpp-06', title: 'المؤشرات والمراجع', minutes: 10, mode: 'cpp',
      goal: 'تفهم مكان القيمة في الذاكرة، وتعدّل متغير من جوه دالة.',
      blocks: [
        { p: 'المؤشر بيحمل <b>عنوان</b> متغير في الذاكرة. المرجع اسم تاني لنفس المتغير.' },
        { code: 'int x = 10;\nint* p = &x;      // p فيه عنوان x\n*p = 20;          // غيّرنا x من خلال المؤشر\n\nvoid addOne(int& n) { n++; }  // مرجع: بيعدّل الأصل\n\nint* empty = nullptr;' },
        { list: ['<code>&amp;x</code> تجيب عنوان x.', '<code>*p</code> تجيب القيمة اللي المؤشر بيشاور عليها.', 'المرجع <code>int&amp;</code> في باراميتر الدالة بيمنع النسخ ويعدّل الأصل.', '<code>nullptr</code> مؤشر فاضي — استخدمه بدل 0.'] },
        { warn: 'مؤشر بيشاور على ذاكرة اتحررت (dangling) أخطر باج في C++: البرنامج ممكن يشتغل صح مرة ويقع مرة.' }
      ],
      task: 'اكتب دالة <code>void doubleIt(int&amp; n)</code> بتضاعف القيمة، واستخدمها على متغير <code>v = 21</code> جوه <code>main</code>.',
      starter: '#include <iostream>\n\n// الدالة هنا\n\nint main() {\n    int v = 21;\n    return 0;\n}',
      solution: '#include <iostream>\n\nvoid doubleIt(int& n) {\n    n = n * 2;\n}\n\nint main() {\n    int v = 21;\n    doubleIt(v);\n    std::cout << v << std::endl;\n    return 0;\n}',
      hints: ['void doubleIt(int& n) { n = n * 2; }', 'نادي doubleIt(v) واطبع v'],
      checks: [
        { label: 'الدالة بتاخد مرجع int&', must: ['void\\s+doubleIt\\s*\\(\\s*int\\s*&\\s*n\\s*\\)'] },
        { label: 'بتضاعف القيمة', must: ['n\\s*=\\s*n\\s*\\*\\s*2|n\\s*\\*=\\s*2'] },
        { label: 'بتحط ناتج الدالة في v', must: ['doubleIt\\s*\\(\\s*v\\s*\\)'] }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'ai', title: 'الذكاء الاصطناعي', subtitle: 'ابنِ موديل من الصفر بالكود', ico: '🤖', color: '#22e1ff',
  desc: 'مش هتستخدم مكتبة جاهزة وتقول أنا بعرف AI. هنا هتبني الموديل بنفسك: بيانات، خطأ، تدريب، تقييم — بكود Python حقيقي بيشتغل جوه الصفحة.',
  lessons: [
    {
      id: 'ai-01', title: 'إيه اللي بيعمله الموديل فعلًا', minutes: 8, mode: 'python',
      goal: 'تفهم إن الموديل دالة بتتعلم من أمثلة، مش سحر.',
      blocks: [
        { p: 'أي موديل ذكاء اصطناعي هو <b>دالة</b> بتاخد مدخلات وترجع توقع. الفرق إنك مش بتكتب القواعد بنفسك — بتدّي أمثلة والموديل يستنتج القواعد.' },
        { code: '# أبسط موديل في الدنيا: توقّع بمتوسط الأمثلة\nprices = [100, 120, 130]\n\ndef predict():\n    return sum(prices) / len(prices)\n\nprint(predict())   # 116.66' },
        { list: ['<b>التدريب</b> = إن الموديل يشوف أمثلة ويحسب منها أرقامه.', '<b>التوقع</b> = يستخدم الأرقام دي على مدخل جديد.', '<b>الخطأ</b> = الفرق بين توقعه والحقيقة — وده اللي بيوجهه يتحسن.'] },
        { note: 'كل اللي جاي في المسار ده هتكتبه بنفسك من غير أي مكتبة — عشان تفهم اللي بيحصل جوه.' }
      ],
      task: 'اكتب دالة <code>predict_price(sizes)</code> بترجع متوسط الأسعار في القائمة.',
      starter: 'def predict_price(sizes):\n    # اكتب الحساب\n    pass\n',
      solution: 'def predict_price(sizes):\n    return sum(sizes) / len(sizes)\n\nprint(predict_price([100, 120, 130]))',
      hints: ['sum(sizes) / len(sizes)'],
      checks: [
        { label: 'المتوسط صح', expr: 'round(predict_price([100,120,130]), 2)', expect: 116.67 },
        { label: 'بيشتغل مع قائمة تانية', expr: 'predict_price([10, 20])', expect: 15 }
      ]
    },
    {
      id: 'ai-02', title: 'البيانات والأخطاء', minutes: 9, mode: 'python',
      goal: 'تقيس خطأ التوقع برقم واحد.',
      blocks: [
        { p: 'قبل ما تحسّن موديل، لازم تعرف تقيسه. أشهر مقياس للانحدار هو <b>متوسط مربع الخطأ</b> (MSE):' },
        { code: 'actual = [100, 120, 130]\npredicted = [110, 115, 135]\n\ndef mse(a, p):\n    total = 0\n    for i in range(len(a)):\n        diff = a[i] - p[i]\n        total += diff * diff\n    return total / len(a)\n\nprint(mse(actual, predicted))   # 50.0' },
        { list: ['بنربّع الفرق عشان الإشارة تختفي، والخطأ الكبير يتضخم.', 'بنقسم على عدد العناصر عشان الرقم ميعتمدش على حجم البيانات.', 'MSE = 0 معناه توقعاتك مطابقة تمامًا.'] },
        { tip: 'لو جذرنا الرقم النهائي (RMSE) بيرجع بنفس وحدة البيانات — أسهل في الشرح.' }
      ],
      task: 'اكتب <code>mse(actual, predicted)</code> بترجع متوسط مربع الخطأ.',
      starter: 'def mse(actual, predicted):\n    # اكتب الحساب\n    pass\n',
      solution: 'def mse(actual, predicted):\n    total = 0\n    for i in range(len(actual)):\n        diff = actual[i] - predicted[i]\n        total += diff * diff\n    return total / len(actual)\n\nprint(mse([100,120,130], [110,115,135]))',
      hints: ['diff = actual[i] - predicted[i]', 'total += diff * diff'],
      checks: [
        { label: 'MSE = 50 للحالة دي', expr: 'mse([100,120,130], [110,115,135])', expect: 50 },
        { label: 'توقع مطابق = صفر خطأ', expr: 'mse([5, 5], [5, 5])', expect: 0 },
        { label: 'طبعت الناتج', stdout: '50', mode: 'contains' }
      ]
    },
    {
      id: 'ai-03', title: 'الانحدار الخطي', minutes: 10, mode: 'python',
      goal: 'تبني أول موديل بيتعلم علاقة بين مدخل ومخرج.',
      blocks: [
        { p: 'الانحدار الخطي بيفترض إن العلاقة خط: <code>y = w * x + b</code>. التدريب = إيجاد <code>w</code> و<code>b</code> اللي يقللوا الخطأ.' },
        { code: '# المساحة (م²) → السعر (ألف)\nxs = [50, 80, 100, 120]\nys = [300, 480, 600, 720]\n\n# نموذج مبدئي\nw, b = 5, 50\n\ndef predict(x):\n    return w * x + b\n\nprint(predict(100))   # 550' },
        { list: ['<code>w</code> هو الميل: كل متر بيضيف كام.', '<code>b</code> هو الثابت: سعر البداية.', 'التعلم = تعديل w و b خطوة صغيرة عكس اتجاه الخطأ.'] },
        { note: 'لو البيانات مش خطية، نفس الفكرة بتشتغل لكن بخط متعدد أو منحنى.' }
      ],
      task: 'اكتب دالة <code>predict(x, w, b)</code> بترجع التوقع، و<code>error(x, y, w, b)</code> بترجع الفرق (الحقيقي ناقص المتوقع).',
      starter: 'def predict(x, w, b):\n    pass\n\ndef error(x, y, w, b):\n    pass\n',
      solution: 'def predict(x, w, b):\n    return w * x + b\n\ndef error(x, y, w, b):\n    return y - predict(x, w, b)\n\nprint(predict(100, 5, 50))\nprint(error(100, 600, 5, 50))',
      hints: ['return w * x + b', 'return y - predict(x, w, b)'],
      checks: [
        { label: 'التوقع صح', expr: 'predict(100, 5, 50)', expect: 550 },
        { label: 'الخطأ صح', expr: 'error(100, 600, 5, 50)', expect: 50 },
        { label: 'الخطأ بيبقى صفر لو التوقع مطابق', expr: 'error(10, 100, 10, 0)', expect: 0 }
      ]
    },
    {
      id: 'ai-04', title: 'التدريب: نزول التدرج', minutes: 11, mode: 'python',
      goal: 'تخلي الموديل يحسّن نفسه بنفسه.',
      blocks: [
        { p: 'نزول التدرج (Gradient Descent) بيمشي عكس اتجاه الخطأ خطوة صغيرة كل مرة، لحد ما الخطأ يقل خالص.' },
        { code: 'xs = [1, 2, 3, 4]\nys = [3, 5, 7, 9]     # العلاقة الحقيقية: y = 2x + 1\n\nw, b = 0.0, 0.0\nlr = 0.01\n\nfor epoch in range(2000):\n    dw = db = 0\n    for i in range(len(xs)):\n        e = (w * xs[i] + b) - ys[i]\n        dw += e * xs[i]\n        db += e\n    w -= lr * dw / len(xs)\n    b -= lr * db / len(xs)\n\nprint(round(w, 2), round(b, 2))   # قريب من 2 و 1' },
        { list: ['<code>lr</code> معدل التعلم: كبير = بيقفز ويضيع، صغير = بطيء جدًا.', 'كل لفة (epoch) بتحسب التدرج وتعدّل w و b.', '2000 لفة كفاية لمسألة صغيرة زي دي.'] },
        { warn: 'لو lr كبير جدًا، الخطأ هيكبر بدل ما يقل — وده أشهر سبب لتدريب فاشل.' }
      ],
      task: 'كمّل دالة <code>train(xs, ys, epochs, lr)</code> ترجع <code>(w, b)</code> بعد التدريب.',
      starter: 'def train(xs, ys, epochs, lr):\n    w, b = 0.0, 0.0\n    for _ in range(epochs):\n        dw = db = 0\n        # اكتب حساب التدرج والتعديل\n        pass\n    return w, b\n',
      solution: 'def train(xs, ys, epochs, lr):\n    w, b = 0.0, 0.0\n    n = len(xs)\n    for _ in range(epochs):\n        dw = db = 0\n        for i in range(n):\n            e = (w * xs[i] + b) - ys[i]\n            dw += e * xs[i]\n            db += e\n        w -= lr * dw / n\n        b -= lr * db / n\n    return w, b\n\nw, b = train([1,2,3,4], [3,5,7,9], 2000, 0.01)\nprint(round(w, 1), round(b, 1))',
      hints: ['e = (w*x + b) - y', 'w -= lr * dw / len(xs)'],
      checks: [
        { label: 'اتعلم الميل قريب من 2', expr: 'round(train([1,2,3,4],[3,5,7,9],2000,0.01)[0], 1)', expect: 2 },
        { label: 'اتعلم الثابت قريب من 1', expr: 'round(train([1,2,3,4],[3,5,7,9],2000,0.01)[1], 1)', expect: 1 }
      ]
    },
    {
      id: 'ai-05', title: 'التصنيف', minutes: 10, mode: 'python',
      goal: 'تصنّف بيانات لفئتين بقاعدة اتعلمتها من الأمثلة.',
      blocks: [
        { p: 'في التصنيف المخرج فئة مش رقم. أبسط مصنّف: قارن بعتبة (threshold) اتعلمتها من البيانات.' },
        { code: 'scores = [30, 45, 60, 75, 90]\nlabels = [0, 0, 1, 1, 1]     # 0 = راسب، 1 = ناجح\n\n# نتعلم العتبة: متوسط أقل قيمة ناجح وأعلى قيمة راسب\nthreshold = (45 + 60) / 2\n\ndef classify(score):\n    return 1 if score >= threshold else 0\n\nprint(classify(70), classify(40))   # 1 0' },
        { list: ['العتبة بتتقسم بين آخر راسب وأول ناجح.', '<code>classify</code> بترجع 0 أو 1.', 'الدقة (accuracy) = عدد التصنيفات الصح ÷ العدد الكلي.'] },
        { tip: 'لو الفئتين متداخلتين، العتبة المثالية هي اللي بتقلل الأخطاء — وده اللي بيتحسب بالبحث على كل العتبات.' }
      ],
      task: 'اكتب <code>accuracy(xs, ys, threshold)</code> بترجع نسبة التصنيفات الصح.',
      starter: 'def classify(score, threshold):\n    return 1 if score >= threshold else 0\n\ndef accuracy(xs, ys, threshold):\n    # اكتب الحساب\n    pass\n',
      solution: 'def classify(score, threshold):\n    return 1 if score >= threshold else 0\n\ndef accuracy(xs, ys, threshold):\n    correct = 0\n    for i in range(len(xs)):\n        if classify(xs[i], threshold) == ys[i]:\n            correct += 1\n    return correct / len(xs)\n\nprint(accuracy([30,45,60,75], [0,0,1,1], 52.5))',
      hints: ['قارن classify(xs[i], threshold) بـ ys[i]', 'اقسم عدد الصح على len(xs)'],
      checks: [
        { label: 'الدقة 1.0 لما العتبة مثالية', expr: 'accuracy([30,45,60,75], [0,0,1,1], 52.5)', expect: 1 },
        { label: 'الدقة 0.5 لما العتبة غلط', expr: 'accuracy([30,45,60,75], [0,0,1,1], 10)', expect: 0.5 },
        { label: 'طبعت الناتج', stdout: '1.0', mode: 'contains' }
      ]
    },
    {
      id: 'ai-06', title: 'التقييم: متثقش في نفسك', minutes: 10, mode: 'python',
      goal: 'تقسّم بياناتك تدريب/اختبار وتقيس أداء حقيقي.',
      blocks: [
        { p: 'موديل بيتحفظ الأمثلة وبيجيب 100% عليها مش ذكي — هو حافظ. عشان كده بنقسّم البيانات: جزء للتدريب وجزء مشافهوش خالص للاختبار.' },
        { code: 'def split(data, ratio=0.8):\n    cut = int(len(data) * ratio)\n    return data[:cut], data[cut:]\n\ntrain, test = split([10, 20, 30, 40, 50])\nprint(len(train), len(test))   # 4 1' },
        { list: ['التدريب على جزء والاختبار على جزء تاني بيكشف الحفظ الزايد (overfitting).', 'قيس <b>precision</b>: من اللي قلت عليهم ناجحين، كام فعلًا ناجح؟', 'وقيس <b>recall</b>: من الناجحين الحقيقيين، كام لقيتهم؟'] },
        { warn: 'لو دقة الاختبار أعلى بكتير من التدريب، في حاجة غلط في التقسيم أو البيانات مسرّبة.' }
      ],
      task: 'اكتب <code>precision(pred, actual)</code> بترجع نسبة التوقعات الصح من إجمالي اللي توقعته 1.',
      starter: 'def precision(pred, actual):\n    # اكتب الحساب\n    pass\n',
      solution: 'def precision(pred, actual):\n    tp = 0\n    fp = 0\n    for i in range(len(pred)):\n        if pred[i] == 1:\n            if actual[i] == 1:\n                tp += 1\n            else:\n                fp += 1\n    return tp / (tp + fp) if (tp + fp) else 0\n\nprint(precision([1,1,0,1], [1,0,0,1]))',
      hints: ['tp = توقع 1 والحقيقة 1', 'fp = توقع 1 والحقيقة 0'],
      checks: [
        { label: 'الدقة 2/3 في الحالة دي', expr: 'round(precision([1,1,0,1], [1,0,0,1]), 2)', expect: 0.67 },
        { label: 'مفيش توقعات = صفر مش خطأ', expr: 'precision([0,0], [1,0])', expect: 0 },
        { label: 'كل التوقعات صح = 1.0', expr: 'precision([1,1], [1,1])', expect: 1 }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'gamedev', title: 'تطوير الألعاب', subtitle: 'من الفكرة للعبة بتشتغل', ico: '🎮', color: '#ff3ea5',
  desc: 'اللعبة مش سحر: حلقة بتشتغل 60 مرة في الثانية، فيزياء بسيطة، تصادم، ونقاط. هتكتب كل جزء بكود JavaScript حقيقي.',
  lessons: [
    {
      id: 'gd-01', title: 'حلقة اللعبة', minutes: 8, mode: 'js',
      goal: 'تفهم إن أي لعبة هي دالة بتتكرر كل إطار.',
      blocks: [
        { p: 'حلقة اللعبة (game loop) بتشتغل كل إطار: تحدّث الحالة، ترسم، وتعيد. 60 إطار في الثانية = 60 فرصة للتحديث.' },
        { code: 'let x = 0;\nconst speed = 5;      // بكسل في الإطار\n\nfunction update(dt) {  // dt = الزمن بالثانية\n  x += speed * dt * 60;\n}\n\nupdate(1 / 60);   // إطار واحد' },
        { list: ['<code>dt</code> هو الوقت اللي عدّى من آخر إطار.', 'ضرب السرعة في dt بيخلي الحركة بنفس السرعة على أي جهاز.', 'الحالة (x, y, score) بتتخزن بره الدالة عشان تفضل موجودة.'] },
        { tip: 'لو حرّكت بالبكسل من غير dt، اللعبة هتبقى أسرع على الشاشات اللي بتحدّث أكتر.' }
      ],
      task: 'اكتب <code>step(x, speed, dt)</code> بترجع الموضع الجديد بعد إطار واحد.',
      starter: 'function step(x, speed, dt) {\n\n}\n',
      solution: 'function step(x, speed, dt) {\n  return x + speed * dt;\n}',
      hints: ['الموضع الجديد = القديم + السرعة × الزمن'],
      checks: [
        { label: 'بيتحرك 60 بكسل في ثانية بسرعة 60', expr: 'step(0, 60, 1)', expect: 60 },
        { label: 'نص ثانية = نص المسافة', expr: 'step(0, 60, 0.5)', expect: 30 },
        { label: 'بيبدأ من مكانه الحالي', expr: 'step(100, 10, 1)', expect: 110 }
      ]
    },
    {
      id: 'gd-02', title: 'الجاذبية والقفز', minutes: 9, mode: 'js',
      goal: 'تحاكي سقوط وقفز بشكل واقعي بأرقام بسيطة.',
      blocks: [
        { p: 'الجاذبية بتزوّد سرعة السقوط كل إطار. لما اللاعب يقفز، بنديله سرعة لفوق والجاذبية بترجّعه.' },
        { code: 'const gravity = 980;   // بكسل/ثانية²\n\nfunction fall(y, vy, dt) {\n  vy += gravity * dt;      // السرعة بتزيد\n  y += vy * dt;            // الموضع بيتغير\n  return { y, vy };\n}' },
        { list: ['السرعة <code>vy</code> موجبة = بينزل، سالبة = بيطلع.', 'لما يلمس الأرض: <code>vy = 0</code> و<code>y = ground</code>.', 'القفز: <code>vy = -500</code> مرة واحدة بس.'] },
        { warn: 'من غير ما تصفّر vy لما يلمس الأرض، اللاعب هيغرق في الأرض ويستمر يقع.' }
      ],
      task: 'اكتب <code>jump(vy)</code> بترجع سرعة القفز (-500 لو واقف على الأرض، وإلا ترجع نفس vy)، و<code>clampGround(y, ground)</code> بترجع <code>{y, vy}</code> مع صفر سرعة لو نزل تحت الأرض.',
      starter: 'function jump(vy) {\n\n}\n\nfunction clampGround(y, ground) {\n\n}\n',
      solution: 'function jump(vy) {\n  return vy === 0 ? -500 : vy;\n}\n\nfunction clampGround(y, ground) {\n  if (y > ground) return { y: ground, vy: 0 };\n  return { y: y, vy: 0 };\n}',
      hints: ['لو vy === 0 يبقى واقف — اقفز.', 'clampGround بتمنع النزول تحت الأرض.'],
      checks: [
        { label: 'بيقفز وهو واقف', expr: 'jump(0)', expect: -500 },
        { label: 'مش بيقفز وهو في الهوا', expr: 'jump(-200)', expect: -200 },
        { label: 'الاصطدام بالأرض بيوقفه', expr: 'JSON.stringify(clampGround(520, 500))', expect: '{"y":500,"vy":0}' }
      ]
    },
    {
      id: 'gd-03', title: 'التصادم', minutes: 9, mode: 'js',
      goal: 'تعرف إمتى جسمين لمسوا بعض.',
      blocks: [
        { p: 'كل جسم ليه مستطيل: موضع (x, y) وعرض وارتفاع. التصادم بيحصل لما المستطيلين يتداخلوا في المحورين.' },
        { code: 'function hit(a, b) {\n  return a.x < b.x + b.w &&\n         a.x + a.w > b.x &&\n         a.y < b.y + b.h &&\n         a.y + a.h > b.y;\n}' },
        { list: ['أربع شروط، كلهم لازم يتحققوا مع بعض.', 'لو أي شرط فشل، مفيش تصادم.', 'نفس الفكرة بتشتغل للدواير بس بمسافة المركز.'] },
        { tip: 'اختبر التصادم بحالات على الحدود (لمس بالظبط) — دي أكتر حالة بتغلط.' }
      ],
      task: 'اكتب <code>hit(a, b)</code> بترجع true لو المستطيلين متداخلين.',
      starter: 'function hit(a, b) {\n\n}\n',
      solution: 'function hit(a, b) {\n  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;\n}',
      hints: ['قارن الحدود الأربعة.'],
      checks: [
        { label: 'متداخلين', expr: 'hit({x:0,y:0,w:10,h:10},{x:5,y:5,w:10,h:10})', expect: true },
        { label: 'بعيدين', expr: 'hit({x:0,y:0,w:10,h:10},{x:50,y:50,w:10,h:10})', expect: false },
        { label: 'فوق بعض بالظبط من غير تداخل', expr: 'hit({x:0,y:0,w:10,h:10},{x:10,y:0,w:10,h:10})', expect: false }
      ]
    },
    {
      id: 'gd-04', title: 'النقاط والمستويات', minutes: 8, mode: 'js',
      goal: 'تخلّي اللعبة تزيد صعوبة كل ما اللاعب يتقدم.',
      blocks: [
        { p: 'اللعبة الحلوة بتكبر مع اللاعب: النقاط بترفع المستوى، والمستوى بيرفع السرعة أو يقلل الوقت.' },
        { code: 'function level(score) {\n  return Math.floor(score / 100) + 1;\n}\n\nfunction speedFor(level) {\n  return 120 + level * 30;   // أسرع كل مستوى\n}' },
        { list: ['<code>Math.floor</code> عشان المستوى رقم صحيح.', 'السرعة بتزيد خطيًا — الزيادة الكبيرة أوي بتخلي اللعبة مستحيلة.', 'سجّل أعلى نتيجة عشان اللاعب يرجع يلعب.'] },
        { tip: 'المنحنى الأحسن: صعوبة بتزيد بسرعة أقل من تقدم اللاعب، عشان يحس إنه بيتحسن.' }
      ],
      task: 'اكتب <code>level(score)</code> (كل 100 نقطة = مستوى جديد يبدأ من 1)، و<code>speedFor(level)</code> = 120 + المستوى × 30.',
      starter: 'function level(score) {\n\n}\n\nfunction speedFor(level) {\n\n}\n',
      solution: 'function level(score) {\n  return Math.floor(score / 100) + 1;\n}\n\nfunction speedFor(level) {\n  return 120 + level * 30;\n}',
      hints: ['Math.floor(score / 100) + 1', '120 + level * 30'],
      checks: [
        { label: 'صفر نقطة = مستوى 1', expr: 'level(0)', expect: 1 },
        { label: '250 نقطة = مستوى 3', expr: 'level(250)', expect: 3 },
        { label: 'سرعة المستوى 3 = 210', expr: 'speedFor(3)', expect: 210 }
      ]
    },
    {
      id: 'gd-05', title: 'حالة اللعبة', minutes: 9, mode: 'js',
      goal: 'تدير بداية اللعبة ونهايتها وإعادة التشغيل.',
      blocks: [
        { p: 'اللعبة ليها حالات: <code>menu</code> قبل البداية، <code>playing</code> أثناء اللعب، <code>over</code> لما تخسر. كل حالة ليها تصرف مختلف.' },
        { code: 'let state = "menu";\n\nfunction start() { state = "playing"; }\nfunction end()   { state = "over"; }\nfunction restart() { state = "playing"; score = 0; }\n\nfunction canMove() { return state === "playing"; }' },
        { list: ['ممنوع تحديث الفيزياء لو الحالة مش playing.', 'الإدخال (الكيبورد) بيتقري بس في حالة اللعب.', 'شاشة النهاية بتعرض النتيجة وزرار «العب تاني».'] },
        { warn: 'لو نسيت توقف الحلقة عند الخسارة، النتيجة هتزيد بعد الموت واللعبة هتبقى مكسورة.' }
      ],
      task: 'اكتب <code>nextState(state, action)</code>: من menu مع start → playing، من playing مع die → over، من over مع restart → playing، وأي حاجة تانية ترجع نفس الحالة.',
      starter: 'function nextState(state, action) {\n\n}\n',
      solution: 'function nextState(state, action) {\n  if (state === "menu" && action === "start") return "playing";\n  if (state === "playing" && action === "die") return "over";\n  if (state === "over" && action === "restart") return "playing";\n  return state;\n}',
      hints: ['ثلاث شروط if بالترتيب.', 'في الآخر return state.'],
      checks: [
        { label: 'البداية بتشغّل', expr: 'nextState("menu","start")', expect: 'playing' },
        { label: 'الموت بينهي', expr: 'nextState("playing","die")', expect: 'over' },
        { label: 'الإعادة بترجع للعب', expr: 'nextState("over","restart")', expect: 'playing' },
        { label: 'أي حاجة تانية بتسيب الحالة زي ما هي', expr: 'nextState("menu","die")', expect: 'menu' }
      ]
    },
    {
      id: 'gd-06', title: 'الأداء', minutes: 9, mode: 'js',
      goal: 'تعرف إمتى اللعبة هتبقى بطيئة وإزاي تمنعها.',
      blocks: [
        { p: 'اللعبة بتبقى بطيئة لما تشتغل حاجة تقيلة كل إطار. الحل: اشتغل مرة واحدة، أو حدّث أقل.' },
        { code: '// وحش: بحث في مصفوفة كبيرة كل إطار\nfor (const e of enemies) if (e.hp <= 0) enemies.splice(enemies.indexOf(e), 1);\n\n// أحسن: نشيل الميتين مرة واحدة\nconst alive = enemies.filter((e) => e.hp > 0);' },
        { list: ['<code>splice</code> جوه حلقة على نفس المصفوفة بيلخبط الفهارس.', 'قلل إنشاء الكائنات كل إطار (garbage collector بيوقف اللعبة).', 'استخدم <code>requestAnimationFrame</code> مش <code>setInterval</code>.'] },
        { tip: 'قيس قبل ما تحسّن: لو 60 إطار ثابتة، مفيش مشكلة تحلّها.' }
      ],
      task: 'اكتب <code>aliveOnly(list)</code> بترجع مصفوفة الأعداء اللي <code>hp > 0</code> بس، من غير ما تعدّل المصفوفة الأصلية.',
      starter: 'function aliveOnly(list) {\n\n}\n',
      solution: 'function aliveOnly(list) {\n  return list.filter((e) => e.hp > 0);\n}',
      hints: ['filter بترجع مصفوفة جديدة.'],
      checks: [
        { label: 'بترجع الأحياء بس', expr: 'JSON.stringify(aliveOnly([{hp:0},{hp:5},{hp:-1}]))', expect: '[{"hp":5}]' },
        { label: 'مش بتلمس الأصل', expr: '(() => { const a=[{hp:0},{hp:2}]; aliveOnly(a); return a.length; })()', expect: 2 }
      ]
    }
  ]
});

;
window.CURRICULUM.push({
  id: 'datasci', title: 'علم البيانات', subtitle: 'حوّل أرقام لفهم وقرار', ico: '📊', color: '#b6ff3c',
  desc: 'البيانات مش جداول بس: تنظيف، تلخيص، اكتشاف شذوذ، وعلاقة بين متغيرين. كله بكود Python حقيقي بيشتغل قدامك.',
  lessons: [
    {
      id: 'ds-01', title: 'تنظيف البيانات', minutes: 8, mode: 'python',
      goal: 'تشيل القيم الناقصة والغلط قبل أي تحليل.',
      blocks: [
        { p: 'أول خطوة في أي تحليل: البيانات فيها فراغات وأخطاء. لو حسبت عليها من غير تنضيف، النتيجة كلها غلط.' },
        { code: 'raw = [120, None, 300, "", 150, -1]\n\ndef clean(values):\n    out = []\n    for v in values:\n        if v is None or v == "":\n            continue\n        if not isinstance(v, (int, float)):\n            continue\n        if v < 0:\n            continue\n        out.append(v)\n    return out\n\nprint(clean(raw))   # [120, 300, 150]' },
        { list: ['<code>None</code> = قيمة ناقصة.', 'القيم السالبة هنا مستحيلة (سعر أو وزن) فبنشيلها.', 'بنسجّل كام قيمة اتشالت عشان تعرف جودة البيانات.'] },
        { tip: 'قاعدة: متشيلش قيمة إلا لو عندك سبب منطقي — الشيل العشوائي بيضيع معلومات.' }
      ],
      task: 'اكتب <code>clean(values)</code> بترجع الأرقام الصحيحة الموجبة بس (تشيل None والنصوص والسالب).',
      starter: 'def clean(values):\n    # اكتب التنظيف\n    pass\n',
      solution: 'def clean(values):\n    out = []\n    for v in values:\n        if isinstance(v, bool):\n            continue\n        if not isinstance(v, (int, float)):\n            continue\n        if v < 0:\n            continue\n        out.append(v)\n    return out\n\nprint(clean([120, None, 300, "", 150, -1]))',
      hints: ['isinstance(v, (int, float))', 'شيل السالب بـ if v < 0: continue'],
      checks: [
        { label: 'شالت الفراغات والسالب', expr: 'clean([120, None, 300, "", 150, -1])', expect: [120, 300, 150] },
        { label: 'قائمة فاضية بترجع فاضية', expr: 'clean([])', expect: [] },
        { label: 'طبعت النتيجة', stdout: '[120, 300, 150]', mode: 'contains' }
      ]
    },
    {
      id: 'ds-02', title: 'المتوسط والوسيط', minutes: 9, mode: 'python',
      goal: 'تلخّص مجموعة أرقام برقم واحد صح.',
      blocks: [
        { p: 'المتوسط بيتأثر بالقيم الشاذة. الوسيط (median) بيقاومها، عشان كده بنستخدمه مع الرواتب والأسعار.' },
        { code: 'salaries = [5000, 6000, 7000, 8000, 500000]\n\nmean = sum(salaries) / len(salaries)      # 105200\n\ndef median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\nprint(median(salaries))   # 7000' },
        { list: ['المتوسط = المجموع ÷ العدد.', 'الوسيط = الرقم اللي في النص بعد الترتيب.', 'لو العدد زوجي، الوسيط = متوسط الرقمين اللي في النص.'] },
        { warn: 'متوسط الراتب في الشركة دي 105 ألف، والواقع إن أغلب الناس تحت 8 آلاف — ده تأثير القيمة الشاذة.' }
      ],
      task: 'اكتب <code>median(values)</code> بترجع الوسيط صح للعدد الفردي والزوجي.',
      starter: 'def median(values):\n    # اكتب الحساب\n    pass\n',
      solution: 'def median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\nprint(median([5000, 6000, 7000, 8000, 500000]))\nprint(median([1, 2, 3, 4]))',
      hints: ['sorted(values) الأول', 'لو n % 2 == 0 خد متوسط الرقمين'],
      checks: [
        { label: 'عدد فردي', expr: 'median([3, 1, 2])', expect: 2 },
        { label: 'عدد زوجي', expr: 'median([1, 2, 3, 4])', expect: 2.5 },
        { label: 'مش بيتأثر بالشاذ', expr: 'median([5000, 6000, 7000, 8000, 500000])', expect: 7000 }
      ]
    },
    {
      id: 'ds-03', title: 'التشتت', minutes: 9, mode: 'python',
      goal: 'تعرف إذا كانت الأرقام قريبة من بعضها ولا متفرقة.',
      blocks: [
        { p: 'متوسطين ممكن يبقوا نفس الرقم وبياناتهم مختلفة تمامًا. التشتت (variance) بيقيس ده.' },
        { code: 'a = [10, 10, 10, 10]      # مفيش تشتت\nb = [0, 0, 20, 20]       # تشتت كبير\n\ndef variance(values):\n    m = sum(values) / len(values)\n    total = 0\n    for v in values:\n        total += (v - m) ** 2\n    return total / len(values)\n\nprint(variance(a), variance(b))   # 0.0 100.0' },
        { list: ['بنحسب الفرق عن المتوسط ونربّعه.', 'الانحراف المعياري = جذر التشتت، وبيرجع بنفس وحدة البيانات.', 'تشتت عالي = البيانات متفرقة = توقعاتك أقل ثقة.'] },
        { tip: 'قبل ما تقارن مجموعتين، قارن المتوسط والتشتت مع بعض — الرقم لوحده بيضلل.' }
      ],
      task: 'اكتب <code>variance(values)</code> بترجع تشتت البيانات حول المتوسط.',
      starter: 'def variance(values):\n    # اكتب الحساب\n    pass\n',
      solution: 'def variance(values):\n    m = sum(values) / len(values)\n    total = 0\n    for v in values:\n        total += (v - m) ** 2\n    return total / len(values)\n\nprint(variance([0, 0, 20, 20]))',
      hints: ['m = sum(values)/len(values)', 'total += (v - m) ** 2'],
      checks: [
        { label: 'تشتت الأرقام المتساوية صفر', expr: 'variance([10,10,10,10])', expect: 0 },
        { label: 'تشتت [0,0,20,20] = 100', expr: 'variance([0,0,20,20])', expect: 100 },
        { label: 'طبعت الناتج', stdout: '100', mode: 'contains' }
      ]
    },
    {
      id: 'ds-04', title: 'الشذوذ', minutes: 9, mode: 'python',
      goal: 'تكتشف القيم الشاذة أوتوماتيك.',
      blocks: [
        { p: 'القيمة الشاذة هي اللي بعيدة بشكل غير طبيعي. طريقة عملية: أي قيمة بعيدة عن المتوسط أكتر من ضعف الانحراف المعياري.' },
        { code: 'import math\n\ndef outliers(values, k=2):\n    m = sum(values) / len(values)\n    var = sum((v - m) ** 2 for v in values) / len(values)\n    sd = math.sqrt(var)\n    return [v for v in values if abs(v - m) > k * sd]\n\nprint(outliers([10, 11, 12, 13, 14, 200]))   # [200]' },
        { list: ['<code>abs(v - m)</code> المسافة عن المتوسط.', '<code>k * sd</code> الحد المسموح.', 'القيمة اللي بره الحد بترجع في قائمة الشواذ.'] },
        { warn: 'الشذوذ مش دايمًا خطأ — ممكن يكون أهم قيمة في البيانات (عميل كبير، أو خطأ إدخال). راجعها بعينك.' }
      ],
      task: 'اكتب <code>outliers(values, k)</code> بترجع القيم الأبعد من k × الانحراف المعياري عن المتوسط.',
      starter: 'import math\n\ndef outliers(values, k=2):\n    # اكتب الحساب\n    pass\n',
      solution: 'import math\n\ndef outliers(values, k=2):\n    m = sum(values) / len(values)\n    var = sum((v - m) ** 2 for v in values) / len(values)\n    sd = math.sqrt(var)\n    return [v for v in values if abs(v - m) > k * sd]\n\nprint(outliers([10, 11, 12, 13, 14, 200]))',
      hints: ['math.sqrt(var)', 'abs(v - m) > k * sd'],
      checks: [
        { label: 'لقى القيمة الشاذة', expr: 'outliers([10,11,12,13,14,200])', expect: [200] },
        { label: 'بيانات منتظمة = مفيش شواذ', expr: 'outliers([10,10,10,10])', expect: [] },
        { label: 'k أكبر = شواذ أقل', expr: 'len(outliers([10,11,12,13,14,200], 5))', expect: 0 }
      ]
    },
    {
      id: 'ds-05', title: 'التجميع', minutes: 9, mode: 'python',
      goal: 'تلخّص بيانات مفصّلة حسب فئة.',
      blocks: [
        { p: 'التجميع (group by) هو أهم عملية في التحليل: مجموع المبيعات لكل مدينة، متوسط الدرجات لكل مادة…' },
        { code: 'sales = [("القاهرة", 300), ("أسيوط", 120), ("القاهرة", 200)]\n\ndef totals(rows):\n    out = {}\n    for city, amount in rows:\n        out[city] = out.get(city, 0) + amount\n    return out\n\nprint(totals(sales))   # {"القاهرة": 500, "أسيوط": 120}' },
        { list: ['بنستخدم قاموس (dict) كمجمّع.', '<code>out.get(city, 0)</code> بترجع 0 لو المدينة جديدة.', 'نفس الفكرة بتشتغل للعدّ (count) والمتوسط.'] },
        { tip: 'لو عايز متوسط لكل فئة، اجمع المجموع والعدد في نفس اللوب وبعدين اقسم.' }
      ],
      task: 'اكتب <code>totals(rows)</code> بترجع قاموس: كل مدينة ومجموع مبيعاتها.',
      starter: 'def totals(rows):\n    # اكتب الحساب\n    pass\n',
      solution: 'def totals(rows):\n    out = {}\n    for city, amount in rows:\n        out[city] = out.get(city, 0) + amount\n    return out\n\nprint(totals([("القاهرة", 300), ("أسيوط", 120), ("القاهرة", 200)]))',
      hints: ['out.get(city, 0) + amount'],
      checks: [
        { label: 'جمع القاهرة صح', expr: 'totals([("القاهرة",300),("أسيوط",120),("القاهرة",200)])["القاهرة"]', expect: 500 },
        { label: 'جمع أسيوط صح', expr: 'totals([("القاهرة",300),("أسيوط",120),("القاهرة",200)])["أسيوط"]', expect: 120 },
        { label: 'قائمة فاضية = قاموس فاضي', expr: 'totals([])', expect: {} }
      ]
    },
    {
      id: 'ds-06', title: 'العلاقة بين متغيرين', minutes: 10, mode: 'python',
      goal: 'تعرف إذا كان في علاقة بين رقمين ولا لأ.',
      blocks: [
        { p: 'معامل ارتباط بيرسون بيرجع رقم من -1 لـ 1: قريب من 1 علاقة طردية قوية، قريب من -1 عكسية، وقريب من 0 مفيش علاقة خطية.' },
        { code: 'def corr(xs, ys):\n    n = len(xs)\n    mx = sum(xs) / n\n    my = sum(ys) / n\n    num = sum((xs[i]-mx)*(ys[i]-my) for i in range(n))\n    dx = sum((x-mx)**2 for x in xs) ** 0.5\n    dy = sum((y-my)**2 for y in ys) ** 0.5\n    return num / (dx * dy)\n\nprint(round(corr([1,2,3,4], [2,4,6,8]), 2))   # 1.0' },
        { list: ['الارتباط بيقيس الاتجاه والقوة مع بعض.', 'الارتباط مش سببية: آيس كريم والغرق بيرتفعوا مع بعض في الصيف، بس الأول مش سبب التاني.', 'لو الرقم قريب من صفر، مفيش علاقة خطية (ممكن تكون منحنى).'] },
        { warn: 'متعتمدش على ارتباط محسوب على 5 صفوف — العينة الصغيرة بتطلع أرقام مضللة.' }
      ],
      task: 'اكتب <code>corr(xs, ys)</code> بترجع معامل الارتباط.',
      starter: 'def corr(xs, ys):\n    # اكتب الحساب\n    pass\n',
      solution: 'def corr(xs, ys):\n    n = len(xs)\n    mx = sum(xs) / n\n    my = sum(ys) / n\n    num = sum((xs[i]-mx)*(ys[i]-my) for i in range(n))\n    dx = sum((x-mx)**2 for x in xs) ** 0.5\n    dy = sum((y-my)**2 for y in ys) ** 0.5\n    return num / (dx * dy)\n\nprint(round(corr([1,2,3,4],[2,4,6,8]), 2))',
      hints: ['احسب المتوسطين الأول', 'البسط = مجموع حاصل ضرب الفروق'],
      checks: [
        { label: 'علاقة طردية تامة = 1', expr: 'round(corr([1,2,3,4],[2,4,6,8]), 2)', expect: 1 },
        { label: 'علاقة عكسية = -1', expr: 'round(corr([1,2,3,4],[8,6,4,2]), 2)', expect: -1 },
        { label: 'علاقة ضعيفة', expr: 'round(corr([1,2,3,4],[1,3,2,4]), 2)', expect: 0.8 }
      ]
    }
  ]
});
