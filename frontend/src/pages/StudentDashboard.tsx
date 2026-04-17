import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
    LayoutDashboard, BookOpen, BarChart3, Bell, 
    ChevronRight, CheckCircle2, Calendar as CalendarIcon, 
    Clock, ChevronLeft, Star, TrendingUp, LogOut, Settings, Trophy, Eye
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const StudentDashboard = () => {
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [upcomingExams, setUpcomingExams] = useState<any[]>([]);
    const [calDate, setCalDate] = useState(new Date());
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [settingsForm, setSettingsForm] = useState({
        email: user?.email || '',
        roll_number: user?.roll_number || '',
        institution: user?.institution || ''
    });
    const [updateStatus, setUpdateStatus] = useState('');
    const { logout } = useAuth();
    const [myAttempts, setMyAttempts] = useState([
        { id: 1, quiz_title: 'Introduction to Algorithms', score: 88, passing_score: 40, submitted_at: '2026-04-10T10:00:00Z', status: 'submitted' },
        { id: 2, quiz_title: 'Database Management Systems', score: 72, passing_score: 40, submitted_at: '2026-04-12T14:30:00Z', status: 'submitted' },
        { id: 3, quiz_title: 'Web Engineering', score: 35, passing_score: 40, submitted_at: '2026-04-15T09:00:00Z', status: 'submitted' },
    ]);
    const [leaderboard, setLeaderboard] = useState<any[]>([]);
    const [selectedAttempt, setSelectedAttempt] = useState<any>(null);

    const stats = {
        total: myAttempts.length,
        passed: myAttempts.filter((a: any) => a.score >= a.passing_score).length,
        failed: myAttempts.filter((a: any) => a.score < a.passing_score).length,
        avg: myAttempts.length > 0 ? Math.round(myAttempts.reduce((acc, a: any) => acc + a.score, 0) / myAttempts.length) : 0
    };

    const chartData = myAttempts.length > 0 
        ? myAttempts.slice(0, 6).map((a: any) => ({
            name: a.quiz_title.length > 12 ? a.quiz_title.substring(0, 10) + '..' : a.quiz_title,
            score: a.score
        }))
        : [
            { name: 'No Data', score: 0 }
        ];

    useEffect(() => {
        if (!token || user?.role !== 'student') navigate('/');
        fetchUpcoming();
        fetchMyAttempts();
        fetchLeaderboard();
        if (user) {
            setSettingsForm({
                email: user.email || '',
                roll_number: user.roll_number || '',
                institution: user.institution || ''
            });
        }
    }, [token, user]);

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

    const fetchUpcoming = async () => {
        try {
            const res = await axios.get(`${API_URL}/quizzes/upcoming`, { headers: { Authorization: `Bearer ${token}` } });
            setUpcomingExams(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchMyAttempts = async () => {
        try {
            const res = await axios.get(`${API_URL}/attempts/mine`, { headers: { Authorization: `Bearer ${token}` } });
            setMyAttempts(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchLeaderboard = async () => {
        try {
            const res = await axios.get(`${API_URL}/leaderboard`, { headers: { Authorization: `Bearer ${token}` } });
            setLeaderboard(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchAttemptDetails = async (attemptId: number) => {
        try {
            const res = await axios.get(`${API_URL}/attempts/${attemptId}`, { headers: { Authorization: `Bearer ${token}` } });
            setSelectedAttempt(res.data);
        } catch (err) { console.error(err); }
    };



    return (
        <div className="flex min-h-screen bg-white">
            <div className="flex flex-col flex-1">
                <nav className="h-20 border-b border-slate-50 flex items-center justify-between px-10 bg-white sticky top-0 z-50">
                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black">Q</div>
                            <span className="text-lg font-black text-slate-800 tracking-tight">QuizMaster</span>
                        </div>
                        <div className="flex gap-2">
                            {[
                                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                                { id: 'exams', label: 'My Exams', icon: BookOpen },
                                { id: 'results', label: 'Performance', icon: BarChart3 },
                                { id: 'leaderboard', label: 'Leaderboard', icon: Trophy }
                            ].map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab(item.id);
                                        if (item.id === 'leaderboard') fetchLeaderboard();
                                        if (item.id === 'exams') fetchMyAttempts();
                                        if (item.id === 'dashboard') fetchUpcoming();
                                    }}
                                    className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                                        activeTab === item.id ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:bg-slate-50'
                                    }`}
                                >
                                    <item.icon className="w-4 h-4" />
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="relative">
                            <button 
                                onClick={() => setIsNotifOpen(!isNotifOpen)}
                                className="relative text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-xl transition-all"
                            >
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                            </button>
                            
                            <AnimatePresence>
                                {isNotifOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                        className="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 p-6 z-[60]"
                                    >
                                        <div className="flex justify-between items-center mb-6">
                                            <h4 className="font-black text-slate-800">Notifications</h4>
                                            <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-black pointer-events-none">2 NEW</span>
                                        </div>
                                        <div className="space-y-4">
                                            {[
                                                { title: 'Mathematics Final', time: 'Tomorrow, 10:00 AM', status: 'Upcoming' },
                                                { title: 'Physics Midterm Results', time: '2 hours ago', status: 'Published' }
                                            ].map((n, i) => (
                                                <div key={i} className="flex gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                                        <Clock className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-800 group-hover:text-blue-600 transition-colors leading-tight mb-1">{n.title}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold">{n.time}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="relative">
                            <button 
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 pl-6 border-l border-slate-100 group"
                            >
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-black text-slate-800 group-hover:text-blue-600 transition-colors">{user?.username || 'Student'}</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Level 4 Student</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all overflow-hidden border-2 border-transparent group-active:scale-95">
                                    {user?.username ? user.username[0].toUpperCase() : 'U'}
                                </div>
                            </button>

                            <AnimatePresence>
                                {isProfileOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                        className="absolute right-0 mt-4 w-56 bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 p-2 z-[60]"
                                    >
                                        <div className="p-4 border-b border-slate-50 mb-2">
                                            <p className="text-sm font-black text-slate-800">{user?.username}</p>
                                            <p className="text-[10px] text-slate-400 font-bold truncate">{user?.email || 'student@quizmaster.com'}</p>
                                        </div>
                                        <button 
                                            onClick={() => {
                                                setIsSettingsOpen(true);
                                                setIsProfileOpen(false);
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-2xl transition-colors"
                                        >
                                            <Settings className="w-4 h-4" /> Account Settings
                                        </button>
                                        <button 
                                            onClick={() => {
                                                logout();
                                                navigate('/');
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-black text-red-500 hover:bg-red-50 rounded-2xl transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" /> Sign Out
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </nav>

                <main className="p-10 max-w-7xl mx-auto w-full">
                    <AnimatePresence mode="wait">
                        {activeTab === 'dashboard' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="dashboard">
                                <section className="mb-12">
                                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-blue-200">
                                        <div className="relative z-10 max-w-2xl">
                                            <h2 className="text-4xl font-black mb-4 leading-tight">Welcome back, {user?.username}! 🚀</h2>
                                            <p className="text-blue-100 font-bold text-lg mb-8 opacity-90">You have scheduled exams. Practice now to boost your rank!</p>
                                        </div>
                                    </div>
                                </section>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2 space-y-8">
                                        <div>
                                            <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                                Available Assessments
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {upcomingExams.map((quiz: any) => (
                                                    <div key={quiz.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all group">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                                                                <CalendarIcon className="w-6 h-6" />
                                                            </div>
                                                            <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Active</span>
                                                        </div>
                                                        <h4 className="font-black text-slate-800 text-lg mb-2">{quiz.title}</h4>
                                                        <div className="flex gap-4 mb-6">
                                                            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-xs">
                                                                <Clock className="w-3.5 h-3.5" /> {quiz.duration}m
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-slate-400 font-bold text-xs">
                                                                <TrendingUp className="w-3.5 h-3.5" /> {new Date(quiz.start_time).toLocaleDateString()}
                                                            </div>
                                                        </div>
                                                        <button 
                                                            onClick={() => navigate(`/quiz/${quiz.id}`)}
                                                            className="w-full bg-slate-900 py-4 rounded-2xl text-white font-black text-sm group-hover:bg-blue-600 shadow-xl shadow-slate-100 group-hover:shadow-blue-100 transition-all flex items-center justify-center gap-2"
                                                        >
                                                            Start Attempt <ChevronRight className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                                            <h3 className="text-lg font-black text-slate-800 mb-6">Exam Calendar</h3>
                                            <div className="bg-slate-50 rounded-2xl p-4">
                                                <div className="flex justify-between items-center mb-4 px-1">
                                                    <span className="text-sm font-black text-slate-800 uppercase tracking-tight">
                                                        {calDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                                    </span>
                                                    <div className="flex gap-1">
                                                        <button 
                                                            onClick={() => {
                                                                const d = new Date(calDate);
                                                                d.setMonth(d.getMonth() - 1);
                                                                setCalDate(d);
                                                            }}
                                                            className="p-1 bg-white rounded-md text-slate-400 hover:text-slate-800 transition-colors"
                                                        >
                                                            <ChevronLeft className="w-3 h-3" />
                                                        </button>
                                                        <button 
                                                            onClick={() => {
                                                                const d = new Date(calDate);
                                                                d.setMonth(d.getMonth() + 1);
                                                                setCalDate(d);
                                                            }}
                                                            className="p-1 bg-white rounded-md text-slate-400 hover:text-slate-800 transition-colors"
                                                        >
                                                            <ChevronRight className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-slate-300 mb-2">
                                                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d}>{d}</span>)}
                                                </div>
                                                <div className="grid grid-cols-7 gap-1">
                                                    {(() => {
                                                        const firstDay = new Date(calDate.getFullYear(), calDate.getMonth(), 1).getDay();
                                                        const daysInMonth = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0).getDate();
                                                        const today = new Date();

                                                        return [
                                                            ...Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />),
                                                            ...Array(daysInMonth).fill(0).map((_, i) => {
                                                                const day = i + 1;
                                                                const isToday = today.getDate() === day && today.getMonth() === calDate.getMonth() && today.getFullYear() === calDate.getFullYear();
                                                                const hasExam = upcomingExams.some(q => {
                                                                    const qDate = new Date(q.start_time);
                                                                    return qDate.getDate() === day && qDate.getMonth() === calDate.getMonth() && qDate.getFullYear() === calDate.getFullYear();
                                                                });

                                                                return (
                                                                    <div key={day} className={`aspect-square flex flex-col items-center justify-center rounded-lg text-[10px] font-bold transition-all relative ${
                                                                        isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 
                                                                        hasExam ? 'bg-blue-100 text-blue-600 cursor-pointer hover:bg-blue-200' : 'text-slate-400'
                                                                    }`}>
                                                                        {day}
                                                                        {hasExam && !isToday && <span className="absolute bottom-1 w-0.5 h-0.5 bg-blue-600 rounded-full"></span>}
                                                                    </div>
                                                                );
                                                            })
                                                        ];
                                                    })()}
                                                </div>
                                            </div>
                                            <div className="mt-6 space-y-4">
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-1">Scheduled Dates</p>
                                                {upcomingExams.map((q: any) => (
                                                    <div key={q.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                                                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex flex-col items-center justify-center text-blue-600">
                                                            <span className="text-[8px] font-black">
                                                                {new Date(q.start_time).toLocaleString('en-US', { month: 'short' })}
                                                            </span>
                                                            <span className="text-xs font-black leading-none">
                                                                {new Date(q.start_time).getDate()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="text-[11px] font-black text-slate-700">{q.title}</p>
                                                            <p className="text-[9px] text-slate-400 font-bold">{new Date(q.start_time).toLocaleTimeString()}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'exams' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="exams">
                                <header className="mb-12">
                                    <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">My Assessments</h1>
                                    <p className="text-slate-400 font-bold">Review your upcoming and completed exam history.</p>
                                </header>
                                
                                <div className="space-y-12">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                            <Clock className="w-5 h-5 text-blue-600" /> Upcoming
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {upcomingExams.map((quiz: any) => (
                                                <div key={quiz.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex justify-between items-center group">
                                                    <div>
                                                        <h4 className="font-black text-slate-800 text-xl mb-2">{quiz.title}</h4>
                                                        <p className="text-slate-400 font-bold text-sm">{new Date(quiz.start_time).toLocaleDateString()} • {new Date(quiz.start_time).toLocaleTimeString()}</p>
                                                    </div>
                                                    <button 
                                                        onClick={() => navigate(`/quiz/${quiz.id}`)}
                                                        className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center group-hover:bg-blue-600 transition-all shadow-lg"
                                                    >
                                                        <ChevronRight className="w-6 h-6" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                            <CheckCircle2 className="w-5 h-5 text-green-600" /> Completed
                                        </h3>
                                        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                                            <table className="w-full">
                                                <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                                                    <tr>
                                                        <th className="px-8 py-6">Assessment Name</th>
                                                        <th className="px-8 py-6">Status</th>
                                                        <th className="px-8 py-6 text-right">Score</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-50">
                                                    {myAttempts.map((a: any) => (
                                                        <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                                                            <td className="px-8 py-6">
                                                                <p className="font-bold text-slate-800">{a.quiz_title}</p>
                                                                <p className="text-[10px] text-slate-400 font-black uppercase">{new Date(a.submitted_at).toLocaleDateString()}</p>
                                                            </td>
                                                            <td className="px-8 py-6">
                                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${a.score >= a.passing_score ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                                    {a.score >= a.passing_score ? 'Pass' : 'Fail'}
                                                                </span>
                                                            </td>
                                                            <td className="px-8 py-6">
                                                                <span className="text-lg font-black text-slate-800">{a.score}%</span>
                                                            </td>
                                                            <td className="px-8 py-6 text-right">
                                                                <button 
                                                                    onClick={() => fetchAttemptDetails(a.id)}
                                                                    className="bg-slate-900 text-white px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2 ml-auto"
                                                                >
                                                                    <Eye className="w-3.5 h-3.5" /> View Result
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

                        {activeTab === 'results' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="results">
                                <header className="mb-12">
                                    <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Performance Analytics</h1>
                                    <p className="text-slate-400 font-bold">Visualize your assessment scores and academic growth.</p>
                                </header>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                                    <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                                        <h3 className="text-xl font-black text-slate-800 mb-10">Score Distribution</h3>
                                        <div className="h-80 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={chartData}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                                                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                                    <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={40}>
                                                        {chartData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.score >= 40 ? '#2563eb' : '#ef4444'} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="bg-blue-600 p-8 rounded-[2.5rem] shadow-xl shadow-blue-200 text-white">
                                            <p className="text-xs font-black uppercase tracking-widest text-blue-100 mb-2">Average Score</p>
                                            <h4 className="text-5xl font-black mb-4">{stats.avg}%</h4>
                                            <div className="flex items-center gap-2 text-sm font-bold text-blue-100 italic">
                                                <TrendingUp className="w-4 h-4" /> {stats.avg > 0 ? '+12% from last month' : 'No attempts yet'}
                                            </div>
                                        </div>
                                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                                            <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Assessment Stats</p>
                                            <div className="space-y-6">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-slate-600">Total Taken</span>
                                                    <span className="font-black text-slate-800 text-lg">{stats.total}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-slate-600">Passed</span>
                                                    <span className="font-black text-green-600 text-lg">{stats.passed}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-slate-600">Failed</span>
                                                    <span className="font-black text-red-500 text-lg">{stats.failed}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'leaderboard' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} key="leaderboard">
                                <header className="mb-12">
                                    <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Global Leaderboard</h1>
                                    <p className="text-slate-400 font-bold">See where you stand among the top performers.</p>
                                </header>

                                <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            <tr>
                                                <th className="px-10 py-6">Rank</th>
                                                <th className="px-10 py-6">Student</th>
                                                <th className="px-10 py-6">Exams</th>
                                                <th className="px-10 py-6">Avg Score</th>
                                                <th className="px-10 py-6 text-right">Total Points</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {leaderboard.map((entry: any, index: number) => {
                                                const isMe = entry.user_id === user?.id;
                                                return (
                                                    <tr key={entry.user_id} className={`transition-all ${isMe ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                                                        <td className="px-10 py-6">
                                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${
                                                                index === 0 ? 'bg-yellow-100 text-yellow-600' :
                                                                index === 1 ? 'bg-slate-100 text-slate-500' :
                                                                index === 2 ? 'bg-orange-100 text-orange-600' :
                                                                'bg-slate-50 text-slate-400'
                                                            }`}>
                                                                {index + 1}
                                                            </div>
                                                        </td>
                                                        <td className="px-10 py-6">
                                                            <div className="flex items-center gap-4">
                                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${isMe ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                                    {entry.username[0].toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <p className="font-black text-slate-800">{entry.username} {isMe && <span className="text-[10px] text-blue-600 ml-2">(You)</span>}</p>
                                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Student</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-10 py-6 font-bold text-slate-600">{entry.exams_taken}</td>
                                                        <td className="px-10 py-6 font-bold text-slate-600">{Math.round(entry.average_score)}%</td>
                                                        <td className="px-10 py-6 text-right">
                                                            <span className="text-lg font-black text-slate-800">{entry.total_score}</span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>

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
                            <h3 className="text-2xl font-black text-slate-800 mb-2">Account Settings</h3>
                            <p className="text-slate-400 font-bold mb-8 text-sm text-left">Update your personal information and student profile.</p>

                            <form onSubmit={handleUpdateProfile} className="space-y-6 text-left">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 text-left">Email Address</label>
                                        <input 
                                            type="email" 
                                            required
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all"
                                            value={settingsForm.email}
                                            onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-left">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 text-left">Roll Number</label>
                                            <input 
                                                type="text" 
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 focus:outline-none"
                                                value={settingsForm.roll_number}
                                                onChange={(e) => setSettingsForm({ ...settingsForm, roll_number: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 text-left">Institution</label>
                                            <input 
                                                type="text" 
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 focus:outline-none"
                                                value={settingsForm.institution}
                                                onChange={(e) => setSettingsForm({ ...settingsForm, institution: e.target.value })}
                                            />
                                        </div>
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
                                        {updateStatus === 'updating' ? 'Updating...' : 
                                         updateStatus === 'success' ? <><CheckCircle2 className="w-5 h-5" /> Saved</> : 
                                         updateStatus === 'error' ? 'Failed' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Detailed Result Modal */}
            <AnimatePresence>
                {selectedAttempt && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedAttempt(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] relative z-10 shadow-2xl p-12">
                            <div className="flex justify-between items-center mb-12">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">{selectedAttempt.quiz_title}</h2>
                                    <p className="text-slate-400 font-bold">Submission Analysis & Detailed Feedback</p>
                                </div>
                                <div className={`px-8 py-3 rounded-2xl font-black text-lg ${selectedAttempt.score >= selectedAttempt.passing_score ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                    {selectedAttempt.score}% {selectedAttempt.score >= selectedAttempt.passing_score ? 'PASSED' : 'FAILED'}
                                </div>
                            </div>

                            <div className="space-y-8">
                                {selectedAttempt.questions.map((q: any, idx: number) => {
                                    const studentAns = selectedAttempt.answers[idx];
                                    const isCorrect = q.type === 'mcq' ? studentAns === q.correct_answer : studentAns?.toLowerCase().trim() === q.correct_answer?.toLowerCase().trim();
                                    
                                    return (
                                        <div key={q.id} className={`p-8 rounded-[2rem] border-2 ${isCorrect ? 'border-green-50 bg-green-50/20' : 'border-red-50 bg-red-50/20'}`}>
                                            <div className="flex gap-4 mb-6">
                                                <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-black text-xs shadow-sm">Q{idx+1}</span>
                                                <h4 className="text-xl font-black text-slate-800">{q.question_text}</h4>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-6 mb-6">
                                                <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                                                    <p className="text-[10px] font-black uppercase text-slate-300 mb-1">Your Answer</p>
                                                    <p className={`font-bold ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                                                        {q.type === 'mcq' ? (q.options[studentAns] || 'Unanswered') : (studentAns || 'Unanswered')}
                                                    </p>
                                                </div>
                                                <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                                                    <p className="text-[10px] font-black uppercase text-slate-300 mb-1">Correct Answer</p>
                                                    <p className="text-green-600 font-bold">
                                                        {q.type === 'mcq' ? q.options[q.correct_answer] : q.correct_answer}
                                                    </p>
                                                </div>
                                            </div>

                                            {q.explanation && (
                                                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-sm text-blue-800 font-medium">
                                                    <span className="font-black">Feedback: </span>{q.explanation}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-12 pt-8 border-t border-slate-100 flex justify-end gap-4">
                                <button className="bg-slate-50 text-slate-600 px-6 py-3 rounded-xl font-black text-sm hover:bg-slate-100 transition-all">DOWNLOAD PDF</button>
                                <button onClick={() => setSelectedAttempt(null)} className="bg-slate-900 text-white px-10 py-3 rounded-xl font-black text-sm active:scale-95 transition-all">CLOSE</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentDashboard;
