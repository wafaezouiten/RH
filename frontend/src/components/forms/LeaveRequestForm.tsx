import React, { useState, useMemo } from 'react';
import { X, Info, Send } from 'lucide-react';

export interface LeaveRequestData {
  type: string;
  startDate: string;
  endDate: string;
  comment: string;
}

interface LeaveRequestFormProps {
  daysRemaining?: number;
  initialData?: Partial<LeaveRequestData>;
  leaveTypes?: { id: number, name: string }[];
  onSubmit?: (data: LeaveRequestData) => void;
  onCancel?: () => void;
}

export function LeaveRequestForm({ 
  daysRemaining = 18, 
  initialData,
  leaveTypes = [],
  onSubmit, 
  onCancel 
}: LeaveRequestFormProps) {
  const [formData, setFormData] = useState<LeaveRequestData>({
    type: initialData?.type || (leaveTypes.length > 0 ? leaveTypes[0].name : ''),
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    comment: initialData?.comment || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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

  // Simple business days estimator for the dynamic element
  const estimatedDays = useMemo(() => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end < start) return 0;
    
    let count = 0;
    let cur = new Date(start.getTime());
    while (cur <= end) {
      const dayOfWeek = cur.getDay();
      // Exclude weekends (0 = Sunday, 6 = Saturday)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return count;
  }, [formData.startDate, formData.endDate]);

  return (
    <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] w-full max-w-[540px] mx-auto overflow-hidden font-sans border border-slate-100">
      <div className="p-8">
        
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-[20px] font-medium text-[#00236f] tracking-tight">Nouvelle Demande de Congé</h2>
            <p className="text-[13px] text-slate-500 mt-1">Complétez les informations pour soumettre votre demande.</p>
          </div>
          <button 
            onClick={onCancel} 
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alert (Reminder) */}
        <div className="bg-emerald-50/70 border border-emerald-100/50 rounded-xl p-3.5 flex items-center gap-3 my-7">
          <div className="w-[22px] h-[22px] rounded-full bg-emerald-400 flex items-center justify-center shrink-0">
            <Info className="w-3.5 h-3.5 text-white" />
          </div>
          <p className="text-[13px] font-medium text-emerald-700">
            Rappel : Il vous reste {daysRemaining} jours de congés payés.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-2">
            <label htmlFor="type" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Type de congé
            </label>
            <div className="relative">
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors appearance-none text-slate-700 font-medium"
              >
                {leaveTypes.map(type => (
                  <option key={type.id} value={type.name}>{type.name}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="startDate" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                Date de début
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors text-slate-700 font-medium"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="endDate" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                Date de fin
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors text-slate-700 font-medium"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="comment" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Commentaire (Optionnel)
            </label>
            <textarea
              id="comment"
              name="comment"
              value={formData.comment}
              onChange={handleChange}
              rows={3}
              placeholder="Précisez le motif de votre absence..."
              className="w-full px-4 py-3.5 text-[13px] bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors placeholder:text-slate-400 text-slate-700 resize-none font-medium"
            />
          </div>

          {/* Estimation Row */}
          <div className="flex items-center justify-between py-4 border-b border-transparent">
            {formData.startDate && formData.endDate && estimatedDays > 0 ? (
              <>
                <span className="text-[13px] text-slate-500">Estimation de la durée :</span>
                <span className="text-[14px] font-bold text-[#00236f]">{estimatedDays} Jours ouvrés</span>
              </>
            ) : (
             <div className="h-[21px]"></div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-100">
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
              Soumettre la demande
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
