import React, { useState, useEffect } from 'react';
import { X, Send, AlertCircle } from 'lucide-react';

export interface AbsenceDeclarationData {
  employeeId: string;
  startDate: string;
  endDate: string;
  motif: string;
  isJustified: boolean;
  comment: string;
}

interface AbsenceDeclarationFormProps {
  initialData?: Partial<AbsenceDeclarationData>;
  employees?: any[];
  typeConges?: any[];
  onSubmit?: (data: AbsenceDeclarationData) => void;
  onCancel?: () => void;
}

export function AbsenceDeclarationForm({ 
  initialData,
  employees = [],
  typeConges = [],
  onSubmit, 
  onCancel 
}: AbsenceDeclarationFormProps) {
  const [formData, setFormData] = useState<AbsenceDeclarationData>({
    employeeId: initialData?.employeeId || '',
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    motif: initialData?.motif || '',
    isJustified: initialData?.isJustified ?? true,
    comment: initialData?.comment || '',
  });

  useEffect(() => {
    if (!initialData?.motif && typeConges.length > 0 && !formData.motif) {
      setFormData(prev => ({ ...prev, motif: typeConges[0].name }));
    }
  }, [typeConges, initialData, formData.motif]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] w-full max-w-[540px] mx-auto overflow-hidden font-sans border border-slate-100">
      <div className="p-8">
        
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-[20px] font-medium text-[#00236f] tracking-tight">
              {initialData ? 'Modifier une absence' : 'Déclarer une absence'}
            </h2>
            <p className="text-[13px] text-slate-500 mt-1">Saisie RH d'une absence ou d'un retard.</p>
          </div>
          <button 
            type="button"
            onClick={onCancel} 
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning Alert */}
        <div className="bg-amber-50/70 border border-amber-100/50 rounded-xl p-3.5 flex items-center gap-3 mb-6">
          <div className="w-[22px] h-[22px] rounded-full bg-amber-400 flex items-center justify-center shrink-0">
            <AlertCircle className="w-3.5 h-3.5 text-white" />
          </div>
          <p className="text-[13px] font-medium text-amber-700">
            Cette déclaration sera immédiatement visible sur le dossier de l'employé.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="space-y-2">
            <label htmlFor="employeeId" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Employé concerné
            </label>
            <div className="relative">
              <select
                id="employeeId"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                required
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors appearance-none text-slate-700 font-medium"
              >
                <option value="" disabled>Sélectionner un employé...</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.prenom} {emp.name} ({emp.role?.name || 'Employé'})
                  </option>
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
            <label htmlFor="motif" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Motif de l'absence
            </label>
            <div className="relative">
              <select
                id="motif"
                name="motif"
                value={formData.motif}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-sm bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors appearance-none text-slate-700 font-medium"
              >
                {typeConges.length > 0 ? (
                  typeConges.map(type => (
                    <option key={type.id} value={type.name}>{type.name}</option>
                  ))
                ) : (
                  <>
                    <option value="MALADIE">Maladie</option>
                    <option value="RENDEZ-VOUS MÉDICAL">Rendez-vous médical</option>
                    <option value="URGENCE FAMILIALE">Urgence familiale</option>
                    <option value="ABSENCE INJUSTIFIÉE">Absence injustifiée</option>
                    <option value="RETARD">Retard important</option>
                  </>
                )}
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-slate-50/50 rounded-xl border border-transparent">
            <div className="flex items-center h-5">
              <input
                id="isJustified"
                name="isJustified"
                type="checkbox"
                checked={formData.isJustified}
                onChange={handleChange}
                className="w-4 h-4 text-[#00236f] bg-white border-slate-300 rounded focus:ring-[#00236f] focus:ring-2"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="isJustified" className="text-[13px] font-bold text-slate-700 cursor-pointer">
                Absence justifiée
              </label>
              <p className="text-[11px] text-slate-500 mt-0.5">Le justificatif (certificat médical, etc.) a été fourni.</p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="comment" className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              Commentaire RH (Optionnel)
            </label>
            <textarea
              id="comment"
              name="comment"
              value={formData.comment}
              onChange={handleChange}
              rows={2}
              placeholder="Notes supplémentaires..."
              className="w-full px-4 py-3.5 text-[13px] bg-slate-50/50 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-slate-200 focus:ring-2 focus:ring-[#00236f]/10 transition-colors placeholder:text-slate-400 text-slate-700 resize-none font-medium"
            />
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
              className="flex-[2] py-3.5 px-4 text-[14px] font-medium text-white bg-[#006f4e] hover:bg-[#005a3f] rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Send className="w-[18px] h-[18px]" />
              Enregistrer l'absence
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
