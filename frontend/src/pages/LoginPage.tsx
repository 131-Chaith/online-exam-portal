import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Monitor, Mail, Lock, Loader2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'student' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    if (isLogin) {
      try {
        console.log(`Attempting Login at: ${API_URL}/auth/login`);
        const response = await axios.post(`${API_URL}/auth/login`, formData);
        console.log("Login Response:", response.data);
        
        login(response.data.token, response.data.user);
        navigate(response.data.user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
      } catch (err: any) {
        console.error("Login Error Details:", err);
        const serverError = err.response?.data?.error || err.response?.data?.message;
        setError(serverError || 'Connection failed. Ensure VITE_API_URL is correct and backend is running.');
      } finally {
        setIsLoading(false);
      }
    } else {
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
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <Link to="/" className="mb-8 flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-10 rounded-2xl shadow-xl border border-gray-100"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-blue-50 text-[#1a64b4] rounded-2xl flex items-center justify-center mb-4">
            <Monitor className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">
            Sign In
          </h2>
          <p className="text-gray-500 mt-2 text-sm font-bold uppercase tracking-widest text-center">
            QuizMaster Portal
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">Username</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                placeholder="Your username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">Password</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-3 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#1a64b4] hover:bg-[#15539e] text-white font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? 'Login to Portal' : 'Create Account')}
          </button>
        </form>

        <div className="mt-8 text-center text-slate-400 text-sm font-bold">
          Don't have an account?{' '}
          <Link 
            to="/register"
            className="text-blue-600 hover:underline font-black"
          >
            Create an account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
