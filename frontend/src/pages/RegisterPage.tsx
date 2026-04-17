import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Mail, Lock, Loader2, ArrowLeft, School, Hash, ShieldCheck } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    roll_number: '',
    institution: '',
    email: '',
    role: 'student'
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      console.log(`Attempting Registration at: ${API_URL}/auth/register`);
      // 1. Register
      await axios.post(`${API_URL}/auth/register`, formData);
      
      console.log("Registration successful, attempting auto-login...");
      // 2. Auto-login after registration
      const loginRes = await axios.post(`${API_URL}/auth/login`, {
        username: formData.username,
        password: formData.password
      });
      
      login(loginRes.data.token, loginRes.data.user);
      console.log("Auto-login successful");
      
      // 3. Redirect to appropriate dashboard
      navigate(formData.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err: any) {
      console.error("Registration Error Details:", err);
      const serverError = err.response?.data?.error || err.response?.data?.message;
      setError(serverError || 'Registration failed. Check if username is taken or if backend is online.');
    } finally {
      setIsLoading(false);
    }

  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 py-12">
      <Link to="/login" className="mb-8 flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors font-bold text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Sign In
      </Link>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100"
      >
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm italic font-black text-2xl">
            Q
          </div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">
            Create Your Account
          </h2>
          <p className="text-slate-400 font-bold mt-2">
            Join the QuizMaster platform today.
          </p>
        </div>

        <div className="flex gap-4 p-1.5 bg-slate-50 rounded-2xl mb-10">
            {['student', 'admin'].map((r) => (
                <button
                    key={r}
                    type="button"
                    onClick={() => setFormData({...formData, role: r})}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                        formData.role === r 
                        ? 'bg-blue-600 text-white shadow-xl shadow-blue-100' 
                        : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
                    }`}
                >
                    {r}
                </button>
            ))}
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-black uppercase tracking-widest rounded-2xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Username</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold"
                  placeholder="CoolUsername2026"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold"
                  placeholder="student@university.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold"
                  placeholder="••••••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            {formData.role === 'student' && (
              <>
                <div>
                  <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1 text-left">Roll Number</label>
                  <div className="relative">
                    <Hash className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold"
                      placeholder="STU-2026-001"
                      value={formData.roll_number}
                      onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2 px-1 text-left">Institution</label>
                  <div className="relative">
                    <School className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold"
                      placeholder="Tech University"
                      value={formData.institution}
                      onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    />
                  </div>
                </div>
              </>
            )}

            {formData.role === 'admin' && (
                <div className="md:col-span-2 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center gap-4">
                    <ShieldCheck className="w-6 h-6 text-indigo-600" />
                    <div>
                        <p className="text-xs font-black text-indigo-900 uppercase tracking-tight text-left">Admin Privileges</p>
                        <p className="text-[10px] text-indigo-400 font-bold text-left">You are registering as a system administrator.</p>
                    </div>
                </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 shadow-xl shadow-blue-100 uppercase tracking-widest`}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Complete Registration'}
          </button>
        </form>

        <p className="mt-8 text-center text-slate-400 text-sm font-bold">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
