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

4. **100 Realistic SSC Questions**:
   - **Part-A: General Intelligence & Reasoning** (25 Questions)
   - **Part-B: General Awareness** (25 Questions)
   - **Part-C: Quantitative Aptitude** (25 Questions)
   - **Part-D: English Comprehension** (25 Questions)
   - All questions with bilingual (English + Hindi) translations and solutions.

---

## 🚀 How to Run Locally

Simply open `index.html` in any modern web browser, or serve it using Python's built-in HTTP server:

```bash
# Start local server
python3 -m http.server 8080
```
Then visit `http://localhost:8080` in your web browser.

---

## 🛠 Tech Stack
- **Bootstrap 5.3**: Grid layout, responsive modal dialogs, tables, badges, toasts, and UI components.
- **Official Eduquity CBT CSS3**: Tailored examination tokens, polygon badges, split-pane viewports, and custom desktop scrollbars.
- **Vanilla JavaScript (ES6+)**: Robust exam state machine, 60-minute synchronized countdown timer, keyboard security lock, bilingual translation switch, and automatic scoring engine.
- **Strict Desktop Architecture**: Enforced 1024x768+ resolution environment with resolution warning overlay and mouse-only kiosk restrictions.

