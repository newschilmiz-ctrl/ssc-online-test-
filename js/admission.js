/**
 * Staff Selection Commission (SSC) Admission & Admit Card Controller
 * File: js/admission.js
 */

const DEFAULT_EXAMS = [
  {
    exam_code: 'CGL-2026-T1',
    title: 'Combined Graduate Level Examination, 2026 (Tier-I)',
    post_name: 'Assistant Section Officer / Inspector / Sub-Inspector',
    exam_date: '2026-09-15',
    shift: 'Shift-1 (09:00 AM - 10:00 AM)',
    duration_mins: 60,
    total_questions: 100,
    total_marks: 200.00
  },
  {
    exam_code: 'CHSL-2026-T1',
    title: 'Combined Higher Secondary (10+2) Level Examination, 2026',
    post_name: 'Lower Division Clerk (LDC) / Junior Secretariat Assistant (JSA)',
    exam_date: '2026-10-10',
    shift: 'Shift-2 (12:30 PM - 01:30 PM)',
    duration_mins: 60,
    total_questions: 100,
    total_marks: 200.00
  },
  {
    exam_code: 'MTS-2026-T1',
    title: 'Multi-Tasking (Non-Technical) Staff & Havaldar Exam, 2026',
    post_name: 'MTS General / Havaldar (CBIC & CBN)',
    exam_date: '2026-11-05',
    shift: 'Shift-1 (09:00 AM - 10:30 AM)',
    duration_mins: 60,
    total_questions: 90,
    total_marks: 270.00
  },
  {
    exam_code: 'CPO-2026-T1',
    title: 'Sub-Inspector in Delhi Police and CAPFs Exam, 2026',
    post_name: 'Sub-Inspector (Executive / GD)',
    exam_date: '2026-12-01',
    shift: 'Shift-1 (10:00 AM - 12:00 PM)',
    duration_mins: 120,
    total_questions: 200,
    total_marks: 200.00
  }
];

let availableExams = [];
let candidatePhotoBase64 = null;
let candidateSignBase64 = null;

document.addEventListener('DOMContentLoaded', () => {
  loadExamsList();
  setupUploadPreviews();
  checkUrlParamsForAdmitCard();
});

/**
 * Load available examinations from backend API or local storage
 */
async function loadExamsList() {
  const select = document.getElementById('exam_code');
  if (!select) return;

  try {
    const res = await fetch('api/exams.php?active_only=1');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data && json.data.length > 0) {
        availableExams = json.data;
      }
    }
  } catch (e) {
    console.log('Using local/cached exams list.');
  }

  // Check localStorage for any tests added via Admin Panel
  const localTests = JSON.parse(localStorage.getItem('ssc_custom_exams') || '[]');
  if (localTests && localTests.length > 0) {
    availableExams = [...localTests, ...(availableExams.length ? availableExams : DEFAULT_EXAMS)];
  } else if (!availableExams.length) {
    availableExams = DEFAULT_EXAMS;
  }

  // Deduplicate by exam_code
  const seen = new Set();
  availableExams = availableExams.filter(el => {
    const dup = seen.has(el.exam_code);
    seen.add(el.exam_code);
    return !dup;
  });

  select.innerHTML = '<option value="" disabled selected>-- Select Examination Post --</option>';
  availableExams.forEach(exam => {
    const opt = document.createElement('option');
    opt.value = exam.exam_code;
    opt.textContent = `${exam.title} [${exam.exam_code}]`;
    select.appendChild(opt);
  });
}

/**
 * When examination selection changes, auto-fill post details
 */
function handleExamChange(code) {
  const exam = availableExams.find(e => e.exam_code === code);
  const infoBox = document.getElementById('selected-exam-info');
  if (exam && infoBox) {
    infoBox.innerHTML = `
      <div class="alert alert-primary py-2 px-3 small mb-0">
        <strong>Exam Post:</strong> ${exam.post_name}<br>
        <strong>Duration:</strong> ${exam.duration_mins} Minutes | 
        <strong>Questions:</strong> ${exam.total_questions} | 
        <strong>Max Marks:</strong> ${exam.total_marks}<br>
        <strong>Scheduled Shift:</strong> ${exam.shift || 'Shift-1 (09:00 AM - 10:00 AM)'}
      </div>
    `;
    infoBox.style.display = 'block';
  }
}

/**
 * Image Upload and Base64 Preview handlers
 */
function setupUploadPreviews() {
  const photoInput = document.getElementById('photo_upload');
  const signInput = document.getElementById('sign_upload');

  if (photoInput) {
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          candidatePhotoBase64 = evt.target.result;
          const img = document.getElementById('photo_preview');
          if (img) img.src = candidatePhotoBase64;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (signInput) {
    signInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          candidateSignBase64 = evt.target.result;
          const img = document.getElementById('sign_preview');
          if (img) img.src = candidateSignBase64;
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

/**
 * Submit Admission Application Form
 */
async function submitAdmissionForm(e) {
  e.preventDefault();

  const fullName = document.getElementById('full_name').value.trim().toUpperCase();
  const fatherName = document.getElementById('father_name').value.trim().toUpperCase();
  const motherName = document.getElementById('mother_name').value.trim().toUpperCase();
  const dob = document.getElementById('dob').value;
  const gender = document.getElementById('gender').value;
  const category = document.getElementById('category').value;
  const email = document.getElementById('email').value.trim();
  const mobile = document.getElementById('mobile').value.trim();
  const aadhar = document.getElementById('aadhar_no').value.trim();
  const examCode = document.getElementById('exam_code').value;
  const examCenter = document.getElementById('exam_center').value;

  if (!fullName || !fatherName || !dob || !email || !mobile || !examCode || !examCenter) {
    alert('Please fill all mandatory fields marked with an asterisk (*).');
    return;
  }

  // Generate official SSC numbers
  const regNo = '1000' + Math.floor(1000000 + Math.random() * 9000000);
  const rollNo = '2201' + Math.floor(100000 + Math.random() * 900000);
  
  // Password is DOB DDMMYYYY
  const dobClean = dob.split('-').reverse().join('');
  const password = dobClean;

  const nodeNum = Math.floor(10 + Math.random() * 80);
  const labNum = Math.floor(1 + Math.random() * 8);
  const systemNode = `C0${nodeNum} (Lab-0${labNum})`;

  const selectedExam = availableExams.find(e => e.exam_code === examCode) || DEFAULT_EXAMS[0];

  const candidateData = {
    registration_no: regNo,
    roll_no: rollNo,
    password: password,
    full_name: fullName,
    father_name: fatherName,
    mother_name: motherName,
    dob: dob,
    gender: gender,
    category: category,
    email: email,
    mobile: mobile,
    aadhar_no: aadhar,
    exam_code: examCode,
    exam_title: selectedExam.title,
    exam_center: examCenter,
    system_node: systemNode,
    reporting_time: '07:30 AM',
    gate_closing_time: '08:30 AM',
    shift: selectedExam.shift || 'Shift-1 (09:00 AM - 10:00 AM)',
    photo_data: candidatePhotoBase64,
    signature_data: candidateSignBase64,
    status: 'Admitted',
    created_at: new Date().toISOString()
  };

  // 1. Try sending to PHP backend
  try {
    const res = await fetch('api/admissions.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(candidateData)
    });
    if (res.ok) {
      const json = await res.json();
      console.log('Admission saved in MySQL:', json);
    }
  } catch (err) {
    console.log('Backend API offline, persisting to localStorage.');
  }

  // 2. Persist in localStorage for instant offline access and Admin panel synchronization
  const localAdmissions = JSON.parse(localStorage.getItem('ssc_admissions') || '[]');
  localAdmissions.unshift(candidateData);
  localStorage.setItem('ssc_admissions', JSON.stringify(localAdmissions));

  // Store active candidate for CBT exam
  localStorage.setItem('ssc_active_candidate', JSON.stringify(candidateData));

  // Display Admit Card
  renderAdmitCard(candidateData);
}

/**
 * Render Official SSC e-Admission Certificate (Admit Card)
 */
function renderAdmitCard(cand) {
  const formWrap = document.getElementById('admission-form-wrapper');
  const admitWrap = document.getElementById('admit-card-wrapper');

  if (formWrap) formWrap.style.display = 'none';
  if (admitWrap) admitWrap.style.display = 'block';

  document.getElementById('admit-roll').textContent = cand.roll_no;
  document.getElementById('admit-reg').textContent = cand.registration_no;
  document.getElementById('admit-pwd').textContent = cand.password;
  document.getElementById('admit-name').textContent = cand.full_name;
  document.getElementById('admit-fname').textContent = cand.father_name;
  document.getElementById('admit-mname').textContent = cand.mother_name || '--';
  document.getElementById('admit-dob').textContent = cand.dob;
  document.getElementById('admit-gender').textContent = cand.gender;
  document.getElementById('admit-cat').textContent = cand.category;
  document.getElementById('admit-exam-title').textContent = cand.exam_title || cand.exam_code;
  document.getElementById('admit-center').textContent = cand.exam_center;
  document.getElementById('admit-shift').textContent = cand.shift || 'Shift-1 (09:00 AM - 10:00 AM)';
  document.getElementById('admit-reporting').textContent = cand.reporting_time || '07:30 AM';
  document.getElementById('admit-gate-close').textContent = cand.gate_closing_time || '08:30 AM';
  document.getElementById('admit-system-node').textContent = cand.system_node;
  document.getElementById('admit-barcode-display').textContent = `*SSC-${cand.roll_no}*`;

  // Photo & Signature
  const photoEl = document.getElementById('admit-photo');
  const signEl = document.getElementById('admit-sign');

  if (cand.photo_data && photoEl) {
    photoEl.src = cand.photo_data;
  }
  if (cand.signature_data && signEl) {
    signEl.src = cand.signature_data;
  }

  // Setup Launch CBT Exam button with this candidate's credentials
  const btnLaunch = document.getElementById('btn-launch-cbt');
  if (btnLaunch) {
    btnLaunch.onclick = () => {
      // Save credentials for CBT login page
      localStorage.setItem('ssc_cbt_autofill', JSON.stringify({
        roll_no: cand.roll_no,
        password: cand.password,
        name: cand.full_name,
        exam_code: cand.exam_code,
        system_node: cand.system_node
      }));
      window.location.href = `index.html?roll=${cand.roll_no}&name=${encodeURIComponent(cand.full_name)}&node=${encodeURIComponent(cand.system_node)}`;
    };
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Check URL query parameters (e.g. ?roll=2201048291 to view existing admit card)
 */
function checkUrlParamsForAdmitCard() {
  const urlParams = new URLSearchParams(window.location.search);
  const roll = urlParams.get('roll');
  const reg = urlParams.get('reg');

  if (roll || reg) {
    searchAndShowAdmitCard(roll, reg);
  }
}

/**
 * Search candidate admission by Roll No or Registration No
 */
async function searchAndShowAdmitCard(roll, reg) {
  // Check localStorage first
  const admissions = JSON.parse(localStorage.getItem('ssc_admissions') || '[]');
  let found = admissions.find(a => (roll && a.roll_no === roll) || (reg && a.registration_no === reg));

  if (!found) {
    // Check demo student
    if (roll === '2201048291' || reg === '10002498211') {
      found = {
        registration_no: '10002498211',
        roll_no: '2201048291',
        password: '15082002',
        full_name: 'ANURAG SHARMA',
        father_name: 'RAMESH SHARMA',
        mother_name: 'SUNITA SHARMA',
        dob: '2002-08-15',
        gender: 'Male',
        category: 'UR',
        exam_code: 'CGL-2026-T1',
        exam_title: 'Combined Graduate Level Examination, 2026 (Tier-I)',
        exam_center: 'iON Digital Zone iDZ 1, Sector 62, Noida, Uttar Pradesh - 201309',
        system_node: 'C024 (Lab-02)',
        shift: 'Shift-1 (09:00 AM - 10:00 AM)',
        reporting_time: '07:30 AM',
        gate_closing_time: '08:30 AM'
      };
    }
  }

  if (found) {
    renderAdmitCard(found);
  }
}

function showAdmissionFormAgain() {
  const formWrap = document.getElementById('admission-form-wrapper');
  const admitWrap = document.getElementById('admit-card-wrapper');
  if (formWrap) formWrap.style.display = 'block';
  if (admitWrap) admitWrap.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
