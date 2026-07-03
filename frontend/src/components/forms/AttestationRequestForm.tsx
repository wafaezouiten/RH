import React, { useState } from 'react';
import { X, Send } from 'lucide-react';

export interface AttestationRequestData {
  type: string;
  langue: string;
  comment: string;
}

interface AttestationRequestFormProps {
  onSubmit?: (data: AttestationRequestData) => void;
  onCancel?: () => void;
}

export function AttestationRequestForm({ 
  onSubmit, 
  onCancel 
}: AttestationRequestFormProps) {
  const [formData, setFormData] = useState<AttestationRequestData>({
    type: 'Attestation de travail',
    langue: 'Français',
    comment: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    } else {
      console.log('Demande soumise:', formData);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] w-full max-w-[500px] mx-auto overflow-hidden font-sans border border-slate-100">
      <div className="p-8">
        
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-[20px] font-medium text-[#00236f] tracking-tight">Demander une attestation</h2>
            <p className="text-[13px] text-slate-500 mt-1">Sélectionnez le document dont vous avez besoin.</p>
          </div>
          <button 
            onClick={onCancel} 
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-2">
            <label htmlFor="type" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Type de document
            </label>
            <div className="relative">
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors appearance-none text-slate-700 font-medium"
              >
                <option value="Attestation de travail">Attestation de travail</option>
                <option value="Attestation de salaire">Attestation de salaire</option>
                <option value="Attestation d'employeur">Attestation d'employeur</option>
                <option value="Justificatif de domicile pro">Justificatif de domicile pro</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="langue" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Langue
            </label>
            <div className="relative">
              <select
                id="langue"
                name="langue"
                value={formData.langue}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors appearance-none text-slate-700 font-medium"
              >
                <option value="Français">Français</option>
                <option value="Anglais">Anglais</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="comment" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Note (Optionnelle)
            </label>
            <textarea
              id="comment"
              name="comment"
              value={formData.comment}
              onChange={handleChange}
              rows={3}
              placeholder="Ex: J'en ai besoin pour une démarche de prêt bancaire..."
              className="w-full px-4 py-3.5 text-[13px] bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors placeholder:text-slate-400 text-slate-700 resize-none font-medium"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3.5 text-[14px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-[2] py-3.5 px-4 text-[14px] font-medium text-white bg-[#00236f] hover:bg-[#00174a] rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Send className="w-[18px] h-[18px]" />
              Demander
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
