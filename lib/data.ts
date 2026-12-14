export type SubjectId = 'science' | 'arabic' | 'english' | 'lss' | 'math'

export interface SubjectStats {
  completed: number
  correct: number
}

export interface Question {
  id: string
  subject: SubjectId
  part: string
  prompt: string
  passage?: string
  options: [string, string, string, string]
  answer: number
  explanation: [string, string, string, string]
  hard?: boolean
}

export interface Mistake {
  id: string
  questionId: string
  chosen: number
  date: string
}

export interface PortraitSpec {
  hair: string
  hairStyle: 'short' | 'long' | 'neat' | 'wavy' | 'messy' | 'bob' | 'straight'
  outfit: string
  collar: 'shirt' | 'bow' | 'tie' | 'blazer' | 'sweater' | 'vest'
  accent: string
}

export interface Student {
  id: string
  name: string
  role: 'Student'
  studentNo: string
  section: string
  score: number
  streak: number
  portrait: PortraitSpec
  marks: Record<SubjectId, number[]>
}

export interface SubjectMeta {
  id: SubjectId
  name: string
  subtitle: string
  rtl?: boolean
  spineColor: string
  parts: string[]
}

export const CURRICULUM_TOTAL = 150

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'science',
    name: 'Science',
    subtitle: 'Physics · Chemistry · Biology',
    spineColor: '#2E5A44',
    parts: ['Part 1 · Core Concepts', 'Part 2 · Lab Analysis', 'Part 3 · Applied Systems'],
  },
  {
    id: 'arabic',
    name: 'اللغة العربية',
    subtitle: 'النحو · البلاغة · فهم المقروء',
    rtl: true,
    spineColor: '#6E3B3B',
    parts: ['القسم الأول · القراءة والنصوص', 'القسم الثاني · القواعد والبلاغة'],
  },
  {
    id: 'english',
    name: 'English',
    subtitle: 'Reading · Listening C1 · Writing',
    spineColor: '#3B4D6B',
    parts: ['Part 1 · Listening C1', 'Part 2 · Reading Comprehension', 'Part 3 · Grammar & Style'],
  },
  {
    id: 'lss',
    name: 'Life Success Skills',
    subtitle: 'Critical Thinking · Ethics · Leadership',
    spineColor: '#5A466B',
    parts: ['Part 1 · Decision Making', 'Part 2 · Civic & Career Readiness'],
  },
  {
    id: 'math',
    name: 'Mathematics',
    subtitle: 'Calculus · Algebra · Statistics',
    spineColor: '#4A4238',
    parts: ['Part 1 · Functions & Calculus', 'Part 2 · Probability & Vectors'],
  },
]

export const subjectById = (id: SubjectId) => SUBJECTS.find((s) => s.id === id) || SUBJECTS[0]

export const INITIAL_STATS: Record<SubjectId, SubjectStats> = {
  science: { completed: 0, correct: 0 },
  arabic: { completed: 0, correct: 0 },
  english: { completed: 0, correct: 0 },
  lss: { completed: 0, correct: 0 },
  math: { completed: 0, correct: 0 },
}

export const INITIAL_MISTAKES: Mistake[] = []

export const CURRENT_STUDENT_ID = ''

const m = (sci: number[], ar: number[], en: number[], lss: number[], math: number[]): Record<SubjectId, number[]> => ({
  science: sci,
  arabic: ar,
  english: en,
  lss: lss,
  math: math,
})

export const STUDENTS: Student[] = [
  { id: 's1', name: 'Mohammad Rida', role: 'Student', studentNo: 'G12-01', section: 'A', score: 0, streak: 0, portrait: { hair: '#231812', hairStyle: 'short', outfit: '#3B281E', collar: 'shirt', accent: '#6E7F68' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's2', name: 'Mariam Zneika', role: 'Student', studentNo: 'G12-02', section: 'A', score: 0, streak: 0, portrait: { hair: '#3B281E', hairStyle: 'long', outfit: '#6E3B3B', collar: 'bow', accent: '#B5827A' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's3', name: 'Ahmad Othman', role: 'Student', studentNo: 'G12-03', section: 'A', score: 0, streak: 0, portrait: { hair: '#2C1E16', hairStyle: 'neat', outfit: '#3B4D6B', collar: 'tie', accent: '#6E7F68' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's4', name: 'Marwa Alkhodur', role: 'Student', studentNo: 'G12-04', section: 'A', score: 0, streak: 0, portrait: { hair: '#4A3525', hairStyle: 'wavy', outfit: '#5A466B', collar: 'blazer', accent: '#B5827A' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's5', name: 'Mohammad Sulaiman', role: 'Student', studentNo: 'G12-05', section: 'A', score: 0, streak: 0, portrait: { hair: '#1E1510', hairStyle: 'messy', outfit: '#2E5A44', collar: 'sweater', accent: '#6E7F68' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's6', name: 'Hiba Hussien', role: 'Student', studentNo: 'G12-06', section: 'A', score: 0, streak: 0, portrait: { hair: '#3B281E', hairStyle: 'bob', outfit: '#6E3B3B', collar: 'vest', accent: '#B5827A' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's7', name: 'Shaimaa Al Salama', role: 'Student', studentNo: 'G12-07', section: 'A', score: 0, streak: 0, portrait: { hair: '#2C1E16', hairStyle: 'straight', outfit: '#4A4238', collar: 'bow', accent: '#6E7F68' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
  { id: 's8', name: 'Hanin Sulaiman', role: 'Student', studentNo: 'G12-08', section: 'A', score: 0, streak: 0, portrait: { hair: '#4A3525', hairStyle: 'long', outfit: '#3B4D6B', collar: 'shirt', accent: '#B5827A' }, marks: m([0, 0, 0], [0, 0], [0, 0, 0], [0, 0], [0, 0]) },
]

export const QUESTIONS: Question[] = [
  {
    id: 'sci-1',
    subject: 'science',
    part: 'Part 1 · Core Concepts',
    prompt: 'Two identical counters at 20 °C are made of stainless steel and laminated wood. Why does the steel feel colder to the touch?',
    options: [
      'Steel absorbs cold air overnight and stores it below room temperature',
      'Steel conducts thermal energy away from the skin much faster than wood',
      'Wood traps cold inside its fibers and releases it slowly',
      'Steel has a lower temperature than the surrounding room',
    ],
    answer: 1,
    explanation: [
      'Metals do not absorb or store cold; both surfaces are at 20 °C.',
      'Correct: higher thermal conductivity draws heat from your hand faster.',
      'Insulators slow heat transfer; they do not trap cold.',
      'Both surfaces share the exact same 20 °C room temperature.',
    ],
  },
  {
    id: 'ar-1',
    subject: 'arabic',
    part: 'القسم الأول · القراءة والنصوص',
    passage: 'تشير الدراسات التربوية إلى أن إتقان اللغة الأم في السنوات الأولى يبني أساساً معرفياً متيناً يسهّل اكتساب اللغات الأخرى متى توفرت برامج انتقال منظمة.',
    prompt: 'ما الفكرة الرئيسة التي يقررها النص السابق؟',
    options: [
      'تأخير تعلم اللغات الأجنبية حتى المرحلة الثانوية ضروري دائماً',
      'التأسيس الجيد في اللغة الأم يدعم تعلم اللغات الأخرى عند وجود تهيئة منظمة',
      'تعلم لغتين في آن واحد يضعف الفهم العميق للمفاهيم الأساسية',
      'البرامج المنظمة تغني الطالب عن إتقان لغته الأم',
    ],
    answer: 1,
    explanation: [
      'النص لم يدعُ إلى تأخير التعلم بل ربط النجاح بجودة البرامج.',
      'صحيح: النص يربط بين متانة اللغة الأم وجودة برامج الانتقال.',
      'يتناقض مع ما ورد في النص حول بناء الأساس المعرفي.',
      'النص يؤكد أهمية اللغة الأم كأساس لا الاستغناء عنها.',
    ],
  },
  {
    id: 'en-1',
    subject: 'english',
    part: 'Part 2 · Reading Comprehension',
    passage: 'Efficiency-driven supply chains minimize inventory to reduce costs, yet leave little buffer when unexpected disruptions occur.',
    prompt: 'What trade-off does the author highlight regarding efficiency-driven supply chains?',
    options: [
      'Higher storage expenses in exchange for guaranteed resilience',
      'Lower routine operating costs at the expense of vulnerability to disruption',
      'Slower delivery times during stable economic periods',
      'Excessive spare capacity that regulators must eliminate',
    ],
    answer: 1,
    explanation: [
      'Efficiency chains minimize inventory rather than increasing storage costs.',
      'Correct: they save money in calm periods but lack a buffer during crises.',
      'They rely on precisely timed deliveries in stable conditions.',
      'Spare capacity belongs to resilient chains, not efficiency-driven ones.',
    ],
  },
  {
    id: 'lss-1',
    subject: 'lss',
    part: 'Part 1 · Decision Making',
    prompt: 'When evaluating two conflicting proposals under a strict deadline, what is the most reliable first step?',
    options: [
      'Select the proposal supported by the most vocal team member',
      'Define objective success criteria and weigh each option against measurable risks',
      'Delay the decision until all uncertainty is completely eliminated',
      'Merge both proposals blindly without testing feasibility',
    ],
    answer: 1,
    explanation: [
      'Popularity or volume does not guarantee sound decision-making.',
      'Correct: clear criteria and risk evaluation anchor objective choices.',
      'Waiting for zero uncertainty is impractical under real deadlines.',
      'Blindly combining conflicting plans often creates execution failure.',
    ],
  },
  {
    id: 'math-1',
    subject: 'math',
    part: 'Part 1 · Functions & Calculus',
    prompt: 'If f(x) = 3x² − 4x + 5, what is the instantaneous rate of change of f at x = 2?',
    options: ['5', '8', '9', '12'],
    answer: 1,
    explanation: [
      '5 is the y-intercept f(0), not the derivative at x = 2.',
      'Correct: f′(x) = 6x − 4, so f′(2) = 6(2) − 4 = 8.',
      '9 is the function value f(2) = 12 − 8 + 5, not the slope.',
      '12 omits subtracting 4 from 6(2).',
    ],
  },
]

export function gradeLetter(pct: number | null): string {
  if (pct == null) return '—'
  if (pct >= 100) return 'A+'
  if (pct >= 95) return 'A'
  if (pct >= 89) return 'B+'
  if (pct >= 80) return 'B'
  if (pct >= 70) return 'C'
  if (pct >= 60) return 'F+'
  return 'F'
}
