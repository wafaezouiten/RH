import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Lock, CheckCircle2, User, Mail, Shield, Building } from 'lucide-react';
import api from '../../lib/axios';
import { Avatar, AvatarFallback } from "../ui/avatar";

interface ProfileSlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  roleDetails: { initials: string; title: string };
}

export function ProfileSlideOver({ isOpen, onClose, user, roleDetails }: ProfileSlideOverProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("Les nouveaux mots de passe ne correspondent pas.", "error");
      return;
    }

    setIsLoading(true);
    try {
      await api.put('/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword
      });
      showToast("Mot de passe modifié avec succès.", "success");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || error.response?.data?.errors?.current_password?.[0] || "Erreur lors de la modification du mot de passe.";
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100] transition-opacity"
        onClick={onClose}
      />

      {/* Slide Over Panel */}
      <div className={`fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[110] transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-[#00236f]">Mon Profil</h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Toast */}
          {toast && (
            <div className={`p-4 rounded-xl flex items-start gap-3 ${toast.type === 'success' ? 'bg-[#006f4e]/10 text-[#006f4e]' : 'bg-red-50 text-red-600'}`}>
              {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <Shield className="w-5 h-5 shrink-0 mt-0.5" />}
              <p className="text-sm font-medium">{toast.message}</p>
            </div>
          )}

          {/* User Info Card */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col items-center text-center">
            <Avatar className="w-20 h-20 shadow-md mb-4 border-4 border-white">
              <AvatarFallback className="bg-[#00236f] text-white text-xl font-bold">
                {roleDetails.initials}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-bold text-[#00236f] mb-1">
              {user?.prenom} {user?.name}
            </h3>
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
              {roleDetails.title}
            </p>
          </div>

          {/* Personal Details */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Informations Personnelles</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Adresse Email</p>
                  <p className="text-sm font-semibold text-slate-900">{user?.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Département</p>
                  <p className="text-sm font-semibold text-slate-900">{user?.departement?.name || 'Non assigné'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Rôle d'accès</p>
                  <p className="text-sm font-semibold text-slate-900">{user?.role?.name || 'Employé'}</p>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Change Password Form */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              Changer le mot de passe
            </h4>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Mot de passe actuel</label>
                <input 
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Nouveau mot de passe</label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Confirmer le mot de passe</label>
                <input 
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00236f]/20 transition-all"
                />
              </div>
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 bg-[#00236f] hover:bg-[#00174a] text-white py-3 rounded-xl font-semibold text-sm transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Modification...' : 'Mettre à jour le mot de passe'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </>,
    document.body
  );
}
