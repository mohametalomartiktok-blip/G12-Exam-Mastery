export type SubjectId = 'science' | 'arabic' | 'english' | 'lss' | 'math'

export type Part = { id: string; title: string; kind?: 'mcq' | 'listening' }

export type Subject = {
  id: SubjectId
  name: string
  shortName: string
  cover: string
  coverClass: string
  rtl?: boolean
  coordinator: string
  parts: Part[]
}

export type Question = {
  id: string
  subject: SubjectId
  part: string
  scenario: string
  stem: string
  options: string[]
  answer: number
  breakdown: string[]
}

export const CURRICULUM_TOTAL = 150

export const SUBJECTS: Subject[] = [
  {
    id: 'science',
    name: 'Science',
    shortName: 'SCI',
    cover: '#2E5A44',
    coverClass: 'bg-cover-science',
    coordinator: 'Ms. Lina Haddad',
    parts: [
      { id: 'p1', title: 'Part 1 — Physics' },
      { id: 'p2', title: 'Part 2 — Chemistry' },
      { id: 'p3', title: 'Part 3 — Biology' },
    ],
  },
  {
    id: 'arabic',
    name: 'اللغة العربية',
    shortName: 'ARB',
    cover: '#6E3B3B',
    coverClass: 'bg-cover-arabic',
    rtl: true,
    coordinator: 'أ. سامر الخطيب',
    parts: [
      { id: 'p1', title: 'الجزء الأول — القراءة' },
      { id: 'p2', title: 'الجزء الثاني — النحو' },
    ],
  },
  {
    id: 'english',
    name: 'English',
    shortName: 'ENG',
    cover: '#3B4D6B',
    coverClass: 'bg-cover-english',
    coordinator: 'Mr. Daniel Price',
    parts: [
      { id: 'p1', title: 'Part 1 — Listening', kind: 'listening' },
      { id: 'p2', title: 'Part 2 — Reading' },
      { id: 'p3', title: 'Part 3 — Use of English' },
    ],
  },
  {
    id: 'lss',
    name: 'Life Success Skills',
    shortName: 'LSS',
    cover: '#5A466B',
    coverClass: 'bg-cover-lss',
    coordinator: 'Ms. Rana Abboud',
    parts: [
      { id: 'p1', title: 'Part 1 — Financial Literacy' },
      { id: 'p2', title: 'Part 2 — Decision Making' },
    ],
  },
  {
    id: 'math',
    name: 'Mathematics',
    shortName: 'MTH',
    cover: '#4A4238',
    coverClass: 'bg-cover-math',
    coordinator: 'Mr. Karim Nassar',
    parts: [
      { id: 'p1', title: 'Part 1 — Functions' },
      { id: 'p2', title: 'Part 2 — Calculus' },
    ],
  },
]

export const subjectById = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)!

export function letterGrade(pct: number) {
  if (pct >= 100) return 'A+'
  if (pct >= 95) return 'A'
  if (pct >= 89) return 'B+'
  if (pct >= 80) return 'B'
  if (pct >= 70) return 'C'
  if (pct >= 60) return 'F+'
  return 'F'
}

export const QUESTIONS: Question[] = [
  {
    id: 'sci-1',
    subject: 'science',
    part: 'p1',
    scenario:
      'A cyclist coasts down a 12 m high hill starting from rest. The combined mass of rider and bicycle is 80 kg. Friction and air resistance are small enough to be ignored on this stretch, and the cyclist does not pedal at any point during the descent.',
    stem: 'What is the cyclist’s speed at the bottom of the hill? (g = 9.8 m/s²)',
    options: ['10.8 m/s', '15.3 m/s', '117.6 m/s', '24.0 m/s'],
    answer: 1,
    breakdown: [
      'This is close to √(gh), which drops the factor of 2 from mgh = ½mv².',
      'Correct. mgh = ½mv² gives v = √(2gh) = √(2 × 9.8 × 12) ≈ 15.3 m/s. Mass cancels out.',
      '117.6 is 9.8 × 12 — that is gh, an energy per kilogram, not a speed.',
      'This value would require a hill roughly 29 m high.',
    ],
  },
  {
    id: 'sci-2',
    subject: 'science',
    part: 'p2',
    scenario:
      'A student dissolves 5.85 g of sodium chloride (molar mass 58.5 g/mol) in water and makes the solution up to exactly 500 mL in a volumetric flask. The solution is then used as a stock for a conductivity investigation.',
    stem: 'What is the molar concentration of the stock solution?',
    options: ['0.05 mol/L', '0.10 mol/L', '0.20 mol/L', '2.00 mol/L'],
    answer: 2,
    breakdown: [
      'This treats 0.1 mol as if it were dissolved in 2 L.',
      '0.10 mol is the amount of solute, not the concentration — the volume is only 0.5 L.',
      'Correct. n = 5.85 / 58.5 = 0.10 mol; c = 0.10 / 0.500 = 0.20 mol/L.',
      'This divides by 0.05 L instead of 0.5 L.',
    ],
  },
  {
    id: 'sci-3',
    subject: 'science',
    part: 'p3',
    scenario:
      'In a population of pea plants, purple flowers (P) are dominant over white flowers (p). Two plants that are both heterozygous for flower colour are crossed, and 400 offspring are grown under identical conditions.',
    stem: 'Approximately how many offspring are expected to have white flowers?',
    options: ['100', '200', '300', '0'],
    answer: 0,
    breakdown: [
      'Correct. Pp × Pp gives 1 PP : 2 Pp : 1 pp, so ¼ of 400 = 100 are white.',
      '200 corresponds to the heterozygous Pp offspring, which are purple.',
      '300 is the expected number of purple-flowered offspring.',
      'White appears whenever two recessive alleles meet; it is not eliminated.',
    ],
  },
  {
    id: 'arb-1',
    subject: 'arabic',
    part: 'p1',
    scenario:
      'قال الكاتب في مقاله: «إن القراءة ليست ترفًا يمارسه الفارغون، بل هي غذاء العقل الذي لا يستغني عنه من أراد أن يفهم العالم من حوله». ثم مضى يعدد أثرها في بناء الشخصية وتوسيع المدارك.',
    stem: 'ما الفكرة الرئيسة التي يريد الكاتب إيصالها؟',
    options: [
      'القراءة هواية لأوقات الفراغ',
      'القراءة ضرورة لفهم العالم وبناء العقل',
      'الكتب الحديثة أفضل من القديمة',
      'القراءة تضيع الوقت',
    ],
    answer: 1,
    breakdown: [
      'ينفي الكاتب صراحة أن تكون القراءة ترفًا للفارغين.',
      'صحيح. وصف القراءة بأنها «غذاء العقل» يدل على أنها ضرورة لا غنى عنها.',
      'لم يقارن الكاتب بين الكتب الحديثة والقديمة.',
      'هذا عكس ما يذهب إليه الكاتب تمامًا.',
    ],
  },
  {
    id: 'arb-2',
    subject: 'arabic',
    part: 'p2',
    scenario:
      'تأمل الجملة الآتية جيدًا: «إنَّ الطلابَ مجتهدون في دراستهم». ثم حدد الحكم الإعرابي للكلمة المشار إليها وفق قواعد النواسخ.',
    stem: 'ما إعراب كلمة «الطلابَ» في الجملة؟',
    options: ['مبتدأ مرفوع', 'اسم إنَّ منصوب', 'خبر إنَّ مرفوع', 'مفعول به منصوب'],
    answer: 1,
    breakdown: [
      'دخلت «إنَّ» على الجملة الاسمية فنسخت حكم المبتدأ.',
      'صحيح. «إنَّ» تنصب المبتدأ ويسمى اسمها، وعلامة نصبه الفتحة.',
      'الخبر هو «مجتهدون» وليس «الطلاب».',
      'لا يوجد فعل متعدٍّ في الجملة حتى يكون له مفعول به.',
    ],
  },
  {
    id: 'eng-2',
    subject: 'english',
    part: 'p2',
    scenario:
      'The article argues that remote work has not killed the office but transformed it: companies now design workplaces as hubs for collaboration rather than rows of desks. The author concedes that some roles suffer from isolation, yet maintains that flexibility, on balance, has raised productivity.',
    stem: 'Which statement best reflects the author’s overall position?',
    options: [
      'Remote work has made offices obsolete.',
      'Remote work harms productivity in most roles.',
      'Offices have evolved, and flexibility is broadly beneficial.',
      'Isolation is the main outcome of remote work.',
    ],
    answer: 2,
    breakdown: [
      'The author explicitly says remote work has not killed the office.',
      'The author claims productivity has risen on balance.',
      'Correct. The author describes a transformed office and an overall benefit from flexibility.',
      'Isolation is a concession, not the central argument.',
    ],
  },
  {
    id: 'eng-3',
    subject: 'english',
    part: 'p3',
    scenario:
      'Complete the sentence taken from a C1-level gapped text about a scientific expedition. Pay close attention to the collocation and the formal register of the passage.',
    stem: 'The team had to ______ the expedition when the weather took a dramatic turn for the worse.',
    options: ['call off', 'call up', 'call in', 'call for'],
    answer: 0,
    breakdown: [
      'Correct. “Call off” means to cancel — the natural phrasal verb here.',
      '“Call up” means to telephone or summon for service.',
      '“Call in” means to request someone’s help or to visit briefly.',
      '“Call for” means to demand or require.',
    ],
  },
  {
    id: 'lss-1',
    subject: 'lss',
    part: 'p1',
    scenario:
      'Yara deposits 1,000 into a savings account with an annual interest rate of 5%, compounded once per year. She makes no further deposits or withdrawals and plans to leave the money untouched to see how it grows.',
    stem: 'How much will be in the account after 2 years?',
    options: ['1,100.00', '1,102.50', '1,050.00', '1,250.00'],
    answer: 1,
    breakdown: [
      '1,100 is simple interest (50 × 2); it ignores interest earned on interest.',
      'Correct. 1,000 × 1.05² = 1,102.50.',
      '1,050 is the balance after only one year.',
      'This would require a 25% total return.',
    ],
  },
  {
    id: 'lss-2',
    subject: 'lss',
    part: 'p2',
    scenario:
      'A student has two job offers. Offer A pays more but requires a 90-minute commute each way. Offer B pays 15% less, is a 10-minute walk away, and includes a structured mentorship programme in the student’s chosen field.',
    stem: 'Which decision-making approach best evaluates these offers?',
    options: [
      'Choose the higher salary automatically',
      'Ask a friend which one sounds better',
      'Weigh each option against personal goals and total costs, including time',
      'Pick the first offer received',
    ],
    answer: 2,
    breakdown: [
      'Salary alone ignores commute cost, time, and growth.',
      'Advice can help, but it is not a structured evaluation.',
      'Correct. A weighted comparison of goals, costs, and opportunity cost is the sound approach.',
      'Order of arrival has no bearing on suitability.',
    ],
  },
  {
    id: 'mth-1',
    subject: 'math',
    part: 'p1',
    scenario:
      'Consider the function f(x) = 2x² − 8x + 3. A student is asked to sketch the parabola and identify its key features before using it to model the height of a projectile. Use the graphing workspace to check your reasoning.',
    stem: 'What are the coordinates of the vertex of f?',
    options: ['(2, −5)', '(−2, 27)', '(4, 3)', '(2, 5)'],
    answer: 0,
    breakdown: [
      'Correct. x = −b / 2a = 8 / 4 = 2, and f(2) = 8 − 16 + 3 = −5.',
      'The sign of x is wrong: −b / 2a is positive here.',
      '(4, 3) is a point on the curve, symmetric to (0, 3), not the vertex.',
      'The x-coordinate is right, but f(2) evaluates to −5.',
    ],
  },
  {
    id: 'mth-2',
    subject: 'math',
    part: 'p2',
    scenario:
      'The position of a particle moving along a straight line is given by s(t) = t³ − 6t² + 9t, where s is in metres and t is in seconds. The particle starts at the origin at t = 0.',
    stem: 'At what times is the particle momentarily at rest?',
    options: ['t = 0 and t = 3', 't = 1 and t = 3', 't = 2 only', 't = 1 only'],
    answer: 1,
    breakdown: [
      't = 0 and 3 are where s(t) = 0 (at the origin), not where velocity is zero.',
      'Correct. v(t) = 3t² − 12t + 9 = 3(t − 1)(t − 3) = 0 gives t = 1 and t = 3.',
      't = 2 is where acceleration s″(t) = 0.',
      'This misses the second root of the velocity equation.',
    ],
  },
]

export function questionsFor(subject: SubjectId, part?: string) {
  return QUESTIONS.filter((q) => q.subject === subject && (!part || q.part === part))
}

export type SubjectStats = { completed: number; correct: number }

export const INITIAL_STATS: Record<SubjectId, SubjectStats> = {
  science: { completed: 112, correct: 96 },
  arabic: { completed: 64, correct: 49 },
  english: { completed: 150, correct: 139 },
  lss: { completed: 38, correct: 34 },
  math: { completed: 96, correct: 71 },
}

export type Student = {
  id: string
  name: string
  role: string
  studentNo: string
  section: string
  score: number
  streak: number
  portrait: PortraitSpec
  marks: Record<SubjectId, Record<string, number>>
}

export type PortraitSpec = {
  hair: string
  hairStyle: 'short' | 'messy' | 'bob' | 'long' | 'straight' | 'wavy' | 'neat'
  outfit: string
  collar: 'bow' | 'tie' | 'shirt' | 'vest' | 'sweater' | 'blazer'
  accent: string
  wink?: boolean
  mole?: boolean
}

const m = (a: number[], b: number[], c: number[], d: number[], e: number[]) => ({
  science: { p1: a[0], p2: a[1], p3: a[2] },
  arabic: { p1: b[0], p2: b[1] },
  english: { p1: c[0], p2: c[1], p3: c[2] },
  lss: { p1: d[0], p2: d[1] },
  math: { p1: e[0], p2: e[1] },
})

export const STUDENTS: Student[] = [
  {
    id: 's1',
    name: 'Mohammad Rida',
    role: 'Student',
    studentNo: 'G12-0417',
    section: '12-A',
    score: 2410,
    streak: 14,
    portrait: { hair: '#D8CBB4', hairStyle: 'messy', outfit: '#B99C7E', collar: 'bow', accent: '#9A6B45' },
    marks: m([92, 88, 95], [84, 90], [96, 93, 91], [97, 94], [89, 86]),
  },
  {
    id: 's2',
    name: 'Mariam Zneika',
    role: 'Student',
    studentNo: 'G12-0422',
    section: '12-B',
    score: 2655,
    streak: 21,
    portrait: { hair: '#7A4E36', hairStyle: 'long', outfit: '#A88A72', collar: 'tie', accent: '#6B3F2A' },
    marks: m([98, 95, 97], [93, 96], [99, 97, 95], [100, 98], [94, 92]),
  },
  {
    id: 's3',
    name: 'Ahmad Othman',
    role: 'Student',
    studentNo: 'G12-0431',
    section: '12-A',
    score: 2198,
    streak: 9,
    portrait: { hair: '#1F1915', hairStyle: 'short', outfit: '#EFE5D6', collar: 'shirt', accent: '#C9B8A2', mole: true },
    marks: m([85, 80, 88], [78, 82], [90, 87, 84], [92, 89], [91, 88]),
  },
  {
    id: 's4',
    name: 'Marwa Alkhodur',
    role: 'Student',
    studentNo: 'G12-0438',
    section: '12-C',
    score: 2342,
    streak: 12,
    portrait: { hair: '#17120F', hairStyle: 'straight', outfit: '#CDBFA9', collar: 'vest', accent: '#F4EFE6', wink: true },
    marks: m([90, 86, 93], [94, 91], [88, 90, 86], [95, 93], [84, 80]),
  },
  {
    id: 's5',
    name: 'Mohammad Sulaiman',
    role: 'Student',
    studentNo: 'G12-0446',
    section: '12-B',
    score: 2087,
    streak: 6,
    portrait: { hair: '#3A2418', hairStyle: 'neat', outfit: '#F4EFE6', collar: 'sweater', accent: '#CDBFA9' },
    marks: m([82, 79, 84], [75, 80], [86, 83, 81], [88, 85], [90, 87]),
  },
  {
    id: 's6',
    name: 'Hiba Hussien',
    role: 'Student',
    studentNo: 'G12-0451',
    section: '12-C',
    score: 2276,
    streak: 11,
    portrait: { hair: '#D9BC8C', hairStyle: 'wavy', outfit: '#8E6A50', collar: 'vest', accent: '#C9A77A' },
    marks: m([88, 91, 90], [86, 88], [92, 89, 87], [91, 90], [83, 81]),
  },
  {
    id: 's7',
    name: 'Shaimaa Al Salama',
    role: 'Student',
    studentNo: 'G12-0459',
    section: '12-A',
    score: 2503,
    streak: 17,
    portrait: { hair: '#3B2519', hairStyle: 'bob', outfit: '#9A6A45', collar: 'blazer', accent: '#6B5744' },
    marks: m([95, 92, 94], [96, 94], [94, 92, 93], [96, 95], [92, 90]),
  },
  {
    id: 's8',
    name: 'Hanin Sulaiman',
    role: 'Student',
    studentNo: 'G12-0463',
    section: '12-B',
    score: 2154,
    streak: 8,
    portrait: { hair: '#B98A67', hairStyle: 'long', outfit: '#F4EFE6', collar: 'sweater', accent: '#7A5A44', wink: true },
    marks: m([84, 86, 87], [88, 85], [87, 85, 83], [90, 88], [80, 78]),
  },
]

export const CURRENT_STUDENT_ID = 's7'

export type Mistake = {
  id: string
  questionId: string
  chosen: number
  date: string
  note?: string
}

export const INITIAL_MISTAKES: Mistake[] = [
  { id: 'mk1', questionId: 'mth-2', chosen: 0, date: 'Dec 11', note: 'Confused s(t) = 0 with v(t) = 0.' },
  { id: 'mk2', questionId: 'arb-2', chosen: 0, date: 'Dec 10' },
  { id: 'mk3', questionId: 'sci-2', chosen: 1, date: 'Dec 9', note: 'Forgot to divide by volume.' },
  { id: 'mk4', questionId: 'mth-1', chosen: 3, date: 'Dec 8' },
  { id: 'mk5', questionId: 'lss-1', chosen: 0, date: 'Dec 6', note: 'Used simple interest.' },
]

export const WEEKLY_ACCURACY: Record<SubjectId, number[]> = {
  science: [68, 71, 74, 76, 79, 82, 84, 86],
  arabic: [62, 64, 66, 70, 71, 73, 75, 77],
  english: [80, 82, 85, 87, 88, 90, 92, 93],
  lss: [74, 77, 80, 83, 85, 87, 88, 89],
  math: [58, 61, 63, 66, 68, 70, 72, 74],
}

export const WEEK_LABELS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']

export type Announcement = {
  id: string
  from: string
  role: 'Director' | 'Subject Coordinator'
  subject?: SubjectId
  title: string
  body: string
  date: string
  pinned?: boolean
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    from: 'Dr. Huda Mansour',
    role: 'Director',
    title: 'Hard Mock window opens Monday',
    body: 'All Grade 12 students who have completed the 150-question curriculum in a subject may sit the Hard Mock from Monday 08:00. Results feed directly into readiness reports shared with families.',
    date: 'Dec 14',
    pinned: true,
  },
  {
    id: 'a2',
    from: 'Mr. Karim Nassar',
    role: 'Subject Coordinator',
    subject: 'math',
    title: 'Calculus clinic — Wednesday after school',
    body: 'We will revisit kinematics with derivatives. Bring your Mistakes Bank entries for Part 2; we will work through them together on the graphing workspace.',
    date: 'Dec 13',
  },
  {
    id: 'a3',
    from: 'Mr. Daniel Price',
    role: 'Subject Coordinator',
    subject: 'english',
    title: 'Log your C1 Listening scores',
    body: 'Please log every C1 Listening practice test with a screenshot. Coordinators review logs every Thursday and will contact anyone whose scores dip below 70%.',
    date: 'Dec 12',
  },
  {
    id: 'a4',
    from: 'أ. سامر الخطيب',
    role: 'Subject Coordinator',
    subject: 'arabic',
    title: 'مراجعة الكتابة الإبداعية',
    body: 'تُسلَّم مقالات الكتابة عبر بوابة الكتابة قبل يوم الخميس. سيتم التقييم وفق معيار من عشرين درجة موزعة على خمسة محاور.',
    date: 'Dec 11',
  },
]

export type ChatMessage = {
  id: string
  author: string
  role: 'Director' | 'Subject Coordinator' | 'Student'
  body: string
  time: string
  voice?: number
}

export const CHAT_SEED: Record<SubjectId, ChatMessage[]> = {
  science: [
    { id: 'c1', author: 'Ms. Lina Haddad', role: 'Subject Coordinator', body: 'Reminder: the energy conservation set is due Friday. Show your working for every step.', time: '09:12' },
    { id: 'c2', author: 'Shaimaa Al Salama', role: 'Student', body: 'Should we include units in each intermediate step?', time: '09:20' },
    { id: 'c3', author: 'Ms. Lina Haddad', role: 'Subject Coordinator', body: 'Yes — units at every line. It catches most of the slips.', time: '09:24' },
  ],
  arabic: [
    { id: 'c4', author: 'أ. سامر الخطيب', role: 'Subject Coordinator', body: 'راجعوا درس النواسخ قبل الاختبار القادم.', time: '10:02' },
  ],
  english: [
    { id: 'c5', author: 'Dr. Huda Mansour', role: 'Director', body: 'Proud of the listening scores this week. Keep logging every attempt.', time: '08:40' },
    { id: 'c6', author: 'Mr. Daniel Price', role: 'Subject Coordinator', body: 'Writing drafts are open in the portal. Aim for 250–300 words.', time: '11:15' },
  ],
  lss: [
    { id: 'c7', author: 'Ms. Rana Abboud', role: 'Subject Coordinator', body: 'Budget case study is posted — work in pairs.', time: '12:30' },
  ],
  math: [
    { id: 'c8', author: 'Mr. Karim Nassar', role: 'Subject Coordinator', body: 'Use the graphing workspace to check every vertex question before submitting.', time: '13:05' },
    { id: 'c9', author: 'Dr. Huda Mansour', role: 'Director', body: 'Math readiness is our focus this month. Coordinators will host extra clinics.', time: '13:40' },
  ],
}

export type WritingSubmission = {
  id: string
  studentId: string
  subject: 'arabic' | 'english'
  title: string
  text: string
  aiScore: number
  submitted: string
}

export const WRITING_SUBMISSIONS: WritingSubmission[] = [
  {
    id: 'w1',
    studentId: 's7',
    subject: 'english',
    title: 'Should homework be abolished?',
    text: 'Homework has long been a cornerstone of secondary education, yet its value is increasingly questioned. Supporters argue that it consolidates learning and builds discipline, while critics claim it erodes family time and widens inequality between students with and without support at home. In my view, homework should not be abolished but reimagined. Short, purposeful tasks that extend classroom learning are far more effective than hours of repetitive exercises. Furthermore, schools should provide quiet study spaces so that every student has an equal chance to complete their work. Ultimately, the question is not whether homework should exist, but what kind of homework genuinely helps students grow.',
    aiScore: 6,
    submitted: 'Dec 13, 18:42',
  },
  {
    id: 'w2',
    studentId: 's5',
    subject: 'english',
    title: 'The role of technology in education',
    text: 'In today’s rapidly evolving digital landscape, technology plays a pivotal role in transforming education. It is important to note that technology offers numerous benefits, including enhanced accessibility, personalized learning experiences, and improved engagement. Moreover, it fosters collaboration and equips students with essential skills for the future. In conclusion, embracing technology in education is not merely an option but a necessity for preparing students to thrive in an increasingly interconnected world.',
    aiScore: 64,
    submitted: 'Dec 13, 21:05',
  },
  {
    id: 'w3',
    studentId: 's4',
    subject: 'arabic',
    title: 'أثر القراءة في بناء الشخصية',
    text: 'القراءة نافذة نطل منها على عوالم لم نزرها، وتجارب لم نعشها. فهي تهذب اللسان، وتوسع المدارك، وتمنح القارئ قدرة على فهم الآخرين والتعاطف معهم. وقد علمتني الكتب أن أصبر على الفكرة حتى تنضج، وأن أنظر إلى المسألة من أكثر من زاوية. لذلك أرى أن على كل طالب أن يخصص وقتًا يوميًا للقراءة، ولو كان قليلًا، فإن القليل الدائم خير من الكثير المنقطع.',
    aiScore: 4,
    submitted: 'Dec 12, 16:20',
  },
]

export const RUBRIC = [
  { id: 'task', label: 'Task Achievement' },
  { id: 'org', label: 'Organisation & Coherence' },
  { id: 'vocab', label: 'Vocabulary Range' },
  { id: 'grammar', label: 'Grammar & Accuracy' },
  { id: 'voice', label: 'Voice & Originality' },
]
