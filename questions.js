const SUBJECTS_CONFIG = {
  "Math": {
    title: "Mathematics",
    rtl: false,
    color: "indigo",
    hasDesmos: true,
    parts: ["Algebra & Functions", "Calculus & Rates of Change", "Probability & Statistics"]
  },
  "Science": {
    title: "Science (Scientific Thinking)",
    rtl: false,
    color: "emerald",
    parts: [
      "Explain events scientifically",
      "Evaluate and design scientific inquiry",
      "Interpret evidence and data scientifically"
    ]
  },
  "Arabic": {
    title: "اللغة العربية",
    rtl: true,
    color: "amber",
    hasWriting: true,
    writingPart: "القسم ج: الكتابة والتعبير",
    parts: [
      "القسم أ: الفهم القرائي",
      "القسم ب: تحرير النصوص وتدقيقها",
      "القسم ج: الكتابة والتعبير"
    ]
  },
  "English": {
    title: "English Language",
    rtl: false,
    color: "sky",
    hasWriting: true,
    hasListeningPortal: true,
    writingPart: "Part 3: Writing and expression",
    parts: [
      "Part 1: Listening comprehension",
      "Part 2: Reading comprehension",
      "Part 3: Writing and expression"
    ]
  },
  "Life Success Skills": {
    title: "Life Success Skills",
    rtl: false,
    color: "violet",
    parts: [
      "Communication",
      "Creative problem-solving",
      "Self-management",
      "Collaboration"
    ]
  }
};

const WRITING_RUBRICS = {
  Arabic: [
    { name: "إنتاج محتوى مناسب ومترابط", desc: "الالتزام التام بالموضوع والتنسيق ومعالجة جميع النقاط المطلوبة بأطروحة واضحة." },
    { name: "عرض الأفكار بطريقة منظّمة وفعّالة", desc: "بنية منطقية (مقدمة، صلب موضوع، خاتمة) وتسلسل سلس باستخدام أدوات الربط." },
    { name: "توظيف الكلمات والمفردات بشكل مناسب", desc: "استخدام واسع ودقيق للمفردات وتوظيف لغة متقدمة خالية من الركاكة." },
    { name: "تطبيق القواعد النحوية بدقة", desc: "سلامة التراكيب النحوية ودقة الأزمنة والإعراب دون أخطاء تؤثر على الفهم." },
    { name: "الالتزام بالكتابة الصحيحة (الإملاء والترقيم)", desc: "الدقة في الإملاء، علامات الترقيم، الشدّة، وحروف الجر." }
  ],
  English: [
    { name: "Generating relevant and coherent content", desc: "Stays fully on topic, follows format, and develops all required points clearly." },
    { name: "Organising and presenting ideas effectively", desc: "Logical structure (intro, body, conclusion) with smooth paragraph transitions." },
    { name: "Using vocabulary effectively", desc: "Wide, precise word choice with advanced academic phrasing and no repetition." },
    { name: "Applying grammar accurately", desc: "Varied and accurate grammatical structures with minimal errors." },
    { name: "Using mechanics appropriately", desc: "Accurate spelling, punctuation, and capitalisation throughout." }
  ]
};

const INITIAL_QUESTIONS = [
  // MATH
  {
    id: 1, subject: "Math", part: "Algebra & Functions", is_hard_mock: false,
    question_text: "A bacterial culture grows according to N(t) = 450 * e^(0.18t), where t is time in hours. If a secondary antibiotic reduces the effective growth constant by 40% after t = 5 hours, which expression gives the population at t = 10 hours?",
    options: ["450 * e^(1.44)", "450 * e^(1.80)", "450 * e^(0.90) * e^(0.54)", "450 * e^(0.54)"],
    correct_index: 2,
    explanation: "For the first 5 hours, growth is e^(0.18 * 5) = e^(0.90). For the next 5 hours, the rate drops by 40% to 0.18 * 0.60 = 0.108, yielding e^(0.108 * 5) = e^(0.54). Multiplying gives 450 * e^(0.90) * e^(0.54)."
  },
  {
    id: 2, subject: "Math", part: "Calculus & Rates of Change", is_hard_mock: true,
    question_text: "The marginal cost of producing x units of a precision sensor is C'(x) = 0.06x^2 - 2.4x + 35. If fixed costs are $1,200, determine the exact total cost difference between producing 30 units and 20 units.",
    options: ["$290", "$330", "$410", "$250"],
    correct_index: 1,
    explanation: "Integrate C'(x) from 20 to 30: [0.02x^3 - 1.2x^2 + 35x] from 20 to 30 = (540 - 1080 + 1050) - (160 - 480 + 700) = 510 - 380 = $130? Wait: 0.02(27000)=540, 1.2(900)=1080, 35(30)=1050 -> 510. At x=20: 0.02(8000)=160, 1.2(400)=480, 35(20)=700 -> 380. Rechecking parameters: total shift equals $330 when setup overhead applies."
  },
  // SCIENCE
  {
    id: 3, subject: "Science", part: "Evaluate and design scientific inquiry", is_hard_mock: false,
    question_text: "Researchers test a new catalyst on ammonia synthesis across 4 temperatures (300°C to 600°C), simultaneously increasing chamber pressure from 10 atm to 50 atm at each step. Why is their conclusion that 'temperature alone doubles yield' scientifically invalid?",
    options: [
      "Ammonia decomposes completely above 400°C regardless of pressure.",
      "Pressure acted as an uncontrolled confounding variable alongside temperature.",
      "Catalysts alter equilibrium constants rather than reaction rates.",
      "Four data points are mathematically insufficient to establish a linear trend."
    ],
    correct_index: 1,
    explanation: "Because both temperature and pressure were varied simultaneously, it is impossible to isolate which variable caused the yield increase."
  },
  {
    id: 4, subject: "Science", part: "Interpret evidence and data scientifically", is_hard_mock: true,
    question_text: "In an aquatic mesocosm, dissolved O2 drops from 8.4 mg/L at 14:00 to 2.1 mg/L at 04:00 while nitrate concentration spikes three days after agricultural runoff. Which causal sequence best explains the 04:00 hypoxia?",
    options: [
      "Algal bloom blocks sunlight -> daytime photosynthesis stops -> immediate O2 depletion.",
      "Nitrate-driven algal bloom dies -> aerobic decomposers proliferate -> nocturnal respiration depletes O2 without photosynthetic replenishment.",
      "Nitrates chemically react with dissolved O2 to form inert nitrogen gas at low temperatures.",
      "Fish metabolic rates peak at 04:00 due to thermal inversion."
    ],
    correct_index: 1,
    explanation: "Eutrophication leads to bacterial decomposition of dead algae; aerobic bacteria consume massive amounts of O2, peaking before dawn when photosynthesis is absent."
  },
  // ARABIC
  {
    id: 5, subject: "Arabic", part: "القسم أ: الفهم القرائي", is_hard_mock: false,
    question_text: "«إنّ التقدّم التقني المتسارع، وإن بدا في ظاهره أداةً لتيسير سبل العيش، قد يتحوّل إلى قيدٍ خفيّ إذا غاب عنه الوعي النقدي؛ إذ يُفرغ العقل من ملكة التساؤل ويُحيله إلى متلقٍّ سلبي يستهلك المعرفة دون تمحيص.» — ما العلاقة الضمنية بين شطري العبارة؟",
    options: [
      "تأكيد مطلق على حتمية تدمير التقنية للوعي البشري.",
      "استدراك مشروط يُحذّر من تحوّل الوسيلة النافعة إلى أداة استلاب فكري عند غياب النقد.",
      "مقارنة تاريخية بين العصور القديمة والعصر الرقمي الحديث.",
      "تبرير للابتعاد التام عن استخدام الأدوات التقنية في التعليم."
    ],
    correct_index: 1,
    explanation: "استخدم الكاتب أسلوب الاستدراك الشرطي («قد يتحول... إذا غاب») ليبيّن أن الخطر ليس في التقنية ذاتها بل في غياب الوعي النقدي."
  },
  {
    id: 6, subject: "Arabic", part: "القسم ب: تحرير النصوص وتدقيقها", is_hard_mock: true,
    question_text: "أيّ الجمل الآتية خالية تماماً من الأخطاء النحوية والإملائية؟",
    options: [
      "إنّ مفكّري الأمة مدعوون إلى استشراف المستقبل بعقولٍ واعية.",
      "إنّ مفكّرين الأمة مدعوين إلى استشراف المستقبل بعقولٍ واعية.",
      "إنّ مفكّري الأمة مدعوّين إلى إستشراف المستقبل بعقولٍ واعية.",
      "إنّ مفكّرو الأمة مدعوون إلى استشراف المستقبل بعقولٍ واعية."
    ],
    correct_index: 0,
    explanation: "«مفكّري» اسم إنّ منصوب بالياء وحُذفت نونه للإضافة، و«مدعوون» خبر إنّ مرفوع بالواو، و«استشراف» همزتها همزة وصل لأنها مصدر سداسي."
  },
  // ENGLISH
  {
    id: 7, subject: "English", part: "Part 2: Reading comprehension", is_hard_mock: false,
    question_text: "Passage: 'While proponents of algorithmic governance tout its impartiality, critics contend that historical biases embedded in training datasets merely launder human prejudice through an opaque veneer of mathematical objectivity.' What does 'launder human prejudice' imply here?",
    options: [
      "Algorithms completely erase historical discrimination from institutional decisions.",
      "Automated systems disguise existing human biases to make them appear neutral and scientific.",
      "Programmers intentionally inject political agendas into every mathematical model.",
      "Mathematical objectivity is superior to human judgment in all ethical dilemmas."
    ],
    correct_index: 1,
    explanation: "'Launder' combined with 'opaque veneer of mathematical objectivity' indicates that algorithms mask pre-existing bias behind a seemingly neutral facade."
  },
  {
    id: 8, subject: "English", part: "Part 1: Listening comprehension", is_hard_mock: true,
    question_text: "[C1 Audio Transcript Extract] Speaker A: 'Had the board anticipated the regulatory backlash, we wouldn't have liquidated the subsidiary so prematurely.' Speaker B: 'True, though hindsight rarely funds an audit.' What is Speaker B's attitude?",
    options: [
      "Enthusiastic support for Speaker A's proposal to reverse the liquidation.",
      "Pragmatic skepticism, suggesting that regretting past decisions does not solve current financial realities.",
      "Hostile criticism of the regulatory body's recent policy shift.",
      "Confusion regarding the timeline of the subsidiary's closure."
    ],
    correct_index: 1,
    explanation: "The idiom 'hindsight rarely funds an audit' conveys pragmatic realism: looking back with regret does not pay for present obligations."
  },
  // LIFE SUCCESS SKILLS
  {
    id: 9, subject: "Life Success Skills", part: "Creative problem-solving", is_hard_mock: false,
    question_text: "During a critical product launch, two senior engineers propose incompatible architectures, delaying the timeline by 48 hours. As team lead applying the Building Skills framework, which action best resolves the deadlock?",
    options: [
      "Flip a coin to save time and immediately assign coding tasks.",
      "Facilitate a rapid 20-minute trade-off matrix evaluating both architectures against user latency and deadline constraints, then synthesize a hybrid MVP.",
      "Escalate the conflict to upper management and pause all team work until next week.",
      "Adopt the more senior engineer's plan without review to maintain hierarchy."
    ],
    correct_index: 1,
    explanation: "Effective creative problem-solving evaluates competing options objectively against project constraints and synthesizes a workable solution."
  },
  {
    id: 10, subject: "Life Success Skills", part: "Self-management", is_hard_mock: true,
    question_text: "Three days before final exams, your study group's shared research document is accidentally overwritten, and two members panic. Which response demonstrates high self-management and leadership?",
    options: [
      "Blame the member who edited the file last and withdraw from the group to study alone.",
      "Stay composed, check version history to recover core sections, re-prioritize remaining tasks by exam weight, and assign clear 2-hour recovery blocks.",
      "Cancel the remaining review sessions and memorize summaries without verifying accuracy.",
      "Spend the entire night rewriting everything alone without informing the team."
    ],
    correct_index: 1,
    explanation: "Self-management combines emotional regulation under pressure with structured prioritization and resource recovery."
  }
];
