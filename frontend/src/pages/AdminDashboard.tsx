import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
    Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie
} from 'recharts';
import { 
    LayoutDashboard, PlusCircle, BarChart3, Users, 
    CheckCircle2, Trash2, Download, Eye, FileText, Code, Check,
    ChevronLeft, ChevronRight, FileSpreadsheet, LogOut, Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as XLSX from 'xlsx';


interface Stat {
    totalExams: number;
    totalStudents: number;
    totalSubmissions: number;
}

interface Submission {
    id: number;
    student_name: string;
    roll_number: string;
    institution: string;
    quiz_title: string;
    score: number;
    submitted_at: string;
    status?: string;
}

interface Question {
    text: string;
    type: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
}

interface Quiz {
    id?: number;
    title: string;
    description: string;
    duration: number;
    passingScore: number;
    startTime: string;
    endTime: string;
    questions: Question[];
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
    const { token, user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState<Stat>({ totalExams: 3, totalStudents: 124, totalSubmissions: 450 });
    const [submissions, setSubmissions] = useState<Submission[]>([
        { id: 1, student_name: 'John Doe', roll_number: 'STU101', institution: 'Tech Institute', quiz_title: 'Mathematics Final', score: 85, submitted_at: new Date().toISOString() },
        { id: 2, student_name: 'Jane Smith', roll_number: 'STU102', institution: 'Tech Institute', quiz_title: 'Physics Midterm', score: 92, submitted_at: new Date().toISOString() },
        { id: 3, student_name: 'Alice Johnson', roll_number: 'STU103', institution: 'Tech Institute', quiz_title: 'Chemistry Quiz', score: 38, submitted_at: new Date().toISOString() },
    ]);
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [students, setStudents] = useState<any[]>([]);
    const [newStudent, setNewStudent] = useState({ username: '', password: '', roll_number: '', institution: '' });
    const [regError, setRegError] = useState('');
    const [regSuccess, setRegSuccess] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [settingsForm, setSettingsForm] = useState({
        username: user?.username || '',
        email: user?.email || '',
        institution: user?.institution || ''
    });
    const [updateStatus, setUpdateStatus] = useState('');
    const [calDate, setCalDate] = useState(new Date());
    const [newQuiz, setNewQuiz] = useState<Quiz>({
        title: '', description: '', duration: 60, passingScore: 40,
        startTime: '', endTime: '',
        questions: []
    });
    const [selectedSubmission, setSelectedSubmission] = useState<any>(null);


    useEffect(() => {
        if (!token || user?.role !== 'admin') navigate('/');
        fetchStudents();
        fetchStats();
        fetchSubmissions();
        fetchQuizzes();
        fetchStudents();
    }, [token, activeTab]);

    const fetchStudents = async () => {
        try {
            const res = await axios.get(`${API_URL}/admin/students`, { headers: { Authorization: `Bearer ${token}` } });
            setStudents(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchQuizzes = async () => {
        try {
            const res = await axios.get(`${API_URL}/admin/quizzes`, { headers: { Authorization: `Bearer ${token}` } });
            setQuizzes(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } });
            setStats(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchSubmissions = async () => {
        try {
            const res = await axios.get(`${API_URL}/admin/submissions`, { headers: { Authorization: `Bearer ${token}` } });
            setSubmissions(res.data);
        } catch (err) { console.error(err); }
    };

    const handleRegisterStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setRegError('');
        setRegSuccess(false);
        try {
            await axios.post(`${API_URL}/auth/register`, { ...newStudent, role: 'student' });
            setNewStudent({ username: '', password: '', roll_number: '', institution: '' });
            setRegSuccess(true);
            fetchStudents();
            setTimeout(() => setRegSuccess(false), 3000);
        } catch (err: any) { 
            setRegError(err.response?.data?.error || 'Registration failed');
        }
    };

    const handleDeleteStudent = async (id: number) => {
        if (!confirm('Are you sure you want to delete this student?')) return;
        try {
            await axios.delete(`${API_URL}/admin/students/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchStudents();
        } catch (err) { console.error(err); }
    };

    const handleCreateQuiz = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const quizToSave = {
                title: newQuiz.title,
                description: newQuiz.description,
                duration: newQuiz.duration,
                passing_score: newQuiz.passingScore,
                start_time: newQuiz.startTime,
                end_time: newQuiz.endTime,
                questions: newQuiz.questions
            };
            await axios.post(`${API_URL}/quizzes`, quizToSave, { headers: { Authorization: `Bearer ${token}` } });
            setNewQuiz({ title: '', description: '', duration: 60, passingScore: 40, startTime: '', endTime: '', questions: [] });
            fetchQuizzes();
            fetchStats();
            setActiveTab('dashboard');
            alert('Assessment published successfully!');
        } catch (err) { 
            console.error(err);
            alert('Failed to publish assessment. Please check all fields.');
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setUpdateStatus('updating');
        try {
            await axios.put(`${API_URL}/user/profile`, settingsForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUpdateStatus('success');
            setTimeout(() => {
                setUpdateStatus('');
                setIsSettingsOpen(false);
            }, 1000);
        } catch (err) {
            setUpdateStatus('error');
        }
    };

    const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target?.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

            // Skip header row and map data
            const importedQuestions: Question[] = data.slice(1).map((row: any) => ({
                text: row[0] || 'New Question',
                type: (row[1]?.toLowerCase() || 'mcq'),
                options: [row[2] || '', row[3] || '', row[4] || '', row[5] || ''],
                correctAnswer: row[6]?.toString() || '0',
                explanation: row[7] || ''
            })).filter(q => q.text);


            setNewQuiz({
                ...newQuiz,
                questions: [...newQuiz.questions, ...importedQuestions]
            });
        };
        reader.readAsBinaryString(file);
    };

    const addQuestion = (type: string) => {
        setNewQuiz({
            ...newQuiz,
            questions: [...newQuiz.questions, { text: '', type, options: ['', '', '', ''], correctAnswer: '', explanation: '' }]
        });
    };

    const removeQuestion = (index: number) => {
        const qs = [...newQuiz.questions];
        qs.splice(index, 1);
        setNewQuiz({ ...newQuiz, questions: qs });
    };

    const fetchSubmissionDetails = async (id: number) => {
        try {
            const res = await axios.get(`${API_URL}/admin/submissions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            setSelectedSubmission(res.data);
        } catch (err) { console.error(err); }
    };

    const handleDownloadResult = async (s: any) => {
        try {
            const res = await axios.get(`${API_URL}/admin/submissions/${s.id}`, { headers: { Authorization: `Bearer ${token}` } });
            const detail = res.data;
            
            const data = [
                ['STUDENT REPORT', ''],
                ['Name', detail.student_name],
                ['Roll Number', detail.roll_number],
                ['Institution', detail.institution],
                ['Assessment', detail.quiz_title],
                ['Score', detail.score + '%'],
                ['Status', detail.score >= detail.passing_score ? 'PASS' : 'FAIL'],
                ['Date', new Date(detail.submitted_at).toLocaleString()],
                [],
                ['QUESTION BREAKDOWN'],
                ['#', 'Question', 'Type', 'Student Answer', 'Correct Answer', 'Status']
            ];

            detail.questions.forEach((q: any, idx: number) => {
                const studentAns = detail.answers[q.id] || 'Not Answered';
                let isCorrect = false;
                if (q.type === 'mcq') {
                    isCorrect = studentAns === q.correct_answer;
                } else {
                    isCorrect = studentAns.toString().toLowerCase().trim() === q.correct_answer.toString().toLowerCase().trim();
                }

                data.push([
                    idx + 1,
                    q.question_text,
                    q.type,
                    q.type === 'mcq' ? (q.options[parseInt(studentAns)] || studentAns) : studentAns,
                    q.type === 'mcq' ? (q.options[parseInt(q.correct_answer)] || q.correct_answer) : q.correct_answer,
                    isCorrect ? 'Correct' : 'Incorrect'
                ]);
            });

            const ws = XLSX.utils.aoa_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Result");
            XLSX.writeFile(wb, `${detail.student_name}_${detail.quiz_title}.xlsx`);
        } catch (err) { console.error(err); }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-100 flex flex-col p-6 sticky top-0 h-screen">
                <div className="flex items-center gap-3 mb-12 px-2">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200">Q</div>
                    <span className="text-xl font-black text-slate-800 tracking-tight">QuizMaster Admin</span>
                </div>

                <nav className="space-y-2 flex-1">
                    {[
                        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                        { id: 'create', label: 'Create Exam', icon: PlusCircle },
                        { id: 'results', label: 'Results & Reports', icon: BarChart3 },
                        { id: 'students', label: 'Manage Students', icon: Users }
                    ].map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all font-bold group ${
                                activeTab === item.id 
                                ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' 
                                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                            }`}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="mt-auto p-4 bg-slate-50 rounded-2xl group/profile hover:bg-white hover:shadow-xl hover:shadow-slate-100 transition-all border border-transparent hover:border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-100">
                                <span className="text-white font-black">{user?.username?.[0].toUpperCase()}</span>
                            </div>
                            <div className="truncate">
                                <p className="text-sm font-black text-slate-800 truncate leading-none mb-1">{user?.username}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Admin Access</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIsSettingsOpen(true)}
                            className="text-slate-300 hover:text-blue-600 transition-colors bg-white p-1.5 rounded-lg border border-slate-50 shadow-sm"
                        >
                            <Settings className="w-4 h-4" />
                        </button>
                    </div>
                    
                    <button 
                        onClick={() => {
                            logout();
                            navigate('/');
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-white text-red-500 rounded-xl text-xs font-black shadow-sm border border-slate-100 hover:bg-red-50 hover:border-red-100 hover:text-red-600 transition-all active:scale-95"
                    >
                        <LogOut className="w-4 h-4" /> SIGN OUT
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10 max-w-7xl">
                <AnimatePresence mode="wait">
                    {activeTab === 'dashboard' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="dashboard">
                            <header className="mb-12">
                                <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Platform Overview</h1>
                                <p className="text-slate-400 font-bold">Monitor real-time system performance and recent activity.</p>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                                {[
                                    { label: 'Total Exams', val: stats.totalExams, icon: FileText, color: 'blue', tab: 'create' },
                                    { label: 'Active Students', val: stats.totalStudents, icon: Users, color: 'purple', tab: 'students' },
                                    { label: 'Submissions', val: stats.totalSubmissions, icon: CheckCircle2, color: 'green', tab: 'results' }
                                ].map((s, i) => (
                                    <button 
                                        key={i} 
                                        onClick={() => setActiveTab(s.tab)}
                                        className="text-left bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-xl hover:-translate-y-1 transition-all active:scale-[0.98]"
                                    >
                                        <div className={`w-14 h-14 rounded-2xl bg-${s.color}-50 flex items-center justify-center mb-6 transition-colors group-hover:bg-${s.color}-100`}>
                                            <s.icon className={`w-7 h-7 text-${s.color}-600`} />
                                        </div>
                                        <p className="text-slate-400 font-black uppercase tracking-widest text-[10px] mb-1">{s.label}</p>
                                        <h3 className="text-4xl font-black text-slate-800">{s.val}</h3>
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center">
                                    <h3 className="text-xl font-black text-slate-800 mb-8 self-start">Overall Performance</h3>
                                    <div className="h-64 w-full relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={[
                                                        { name: 'Pass', value: 65 },
                                                        { name: 'Distinction', value: 25 },
                                                        { name: 'Fail', value: 10 }
                                                    ]}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    <Cell fill="#3b82f6" />
                                                    <Cell fill="#10b981" />
                                                    <Cell fill="#ef4444" />
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                            <span className="text-3xl font-black text-slate-800">90%</span>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Pass Rate</span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-6 mt-8 w-full border-t border-slate-50 pt-8">
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pass</p>
                                            <div className="flex items-center justify-center gap-1.5 font-black text-blue-600">
                                                <div className="w-2 h-2 rounded-full bg-blue-500"></div> 65%
                                            </div>
                                        </div>
                                        <div className="text-center border-x border-slate-100">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">High</p>
                                            <div className="flex items-center justify-center gap-1.5 font-black text-green-600">
                                                <div className="w-2 h-2 rounded-full bg-green-500"></div> 25%
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Below</p>
                                            <div className="flex items-center justify-center gap-1.5 font-black text-red-600">
                                                <div className="w-2 h-2 rounded-full bg-red-500"></div> 10%
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="text-xl font-black text-slate-800">Recent Submissions</h3>
                                        <button onClick={() => setActiveTab('results')} className="text-blue-600 font-bold text-sm hover:underline">View All</button>
                                    </div>
                                    <div className="space-y-4">
                                        {submissions.map((s: any) => (
                                            <div key={s.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group hover:bg-white hover:shadow-lg transition-all border border-transparent hover:border-slate-100">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black shadow-sm text-blue-600">{s.student_name[0]}</div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-bold text-slate-800">{s.student_name}</p>
                                                            <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-widest">{s.roll_number}</span>
                                                        </div>
                                                        <p className="text-xs text-slate-400 font-bold">{s.quiz_title}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`font-black ${s.score >= 40 ? 'text-green-600' : 'text-red-600'}`}>{s.score}%</p>
                                                    <p className="text-[10px] text-slate-400 font-black uppercase">{new Date(s.submitted_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                                    <h3 className="text-xl font-black text-slate-800 mb-8">Exam Calendar</h3>
                                    <div className="bg-slate-50 rounded-3xl p-6">
                                        <div className="flex justify-between items-center mb-6 px-2">
                                            <span className="font-black text-slate-800">
                                                {calDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                            </span>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => {
                                                        const d = new Date(calDate);
                                                        d.setMonth(d.getMonth() - 1);
                                                        setCalDate(d);
                                                    }}
                                                    className="p-1.5 bg-white rounded-lg shadow-sm text-slate-400 hover:text-slate-800 transition-colors"
                                                >
                                                    <ChevronLeft className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => {
                                                        const d = new Date(calDate);
                                                        d.setMonth(d.getMonth() + 1);
                                                        setCalDate(d);
                                                    }}
                                                    className="p-1.5 bg-white rounded-lg shadow-sm text-slate-400 hover:text-slate-800 transition-colors"
                                                >
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-7 gap-2 text-center mb-4">
                                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                                                <span key={d} className="text-[10px] font-black text-slate-300">{d}</span>
                                            ))}
                                            {(() => {
                                                const firstDay = new Date(calDate.getFullYear(), calDate.getMonth(), 1).getDay();
                                                const daysInMonth = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0).getDate();
                                                const today = new Date();
                                                
                                                return [
                                                    ...Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />),
                                                    ...Array(daysInMonth).fill(0).map((_, i) => {
                                                        const day = i + 1;
                                                        const isToday = today.getDate() === day && today.getMonth() === calDate.getMonth() && today.getFullYear() === calDate.getFullYear();
                                                        const hasExam = quizzes.some(q => {
                                                            const qDate = new Date(q.start_time);
                                                            return qDate.getDate() === day && qDate.getMonth() === calDate.getMonth() && qDate.getFullYear() === calDate.getFullYear();
                                                        });

                                                        return (
                                                            <div key={day} className={`aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-bold transition-all relative ${
                                                                isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 
                                                                hasExam ? 'bg-blue-50 text-blue-600 cursor-pointer hover:bg-blue-100' : 'text-slate-400 hover:bg-slate-200'
                                                            }`}>
                                                                {day}
                                                                {hasExam && !isToday && <span className="absolute bottom-1.5 w-1 h-1 bg-blue-600 rounded-full"></span>}
                                                            </div>
                                                        );
                                                    })
                                                ];
                                            })()}
                                        </div>
                                        <div className="space-y-3 mt-6">
                                            {quizzes.map((q: any) => (
                                                <div key={q.id} className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex flex-col items-center justify-center text-blue-600">
                                                        <span className="text-[10px] font-black uppercase leading-none">
                                                            {new Date(q.start_time).toLocaleString('en-US', { month: 'short' })}
                                                        </span>
                                                        <span className="text-sm font-black leading-none">
                                                            {new Date(q.start_time).getDate()}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-xs font-black text-slate-800 truncate">{q.title}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold">
                                                            {new Date(q.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'create' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="create">
                            <header className="mb-12">
                                <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Create Assessment</h1>
                                <p className="text-slate-400 font-bold">Define exam settings and build your question pool.</p>
                            </header>

                            <form onSubmit={handleCreateQuiz} className="space-y-8">
                                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-slate-400 text-xs font-black uppercase tracking-widest mb-3">Quiz Title</label>
                                                <input 
                                                    required
                                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-medium" 
                                                    placeholder="Midterm: Data Structures" 
                                                    value={newQuiz.title}
                                                    onChange={e => setNewQuiz({...newQuiz, title: e.target.value})}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-slate-400 text-xs font-black uppercase tracking-widest mb-3">Duration (Min)</label>
                                                    <input type="number" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none" value={newQuiz.duration} onChange={e => setNewQuiz({...newQuiz, duration: parseInt(e.target.value)})} />
                                                </div>
                                                <div>
                                                    <label className="block text-slate-400 text-xs font-black uppercase tracking-widest mb-3">Passing %</label>
                                                    <input type="number" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none" value={newQuiz.passingScore} onChange={e => setNewQuiz({...newQuiz, passingScore: parseInt(e.target.value)})} />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-slate-400 text-xs font-black uppercase tracking-widest mb-3">Start Time</label>
                                                <input type="datetime-local" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none" value={newQuiz.startTime} onChange={e => setNewQuiz({...newQuiz, startTime: e.target.value})} />
                                            </div>
                                            <div>
                                                <label className="block text-slate-400 text-xs font-black uppercase tracking-widest mb-3">End Time</label>
                                                <input type="datetime-local" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none" value={newQuiz.endTime} onChange={e => setNewQuiz({...newQuiz, endTime: e.target.value})} />
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-xs font-black uppercase tracking-widest mb-3">Description</label>
                                        <textarea className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 outline-none h-32" placeholder="Instructions for students..." value={newQuiz.description} onChange={e => setNewQuiz({...newQuiz, description: e.target.value})} />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex justify-between items-center bg-blue-50 p-6 rounded-3xl">
                                        <div>
                                            <h3 className="text-xl font-black text-blue-900 leading-none mb-1">Question Pool ({newQuiz.questions.length})</h3>
                                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none">Add manually or import via spreadsheet</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <label className="bg-green-600 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-lg shadow-green-100 hover:bg-green-700 transition-all flex items-center gap-2 cursor-pointer">
                                                <FileSpreadsheet className="w-4 h-4" /> Import Excel
                                                <input type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleExcelImport} />
                                            </label>
                                            <div className="h-8 w-px bg-blue-100 mx-2 self-center"></div>
                                            <button type="button" onClick={() => addQuestion('mcq')} className="bg-white text-blue-600 px-4 py-2 rounded-xl font-bold text-xs shadow-sm hover:shadow-md transition-all flex items-center gap-2">
                                                <PlusCircle className="w-4 h-4" /> MCQ
                                            </button>
                                            <button type="button" onClick={() => addQuestion('short_answer')} className="bg-white text-blue-600 px-4 py-2 rounded-xl font-bold text-xs shadow-sm hover:shadow-md transition-all flex items-center gap-2">
                                                <FileText className="w-4 h-4" /> Short
                                            </button>
                                            <button type="button" onClick={() => addQuestion('coding')} className="bg-white text-blue-600 px-4 py-2 rounded-xl font-bold text-xs shadow-sm hover:shadow-md transition-all flex items-center gap-2">
                                                <Code className="w-4 h-4" /> Coding
                                            </button>
                                        </div>
                                    </div>

                                    {newQuiz.questions.map((q, qIdx) => (
                                        <div key={qIdx} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative">
                                            <div className="flex items-center gap-3 mb-6">
                                                <span className="bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs">{qIdx + 1}</span>
                                                <span className="font-black text-slate-300 uppercase tracking-widest text-xs">{q.type}</span>
                                                <button 
                                                    type="button" 
                                                    onClick={() => removeQuestion(qIdx)}
                                                    className="ml-auto text-red-400 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                            <input 
                                                required
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 mb-4 outline-none font-bold" 
                                                placeholder="Enter question text..." 
                                                value={q.text}
                                                onChange={e => {
                                                    const qs = [...newQuiz.questions];
                                                    qs[qIdx].text = e.target.value;
                                                    setNewQuiz({...newQuiz, questions: qs});
                                                }}
                                            />
                                            <input 
                                                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-6 py-3 mb-6 outline-none text-sm italic" 
                                                placeholder="Add explanation/feedback for students..." 
                                                value={q.explanation}
                                                onChange={e => {
                                                    const qs = [...newQuiz.questions];
                                                    qs[qIdx].explanation = e.target.value;
                                                    setNewQuiz({...newQuiz, questions: qs});
                                                }}
                                            />
                                            {q.type === 'mcq' && (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {q.options.map((opt: string, oIdx: number) => (
                                                        <div key={oIdx} className="flex gap-2">
                                                            <input 
                                                                required
                                                                className="flex-1 bg-white border border-slate-100 rounded-xl px-5 py-3 text-sm outline-none" 
                                                                placeholder={`Option ${oIdx + 1}`} 
                                                                value={opt}
                                                                onChange={e => {
                                                                    const qs = [...newQuiz.questions];
                                                                    qs[qIdx].options[oIdx] = e.target.value;
                                                                    setNewQuiz({...newQuiz, questions: qs});
                                                                }}
                                                            />
                                                            <button 
                                                                type="button"
                                                                onClick={() => {
                                                                    const qs = [...newQuiz.questions];
                                                                    qs[qIdx].correctAnswer = oIdx.toString();
                                                                    setNewQuiz({...newQuiz, questions: qs});
                                                                }}
                                                                className={`px-4 rounded-xl transition-all ${q.correctAnswer === oIdx.toString() ? 'bg-green-600 text-white' : 'bg-slate-50 text-slate-300'}`}
                                                            >
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {q.type === 'short_answer' && (
                                                <input 
                                                    required
                                                    className="w-full bg-white border border-slate-100 rounded-xl px-5 py-3 text-sm outline-none font-bold text-green-600" 
                                                    placeholder="Enter correct answer text..." 
                                                    value={q.correctAnswer}
                                                    onChange={e => {
                                                        const qs = [...newQuiz.questions];
                                                        qs[qIdx].correctAnswer = e.target.value;
                                                        setNewQuiz({...newQuiz, questions: qs});
                                                    }}
                                                />
                                            )}
                                            {q.type === 'coding' && (
                                                <textarea 
                                                    required
                                                    className="w-full bg-slate-900 text-blue-100 border border-slate-700 rounded-xl px-6 py-4 text-xs font-mono outline-none h-32" 
                                                    placeholder="Enter reference solution code..." 
                                                    value={q.correctAnswer}
                                                    onChange={e => {
                                                        const qs = [...newQuiz.questions];
                                                        qs[qIdx].correctAnswer = e.target.value;
                                                        setNewQuiz({...newQuiz, questions: qs});
                                                    }}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <button type="submit" className="w-full bg-blue-600 py-6 rounded-[2rem] font-black text-xl text-white hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 uppercase tracking-widest">
                                    Publish Assessment
                                </button>
                            </form>
                        </motion.div>
                    )}

                    {activeTab === 'results' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="results">
                            <header className="mb-12">
                                <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Results & Analytics</h1>
                                <p className="text-slate-400 font-bold">In-depth performance reports and submission tracking.</p>
                            </header>

                            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-slate-400 text-xs font-black uppercase tracking-widest border-b border-slate-100">
                                        <tr>
                                            <th className="px-8 py-6">Student Profile</th>
                                            <th className="px-8 py-6">Institution</th>
                                            <th className="px-8 py-6">Assessment</th>
                                            <th className="px-8 py-6 text-center">Score</th>
                                            <th className="px-8 py-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {submissions.map((s: any) => (
                                            <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black shadow-sm">{s.student_name[0]}</div>
                                                        <div>
                                                            <p className="font-black text-slate-800 leading-none mb-1.5">{s.student_name}</p>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-wider">ID: {s.roll_number}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <p className="text-xs font-bold text-slate-500">{s.institution || 'Main Campus'}</p>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <p className="font-bold text-slate-700 text-sm mb-0.5">{s.quiz_title}</p>
                                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{new Date(s.submitted_at).toLocaleDateString()}</p>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${
                                                        s.status === 'submitted' 
                                                        ? (s.score >= 40 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600')
                                                        : 'bg-blue-50 text-blue-600 animate-pulse'
                                                    }`}>
                                                        {s.status === 'submitted' ? `${s.score}%` : 'LIVE'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <button 
                                                        onClick={() => fetchSubmissionDetails(s.id)}
                                                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                                                    >
                                                        <Eye className="w-5 h-5" />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDownloadResult(s)}
                                                        className="p-2 text-slate-400 hover:text-green-600 transition-colors"
                                                    >
                                                        <Download className="w-5 h-5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}
                    {activeTab === 'students' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="students">
                            <header className="mb-12">
                                <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Manage Students</h1>
                                <p className="text-slate-400 font-bold">Register new students and manage the student directory.</p>
                            </header>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-1">
                                    <form onSubmit={handleRegisterStudent} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                                        <h3 className="text-xl font-black text-slate-800 mb-6">Register Student</h3>
                                        {regError && (
                                            <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-[10px] font-black uppercase tracking-widest rounded-xl text-center">
                                                {regError}
                                            </div>
                                        )}
                                        {regSuccess && (
                                            <div className="p-3 bg-green-50 border border-green-100 text-green-600 text-[10px] font-black uppercase tracking-widest rounded-xl text-center">
                                                Student added successfully!
                                            </div>
                                        )}
                                        <div>
                                            <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Username</label>
                                            <input required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all font-bold" value={newStudent.username} onChange={e => setNewStudent({...newStudent, username: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Password</label>
                                            <input type="password" required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all font-bold" value={newStudent.password} onChange={e => setNewStudent({...newStudent, password: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Roll Number</label>
                                            <input required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all font-bold" value={newStudent.roll_number} onChange={e => setNewStudent({...newStudent, roll_number: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Institution</label>
                                            <input required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-all font-bold" value={newStudent.institution} onChange={e => setNewStudent({...newStudent, institution: e.target.value})} />
                                        </div>
                                        <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                                            Add Student
                                        </button>
                                    </form>
                                </div>

                                <div className="lg:col-span-2">
                                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                                        <table className="w-full text-left">
                                            <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                                                <tr>
                                                    <th className="px-6 py-4">Student</th>
                                                    <th className="px-6 py-4">Roll No</th>
                                                    <th className="px-6 py-4">Institution</th>
                                                    <th className="px-6 py-4 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50">
                                                {students.map((s: any) => (
                                                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xs uppercase">{s.username[0]}</div>
                                                                <span className="font-bold text-slate-700">{s.username}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-xs font-black text-slate-400">{s.roll_number}</td>
                                                        <td className="px-6 py-4 text-xs font-bold text-slate-500">{s.institution}</td>
                                                        <td className="px-6 py-4 text-right">
                                                            <button 
                                                                onClick={() => handleDeleteStudent(s.id)}
                                                                className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            <AnimatePresence>
                {isSettingsOpen && (
                    <div className="fixed inset-0 z-[1001] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsSettingsOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        ></motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-[3rem] p-10 w-full max-w-lg relative z-10 shadow-2xl border border-slate-100"
                        >
                            <h3 className="text-2xl font-black text-slate-800 mb-2 text-left">Admin Profile Settings</h3>
                            <p className="text-slate-400 font-bold mb-8 text-sm text-left">Review your administrative access and update entity details.</p>

                            <form onSubmit={handleUpdateProfile} className="space-y-6 text-left">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 text-left">Administrator</label>
                                        <input 
                                            type="text" 
                                            required
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-700/50 focus:outline-none cursor-not-allowed"
                                            value={user?.username}
                                            disabled
                                        />
                                        <p className="text-[9px] text-slate-300 font-bold mt-1 px-1">Main administrator account (Role: {user?.role})</p>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 text-left">Admin Email</label>
                                        <input 
                                            type="email" 
                                            required
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                            value={settingsForm.email}
                                            onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 text-left">Organization Name</label>
                                        <input 
                                            type="text" 
                                            required
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                            value={settingsForm.institution}
                                            onChange={(e) => setSettingsForm({ ...settingsForm, institution: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="button"
                                        onClick={() => setIsSettingsOpen(false)}
                                        className="flex-1 px-8 py-4 rounded-2xl font-black text-slate-400 hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={updateStatus === 'updating'}
                                        className={`flex-1 px-8 py-4 rounded-2xl font-black text-white shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${
                                            updateStatus === 'success' ? 'bg-green-500 shadow-green-100' : 
                                            updateStatus === 'error' ? 'bg-red-500 shadow-red-100' : 
                                            'bg-blue-600 shadow-blue-100 hover:bg-blue-700'
                                        }`}
                                    >
                                        {updateStatus === 'updating' ? 'Saving...' : 
                                         updateStatus === 'success' ? <><CheckCircle2 className="w-5 h-5" /> Updated</> : 
                                         updateStatus === 'error' ? 'Error' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}

                {selectedSubmission && (
                    <div className="fixed inset-0 z-[1001] flex items-center justify-center p-8">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedSubmission(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 40 }} className="bg-white rounded-[3rem] w-full max-w-4xl h-[85vh] relative z-10 shadow-2xl flex flex-col overflow-hidden">
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-white sticky top-0">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h2 className="text-3xl font-black text-slate-800">{selectedSubmission.student_name}</h2>
                                        <span className={`px-4 py-1.5 rounded-xl text-xs font-black shadow-sm ${selectedSubmission.score >= 40 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                            SCORE: {selectedSubmission.score}%
                                        </span>
                                    </div>
                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Assessment Breakdown: {selectedSubmission.quiz_title}</p>
                                </div>
                                <button onClick={() => setSelectedSubmission(null)} className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-800 transition-all hover:bg-slate-100 font-black">CLOSE</button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/30">
                                <div className="space-y-8">
                                    {selectedSubmission.questions.map((q: any, idx: number) => {
                                        const studentAns = selectedSubmission.answers[q.id] || 'Not Answered';
                                        let isCorrect = false;
                                        if (q.type === 'mcq') {
                                            isCorrect = studentAns === q.correct_answer;
                                        } else {
                                            isCorrect = studentAns.toString().toLowerCase().trim() === q.correct_answer.toString().toLowerCase().trim();
                                        }

                                        return (
                                            <div key={q.id} className={`p-8 rounded-[2.5rem] bg-white border ${isCorrect ? 'border-green-100 shadow-green-50/50' : 'border-red-100 shadow-red-50/50'} shadow-xl`}>
                                                <div className="flex justify-between items-start mb-6">
                                                    <div className="flex gap-4">
                                                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${isCorrect ? 'bg-green-600 text-white' : 'bg-red-500 text-white'}`}>{idx + 1}</span>
                                                        <div>
                                                            <p className="font-black text-slate-800 text-lg mb-1">{q.question_text}</p>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{q.type.replace('_', ' ')}</p>
                                                        </div>
                                                    </div>
                                                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${isCorrect ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                        {isCorrect ? 'Correct' : 'Incorrect'}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Student's Response</p>
                                                        <div className={`font-bold p-3 rounded-xl ${isCorrect ? 'text-green-700 bg-green-50/50' : 'text-red-700 bg-red-50/50'}`}>
                                                            {q.type === 'mcq' ? (q.options[parseInt(studentAns)] || studentAns) : studentAns}
                                                        </div>
                                                    </div>
                                                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Correct Answer</p>
                                                        <div className="font-bold p-3 rounded-xl text-slate-700 bg-slate-100/50">
                                                            {q.type === 'mcq' ? (q.options[parseInt(q.correct_answer)] || q.correct_answer) : q.correct_answer}
                                                        </div>
                                                    </div>
                                                </div>

                                                {q.explanation && (
                                                    <div className="mt-6 p-6 rounded-2xl bg-blue-50/50 border border-blue-100">
                                                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2 px-1 italic">Explanation</p>
                                                        <p className="text-sm text-blue-800 font-medium leading-relaxed">{q.explanation}</p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
