/**
 * AcademicVerse - Centralized Store & LocalStorage Data Layer
 * Handles persistence, seed data, and data manipulation across all roles.
 */

const STORAGE_KEYS = {
    COMPETITIONS: 'academicverse_competitions',
    SUBMISSIONS: 'academicverse_submissions',
    CURRENT_USER: 'academicverse_current_user',
    INITIALIZED: 'academicverse_initialized_v2'
};

// Seed Data
const DEFAULT_COMPETITIONS = [
    {
        id: 'comp-1',
        title: 'การแข่งขันนวัตกรรมระบบฝังตัวและ IoT 2026',
        category: 'Software & IoT',
        deadline: '15 ก.ย. 2026',
        status: 'judging', // 'open' | 'judging' | 'announced'
        bannerGradient: 'from-blue-600 to-teal-500',
        maxTeam: 3,
        description: 'การแข่งขันพัฒนาฮาร์ดแวร์และนวัตกรรมเชื่อมต่อ Internet of Things เพื่อประยุกต์ใช้งานจริงในภาคอุตสาหกรรมและการแพทย์'
    },
    {
        id: 'comp-2',
        title: 'National Game Development Hackathon',
        category: 'Mobile Game Dev',
        deadline: '10 ส.ค. 2026',
        status: 'announced',
        bannerGradient: 'from-indigo-600 to-purple-600',
        maxTeam: 4,
        description: 'การแข่งขันออกแบบและพัฒนาเกมบนแพลตฟอร์มมือถือและพีซี ชิงทุนการศึกษาและโอกาสต่อยอดเชิงพาณิชย์'
    },
    {
        id: 'comp-3',
        title: 'AI & Big Data Innovation Showcase',
        category: 'Data Science',
        deadline: '30 พ.ย. 2026',
        status: 'open',
        bannerGradient: 'from-slate-700 to-slate-900',
        maxTeam: 3,
        description: 'เวทีนำเสนอผลงานวิจัยและแอปพลิเคชันที่ขับเคลื่อนด้วยโมเดล Machine Learning และการวิเคราะห์ข้อมูลขนาดใหญ่'
    }
];

const DEFAULT_SUBMISSIONS = [
    {
        id: 'sub-1',
        compId: 'comp-1',
        compTitle: 'การแข่งขันนวัตกรรมระบบฝังตัวและ IoT 2026',
        projectTitle: 'ESP32 Organ Care System',
        studentName: 'สาธิต แซ่หล่อ',
        studentEmail: 'satit@example.com',
        category: 'Software & IoT',
        description: 'ระบบตรวจสอบและควบคุมสภาพแวดล้อมสำหรับการดูแลรักษากล่องขนส่งอวัยวะด้วยเซนเซอร์ IoT แบบเรียลไทม์ แจ้งเตือนผ่านคลาวด์และ GPS',
        pdfFileName: 'ESP32_Organ_Care_Proposal.pdf',
        demoUrl: 'https://github.com/satit-dev/esp32-organ-care',
        submittedAt: '10 ก.ย. 2026',
        status: 'submitted', // 'submitted' | 'graded' | 'announced'
        scores: {
            innovation: 25,
            technical: 35,
            completeness: 26
        },
        totalScore: 86,
        feedback: 'แนวคิดดีมาก การเชื่อมต่อ MQTT เสถียรดี ขอแนะนำให้เพิ่มระบบประหยัดพลังงานสำรองหากไฟฟ้าหรือแบตเตอรี่ขัดข้อง',
        medal: ''
    },
    {
        id: 'sub-2',
        compId: 'comp-2',
        compTitle: 'National Game Development Hackathon',
        projectTitle: 'CyberQuest: Endless Hacker Journey',
        studentName: 'สาธิต แซ่หล่อ',
        studentEmail: 'satit@example.com',
        category: 'Mobile Game Dev',
        description: 'เกมแนว Endless Runner ในธีม Cyberpunk พัฒนาด้วย Unity มีระบบ Procedural Level Generation และ Leaderboard ออนไลน์',
        pdfFileName: 'CyberQuest_Design_Doc.pdf',
        demoUrl: 'https://youtube.com/watch?v=cyberquest-demo',
        submittedAt: '05 ส.ค. 2026',
        status: 'announced',
        scores: {
            innovation: 28,
            technical: 38,
            completeness: 28.5
        },
        totalScore: 94.5,
        feedback: 'ระบบเกมเพลย์ลื่นไหลมาก กราฟิกและการควบคุมทำได้มาตรฐานเกมเชิงพาณิชย์ ขอชื่นชมในความประณีต',
        medal: 'รางวัลเหรียญทอง'
    },
    {
        id: 'sub-3',
        compId: 'comp-1',
        compTitle: 'การแข่งขันนวัตกรรมระบบฝังตัวและ IoT 2026',
        projectTitle: 'Smart Greenhouse Automation Kit',
        studentName: 'ทีม GreenTech (กมลวรรณ รุ่งเรือง)',
        studentEmail: 'kamonwan@example.com',
        category: 'Software & IoT',
        description: 'ชุดควบคุมโรงเรือนอัจฉริยะอัตโนมัติ วัดความชื้นในดิน แสง และอุณหภูมิ ควบคุมระบบน้ำหยดผ่านไมโครคอนโทรลเลอร์',
        pdfFileName: 'Greenhouse_Automation_Project.pdf',
        demoUrl: 'https://greentech-iot.vercel.app',
        submittedAt: '12 ก.ย. 2026',
        status: 'submitted',
        scores: {
            innovation: 20,
            technical: 30,
            completeness: 22
        },
        totalScore: 72,
        feedback: '',
        medal: ''
    }
];

const DEFAULT_USERS = {
    student: {
        name: 'สาธิต แซ่หล่อ',
        role: 'student',
        email: 'satit@example.com',
        avatar: 'ST',
        title: 'Participant'
    },
    judge: {
        name: 'ดร.กฤษณะ พัฒนการ',
        role: 'judge',
        email: 'kritsana.judge@academicverse.org',
        avatar: 'JD',
        title: 'Evaluator Role'
    },
    admin: {
        name: 'ผู้ดูแลระบบกลาง',
        role: 'admin',
        email: 'admin@academicverse.org',
        avatar: 'AD',
        title: 'System Admin'
    }
};

class AcademicStore {
    constructor() {
        this.initStore();
    }

    initStore() {
        if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
            this.resetToDefaults();
        }
    }

    resetToDefaults() {
        localStorage.setItem(STORAGE_KEYS.COMPETITIONS, JSON.stringify(DEFAULT_COMPETITIONS));
        localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(DEFAULT_SUBMISSIONS));
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(DEFAULT_USERS.student));
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }

    // --- User Session ---
    getCurrentUser() {
        try {
            const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
            return userStr ? JSON.parse(userStr) : DEFAULT_USERS.student;
        } catch (e) {
            return DEFAULT_USERS.student;
        }
    }

    setCurrentUser(roleOrUserObj) {
        let user;
        if (typeof roleOrUserObj === 'string') {
            user = DEFAULT_USERS[roleOrUserObj] || DEFAULT_USERS.student;
        } else {
            user = roleOrUserObj;
        }
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        return user;
    }

    // --- Competitions ---
    getCompetitions() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPETITIONS)) || [];
        } catch (e) {
            return [];
        }
    }

    getCompetitionById(id) {
        return this.getCompetitions().find(c => c.id === id);
    }

    addCompetition(compData) {
        const list = this.getCompetitions();
        const newComp = {
            id: 'comp-' + Date.now(),
            title: compData.title || 'รายการแข่งขันใหม่',
            category: compData.category || 'General',
            deadline: compData.deadline || 'เร็วๆ นี้',
            status: 'open',
            bannerGradient: compData.bannerGradient || 'from-teal-600 to-cyan-600',
            maxTeam: parseInt(compData.maxTeam, 10) || 3,
            description: compData.description || ''
        };
        list.push(newComp);
        localStorage.setItem(STORAGE_KEYS.COMPETITIONS, JSON.stringify(list));
        return newComp;
    }

    announceCompetition(compId) {
        const comps = this.getCompetitions();
        const comp = comps.find(c => c.id === compId);
        if (comp) {
            comp.status = 'announced';
            localStorage.setItem(STORAGE_KEYS.COMPETITIONS, JSON.stringify(comps));
        }

        // Update all submissions of this competition to announced & award medals
        const subs = this.getSubmissions();
        subs.forEach(sub => {
            if (sub.compId === compId) {
                sub.status = 'announced';
                const score = sub.totalScore || 0;
                if (score >= 90) {
                    sub.medal = 'รางวัลเหรียญทอง';
                } else if (score >= 80) {
                    sub.medal = 'รางวัลเหรียญเงิน';
                } else if (score >= 70) {
                    sub.medal = 'รางวัลเหรียญทองแดง';
                } else {
                    sub.medal = 'เกียรติบัตรเข้าร่วม';
                }
            }
        });
        localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(subs));
    }

    // --- Submissions ---
    getSubmissions() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBMISSIONS)) || [];
        } catch (e) {
            return [];
        }
    }

    getSubmissionById(id) {
        return this.getSubmissions().find(s => s.id === id);
    }

    getSubmissionsForStudent(studentName) {
        const subs = this.getSubmissions();
        if (!studentName) return subs;
        return subs.filter(s => s.studentName.toLowerCase().includes(studentName.toLowerCase()));
    }

    addSubmission(submissionData) {
        const list = this.getSubmissions();
        const newSub = {
            id: 'sub-' + Date.now(),
            compId: submissionData.compId,
            compTitle: submissionData.compTitle,
            projectTitle: submissionData.projectTitle,
            studentName: submissionData.studentName || this.getCurrentUser().name,
            studentEmail: submissionData.studentEmail || this.getCurrentUser().email,
            category: submissionData.category || 'General',
            description: submissionData.description || '',
            pdfFileName: submissionData.pdfFileName || 'project_document.pdf',
            demoUrl: submissionData.demoUrl || '',
            submittedAt: new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
            status: 'submitted',
            scores: { innovation: 0, technical: 0, completeness: 0 },
            totalScore: 0,
            feedback: '',
            medal: ''
        };
        list.unshift(newSub);
        localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(list));
        return newSub;
    }

    gradeSubmission(id, scores, feedback) {
        const list = this.getSubmissions();
        const sub = list.find(s => s.id === id);
        if (sub) {
            sub.scores = {
                innovation: parseFloat(scores.innovation) || 0,
                technical: parseFloat(scores.technical) || 0,
                completeness: parseFloat(scores.completeness) || 0
            };
            sub.totalScore = +(sub.scores.innovation + sub.scores.technical + sub.scores.completeness).toFixed(1);
            sub.feedback = feedback || '';
            sub.status = 'graded';
            localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(list));
            return sub;
        }
        return null;
    }

    // --- Statistics Helper ---
    getStatistics() {
        const comps = this.getCompetitions();
        const subs = this.getSubmissions();
        
        // Count unique participants
        const participantSet = new Set(subs.map(s => s.studentName));
        const totalParticipants = Math.max(1248, participantSet.size * 12 + 1200); // base + dynamic
        
        const totalSubmissions = subs.length;
        const gradedSubmissions = subs.filter(s => s.status === 'graded' || s.status === 'announced').length;
        const evaluationProgress = totalSubmissions > 0 ? Math.round((gradedSubmissions / totalSubmissions) * 100) : 0;
        const activeCompetitions = comps.filter(c => c.status !== 'announced').length;

        return {
            totalParticipants,
            totalSubmissions,
            evaluationProgress,
            activeCompetitions,
            totalJudges: 36,
            activeJudges: 24
        };
    }
}

// Global Store Instance
window.academicStore = new AcademicStore();
