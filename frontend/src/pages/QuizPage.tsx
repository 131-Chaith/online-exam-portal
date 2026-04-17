import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
    ChevronRight, ChevronLeft, Save, 
    Send, CheckCircle2, AlertCircle, RefreshCcw, 
    Terminal, LayoutList, Flag, Timer
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const QuizPage = () => {
    const { id } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState<any>(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [flags, setFlags] = useState<Record<number, boolean>>({});
    const [timeLeft, setTimeLeft] = useState(0);

    const [isSyncing, setIsSyncing] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [score, setScore] = useState(0);
    const [codingLanguage, setCodingLanguage] = useState('python');
    const [consoleOutput, setConsoleOutput] = useState('');

    const answersRef = useRef(answers);
    useEffect(() => { answersRef.current = answers; }, [answers]);

    useEffect(() => {
        if (!token) {
            navigate('/student/login');
            return;
        }

        const fetchQuiz = async () => {
            try {
                const res = await axios.get(`${API_URL}/quizzes/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setQuiz(res.data);
                
                // Resume from existing attempt if available
                if (res.data.attempt) {
                    setAnswers(res.data.attempt.answers || {});
                    console.log("Resumed existing attempt:", res.data.attempt);
                }
                
                // Use server-calculated remaining time
                setTimeLeft(res.data.remainingTime);
            } catch (err) { 
                console.error("Failed to fetch quiz:", err); 
            }
        };

        fetchQuiz();

        // Auto-sync every 15 seconds
        const syncInterval = setInterval(() => {
            syncData('in_progress');
        }, 15000);

        return () => clearInterval(syncInterval);
    }, [id, token]);

    useEffect(() => {
        if (timeLeft > 0 && !isFinished) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0 && quiz && !isFinished) {
            handleFinish();
        }
    }, [timeLeft, isFinished]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const syncData = async (status: string) => {
        if (!quiz || isFinished) return;
        setIsSyncing(true);
        try {
            await axios.post(`${API_URL}/attempts/sync`, {
                quizId: id,
                answers: answersRef.current,
                status,
                score: status === 'submitted' ? calculateScore() : 0
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (err) { console.error("Sync failed:", err); }
        finally { setIsSyncing(false); }
    };

    const calculateScore = () => {
        let s = 0;
        quiz.questions.forEach((q: any, idx: number) => {
            const ans = answersRef.current[idx];
            if (q.type === 'mcq') {
                if (ans === q.correct_answer) s += (100 / quiz.questions.length);
            } else if (q.type === 'short_answer') {
                if (ans?.toLowerCase().trim() === q.correct_answer.toLowerCase().trim()) s += (100 / quiz.questions.length);
            } else if (q.type === 'coding') {
                s += (100 / quiz.questions.length); // Assume coding tasks are pass/fail for simulation
            }
        });
        return Math.min(100, Math.round(s));
    };

    const handleFinish = async () => {
        const finalScore = calculateScore();
        setScore(finalScore);
        setIsFinished(true);
        await syncData('submitted');
    };

    const runCode = () => {
        setConsoleOutput(`Running ${codingLanguage} script...\n> Compilation successful\n> Output: Hello World\n> Execution time: 12ms`);
    };

    if (!quiz) return <div className="min-h-screen flex items-center justify-center font-black text-slate-400">LOADING ASSESSMENT...</div>;

    if (isFinished) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 max-w-xl w-full text-center">
                    <div className={`w-24 h-24 rounded-full mx-auto mb-8 flex items-center justify-center ${score >= quiz.passing_score ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {score >= quiz.passing_score ? <CheckCircle2 className="w-12 h-12" /> : <AlertCircle className="w-12 h-12" />}
                    </div>
                    <h2 className="text-4xl font-black text-slate-800 mb-2">{score >= quiz.passing_score ? 'Congratulations!' : 'Keep Practicing!'}</h2>
                    <p className="text-slate-400 font-bold mb-8">You have completed the assessment.</p>
                    
                    <div className="bg-slate-50 p-8 rounded-[2rem] mb-10">
                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Your Final Score</p>
                        <h3 className={`text-6xl font-black ${score >= quiz.passing_score ? 'text-green-600' : 'text-red-600'}`}>{score} %</h3>
                        <p className="mt-4 font-bold text-slate-500">Passing Requirement: {quiz.passing_score}%</p>
                    </div>

                    <button onClick={() => navigate('/student/dashboard')} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-xl shadow-slate-200 hover:shadow-2xl transition-all">
                        BACK TO DASHBOARD
                    </button>
                </motion.div>
            </div>
        );
    }

    const q = quiz.questions[currentQuestion];

    return (
        <div className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans">
            {/* Header */}
            <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-black text-sm">Q</div>
                    <h1 className="font-black text-slate-800 tracking-tight truncate max-w-xs">{quiz.title}</h1>
                </div>
                
                <div className="flex items-center gap-8">
                    <div className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
                        {isSyncing ? <><RefreshCcw className="w-3 h-3 animate-spin" /> Syncing Progress</> : <><Save className="w-3 h-3" /> Auto-saved</>}
                    </div>
                    <div className={`flex items-center gap-3 px-6 py-2 rounded-xl font-mono text-lg font-black border-2 ${timeLeft < 300 ? 'bg-red-50 border-red-200 text-red-600' : 'bg-slate-50 border-slate-100 text-slate-800'}`}>
                        <Timer className="w-5 h-5" />
                        {formatTime(timeLeft)}
                    </div>
                    <button onClick={handleFinish} className="bg-red-600 text-white px-8 py-2.5 rounded-xl font-black text-xs shadow-lg shadow-red-100 hover:bg-red-700 active:scale-95 transition-all uppercase tracking-widest">
                        Finish
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Palette Sidebar */}
                <aside className="w-80 bg-white border-r border-slate-100 flex flex-col p-6 shrink-0 h-full overflow-y-auto">
                    <div className="flex items-center gap-2 mb-8">
                        <LayoutList className="w-5 h-5 text-slate-400" />
                        <span className="font-black text-slate-400 text-xs uppercase tracking-widest">Question Palette</span>
                    </div>

                    <div className="space-y-8 flex-1">
                        {['mcq', 'short_answer', 'coding'].map(type => {
                            const typeQuestions = quiz.questions.filter((q: any) => q.type === type);
                            if (typeQuestions.length === 0) return null;

                            return (
                                <div key={type} className="space-y-4">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">{type.replace('_', ' ')} Section</h3>
                                    <div className="grid grid-cols-4 gap-2">
                                        {quiz.questions.map((q: any, idx: number) => {
                                            if (q.type !== type) return null;
                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => setCurrentQuestion(idx)}
                                                    className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center font-black text-sm transition-all relative ${
                                                        currentQuestion === idx 
                                                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                                                        : answers[idx] !== undefined 
                                                            ? 'bg-slate-900 border-slate-900 text-white' 
                                                            : 'bg-slate-50 border-slate-100 text-slate-400'
                                                    }`}
                                                >
                                                    {idx + 1}
                                                    {flags[idx] && <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8 space-y-3">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-slate-900"></div> Answered</span>
                            <span>{Object.keys(answers).length} / {quiz.questions.length}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-red-500"></div> Flagged</span>
                            <span>{Object.keys(flags).length}</span>
                        </div>
                    </div>
                </aside>

                {/* Question Area */}
                <main className="flex-1 overflow-y-auto bg-slate-50 p-12">
                    <div className="max-w-4xl mx-auto h-full flex flex-col">
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={currentQuestion}
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="bg-white p-12 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200 flex-1 flex flex-col"
                            >
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-4">
                                        <span className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black">Q{currentQuestion + 1}</span>
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2 font-black text-slate-300 uppercase tracking-widest text-[9px]">
                                                {q.type.replace('_', ' ')} SECTION
                                            </div>
                                            <div className="h-1 w-12 bg-blue-600 rounded-full mt-1"></div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => setFlags({...flags, [currentQuestion]: !flags[currentQuestion]})}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${flags[currentQuestion] ? 'bg-red-50 text-red-600' : 'text-slate-400 hover:bg-slate-50'}`}
                                    >
                                        <Flag className={`w-4 h-4 ${flags[currentQuestion] ? 'fill-red-600' : ''}`} /> {flags[currentQuestion] ? 'FLAGGED' : 'FLAG FOR REVIEW'}
                                    </button>
                                </div>

                                <h2 className="text-3xl font-black text-slate-800 leading-tight mb-12">{q.question_text}</h2>

                                <div className="flex-1">
                                    {q.type === 'mcq' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {q.options.map((option: string, idx: number) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setAnswers({ ...answers, [currentQuestion]: idx.toString() })}
                                                    className={`group relative text-left p-6 rounded-[1.5rem] border-2 transition-all flex items-center gap-6 ${
                                                        answers[currentQuestion] === idx.toString() 
                                                        ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-300' 
                                                        : 'bg-slate-50 border-slate-50 hover:border-slate-200 text-slate-600'
                                                    }`}
                                                >
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${answers[currentQuestion] === idx.toString() ? 'bg-white/10' : 'bg-white'}`}>
                                                        {String.fromCharCode(65 + idx)}
                                                    </div>
                                                    <span className="font-bold text-lg">{option}</span>
                                                    {answers[currentQuestion] === idx.toString() && <CheckCircle2 className="w-6 h-6 ml-auto" />}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {q.type === 'short_answer' && (
                                        <textarea 
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl p-8 outline-none font-bold text-xl text-slate-800 focus:bg-white focus:border-slate-900 transition-all h-64"
                                            placeholder="Type your answer here..."
                                            value={answers[currentQuestion] || ''}
                                            onChange={(e) => setAnswers({...answers, [currentQuestion]: e.target.value})}
                                        />
                                    )}

                                    {q.type === 'coding' && (
                                        <div className="flex flex-col h-full rounded-[1.5rem] overflow-hidden border-2 border-slate-100">
                                            <div className="bg-slate-900 px-6 py-3 flex items-center justify-between">
                                                <div className="flex gap-4">
                                                    <select 
                                                        value={codingLanguage} 
                                                        onChange={(e) => setCodingLanguage(e.target.value)}
                                                        className="bg-slate-800 text-slate-400 text-xs font-black uppercase px-3 py-1.5 rounded-lg outline-none border border-slate-700"
                                                    >
                                                        <option value="python">Python 3</option>
                                                        <option value="javascript">JavaScript</option>
                                                        <option value="java">Java 11</option>
                                                    </select>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={runCode} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-green-500 px-4 py-1.5 rounded-lg text-xs font-black uppercase">
                                                        <RefreshCcw className="w-3 h-3" /> Run
                                                    </button>
                                                    <button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-xs font-black uppercase">
                                                        <CheckCircle2 className="w-3 h-3" /> Submit Task
                                                    </button>
                                                </div>
                                            </div>
                                            <textarea 
                                                className="flex-1 bg-[#1e293b] text-blue-100 p-8 font-mono text-lg outline-none resize-none"
                                                spellCheck={false}
                                                value={answers[currentQuestion] || ''}
                                                onChange={(e) => setAnswers({...answers, [currentQuestion]: e.target.value})}
                                                placeholder={`Write your ${codingLanguage} code here...`}
                                            />
                                            {consoleOutput && (
                                                <div className="h-32 bg-slate-800 border-t border-slate-700 p-4 overflow-y-auto">
                                                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                                                        <Terminal className="w-3 h-3" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Console Output</span>
                                                    </div>
                                                    <pre className="text-xs font-mono text-slate-300">{consoleOutput}</pre>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        <div className="flex items-center justify-between mt-10">
                            <button 
                                onClick={() => setCurrentQuestion(currentQuestion - 1)}
                                disabled={currentQuestion === 0}
                                className="flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-slate-400 hover:bg-slate-200 transition-all disabled:opacity-30"
                            >
                                <ChevronLeft className="w-5 h-5" /> PREVIOUS
                            </button>
                            <div className="flex items-center gap-2">
                                <span className="text-slate-300 font-black">PROGRESS</span>
                                <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-900 transition-all" style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}></div>
                                </div>
                            </div>
                            {currentQuestion === quiz.questions.length - 1 ? (
                                <button 
                                    onClick={handleFinish}
                                    className="flex items-center gap-3 px-10 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-2xl shadow-slate-200 hover:bg-black active:scale-95 transition-all"
                                >
                                    FINISH EXAM <Send className="w-5 h-5" />
                                </button>
                            ) : (
                                <button 
                                    onClick={() => setCurrentQuestion(currentQuestion + 1)}
                                    className="flex items-center gap-3 px-10 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-2xl shadow-slate-200 hover:bg-black active:scale-95 transition-all"
                                >
                                    NEXT <ChevronRight className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default QuizPage;
