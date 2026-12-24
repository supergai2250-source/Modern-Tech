/**
 * AcademicVerse - UI Controller & Page Linker
 * Orchestrates views, modals, toasts, certificates, and event handlers.
 */

// Toast Notifications Helper
function showToast(title, message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-xmark';
    if (type === 'info') icon = 'fa-circle-info';

    toast.innerHTML = `
        <i class="fa-solid ${icon} toast-icon text-lg"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    container.appendChild(toast);
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 50);

    // Auto remove after 3.5s
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Global Navbar Syncer
function initGlobalNavbar(activePage) {
    const user = academicStore.getCurrentUser();
    
    // Update user display in navbar
    const nameEl = document.getElementById('nav-user-name');
    const roleEl = document.getElementById('nav-user-role');
    const avatarEl = document.getElementById('nav-user-avatar');
    
    if (nameEl) nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = user.title || (user.role.toUpperCase());
    if (avatarEl) avatarEl.textContent = user.avatar || user.name.substring(0, 2).toUpperCase();

    // Setup active state for navigation links
    const navLinks = document.querySelectorAll('.nav-role-link');
    navLinks.forEach(link => {
        if (link.dataset.page === activePage) {
            link.classList.remove('text-slate-300', 'hover:bg-slate-800');
            link.classList.add('bg-teal-500', 'text-slate-950', 'active');
        } else {
            link.classList.add('text-slate-300', 'hover:bg-slate-800');
            link.classList.remove('bg-teal-500', 'text-slate-950', 'active');
        }
    });

    // Logout button handler
    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'login.html';
        });
    }
}

// ==========================================
// 1. LOGIN PAGE CONTROLLER (login.html)
// ==========================================
function initLoginPage() {
    const roleSelect = document.getElementById('role-select');
    const emailInput = document.getElementById('login-email');
    const form = document.getElementById('login-form');

    // Quick fill helper when selecting role
    if (roleSelect && emailInput) {
        roleSelect.addEventListener('change', () => {
            const role = roleSelect.value;
            if (role === 'student') emailInput.value = 'satit@example.com';
            if (role === 'judge') emailInput.value = 'kritsana.judge@academicverse.org';
            if (role === 'admin') emailInput.value = 'admin@academicverse.org';
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleLoginSubmit();
        });
    }
}

function handleLoginSubmit() {
    const roleSelect = document.getElementById('role-select');
    const emailInput = document.getElementById('login-email');
    const selectedRole = roleSelect ? roleSelect.value : 'student';
    const email = emailInput ? emailInput.value.trim() : '';

    let user;
    if (selectedRole === 'judge') {
        user = {
            name: 'ดร.กฤษณะ พัฒนการ',
            role: 'judge',
            email: email || 'kritsana.judge@academicverse.org',
            avatar: 'JD',
            title: 'Evaluator Role'
        };
        academicStore.setCurrentUser(user);
        window.location.href = 'judge.html';
    } else if (selectedRole === 'admin') {
        user = {
            name: 'ผู้ดูแลระบบกลาง',
            role: 'admin',
            email: email || 'admin@academicverse.org',
            avatar: 'AD',
            title: 'System Admin'
        };
        academicStore.setCurrentUser(user);
        window.location.href = 'admin.html';
    } else {
        user = {
            name: email.includes('@') ? (email.split('@')[0].toUpperCase()) : 'สาธิต แซ่หล่อ',
            role: 'student',
            email: email || 'satit@example.com',
            avatar: 'ST',
            title: 'Participant'
        };
        academicStore.setCurrentUser(user);
        window.location.href = 'index.html';
    }
}

function quickLoginAs(role) {
    if (role === 'student') {
        academicStore.setCurrentUser('student');
        window.location.href = 'index.html';
    } else if (role === 'judge') {
        academicStore.setCurrentUser('judge');
        window.location.href = 'judge.html';
    } else if (role === 'admin') {
        academicStore.setCurrentUser('admin');
        window.location.href = 'admin.html';
    }
}

// ==========================================
// 2. STUDENT DASHBOARD CONTROLLER (index.html)
// ==========================================
function initStudentDashboard() {
    initGlobalNavbar('student');
    renderStudentCards();
    setupCertificateModalEvents();
}

function renderStudentCards() {
    const container = document.getElementById('competitions-container');
    if (!container) return;

    const comps = academicStore.getCompetitions();
    const subs = academicStore.getSubmissions();
    const currentUser = academicStore.getCurrentUser();

    container.innerHTML = '';

    comps.forEach(comp => {
        // Find if this student has submitted to this competition
        const userSub = subs.find(s => s.compId === comp.id && s.studentName.includes(currentUser.name.split(' ')[0]));

        const card = document.createElement('div');
        card.className = 'custom-card hover-lift overflow-hidden flex flex-col justify-between';

        let badgeHtml = '';
        let detailsHtml = '';
        let actionBtnHtml = '';

        if (userSub) {
            // Already submitted
            if (userSub.status === 'announced' || comp.status === 'announced') {
                badgeHtml = `<span class="badge badge-success"><i class="fa-solid fa-check-circle"></i> ประกาศผลแล้ว</span>`;
                detailsHtml = `
                    <div class="text-xs text-slate-600 space-y-1.5 border-t pt-3">
                        <p><i class="fa-solid fa-trophy mr-1.5 text-amber-500"></i>ผลการแข่งขัน: <span class="font-bold text-amber-600">${userSub.medal || 'เกียรติบัตรเข้าร่วม'}</span></p>
                        <p><i class="fa-solid fa-star mr-1.5 text-amber-500"></i>คะแนนรวม: <span class="font-bold text-slate-800">${userSub.totalScore || 0} / 100</span></p>
                        <p class="truncate"><i class="fa-solid fa-file-code mr-1.5 text-teal-600"></i>โปรเจกต์: ${userSub.projectTitle}</p>
                    </div>
                `;
                actionBtnHtml = `
                    <div class="flex gap-2">
                        <button onclick="openSubmissionDetailModal('${userSub.id}')" class="btn btn-secondary btn-sm flex-1">
                            ดูรายละเอียด
                        </button>
                        <button onclick="openCertificateModal('${userSub.id}')" class="btn btn-primary btn-sm flex-1">
                            <i class="fa-solid fa-certificate"></i> เกียรติบัตร
                        </button>
                    </div>
                `;
            } else if (userSub.status === 'graded') {
                badgeHtml = `<span class="badge badge-info"><i class="fa-solid fa-clipboard-check"></i> ตรวจเสร็จแล้ว (รอกรรมการประกาศ)</span>`;
                detailsHtml = `
                    <div class="text-xs text-slate-600 space-y-1.5 border-t pt-3">
                        <p><i class="fa-solid fa-hourglass mr-1.5 text-teal-600"></i>สถานะ: กรรมการให้คะแนนแล้ว อยู่ระหว่างเตรียมประกาศผล</p>
                        <p class="truncate"><i class="fa-solid fa-file-code mr-1.5 text-teal-600"></i>โปรเจกต์: ${userSub.projectTitle}</p>
                    </div>
                `;
                actionBtnHtml = `
                    <button onclick="openSubmissionDetailModal('${userSub.id}')" class="btn btn-secondary w-full">
                        ดูรายละเอียดผลงานที่ส่ง
                    </button>
                `;
            } else {
                badgeHtml = `<span class="badge badge-pending"><i class="fa-solid fa-clock"></i> ส่งแล้ว (รอตรวจ)</span>`;
                detailsHtml = `
                    <div class="text-xs text-slate-600 space-y-1.5 border-t pt-3">
                        <p><i class="fa-regular fa-calendar-check mr-1.5 text-teal-600"></i>กำหนดส่ง: ${comp.deadline}</p>
                        <p class="truncate"><i class="fa-solid fa-file-code mr-1.5 text-teal-600"></i>โปรเจกต์: ${userSub.projectTitle}</p>
                    </div>
                `;
                actionBtnHtml = `
                    <button onclick="openSubmissionDetailModal('${userSub.id}')" class="btn btn-secondary w-full">
                        ดูรายละเอียดผลงานที่ส่ง
                    </button>
                `;
            }
        } else {
            // Not submitted yet
            if (comp.status === 'open') {
                badgeHtml = `<span class="badge badge-neutral"><i class="fa-solid fa-door-open"></i> เปิดรับสมัคร</span>`;
                detailsHtml = `
                    <div class="text-xs text-slate-600 space-y-1.5 border-t pt-3">
                        <p><i class="fa-regular fa-calendar mr-1.5 text-teal-600"></i>ปิดรับสมัคร: ${comp.deadline}</p>
                        <p><i class="fa-solid fa-users mr-1.5 text-slate-400"></i>ทีมละไม่เกิน ${comp.maxTeam} คน</p>
                    </div>
                `;
                actionBtnHtml = `
                    <a href="submission.html?compId=${comp.id}" class="btn btn-dark w-full">
                        <i class="fa-solid fa-paper-plane mr-1"></i> ส่งผลงานในรายการนี้
                    </a>
                `;
            } else {
                badgeHtml = `<span class="badge badge-neutral">ปิดรับสมัครแล้ว</span>`;
                detailsHtml = `
                    <div class="text-xs text-slate-600 space-y-1.5 border-t pt-3">
                        <p><i class="fa-regular fa-calendar-xmark mr-1.5 text-rose-500"></i>ปิดรับผลงานเมื่อ: ${comp.deadline}</p>
                        <p class="text-slate-400">อยู่ระหว่างการดำเนินการของคณะกรรมการ</p>
                    </div>
                `;
                actionBtnHtml = `
                    <button disabled class="btn btn-secondary w-full text-slate-400">
                        สิ้นสุดระยะเวลาส่งผลงาน
                    </button>
                `;
            }
        }

        card.innerHTML = `
            <div>
                <div class="h-32 bg-gradient-to-r ${comp.bannerGradient || 'from-teal-600 to-cyan-600'} p-4 flex flex-col justify-between text-white rounded-t-2xl">
                    <span class="bg-white/20 backdrop-blur-md text-xs px-2.5 py-1 rounded-full w-fit font-medium">
                        ${comp.category}
                    </span>
                    <h3 class="font-bold text-lg leading-snug line-clamp-2">${comp.title}</h3>
                </div>
                <div class="p-5 space-y-4">
                    <div class="flex items-center justify-between text-sm">
                        <span class="text-slate-500 font-medium">สถานะ:</span>
                        ${badgeHtml}
                    </div>
                    ${detailsHtml}
                </div>
            </div>
            <div class="p-5 pt-0">
                ${actionBtnHtml}
            </div>
        `;

        container.appendChild(card);
    });
}

// ==========================================
// 3. SUBMISSION FORM CONTROLLER (submission.html)
// ==========================================
function initSubmissionPage() {
    initGlobalNavbar('student');
    populateCompetitionDropdown();

    const form = document.getElementById('submission-form');
    const fileInput = document.getElementById('project-file');
    const fileNameDisplay = document.getElementById('file-name-display');

    if (fileInput && fileNameDisplay) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                fileNameDisplay.textContent = `ไฟล์ที่เลือก: ${fileInput.files[0].name} (${(fileInput.files[0].size / 1024).toFixed(1)} KB)`;
                fileNameDisplay.classList.remove('hidden');
            } else {
                fileNameDisplay.classList.add('hidden');
            }
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleFormSubmission();
        });
    }
}

function populateCompetitionDropdown() {
    const select = document.getElementById('comp-select');
    if (!select) return;

    const comps = academicStore.getCompetitions();
    select.innerHTML = '';

    // Check URL params for pre-selected competition
    const urlParams = new URLSearchParams(window.location.search);
    const preselectedId = urlParams.get('compId');

    comps.forEach(comp => {
        const option = document.createElement('option');
        option.value = comp.id;
        option.textContent = `${comp.title} (${comp.category})`;
        if (preselectedId && comp.id === preselectedId) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

function handleFormSubmission() {
    const compSelect = document.getElementById('comp-select');
    const projectTitleInput = document.getElementById('project-title');
    const projectDescInput = document.getElementById('project-desc');
    const demoUrlInput = document.getElementById('project-url');
    const fileInput = document.getElementById('project-file');

    const compId = compSelect.value;
    const comp = academicStore.getCompetitionById(compId);
    const title = projectTitleInput.value.trim();
    const desc = projectDescInput.value.trim();
    const demoUrl = demoUrlInput.value.trim();
    let fileName = 'project_document.pdf';

    if (fileInput && fileInput.files.length > 0) {
        fileName = fileInput.files[0].name;
    }

    if (!title) {
        showToast('กรุณากรอกข้อมูล', 'กรุณาระบุชื่อผลงาน / โปรเจกต์', 'error');
        return;
    }

    const currentUser = academicStore.getCurrentUser();

    const newSub = academicStore.addSubmission({
        compId: compId,
        compTitle: comp ? comp.title : 'รายการแข่งขัน',
        category: comp ? comp.category : 'General',
        projectTitle: title,
        description: desc,
        demoUrl: demoUrl,
        pdfFileName: fileName,
        studentName: currentUser.name,
        studentEmail: currentUser.email
    });

    showToast('ส่งผลงานสำเร็จ!', 'ผลงานของคุณถูกส่งเข้าสู่ระบบการตัดสินเรียบร้อยแล้ว', 'success');

    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1200);
}

// ==========================================
// 4. JUDGE CONSOLE CONTROLLER (judge.html)
// ==========================================
let currentSelectedSubmissionId = null;

function initJudgeConsole() {
    initGlobalNavbar('judge');
    renderJudgeSubmissionsList();
    setupJudgeScoringInputs();

    const saveScoreBtn = document.getElementById('btn-save-score');
    if (saveScoreBtn) {
        saveScoreBtn.addEventListener('click', handleSaveScore);
    }
}

function renderJudgeSubmissionsList() {
    const container = document.getElementById('judge-submission-list');
    const countBadge = document.getElementById('judge-queue-count');
    if (!container) return;

    const subs = academicStore.getSubmissions();
    if (countBadge) countBadge.textContent = `${subs.length} งาน`;

    container.innerHTML = '';

    if (subs.length === 0) {
        container.innerHTML = `<div class="p-6 text-center text-slate-400 text-xs">ยังไม่มีผลงานที่ส่งเข้าประกวด</div>`;
        return;
    }

    // Default select first item if none selected
    if (!currentSelectedSubmissionId || !subs.find(s => s.id === currentSelectedSubmissionId)) {
        currentSelectedSubmissionId = subs[0].id;
    }

    subs.forEach(sub => {
        const isSelected = sub.id === currentSelectedSubmissionId;
        const item = document.createElement('div');
        item.className = `p-3.5 rounded-xl cursor-pointer transition-all border ${
            isSelected
                ? 'bg-teal-50 border-teal-300 ring-2 ring-teal-500/20'
                : 'bg-white hover:bg-slate-50 border-slate-200'
        }`;

        let statusBadge = '';
        if (sub.status === 'announced') {
            statusBadge = `<span class="text-emerald-700 font-bold"><i class="fa-solid fa-trophy mr-1 text-amber-500"></i>${sub.totalScore || 0} คะแนน</span>`;
        } else if (sub.status === 'graded') {
            statusBadge = `<span class="text-teal-700 font-bold"><i class="fa-solid fa-check mr-1"></i>ประเมินแล้ว (${sub.totalScore || 0} คะแนน)</span>`;
        } else {
            statusBadge = `<span class="text-amber-600 font-bold"><i class="fa-regular fa-clock mr-1"></i>รอให้คะแนน</span>`;
        }

        item.innerHTML = `
            <div class="font-semibold text-sm text-slate-900 truncate">${sub.projectTitle}</div>
            <div class="text-xs text-slate-500 mt-1 flex items-center justify-between">
                <span>ผู้แข่งขัน: ${sub.studentName}</span>
                <span class="text-slate-400 font-mono">${sub.submittedAt}</span>
            </div>
            <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span class="text-teal-700 font-medium truncate max-w-[150px]">
                    <i class="fa-solid fa-folder mr-1"></i>${sub.category}
                </span>
                ${statusBadge}
            </div>
        `;

        item.addEventListener('click', () => {
            currentSelectedSubmissionId = sub.id;
            renderJudgeSubmissionsList();
            loadSubmissionIntoScoringPanel(sub.id);
        });

        container.appendChild(item);
    });

    // Load active item into panel
    loadSubmissionIntoScoringPanel(currentSelectedSubmissionId);
}

function loadSubmissionIntoScoringPanel(subId) {
    const sub = academicStore.getSubmissionById(subId);
    if (!sub) return;

    // Set header details
    const catBadge = document.getElementById('judge-panel-category');
    const titleEl = document.getElementById('judge-panel-title');
    const metaEl = document.getElementById('judge-panel-meta');
    const descEl = document.getElementById('judge-panel-desc');
    const demoLink = document.getElementById('judge-panel-demolink');
    const pdfLink = document.getElementById('judge-panel-pdflink');

    if (catBadge) catBadge.textContent = sub.category;
    if (titleEl) titleEl.textContent = sub.projectTitle;
    if (metaEl) metaEl.textContent = `ส่งเมื่อ: ${sub.submittedAt} | ผู้พัฒนา: ${sub.studentName} | การแข่งขัน: ${sub.compTitle}`;
    if (descEl) descEl.textContent = sub.description || 'ไม่มีรายละเอียดสรุปย่อเพิ่มเติม';

    if (demoLink) {
        if (sub.demoUrl) {
            demoLink.href = sub.demoUrl;
            demoLink.classList.remove('hidden');
        } else {
            demoLink.classList.add('hidden');
        }
    }

    if (pdfLink) {
        pdfLink.textContent = sub.pdfFileName || 'เอกสารข้อเสนอโครงการ';
    }

    // Set sliders and score labels
    const s1 = sub.scores?.innovation !== undefined ? sub.scores.innovation : 20;
    const s2 = sub.scores?.technical !== undefined ? sub.scores.technical : 25;
    const s3 = sub.scores?.completeness !== undefined ? sub.scores.completeness : 20;

    const slider1 = document.getElementById('score-innovation');
    const slider2 = document.getElementById('score-technical');
    const slider3 = document.getElementById('score-completeness');

    if (slider1) slider1.value = s1;
    if (slider2) slider2.value = s2;
    if (slider3) slider3.value = s3;

    updateScoreDisplay();

    // Feedback
    const feedbackInput = document.getElementById('judge-feedback');
    if (feedbackInput) {
        feedbackInput.value = sub.feedback || '';
    }
}

function setupJudgeScoringInputs() {
    ['score-innovation', 'score-technical', 'score-completeness'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateScoreDisplay);
        }
    });
}

function updateScoreDisplay() {
    const s1 = parseFloat(document.getElementById('score-innovation')?.value) || 0;
    const s2 = parseFloat(document.getElementById('score-technical')?.value) || 0;
    const s3 = parseFloat(document.getElementById('score-completeness')?.value) || 0;

    const lbl1 = document.getElementById('score1-val');
    const lbl2 = document.getElementById('score2-val');
    const lbl3 = document.getElementById('score3-val');
    const totalLbl = document.getElementById('score-total-val');

    if (lbl1) lbl1.textContent = `${s1} / 30`;
    if (lbl2) lbl2.textContent = `${s2} / 40`;
    if (lbl3) lbl3.textContent = `${s3} / 30`;
    
    const total = (s1 + s2 + s3).toFixed(1);
    if (totalLbl) totalLbl.textContent = `${total} / 100`;
}

function handleSaveScore() {
    if (!currentSelectedSubmissionId) return;

    const s1 = parseFloat(document.getElementById('score-innovation')?.value) || 0;
    const s2 = parseFloat(document.getElementById('score-technical')?.value) || 0;
    const s3 = parseFloat(document.getElementById('score-completeness')?.value) || 0;
    const feedback = document.getElementById('judge-feedback')?.value.trim() || '';

    const updated = academicStore.gradeSubmission(currentSelectedSubmissionId, {
        innovation: s1,
        technical: s2,
        completeness: s3
    }, feedback);

    if (updated) {
        showToast('บันทึกคะแนนสำเร็จ', `บันทึกคะแนน ${updated.totalScore}/100 เรียบร้อยแล้ว`, 'success');
        renderJudgeSubmissionsList();
    }
}

// ==========================================
// 5. ADMIN CONSOLE CONTROLLER (admin.html)
// ==========================================
function initAdminDashboard() {
    initGlobalNavbar('admin');
    renderAdminStats();
    renderAdminCompetitionsTable();
    setupAdminModalEvents();
}

function renderAdminStats() {
    const stats = academicStore.getStatistics();
    
    const pEl = document.getElementById('admin-stat-participants');
    const sEl = document.getElementById('admin-stat-submissions');
    const cEl = document.getElementById('admin-stat-competitions');
    const jEl = document.getElementById('admin-stat-judges');
    const progText = document.getElementById('admin-stat-progress-text');

    if (pEl) pEl.textContent = stats.totalParticipants.toLocaleString();
    if (sEl) sEl.textContent = stats.totalSubmissions.toLocaleString();
    if (cEl) cEl.textContent = stats.activeCompetitions.toLocaleString();
    if (jEl) jEl.textContent = stats.totalJudges.toLocaleString();
    if (progText) progText.textContent = `ตรวจแล้ว ${stats.evaluationProgress}%`;
}

function renderAdminCompetitionsTable() {
    const tbody = document.getElementById('admin-competitions-tbody');
    if (!tbody) return;

    const comps = academicStore.getCompetitions();
    const subs = academicStore.getSubmissions();

    tbody.innerHTML = '';

    comps.forEach(comp => {
        const compSubs = subs.filter(s => s.compId === comp.id);
        const gradedCount = compSubs.filter(s => s.status === 'graded' || s.status === 'announced').length;
        const total = compSubs.length;
        const pct = total > 0 ? Math.round((gradedCount / total) * 100) : 0;

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50 transition-colors border-b border-slate-100';

        let actionBtn = '';
        if (comp.status === 'announced') {
            actionBtn = `
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <i class="fa-solid fa-circle-check"></i> ประกาศผลแล้ว
                </span>
            `;
        } else {
            actionBtn = `
                <button onclick="handleAdminAnnounce('${comp.id}')" class="btn btn-sm btn-primary">
                    <i class="fa-solid fa-bullhorn text-xs"></i> สั่งประกาศผลการแข่งขัน
                </button>
            `;
        }

        tr.innerHTML = `
            <td class="p-4 font-semibold text-slate-800">${comp.title}</td>
            <td class="p-4 text-slate-500">${comp.category}</td>
            <td class="p-4 font-mono font-medium">${total} ทีม (ส่งผลงาน)</td>
            <td class="p-4">
                <div class="w-36 bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                    <div class="bg-teal-500 h-full transition-all duration-500" style="width: ${pct}%"></div>
                </div>
                <div class="flex justify-between items-center text-xs text-slate-400 mt-1 max-w-[144px]">
                    <span>${gradedCount}/${total} งาน</span>
                    <span class="font-bold text-teal-600">${pct}%</span>
                </div>
            </td>
            <td class="p-4">
                ${actionBtn}
            </td>
        `;

        tbody.appendChild(tr);
    });
}

function handleAdminAnnounce(compId) {
    const comp = academicStore.getCompetitionById(compId);
    const title = comp ? comp.title : 'รายการแข่งขัน';

    if (confirm(`คุณต้องการสั่งประกาศผลการแข่งขันอย่างเป็นทางการสำหรับ "${title}" หรือไม่?\n(ผู้เข้าแข่งขันทุกคนจะสามารถดูเหรียญรางวัลและดาวน์โหลดเกียรติบัตรได้ทันที)`)) {
        academicStore.announceCompetition(compId);
        showToast('ประกาศผลสำเร็จ!', `ประกาศผล "${title}" เรียบร้อยแล้ว`, 'success');
        renderAdminStats();
        renderAdminCompetitionsTable();
    }
}

function setupAdminModalEvents() {
    const addCompBtn = document.getElementById('btn-open-add-comp-modal');
    const modal = document.getElementById('add-competition-modal');
    const closeBtn = document.getElementById('btn-close-comp-modal');
    const cancelBtn = document.getElementById('btn-cancel-comp-modal');
    const form = document.getElementById('add-competition-form');

    if (addCompBtn && modal) {
        addCompBtn.addEventListener('click', () => modal.classList.add('active'));
    }
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }
    if (cancelBtn && modal) {
        cancelBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('new-comp-title').value.trim();
            const category = document.getElementById('new-comp-category').value.trim();
            const deadline = document.getElementById('new-comp-deadline').value.trim();
            const maxTeam = document.getElementById('new-comp-maxteam').value.trim();
            const desc = document.getElementById('new-comp-desc').value.trim();

            if (!title) {
                showToast('กรุณากรอกชื่อรายการ', 'กรุณาระบุชื่อการแข่งขันให้ครบถ้วน', 'error');
                return;
            }

            academicStore.addCompetition({
                title,
                category,
                deadline,
                maxTeam,
                description: desc
            });

            showToast('สร้างการแข่งขันสำเร็จ', `เพิ่มรายการ "${title}" เรียบร้อยแล้ว`, 'success');
            modal.classList.remove('active');
            form.reset();
            renderAdminStats();
            renderAdminCompetitionsTable();
        });
    }

    // Reset store helper button
    const resetBtn = document.getElementById('btn-reset-demo-data');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('คุณต้องการรีเซ็ตข้อมูลระบบกลับสู่ค่าเริ่มต้นทั้งหมดหรือไม่?')) {
                academicStore.resetToDefaults();
                showToast('รีเซ็ตสำเร็จ', 'ข้อมูลระบบถูกรีเซ็ตเรียบร้อยแล้ว', 'info');
                setTimeout(() => location.reload(), 800);
            }
        });
    }
}

// ==========================================
// 6. CERTIFICATE & DETAIL MODALS
// ==========================================
function setupCertificateModalEvents() {
    const modal = document.getElementById('certificate-modal');
    const closeBtn = document.getElementById('btn-close-certificate-modal');
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }
}

function openCertificateModal(submissionId) {
    const sub = academicStore.getSubmissionById(submissionId);
    if (!sub) return;

    let modal = document.getElementById('certificate-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'certificate-modal';
        modal.className = 'modal-backdrop';
        modal.innerHTML = `
            <div class="modal-container max-w-3xl">
                <div class="modal-header no-print">
                    <h3 class="font-bold text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-award text-amber-500"></i> เกียรติบัตรอิเล็กทรอนิกส์ (E-Certificate)
                    </h3>
                    <button id="btn-close-certificate-modal" class="text-slate-400 hover:text-slate-600 text-lg">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div class="modal-body p-6 sm:p-10">
                    <div class="certificate-frame">
                        <div class="certificate-watermark">
                            <i class="fa-solid fa-graduation-cap"></i>
                        </div>
                        <div class="certificate-content space-y-3">
                            <div class="text-teal-600 font-extrabold text-2xl tracking-wider">ACADEMICVERSE</div>
                            <div class="text-xs tracking-widest text-slate-500 uppercase font-semibold">National Innovation & Technology Platform</div>
                            
                            <div class="pt-4 text-slate-800 text-sm">ขอมอบเกียรติบัตรฉบับนี้ไว้เพื่อแสดงว่า</div>
                            <div id="cert-student-name" class="text-2xl sm:text-3xl font-extrabold text-slate-900 py-2 border-b-2 border-teal-500 inline-block px-8">
                                ${sub.studentName}
                            </div>
                            
                            <div class="text-sm text-slate-600 pt-2">ได้สร้างสรรค์ผลงานนวัตกรรม</div>
                            <div id="cert-project-title" class="font-bold text-lg text-teal-800">
                                "${sub.projectTitle}"
                            </div>
                            
                            <div class="pt-2">
                                <div id="cert-medal" class="certificate-badge">
                                    ${sub.medal || 'เกียรติบัตรเข้าร่วมการแข่งขัน'}
                                </div>
                            </div>

                            <div id="cert-comp-title" class="text-xs text-slate-500">
                                ใน${sub.compTitle} (หมวด ${sub.category})
                            </div>
                            
                            <div class="pt-6 grid grid-cols-2 gap-4 text-xs text-slate-600">
                                <div class="text-center space-y-1">
                                    <div class="font-serif italic font-bold text-slate-700 text-sm">Academic Board</div>
                                    <div class="border-t border-slate-400 w-32 mx-auto pt-1">ประธานคณะกรรมการจัดงาน</div>
                                </div>
                                <div class="text-center space-y-1">
                                    <div class="font-serif italic font-bold text-slate-700 text-sm">AcademicVerse Verified</div>
                                    <div class="border-t border-slate-400 w-32 mx-auto pt-1">ให้ไว้ ณ วันที่ ${sub.submittedAt}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer no-print">
                    <button onclick="document.getElementById('certificate-modal').classList.remove('active')" class="btn btn-secondary">
                        ปิด
                    </button>
                    <button onclick="window.print()" class="btn btn-primary">
                        <i class="fa-solid fa-print"></i> พิมพ์ / บันทึกเป็น PDF
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('btn-close-certificate-modal').addEventListener('click', () => {
            modal.classList.remove('active');
        });
    } else {
        // Update content
        document.getElementById('cert-student-name').textContent = sub.studentName;
        document.getElementById('cert-project-title').textContent = `"${sub.projectTitle}"`;
        document.getElementById('cert-medal').textContent = sub.medal || 'เกียรติบัตรเข้าร่วมการแข่งขัน';
        document.getElementById('cert-comp-title').textContent = `ใน${sub.compTitle} (หมวด ${sub.category})`;
    }

    modal.classList.add('active');
}

function openSubmissionDetailModal(submissionId) {
    const sub = academicStore.getSubmissionById(submissionId);
    if (!sub) return;

    let modal = document.getElementById('detail-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'detail-modal';
        modal.className = 'modal-backdrop';
        document.body.appendChild(modal);
    }

    let scoreSection = '';
    if (sub.status === 'graded' || sub.status === 'announced') {
        scoreSection = `
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div class="flex justify-between items-center">
                    <span class="font-bold text-sm text-slate-800">ผลการประเมินจากคณะกรรมการ:</span>
                    <span class="font-extrabold text-teal-700 text-lg">${sub.totalScore || 0} / 100</span>
                </div>
                <div class="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-200">
                    <div>ความคิดสร้างสรรค์: <span class="font-bold text-slate-700">${sub.scores?.innovation || 0}/30</span></div>
                    <div>ความลึกซึ้งทางเทคนิค: <span class="font-bold text-slate-700">${sub.scores?.technical || 0}/40</span></div>
                    <div>ความสมบูรณ์ของงาน: <span class="font-bold text-slate-700">${sub.scores?.completeness || 0}/30</span></div>
                </div>
                ${sub.feedback ? `
                    <div class="pt-2 text-xs text-slate-600 border-t border-slate-200">
                        <span class="font-semibold text-slate-800">ข้อคิดเห็น:</span> "${sub.feedback}"
                    </div>
                ` : ''}
            </div>
        `;
    }

    modal.innerHTML = `
        <div class="modal-container max-w-xl">
            <div class="modal-header">
                <div>
                    <span class="badge badge-primary text-[10px]">${sub.category}</span>
                    <h3 class="font-bold text-lg text-slate-900 mt-1">${sub.projectTitle}</h3>
                </div>
                <button onclick="document.getElementById('detail-modal').classList.remove('active')" class="text-slate-400 hover:text-slate-600 text-lg">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            <div class="modal-body space-y-4">
                <div class="text-xs text-slate-500 space-y-1">
                    <p><strong>การแข่งขัน:</strong> ${sub.compTitle}</p>
                    <p><strong>ผู้จัดทำ:</strong> ${sub.studentName} (${sub.studentEmail})</p>
                    <p><strong>วันที่ส่ง:</strong> ${sub.submittedAt}</p>
                </div>
                <div class="space-y-1">
                    <div class="text-xs font-semibold text-slate-700">สรุปแนวคิดโครงการ:</div>
                    <p class="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                        ${sub.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                    </p>
                </div>
                <div class="flex gap-2 text-xs">
                    <span class="text-slate-500 font-semibold">เอกสารที่แนบ:</span>
                    <span class="text-teal-700 font-medium"><i class="fa-solid fa-file-pdf mr-1"></i>${sub.pdfFileName}</span>
                </div>
                ${sub.demoUrl ? `
                    <div class="text-xs">
                        <span class="text-slate-500 font-semibold">ลิงก์สาธิต:</span>
                        <a href="${sub.demoUrl}" target="_blank" class="text-teal-600 hover:underline font-mono ml-1">${sub.demoUrl}</a>
                    </div>
                ` : ''}
                ${scoreSection}
            </div>
            <div class="modal-footer">
                <button onclick="document.getElementById('detail-modal').classList.remove('active')" class="btn btn-secondary">
                    ปิดหน้าต่าง
                </button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}
