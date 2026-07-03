import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import api from '../../lib/axios';

interface LoginPageProps {
  onNavigate?: (item: string) => void;
  onLoginSuccess?: (token: string, roleName: string, user: any) => void;
}

export function LoginPage({ onNavigate, onLoginSuccess }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/login', { email, password });
      
      const { token, user } = response.data;
      const roleName = user.role?.name || 'Employee'; // Fallback to 'Employee'

      if (onLoginSuccess) {
        onLoginSuccess(token, roleName, user);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Identifiants invalides ou erreur serveur.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#f8f9fc] to-[#e4f3f0] p-4 font-sans">
      <div className="w-full max-w-[420px] bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-10">
        
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <h1 className="text-[20px] font-semibold text-[#143265] tracking-tight">
            Élan Corporate
          </h1>
        </div>

        {/* Headings */}
        <div className="text-center mb-10">
          <h2 className="text-[22px] font-medium text-[#111827] mb-2 tracking-tight">Welcome Back</h2>
          <p className="text-[14px] text-gray-500">Access your orchestrated workspace.</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleLogin}>
          {/* Email Address */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold text-gray-500 tracking-widest uppercase">
              Email Address
            </label>
            <input 
              type="email" 
              placeholder="sarah.johnson@elan.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 text-sm border border-gray-100 rounded-lg text-gray-900 placeholder:text-gray-300 focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-colors shadow-sm"
            />
          </div>

          {/* Password */}
          <div className="space-y-2 pb-2">
             <label className="block text-[11px] font-bold text-gray-500 tracking-widest uppercase">
              Password
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2.5 text-sm border border-gray-100 rounded-lg text-gray-900 focus:outline-none focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-colors shadow-sm"
                style={{ letterSpacing: showPassword || !password ? 'normal' : '0.3em' }}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center justify-between pb-2">
            <a href="#" className="text-[13px] font-bold text-[#143265] hover:underline">
              Forgot password?
            </a>
          </div>

          {/* Sign In Button */}
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#143265] hover:bg-[#0f2752] text-white text-[14px] font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="w-[18px] h-[18px]" />
              </>
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-3 text-[10px] font-bold text-gray-400 tracking-widest uppercase">
              Enterprise SSO
            </span>
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="mt-12 text-center flex flex-col items-center gap-5">
        <div className="flex items-center gap-6 text-[11px] font-bold text-gray-400 tracking-widest uppercase">
          <button 
            onClick={() => onNavigate?.("terms")} 
            className="hover:text-gray-500 transition-colors uppercase"
          >
            Terms of Service
          </button>
          <a href="#" className="hover:text-gray-500 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-gray-500 transition-colors">Security</a>
        </div>
        <p className="text-[10px] font-semibold text-gray-400 tracking-widest uppercase">
          © 2024 Élan Corporate. All rights reserved.
        </p>
      </div>
    </div>
  );
}
