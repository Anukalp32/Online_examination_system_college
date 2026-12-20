/* ============================================================
   Online Examination System — Vanilla JavaScript
   ============================================================ */

/* ---------- 1. STORAGE LAYER ---------- */
var KEY = 'oes_';

var db = {
  get: function (key, defaultValue) {
    try {
      var raw = localStorage.getItem(KEY + key);
      if (raw === null || raw === undefined) return defaultValue;
      var parsed = JSON.parse(raw);
      if (parsed === null || parsed === undefined) return defaultValue;
      return parsed;
    } catch (err) {
      return defaultValue;
    }
  },
  set: function (key, value) {
    localStorage.setItem(KEY + key, JSON.stringify(value));
  }
};

/* ---------- 2. HELPERS ---------- */
function nextId(prefix, arr) {
  var n = 1;
  while (true) {
    var candidate = prefix + n;
    var exists = false;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].id === candidate) { exists = true; break; }
    }
    if (!exists) return candidate;
    n = n + 1;
  }
}

function readImageFile(file, maxSize, quality) {
  if (!maxSize) maxSize = 1000;
  if (!quality) quality = 0.82;
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale);
        var h = Math.round(img.height * scale);
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function normalizeOptions(q) {
  if (!q.options || q.type === 'numerical') return [];
  var out = [];
  for (var i = 0; i < q.options.length; i++) {
    var o = q.options[i];
    if (typeof o === 'string') out.push({ text: o, image: null });
    else out.push(o);
  }
  return out;
}

function esc(s) {
  var str = (s === null || s === undefined) ? '' : String(s);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cap(s) {
  if (!s) return '';
  return s[0].toUpperCase() + s.slice(1);
}

function studentName(id) {
  var arr = db.get('students', []);
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i].name;
  return '—';
}

function teacherName(id) {
  var arr = db.get('teachers', []);
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i].name;
  return '—';
}

function examTitle(id) {
  var arr = db.get('exams', []);
  for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i].title;
  return '—';
}

/* ---------- 3. SEED ---------- */
function seed() {
  if (db.get('seeded', false)) return;

  db.set('students', [
    { id: 'S1', name: 'Aarav Sharma', email: 'aarav@student.com', password: '123456', course: 'BCA', year: '2nd Year' },
    { id: 'S2', name: 'Diya Patel',   email: 'diya@student.com',  password: '123456', course: 'BCA', year: '2nd Year' },
    { id: 'S3', name: 'Rohan Verma',  email: 'rohan@student.com', password: '123456', course: 'BSc', year: '1st Year' }
  ]);

  db.set('teachers', [
    { id: 'T1', name: 'Rajesh Kumar', email: 'rajesh@teacher.com', password: 'teach123', subject: 'Mathematics' },
    { id: 'T2', name: 'Priya Nair',   email: 'priya@teacher.com',  password: 'teach123', subject: 'Computer Science' }
  ]);

  db.set('exams', [
    { id: 'E1', title: 'Mathematics – Unit Test 1', subject: 'Mathematics', teacherId: 'T1',
      duration: 15, date: '2025-01-15', status: 'Active' },
    { id: 'E2', title: 'Programming Fundamentals', subject: 'Computer Science', teacherId: 'T2',
      duration: 15, date: '2025-01-20', status: 'Active' }
  ]);

  db.set('questions', [
    { id: 'Q1',  examId: 'E1', type: 'mcq', text: 'What is 12 × 8 ?', options: ['96','86','108','92'], answer: 0, marks: 2 },
    { id: 'Q2',  examId: 'E1', type: 'mcq', text: 'Value of π (pi) up to 2 decimal places is:', options: ['3.41','3.14','3.12','3.16'], answer: 1, marks: 2 },
    { id: 'Q3',  examId: 'E1', type: 'mcq', text: 'Solve: 2x + 6 = 14. Then x = ?', options: ['3','5','4','6'], answer: 2, marks: 2 },
    { id: 'Q4',  examId: 'E1', type: 'mcq', text: 'Square root of 144 is:', options: ['11','13','12','14'], answer: 2, marks: 2 },
    { id: 'Q5',  examId: 'E1', type: 'numerical', text: 'If 3x - 7 = 14, then x = ?', options: null, answer: 7, marks: 2 },
    { id: 'Q6',  examId: 'E2', type: 'mcq', text: 'Which keyword declares a constant in JavaScript?', options: ['var','let','const','static'], answer: 2, marks: 2 },
    { id: 'Q7',  examId: 'E2', type: 'mcq', text: 'HTML stands for:', options: ['HyperText Markup Language','HighText Machine Language','HyperTool Multi Language','Home Tool Markup Language'], answer: 0, marks: 2 },
    { id: 'Q8',  examId: 'E2', type: 'mcq', text: 'Which of these is a looping statement?', options: ['if','for','switch','break'], answer: 1, marks: 2 },
    { id: 'Q9',  examId: 'E2', type: 'mcq', text: 'Output of  2 + "2"  in JavaScript is:', options: ['4','"22"','22','NaN'], answer: 1, marks: 2 },
    { id: 'Q10', examId: 'E2', type: 'numerical', text: 'What is the result of 5 * 6 - 10 ?', options: null, answer: 20, marks: 2 }
  ]);

  db.set('results', [
    { id: 'R1', examId: 'E1', studentId: 'S1', score: 8, total: 10, date: '2025-01-16' },
    { id: 'R2', examId: 'E2', studentId: 'S2', score: 6, total: 10, date: '2025-01-21' }
  ]);

  db.set('seeded', true);
}
seed();

/* ---------- 4. STATE ---------- */
var session    = db.get('session', null);
var page       = 'home';
var examId     = null;
var adminTab   = 'overview';
var teacherTab = 'overview';
var studentTab = 'overview';
var dbTab      = 'students';
var timerId    = null;

/* ---------- 5. SMALL HTML BUILDERS ---------- */
function stat(label, value, icon) {
  return '<div class="stat"><span class="ico">' + icon + '</span>' +
         '<div class="k">' + label + '</div>' +
         '<div class="v">' + value + '</div></div>';
}

function feature(icon, title, desc) {
  return '<div class="card"><div style="font-size:1.55rem">' + icon + '</div>' +
         '<h3 style="margin:10px 0 6px">' + title + '</h3>' +
         '<p style="color:var(--muted);font-size:.88rem">' + desc + '</p></div>';
}

function emptyRow(cols) {
  return '<tr><td colspan="' + cols + '" class="empty">No records found.</td></tr>';
}

function pctBadge(p) {
  var cls = 'ok';
  if (p < 40) cls = 'bad';
  else if (p < 60) cls = 'warn';
  return '<span class="badge ' + cls + '">' + p + '%</span>';
}

function typeBadge(q) {
  if (q.type === 'numerical') return '<span class="badge warn">Numerical</span>';
  return '<span class="badge info">MCQ</span>';
}

function answerLabel(q) {
  if (q.type === 'numerical') return '<span class="badge ok">' + esc(String(q.answer)) + '</span>';
  var letter = String.fromCharCode(65 + Number(q.answer || 0));
  return '<span class="badge info">' + letter + '</span>';
}

/* ---------- 6. TOAST + MODAL ---------- */
function toast(msg) {
  var el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(function () { el.classList.remove('show'); }, 2600);
}

function modal(title, fieldsHTML, onSave) {
  var wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.innerHTML =
    '<div class="modal">' +
      '<div class="modal-head"><h3>' + title + '</h3>' +
        '<button class="x" type="button">×</button></div>' +
      '<form class="modal-body">' + fieldsHTML +
        '<div class="modal-foot">' +
          '<button type="button" class="btn ghost cancel">Cancel</button>' +
          '<button type="submit" class="btn">Save</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  document.body.appendChild(wrap);

  function close() { wrap.remove(); }
  wrap.querySelector('.x').onclick = close;
  wrap.querySelector('.cancel').onclick = close;
  wrap.onclick = function (e) { if (e.target === wrap) close(); };

  wrap.querySelector('form').onsubmit = function (e) {
    e.preventDefault();
    var form = e.target;
    var fd = new FormData(form);
    var data = {};
    fd.forEach(function (value, key) { data[key] = value; });
    var result = onSave(data);
    if (result !== false) close();
  };

  return wrap;
}

/* ---------- 7. NAVIGATION ---------- */
function navigate(p) {
  page = p;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearTimer() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}

function renderNav() {
  var el = document.getElementById('navlinks');
  var html = '';
  html += '<a href="#" data-nav="home"    class="' + (page === 'home'    ? 'active' : '') + '">Home</a>';
  html += '<a href="#" data-nav="about"   class="' + (page === 'about'   ? 'active' : '') + '">About Us</a>';
  html += '<a href="#" data-nav="contact" class="' + (page === 'contact' ? 'active' : '') + '">Contact</a>';

  if (!session) {
    html += '<a href="#" data-nav="login"    class="' + (page === 'login'    ? 'active' : '') + '">Login</a>';
    html += '<a href="#" data-nav="register" class="' + (page === 'register' ? 'active' : '') + '">Registration</a>';
  } else {
    var role = session.role;
    html += '<a href="#" data-nav="' + role + '" class="' + (page === role ? 'active' : '') + '">Dashboard</a>';
    html += '<a href="#" data-nav="database" class="' + (page === 'database' ? 'active' : '') + '">Database</a>';
    html += '<span class="userchip">' +
              '<span class="avatar">' + esc(session.name[0].toUpperCase()) + '</span>' +
              esc(session.name.split(' ')[0]) + ' · ' + cap(role) +
            '</span>';
    html += '<button data-nav="logout">Logout</button>';
  }

  el.innerHTML = html;
}

function render() {
  clearTimer();
  renderNav();

  var app = document.getElementById('app');
  var pages = {
    home: pageHome,
    login: pageLogin,
    register: pageRegister,
    about: pageAbout,
    contact: pageContact,
    admin: pageAdmin,
    teacher: pageTeacher,
    student: pageStudent,
    database: pageDatabase,
    exam: pageExam
  };

  var isDashboard = (page === 'admin' || page === 'teacher' || page === 'student');
  if (isDashboard && (!session || session.role !== page)) {
    app.innerHTML = pageLogin();
    return;
  }
  if ((page === 'database' || page === 'exam') && !session) {
    app.innerHTML = pageLogin();
    return;
  }

  var renderer = pages[page] || pageHome;
  app.innerHTML = renderer();

  if (page === 'exam') startExamTimer();
}

/* ---------- 8. PUBLIC PAGES ---------- */
function pageHome() {
  var s = db.get('students', []).length;
  var t = db.get('teachers', []).length;
  var e = db.get('exams', []).length;
  var q = db.get('questions', []).length;

  var heroBtns;
  if (session) {
    heroBtns = '<button class="btn light" data-nav="' + session.role + '">Open ' + cap(session.role) + ' Dashboard</button>';
  } else {
    heroBtns = '<button class="btn light" data-nav="login">Login</button>' +
               '<button class="btn outline" data-nav="register">Register</button>';
  }

  return '' +
    '<section class="hero">' +
      '<h1>Online Examination System</h1>' +
      '<p>Create exams with text or image questions, MCQs or numerical answers, let students ' +
      'attempt them online and get instant results — all from one secure platform.</p>' +
      '<div class="hero-btns">' + heroBtns +
        '<button class="btn outline" data-nav="about">Learn More</button>' +
      '</div>' +
    '</section>' +
    '<div class="grid g4" style="margin-top:22px">' +
      stat('Students', s, '🎓') +
      stat('Teachers', t, '👩‍🏫') +
      stat('Exams', e, '📝') +
      stat('Questions', q, '❓') +
    '</div>' +
    '<h2 class="sec-title">What you can do</h2>' +
    '<div class="grid g3">' +
      feature('🛡️', 'Admin Dashboard', 'Manage students, teachers, exams, question banks and results.') +
      feature('👩‍🏫', 'Teacher Dashboard', 'Create exams, add text or image questions and review performance.') +
      feature('🎓', 'Student Dashboard', 'Attempt live exams with a countdown timer and view results instantly.') +
      feature('🖼️', 'Image Questions', 'Upload a photo as the question, and photos as each of the options.') +
      feature('🔢', 'Numerical Answers', 'Mix MCQ questions with numerical-answer questions in the same exam.') +
      feature('📷', 'Bulk Import', 'Upload one photo of a question paper — OCR extracts all questions.') +
    '</div>';
}

function pageLogin() {
  return '' +
    '<div style="max-width:430px;margin:10px auto">' +
      '<div class="card">' +
        '<h2 style="font-size:1.3rem">Sign in</h2>' +
        '<p class="hint" style="margin-bottom:18px">Choose your role and enter your credentials.</p>' +
        '<form id="loginForm" class="form-grid">' +
          '<div><label>Login As</label>' +
            '<select name="role" required>' +
              '<option value="student">Student</option>' +
              '<option value="teacher">Teacher</option>' +
              '<option value="admin">Admin</option>' +
            '</select></div>' +
          '<div><label>Email</label><input type="email" name="email" required></div>' +
          '<div><label>Password</label><input type="password" name="password" required></div>' +
          '<button class="btn" type="submit">Login</button>' +
        '</form>' +
        '<p class="hint" style="margin-top:16px">No account? ' +
          '<a href="#" data-nav="register" style="color:var(--brand);font-weight:700">Register here</a>' +
        '</p>' +
      '</div>' +
      '<div class="card" style="margin-top:16px;background:#eef2ff;border-color:#c7d2fe">' +
        '<h3 style="font-size:.86rem;color:#3730a3">Demo credentials</h3>' +
        '<div class="hint" style="margin-top:8px;line-height:1.9;color:#4338ca">' +
          '<b>Admin</b> — admin@exam.com / admin123<br>' +
          '<b>Teacher</b> — rajesh@teacher.com / teach123<br>' +
          '<b>Student</b> — aarav@student.com / 123456' +
        '</div>' +
      '</div>' +
    '</div>';
}

function pageRegister() {
  return '' +
    '<div style="max-width:470px;margin:10px auto">' +
      '<div class="card">' +
        '<h2 style="font-size:1.3rem">Create an account</h2>' +
        '<p class="hint" style="margin-bottom:18px">Register as a student or a teacher.</p>' +
        '<form id="registerForm" class="form-grid">' +
          '<div><label>Register As</label>' +
            '<select name="role" id="regRole" required>' +
              '<option value="student">Student</option>' +
              '<option value="teacher">Teacher</option>' +
            '</select></div>' +
          '<div><label>Full Name</label><input name="fullname" required></div>' +
          '<div><label>Email</label><input type="email" name="email" required></div>' +
          '<div><label>Password</label><input type="password" name="password" minlength="4" required></div>' +
          '<div><label id="extraLabel">Course</label>' +
            '<input name="extra" id="extraInput" placeholder="e.g. BCA" required></div>' +
          '<button class="btn" type="submit">Create Account</button>' +
        '</form>' +
        '<p class="hint" style="margin-top:16px">Already registered? ' +
          '<a href="#" data-nav="login" style="color:var(--brand);font-weight:700">Login</a>' +
        '</p>' +
      '</div>' +
    '</div>';
}

function pageAbout() {
  return '' +
    '<div class="pagehead"><h1>About Us</h1><p>Who we are and what this platform does.</p></div>' +
    '<div class="card"><p>The <b>Online Examination System</b> is a web-based platform that ' +
      'digitalises the complete examination workflow — from building a question bank ' +
      '(with text, images, or numerical answers) to publishing exams and generating results instantly.</p>' +
      '<p style="margin-top:12px">It provides three dedicated roles: <b>Administrators</b> who manage ' +
      'the whole system, <b>Teachers</b> who create exams and questions, and <b>Students</b> who ' +
      'attempt exams and view their results.</p></div>' +
    '<h2 class="sec-title">Our Modules</h2>' +
    '<div class="grid g3">' +
      feature('🛡️', 'Admin Module', 'Full CRUD control over students, teachers, questions, exams and results.') +
      feature('👩‍🏫', 'Teacher Module', 'Create exams, build MCQ or numerical question banks and analyse class results.') +
      feature('🎓', 'Student Module', 'Browse available exams, attempt them against a live timer and see scores.') +
      feature('🖼️', 'Image Support', 'Every question and every option can be a photo instead of text.') +
      feature('🔢', 'Numerical Questions', 'Students type the numeric answer directly; compared with tolerance.') +
      feature('📷', 'Bulk Import via OCR', 'Upload one photo of a question paper and extract all questions at once.') +
    '</div>';
}

function pageContact() {
  return '' +
    '<div class="pagehead"><h1>Contact Us</h1><p>We would love to hear from you.</p></div>' +
    '<div class="grid g2">' +
      '<div class="card"><h3>Send a message</h3>' +
        '<form id="contactForm" class="form-grid" style="margin-top:14px">' +
          '<div><label>Your Name</label><input name="cname" required></div>' +
          '<div><label>Email</label><input type="email" name="cemail" required></div>' +
          '<div><label>Message</label><textarea name="cmsg" required></textarea></div>' +
          '<button class="btn" type="submit">Send Message</button>' +
        '</form>' +
      '</div>' +
      '<div class="card"><h3>Contact details</h3>' +
        '<div style="margin-top:14px;color:#374151;font-size:.9rem;line-height:2.1">' +
          '<div>📍 <b>Address:</b> 42 Knowledge Park, New Delhi, India</div>' +
          '<div>📞 <b>Phone:</b> +91 98765 43210</div>' +
          '<div>✉️ <b>Email:</b> support@examportal.com</div>' +
          '<div>🕘 <b>Hours:</b> Mon – Sat, 9:00 AM – 6:00 PM</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

/* ---------- 9. ADMIN DASHBOARD ---------- */
function pageAdmin() {
  var students  = db.get('students', []);
  var teachers  = db.get('teachers', []);
  var questions = db.get('questions', []);
  var exams     = db.get('exams', []);
  var results   = db.get('results', []);

  var tabs = [
    ['overview',  'Overview'],
    ['students',  'Students'],
    ['teachers',  'Teachers'],
    ['questions', 'Questions'],
    ['exams',     'Exams'],
    ['results',   'Results']
  ];

  var body = '';

  if (adminTab === 'overview') {
    body = '' +
      '<div class="grid g4">' +
        stat('Students',  students.length,  '🎓') +
        stat('Teachers',  teachers.length,  '👩‍🏫') +
        stat('Exams',     exams.length,     '📝') +
        stat('Questions', questions.length, '❓') +
        stat('Results',   results.length,   '📊') +
      '</div>' +
      '<div class="card" style="margin-top:18px"><h3>Quick Actions</h3>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
          '<button class="btn" data-act="addStudent">+ Add Student</button>' +
          '<button class="btn" data-act="addTeacher">+ Add Teacher</button>' +
          '<button class="btn" data-act="addExam">+ Create Exam</button>' +
          '<button class="btn" data-act="addQuestion">+ Add Question</button>' +
          '<button class="btn ghost" data-act="bulkImport">📷 Bulk Import</button>' +
        '</div>' +
      '</div>';
  }

  if (adminTab === 'students') {
    var rows = '';
    for (var i = 0; i < students.length; i++) {
      var s = students[i];
      rows += '<tr>' +
        '<td>' + esc(s.id) + '</td>' +
        '<td>' + esc(s.name) + '</td>' +
        '<td>' + esc(s.email) + '</td>' +
        '<td>' + esc(s.course) + '</td>' +
        '<td>' + esc(s.year) + '</td>' +
        '<td><button class="btn sm danger" data-act="delStudent" data-id="' + s.id + '">Delete</button></td>' +
      '</tr>';
    }
    if (!rows) rows = emptyRow(6);

    body = '' +
      '<div class="toolbar"><h3>Students (' + students.length + ')</h3>' +
        '<button class="btn" data-act="addStudent">+ Add Student</button></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Course</th><th>Year</th><th>Action</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  if (adminTab === 'teachers') {
    var trows = '';
    for (var j = 0; j < teachers.length; j++) {
      var t = teachers[j];
      var examCount = 0;
      for (var k = 0; k < exams.length; k++) if (exams[k].teacherId === t.id) examCount++;
      trows += '<tr>' +
        '<td>' + esc(t.id) + '</td>' +
        '<td>' + esc(t.name) + '</td>' +
        '<td>' + esc(t.email) + '</td>' +
        '<td>' + esc(t.subject) + '</td>' +
        '<td>' + examCount + '</td>' +
        '<td><button class="btn sm danger" data-act="delTeacher" data-id="' + t.id + '">Delete</button></td>' +
      '</tr>';
    }
    if (!trows) trows = emptyRow(6);

    body = '' +
      '<div class="toolbar"><h3>Teachers (' + teachers.length + ')</h3>' +
        '<button class="btn" data-act="addTeacher">+ Add Teacher</button></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Subject</th><th>Exams</th><th>Action</th></tr></thead>' +
        '<tbody>' + trows + '</tbody>' +
      '</table></div>';
  }

  if (adminTab === 'questions') {
    var qrows = '';
    for (var qi = 0; qi < questions.length; qi++) {
      var q = questions[qi];
      var imgFlag = q.image ? '🖼️ ' : '';
      qrows += '<tr>' +
        '<td>' + esc(q.id) + '</td>' +
        '<td>' + typeBadge(q) + '</td>' +
        '<td>' + esc(examTitle(q.examId)) + '</td>' +
        '<td>' + imgFlag + esc(q.text || '—') + '</td>' +
        '<td>' + answerLabel(q) + '</td>' +
        '<td>' + q.marks + '</td>' +
        '<td><button class="btn sm danger" data-act="delQuestion" data-id="' + q.id + '">Delete</button></td>' +
      '</tr>';
    }
    if (!qrows) qrows = emptyRow(7);

    body = '' +
      '<div class="toolbar"><h3>Questions (' + questions.length + ')</h3>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn ghost" data-act="bulkImport">📷 Bulk Import</button>' +
          '<button class="btn" data-act="addQuestion">+ Add Question</button>' +
        '</div>' +
      '</div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Type</th><th>Exam</th><th>Question</th><th>Correct</th><th>Marks</th><th>Action</th></tr></thead>' +
        '<tbody>' + qrows + '</tbody>' +
      '</table></div>';
  }

  if (adminTab === 'exams') {
    var erows = '';
    for (var ei = 0; ei < exams.length; ei++) {
      var ex = exams[ei];
      var qcount = 0;
      for (var qj = 0; qj < questions.length; qj++) if (questions[qj].examId === ex.id) qcount++;
      var statusCls = ex.status === 'Active' ? 'ok' : 'warn';
      erows += '<tr>' +
        '<td>' + esc(ex.id) + '</td>' +
        '<td>' + esc(ex.title) + '</td>' +
        '<td>' + esc(ex.subject) + '</td>' +
        '<td>' + esc(teacherName(ex.teacherId)) + '</td>' +
        '<td>' + ex.duration + ' min</td>' +
        '<td>' + qcount + '</td>' +
        '<td>' + esc(ex.date) + '</td>' +
        '<td><span class="badge ' + statusCls + '">' + esc(ex.status) + '</span></td>' +
        '<td><button class="btn sm danger" data-act="delExam" data-id="' + ex.id + '">Delete</button></td>' +
      '</tr>';
    }
    if (!erows) erows = emptyRow(9);

    body = '' +
      '<div class="toolbar"><h3>Exams (' + exams.length + ')</h3>' +
        '<button class="btn" data-act="addExam">+ Create Exam</button></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Title</th><th>Subject</th><th>Teacher</th><th>Duration</th>' +
          '<th>Questions</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>' +
        '<tbody>' + erows + '</tbody>' +
      '</table></div>';
  }

  if (adminTab === 'results') {
    var rrows = '';
    for (var ri = 0; ri < results.length; ri++) {
      var r = results[ri];
      var pct = r.total ? Math.round(r.score / r.total * 100) : 0;
      rrows += '<tr>' +
        '<td>' + esc(r.id) + '</td>' +
        '<td>' + esc(studentName(r.studentId)) + '</td>' +
        '<td>' + esc(examTitle(r.examId)) + '</td>' +
        '<td><b>' + r.score + '</b> / ' + r.total + '</td>' +
        '<td>' + pctBadge(pct) + '</td>' +
        '<td>' + esc(r.date) + '</td>' +
      '</tr>';
    }
    if (!rrows) rrows = emptyRow(6);

    body = '' +
      '<div class="toolbar"><h3>Results (' + results.length + ')</h3></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Student</th><th>Exam</th><th>Score</th><th>Percentage</th><th>Date</th></tr></thead>' +
        '<tbody>' + rrows + '</tbody>' +
      '</table></div>';
  }

  var tabBtns = '';
  for (var ti = 0; ti < tabs.length; ti++) {
    var key = tabs[ti][0];
    var label = tabs[ti][1];
    var cls = adminTab === key ? 'active' : '';
    tabBtns += '<button data-tab="admin:' + key + '" class="' + cls + '">' + label + '</button>';
  }

  return '' +
    '<div class="pagehead"><h1>Admin Dashboard</h1><p>Full control over the examination system.</p></div>' +
    '<div class="tabs">' + tabBtns + '</div>' +
    body;
}

/* ---------- 10. TEACHER DASHBOARD ---------- */
function pageTeacher() {
  var me = session.id;
  var allExams = db.get('exams', []);
  var allQuestions = db.get('questions', []);
  var allResults = db.get('results', []);

  var exams = [];
  var examIds = [];
  for (var i = 0; i < allExams.length; i++) {
    if (allExams[i].teacherId === me) {
      exams.push(allExams[i]);
      examIds.push(allExams[i].id);
    }
  }

  var questions = [];
  for (var qi = 0; qi < allQuestions.length; qi++) {
    if (examIds.indexOf(allQuestions[qi].examId) !== -1) questions.push(allQuestions[qi]);
  }

  var results = [];
  for (var ri = 0; ri < allResults.length; ri++) {
    if (examIds.indexOf(allResults[ri].examId) !== -1) results.push(allResults[ri]);
  }

  var tabs = [
    ['overview',  'Overview'],
    ['exams',     'My Exams'],
    ['questions', 'Questions'],
    ['results',   'Results']
  ];

  var body = '';

  if (teacherTab === 'overview') {
    var avg = 0;
    if (results.length) {
      var sum = 0;
      for (var ai = 0; ai < results.length; ai++) {
        var rr = results[ai];
        sum += rr.total ? (rr.score / rr.total * 100) : 0;
      }
      avg = Math.round(sum / results.length);
    }
    body = '' +
      '<div class="grid g4">' +
        stat('My Exams',     exams.length,     '📝') +
        stat('My Questions', questions.length, '❓') +
        stat('Submissions',  results.length,   '📊') +
        stat('Average Score', avg + '%',       '📈') +
      '</div>' +
      '<div class="card" style="margin-top:18px"><h3>Quick Actions</h3>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
          '<button class="btn" data-act="addExam">+ Create Exam</button>' +
          '<button class="btn" data-act="addQuestion">+ Add Question</button>' +
          '<button class="btn ghost" data-act="bulkImport">📷 Bulk Import</button>' +
        '</div>' +
      '</div>';
  }

  if (teacherTab === 'exams') {
    var erows = '';
    for (var ei = 0; ei < exams.length; ei++) {
      var ex = exams[ei];
      var qc = 0;
      for (var qj = 0; qj < questions.length; qj++) if (questions[qj].examId === ex.id) qc++;
      var statusCls = ex.status === 'Active' ? 'ok' : 'warn';
      erows += '<tr>' +
        '<td>' + esc(ex.id) + '</td>' +
        '<td>' + esc(ex.title) + '</td>' +
        '<td>' + esc(ex.subject) + '</td>' +
        '<td>' + ex.duration + ' min</td>' +
        '<td>' + qc + '</td>' +
        '<td>' + esc(ex.date) + '</td>' +
        '<td><span class="badge ' + statusCls + '">' + esc(ex.status) + '</span></td>' +
        '<td><button class="btn sm" data-act="addQuestion" data-id="' + ex.id + '">+ Question</button></td>' +
      '</tr>';
    }
    if (!erows) erows = emptyRow(8);

    body = '' +
      '<div class="toolbar"><h3>My Exams (' + exams.length + ')</h3>' +
        '<button class="btn" data-act="addExam">+ Create Exam</button></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Title</th><th>Subject</th><th>Duration</th>' +
          '<th>Questions</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>' +
        '<tbody>' + erows + '</tbody>' +
      '</table></div>';
  }

  if (teacherTab === 'questions') {
    var qrows = '';
    for (var qk = 0; qk < questions.length; qk++) {
      var q = questions[qk];
      var img = q.image ? '🖼️ ' : '';
      qrows += '<tr>' +
        '<td>' + esc(q.id) + '</td>' +
        '<td>' + typeBadge(q) + '</td>' +
        '<td>' + esc(examTitle(q.examId)) + '</td>' +
        '<td>' + img + esc(q.text || '—') + '</td>' +
        '<td>' + answerLabel(q) + '</td>' +
        '<td>' + q.marks + '</td>' +
        '<td><button class="btn sm danger" data-act="delQuestion" data-id="' + q.id + '">Delete</button></td>' +
      '</tr>';
    }
    if (!qrows) qrows = emptyRow(7);

    body = '' +
      '<div class="toolbar"><h3>My Questions (' + questions.length + ')</h3>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn ghost" data-act="bulkImport">📷 Bulk Import</button>' +
          '<button class="btn" data-act="addQuestion">+ Add Question</button>' +
        '</div>' +
      '</div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Type</th><th>Exam</th><th>Question</th><th>Correct</th><th>Marks</th><th>Action</th></tr></thead>' +
        '<tbody>' + qrows + '</tbody>' +
      '</table></div>';
  }

  if (teacherTab === 'results') {
    var rrows = '';
    for (var rj = 0; rj < results.length; rj++) {
      var r = results[rj];
      var pct = r.total ? Math.round(r.score / r.total * 100) : 0;
      rrows += '<tr>' +
        '<td>' + esc(studentName(r.studentId)) + '</td>' +
        '<td>' + esc(examTitle(r.examId)) + '</td>' +
        '<td><b>' + r.score + '</b> / ' + r.total + '</td>' +
        '<td>' + pctBadge(pct) + '</td>' +
        '<td>' + esc(r.date) + '</td>' +
      '</tr>';
    }
    if (!rrows) rrows = emptyRow(5);

    body = '' +
      '<div class="toolbar"><h3>Results (' + results.length + ')</h3></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Percentage</th><th>Date</th></tr></thead>' +
        '<tbody>' + rrows + '</tbody>' +
      '</table></div>';
  }

  var tabBtns = '';
  for (var ti = 0; ti < tabs.length; ti++) {
    var key = tabs[ti][0];
    var label = tabs[ti][1];
    var cls = teacherTab === key ? 'active' : '';
    tabBtns += '<button data-tab="teacher:' + key + '" class="' + cls + '">' + label + '</button>';
  }

  return '' +
    '<div class="pagehead"><h1>Teacher Dashboard</h1>' +
      '<p>Welcome back, ' + esc(session.name) + '. Manage your exams and questions.</p></div>' +
    '<div class="tabs">' + tabBtns + '</div>' +
    body;
}

/* ---------- 11. STUDENT DASHBOARD ---------- */
function pageStudent() {
  var me = session.id;
  var allExams = db.get('exams', []);
  var allResults = db.get('results', []);
  var allQuestions = db.get('questions', []);

  var exams = [];
  for (var i = 0; i < allExams.length; i++) {
    if (allExams[i].status === 'Active') exams.push(allExams[i]);
  }

  var results = [];
  for (var ri = 0; ri < allResults.length; ri++) {
    if (allResults[ri].studentId === me) results.push(allResults[ri]);
  }

  var tabs = [
    ['overview', 'Overview'],
    ['exams',    'Available Exams'],
    ['results',  'My Results']
  ];

  var body = '';

  if (studentTab === 'overview') {
    var best = 0;
    for (var bi = 0; bi < results.length; bi++) {
      var r = results[bi];
      if (!r.total) continue;
      var p = Math.round(r.score / r.total * 100);
      if (p > best) best = p;
    }

    var pending = 0;
    for (var pi = 0; pi < exams.length; pi++) {
      var found = false;
      for (var pj = 0; pj < results.length; pj++) {
        if (results[pj].examId === exams[pi].id) { found = true; break; }
      }
      if (!found) pending++;
    }

    body = '' +
      '<div class="grid g4">' +
        stat('Available Exams', exams.length, '📝') +
        stat('Attempts',        results.length, '✅') +
        stat('Best Score',      best + '%', '🏆') +
        stat('Pending Exams',   pending, '⏳') +
      '</div>' +
      '<div class="card" style="margin-top:18px"><h3>Ready to test yourself?</h3>' +
        '<p class="hint" style="margin:6px 0 14px">Pick any active exam and start attempting right away.</p>' +
        '<button class="btn" data-tab="student:exams">Browse Exams</button>' +
      '</div>';
  }

  if (studentTab === 'exams') {
    var rows = '';
    for (var ei = 0; ei < exams.length; ei++) {
      var e = exams[ei];
      var qs = [];
      for (var qj = 0; qj < allQuestions.length; qj++) {
        if (allQuestions[qj].examId === e.id) qs.push(allQuestions[qj]);
      }
      var totalMarks = 0;
      for (var qk = 0; qk < qs.length; qk++) totalMarks += Number(qs[qk].marks);

      var alreadyDone = false;
      for (var rr = 0; rr < results.length; rr++) {
        if (results[rr].examId === e.id) { alreadyDone = true; break; }
      }

      var action;
      if (qs.length === 0) {
        action = '<span class="hint">No questions yet</span>';
      } else {
        var btnClass = alreadyDone ? 'btn sm ghost' : 'btn sm';
        var btnLabel = alreadyDone ? 'Retake' : 'Start Exam';
        action = '<button class="' + btnClass + '" data-act="startExam" data-id="' + e.id + '">' + btnLabel + '</button>';
      }

      rows += '<tr>' +
        '<td>' + esc(e.id) + '</td>' +
        '<td>' + esc(e.title) + '</td>' +
        '<td>' + esc(e.subject) + '</td>' +
        '<td>' + e.duration + ' min</td>' +
        '<td>' + qs.length + '</td>' +
        '<td>' + totalMarks + '</td>' +
        '<td>' + action + '</td>' +
      '</tr>';
    }
    if (!rows) rows = emptyRow(7);

    body = '' +
      '<div class="toolbar"><h3>Available Exams (' + exams.length + ')</h3></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Exam</th><th>Subject</th><th>Duration</th>' +
          '<th>Questions</th><th>Total Marks</th><th>Action</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  if (studentTab === 'results') {
    var rrows = '';
    for (var ri2 = 0; ri2 < results.length; ri2++) {
      var r2 = results[ri2];
      var pct2 = r2.total ? Math.round(r2.score / r2.total * 100) : 0;
      var statusBadge = pct2 >= 40 ? '<span class="badge ok">Pass</span>' : '<span class="badge bad">Fail</span>';

      rrows += '<tr>' +
        '<td>' + esc(examTitle(r2.examId)) + '</td>' +
        '<td><b>' + r2.score + '</b></td>' +
        '<td>' + r2.total + '</td>' +
        '<td>' + pctBadge(pct2) + '</td>' +
        '<td>' + statusBadge + '</td>' +
        '<td>' + esc(r2.date) + '</td>' +
      '</tr>';
    }
    if (!rrows) rrows = emptyRow(6);

    body = '' +
      '<div class="toolbar"><h3>My Results (' + results.length + ')</h3></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Exam</th><th>Score</th><th>Total</th><th>Percentage</th><th>Status</th><th>Date</th></tr></thead>' +
        '<tbody>' + rrows + '</tbody>' +
      '</table></div>';
  }

  var tabBtns = '';
  for (var ti = 0; ti < tabs.length; ti++) {
    var key = tabs[ti][0];
    var label = tabs[ti][1];
    var cls = studentTab === key ? 'active' : '';
    tabBtns += '<button data-tab="student:' + key + '" class="' + cls + '">' + label + '</button>';
  }

  return '' +
    '<div class="pagehead"><h1>Student Dashboard</h1>' +
      '<p>Hello ' + esc(session.name) + ' — good luck with your exams!</p></div>' +
    '<div class="tabs">' + tabBtns + '</div>' +
    body;
}

/* ---------- 12. EXAM TAKING ---------- */
function pageExam() {
  var exam = null;
  var exams = db.get('exams', []);
  for (var i = 0; i < exams.length; i++) {
    if (exams[i].id === examId) { exam = exams[i]; break; }
  }
  if (!exam) return '<div class="card">Exam not found.</div>';

  var allQuestions = db.get('questions', []);
  var qs = [];
  for (var qi = 0; qi < allQuestions.length; qi++) {
    if (allQuestions[qi].examId === exam.id) qs.push(allQuestions[qi]);
  }

  var total = 0;
  for (var tj = 0; tj < qs.length; tj++) total += Number(qs[tj].marks);
  var secs = Number(exam.duration) * 60;

  var cards = '';
  for (var k = 0; k < qs.length; k++) {
    var q = qs[k];
    var isNum = q.type === 'numerical';
    var opts = normalizeOptions(q);
    var marksLabel = q.marks + ' mark' + (q.marks > 1 ? 's' : '');
    var numBadge = isNum ? '<span class="badge warn" style="margin-left:4px">Numerical</span>' : '';

    var card = '<div class="qcard">' +
      '<div class="qtext"><span class="qnum">' + (k + 1) + '</span>' + esc(q.text || '') +
        ' <span class="badge info" style="margin-left:6px">' + marksLabel + '</span>' + numBadge +
      '</div>';

    if (q.image) card += '<img src="' + q.image + '" class="q-image" alt="Question image">';

    if (isNum) {
      card += '<input type="number" step="any" name="q' + k + '" class="num-answer" placeholder="Enter numeric answer">' +
        '<p class="hint" style="margin-top:6px">Enter the exact number. Decimals up to 2 places accepted.</p>';
    } else {
      for (var oi = 0; oi < opts.length; oi++) {
        var o = opts[oi];
        var oimg = o.image ? '<img src="' + o.image + '" class="opt-image" alt="Option">' : '';
        var otext = o.text ? '<span><b>' + String.fromCharCode(65 + oi) + '.</b> ' + esc(o.text) + '</span>' : '';
        card += '<label class="opt">' +
          '<input type="radio" name="q' + k + '" value="' + oi + '">' +
          oimg + otext +
        '</label>';
      }
    }
    card += '</div>';
    cards += card;
  }

  return '' +
    '<div class="exambar">' +
      '<div><b>' + esc(exam.title) + '</b><br>' +
        '<span style="opacity:.75;font-size:.82rem">' + esc(exam.subject) + ' · ' +
          qs.length + ' questions · ' + total + ' marks</span></div>' +
      '<div style="display:flex;align-items:center;gap:12px">' +
        '<span style="font-size:.82rem;opacity:.8">Time left</span>' +
        '<span class="timer" id="examTimer" data-secs="' + secs + '">--:--</span>' +
      '</div>' +
    '</div>' +
    '<form id="examForm">' + cards +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">' +
        '<button class="btn" type="submit">Submit Exam</button>' +
        '<button class="btn ghost" type="button" data-act="cancelExam">Cancel</button>' +
      '</div>' +
    '</form>';
}

function startExamTimer() {
  var el = document.getElementById('examTimer');
  if (!el) return;
  var secs = Number(el.getAttribute('data-secs'));

  function paint() {
    var m = Math.floor(secs / 60);
    var s = secs % 60;
    el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  paint();

  timerId = setInterval(function () {
    secs = secs - 1;
    if (secs <= 0) {
      clearTimer();
      el.textContent = '00:00';
      toast('⏰ Time is up — submitting automatically');
      var f = document.getElementById('examForm');
      if (f) f.requestSubmit();
      return;
    }
    paint();
  }, 1000);
}

function submitExam(form) {
  var exam = null;
  var exams = db.get('exams', []);
  for (var i = 0; i < exams.length; i++) if (exams[i].id === examId) { exam = exams[i]; break; }

  var allQuestions = db.get('questions', []);
  var qs = [];
  for (var qi = 0; qi < allQuestions.length; qi++) {
    if (allQuestions[qi].examId === examId) qs.push(allQuestions[qi]);
  }

  var score = 0;
  var total = 0;

  for (var k = 0; k < qs.length; k++) {
    var q = qs[k];
    total += Number(q.marks);

    if (q.type === 'numerical') {
      var input = form.querySelector('[name="q' + k + '"]');
      if (input && input.value !== '') {
        var val = Number(input.value);
        if (Math.abs(val - Number(q.answer)) < 0.01) score += Number(q.marks);
      }
    } else {
      var sel = form.querySelector('input[name="q' + k + '"]:checked');
      if (sel && Number(sel.value) === Number(q.answer)) score += Number(q.marks);
    }
  }

  var results = db.get('results', []);
  var today = new Date().toISOString().slice(0, 10);
  results.push({
    id: nextId('R', results),
    examId: exam.id,
    studentId: session.id,
    score: score,
    total: total,
    date: today
  });
  db.set('results', results);

  clearTimer();
  var pct = total ? Math.round(score / total * 100) : 0;
  toast('✅ Exam submitted — ' + score + '/' + total + ' (' + pct + '%)');

  studentTab = 'results';
  examId = null;
  navigate('student');
}

/* ---------- 13. DATABASE VIEWER ---------- */
function pageDatabase() {
  var tabs = [
    ['students',  'Students'],
    ['teachers',  'Teachers'],
    ['questions', 'Questions'],
    ['exams',     'Exams'],
    ['results',   'Results']
  ];
  var data = db.get(dbTab, []);
  var head = [];
  var rows = '';

  if (dbTab === 'students') {
    head = ['ID', 'Name', 'Email', 'Course', 'Year'];
    for (var i = 0; i < data.length; i++) {
      var s = data[i];
      rows += '<tr><td>' + esc(s.id) + '</td><td>' + esc(s.name) + '</td>' +
              '<td>' + esc(s.email) + '</td><td>' + esc(s.course) + '</td>' +
              '<td>' + esc(s.year) + '</td></tr>';
    }
  }

  if (dbTab === 'teachers') {
    head = ['ID', 'Name', 'Email', 'Subject'];
    for (var j = 0; j < data.length; j++) {
      var t = data[j];
      rows += '<tr><td>' + esc(t.id) + '</td><td>' + esc(t.name) + '</td>' +
              '<td>' + esc(t.email) + '</td><td>' + esc(t.subject) + '</td></tr>';
    }
  }

  if (dbTab === 'questions') {
    head = ['ID', 'Type', 'Exam ID', 'Question', 'Has Image', 'Answer', 'Marks'];
    for (var k = 0; k < data.length; k++) {
      var q = data[k];
      var hasImg = q.image ? '🖼️ Yes' : 'No';
      rows += '<tr><td>' + esc(q.id) + '</td><td>' + typeBadge(q) + '</td>' +
              '<td>' + esc(q.examId) + '</td><td>' + esc(q.text || '—') + '</td>' +
              '<td>' + hasImg + '</td><td>' + answerLabel(q) + '</td>' +
              '<td>' + q.marks + '</td></tr>';
    }
  }

  if (dbTab === 'exams') {
    head = ['ID', 'Title', 'Subject', 'Teacher ID', 'Duration', 'Date', 'Status'];
    for (var m = 0; m < data.length; m++) {
      var e = data[m];
      var cls = e.status === 'Active' ? 'ok' : 'warn';
      rows += '<tr><td>' + esc(e.id) + '</td><td>' + esc(e.title) + '</td>' +
              '<td>' + esc(e.subject) + '</td><td>' + esc(e.teacherId) + '</td>' +
              '<td>' + e.duration + ' min</td><td>' + esc(e.date) + '</td>' +
              '<td><span class="badge ' + cls + '">' + esc(e.status) + '</span></td></tr>';
    }
  }

  if (dbTab === 'results') {
    head = ['ID', 'Exam ID', 'Student ID', 'Student Name', 'Score', 'Total', 'Percentage', 'Date'];
    for (var n = 0; n < data.length; n++) {
      var r = data[n];
      var pct = r.total ? Math.round(r.score / r.total * 100) : 0;
      rows += '<tr><td>' + esc(r.id) + '</td><td>' + esc(r.examId) + '</td>' +
              '<td>' + esc(r.studentId) + '</td><td>' + esc(studentName(r.studentId)) + '</td>' +
              '<td>' + r.score + '</td><td>' + r.total + '</td>' +
              '<td>' + pctBadge(pct) + '</td><td>' + esc(r.date) + '</td></tr>';
    }
  }

  if (!rows) rows = emptyRow(head.length);

  var tabBtns = '';
  for (var t2 = 0; t2 < tabs.length; t2++) {
    var key = tabs[t2][0];
    var label = tabs[t2][1];
    var cls2 = dbTab === key ? 'active' : '';
    tabBtns += '<button data-tab="db:' + key + '" class="' + cls2 + '">' + label + '</button>';
  }

  var headHtml = '';
  for (var h = 0; h < head.length; h++) headHtml += '<th>' + head[h] + '</th>';

  var countLabel = data.length + ' record' + (data.length !== 1 ? 's' : '');

  return '' +
    '<div class="pagehead"><h1>Database</h1><p>All stored records across the five core tables.</p></div>' +
    '<div class="tabs">' + tabBtns + '</div>' +
    '<div class="toolbar"><h3>' + cap(dbTab) + ' table · ' + countLabel + '</h3></div>' +
    '<div class="table-wrap"><table>' +
      '<thead><tr>' + headHtml + '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table></div>';
}

/* ---------- 14. LOGIN / REGISTER ---------- */
function doLogin(form) {
  var role  = form.querySelector('[name="role"]').value;
  var email = form.querySelector('[name="email"]').value.trim().toLowerCase();
  var pass  = form.querySelector('[name="password"]').value;
  var user = null;

  if (role === 'admin') {
    if (email === 'admin@exam.com' && pass === 'admin123') {
      user = { id: 'A1', name: 'Administrator', email: email };
    }
  } else if (role === 'teacher') {
    var teachers = db.get('teachers', []);
    for (var i = 0; i < teachers.length; i++) {
      if (teachers[i].email.toLowerCase() === email && teachers[i].password === pass) {
        user = teachers[i]; break;
      }
    }
  } else {
    var students = db.get('students', []);
    for (var j = 0; j < students.length; j++) {
      if (students[j].email.toLowerCase() === email && students[j].password === pass) {
        user = students[j]; break;
      }
    }
  }

  if (!user) { toast('❌ Invalid credentials for ' + role); return; }

  session = { role: role, id: user.id, name: user.name, email: user.email };
  db.set('session', session);

  adminTab = 'overview';
  teacherTab = 'overview';
  studentTab = 'overview';

  navigate(role);
  toast('Welcome, ' + user.name + '!');
}

function doRegister(form) {
  var role     = form.querySelector('[name="role"]').value;
  var name     = form.querySelector('[name="fullname"]').value.trim();
  var email    = form.querySelector('[name="email"]').value.trim().toLowerCase();
  var password = form.querySelector('[name="password"]').value;
  var extra    = form.querySelector('[name="extra"]').value.trim();
  if (!extra) extra = 'General';

  if (!name || !email || !password) { toast('Please fill all fields'); return; }

  if (role === 'student') {
    var students = db.get('students', []);
    for (var i = 0; i < students.length; i++) {
      if (students[i].email.toLowerCase() === email) {
        toast('Email already registered'); return;
      }
    }
    students.push({
      id: nextId('S', students),
      name: name,
      email: email,
      password: password,
      course: extra,
      year: '1st Year'
    });
    db.set('students', students);
  } else {
    var teachers = db.get('teachers', []);
    for (var j = 0; j < teachers.length; j++) {
      if (teachers[j].email.toLowerCase() === email) {
        toast('Email already registered'); return;
      }
    }
    teachers.push({
      id: nextId('T', teachers),
      name: name,
      email: email,
      password: password,
      subject: extra
    });
    db.set('teachers', teachers);
  }

  toast('✅ Registration successful — please login');
  navigate('login');
}

/* ---------- 15. ADD STUDENT / TEACHER / EXAM ---------- */
function addStudentModal() {
  var fields =
    '<div><label>Full Name</label><input name="name" required></div>' +
    '<div><label>Email</label><input type="email" name="email" required></div>' +
    '<div><label>Password</label><input name="password" required></div>' +
    '<div><label>Course</label><input name="course" required></div>' +
    '<div><label>Year</label><select name="year">' +
      '<option>1st Year</option><option>2nd Year</option><option>3rd Year</option>' +
    '</select></div>';

  modal('Add Student', fields, function (d) {
    var arr = db.get('students', []);
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].email.toLowerCase() === d.email.toLowerCase()) {
        toast('Email already exists'); return false;
      }
    }
    arr.push({
      id: nextId('S', arr),
      name: d.name,
      email: d.email,
      password: d.password,
      course: d.course,
      year: d.year
    });
    db.set('students', arr);
    toast('Student added');
    render();
  });
}

function addTeacherModal() {
  var fields =
    '<div><label>Full Name</label><input name="name" required></div>' +
    '<div><label>Email</label><input type="email" name="email" required></div>' +
    '<div><label>Password</label><input name="password" required></div>' +
    '<div><label>Subject</label><input name="subject" required></div>';

  modal('Add Teacher', fields, function (d) {
    var arr = db.get('teachers', []);
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].email.toLowerCase() === d.email.toLowerCase()) {
        toast('Email already exists'); return false;
      }
    }
    arr.push({
      id: nextId('T', arr),
      name: d.name,
      email: d.email,
      password: d.password,
      subject: d.subject
    });
    db.set('teachers', arr);
    toast('Teacher added');
    render();
  });
}

function addExamModal() {
  var teachers = db.get('teachers', []);
  if (teachers.length === 0) { toast('Add a teacher first'); return; }

  var isTeacher = session.role === 'teacher';
  var options = '';
  for (var i = 0; i < teachers.length; i++) {
    var t = teachers[i];
    var selected = '';
    if (isTeacher && t.id === session.id) selected = 'selected';
    else if (!isTeacher && i === 0) selected = 'selected';
    options += '<option value="' + t.id + '" ' + selected + '>' + esc(t.name) + ' — ' + esc(t.subject) + '</option>';
  }

  var dis = isTeacher ? 'disabled' : '';
  var today = new Date().toISOString().slice(0, 10);

  var fields =
    '<div><label>Exam Title</label><input name="title" required></div>' +
    '<div><label>Subject</label><input name="subject" required></div>' +
    '<div><label>Assigned Teacher</label><select name="teacherId" ' + dis + '>' + options + '</select></div>' +
    '<div><label>Duration (minutes)</label><input type="number" name="duration" value="15" min="1" required></div>' +
    '<div><label>Date</label><input type="date" name="date" value="' + today + '" required></div>' +
    '<div><label>Status</label><select name="status">' +
      '<option>Active</option><option>Inactive</option></select></div>';

  modal('Create Exam', fields, function (d) {
    var arr = db.get('exams', []);
    arr.push({
      id: nextId('E', arr),
      title: d.title,
      subject: d.subject,
      teacherId: isTeacher ? session.id : d.teacherId,
      duration: Number(d.duration),
      date: d.date,
      status: d.status
    });
    db.set('exams', arr);
    toast('Exam created');
    render();
  });
}

/* ---------- 16. ADD QUESTION ---------- */
function addQuestionModal(preselectId) {
  var allExams = db.get('exams', []);
  var exams = [];
  if (session.role === 'teacher') {
    for (var i = 0; i < allExams.length; i++) {
      if (allExams[i].teacherId === session.id) exams.push(allExams[i]);
    }
  } else {
    exams = allExams;
  }
  if (exams.length === 0) { toast('Create an exam first'); return; }

  var examOptions = '';
  for (var j = 0; j < exams.length; j++) {
    var e = exams[j];
    var sel = e.id === preselectId ? 'selected' : '';
    examOptions += '<option value="' + e.id + '" ' + sel + '>' + esc(e.title) + '</option>';
  }

  var optBlocks = '';
  for (var k = 0; k < 4; k++) {
    var letter = String.fromCharCode(65 + k);
    optBlocks +=
      '<div class="opt-edit">' +
        '<label>Option ' + letter + ' (text or image)</label>' +
        '<input name="opt' + k + '" placeholder="Option text">' +
        '<input type="file" name="optImg' + k + '" accept="image/*" id="optImg' + k + '" style="margin-top:6px">' +
        '<div id="prev-opt' + k + '" style="margin-top:6px"></div>' +
      '</div>';
  }

  var fields =
    '<div><label>Exam</label><select name="examId">' + examOptions + '</select></div>' +
    '<div><label>Question Type</label><select name="type" id="qtype">' +
      '<option value="mcq">Multiple Choice</option>' +
      '<option value="numerical">Numerical Answer</option>' +
    '</select></div>' +
    '<div><label>Question Text</label><textarea name="text" placeholder="Type the question…"></textarea></div>' +
    '<div><label>Question Image (optional)</label>' +
      '<input type="file" name="qImg" accept="image/*" id="qImg">' +
      '<div id="prev-qImg" style="margin-top:6px"></div>' +
    '</div>' +
    '<div id="mcq-section">' + optBlocks +
      '<div><label>Correct Option</label><select name="answer">' +
        '<option value="0">A</option><option value="1">B</option>' +
        '<option value="2">C</option><option value="3">D</option>' +
      '</select></div>' +
    '</div>' +
    '<div id="num-section" style="display:none">' +
      '<label>Correct Numerical Answer</label>' +
      '<input type="number" name="numAnswer" step="any" placeholder="e.g. 42 or 3.14">' +
    '</div>' +
    '<div><label>Marks</label><input type="number" name="marks" value="2" min="1" required></div>';

  var wrap = modal('Add Question', fields, saveQuestion);
  wrap.querySelector('.modal').style.maxWidth = '680px';

  var images = { q: null, opts: [null, null, null, null] };

  var typeSel = wrap.querySelector('#qtype');
  typeSel.onchange = function () {
    var isNum = typeSel.value === 'numerical';
    wrap.querySelector('#mcq-section').style.display = isNum ? 'none' : '';
    wrap.querySelector('#num-section').style.display = isNum ? '' : 'none';
  };

  wrap.querySelector('#qImg').onchange = function () {
    var file = this.files[0];
    if (!file) return;
    readImageFile(file).then(function (dataUrl) {
      images.q = dataUrl;
      wrap.querySelector('#prev-qImg').innerHTML = '<img src="' + dataUrl + '" class="thumb">';
    });
  };

  for (var n = 0; n < 4; n++) {
    (function (idx) {
      var input = wrap.querySelector('#optImg' + idx);
      input.onchange = function () {
        var file = input.files[0];
        if (!file) return;
        readImageFile(file).then(function (dataUrl) {
          images.opts[idx] = dataUrl;
          wrap.querySelector('#prev-opt' + idx).innerHTML = '<img src="' + dataUrl + '" class="thumb">';
        });
      };
    })(n);
  }

  function saveQuestion(d) {
    var qType = d.type;
    var text = (d.text || '').trim();
    if (!text && !images.q) { toast('Provide question text or image'); return false; }

    var q = {
      id: nextId('Q', db.get('questions', [])),
      examId: d.examId,
      type: qType,
      text: text,
      image: images.q,
      marks: Number(d.marks) || 1
    };

    if (qType === 'numerical') {
      var ans = Number(d.numAnswer);
      if (isNaN(ans)) { toast('Enter a valid numerical answer'); return false; }
      q.answer = ans;
      q.options = null;
    } else {
      var opts = [];
      for (var p = 0; p < 4; p++) {
        var otext = (d['opt' + p] || '').trim();
        var oimg = images.opts[p];
        if (otext || oimg) opts.push({ text: otext, image: oimg });
      }
      if (opts.length < 2) { toast('Provide at least 2 options'); return false; }
      q.options = opts;
      var chosen = Number(d.answer) || 0;
      if (chosen >= opts.length) chosen = opts.length - 1;
      q.answer = chosen;
    }

    var arr = db.get('questions', []);
    arr.push(q);
    try { db.set('questions', arr); }
    catch (err) { toast('❌ Storage full — try smaller images'); return false; }

    toast('Question added');
    render();
  }
}

/* ---------- 17. BULK IMPORT ---------- */
function parseQuestionsFromText(raw) {
  var lines = raw.split('\n');
  var questions = [];
  var current = null;

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) continue;

    var qm = line.match(/^(\d+)\s*[\.\)]\s*(.+)$/);
    if (qm) {
      if (current) questions.push(current);
      var body = qm[2];
      var firstOpt = body.search(/\s+[Aa]\s*[\.\)]/);
      var qText, opts;
      if (firstOpt !== -1) {
        qText = body.substring(0, firstOpt).trim();
        opts = extractOptions(body);
      } else {
        qText = body;
        opts = [];
      }
      current = {
        text: qText,
        options: opts,
        type: opts.length ? 'mcq' : 'numerical',
        answer: opts.length ? 0 : ''
      };
    } else if (current) {
      var extra = extractOptions(line);
      if (extra.length) {
        for (var j = 0; j < extra.length; j++) current.options.push(extra[j]);
        current.type = 'mcq';
      }
    }
  }
  if (current) questions.push(current);
  return questions;
}

function extractOptions(line) {
  var parts = line.split(/\s+(?=[A-Da-d]\s*[\.\)])/);
  var opts = [];
  for (var i = 0; i < parts.length; i++) {
    var m = parts[i].match(/^([A-Da-d])\s*[\.\)]\s*(.+)/);
    if (m) opts.push(m[2].trim());
  }
  return opts;
}

function bulkImportModal() {
  var allExams = db.get('exams', []);
  var exams = [];
  if (session.role === 'teacher') {
    for (var i = 0; i < allExams.length; i++) {
      if (allExams[i].teacherId === session.id) exams.push(allExams[i]);
    }
  } else {
    exams = allExams;
  }
  if (exams.length === 0) { toast('Create an exam first'); return; }

  var examOpts = '';
  for (var j = 0; j < exams.length; j++) {
    examOpts += '<option value="' + exams[j].id + '">' + esc(exams[j].title) + '</option>';
  }

  var fields =
    '<div><label>Target Exam</label><select name="examId">' + examOpts + '</select></div>' +
    '<div><label>Upload Question Paper Image</label>' +
      '<input type="file" name="ocrImage" accept="image/*" id="ocrImage">' +
      '<p class="hint" style="margin-top:4px">Format: numbered questions with A–D options.<br>' +
        'Example: <code>1. What is 2+2? A. 3 B. 4 C. 5 D. 6</code></p>' +
    '</div>' +
    '<div><label>Or paste text manually</label>' +
      '<textarea name="rawText" id="rawText" rows="4"></textarea>' +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn" id="runOcr">🔍 Extract from Image</button>' +
      '<button type="button" class="btn ghost" id="parseText">📝 Parse Text</button>' +
    '</div>' +
    '<div id="ocrStatus" class="hint"></div>' +
    '<div id="parsedList"></div>';

  var wrap = modal('📷 Bulk Import', fields, saveBulk);
  wrap.querySelector('.modal').style.maxWidth = '900px';

  var parsed = [];

  function renderParsed() {
    var list = wrap.querySelector('#parsedList');
    if (parsed.length === 0) { list.innerHTML = ''; return; }

    var html = '<h4 style="margin:8px 0">Parsed Questions (' + parsed.length + ')</h4>';
    for (var i = 0; i < parsed.length; i++) {
      var q = parsed[i];
      var badge = q.type === 'mcq'
        ? '<span class="badge info">MCQ</span>'
        : '<span class="badge warn">Numerical</span>';

      var optsStr = '';
      for (var j = 0; j < q.options.length; j++) {
        if (j > 0) optsStr += ' · ';
        optsStr += String.fromCharCode(65 + j) + '. ' + esc(q.options[j]);
      }

      var answerCtrl;
      if (q.type === 'mcq') {
        var sel = '';
        for (var k = 0; k < q.options.length; k++) {
          var selAttr = q.answer === k ? 'selected' : '';
          sel += '<option value="' + k + '" ' + selAttr + '>' + String.fromCharCode(65 + k) + '</option>';
        }
        answerCtrl = '<label style="margin:0">Correct:</label>' +
                     '<select data-ans="' + i + '">' + sel + '</select>';
      } else {
        answerCtrl = '<label style="margin:0">Answer:</label>' +
                     '<input type="number" step="any" data-num="' + i + '" value="' + q.answer + '" style="max-width:140px">';
      }

      html += '<div class="bi-q">' +
        '<div style="display:flex;justify-content:space-between"><b>Q' + (i + 1) + '.</b>' + badge + '</div>' +
        '<div style="margin:6px 0">' + esc(q.text) + '</div>' +
        (optsStr ? '<div style="font-size:.82rem;color:var(--muted)">' + optsStr + '</div>' : '') +
        '<div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
          answerCtrl + '</div>' +
      '</div>';
    }
    list.innerHTML = html;

    var selects = list.querySelectorAll('[data-ans]');
    for (var s = 0; s < selects.length; s++) {
      (function (el) {
        el.onchange = function () {
          parsed[Number(el.getAttribute('data-ans'))].answer = Number(el.value);
        };
      })(selects[s]);
    }
    var nums = list.querySelectorAll('[data-num]');
    for (var n = 0; n < nums.length; n++) {
      (function (el) {
        el.oninput = function () {
          var v = parseFloat(el.value);
          parsed[Number(el.getAttribute('data-num'))].answer = isNaN(v) ? '' : v;
        };
      })(nums[n]);
    }
  }

  wrap.querySelector('#parseText').onclick = function () {
    var raw = wrap.querySelector('#rawText').value;
    if (!raw.trim()) { toast('Paste some text first'); return; }
    parsed = parseQuestionsFromText(raw);
    if (parsed.length === 0) { toast('No questions detected'); return; }
    renderParsed();
    toast('✅ Parsed ' + parsed.length + ' question(s)');
  };

  wrap.querySelector('#runOcr').onclick = async function () {
    var input = wrap.querySelector('#ocrImage');
    if (!input.files.length) { toast('Choose an image first'); return; }
    var status = wrap.querySelector('#ocrStatus');
    status.textContent = '⏳ Reading image… (5–20 seconds)';

    try {
      var result = await Tesseract.recognize(input.files[0], 'eng');
      var text = result.data.text;
      status.textContent = '✅ OCR complete.';
      wrap.querySelector('#rawText').value = text;
      parsed = parseQuestionsFromText(text);
      renderParsed();
      toast('✅ Extracted ' + parsed.length + ' question(s)');
    } catch (err) {
      status.textContent = '❌ OCR failed: ' + err.message;
    }
  };

  function saveBulk(d) {
    if (parsed.length === 0) { toast('Nothing to save — parse first'); return false; }

    var arr = db.get('questions', []);
    var added = 0;

    for (var i = 0; i < parsed.length; i++) {
      var q = parsed[i];
      if (!q.text) continue;

      if (q.type === 'numerical') {
        var ans = Number(q.answer);
        if (isNaN(ans) || q.answer === '') continue;
        arr.push({
          id: nextId('Q', arr),
          examId: d.examId,
          type: 'numerical',
          text: q.text,
          image: null,
          options: null,
          answer: ans,
          marks: 2
        });
      } else {
        if (q.options.length < 2) continue;
        var chosen = q.answer === '' ? 0 : Number(q.answer);
        if (chosen >= q.options.length) chosen = q.options.length - 1;

        var opts = [];
        for (var k = 0; k < q.options.length; k++) {
          opts.push({ text: q.options[k], image: null });
        }
        arr.push({
          id: nextId('Q', arr),
          examId: d.examId,
          type: 'mcq',
          text: q.text,
          image: null,
          options: opts,
          answer: chosen,
          marks: 2
        });
      }
      added++;
    }

    try { db.set('questions', arr); }
    catch (err) { toast('❌ Storage full'); return false; }

    toast('✅ ' + added + ' question(s) imported');
    render();
  }
}

/* ---------- 18. GLOBAL EVENT LISTENERS ---------- */
document.addEventListener('click', function (e) {
  var el = e.target;
  var navTarget = null;
  var tabTarget = null;
  var actTarget = null;
  var dataId = null;

  while (el && el.tagName) {
    if (el.hasAttribute('data-nav')) { navTarget = el.getAttribute('data-nav'); break; }
    if (el.hasAttribute('data-tab')) { tabTarget = el.getAttribute('data-tab'); break; }
    if (el.hasAttribute('data-act')) {
      actTarget = el.getAttribute('data-act');
      dataId = el.getAttribute('data-id');
      break;
    }
    el = el.parentElement;
  }

  if (navTarget) {
    e.preventDefault();
    if (navTarget === 'logout') {
      session = null;
      db.set('session', null);
      navigate('home');
      toast('Logged out');
      return;
    }
    navigate(navTarget);
    return;
  }

  if (tabTarget) {
    var parts = tabTarget.split(':');
    var scope = parts[0];
    var tab = parts[1];
    if (scope === 'admin')   adminTab   = tab;
    if (scope === 'teacher') teacherTab = tab;
    if (scope === 'student') studentTab = tab;
    if (scope === 'db')      dbTab      = tab;
    render();
    return;
  }

  if (actTarget) {
    if (actTarget === 'addStudent')  addStudentModal();
    if (actTarget === 'addTeacher')  addTeacherModal();
    if (actTarget === 'addExam')     addExamModal();
    if (actTarget === 'addQuestion') addQuestionModal(dataId);
    if (actTarget === 'bulkImport')  bulkImportModal();

    if (actTarget === 'delStudent') {
      if (confirm('Delete this student?')) {
        var s = db.get('students', []);
        var s2 = [];
        for (var i = 0; i < s.length; i++) if (s[i].id !== dataId) s2.push(s[i]);
        db.set('students', s2);

        var r = db.get('results', []);
        var r2 = [];
        for (var j = 0; j < r.length; j++) if (r[j].studentId !== dataId) r2.push(r[j]);
        db.set('results', r2);

        toast('Student deleted');
        render();
      }
    }

    if (actTarget === 'delTeacher') {
      if (confirm('Delete this teacher?')) {
        var t = db.get('teachers', []);
        var t2 = [];
        for (var k = 0; k < t.length; k++) if (t[k].id !== dataId) t2.push(t[k]);
        db.set('teachers', t2);
        toast('Teacher deleted');
        render();
      }
    }

    if (actTarget === 'delQuestion') {
      if (confirm('Delete this question?')) {
        var q = db.get('questions', []);
        var q2 = [];
        for (var m = 0; m < q.length; m++) if (q[m].id !== dataId) q2.push(q[m]);
        db.set('questions', q2);
        toast('Question deleted');
        render();
      }
    }

    if (actTarget === 'delExam') {
      if (confirm('Delete this exam along with its questions and results?')) {
        var ex = db.get('exams', []);
        var ex2 = [];
        for (var n = 0; n < ex.length; n++) if (ex[n].id !== dataId) ex2.push(ex[n]);
        db.set('exams', ex2);

        var qq = db.get('questions', []);
        var qq2 = [];
        for (var o = 0; o < qq.length; o++) if (qq[o].examId !== dataId) qq2.push(qq[o]);
        db.set('questions', qq2);

        var rr = db.get('results', []);
        var rr2 = [];
        for (var p = 0; p < rr.length; p++) if (rr[p].examId !== dataId) rr2.push(rr[p]);
        db.set('results', rr2);

        toast('Exam deleted');
        render();
      }
    }

    if (actTarget === 'startExam') {
      examId = dataId;
      navigate('exam');
    }

    if (actTarget === 'cancelExam') {
      examId = null;
      studentTab = 'exams';
      navigate('student');
    }
  }
});

document.addEventListener('submit', function (e) {
  var f = e.target;
  if (f.id === 'loginForm') {
    e.preventDefault();
    doLogin(f);
  } else if (f.id === 'registerForm') {
    e.preventDefault();
    doRegister(f);
  } else if (f.id === 'examForm') {
    e.preventDefault();
    submitExam(f);
  } else if (f.id === 'contactForm') {
    e.preventDefault();
    f.reset();
    toast('✅ Message sent — we will get back to you!');
  }
});

document.addEventListener('change', function (e) {
  if (e.target.id === 'regRole') {
    var isStudent = e.target.value === 'student';
    var label = document.getElementById('extraLabel');
    var input = document.getElementById('extraInput');
    if (label) label.textContent = isStudent ? 'Course' : 'Subject';
    if (input) input.placeholder = isStudent ? 'e.g. BCA' : 'e.g. Mathematics';
  }
});

document.addEventListener('change', function (e) {
  if (e.target.type === 'radio') {
    var group = document.querySelectorAll('input[name="' + e.target.name + '"]');
    for (var i = 0; i < group.length; i++) {
      var opt = group[i].closest('.opt');
      if (opt) {
        if (group[i].checked) opt.classList.add('sel');
        else opt.classList.remove('sel');
      }
    }
  }
});

/* ---------- 19. BOOT ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
render();