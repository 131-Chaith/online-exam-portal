import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Monitor, Settings, GraduationCap, 
  Shield, Zap, BarChart, Users, Phone, Mail
} from 'lucide-react';

const LandingPage = () => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-[100] bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center h-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-100 italic">Q</div>
            <span className="text-xl font-black text-slate-900 tracking-tight">QuizMaster</span>
          </div>
          <div className="hidden md:flex items-center gap-10">
            <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Home</button>
            <button onClick={() => scrollTo('features')} className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Features</button>
            <button onClick={() => scrollTo('pricing')} className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Pricing</button>
            <button onClick={() => scrollTo('contact')} className="text-sm font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest">Contact</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-50/50 -z-10 skew-x-[-12deg] translate-x-20" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center md:text-left grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 shadow-sm shadow-blue-50">Award Winning Platform</span>
                <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 leading-[1.05] tracking-tight">
                    Smart Exams, <br />
                    <span className="text-blue-600 italic">Brighter</span> Results.
                </h1>
                <p className="text-lg text-slate-400 font-bold mb-10 max-w-lg leading-relaxed">
                    The next generation of online assessment is here. Secure, scalable, and stunningly simple.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 items-center md:items-start">
                    <button onClick={() => scrollTo('portals')} className="px-10 py-5 bg-blue-600 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95">Get Started Free</button>
                    <button onClick={() => scrollTo('features')} className="px-10 py-5 bg-white text-slate-400 rounded-3xl font-black text-sm uppercase tracking-widest border border-slate-100 hover:bg-slate-50 transition-all active:scale-95">Explore Features</button>
                </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative">
                <div className="aspect-square bg-gradient-to-br from-blue-600 to-indigo-600 rounded-[4rem] shadow-3xl shadow-blue-100 flex items-center justify-center p-12">
                    <Monitor className="w-full h-full text-white/20 stroke-[1]" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%]">
                        <div className="bg-white rounded-[2.5rem] p-10 shadow-3xl border border-slate-50 relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl group-hover:bg-blue-100/50 transition-colors" />
                            <div className="relative z-10">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-lg shadow-blue-100">
                                        <GraduationCap className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-900 leading-none mb-1">Inspiration</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">Daily Wisdom</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <p className="text-xl md:text-2xl font-black text-slate-800 leading-tight tracking-tight italic">
                                        "Education is not the learning of facts, but the training of the mind to think."
                                    </p>
                                    <div className="flex items-center gap-3 pt-4">
                                        <div className="h-0.5 w-6 bg-blue-600 rounded-full" />
                                        <p className="text-xs font-black text-blue-600 uppercase tracking-[0.2em]">Albert Einstein</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
      </section>

      {/* Portals Section */}
      <section id="portals" className="py-24 bg-slate-50/50 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Choose Your Portal</h2>
            <p className="text-slate-400 font-bold">Select the interface that matches your role today.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="bg-white rounded-[3.5rem] shadow-2xl shadow-slate-100 border border-slate-100 p-12 flex flex-col items-center text-center hover:-translate-y-2 transition-all group">
              <div className="w-24 h-24 rounded-[2rem] bg-indigo-50 text-indigo-600 flex items-center justify-center mb-8 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Settings className="w-12 h-12" />
              </div>
              <h3 className="text-3xl font-black text-slate-900 mb-4">Admin Hub</h3>
              <p className="text-slate-400 font-bold mb-10 max-w-[280px]">Automate your exam workflow, analyze deep analytics, and manage students.</p>
              <Link to="/login" className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-100 hover:bg-black transition-all">Enter Hub</Link>
            </div>

            <div className="bg-white rounded-[3.5rem] shadow-2xl shadow-slate-100 border border-slate-100 p-12 flex flex-col items-center text-center hover:-translate-y-2 transition-all group">
              <div className="w-24 h-24 rounded-[2rem] bg-blue-50 text-blue-600 flex items-center justify-center mb-8 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                <GraduationCap className="w-12 h-12" />
              </div>
              <h3 className="text-3xl font-black text-slate-900 mb-4">Student Portal</h3>
              <p className="text-slate-400 font-bold mb-10 max-w-[280px]">Take assessments in a secure environment, track your progress, and excel.</p>
              <Link to="/login" className="w-full bg-blue-600 text-white py-6 rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-50 hover:bg-blue-700 transition-all">Start Portal</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                <div className="space-y-8">
                    <span className="text-sm font-black text-blue-600 uppercase tracking-widest">Why QuizMaster?</span>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">Advanced tools for <br />modern education.</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8">
                        {[
                            { icon: Shield, title: 'Ironclad Security', desc: 'Secure browser and anti-cheat mechanisms.' },
                            { icon: Zap, title: 'Instant Results', desc: 'Automatic grading and real-time feedback.' },
                            { icon: BarChart, title: 'Deep Analytics', desc: 'Detailed performance insights for every student.' },
                            { icon: Users, title: 'Easy Management', desc: 'Manage thousands of students effortlessly.' }
                        ].map((f, i) => (
                            <div key={i} className="space-y-3">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 shadow-sm border border-slate-100">
                                    <f.icon className="w-6 h-6" />
                                </div>
                                <h4 className="font-black text-slate-800 uppercase text-[10px] tracking-widest">{f.title}</h4>
                                <p className="text-sm text-slate-400 font-bold leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-blue-600 rounded-[4rem] p-12 shadow-3xl shadow-blue-100 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-full bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative text-white space-y-8">
                        <div className="h-1 bg-white/20 rounded-full w-24" />
                        <h3 className="text-3xl font-black leading-tight">"The platform transformed our examination cycle from 3 weeks to 3 days."</h3>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-white/20" />
                            <div>
                                <p className="font-black italic">David Anderson</p>
                                <p className="text-xs text-blue-200 font-bold uppercase tracking-widest">Dean of Engineering</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 bg-slate-50 relative overflow-hidden">
        <div className="absolute top-1/2 left-0 w-full h-full bg-blue-600 -skew-y-3 translate-y-32 -z-10" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-16 text-slate-900">
                <h2 className="text-4xl font-black mb-4">Transparent Pricing</h2>
                <p className="text-slate-400 font-bold">Invest in better outcomes for your students.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { plan: 'Starter', price: '$0', desc: 'Perfect for small tutors and individuals.' },
                    { plan: 'Pro', price: '$49', desc: 'For growing schools and small universities.', popular: true },
                    { plan: 'Enterprise', price: 'Custom', desc: 'Full custom branding and high-volume limits.' }
                ].map((p, i) => (
                    <div key={i} className={`bg-white rounded-[3rem] p-10 border ${p.popular ? 'border-blue-500 shadow-2xl shadow-blue-100 scale-105 relative z-10' : 'border-slate-100 shadow-xl'}`}>
                        {p.popular && <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">Most Popular</div>}
                        <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-2">{p.plan}</h4>
                        <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-4xl font-black text-slate-900">{p.price}</span>
                            {p.price !== 'Custom' && <span className="text-slate-400 font-bold">/mo</span>}
                        </div>
                        <p className="text-sm text-slate-400 font-bold mb-10 leading-relaxed h-12">{p.desc}</p>
                        <button className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${p.popular ? 'bg-blue-600 text-white shadow-xl shadow-blue-100 hover:bg-blue-700' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>Get Started</button>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-20">
            <div className="space-y-8">
                <h2 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">Get in touch with <br />the future.</h2>
                <p className="text-lg text-slate-400 font-bold max-w-sm">Have questions about integrations or volume pricing? Our team is here to help.</p>
                <div className="space-y-6 pt-4">
                    <div className="flex items-center gap-6 group">
                        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <Phone className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Call Us</p>
                            <p className="text-lg font-black text-slate-800">+1 (800) QUIZ-PRO</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6 group">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                            <Mail className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Us</p>
                            <p className="text-lg font-black text-slate-800">hello@quizmaster.com</p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-100 shadow-sm">
                <form className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">First Name</label>
                            <input type="text" className="w-full bg-white border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 outline-none focus:border-blue-500 transition-all shadow-sm" placeholder="John" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email</label>
                            <input type="email" className="w-full bg-white border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 outline-none focus:border-blue-500 transition-all shadow-sm" placeholder="john@example.com" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Message</label>
                        <textarea rows={4} className="w-full bg-white border border-slate-100 rounded-2xl p-4 font-bold text-slate-700 outline-none focus:border-blue-500 transition-all shadow-sm resize-none" placeholder="How can we help?" />
                    </div>
                    <button type="button" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-slate-100 hover:bg-black transition-all active:scale-95">Send Message</button>
                </form>
            </div>
        </div>
      </section>

      <footer className="py-12 bg-slate-900 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[120px]" />
        <div className="relative z-10 max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12 border-b border-white/5 pb-12">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black italic">Q</div>
                    <span className="text-lg font-black text-white tracking-tight">QuizMaster</span>
                </div>
                <div className="flex gap-8">
                    <button onClick={() => scrollTo('features')} className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">Features</button>
                    <button onClick={() => scrollTo('pricing')} className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">Pricing</button>
                    <button onClick={() => scrollTo('contact')} className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">Contact</button>
                </div>
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">&copy; 2026 Online Quiz Master. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

