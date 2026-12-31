/**
 * SSC CBT (Eduquity / cbexams Pattern) Online Examination Engine
 * Controller & Interactive Application Logic
 */

function getExamData() {
  if (typeof window !== 'undefined' && window.SSC_EXAM_DATA) {
    return window.SSC_EXAM_DATA;
  }
  if (typeof SSC_EXAM_DATA !== 'undefined') {
    return SSC_EXAM_DATA;
  }
  return null;
}

// Application State
var AppState = {
  currentSectionIndex: 0,
  currentQuestionIndex: 0,
  language: 'en', // 'en' or 'hi'
  responses: {}, // { [questionId]: { status: 'not-visited' | 'not-answered' | 'answered' | 'marked' | 'ans-marked', selectedOption: number | null } }
  timerSeconds: 3600, // 60 minutes
  timerInterval: null,
  paletteSide: 'left', // 'left' (Eduquity) or 'right' (TCS)
  examSubmitted: false,
  filteredSolutionType: 'all'
};

// Initialize Application on Page Load
document.addEventListener('DOMContentLoaded', () => {
  initTestState();
  loadCandidateAdmissionAutofill();
});

function loadCandidateAdmissionAutofill() {
  const urlParams = new URLSearchParams(window.location.search);
  const roll = urlParams.get('roll');
  const name = urlParams.get('name');
  const node = urlParams.get('node');

  const autofill = JSON.parse(localStorage.getItem('ssc_cbt_autofill') || 'null');
  const activeCand = JSON.parse(localStorage.getItem('ssc_active_candidate') || 'null');

  const candidateRoll = roll || autofill?.roll_no || activeCand?.roll_no;
  const candidateName = name || autofill?.name || activeCand?.full_name;
  const candidateNode = node || autofill?.system_node || activeCand?.system_node;
  const candidatePwd = autofill?.password || activeCand?.password;

  if (candidateRoll) {
    const elRoll = document.getElementById('cand-roll');
    const elDispRoll = document.getElementById('cand-display-roll');
    const elResRoll = document.getElementById('res-cand-roll');
    if (elRoll) elRoll.value = candidateRoll;
    if (elDispRoll) elDispRoll.textContent = candidateRoll;
    if (elResRoll) elResRoll.textContent = candidateRoll;
  }
  if (candidatePwd) {
    const elPwd = document.getElementById('cand-pwd');
    if (elPwd) elPwd.value = candidatePwd;
  }
  if (candidateName) {
    const elNameInput = document.getElementById('cand-name-input');
    const elDispName = document.getElementById('cand-display-name');
    const elResName = document.getElementById('res-cand-name');
    if (elNameInput) elNameInput.value = candidateName;
    if (elDispName) elDispName.textContent = candidateName;
    if (elResName) elResName.textContent = candidateName;
  }
  if (candidateNode) {
    const nodeEls = document.querySelectorAll('.system-node-banner span, .cand-meta div:last-child span');
    nodeEls.forEach(el => {
      if (el.textContent.includes('C0') || el.textContent.includes('Lab')) {
        el.textContent = candidateNode;
      }
    });
  }
  if (activeCand && activeCand.photo_data) {
    const photoFrame = document.querySelector('.cand-photo-frame');
    if (photoFrame) {
      photoFrame.innerHTML = `<img src="${activeCand.photo_data}" alt="Candidate Photo" style="width:100%; height:100%; object-fit:cover; border-radius:3px;">`;
    }
  }
}

/**
 * Initialize responses state structure for all 100 questions
 */
function initTestState() {
  AppState.responses = {};
  if (getExamData() && getExamData().sections) {
    getExamData().sections.forEach(section => {
      section.questions.forEach(q => {
        AppState.responses[q.id] = {
          status: 'not-visited',
          selectedOption: null
        };
      });
    });
  }
}

/**
 * Screen Transitions
 */
function showScreen(screenId) {
  document.querySelectorAll('.screen-container').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
}

function goToInstructions() {
  showScreen('instructions-screen');
}

function toggleDeclaration(checkbox) {
  const btn = document.getElementById('btn-begin-test');
  if (btn) {
    btn.disabled = !checkbox.checked;
  }
}

/**
 * Start the CBT Exam session
 */
function startCbtTest() {
  if (!AppState.responses || Object.keys(AppState.responses).length === 0) {
    initTestState();
  }
  // Capture preferred language from instructions dropdown
  const defaultLangSelect = document.getElementById('default-lang');
  if (defaultLangSelect) {
    AppState.language = defaultLangSelect.value;
  }

  // Update question dropdown default
  const qLangDropdown = document.getElementById('q-lang-dropdown');
  if (qLangDropdown) {
    qLangDropdown.value = AppState.language;
  }

  showScreen('cbt-screen');
  startExamTimer();
  renderSectionTabs();
  
  // Set first question of first section as visited/not-answered
  const firstQ = getCurrentQuestion();
  if (firstQ && AppState.responses[firstQ.id].status === 'not-visited') {
    AppState.responses[firstQ.id].status = 'not-answered';
  }

  renderQuestionPalette();
  renderCurrentQuestion();
  updateLegendCounts();
}

/**
 * Timer management (60-minute countdown)
 */
function startExamTimer() {
  clearInterval(AppState.timerInterval);
  const timerClock = document.getElementById('timer-clock');
  const timerBox = document.getElementById('timer-display');

  function updateClockDisplay() {
    const mins = Math.floor(AppState.timerSeconds / 60);
    const secs = AppState.timerSeconds % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    
    if (timerClock) {
      timerClock.textContent = formatted;
    }

    // Color indicators
    if (timerBox) {
      if (AppState.timerSeconds <= 120) {
        timerBox.className = 'timer-box timer-danger';
      } else if (AppState.timerSeconds <= 600) {
        timerBox.className = 'timer-box timer-warning';
      } else {
        timerBox.className = 'timer-box';
      }
    }

    if (AppState.timerSeconds <= 0) {
      clearInterval(AppState.timerInterval);
      alert('Examination Time is over! Your answers are being submitted automatically.');
      confirmFinalSubmit();
    } else {
      AppState.timerSeconds--;
    }
  }

  updateClockDisplay();
  AppState.timerInterval = setInterval(updateClockDisplay, 1000);
}

/**
 * Section & Question Navigation
 */
function getCurrentSection() {
  return getExamData().sections[AppState.currentSectionIndex];
}

function getCurrentQuestion() {
  const section = getCurrentSection();
  if (section && section.questions) {
    return section.questions[AppState.currentQuestionIndex];
  }
  return null;
}

function renderSectionTabs() {
  const container = document.getElementById('section-tabs-container');
  if (!container) return;

  container.innerHTML = '';
  getExamData().sections.forEach((sec, idx) => {
    // Count answered in this section
    const answeredCount = sec.questions.filter(q => {
      const resp = AppState.responses[q.id];
      return resp && (resp.status === 'answered' || resp.status === 'ans-marked');
    }).length;

    const btn = document.createElement('button');
    btn.className = `section-tab-btn ${idx === AppState.currentSectionIndex ? 'active' : ''}`;
    btn.innerHTML = `
      <span>${sec.shortName}</span>
      <span class="tab-badge" title="Answered in this section">${answeredCount}/${sec.questions.length}</span>
    `;
    btn.onclick = () => switchSection(idx);
    container.appendChild(btn);
  });
}

function switchSection(sectionIndex) {
  if (sectionIndex === AppState.currentSectionIndex) return;

  // Mark current question as not-answered if left without answer or mark
  const currQ = getCurrentQuestion();
  if (currQ && AppState.responses[currQ.id].status === 'not-visited') {
    AppState.responses[currQ.id].status = 'not-answered';
  }

  AppState.currentSectionIndex = sectionIndex;
  AppState.currentQuestionIndex = 0; // jump to first question of new section

  const newQ = getCurrentQuestion();
  if (newQ && AppState.responses[newQ.id].status === 'not-visited') {
    AppState.responses[newQ.id].status = 'not-answered';
  }

  renderSectionTabs();
  renderQuestionPalette();
  renderCurrentQuestion();
  updateLegendCounts();
}

/**
 * Render Question Palette Grid
 */
function renderQuestionPalette() {
  const section = getCurrentSection();
  const grid = document.getElementById('question-numbers-grid');
  const sectionTitlePal = document.getElementById('current-section-title-palette');
  const sectionBadge = document.getElementById('palette-section-badge');
  const sectionQCount = document.getElementById('section-q-count');

  if (!section || !grid) return;

  if (sectionTitlePal) sectionTitlePal.textContent = section.shortName;
  if (sectionBadge) sectionBadge.textContent = `Part-${String.fromCharCode(65 + AppState.currentSectionIndex)}`;
  if (sectionQCount) sectionQCount.textContent = `${section.questions.length} Questions`;

  grid.innerHTML = '';

  section.questions.forEach((q, idx) => {
    const btn = document.createElement('button');
    const resp = AppState.responses[q.id] || { status: 'not-visited' };
    const isCurrent = (idx === AppState.currentQuestionIndex);

    btn.className = `q-palette-btn ${resp.status} ${isCurrent ? 'current-q' : ''}`;
    btn.textContent = q.id;
    btn.title = `Question ${q.id}: ${resp.status.replace('-', ' ')}`;
    btn.onclick = () => jumpToQuestion(idx);

    grid.appendChild(btn);
  });
}

/**
 * Jump to a specific question in current section
 */
function jumpToQuestion(qIndex) {
  const currQ = getCurrentQuestion();
  if (currQ && AppState.responses[currQ.id].status === 'not-visited') {
    AppState.responses[currQ.id].status = 'not-answered';
  }

  AppState.currentQuestionIndex = qIndex;
  const targetQ = getCurrentQuestion();
  if (targetQ && AppState.responses[targetQ.id].status === 'not-visited') {
    AppState.responses[targetQ.id].status = 'not-answered';
  }

  renderQuestionPalette();
  renderCurrentQuestion();
  updateLegendCounts();
}

/**
 * Render Current Question View
 */
function renderCurrentQuestion() {
  const q = getCurrentQuestion();
  const section = getCurrentSection();
  if (!q) return;

  const lang = AppState.language;
  const qData = q[lang] || q['en'];

  // Update Question Headers
  const qTitleLabel = document.getElementById('q-title-label');
  const qSectionSubname = document.getElementById('q-section-subname');
  const qTextContent = document.getElementById('question-text-content');
  const optionsContainer = document.getElementById('options-container');
  const qLangDropdown = document.getElementById('q-lang-dropdown');

  if (qTitleLabel) qTitleLabel.textContent = `Question No. ${q.id}`;
  if (qSectionSubname) qSectionSubname.textContent = `Part-${String.fromCharCode(65 + AppState.currentSectionIndex)}: ${section.shortName}`;
  if (qLangDropdown) qLangDropdown.value = lang;

  // Render question prompt
  if (qTextContent) {
    qTextContent.innerHTML = qData.question;
  }

  // Render options
  if (optionsContainer) {
    optionsContainer.innerHTML = '';
    const userResp = AppState.responses[q.id];
    const letters = ['A', 'B', 'C', 'D'];

    qData.options.forEach((optText, optIdx) => {
      const isSelected = (userResp && userResp.selectedOption === optIdx);
      const optDiv = document.createElement('div');
      optDiv.className = `option-item ${isSelected ? 'selected' : ''}`;
      optDiv.onclick = () => handleSelectOption(optIdx);

      optDiv.innerHTML = `
        <input type="radio" class="option-radio" name="cbt_option" ${isSelected ? 'checked' : ''} onclick="event.stopPropagation(); handleSelectOption(${optIdx});">
        <span class="option-letter">(${letters[optIdx]})</span>
        <span class="option-text">${optText}</span>
      `;
      optionsContainer.appendChild(optDiv);
    });
  }
}

/**
 * Handle user selecting an option
 */
function handleSelectOption(optionIndex) {
  const q = getCurrentQuestion();
  if (!q) return;

  AppState.responses[q.id].selectedOption = optionIndex;
  renderCurrentQuestion();
}

/**
 * Save & Next Button Action
 */
function handleSaveAndNext() {
  const q = getCurrentQuestion();
  if (!q) return;

  const resp = AppState.responses[q.id];
  if (resp.selectedOption !== null && resp.selectedOption !== undefined) {
    resp.status = 'answered';
  } else {
    resp.status = 'not-answered';
  }

  advanceToNextQuestion();
}

/**
 * Mark for Review & Next Button Action
 */
function handleMarkForReview() {
  const q = getCurrentQuestion();
  if (!q) return;

  const resp = AppState.responses[q.id];
  if (resp.selectedOption !== null && resp.selectedOption !== undefined) {
    resp.status = 'ans-marked';
  } else {
    resp.status = 'marked';
  }

  advanceToNextQuestion();
}

/**
 * Clear Response Button Action
 */
function handleClearResponse() {
  const q = getCurrentQuestion();
  if (!q) return;

  AppState.responses[q.id].selectedOption = null;
  AppState.responses[q.id].status = 'not-answered';

  renderCurrentQuestion();
  renderQuestionPalette();
  renderSectionTabs();
  updateLegendCounts();
}

/**
 * Previous Question Button Action
 */
function handlePreviousQuestion() {
  if (AppState.currentQuestionIndex > 0) {
    jumpToQuestion(AppState.currentQuestionIndex - 1);
  } else if (AppState.currentSectionIndex > 0) {
    // Jump to last question of previous section
    AppState.currentSectionIndex--;
    const prevSec = getCurrentSection();
    AppState.currentQuestionIndex = prevSec.questions.length - 1;
    
    renderSectionTabs();
    renderQuestionPalette();
    renderCurrentQuestion();
    updateLegendCounts();
  }
}

/**
 * Helper to advance to next question or next section
 */
function advanceToNextQuestion() {
  const section = getCurrentSection();
  if (AppState.currentQuestionIndex < section.questions.length - 1) {
    AppState.currentQuestionIndex++;
  } else if (AppState.currentSectionIndex < getExamData().sections.length - 1) {
    // Advance to next section automatically
    AppState.currentSectionIndex++;
    AppState.currentQuestionIndex = 0;
  } else {
    // Reached the end of exam!
    alert('You have reached the end of the test. You can review your answers or submit your examination.');
  }

  const nextQ = getCurrentQuestion();
  if (nextQ && AppState.responses[nextQ.id].status === 'not-visited') {
    nextQ && (AppState.responses[nextQ.id].status = 'not-answered');
  }

  renderSectionTabs();
  renderQuestionPalette();
  renderCurrentQuestion();
  updateLegendCounts();
}

/**
 * Update the Question Palette Status Legend Counters
 */
function updateLegendCounts() {
  const section = getCurrentSection();
  if (!section) return;

  let answered = 0;
  let notAnswered = 0;
  let notVisited = 0;
  let marked = 0;
  let ansMarked = 0;

  section.questions.forEach(q => {
    const status = AppState.responses[q.id]?.status || 'not-visited';
    if (status === 'answered') answered++;
    else if (status === 'not-answered') notAnswered++;
    else if (status === 'not-visited') notVisited++;
    else if (status === 'marked') marked++;
    else if (status === 'ans-marked') ansMarked++;
  });

  const elAns = document.getElementById('legend-answered-badge');
  const elNotAns = document.getElementById('legend-not-answered-badge');
  const elNotVis = document.getElementById('legend-not-visited-badge');
  const elMarked = document.getElementById('legend-marked-badge');
  const elAnsMarked = document.getElementById('legend-ans-marked-badge');

  if (elAns) elAns.textContent = answered;
  if (elNotAns) elNotAns.textContent = notAnswered;
  if (elNotVis) elNotVis.textContent = notVisited;
  if (elMarked) elMarked.textContent = marked;
  if (elAnsMarked) elAnsMarked.textContent = ansMarked;

  // Update overall answered counter in top sub-bar (Eduquity signature)
  if (getExamData() && getExamData().sections) {
    let grandAns = 0;
    getExamData().sections.forEach(s => {
      s.questions.forEach(q => {
        const st = AppState.responses[q.id]?.status;
        if (st === 'answered' || st === 'ans-marked') grandAns++;
      });
    });
    const totalAnsEl = document.getElementById('total-answered-counter');
    if (totalAnsEl) totalAnsEl.textContent = grandAns;
  }
}

/**
 * Change Question Language View (English <-> Hindi)
 */
function changeQuestionLanguage(lang) {
  AppState.language = lang;
  renderCurrentQuestion();
}

/**
 * Toggle Question Palette Side (Eduquity Left vs TCS Right)
 */
function togglePaletteSide() {
  const main = document.getElementById('main-content-area');
  const label = document.getElementById('palette-side-label');
  if (!main) return;

  if (AppState.paletteSide === 'left') {
    AppState.paletteSide = 'right';
    main.classList.remove('palette-left');
    main.classList.add('palette-right');
    if (label) label.textContent = 'Palette: Right';
  } else {
    AppState.paletteSide = 'left';
    main.classList.remove('palette-right');
    main.classList.add('palette-left');
    if (label) label.textContent = 'Palette: Left';
  }
}

/**
 * Font Zoom Level Controls
 */
function setFontZoom(size) {
  document.body.classList.remove('zoom-sm', 'zoom-md', 'zoom-lg');
  document.body.classList.add(`zoom-${size}`);

  document.querySelectorAll('.zoom-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = Array.from(document.querySelectorAll('.zoom-btn')).find(b => b.textContent.toLowerCase().includes(size));
  if (activeBtn) activeBtn.classList.add('active');
}

/**
 * Toggle Fullscreen View
 */
function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
}

/**
 * Modal Handlers
 */
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
    const modalInst = bootstrap.Modal.getOrCreateInstance(el);
    modalInst.show();
  } else {
    el.classList.add('show');
    el.style.display = 'block';
  }
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
    const modalInst = bootstrap.Modal.getInstance(el);
    if (modalInst) {
      modalInst.hide();
    }
  } else {
    el.classList.remove('show');
    el.style.display = 'none';
  }
}

function openInstructionsModal() {
  openModal('modal-instructions');
}

function openQuestionPaperModal() {
  const modalContent = document.getElementById('qp-modal-content');
  if (!modalContent) return;

  let html = '';
  getExamData().sections.forEach((sec, sIdx) => {
    html += `
      <div style="background:#1e3a8a; color:#fff; padding:8px 12px; margin-top:${sIdx > 0 ? '20px' : '0'}; border-radius:4px; font-weight:700;">
        Part-${String.fromCharCode(65 + sIdx)}: ${sec.name}
      </div>
    `;

    sec.questions.forEach(q => {
      const qText = (q[AppState.language] || q['en']).question;
      const options = (q[AppState.language] || q['en']).options;
      const resp = AppState.responses[q.id];

      html += `
        <div style="border:1px solid #e2e8f0; padding:12px; margin-top:10px; border-radius:4px; background:#fff;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:12px; font-weight:700;">
            <span style="color:#1e3a8a;">Question No. ${q.id}</span>
            <span class="cbt-badge ${resp.status}" style="font-size:10px; height:20px; width:22px;">${q.id}</span>
          </div>
          <div style="font-size:13.5px; margin-bottom:8px;">${qText}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:12px; color:#475569;">
            ${options.map((opt, oIdx) => `<div>(${['A','B','C','D'][oIdx]}) ${opt}</div>`).join('')}
          </div>
        </div>
      `;
    });
  });

  modalContent.innerHTML = html;
  openModal('modal-question-paper');
}

function openSubmitModal() {
  const tbody = document.getElementById('exam-summary-tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  let grandTotal = 0, grandAns = 0, grandNotAns = 0, grandMarked = 0, grandAnsMarked = 0, grandNotVis = 0;

  getExamData().sections.forEach((sec, sIdx) => {
    let ans = 0, notAns = 0, marked = 0, ansMarked = 0, notVis = 0;

    sec.questions.forEach(q => {
      const st = AppState.responses[q.id].status;
      if (st === 'answered') ans++;
      else if (st === 'not-answered') notAns++;
      else if (st === 'marked') marked++;
      else if (st === 'ans-marked') ansMarked++;
      else notVis++;
    });

    grandTotal += sec.questions.length;
    grandAns += ans;
    grandNotAns += notAns;
    grandMarked += marked;
    grandAnsMarked += ansMarked;
    grandNotVis += notVis;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="text-start fw-semibold">Part-${String.fromCharCode(65 + sIdx)}: ${sec.shortName}</td>
      <td>${sec.questions.length}</td>
      <td class="text-success fw-bold">${ans}</td>
      <td class="text-danger fw-bold">${notAns}</td>
      <td style="color:#8b5cf6; font-weight:bold;">${marked}</td>
      <td style="color:#8b5cf6; font-weight:bold;">${ansMarked}</td>
      <td class="text-muted">${notVis}</td>
    `;
    tbody.appendChild(tr);
  });

  // Grand total row
  const totalTr = document.createElement('tr');
  totalTr.className = 'table-secondary fw-bold';
  totalTr.innerHTML = `
    <td class="text-start">Total Examination</td>
    <td>${grandTotal}</td>
    <td class="text-success">${grandAns}</td>
    <td class="text-danger">${grandNotAns}</td>
    <td style="color:#8b5cf6;">${grandMarked}</td>
    <td style="color:#8b5cf6;">${grandAnsMarked}</td>
    <td class="text-muted">${grandNotVis}</td>
  `;
  tbody.appendChild(totalTr);

  openModal('modal-submit-exam');
}

/**
 * Final Examination Submission & Evaluation
 */
function confirmFinalSubmit() {
  clearInterval(AppState.timerInterval);
  closeModal('modal-submit-exam');
  AppState.examSubmitted = true;

  calculateAndRenderResults();
  showScreen('results-screen');
}

/**
 * Calculate Score, Accuracy, and render candidate response sheet
 */
function calculateAndRenderResults() {
  let totalScore = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  const sectionStats = [];

  getExamData().sections.forEach(sec => {
    let secCorrect = 0;
    let secWrong = 0;
    let secUnattempted = 0;

    sec.questions.forEach(q => {
      const resp = AppState.responses[q.id];
      const isAttempted = (resp.status === 'answered' || resp.status === 'ans-marked');

      if (isAttempted && resp.selectedOption !== null) {
        if (resp.selectedOption === q.answer) {
          secCorrect++;
          totalScore += getExamData().positiveMarks;
        } else {
          secWrong++;
          totalScore -= getExamData().negativeMarks;
        }
      } else {
        secUnattempted++;
      }
    });

    const secMarks = (secCorrect * getExamData().positiveMarks) - (secWrong * getExamData().negativeMarks);
    sectionStats.push({
      name: sec.shortName,
      total: sec.questions.length,
      attempted: secCorrect + secWrong,
      correct: secCorrect,
      wrong: secWrong,
      marks: secMarks
    });

    correctCount += secCorrect;
    wrongCount += secWrong;
    unattemptedCount += secUnattempted;
  });

  const attemptedCount = correctCount + wrongCount;
  const accuracy = attemptedCount > 0 ? ((correctCount / attemptedCount) * 100).toFixed(1) : 0;
  
  // Percentile calculation estimation based on normal SSC CGL distributions
  let percentile = 50.0;
  if (totalScore >= 160) percentile = 99.4;
  else if (totalScore >= 145) percentile = 97.2;
  else if (totalScore >= 130) percentile = 92.5;
  else if (totalScore >= 115) percentile = 84.1;
  else if (totalScore >= 95) percentile = 70.3;
  else if (totalScore >= 70) percentile = 52.8;
  else percentile = Math.max(10, (totalScore / 2).toFixed(1));

  // Render KPI cards
  const elScore = document.getElementById('res-total-score');
  const elCorrect = document.getElementById('res-correct-count');
  const elWrong = document.getElementById('res-wrong-count');
  const elUnattempted = document.getElementById('res-unattempted-count');
  const elAccuracy = document.getElementById('res-accuracy-rate');
  const elPercentile = document.getElementById('res-percentile-rank');

  if (elScore) elScore.textContent = `${totalScore.toFixed(2)} / 200`;
  if (elCorrect) elCorrect.textContent = correctCount;
  if (elWrong) elWrong.textContent = wrongCount;
  if (elUnattempted) elUnattempted.textContent = unattemptedCount;
  if (elAccuracy) elAccuracy.textContent = `${accuracy}%`;
  if (elPercentile) elPercentile.textContent = `${percentile} %ile`;

  // Render Sectional Breakdown Table
  const secTbody = document.getElementById('res-sectional-tbody');
  if (secTbody) {
    secTbody.innerHTML = '';
    sectionStats.forEach((s, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>Part-${String.fromCharCode(65 + idx)}: ${s.name}</td>
        <td>${s.total}</td>
        <td>${s.attempted}</td>
        <td style="color:#16a34a; font-weight:bold;">${s.correct}</td>
        <td style="color:#dc2626; font-weight:bold;">${s.wrong}</td>
        <td style="font-weight:bold; color:#1e3a8a;">${s.marks.toFixed(2)}</td>
      `;
      secTbody.appendChild(tr);
    });
  }

  // Save result to MySQL API and localStorage for Admin Panel
  const candRoll = document.getElementById('cand-roll')?.value || document.getElementById('cand-display-roll')?.textContent || '2201048291';
  const candName = document.getElementById('cand-display-name')?.textContent || 'ANURAG SHARMA';
  const examCode = 'CGL-2026-T1';

  const resCandName = document.getElementById('res-cand-name');
  const resCandRoll = document.getElementById('res-cand-roll');
  if (resCandName) resCandName.textContent = candName;
  if (resCandRoll) resCandRoll.textContent = candRoll;

  const resultRecord = {
    roll_no: candRoll,
    candidate_name: candName,
    exam_code: examCode,
    total_score: totalScore.toFixed(2),
    correct_count: correctCount,
    wrong_count: wrongCount,
    unattempted_count: unattemptedCount,
    accuracy_rate: accuracy,
    percentile: percentile,
    submitted_at: new Date().toLocaleString()
  };

  try {
    fetch('api/results.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resultRecord)
    }).catch(() => {});
  } catch (e) {}

  const localResults = JSON.parse(localStorage.getItem('ssc_exam_results') || '[]');
  localResults.unshift(resultRecord);
  localStorage.setItem('ssc_exam_results', JSON.stringify(localResults));

  // Render Solution Cards
  renderSolutionCards();
}

/**
 * Filter & Render Solutions Cards
 */
function filterSolutions(type) {
  AppState.filteredSolutionType = type;
  document.querySelectorAll('.btn-filter').forEach(btn => btn.classList.remove('active'));
  const activeBtn = Array.from(document.querySelectorAll('.btn-filter')).find(b => b.textContent.toLowerCase().includes(type));
  if (activeBtn) activeBtn.classList.add('active');

  renderSolutionCards();
}

function renderSolutionCards() {
  const container = document.getElementById('solutions-list-container');
  if (!container) return;

  const type = AppState.filteredSolutionType;
  let html = '';

  getExamData().sections.forEach((sec, sIdx) => {
    sec.questions.forEach(q => {
      const resp = AppState.responses[q.id];
      const isAttempted = (resp.status === 'answered' || resp.status === 'ans-marked');
      const isCorrect = (isAttempted && resp.selectedOption === q.answer);
      const isWrong = (isAttempted && resp.selectedOption !== q.answer);
      const isUnattempted = !isAttempted;
      const isMarked = (resp.status === 'marked' || resp.status === 'ans-marked');

      // Filter check
      if (type === 'correct' && !isCorrect) return;
      if (type === 'wrong' && !isWrong) return;
      if (type === 'unattempted' && !isUnattempted) return;
      if (type === 'marked' && !isMarked) return;

      const langData = q['hi'] || q['en'];
      const enData = q['en'];
      const letters = ['A', 'B', 'C', 'D'];

      let badgeClass = 'unattempted';
      let badgeLabel = 'Not Attempted';
      if (isCorrect) {
        badgeClass = 'correct';
        badgeLabel = 'Correct (+2.00)';
      } else if (isWrong) {
        badgeClass = 'wrong';
        badgeLabel = 'Incorrect (-0.50)';
      }

      html += `
        <div class="solution-card">
          <div class="solution-card-header">
            <div>
              <strong>Question ${q.id}</strong>
              <span style="color:#64748b; margin-left:8px;">(Part-${String.fromCharCode(65 + sIdx)}: ${sec.shortName})</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${isMarked ? '<span style="font-size:11px; color:#8b5cf6; font-weight:700;">★ Marked for Review</span>' : ''}
              <span class="solution-badge ${badgeClass}">${badgeLabel}</span>
            </div>
          </div>

          <div class="solution-body">
            <div style="font-size:14.5px; font-weight:600; margin-bottom:12px; color:#0f172a;">
              ${enData.question}
            </div>
            <div style="font-size:13px; color:#475569; margin-bottom:14px; font-style:italic;">
              ${langData.question}
            </div>

            <div class="sol-options-grid">
              ${enData.options.map((opt, oIdx) => {
                const isSelectedByUser = (resp.selectedOption === oIdx);
                const isRightOption = (q.answer === oIdx);
                let optClass = '';
                if (isRightOption) optClass = 'is-correct-ans';
                else if (isSelectedByUser && !isRightOption) optClass = 'is-user-ans-wrong';

                return `
                  <div class="sol-option ${optClass}">
                    <span><strong>(${letters[oIdx]})</strong> ${opt}</span>
                    <span style="font-size:12px; color:#64748b;">[${langData.options[oIdx]}]</span>
                    ${isRightOption ? '<span style="margin-left:auto; color:#16a34a; font-weight:bold;">✔ Correct Answer</span>' : ''}
                    ${isSelectedByUser && !isRightOption ? '<span style="margin-left:auto; color:#dc2626; font-weight:bold;">✖ Your Chosen Option</span>' : ''}
                    ${isSelectedByUser && isRightOption ? '<span style="margin-left:auto; color:#16a34a; font-weight:bold;">✔ Your Chosen Option</span>' : ''}
                  </div>
                `;
              }).join('')}
            </div>

            <div class="explanation-box">
              <strong>Detailed Explanation / विस्तृत व्याख्या:</strong><br>
              ${q.explanation}
            </div>
          </div>
        </div>
      `;
    });
  });

  if (!html) {
    html = `<div style="text-align:center; padding:40px; color:#64748b; background:#fff; border-radius:6px;">No questions match the selected filter.</div>`;
  }

  container.innerHTML = html;
}

/**
 * Restart the Test session from beginning
 */
function restartTest() {
  if (confirm('Do you want to re-attempt this SSC mock test? Your current attempt will be reset.')) {
    initTestState();
    AppState.timerSeconds = 3600;
    AppState.currentSectionIndex = 0;
    AppState.currentQuestionIndex = 0;
    AppState.examSubmitted = false;

    const chk = document.getElementById('agree-declaration');
    if (chk) chk.checked = false;
    const btn = document.getElementById('btn-begin-test');
    if (btn) btn.disabled = true;

    showScreen('login-screen');
  }
}

/**
 * Desktop Resolution & Keyboard Security Restrictions (Eduquity CBT Guidelines)
 */

function updateScreenWidthDisplay() {
  const w = window.innerWidth;
  const el = document.getElementById('current-screen-width');
  if (el) el.textContent = w;
}

function dismissDesktopWarning() {
  const overlay = document.getElementById('desktop-warning-overlay');
  if (overlay) overlay.classList.add('dismissed');
}

function showKeyboardWarning() {
  const toastEl = document.getElementById('keyboard-alert-toast');
  if (toastEl) {
    if (typeof bootstrap !== 'undefined' && bootstrap.Toast) {
      const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 });
      toast.show();
    } else {
      toastEl.classList.add('show');
      setTimeout(() => toastEl.classList.remove('show'), 3000);
    }
  }
}

// Window resize listener
window.addEventListener('resize', updateScreenWidthDisplay);
document.addEventListener('DOMContentLoaded', updateScreenWidthDisplay);

// Physical keyboard lock during exam session
window.addEventListener('keydown', (e) => {
  // Allow system fullscreen (F11) or dev tools (F12)
  if (e.key === 'F11' || e.key === 'F12') return;

  const cbtScreen = document.getElementById('cbt-screen');
  if (cbtScreen && cbtScreen.classList.contains('active')) {
    // If not typing in an input field (inputs are only in login), disable keyboard and warn
    if (!e.target.matches('input, textarea, select')) {
      e.preventDefault();
      showKeyboardWarning();
    }
  }
});
