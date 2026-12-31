# SSC Online Examination CBT (Eduquity / cbexams Latest Pattern)

An authentic, pixel-perfect Computer-Based Test (CBT) examination simulator designed strictly according to the latest **Eduquity Career Technologies / cbexams** pattern adopted for **Staff Selection Commission (SSC CGL, CHSL, MTS, CPO, GD)** examinations.

---

## 🌟 Key Features & Eduquity Pattern Specifics

1. **Official Dual Layout Design (Left / Right Palette)**:
   - **Eduquity Latest Pattern**: Question Palette positioned on the left side of the exam window.
   - **TCS / Classic Mode Switcher**: Quick toggle button to switch Question Palette between Left and Right positions according to candidate preference.

2. **Official Question Palette Status Icons**:
   - ⚪ **Not Visited** (White / Light gray square)
   - 🔴 **Not Answered** (Official red badge with cut top / trapezoid)
   - 🟢 **Answered** (Official green badge with cut corners)
   - 🟣 **Marked for Review** (Violet circular badge)
   - 🟣🟢 **Answered & Marked for Review** (Violet circle with green corner dot — *evaluated in final scoring*)

3. **Complete Examination Workflow**:
   - **Gateway / Login Screen**: Candidate Roll No, Date of Birth Password, System Node (`C024 (Lab 02)`), applied post selector, and institutional SSC header.
   - **Official Instructions Screen**: Detailed 10-point guidelines, marking scheme, default language chooser, and declaration acknowledgment checkbox.
   - **Live CBT Examination Interface**:
     - Subject / Section navigation tabs (Reasoning, General Awareness, Quantitative Aptitude, English Comprehension).
     - Live 60-minute countdown timer with automatic warning colors (Yellow at 10m, Blinking red at 2m).
     - Per-question language switcher (English & हिन्दी bilingual support).
     - Font Zoom accessibility controls (`A-`, `A`, `A+`).
     - Save & Next, Mark for Review & Next, Clear Response, and Previous buttons.
     - Full Question Paper preview modal.
     - Mid-exam Instructions modal.
     - Section-wise Submit Confirmation modal with summary table.
   - **Candidate Scorecard & Response Sheet**:
     - Raw score (+2 for correct, -0.5 for wrong), Accuracy %, and estimated percentile.
     - Section-wise breakdown table.
     - Comprehensive answer key with candidate choice vs correct answer and detailed step-by-step explanations in English and Hindi.
     - Solution filters: All, Correct, Incorrect, Unattempted, Marked for Review.
     - Print / Save Scorecard functionality.

4. **Candidate Admission & Admit Card Generator (`admission.html`)**:
   - Official SSC Candidate Enrollment Form (Candidate Name, Parents' Name, DOB, Category, Exam Selection, Center, Photo & Signature upload).
   - Instant printable **SSC e-Admission Certificate (Admit Card)** with official barcodes, exam shift, venue, allocated system node, and CBT password.
   - One-click seamless bridge: "Proceed to CBT Online Exam Simulator »" automatically populates candidate credentials into the test interface.

5. **Administrative Control Panel (`admin.html`)**:
   - Administrative Dashboard with live counts of active tests, candidates, questions, and CBT submissions.
   - **Add New Test**: Create new CBT mock tests dynamically with custom duration, question counts, marks (+2, -0.5), and shifts.
   - **Candidate Admission Manager**: Searchable candidate list, Admit Card preview/print, and CSV export.
   - **CBT Results Viewer**: Candidate scorecards, accuracy rates, and submission logs.

6. **InfinityFree Hosting & MySQL Database (`ssconline.free.je`)**:
   - `database.sql`: Production MySQL schema for `if0_43815330_ssconline`.
   - `config.php`: Pre-configured PDO connection to `sql306.infinityfree.com`.
   - `setup.php`: One-click web installer to create all MySQL tables automatically.
   - `api/`: REST endpoints (`api/admissions.php`, `api/exams.php`, `api/results.php`) with graceful fallback to `localStorage` for offline environments.

---

## 🚀 Deployment to InfinityFree (`ssconline.free.je`)

1. Log in to your **InfinityFree cPanel** control panel.
2. Open **Online File Manager** and open the `htdocs/` folder.
3. Upload all files from this repository into `htdocs/`.
4. Open `http://ssconline.free.je/setup.php` in your browser.
   - The installer will automatically create all tables in `if0_43815330_ssconline` and insert seed data!
5. Access your live portal:
   - **Admission Form**: `http://ssconline.free.je/admission.html`
   - **Admin Panel**: `http://ssconline.free.je/admin.html`
   - **CBT Exam Simulator**: `http://ssconline.free.je/index.html`

---

## 🛠 Tech Stack
- **Frontend**: HTML5, CSS3, Bootstrap 5.3, Vanilla JavaScript (ES6+)
- **Backend / API**: PHP 8.x PDO, REST JSON APIs
- **Database**: MySQL (`sql306.infinityfree.com` / `if0_43815330_ssconline`)
- **Hosting**: InfinityFree (`ssconline.free.je`)


