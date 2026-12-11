const SUPABASE_URL = "https://" + "hzerfhumetumqlacgwsg.supabase.co";
const SUPABASE_KEY = "sb_publishable_Hg3hOAmYXazly9QOHEO4Dg_F2p4gHgo";
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const COORD_CODES = {
  "ALL-2026": "All Subjects",
  "MATH-2026": "Math",
  "SCI-2026": "Science",
  "ARABIC-2026": "Arabic",
  "ENG-2026": "English",
  "LIFE-2026": "Life Success Skills"
};

let state = {
  user: null,
  profile: null,
  questions: [...INITIAL_QUESTIONS],
  attempts: [],
  messages: [],
  view: "auth",
  activeTab: "subjects",
  selectedSubject: null,
  selectedPart: null,
  isHardMock: false,
  smartPractice: false,
  qQueue: [],
  qIndex: 0,
  selectedOption: null,
  checked: false,
  showDesmos: false,
  qStartTime: Date.now(),
  pasteCount: 0,
  demoMode: window.location.hash.includes("demo")
};

async function initApp() {
  const { data: { session } } = await sb.auth.getSession();
  if (session?.user) {
    state.user = session.user;
    await loadUserData();
  }
  render();
}

async function loadUserData() {
  const { data: prof } = await sb.from("profiles").select("*").eq("id", state.user.id).single();
  state.profile = prof || { full_name: state.user.email.split("@")[0], role: "student", assigned_subject: "All Subjects" };
  state.view = state.profile.role === "coordinator" ? "coordinator" : "student";

  const { data: dbQs } = await sb.from("questions").select("*");
  if (dbQs && dbQs.length > 0) state.questions = dbQs;

  const { data: atts } = await sb.from("student_attempts").select("*, profiles(full_name, username)").order("created_at", { ascending: true });
  if (atts) state.attempts = atts;

  const { data: msgs } = await sb.from("group_messages").select("*").order("created_at", { ascending: true }).limit(50);
  if (msgs) state.messages = msgs;
}

function getStudentStats(studentId) {
  const myAtts = state.attempts.filter(a => a.student_id === studentId && !a.submitted_text);
  const total = myAtts.length;
  const correct = myAtts.filter(a => a.is_correct).length;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;

  const bySubject = {};
  const byPart = {};
  Object.keys(SUBJECTS_CONFIG).forEach(sub => {
    const sAtts = myAtts.filter(a => a.subject === sub);
    const sCorr = sAtts.filter(a => a.is_correct).length;
    bySubject[sub] = {
      completed: sAtts.length,
      accuracy: sAtts.length ? Math.round((sCorr / sAtts.length) * 100) : 0
    };
    SUBJECTS_CONFIG[sub].parts.forEach(p => {
      const pAtts = sAtts.filter(a => a.part === p);
      const pCorr = pAtts.filter(a => a.is_correct).length;
      byPart[sub + "::" + p] = {
        subject: sub,
        part: p,
        completed: pAtts.length,
        accuracy: pAtts.length ? Math.round((pCorr / pAtts.length) * 100) : null
      };
    });
  });

  const weakParts = Object.values(byPart).filter(p => p.completed > 0 && p.accuracy < 65);
  return { total, correct, accuracy, bySubject, byPart, weakParts };
}

function getLeaderboard() {
  const map = {};
  state.attempts.forEach(a => {
    if (!a.student_id) return;
    if (!map[a.student_id]) {
      map[a.student_id] = { id: a.student_id, name: a.profiles?.full_name || "Student", total: 0, correct: 0 };
    }
    if (!a.submitted_text) {
      map[a.student_id].total++;
      if (a.is_correct) map[a.student_id].correct++;
    }
  });
  return Object.values(map)
    .map(s => ({ ...s, pct: s.total ? Math.round((s.correct / s.total) * 100) : 0, score: (s.correct * 10) + s.total }))
    .sort((a, b) => b.score - a.score);
}

function calculateAIScore(text, pasteCount) {
  let score = pasteCount * 25;
  const markers = ["delve into", "in conclusion", "moreover", "furthermore", "testament to", "pivotal role", "علاوة على ذلك", "في الختام", "مما لا شك فيه", "يلعب دوراً محورياً", "في عالم اليوم"];
  const lower = text.toLowerCase();
  markers.forEach(m => { if (lower.includes(m)) score += 12; });
  const sentences = text.split(/[.!؟\n]+/).filter(s => s.trim().length > 10);
  if (sentences.length >= 4) {
    const avgLen = sentences.reduce((acc, s) => acc + s.length, 0) / sentences.length;
    if (avgLen > 95) score += 15;
  }
  return Math.min(99, score);
}

async function handleAuth(e, isSignUp) {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-pass").value;
  const msgEl = document.getElementById("auth-msg");
  msgEl.textContent = "Processing...";

  if (isSignUp) {
    const fullName = document.getElementById("auth-name").value.trim();
    const role = document.getElementById("auth-role").value;
    const code = document.getElementById("auth-code")?.value.trim() || "";
    let assignedSubject = "All Subjects";

    if (role === "coordinator") {
      if (!COORD_CODES[code]) {
        msgEl.textContent = "Invalid Coordinator Access Code.";
        return;
      }
      assignedSubject = COORD_CODES[code];
    }

    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) { msgEl.textContent = error.message; return; }
    if (data.user) {
      await sb.from("profiles").insert({
        id: data.user.id,
        username: email.split("@")[0] + "_" + Math.floor(Math.random() * 999),
        full_name: fullName || email.split("@")[0],
        role,
        assigned_subject: assignedSubject
      });
      state.user = data.user;
      await loadUserData();
      render();
    }
  } else {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { msgEl.textContent = error.message; return; }
    state.user = data.user;
    await loadUserData();
    render();
  }
}

async function logout() {
  await sb.auth.signOut();
  state.user = null;
  state.profile = null;
  state.view = "auth";
  render();
}
function startPractice(subject, part = null, isHardMock = false, smartPractice = false) {
  let pool = state.questions.filter(q => q.subject === subject && Boolean(q.is_hard_mock) === isHardMock);
  if (part) pool = pool.filter(q => q.part === part);

  if (smartPractice) {
    const stats = getStudentStats(state.user.id);
    const weakPartNames = stats.weakParts.filter(w => w.subject === subject).map(w => w.part);
    const weakQs = pool.filter(q => weakPartNames.includes(q.part));
    const otherQs = pool.filter(q => !weakPartNames.includes(q.part));
    pool = [...weakQs, ...weakQs, ...otherQs];
  }

  if (pool.length === 0) {
    alert("No questions loaded in this section yet. Ask the coordinator to add questions via Question Manager.");
    return;
  }

  state.selectedSubject = subject;
  state.selectedPart = part;
  state.isHardMock = isHardMock;
  state.smartPractice = smartPractice;
  state.qQueue = pool.sort(() => Math.random() - 0.5);
  state.qIndex = 0;
  state.selectedOption = null;
  state.checked = false;
  state.qStartTime = Date.now();
  state.pasteCount = 0;
  render();
}

async function checkAnswer() {
  if (state.selectedOption === null || state.checked) return;
  const q = state.qQueue[state.qIndex];
  const isCorrect = state.selectedOption === q.correct_index;
  const timeSpent = Math.max(1, Math.round((Date.now() - state.qStartTime) / 1000));
  state.checked = true;

  await sb.from("student_attempts").insert({
    student_id: state.user.id,
    subject: q.subject,
    part: q.part,
    question_id: q.id,
    is_correct: isCorrect,
    time_spent_seconds: timeSpent,
    is_hard_mock: state.isHardMock
  });
  await loadUserData();
  render();
}

async function submitWriting(subject, part) {
  const text = document.getElementById("essay-box").value.trim();
  if (text.length < 30) {
    alert("Please write a complete academic response (at least 30 characters).");
    return;
  }
  const aiScore = calculateAIScore(text, state.pasteCount);
  await sb.from("student_attempts").insert({
    student_id: state.user.id,
    subject,
    part,
    is_correct: aiScore <= 10,
    ai_score_percent: aiScore,
    submitted_text: text
  });
  await loadUserData();
  if (aiScore > 10) {
    alert("UNRELIABLE ANSWER DETECTED: AI/Paste probability is " + aiScore + "% (exceeds 10% limit). Your coordinator has been notified.");
  } else {
    alert("Essay submitted successfully! Your subject coordinator will grade it using the 20-mark rubric.");
  }
  state.selectedSubject = null;
  render();
}

async function saveCoordinatorGrade(attemptId) {
  let total = 0;
  for (let i = 0; i < 5; i++) {
    total += parseInt(document.getElementById("rubric-" + attemptId + "-" + i).value || "0", 10);
  }
  const feedback = document.getElementById("feedback-" + attemptId).value.trim();
  await sb.from("student_attempts").update({
    writing_score: total,
    coordinator_feedback: feedback
  }).eq("id", attemptId);
  await loadUserData();
  alert("Saved grade: " + total + " / 20");
  render();
}

async function sendChatMessage(e) {
  e.preventDefault();
  const input = document.getElementById("chat-input");
  const txt = input.value.trim();
  if (!txt) return;
  input.value = "";
  await sb.from("group_messages").insert({
    sender_name: state.profile.full_name,
    sender_role: state.profile.role,
    message_text: txt
  });
  await loadUserData();
  render();
}

async function addBulkQuestions() {
  const raw = document.getElementById("bulk-json").value.trim();
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Must be a JSON array");
    const clean = parsed.map(q => ({
      subject: q.subject,
      part: q.part,
      is_hard_mock: Boolean(q.is_hard_mock),
      question_text: q.question_text,
      options: q.options,
      correct_index: Number(q.correct_index),
      explanation: q.explanation || ""
    }));
    const { error } = await sb.from("questions").insert(clean);
    if (error) throw error;
    await loadUserData();
    alert("Successfully added " + clean.length + " questions to the live database!");
    document.getElementById("bulk-json").value = "";
    render();
  } catch (err) {
    alert("JSON Error: " + err.message);
  }
}

function exportCSV() {
  const rows = [["Student Name", "Total Questions", "Overall Accuracy %", "Weak Points (<65%)"]];
  const students = {};
  state.attempts.forEach(a => {
    if (a.student_id && a.profiles) students[a.student_id] = a.profiles.full_name;
  });
  Object.entries(students).forEach(([id, name]) => {
    const st = getStudentStats(id);
    const weaks = st.weakParts.map(w => w.subject + " (" + w.part + ": " + w.accuracy + "%)").join(" | ") || "None";
    rows.push([name, st.total, st.accuracy + "%", weaks]);
  });
  const csv = rows.map(r => r.map(c => '"' + c + '"').join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "G12_Student_Diagnostics.csv";
  a.click();
}

function renderAuth() {
  return `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="bg-white max-w-md w-full rounded-3xl card-shadow p-8 border border-slate-100">
        <div class="mb-6">
          <div class="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-lg mb-4">G12</div>
          <h1 class="text-2xl font-extrabold text-slate-900">G12++ Exam Mastery</h1>
          <p class="text-sm text-slate-500 mt-1">Official Preparation & Adaptive Diagnostics</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-6 leading-relaxed">
          <strong>Privacy Notice:</strong> Subject Coordinators can view your full name, accuracy percentages, writing submissions, and weak areas to guide your exam preparation.
        </div>

        <div class="flex gap-2 mb-5 bg-slate-100 p-1 rounded-xl">
          <button type="button" id="tab-signin" onclick="toggleAuthMode(false)" class="flex-1 py-2 text-xs font-bold rounded-lg bg-white text-slate-900 shadow-sm">Sign In</button>
          <button type="button" id="tab-signup" onclick="toggleAuthMode(true)" class="flex-1 py-2 text-xs font-bold rounded-lg text-slate-500">Create Account</button>
        </div>

        <form id="auth-form" onsubmit="handleAuth(event, false)" class="space-y-4">
          <div id="signup-fields" class="hidden space-y-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input id="auth-name" type="text" placeholder="e.g. Tariq Al-Mansoor" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Account Role</label>
              <select id="auth-role" onchange="document.getElementById('coord-code-box').classList.toggle('hidden', this.value !== 'coordinator')" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                <option value="student">Student</option>
                <option value="coordinator">Subject / General Coordinator</option>
              </select>
            </div>
            <div id="coord-code-box" class="hidden">
              <label class="block text-xs font-semibold text-slate-700 mb-1">Coordinator Access Code</label>
              <input id="auth-code" type="text" placeholder="e.g. ALL-2026 or MATH-2026" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
            <input id="auth-email" type="email" required placeholder="student@school.edu" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input id="auth-pass" type="password" required placeholder="Min 6 characters" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>

          <p id="auth-msg" class="text-xs text-rose-600 font-medium"></p>
          <button type="submit" class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition">Continue to Portal</button>
        </form>
      </div>
    </div>
  `;
}

function toggleAuthMode(isSignUp) {
  document.getElementById("signup-fields").classList.toggle("hidden", !isSignUp);
  document.getElementById("auth-form").setAttribute("onsubmit", "handleAuth(event, " + isSignUp + ")");
  document.getElementById("tab-signin").className = isSignUp ? "flex-1 py-2 text-xs font-bold rounded-lg text-slate-500" : "flex-1 py-2 text-xs font-bold rounded-lg bg-white text-slate-900 shadow-sm";
  document.getElementById("tab-signup").className = isSignUp ? "flex-1 py-2 text-xs font-bold rounded-lg bg-white text-slate-900 shadow-sm" : "flex-1 py-2 text-xs font-bold rounded-lg text-slate-500";
}
function renderPodium() {
  const leaders = getLeaderboard();
  const top3 = [leaders[1], leaders[0], leaders[2]];
  const heights = ["h-20 bg-slate-200", "h-28 bg-amber-300", "h-16 bg-orange-200"];
  const ranks = ["2nd", "1st", "3rd"];

  return [
    '<div class="bg-white rounded-3xl card-shadow p-6 border border-slate-100">',
    '<h3 class="text-sm font-extrabold text-slate-900 mb-1">Top Performing Students</h3>',
    '<p class="text-xs text-slate-500 mb-5">Ranked by accuracy percentage & volume</p>',
    '<div class="flex items-end justify-center gap-3 h-40 pt-4 border-b border-slate-100 pb-4">',
    top3.map((st, idx) => [
      '<div class="flex-1 flex flex-col items-center">',
      '<span class="text-xs font-bold text-slate-800 truncate max-w-[85px] mb-1">' + (st ? st.name : "—") + '</span>',
      '<span class="text-[11px] font-semibold text-indigo-600 mb-2">' + (st ? st.pct + "%" : "0%") + '</span>',
      '<div class="w-full ' + heights[idx] + ' rounded-t-2xl flex items-center justify-center font-extrabold text-slate-800 text-sm">' + ranks[idx] + '</div>',
      '</div>'
    ].join("")).join(""),
    '</div><div class="mt-4 space-y-2.5">',
    leaders.slice(3, 7).map((st, i) => [
      '<div class="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-slate-50">',
      '<span class="font-semibold text-slate-700">#' + (i + 4) + ' ' + st.name + '</span>',
      '<span class="font-bold text-indigo-600">' + st.pct + '% (' + st.total + ' Qs)</span></div>'
    ].join("")).join(""),
    '</div></div>'
  ].join("");
}

function renderChatBox() {
  return [
    '<div class="bg-white rounded-3xl card-shadow p-6 border border-slate-100 flex flex-col h-[520px]">',
    '<div class="flex items-center justify-between pb-4 border-b border-slate-100">',
    '<div><h3 class="text-base font-extrabold text-slate-900">Student Study Group Chat</h3>',
    '<p class="text-xs text-slate-500">Discuss difficult exam questions with classmates</p></div>',
    '<button onclick="loadUserData().then(render)" class="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold">Refresh</button></div>',
    '<div class="flex-1 overflow-y-auto py-4 space-y-3">',
    state.messages.length === 0 ? '<p class="text-xs text-slate-400 text-center py-10">No messages yet.</p>' : "",
    state.messages.map(m => [
      '<div class="p-3 rounded-2xl ' + (m.sender_role === 'coordinator' ? 'bg-indigo-50 border border-indigo-100' : 'bg-slate-50') + '">',
      '<div class="flex items-center justify-between mb-1"><span class="text-xs font-bold text-slate-900">' + m.sender_name + '</span>',
      '<span class="text-[10px] text-slate-400">' + new Date(m.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + '</span></div>',
      '<p class="text-xs text-slate-700">' + m.message_text + '</p></div>'
    ].join("")).join(""),
    '</div><form onsubmit="sendChatMessage(event)" class="pt-3 border-t border-slate-100 flex gap-2">',
    '<input id="chat-input" type="text" placeholder="Type your message..." class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />',
    '<button type="submit" class="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">Send</button></form></div>'
  ].join("");
}

function renderActivePractice() {
  const subCfg = SUBJECTS_CONFIG[state.selectedSubject];
  const isWriting = state.selectedPart && subCfg.writingPart === state.selectedPart;

  if (isWriting) {
    const rubric = WRITING_RUBRICS[state.selectedSubject];
    return [
      '<div class="max-w-4xl mx-auto">',
      '<div class="flex items-center justify-between mb-6">',
      '<button onclick="state.selectedSubject=null; render()" class="px-4 py-2 rounded-xl bg-white text-sm font-semibold card-shadow">← Back</button>',
      '<span class="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-100 text-amber-800">20-Mark Rubric • Max 10% AI Limit</span></div>',
      '<div class="bg-white rounded-3xl card-shadow p-8 border border-slate-100 mb-6">',
      '<h2 class="text-xl font-extrabold mb-2 ' + (subCfg.rtl ? 'rtl-text' : '') + '">' + state.selectedPart + '</h2>',
      '<textarea id="essay-box" onpaste="state.pasteCount++" rows="8" class="w-full p-4 rounded-2xl border border-slate-200 text-sm ' + (subCfg.rtl ? 'rtl-text' : '') + '"></textarea>',
      '<div class="flex justify-end mt-4"><button onclick="submitWriting(\'' + state.selectedSubject + '\', \'' + state.selectedPart + '\')" class="px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">Submit Essay</button></div></div>',
      '<div class="bg-white rounded-3xl card-shadow p-6 border border-slate-100 space-y-3">',
      rubric.map(r => '<div class="p-3 rounded-2xl bg-slate-50 ' + (subCfg.rtl ? 'rtl-text' : '') + '"><div class="font-bold text-xs">' + r.name + ' (0–4)</div><div class="text-xs text-slate-600">' + r.desc + '</div></div>').join(""),
      '</div></div>'
    ].join("");
  }

  const q = state.qQueue[state.qIndex];
  return [
    '<div class="max-w-6xl mx-auto"><div class="flex items-center justify-between mb-6">',
    '<button onclick="state.selectedSubject=null; render()" class="px-4 py-2 rounded-xl bg-white text-sm font-semibold card-shadow">← Exit</button>',
    '<div class="flex items-center gap-3">',
    subCfg.hasDesmos ? '<button onclick="state.showDesmos=!state.showDesmos; render()" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">' + (state.showDesmos ? 'Hide Desmos' : 'Open Desmos Calculator') + '</button>' : '',
    '<span class="px-4 py-2 rounded-xl bg-white text-xs font-bold card-shadow">Q ' + (state.qIndex + 1) + ' / ' + state.qQueue.length + '</span></div></div>',
    '<div class="grid ' + (state.showDesmos && subCfg.hasDesmos ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1') + ' gap-6">',
    '<div class="bg-white rounded-3xl card-shadow p-8 border border-slate-100">',
    '<div class="text-xs font-bold text-indigo-600 mb-3">' + q.part + '</div>',
    '<p class="text-base font-semibold mb-6 ' + (subCfg.rtl ? 'rtl-text' : '') + '">' + q.question_text + '</p>',
    '<div class="space-y-3 mb-6">',
    q.options.map((opt, idx) => {
      let cls = "border-slate-200 bg-white";
      if (state.selectedOption === idx && !state.checked) cls = "border-indigo-600 bg-indigo-50";
      if (state.checked) {
        if (idx === q.correct_index) cls = "border-emerald-600 bg-emerald-50 font-semibold";
        else if (state.selectedOption === idx) cls = "border-rose-600 bg-rose-50";
      }
      return '<button onclick="if(!state.checked){state.selectedOption=' + idx + ';render();}" class="w-full text-left ' + (subCfg.rtl ? 'text-right' : '') + ' p-4 rounded-2xl border text-sm ' + cls + '"><b>' + String.fromCharCode(65 + idx) + '.</b> ' + opt + '</button>';
    }).join(""),
    '</div>',
    state.checked ? '<div class="p-4 rounded-2xl bg-slate-50 border text-xs mb-6 ' + (subCfg.rtl ? 'rtl-text' : '') + '"><b>Breakdown:</b> ' + q.explanation + '</div>' : '',
    '<div class="flex justify-end">',
    !state.checked
      ? '<button onclick="checkAnswer()" ' + (state.selectedOption === null ? 'disabled' : '') + ' class="px-8 py-3 rounded-full bg-slate-900 disabled:opacity-40 text-white text-sm font-bold">Check Answer</button>'
      : (state.qIndex + 1 < state.qQueue.length
          ? '<button onclick="state.qIndex++;state.selectedOption=null;state.checked=false;state.qStartTime=Date.now();render()" class="px-8 py-3 rounded-full bg-indigo-600 text-white text-sm font-bold">Next Question →</button>'
          : '<button onclick="state.selectedSubject=null;render()" class="px-8 py-3 rounded-full bg-emerald-600 text-white text-sm font-bold">Complete Session</button>'),
    '</div></div>',
    state.showDesmos && subCfg.hasDesmos ? '<div class="bg-white rounded-3xl card-shadow overflow-hidden border h-[560px]"><iframe src="https://desmos.com" class="w-full h-full border-0"></iframe></div>' : '',
    '</div></div>'
  ].join("");
}
function renderStudentDashboard() {
  if (state.selectedSubject) return renderActivePractice();
  const stats = getStudentStats(state.user.id);
  const unlockTarget = state.demoMode ? 2 : 150;
  const myEssays = state.attempts.filter(a => a.student_id === state.user.id && a.submitted_text);

  return [
    '<div class="max-w-7xl mx-auto px-4 py-8">',
    '<header class="flex flex-wrap items-center justify-between gap-4 mb-8">',
    '<div><h1 class="text-2xl font-extrabold text-slate-900">G12++ Exam Mastery</h1>',
    '<p class="text-xs text-slate-500 mt-0.5">Welcome, <b>' + state.profile.full_name + '</b> • Target: 85%+ (Outstanding)</p></div>',
    '<div class="flex items-center gap-2">',
    '<button onclick="state.activeTab=\'subjects\';render()" class="px-4 py-2 rounded-xl text-xs font-bold ' + (state.activeTab==='subjects'?'bg-slate-900 text-white':'bg-white text-slate-600') + '">Subjects</button>',
    '<button onclick="state.activeTab=\'analytics\';render()" class="px-4 py-2 rounded-xl text-xs font-bold ' + (state.activeTab==='analytics'?'bg-slate-900 text-white':'bg-white text-slate-600') + '">Diagnostics & Grades</button>',
    '<button onclick="state.activeTab=\'chat\';render()" class="px-4 py-2 rounded-xl text-xs font-bold ' + (state.activeTab==='chat'?'bg-slate-900 text-white':'bg-white text-slate-600') + '">Class Chat</button>',
    '<button onclick="logout()" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">Sign Out</button></div></header>',
    '<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">',
    '<div class="bg-white rounded-3xl card-shadow p-5 border"><span class="text-xs font-semibold text-slate-500">Overall Accuracy</span><div class="text-3xl font-extrabold mt-1">' + stats.accuracy + '%</div></div>',
    '<div class="bg-white rounded-3xl card-shadow p-5 border"><span class="text-xs font-semibold text-slate-500">Completed Questions</span><div class="text-3xl font-extrabold mt-1">' + stats.total + ' / 750</div></div>',
    '<div class="bg-white rounded-3xl card-shadow p-5 border"><span class="text-xs font-semibold text-slate-500">Weak Areas (&lt;65%)</span><div class="text-3xl font-extrabold text-rose-600 mt-1">' + stats.weakParts.length + '</div></div></div>',
    '<div class="grid grid-cols-1 lg:grid-cols-3 gap-6"><div class="lg:col-span-2 space-y-6">',
    state.activeTab === 'chat' ? renderChatBox() : state.activeTab === 'analytics' ? [
      '<div class="bg-white rounded-3xl card-shadow p-6 border space-y-4"><h2 class="text-lg font-extrabold">Subject Accuracy & Writing Grades</h2>',
      Object.entries(SUBJECTS_CONFIG).map(([k, cfg]) => {
        const s = stats.bySubject[k];
        return '<div><div class="flex justify-between text-xs font-bold mb-1"><span>' + cfg.title + '</span><span>' + s.accuracy + '% (' + s.completed + ' Qs)</span></div><div class="w-full h-3 rounded-full bg-slate-100"><div class="h-full rounded-full bg-indigo-600" style="width:' + s.accuracy + '%"></div></div></div>';
      }).join(""),
      '<div class="pt-4 border-t"><h3 class="text-sm font-bold mb-2">Writing Grades (/20)</h3>',
      myEssays.length === 0 ? '<p class="text-xs text-slate-500">No essays submitted.</p>' : myEssays.map(e => '<div class="p-3 rounded-xl bg-slate-50 border text-xs mb-2"><b>' + e.subject + ':</b> ' + (e.writing_score !== null ? e.writing_score + ' / 20' : 'Pending Review') + (e.coordinator_feedback ? ' — ' + e.coordinator_feedback : '') + '</div>').join(""),
      '</div></div>'
    ].join("") : Object.entries(SUBJECTS_CONFIG).map(([key, cfg]) => {
      const s = stats.bySubject[key];
      const unlocked = s.completed >= unlockTarget;
      return [
        '<div class="bg-white rounded-3xl card-shadow p-6 border">',
        '<div class="flex flex-wrap items-center justify-between gap-3 mb-4">',
        '<div><h2 class="text-lg font-extrabold">' + cfg.title + '</h2><p class="text-xs text-slate-500">Completed: <b>' + s.completed + '/' + unlockTarget + '</b> • Accuracy: <b>' + s.accuracy + '%</b></p></div>',
        '<div class="flex gap-2"><button onclick="startPractice(\'' + key + '\',null,false,true)" class="px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold">Smart Weakness Practice</button>',
        '<button onclick="' + (unlocked ? 'startPractice(\'' + key + '\',null,true,false)' : '') + '" ' + (!unlocked ? 'disabled' : '') + ' class="px-3 py-2 rounded-xl text-xs font-bold ' + (unlocked ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400') + '">' + (unlocked ? 'Start Hard Mock' : 'Locked (' + s.completed + '/' + unlockTarget + ')') + '</button></div></div>',
        cfg.hasListeningPortal ? '<div class="mb-4 p-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between"><span class="text-xs font-semibold text-sky-900">C1 Audio Listening Hub</span><a href="https://practice-english.com" target="_blank" class="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold">Open Audio Portal ↗</a></div>' : '',
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">',
        cfg.parts.map(p => {
          const pStat = stats.byPart[key + "::" + p];
          const isWeak = pStat.completed > 0 && pStat.accuracy < 65;
          return '<div onclick="startPractice(\'' + key + '\',\'' + p + '\',false,false)" class="cursor-pointer p-4 rounded-2xl border ' + (isWeak ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 hover:border-indigo-400') + ' flex items-center justify-between"><div><div class="text-xs font-bold ' + (cfg.rtl ? 'rtl-text' : '') + '">' + p + '</div><span class="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ' + (isWeak ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600') + '">' + (pStat.completed === 0 ? 'Not Started' : isWeak ? 'Weak (' + pStat.accuracy + '%)' : 'Accuracy: ' + pStat.accuracy + '%') + '</span></div><span class="text-xs font-bold text-slate-400">Start →</span></div>';
        }).join(""),
        '</div></div>'
      ].join("");
    }).join(""),
    '</div><div>' + renderPodium() + '</div></div></div>'
  ].join("");
}
function renderCoordinatorDashboard() {
  const scope = state.profile.assigned_subject || "All Subjects";
  const filtered = scope === "All Subjects" ? state.attempts : state.attempts.filter(a => a.subject === scope);
  const students = {};
  filtered.forEach(a => { if (a.student_id) students[a.student_id] = a.profiles?.full_name || "Student"; });
  const essays = filtered.filter(a => a.submitted_text);
  const aiAlerts = essays.filter(e => e.ai_score_percent > 10);

  return [
    '<div class="max-w-7xl mx-auto px-4 py-8">',
    '<header class="flex flex-wrap items-center justify-between gap-4 mb-8">',
    '<div><h1 class="text-2xl font-extrabold">Coordinator Diagnostics Portal</h1><p class="text-xs text-slate-500">Scope: <b>' + scope + '</b></p></div>',
    '<div class="flex flex-wrap gap-2">',
    '<button onclick="state.activeTab=\'subjects\';render()" class="px-4 py-2 rounded-xl text-xs font-bold ' + (state.activeTab==='subjects'?'bg-slate-900 text-white':'bg-white text-slate-600') + '">Diagnostics</button>',
    '<button onclick="state.activeTab=\'writing\';render()" class="px-4 py-2 rounded-xl text-xs font-bold ' + (state.activeTab==='writing'?'bg-slate-900 text-white':'bg-white text-slate-600') + '">Writing & AI (' + essays.length + ')</button>',
    '<button onclick="state.activeTab=\'add_q\';render()" class="px-4 py-2 rounded-xl text-xs font-bold ' + (state.activeTab==='add_q'?'bg-slate-900 text-white':'bg-white text-slate-600') + '">+ Add Questions</button>',
    '<button onclick="exportCSV()" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Export CSV</button>',
    '<button onclick="logout()" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">Sign Out</button></div></header>',
    aiAlerts.length > 0 ? '<div class="bg-rose-50 border border-rose-200 rounded-3xl p-4 mb-6 text-xs text-rose-800"><b>AI Alerts (&gt;10%):</b> ' + aiAlerts.map(a => (a.profiles?.full_name || 'Student') + ' (' + a.subject + ': ' + a.ai_score_percent + '%)').join(', ') + '</div>' : '',
    state.activeTab === 'add_q' ? '<div class="bg-white rounded-3xl card-shadow p-6 border max-w-3xl"><h2 class="text-base font-bold mb-2">Bulk Question Manager (JSON)</h2><textarea id="bulk-json" rows="8" class="w-full p-3 rounded-xl border font-mono text-xs mb-3"></textarea><button onclick="addBulkQuestions()" class="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Publish to Database</button></div>'
    : state.activeTab === 'writing' ? essays.map(e => {
      const rubric = WRITING_RUBRICS[e.subject] || WRITING_RUBRICS.English;
      return '<div class="bg-white rounded-3xl card-shadow p-6 border mb-4"><div class="flex justify-between text-xs font-bold mb-2"><span>' + (e.profiles?.full_name || 'Student') + ' (' + e.subject + ')</span><span class="' + (e.ai_score_percent > 10 ? 'text-rose-600' : 'text-emerald-600') + '">AI: ' + e.ai_score_percent + '%</span></div><p class="p-3 rounded-xl bg-slate-50 text-xs mb-3 whitespace-pre-wrap">' + e.submitted_text + '</p><div class="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">' + rubric.map((r, i) => '<div><label class="block text-[10px] font-bold mb-1">' + r.name + '</label><select id="rubric-' + e.id + '-' + i + '" class="w-full p-1 rounded border text-xs"><option value="4">4</option><option value="3">3</option><option value="2">2</option><option value="1">1</option><option value="0">0</option></select></div>').join("") + '</div><div class="flex gap-2"><input id="feedback-' + e.id + '" value="' + (e.coordinator_feedback || '') + '" placeholder="Feedback..." class="flex-1 px-3 py-2 rounded-xl border text-xs" /><button onclick="saveCoordinatorGrade(' + e.id + ')" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Save (/20)</button></div></div>';
    }).join("")
    : '<div class="bg-white rounded-3xl card-shadow overflow-hidden border"><div class="p-4 bg-slate-50 font-bold text-xs grid grid-cols-4"><span>Student</span><span>Completed</span><span>Accuracy</span><span>Weak Areas (&lt;65%)</span></div>' + Object.entries(students).map(([id, name]) => {
      const st = getStudentStats(id);
      const weaks = scope === "All Subjects" ? st.weakParts : st.weakParts.filter(w => w.subject === scope);
      return '<div class="p-4 border-t text-xs grid grid-cols-4 items-center"><span class="font-bold">' + name + '</span><span>' + st.total + ' Qs</span><span class="font-bold text-indigo-600">' + st.accuracy + '%</span><span>' + (weaks.length ? weaks.map(w => w.part + ' (' + w.accuracy + '%)').join(', ') : 'None') + '</span></div>';
    }).join("") + '</div></div>'
  ].join("");
}

function render() {
  const root = document.getElementById("app");
  if (!state.user) root.innerHTML = renderAuth();
  else if (state.view === "coordinator") root.innerHTML = renderCoordinatorDashboard();
  else root.innerHTML = renderStudentDashboard();
}

initApp();
