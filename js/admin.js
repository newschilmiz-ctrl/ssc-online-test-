/**
 * Staff Selection Commission (SSC) Admin Control Panel
 * File: js/admin.js
 */

let allExams = [];
let allAdmissions = [];
let allResults = [];

document.addEventListener('DOMContentLoaded', () => {
  initAdminDashboard();
});

async function initAdminDashboard() {
  await loadExams();
  await loadAdmissions();
  await loadResults();
  updateDashboardMetrics();
}

/**
 * Switch Active Tab Section in Admin Panel
 */
function switchAdminTab(sectionId, el) {
  document.querySelectorAll('.sidebar-nav-item').forEach(item => item.classList.remove('active'));
  document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));

  if (el) el.classList.add('active');
  const target = document.getElementById(sectionId);
  if (target) target.classList.add('active');
}

/**
 * 1. LOAD & MANAGE EXAMINATIONS (TESTS)
 */
async function loadExams() {
  try {
    const res = await fetch('api/exams.php');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        allExams = json.data;
      }
    }
  } catch (e) {
    console.log('Fetching exams from local storage.');
  }

  // Merge with custom exams saved in localStorage
  const localTests = JSON.parse(localStorage.getItem('ssc_custom_exams') || '[]');
  if (localTests.length > 0) {
    const map = new Map();
    allExams.forEach(x => map.set(x.exam_code, x));
    localTests.forEach(x => map.set(x.exam_code, x));
    allExams = Array.from(map.values());
  }

  if (allExams.length === 0) {
    allExams = [
      {
        id: 1,
        exam_code: 'CGL-2026-T1',
        title: 'Combined Graduate Level Examination, 2026 (Tier-I)',
        post_name: 'Assistant Section Officer / Inspector',
        duration_mins: 60,
        total_questions: 100,
        total_marks: 200.00,
        positive_marks: 2.00,
        negative_marks: 0.50,
        exam_date: '2026-09-15',
        shift: 'Shift-1 (09:00 AM - 10:00 AM)',
        status: 'active'
      },
      {
        id: 2,
        exam_code: 'CHSL-2026-T1',
        title: 'Combined Higher Secondary (10+2) Level Examination, 2026',
        post_name: 'Lower Division Clerk (LDC) / DEO',
        duration_mins: 60,
        total_questions: 100,
        total_marks: 200.00,
        positive_marks: 2.00,
        negative_marks: 0.50,
        exam_date: '2026-10-10',
        shift: 'Shift-2 (12:30 PM - 01:30 PM)',
        status: 'active'
      },
      {
        id: 3,
        exam_code: 'MTS-2026-T1',
        title: 'Multi-Tasking (Non-Technical) Staff & Havaldar Exam, 2026',
        post_name: 'MTS General / Havaldar',
        duration_mins: 60,
        total_questions: 90,
        total_marks: 270.00,
        positive_marks: 3.00,
        negative_marks: 1.00,
        exam_date: '2026-11-05',
        shift: 'Shift-1 (09:00 AM - 10:30 AM)',
        status: 'active'
      }
    ];
  }

  renderExamsTable();
}

function renderExamsTable() {
  const tbody = document.getElementById('exams-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  allExams.forEach((exam, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${idx + 1}</strong></td>
      <td><span class="badge bg-primary-subtle text-primary border px-2 py-1">${exam.exam_code}</span></td>
      <td>
        <strong>${exam.title}</strong><br>
        <small class="text-muted">${exam.post_name}</small>
      </td>
      <td>${exam.duration_mins} Min</td>
      <td>${exam.total_questions} Qs (${exam.total_marks} Marks)</td>
      <td>
        <small>${exam.exam_date || 'TBD'}</small><br>
        <span class="badge bg-light text-dark border">${exam.shift || 'Shift-1'}</span>
      </td>
      <td>
        <span class="badge ${exam.status === 'active' ? 'bg-success' : 'bg-secondary'}">
          ${exam.status.toUpperCase()}
        </span>
      </td>
      <td>
        <div class="btn-group btn-group-sm">
          <a href="index.html?exam=${exam.exam_code}" class="btn btn-outline-success" title="Preview Exam in CBT">
            Launch
          </a>
          <button class="btn btn-outline-danger" onclick="deleteExam('${exam.exam_code}')" title="Delete Test">
            Delete
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Update dashboard overview quick table
  const dashQuick = document.getElementById('dash-exams-quick');
  if (dashQuick) {
    dashQuick.innerHTML = allExams.slice(0, 5).map(e => `
      <tr>
        <td><strong>${e.exam_code}</strong></td>
        <td>${e.title}</td>
        <td><span class="badge ${e.status === 'active' ? 'bg-success' : 'bg-secondary'}">${e.status.toUpperCase()}</span></td>
      </tr>
    `).join('');
  }
}

/**
 * Handle Add New Test Modal Submission
 */
async function handleCreateNewTest(e) {
  e.preventDefault();

  const examCode = document.getElementById('new_exam_code').value.trim().toUpperCase();
  const title = document.getElementById('new_exam_title').value.trim();
  const postName = document.getElementById('new_exam_post').value.trim();
  const duration = parseInt(document.getElementById('new_exam_duration').value) || 60;
  const questions = parseInt(document.getElementById('new_exam_questions').value) || 100;
  const marks = parseFloat(document.getElementById('new_exam_marks').value) || 200.0;
  const pos = parseFloat(document.getElementById('new_exam_pos').value) || 2.0;
  const neg = parseFloat(document.getElementById('new_exam_neg').value) || 0.5;
  const examDate = document.getElementById('new_exam_date').value;
  const shift = document.getElementById('new_exam_shift').value;
  const status = document.getElementById('new_exam_status').value;
  const description = document.getElementById('new_exam_desc').value.trim();

  if (!examCode || !title || !postName) {
    alert('Please provide Exam Code, Title, and Post Category.');
    return;
  }

  const newExam = {
    id: Date.now(),
    exam_code: examCode,
    title: title,
    post_name: postName,
    duration_mins: duration,
    total_questions: questions,
    total_marks: marks,
    positive_marks: pos,
    negative_marks: neg,
    exam_date: examDate,
    shift: shift,
    status: status,
    description: description
  };

  // Try API
  try {
    const res = await fetch('api/exams.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExam)
    });
    if (res.ok) {
      console.log('Exam created in MySQL database.');
    }
  } catch (err) {
    console.log('API call skipped, saving to localStorage.');
  }

  // Update in memory and localStorage
  allExams.unshift(newExam);
  const localTests = JSON.parse(localStorage.getItem('ssc_custom_exams') || '[]');
  localTests.unshift(newExam);
  localStorage.setItem('ssc_custom_exams', JSON.stringify(localTests));

  renderExamsTable();
  updateDashboardMetrics();

  // Close Bootstrap modal
  const modalEl = document.getElementById('modalAddTest');
  if (modalEl && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  alert(`🎉 New Examination [${examCode}] created successfully! Candidates can now apply for this test from the Admission Form.`);
  e.target.reset();
}

function deleteExam(examCode) {
  if (confirm(`Are you sure you want to delete examination [${examCode}]?`)) {
    allExams = allExams.filter(e => e.exam_code !== examCode);
    const localTests = JSON.parse(localStorage.getItem('ssc_custom_exams') || '[]').filter(e => e.exam_code !== examCode);
    localStorage.setItem('ssc_custom_exams', JSON.stringify(localTests));
    renderExamsTable();
    updateDashboardMetrics();
  }
}

/**
 * 2. LOAD & MANAGE CANDIDATE ADMISSIONS
 */
async function loadAdmissions() {
  try {
    const res = await fetch('api/admissions.php');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        allAdmissions = json.data;
      }
    }
  } catch (e) {
    console.log('Fetching admissions from local storage.');
  }

  // Merge with localStorage admissions
  const localAdmissions = JSON.parse(localStorage.getItem('ssc_admissions') || '[]');
  if (localAdmissions.length > 0) {
    const map = new Map();
    allAdmissions.forEach(a => map.set(a.roll_no, a));
    localAdmissions.forEach(a => map.set(a.roll_no, a));
    allAdmissions = Array.from(map.values());
  }

  if (allAdmissions.length === 0) {
    allAdmissions = [
      {
        id: 1,
        registration_no: '10002498211',
        roll_no: '2201048291',
        password: '15082002',
        full_name: 'ANURAG SHARMA',
        father_name: 'RAMESH SHARMA',
        dob: '2002-08-15',
        gender: 'Male',
        category: 'UR',
        email: 'anurag.sharma@example.com',
        mobile: '9876543210',
        exam_code: 'CGL-2026-T1',
        exam_center: 'iON Digital Zone iDZ 1, Sector 62, Noida',
        system_node: 'C024 (Lab-02)',
        status: 'Admitted',
        created_at: new Date().toISOString()
      }
    ];
  }

  renderAdmissionsTable(allAdmissions);
}

function renderAdmissionsTable(admissionsList) {
  const tbody = document.getElementById('admissions-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  admissionsList.forEach((cand, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${idx + 1}</strong></td>
      <td>
        <span class="badge bg-danger-subtle text-danger border fw-bold">${cand.roll_no}</span><br>
        <small class="text-muted">Reg: ${cand.registration_no}</small>
      </td>
      <td>
        <strong>${cand.full_name}</strong><br>
        <small class="text-muted">S/D of ${cand.father_name}</small>
      </td>
      <td>
        ${cand.dob}<br>
        <span class="badge bg-light text-secondary border">${cand.gender} &bull; ${cand.category}</span>
      </td>
      <td>
        <span class="badge bg-info-subtle text-info border">${cand.exam_code}</span><br>
        <small class="text-muted">${cand.system_node || 'C024'}</small>
      </td>
      <td>
        <small class="d-block text-truncate" style="max-width: 200px;" title="${cand.exam_center}">
          ${cand.exam_center}
        </small>
      </td>
      <td>
        <span class="badge bg-success">Admitted</span>
      </td>
      <td>
        <div class="btn-group btn-group-sm">
          <a href="admission.html?roll=${cand.roll_no}" target="_blank" class="btn btn-outline-primary" title="View / Print e-Admit Card">
            🖨️ Admit Card
          </a>
          <button class="btn btn-outline-danger" onclick="deleteAdmission('${cand.roll_no}')" title="Delete Admission">
            &times;
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterAdmissions(keyword) {
  const q = keyword.toLowerCase().trim();
  if (!q) {
    renderAdmissionsTable(allAdmissions);
    return;
  }
  const filtered = allAdmissions.filter(c => 
    c.full_name.toLowerCase().includes(q) ||
    c.roll_no.includes(q) ||
    c.registration_no.includes(q) ||
    c.exam_code.toLowerCase().includes(q)
  );
  renderAdmissionsTable(filtered);
}

function deleteAdmission(rollNo) {
  if (confirm(`Remove admission record for Roll No: ${rollNo}?`)) {
    allAdmissions = allAdmissions.filter(a => a.roll_no !== rollNo);
    localStorage.setItem('ssc_admissions', JSON.stringify(allAdmissions));
    renderAdmissionsTable(allAdmissions);
    updateDashboardMetrics();
  }
}

/**
 * 3. LOAD CBT EXAM RESULTS
 */
async function loadResults() {
  try {
    const res = await fetch('api/results.php');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        allResults = json.data;
      }
    }
  } catch (e) {
    console.log('Loading results from localStorage');
  }

  const localRes = JSON.parse(localStorage.getItem('ssc_exam_results') || '[]');
  if (localRes.length > 0) {
    allResults = [...localRes, ...allResults];
  }

  renderResultsTable();
}

function renderResultsTable() {
  const tbody = document.getElementById('results-table-body');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (allResults.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No candidate CBT attempts recorded yet. Take a test to see results here!</td></tr>`;
    return;
  }

  allResults.forEach((res, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><strong>${res.roll_no}</strong></td>
      <td>${res.candidate_name || 'ANURAG SHARMA'}</td>
      <td><span class="badge bg-primary-subtle text-primary border">${res.exam_code || 'CGL-2026-T1'}</span></td>
      <td><strong class="text-success fs-6">${res.total_score}</strong> / 200</td>
      <td>${res.correct_count} ✔ | ${res.wrong_count} ✖</td>
      <td><span class="badge bg-info-subtle text-info">${res.accuracy_rate}%</span></td>
      <td><small class="text-muted">${res.submitted_at || new Date().toLocaleString()}</small></td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * 4. DASHBOARD COUNTERS
 */
function updateDashboardMetrics() {
  const elExams = document.getElementById('stat-total-exams');
  const elAdmissions = document.getElementById('stat-total-admissions');
  const elQuestions = document.getElementById('stat-total-questions');
  const elAttempts = document.getElementById('stat-total-attempts');

  if (elExams) elExams.textContent = allExams.length;
  if (elAdmissions) elAdmissions.textContent = allAdmissions.length;
  if (elQuestions) elQuestions.textContent = 100 * Math.max(1, allExams.length);
  if (elAttempts) elAttempts.textContent = allResults.length;
}

/**
 * Export Admissions Data to CSV file
 */
function exportAdmissionsCSV() {
  if (allAdmissions.length === 0) {
    alert('No admission records to export.');
    return;
  }

  let csv = 'Roll_No,Registration_No,Candidate_Name,Father_Name,DOB,Gender,Category,Email,Mobile,Exam_Code,Exam_Center,System_Node\n';
  allAdmissions.forEach(c => {
    csv += `"${c.roll_no}","${c.registration_no}","${c.full_name}","${c.father_name}","${c.dob}","${c.gender}","${c.category}","${c.email}","${c.mobile}","${c.exam_code}","${c.exam_center}","${c.system_node}"\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `SSC_Admissions_Export_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
